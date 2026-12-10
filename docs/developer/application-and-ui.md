# Application and UI contracts

Index: [docs/developer/README.md](README.md).

## 1. Purpose and authority

This document is the **canonical definition** of the application-layer and UI
contracts: the content bundle, the boot/title flow, the `Game` façade, the
`Command` and `GameEvent` unions, the UI view-model and DOM layout, and the
behavioural signatures the other documents name but do not pin down.

Where another document defines a persisted shape,
[storage-schema.md](storage-schema.md) remains canonical. Where it defines rule
spine data (`Condition`, `Trigger`, `Effect`, `ScheduledEvent`),
[shared-rules.md](shared-rules.md) remains canonical. This document adds the
_behavioural_ contracts around them.

All prose and all placeholder game text use British English.

## 2. Boot, title screen and session start

v1 has a **title screen**. It is a UI overlay inside the browser-window chrome,
not a persisted game state; `GameStateDto.status` continues to describe only
`playing` / `won` / `lost`.

Boot sequence (`src/main.ts`):

1. Find `#app` (from `index.html`) or throw a clear error.
2. Construct the `Clock`, `StorageAdapter`, `SaveManager`, `EventBus` and the
   `ContentBundle` from `src/content/index.ts`.
3. Call `validateContent(bundle)`. Fail fast with a readable error if content is
   structurally invalid — the game must never boot with broken IDs or aliases.
4. Call `SaveManager.load()`. On failure the live save is quarantined by
   `SaveManager` ([storage-schema.md §9](storage-schema.md#9-quarantine)) and boot
   continues with no usable save.
5. Construct `Game` with the injected bundle and services, then construct
   `GameWindow` with all views, including `TitleScreen`, and subscribe the views
   to the event bus.
6. Show the title screen. It offers **Continue** (enabled only when step 4
   returned `ok: true`) and **New Game**.
   - Continue calls `Game.continueGame(dto)` with the loaded DTO.
   - New Game calls `Game.newGame()`.
7. The chosen action starts the session and emits the initial room description
   as a buffered `GameEvent[]` batch, which the views render. The title overlay
   is modal: it covers an empty log at boot, and the chrome behind it is inert
   for pointer and keyboard until it is removed. It is removed only after that
   first batch has been published, so the first thing revealed is the initial
   room description, not an empty terminal.
8. Restart from a won/lost state uses the `restart` meta action (§4.1), which
   replaces the session like New Game and clears the `output-log` transcript.

A corrupt or quarantined save disables Continue; the player starts fresh. The
quarantined text stays in storage for manual inspection by a developer;
`SaveControls` has no action to download it.

## 3. Content bundle and registration

### 3.1 Catalogue shape

All definitions are declarative data under `src/content/`, never hard-coded in
engine classes. `shared-rules.md §9` requires a catalogue per system; this is
the concrete shape.

```ts
// src/content/Catalogue.ts
export interface Catalogue<T> {
  readonly all: readonly T[]; // declaration order, never object-key order
  getById(id: string): T | undefined;
}
```

`all` exists because [shared-rules.md §10](shared-rules.md#10-determinism-and-ordering-rules)
requires declaration-order evaluation. `getById` returns `undefined` for missing
IDs; it never throws.

```ts
// src/content/ContentBundle.ts
export interface ContentBundle {
  readonly worlds: Catalogue<WorldDefinition>;
  readonly areas: Catalogue<AreaDefinition>;
  readonly rooms: Catalogue<RoomDefinition>;
  readonly items: Catalogue<ItemDefinition>;
  readonly actors: Catalogue<ActorDefinition>;
  readonly actorStates: Catalogue<ActorState>;
  readonly conversationTopics: Catalogue<ConversationTopic>;
  readonly nodes: Catalogue<ConversationNode>;
  readonly quizzes: Catalogue<Quiz>;
  readonly questions: Catalogue<QuizQuestion>;
  readonly puzzles: Catalogue<Puzzle>;
  readonly hazards: Catalogue<Hazard>;
  readonly hints: Catalogue<HintSequence>;
  readonly specTopics: SpecTopicCatalogue;
}
```

The per-artefact interfaces (`ActorState`, `ConversationTopic`,
`ConversationNode`, `Quiz`, `QuizQuestion`, `Puzzle`, `Hazard`, `HintSequence`)
are defined in the subsystem documents and are not redeclared here.
`WorldDefinition`, `AreaDefinition`, `RoomDefinition`, `SceneryDefinition`
and `ItemDefinition` are defined in §3.2; `SpecTopic` and `SpecTopicCatalogue`
are defined in §8.

### 3.2 World, area, room and item definitions

```ts
// src/content/WorldDefinition.ts
export interface WorldDefinition {
  readonly id: string;
  readonly name: string;
  readonly areaIds: readonly string[];
  readonly startAreaId: string;
  readonly lives: number; // starting lives for this world
}

// src/content/AreaDefinition.ts
export interface AreaDefinition {
  readonly id: string; // unique together with worldId
  readonly worldId: string;
  readonly name: string;
  readonly roomIds: readonly string[];
  readonly startRoomId: string; // level start for hazards and quiz failures
  readonly lives: number; // reset value on entering the area
}

// src/content/ConditionalText.ts — a plain string, or a block whose
// variants are tried in order before the default (see the text contract below)
export type ConditionalText =
  | string
  | {
      readonly default: string;
      readonly variants: readonly TextVariant[];
    };

// src/content/SceneryDefinition.ts
export interface SceneryDefinition {
  readonly id: string;
  readonly aliases: readonly ScopedAlias[]; // parsed once by the adapter; a plain string defaults to the owning room
  readonly description: ConditionalText;
}

// src/content/RoomDefinition.ts
export interface RoomDefinition {
  readonly id: string;
  readonly title: string;
  readonly description: ConditionalText;
  readonly exits: readonly ExitDefinition[];
  readonly entryEffects: readonly Effect[];
  readonly score: number; // first-visit award, 0 when not scoreable
  readonly scenery?: readonly SceneryDefinition[]; // omit when the room declares none
}

// src/content/ExitDefinition.ts
export interface ExitDefinition {
  readonly direction: Direction;
  readonly targetRoomId: string;
  readonly preconditions: readonly Condition[];
  readonly blockedText?: string; // in-world response when preconditions fail; omit when absent (§8)
  readonly stateText?: Readonly<Partial<Record<LocationState, string>>>; // optional note per location state (`open`/`shut`) for the generated location line; omit when absent
}

// src/content/NameScope.ts
export type NameScope =
  | { readonly kind: 'world' }
  | { readonly kind: 'area' }
  | { readonly kind: 'room'; readonly roomIds: readonly string[] };

export interface ScopedAlias {
  readonly name: string;
  readonly scope: NameScope;
}

// src/content/ItemDefinition.ts
export interface TargetedPut {
  readonly itemId?: string; // the put item; omit to match any item
  readonly roomId: string;
  readonly effects?: readonly Effect[];
  readonly text?: string;
  readonly speaksItemText?: boolean;
  readonly speaksTargetText?: boolean;
  readonly destroysItem?: boolean;
}

export interface ItemDefinition {
  readonly id: string;
  readonly name: string;
  readonly aliases: readonly ScopedAlias[]; // parsed once by the adapter (§5.2)
  readonly areaId?: string; // declaring area, stamped by the adapter so `area`-scoped aliases know their home
  readonly portable: boolean;
  readonly description: ConditionalText;
  readonly initialRoom: string; // a declared room or non-portable item fixture
  readonly refusalText?: ConditionalText; // in-world take refusal for a non-portable item or a later take in a take group; omit when absent (§5.2)
  readonly useText?: {
    readonly success: ConditionalText;
    readonly blocked?: ConditionalText;
  }; // authored prose for a conditional `use` producer; omit when absent (§5.2)
  readonly interactionText?: {
    readonly success: ConditionalText;
    readonly blocked?: ConditionalText;
  }; // authored prose for a code-owned AUTHORED_USES row; omit when absent (§5.2)
  readonly unlockText?: ConditionalText; // authored success line for a successful unlock, read from the unlock's target item; omit when absent (§5.2)
  readonly fixture?: 'door' | 'container'; // an openable fixture; a `container` reveals held contents when opened (§5.1)
  readonly lockable?: boolean; // default true when `fixture` is present; `open` requires an unlock first (§5.1)
  readonly locked?: boolean; // default true when lockable; `locked: false` seeds `unlocked:<id>` at new game (§5.1)
  readonly unlockedBy?: readonly string[]; // carried items the lock accepts; omit to accept any carried item, `[]` accepts none (§5.1, §5.2, areas.md §7)
  readonly unlockNudge?: string; // authored reply for a bare `unlock <target>`, read from the resolved target item; a plain string, not ConditionalText, because it is chosen at parse time before a TurnContext exists (§5.1, §5.2); omit when absent
  readonly targetedUses?: readonly {
    readonly targetId: string;
    readonly roomId: string;
    readonly requires?: readonly string[];
    readonly effects: readonly Effect[];
  }[]; // optional targeted `use <item> on <target>` rows; omit when absent (§5.2, areas.md §7)
  readonly targetedPuts?: readonly TargetedPut[]; // optional `put <item> into <target>` rows declared on the target item; omit when absent (§5.2, areas.md §7)
  readonly collection?: 'duck'; // a collectible duck; omit otherwise
}
```

`ActorDefinition.aliases` has the same `readonly ScopedAlias[]` shape, and its optional `areaId` is stamped the same way; [npcs.md §2](npcs.md#2-model) owns the actor definition. `SceneryDefinition.aliases` uses the same entry form, with the owning room as the default scope; [areas.md §7](areas.md#7-card-format) owns the scenery authoring rule.

**Conditional text contract.** `selectText()` in `src/core/rules/TextSelection.ts`
owns selection: a plain string returns itself; otherwise variants from
`variantsOf()` in `src/content/ConditionalText.ts` are tried in order and the
first whose `when` the canonical `ConditionEvaluator` finds true returns its
`text`; otherwise the block `default` is returned. Selection owns only order
and fallback and never grows a second switch over condition `kind`. If
selection falls through every variant to a runtime `default` that is not a
string, `selectText()` throws a `TypeError` rather than inventing text.
Selection is pure and read-time: it reads live state, writes nothing, caches
nothing and persists no selection, so a restored save with the same state
selects the same text. Conditional text is separate from exit `stateText`:
`stateText` is keyed by the derived `LocationState` (`open`/`shut`) for the
generated exit line, while a variant is keyed by an authored `Condition` over
prose fields.

An item's `initialRoom` may name a declared room or a declared non-portable item
fixture as its starting owner. Ownership lives in state from then on;
[areas.md §3](areas.md#3-exits-and-items) owns the authoring rule and
[content-toolchain.md §4](content-toolchain.md#4-validation) validates the target.
`collection: duck` marks an item as one of the game's optional ducks; the
authoring rule is owned by [areas.md §3](areas.md#the-duck-collectible).

An exit in a rooms card carries `blockedText` and optional `stateText` beside
its other keys, omitted when absent. `stateText` is a map keyed by location
state (`open` or `shut`) whose values are short notes for the generated location
line; the state itself is derived from the exit conditions at runtime, not
authored. `blockedText` stays the in-world denial shown when the player tries a
shut exit. The card keys `direction`, `to` and `conditions` become `direction`,
`targetRoomId` and `preconditions` in the generated definition
([content-toolchain.md §5](content-toolchain.md#5-generation)):

```yaml
exits:
  - direction: <direction>
    to: <room-id>
    conditions: [<condition>]
    blockedText: <in-world message when the conditions fail>
    stateText:
      open: <note shown when the exit is open>
      shut: <note shown when the exit is shut>
```

`startRoomId` is the runtime level start for hazards and quiz-failure teleports;
[content-toolchain.md D4](content-toolchain.md#authoring-rules) owns the authoring
rule for `startRoomId` and `lives`. A new game starts with 3 lives: `Session.newGame` assigns them after
`createInitial` has read `WorldDefinition.lives`, so a world that declares
another value is not yet honoured. After the start, lives change through
`change-lives` and on a gated area change.

A `move-player` across an area or world boundary resets lives to the destination
area's `AreaDefinition.lives` only when every quiz and puzzle of the **departed**
area is solved; otherwise lives carry across unchanged. Quizzes and puzzles map
to that area through their `topicId` and
`bundle.specTopics.getByAreaId(worldId, areaId)`; an area with none satisfies the
gate. A quiz counts solved when `quiz-passed:<quizId>` is true, a puzzle when
`state.puzzles[id].phase` is `solved`. Movement within one area never resets
lives, and the reset still runs through `change-lives` (§9).

### 3.3 Loading and validation

```ts
// src/content/index.ts
export function loadContent(): ContentBundle;

// src/content/validateContent.ts
export interface ContentProblem {
  readonly level: 'error' | 'warning';
  readonly message: string;
}
export function validateContent(
  bundle: ContentBundle,
): readonly ContentProblem[];
```

`loadContent()` returns the `ContentBundle` assembled from the committed generated
files in `src/content/authored/`; it never reads or parses YAML.
`validateContent` returns levelled, human-readable problems. Boot logs each
`warning` with `console.warn` and continues, and throws a readable
`Invalid content bundle` error only when an `error` remains. A scoped name
equivalent to a world-scope name is allowed and warns, while every other
problem, including a room scope naming an undeclared room, is an error.

At boot it re-runs these checks against the bundle: the runtime
mirrors of `content-ids`, `puzzle-graph`, `hazard-content` and `score-content`
([content-toolchain.md §4](content-toolchain.md#4-validation)), plus
the interaction and scenery shape checks shared with authoring:

- unique artefact IDs and scoped object/NPC alias identity (§5.2);
- every exit target, `area.startRoomId` and `move-player` target names a declared
  room, every item `initialRoom` names a declared room or non-portable fixture,
  and exit directions are valid;
- puzzle dependencies resolve and the graph is acyclic;
- hazard authoring rules hold (telegraph present, no `set-puzzle-*`, positive
  schedule);
- per-topic score budgets hold (§10 of this document);
- room interaction, scenery and exit shape holds, through the owner shared with
  the authoring gate ([content-toolchain.md §4](content-toolchain.md#4-validation)).
  Target-reference checks stay with `content-ids`.
- conditional-text block semantics hold, through `variantTextProblems()` in
  `src/content/VariantTextValidation.ts`: a block `default` and every variant
  `text` are non-blank, no two variants in one field carry the same `when`,
  no variant is shadowed by an earlier one, a scenery description's variants
  are pairwise exclusive, and no room description variant keys on
  `visited-room` of its own room (see the next paragraph).
- every variant `when` holds, through `conditionProblems()` in
  `src/core/rules/ConditionValidation.ts` against `conditionTargetsOf(bundle)`:
  the same checker the `content-ids` gate runs at authoring time
  ([shared-rules.md §3](shared-rules.md#3-condition) owns the per-kind
  reference contract).

Ownership of conditional-text validation is split by layer. The Zod schema
owns card structure and the blankness rule for a plain string
([content-toolchain.md §2](content-toolchain.md#2-authoring-format));
`VariantTextValidation` is the sole owner of block blankness at boot and
authoring. A plain `''` is not re-checked at boot: the adapter supplies `''`
for an absent room or item description, so boot cannot tell it from an
authored blank. The self-visit rule has two field owners over one walk,
`selfVisitProblems()` in `src/content/SelfVisit.ts` (through `all`, `any` and
`not`): `VariantTextValidation` checks room description variants and
`roomExitProblems()` in `src/content/validateContent.ts` checks exit
preconditions.

NPC actor binding is checked at authoring time: every authored topic and node
carries an `actorId` that resolves to one actor, except for a brief-approved
global topic, and the `npc-content` gate enforces it
([npcs.md §8 "Actor binding"](npcs.md#8-npc-card-format)). The same gate
requires a non blank `prompt` on every authored topic
([npcs.md §10](npcs.md#10-structural-validation-gates)). That
gate is authoring-only, so boot does not re-check it. The remaining shape checks (stray
keys outside `authoring:`, document `status`, unresolved `todo` placeholders)
run only in `npm run content:validate` on the YAML. The four
runtime-mirrored gates share one check function across authoring, test and boot;
`world-graph`, `quiz-content`, `hint-content` and `npc-content` run at authoring
time only.

`createInitial(bundle?)` takes its world, area, room and room inventory from the
supplied bundle and resolves the area by the world's `startAreaId` and the room
by that area's `startRoomId`. `Game.newGame()` calls it directly, so array
position is never a substitute for the authored start. Boot assembles the
committed generated catalogues; unit tests inject small fixtures; e2e uses the
real generated bundle.

## 4. Game façade and meta actions

```ts
// src/application/Game.ts
export interface Game {
  submit(raw: string): readonly GameEvent[];
  newGame(): void;
  continueGame(dto: SaveDto): void;
  restart(): void;
  getViewData(): GameViewData;
  save(): void; // write the live save
  download(): void; // dated JSON download
  importSave(text: string): LoadResult;
}
```

`submit` runs the turn pipeline defined in
[shared-rules.md §2](shared-rules.md#2-turn-pipeline); `Game` owns the per-turn
event buffer and ordering, and returns the buffered batch it also publishes
through the `EventBus`. It increments `GameStateDto.turn` once per submitted game
command, whether or not the command succeeded. It never throws on bad input;
unparseable text becomes an `unknown` command and a friendly message.

After each core command that advances the turn, `submit` autosaves the final
state through the `saveGame()` → `SaveManager.save()` seam
([storage-schema.md §10](storage-schema.md#10-api-contracts)). Meta actions and
commands rejected while `status !== 'playing'` do not trigger that autosave.

`submit` also accepts the slot meta variants `save-slot` and `load-slot`. They
reach the same interception seam as the SaveControls buttons and do not advance
`turn`. Like every meta action, they are accepted while `status !== 'playing'`.
The façade does not throw on slot input because the shared parser never produces
a slot number outside 1 to 5. A slot load replaces the live game state from the
slot text and publishes its confirmation, but writes no storage key, so the live
save keeps its previous contents.

`newGame`, `continueGame`, `restart` and a successful import replace the current
`GameState`, clear the views' transient state and emit the initial room batch.
`restart` and a successful import clear the transcript before that batch is
emitted, so the fresh or restored room is the only location left in the log and
any earlier end message or pre-import room description is gone. A failed import
keeps the live game and its existing transcript (§4.1). `newGame` and
`continueGame` start the transcript with the initial or restored batch.
`newGame` and `restart` write the freshly created state through the same seam,
so Continue after a reload starts the new game. An import writes no storage key
([storage-schema.md §11](storage-schema.md#11-flow)). A reloaded end state does
not re-emit `game-won` or `game-over` ([storage-schema.md §7](storage-schema.md#7-restore-time-derivation)).

While `status !== 'playing'`, `submit` accepts only `look`, `examine`,
`inventory`, `score` and `help` from the core commands; every other core command
returns the friendly `The adventure is over. Start a new game.` message and does
not advance the turn. Meta actions, including slot save and load, remain
available.

### 4.1 Meta actions

Typed `save`, `load`, `download`, `import` and `restart` are **aliases for the
SaveControls buttons**, intercepted before core dispatch.

```ts
// src/application/MetaAction.ts
export type MetaAction =
  | { readonly kind: 'save' }
  | { readonly kind: 'save-slot'; readonly slot: number }
  | { readonly kind: 'load' }
  | {
      readonly kind: 'load-slot';
      readonly slot: number;
      readonly bank: SlotBank; // defined in storage-schema.md §10
    }
  | { readonly kind: 'download' }
  | { readonly kind: 'import'; readonly text: string }
  | { readonly kind: 'restart' };
```

`Game` owns interception so the behaviour is identical whether the action came
from a button or the terminal. Meta actions never enter the core `Command`
union and never advance `turn`. Typed `restart` starts a new game, clears the
transcript and writes that fresh state through the `saveGame()` →
`SaveManager.save()` seam (§4).
`download`, `load`, `load-slot` and `import` do not autosave, and `save-slot`
writes only its slot key. `openSaveFile` is injected from `src/main.ts` and
`GameWindow` owns the download and import controls; import from a button
supplies `text` from `openSaveFile`. Typed `import` opens the same file picker
rather than expecting pasted JSON.

`load` rebinds the restored `GameState`, refreshes the views without re-emitting
an end event, and publishes one canonical `message` event with the engine-authored
line `Game loaded.` alongside the initial room batch. A failed load publishes only
`No saved game could be loaded.`

A successful import clears the transcript, emits the restored room's initial room
batch and then publishes exactly one `message` event with `Game imported.` The
initial room batch is the only location left in the log. A failed import leaves
the live game, its state and its transcript unchanged and publishes only
`That save could not be imported.`

Typed slot aliases resolve through a pure parser in `MetaAction`, so the
terminal and the façade share one classification. `save 1` to `save 5` produce
`save-slot` and write the manual bank. `load 1` to `load 5` produce `load-slot`
with the manual bank. `load auto 1` to `load auto 5` select the auto bank. There
is no `save auto` alias, and only area arrivals write the auto bank. The parser
emits a slot meta action only for integers from 1 to 5. An out of range or non
numeric token falls through to the normal `unknown` command, and panel buttons
are generated only for valid numbers, so the façade keeps its no throw contract.
Slot save and load meta actions run while `status !== 'playing'` like the other
meta actions. A slot load rebinds the restored state, refreshes the views without
re-emitting an end event and writes no storage key. A failed slot load leaves
state and storage unchanged.

Slot confirmation copy is engine authored in `Game` and published as one
`message` event through the same channel as `Game loaded.`. The canonical lines
are:

| Outcome      | Copy                             |
| ------------ | -------------------------------- |
| Slot saved   | `Game saved to slot <n>.`        |
| Slot loaded  | `Game loaded from slot <n>.`     |
| Empty slot   | `No saved game in slot <n>.`     |
| Invalid slot | `That slot could not be loaded.` |

`<n>` is the slot number from 1 to 5. A slot overwrite uses the slot saved line
above, the same as a fresh slot save. The live save keeps `Game saved.`,
`Game loaded.` and `No saved game could be loaded.`

## 5. Canonical command union and verbs

This is the single canonical `Command` union. Every other document links here.

```ts
// src/core/commands/Command.ts
export type Command =
  // core
  | { readonly kind: 'go'; readonly direction: Direction }
  | { readonly kind: 'take'; readonly itemId: string }
  | { readonly kind: 'drop'; readonly itemId: string }
  | {
      readonly kind: 'use';
      readonly itemId: string;
      readonly targetId?: string;
    }
  | { readonly kind: 'examine'; readonly targetId: string }
  | { readonly kind: 'open'; readonly targetId: string }
  | { readonly kind: 'close'; readonly targetId: string }
  | {
      readonly kind: 'unlock';
      readonly itemId: string;
      readonly targetId: string;
    }
  | { readonly kind: 'put'; readonly itemId: string; readonly targetId: string }
  | { readonly kind: 'look' }
  | { readonly kind: 'inventory' }
  | { readonly kind: 'score' }
  | { readonly kind: 'help' }
  | { readonly kind: 'unknown'; readonly raw: string; readonly reply?: string }
  // NPCs
  | { readonly kind: 'talk-to'; readonly actorId: string }
  | { readonly kind: 'give'; readonly actorId: string; readonly itemId: string }
  | { readonly kind: 'show'; readonly actorId: string; readonly itemId: string }
  | { readonly kind: 'unseen-actor'; readonly actorId: string }
  | { readonly kind: 'bye' }
  | { readonly kind: 'select-topic'; readonly index: number }
  // quiz combat
  | { readonly kind: 'answer'; readonly option: number }
  // hints
  | { readonly kind: 'hint'; readonly targetId?: string };
```

`give` and `show` keep one command shape whatever the word order. The canonical
forms name the actor first. The item first forms with `to` are also accepted
(§5.2).

### 5.1 Door and container verbs

Doors and containers have dedicated verbs in v1 rather than relying solely on
`use`:

| Command                                                  | Meaning                                                     | Flag effect                                                                                    |
| -------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `open <target>`                                          | Open an unlocked fixture                                    | `open:<itemId>` = `true`                                                                       |
| `close <target>`                                         | Close an open fixture                                       | the same flag = `false`                                                                        |
| `unlock <item> <target>` / `unlock <item> with <target>` | Use a key-like item; sets the action flag but does not open | `unlocked:<targetId>` = `true`                                                                 |
| `put <item> <target>` / `place <item> <target>`          | Place a visible item or scenery on a visible target         | `transfer-item` (room for a matched row or scenery, else target); `remove-item` if destructive |

A bare `unlock <target>` that resolves to exactly one visible object and names
no acting item gets an in-voice nudge instead of the generic unparsed message.
The resolved target item's `unlockNudge` (§3.2) supplies the reply verbatim when
it is non-blank. A resolved target that is not an item, an item without the
field and a blank value all speak the static nudge, which points at the needed
key and the item-first order. An unresolved or ambiguous name, a preposition
form without a resolvable item and target, and a bare `unlock` with no target
keep the plain unknown reply. The nudge is feedback only: it changes no flag,
item or lock.

A target's declared `unlockedBy` (§3.2) narrows which keys its lock accepts; a
key outside the list is refused in world and changes nothing. §5.2 owns the
handler order, the refusal lines and the success reply.

The `flags` convention and the one-owner-per-item rule are owned by
[storage-schema.md §3.3](storage-schema.md#33-invariants). Handlers check their
own preconditions; `RuleEngine` gates `go` through declared exit preconditions
(§8). An invalid attempt emits a friendly in-voice message and leaves state
unchanged. `use <item> on <target>` remains supported as a general interaction,
including puzzle solutions.

A targeted `use <item> on <target>` may also be authored on the item card through
`targetedUses` ([areas.md §7](areas.md#7-card-format)). The USE handler checks
these authored rows before the fixed interaction tables. A row applies only when
the player's room equals its `roomId`, the used item is the card carrying the
field and the command target equals its `targetId`.

With every flag in `requires` true, the handler returns the row's `effects` and
the existing `EffectApplier` writer applies them. A `set-flag` effect writes an
arbitrary flag name. A matching row with an unmet prerequisite runs none of its
effects and speaks the used item's resolved `useText.blocked` when it has one,
staying silent otherwise. A wrong target contributes no authored effects. Every
effect comes from the pinned `Effect` union
([shared-rules.md §5](shared-rules.md#5-effect-and-effectapplier)).

A row that has run is remembered for the life of the live state, keyed by item,
target and room; the record is not persisted. A repeat runs again only when at
least one of the row's authored `set-flag` effects would change the current flag
value, with an absent flag counting as false. Otherwise the repeated-use refusal
answers and no effect is applied, so a repeat that would change nothing neither
replays the success prose nor rewrites state. A message-only row therefore keeps
the once-per-state refusal, while a reversible pair runs again once another
action clears its flag.

An item whose declared `initialRoom` names a non-portable fixture stays hidden
from name resolution and `take` until `open:<fixtureId>` is true: held-item
visibility reads the `open:` flag for every fixture, door or container alike.
Opening a `container` fixture emits one engine-generated line naming its
contents, with each revealed handleable item name in bold Markdown through the
existing Markdown-block `message` channel and no authored card prose for that
reveal. A `door` fixture, or a contents-holding item that declares no `fixture`,
speaks the plain open line instead. An item placed into a fixture during play
stays nameable and retrievable while the fixture is closed: `put` transfers it
without setting `open:<fixtureId>`. The unlock/open/close/put/take cycle keeps
its flags and item transfers as described above.

An item still required by an unsolved puzzle is protected from the generic
transfer paths. The same protection covers gate items for exits the player
still needs, including exits into rooms not yet visited
([puzzles.md §2](puzzles.md#2-model)). Protection also has two live-ownership
seeds: a not-unlocked fixture owned by a visited room protects its declared
`unlockedBy` keys, and a specific `targetedPuts` row protects its `itemId` while
any set-flag effect would still change state (an absent flag counts as false),
except the exact put it intends. A wildcard row
protects no item. For a `put`, the guard covers every item the row removes or
transfers away from the player, not only the put item. Put rows are not
exit-gate producers; [puzzles.md §2](puzzles.md#2-model) owns both sets. An
unmatched `put`, a destructive `put` row and a `give` without an authored
`transfer-item` effect refuse in world and leave state unchanged, so the actor
and the item stay where they were. `show` has no built-in transfer. A matched
non-destructive `put` interaction and an authored `transfer-item` effect still
apply, so a `give` or `show` topic must not carry a `transfer-item` effect for
an item that is still required ([puzzles.md §2](puzzles.md#2-model)).

An untargeted `use` that supplies only one half of a compound action must not
emit a success line while a requirement is unmet. It refuses in world and leaves
state unchanged. The accepted card owns the mechanic and the refusal wording
([puzzles.yaml](../content/1-6-logical-operators/puzzles.yaml)).

### 5.2 Verb table and handler signature

v1 recognises the canonical verbs with these aliases:

| Verb            | Aliases                                                                            |
| --------------- | ---------------------------------------------------------------------------------- |
| `go`            | direction shortcuts `n`, `s`, `e`, `w`, `u`, `d`, `in`, `out` and their full names |
| `take`          | `get`, `pick up`                                                                   |
| `drop`          | `put down` (distinct from `put … in …`)                                            |
| `use`           | `calibrate`, `ring`, `turn`                                                        |
| `examine`       | `x`, `look at`, `read`                                                             |
| `open`          | —                                                                                  |
| `close`         | `shut`                                                                             |
| `unlock`        | both word orders (§5.1)                                                            |
| `put`           | `place`                                                                            |
| `look`          | —                                                                                  |
| `inventory`     | `i`, `inv`                                                                         |
| `score`         | —                                                                                  |
| `help`          | `?`                                                                                |
| `talk-to`       | `talk`, `talk to`, `ask`, `tell`                                                   |
| `give` / `show` | —                                                                                  |
| `bye`           | `goodbye`                                                                          |
| `answer`        | —                                                                                  |
| `hint`          | —                                                                                  |

Typed `ask` and `tell` are accepted conversation openers and aliases of
`talk-to`. The resolver splits the tokens at the first `about`: the tokens
before it are the actor phrase, and everything from `about` onwards is accepted
and ignored, so `ask the archivist about the ring` opens a conversation with the
archivist. With no `about`, the whole remainder is the actor phrase. The
resolved name must be an actor: an item or scenery name keeps the standard
`unknown` reply. The numbered menu selects
the topic, and typed words never select a topic by keyword
([npcs.md §3](npcs.md#3-commands-and-topic-resolution)).

`give` and `show` accept the canonical `give <npc> <item>` and
`show <npc> <item>` and the item first forms `give <item> to <npc>` and
`show <item> to <npc>`. Help keeps advertising the actor first forms. Both
orders resolve each noun phrase with the ordinary name resolver and produce the
same command shape (§5). An unresolved actor or item keeps the existing
`unseen-actor` behaviour (§5). `unseenActorHandler()` emits exactly one
`message` effect, `You cannot see that here.` when `isActorOutOfRoom()` reports
the actor outside the room, otherwise `I don't understand that.`.

`give` moves the item to the actor permanently through its authored
`transfer-item` effect or the runtime's built-in transfer, and the runtime
announces the handover. `show` has no built-in transfer: it presents the item and
leaves it in the player's inventory, and the runtime announces the display. An
authored `transfer-item` effect on a `show` topic still applies and moves the
item, so a `show` topic must not carry one. Both commands require the item in the
player's inventory.

A bare `N` during a quiz is accepted in place of `answer N` with the same
1-based option ([combat.md §4](combat.md#4-commands-and-events)).

A bare integer typed while a conversation session is open emits `select-topic`
with an index starting at one that resolves through the same topic enumeration
the conversation panel rendered. The session replaces any scan of actor states.
A quiz-active bare integer keeps `answer` precedence, so `answer` wins while a
quiz is running. The conversation menu is suppressed in that state (§7.2).
With no session open, a bare integer stays the friendly `unknown` command. An
indexed selection applies the same conversation rules as any other topic pick,
including node exit and the handling of a default topic
([npcs.md §5](npcs.md#5-conversation-nodes)).

An out of range or inactive index produces an engine generated refusal
message rather than a parser error: `Choose a number from 1 to <n>.`, where
`<n>` is the count of available topics. With no active topics the reply is
`There are no topics to choose from.` instead.

```ts
// src/core/commands/CommandHandler.ts
export type CommandHandler = (
  command: Command,
  context: TurnContext,
) => readonly Effect[];
```

Handlers **return** effects and emit no events directly; `EffectApplier` is the
only state mutator. `TurnContext` carries the read-only state, the injected
`Random`, the content bundle, the turn number and the `Command` being handled
(§8). Name resolution is tiered: room scope first, then area, then world, with
the eight-phase `PHASES` table of `NameMatching.ts` applied unchanged inside
each tier. An empty tier falls through to the next; an ambiguous tier resolves
nothing and never falls through, so there is **no disambiguation prompt**. Every
tier keeps the availability filters: items visible in the current room, actors
seeded in the current state, scenery of the current room.

An alias entry is a plain string or `{ name, scope }`, where `scope` is
`world`, `area`, a room ID or a list of room IDs. A plain string takes its
owner's default scope: world for items and actors, the owning room for scenery.
Alias identity is scoped: world-scope names stay globally unique, equivalence is
checked within one scope, and a same-owner same-scope exact repeat fails while a
cross-scope repeat is allowed. A scoped name equivalent to a world-scope name is
allowed and warns once per (alias entry, world-scope name) pair (§3.3). An
article-led alias is rejected, because the command seam strips one article
before matching. A room scope's identity is set equality after de-duplication,
so room order and repetition never split one scope into two. The command seam in
`resolveGameCommand()` strips exactly one leading article (`the`, `a`, `an`)
from each noun phrase before name resolution. `NameResolver` and the scenery
fallback never strip, so a typed article is removed exactly once. The article
rule in §5.3 governs generated display names, not resolution.

Every covered item text field (§3.2) is read through `resolveItemText()` in
`src/core/commands/ItemText.ts`, which returns one resolved view: each present
field is selected by `selectText()` (§3.2) and a field absent on the item
stays absent, except `description`, which is always present as `''` when the
item omits it. Item variants resolve at handler time against the state the
command read, before that command's effects are applied, so a variant keyed
on a flag its own command will set reads the pre-effect value. No call site
reads the raw `ConditionalText` union. Fallback chains use nullish
coalescing, so a resolved `''` is a present value and does not fall through
to the next field.

`look in|inside|into <remainder>` reads as `use <item>`: the remainder is
resolved like any other noun phrase, and the command becomes `use` only when it
resolves to an item. An unresolved phrase, an actor or a scenery name keeps the
plain `look`. `look at` stays the `examine` alias.

The verb and alias tables are engine constants (not content), but individual
item/actor aliases come from content. Room `aliases` are retired: the schema
reports `rooms[].aliases` as a retired key
([content-toolchain.md §2](content-toolchain.md#2-authoring-format)), movement is
by direction, and `NameResolver` never resolves a room name.

`use <item> [on <target>]` is the canonical syntax and help line, and
`turn`, `calibrate` and `ring` are its aliases. It resolves the whole noun phrase
before splitting an item/target pair: `use dot sigil` resolves the `dot sigil`
item, not the pair `dot` and `sigil`, even when `dot` alone names an actor. A
prepositioned `use <item> on <target>` is split at `on`, `with` or `using` first;
the pair reading applies only when the whole phrase names no item. A particle
form such as `turn on the lantern` leaves the item half empty and stays `unknown`.

`take` transfers a visible portable item to the player. A
visible item whose `portable` is `false` is never transferred: it stays in the
room and remains examinable, and the handler emits exactly one `message` effect
using the item's resolved `refusalText` when present, otherwise the generic
take refusal (§5.4). The fallback is nullish: a resolved `''` is a present
value. This is in-world feedback under
[narrative-principles.md §2](../content/narrative-principles.md#2-register-and-voice), not a parser-style
denial. `drop` shares `takeHandler()` and is unaffected
by `portable`: it transfers from the player to the room.

Neither `take` nor `drop` acts on room scenery. A visible scenery name answers
the fixed scenery line (§5.4) with no transfer and no flag change.

The soup and pudding form one take group for the XOR trial. The first take of
either dish claims `xor-one-dish`. A later take of either dish is refused with
that item's resolved `useText.blocked`, then resolved `refusalText`, then the
generic take refusal, and transfers nothing: the dish keeps its owner and the claimed flag
stays set.

`use` and `put` accept a **visible source**: a carried item, a visible room item
or a visible scenery ID. `use` has an optional target and `put` requires one;
both targets must be visible. `put` derives `fromOwnerId` from live state —
`player` when the source is carried, otherwise the current room — and sends a
scenery target's transfer to that room. An unreachable source keeps the source
refusal (§5.4). This is the runtime allowance for the authored
trace, whose rows act on room items and scenery without an intervening `take`
([walkthrough.md §8.6](../content/walkthrough.md#86-trace-pinned-verb-action-rows-the-w6-contract)).

A successful `unlock <item> <target>` sets `unlocked:<targetId>` and emits one
`message` effect: the target's resolved `unlockText` when present, otherwise the
exact fallback "You unlock it." The field is read from the item being unlocked,
not from the key. The other failure paths keep their fixed lines. An `unlock` of
a target that is already unlocked emits exactly one fixed `message`, "It is
already unlocked.", and writes no flag: the authored `unlockText` is not
repeated and no state changes. A target is already unlocked when
`unlocked:<targetId>` is `true`, or when its card declares `lockable: false`:
`lockable: false` wins over `locked: true`, so no lock is ever turned on it. For
a lockable target, an absent or `false` flag keeps the successful path above.

A target may declare the keys its lock accepts with `unlockedBy` (§3.2),
mirroring `targetedUses` and `targetedPuts`; the engine hard-codes no key ID.
Existing gates keep their order and fixed friendly lines: the non-portable item
nudge, the key-carried check, the target-visibility check and the
already-unlocked check. When the target declares `unlockedBy`, only a typed item
whose ID is in that list is accepted. A match sets `unlocked:<targetId>` true
and emits one reply message: the target's resolved `unlockText`, else
`You unlock it.`. The key is not consumed and the fixture is not opened.

A non-matching key against a non-empty list emits one in-world message naming
the declared key or keys, for example `The practice cabinet only turns for the
practice key.`, and changes nothing: no flag is written. An explicitly empty
list (`unlockedBy: []`) declares a lock that accepts nothing and emits one
in-world message, for example `The practice cabinet has no lock to turn.`, with
no flag written. A target with no `unlockedBy` keeps the generic behaviour
above, so any carried item turns it. No path throws, including a missing item or
target definition, an empty ID or an empty list.

The bare-unlock nudge is resolved during command resolution, before a
`TurnContext` exists: the resolver reads the target item's `unlockNudge` as a
plain string and selects no variant text (§3.2, §5.1). A pair form, with or
without a preposition, never speaks the nudge and follows the unlock handler
paths above. The nudge is carried as the reply of an `unknown` command.

A small authored-use table handles bare `use <item>` with no target: the
calibration dial in `room-assistance-records`, the practice bell in
`room-assistance-demonstration`, and the Boole Study rows for the left and
right bell cords, the left and right burners, the sign, levers A and B, the
check plate, the check dial and the targeted press handle. The Boole rows
follow the design recorded in the Boole Study cards, starting with
[rooms.yaml](../content/1-6-logical-operators/rooms.yaml). The
approved prose for the dial and bell is carried by the accepted item cards in
[rooms.yaml](../content/assistance-ward/rooms.yaml)
(`item-assistance-calibration-dial`, `item-assistance-practice-bell`); the
dial's `use` producer and its `assistance-dial-calibrated` flag are recorded in
[puzzle-calibrate-assistance](../content/assistance-ward/puzzles.yaml)
(`authoring.producedBy`).
For these rows the table holds IDs, prerequisites and the flag to set; all
player-facing text comes from the item (§3.2), preferring `interactionText`
and falling back to `useText`. With all five dial prerequisites set, the
producer emits one `message` from `useText.success` and one `set-flag
assistance-dial-calibrated: true`; with any missing, it emits only
`useText.blocked` and leaves state unchanged. The bell has no prerequisites
or flag and emits one `message` from its authored `useText.success`,
changing no state, on the first ring and on every repeat. A producer
with neither text field replies with its `description` when its prerequisites
are met; a blocked producer without `blocked` prose emits no authored effect,
and the handler's fallback answers instead: the nudge when the pair would work
as a `put`, otherwise the fixed refusal (§5.4).

A conditional authored-use row may declare a pattern instead of a flat
prerequisite list. `all` names flags that must be set, `none` flags that must be
clear, `rows` the expected row states (each a flag, a label and its expected
`lit` value) and `reset` flags cleared when the pattern fails. The engine runs
the pattern generically; no content flag name appears in engine logic. Success
sets the row's flag, when it declares one, and speaks the success line. Failure
clears every `reset` flag and speaks the blocked line, with `{row}` replaced by
the first mismatching row's label in declared order. The compound-row dial
labels its rows `00`, `01`, `10` and `11`. A blocked line without the token, or
one whose failure comes from `all` or `none` alone, is spoken unchanged.

The bare form also has a general fallback: a `use <item>` with no target that
matches no targeted row, no authored-use row and no fixed `USE_INTERACTIONS`
row emits one `message` with the item's authored `useText.success` and changes
no state. The fallback reads only `useText`, never `interactionText`. The
condition is which rows match the command as given, not the
item's shape: an item whose `targetedUses` rows address other targets still
reaches the fallback when none of them matches. An item with no `useText`
keeps that fixed refusal instead. A matched row owns the response even when it
declines, so the fallback fires only when nothing matches. A compound-action
half must not carry `useText`: its bare form matches no targeted row and would
speak success while the requirement is unmet (§5.1). Its authored prose belongs
in `interactionText`.

A `put` interaction row may omit `itemId` to match any item put into its
target. Rows come from the code table and from `targetedPuts` on the target
item's card, whose row shape is the `TargetedPut` definition in
[§3.2](#32-world-area-room-and-item-definitions); a card row applies only when
the player's room equals its `roomId`. The candidates rank in a fixed order: a card row specific to the put
item, a table row specific to it, a card wildcard row, then a table wildcard
row. A specific row therefore wins over a wildcard row regardless of source or
declaration order, and a card row shadows a table row of equal specificity.

A matched row transfers the item first; a destructive row consumes it instead.
A row is destructive when it sets `destroysItem`, removes the put item with an
explicit `remove-item`, or transfers the put item from the player to another
owner. The row's other effects emit in order: its `flags`, then its `effects` in
declared order, then one expanded `remove-item` when the row is destructive and
no effect already takes the put item from the player, then its reply. So one
destruction emits one `item-moved` event. A destructive row refuses an uncarried
item (§5.4); the protected-item refusal is in
[§5.1](#51-door-and-container-verbs).

A row replies with its literal `text` first, or with card text when it is
authored to speak it. The literal row text keeps precedence and is never
resolved; only the spoken card line reads the resolved view
(`resolveItemText()`), as `interactionText.success`, then `useText.success`,
then `description`, from the target for a `speaksTargetText` row or the put
item for a `speaksItemText` row. `targetedPuts[].text` is not part of that
view. A wildcard card row
may speak the item, and then speaks the actual item put. A row carries at most
one reply source: one of `text`, `speaksItemText`, `speaksTargetText` or
message effects, which count as one source however many there are. The four
operator portrait rows use the item text, so hanging a portrait speaks its own
card's success line.

A put row repeats on every match; there is no spoken-row guard.

The targeted `use <item> on <target>` seam is authored on the item card rather
than in an engine table. The item card author supplies the `targetedUses` entries
and all prose shown to the player, and the schema fixes their explicit shape
([content-toolchain.md §2](content-toolchain.md#2-authoring-format)). Generation
copies the field into `ItemDefinition` verbatim and invents no values
([content-toolchain.md §5](content-toolchain.md#5-generation)). The USE handler
consumes the field (§5.1). The seam is generic: each card chooses its own flag
name, target item and room, so the engine hard codes none of them.

A targeted `use` whose `useInteraction()` returns `undefined` asks whether the
same pair would work as a `put`. When `putInteraction()` matches a row and
`putRefusal()` allows it, the handler answers with the nudge line (§5.4),
naming the item and target by their resolved display names. It changes no state
and never runs the PUT. Both `use <item> on <target>` and the bare pair
`use <item> <target>` nudge. A matched row that returns an empty effect list is
not a miss, so it never nudges. An unmatched pair, or a row `putRefusal()`
rejects such as a destructive row with an uncarried item, keeps the mechanism
refusal (§5.4). A matched non-destructive row nudges even while an unsolved
puzzle still needs the put item, because `put` succeeds there.

### 5.3 Display names in generated lines

Take-from-container, `put`, `take`, the `give` handover, the `show` display line,
the `Talking with ...` conversation chrome, the inventory listing, the examine
container-owner line, the repeated-use refusal
([§5.1](#51-door-and-container-verbs)) and the two unlock refusals name actors
and items through one shared display helper. A container name follows the same article rule as
the item it holds, and a name that opens a sentence takes the capitalised
articled form. The helper governs naming only: command resolution uses the
lowercase aliases; when a display lookup fails the engine falls back to the raw
ID rather than inventing a name.

An actor card may carry `displayName`, the exact form to print in a transport
line (`You hand X to <displayName>.`) and in conversation chrome
(`Talking with <displayName>.`). Cards without it remain valid. The fallback
capitalises word initials of the alias, keeps leading articles (`the`, `a`,
`an`) lowercase and preserves words already in block capitals. It is a
best-effort default: a form it cannot derive, such as the acronym `AI`, must be
authored on the card. No acronym exception table exists in code.

For items the helper uses the authored `name:` verbatim and applies a separate
article rule. A name in block capitals with at least one letter is a proper name
and takes no `the`; every other name keeps `the`. Names are never derived from
IDs and dashes are not replaced (`patch-bay legend` keeps its dash), so a
take-from-container line reads `You take CLIVE from the practice cabinet.`

### 5.4 Fixed replies for the item verbs

These engine-owned lines answer `use`, `take`, `drop` and `put` when no authored
content speaks. Angle-bracketed parts are filled from resolved display names
(§5.3), never printed literally: the nudge uses the bare name, and the take
lines apply the article rule. `take` checks portability and an existing copy
before visibility; `use` and `put` check the source before the target.

| Situation                                                                                                   | Exact reply                                                               |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `use` or `put` names a source the player cannot reach                                                       | `You are not carrying that.`                                              |
| `use` or `put` names an invisible target, or `take` a portable, uncarried invisible item                    | `You cannot see that here.`                                               |
| `use` with a target matches no USE row, and the PUT path would accept the pair                              | `That does not fit as a use. Put <item> on <target> instead.`             |
| `use` with a target matches no USE row, and the PUT path would not accept it                                | `That does not fit the mechanism here.`                                   |
| `take` or `drop` of visible room scenery                                                                    | `That is part of the room. It stays where it is.`                         |
| `take` of a non-portable item with no `refusalText`                                                         | `You cannot take that item with you.`                                     |
| second `take` of a carried item                                                                             | `You already have <item> with you. Check your inventory or try using it.` |
| destructive `put` of an uncarried item                                                                      | `You can only put in what you are carrying.`                              |
| unmatched `put` of an item still needed by an unsolved puzzle, or a `put` row that removes or transfers one | `That is still needed for something unfinished here.`                     |
| successful `take` from a fixture                                                                            | `You take <item> from <container>.`                                       |
| successful `take` of a room item / `drop`                                                                   | `Taken.` / `Dropped.`                                                     |

The scenery line answers before any transfer or take-group claim, so a scenery
name moves nothing and claims no group flag.

## 6. Canonical event union and rendering

This is the single canonical `GameEvent` union. Every other document links here.

```ts
// src/core/events/GameEvent.ts
import type { LocationOption } from '../locations/index';

export interface RoomSummary {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly locations: readonly LocationOption[];
}

export type GameEvent =
  // baseline
  | {
      readonly type: 'message';
      readonly text: string;
      // Narrow discriminator for room-description re-reads (`look`).
      readonly roomDescription?: true;
      // Structured room-entry lines for room descriptions. When present, the
      // formatter uses these instead of splitting `text`, so internal newlines
      // inside a description line are preserved.
      readonly lines?: readonly string[];
    }
  | { readonly type: 'room-entered'; readonly room: RoomSummary }
  | {
      readonly type: 'score-changed';
      readonly delta: number;
      readonly total: number;
      readonly reason: string;
    }
  | { readonly type: 'topic-completed'; readonly topicId: string }
  | { readonly type: 'lives-changed'; readonly lives: number }
  | {
      readonly type: 'game-over';
      readonly reason: string;
      readonly finalScore: number;
    }
  | { readonly type: 'game-won'; readonly finalScore: number }
  // NPCs
  | { readonly type: 'conversation-started'; readonly actorId: string }
  | {
      readonly type: 'npc-spoke';
      readonly actorId: string;
      readonly text: string;
    }
  | {
      readonly type: 'conversation-ended';
      readonly actorId: string;
      readonly reason: string;
    }
  | {
      readonly type: 'topic-suggested';
      readonly actorId: string;
      readonly text: string;
    }
  // hazards and puzzles
  | {
      readonly type: 'hazard-triggered';
      readonly hazardId: string;
      readonly reason: string;
    }
  | { readonly type: 'puzzle-activated'; readonly puzzleId: string }
  | {
      readonly type: 'puzzle-solved';
      readonly puzzleId: string;
      readonly topicId?: string;
    }
  // quiz combat
  | {
      readonly type: 'quiz-started';
      readonly quizId: string;
      readonly actorId: string;
    }
  | {
      readonly type: 'question-asked';
      readonly quizId: string;
      readonly questionId: string;
      readonly prompt: string;
      readonly options: readonly string[];
    }
  | {
      readonly type: 'answer-evaluated';
      readonly quizId: string;
      readonly questionId: string;
      readonly correct: boolean;
      readonly explanation: string;
    }
  | {
      readonly type: 'quiz-ended';
      readonly quizId: string;
      readonly passed: boolean;
      readonly reason: string;
    }
  // hints
  | {
      readonly type: 'hint-shown';
      readonly hintId: string;
      readonly level: number;
      readonly text: string;
    }
  | {
      readonly type: 'hint-penalty-applied';
      readonly hintId: string;
      readonly delta: number;
    }
  // bookkeeping
  | {
      readonly type: 'flag-changed';
      readonly flag: string;
      readonly value: boolean;
    }
  | {
      readonly type: 'item-moved';
      readonly itemId: string;
      readonly fromOwnerId: string;
      readonly toOwnerId: string;
    }
  | {
      readonly type: 'actor-state-changed';
      readonly actorId: string;
      readonly stateId: string;
    }
  | {
      readonly type: 'knowledge-gained';
      readonly actorId: string;
      readonly topicId: string;
    }
  | {
      readonly type: 'node-entered';
      readonly actorId: string;
      readonly nodeId: string;
    }
  | { readonly type: 'node-exited'; readonly actorId: string }
  | {
      readonly type: 'scheduled';
      readonly eventId: string;
      readonly kind: 'fuse' | 'daemon';
      readonly remainingTurns: number;
    };

export interface EventBus {
  publish(events: readonly GameEvent[]): void;
  subscribe(listener: (event: GameEvent) => void): () => void;
}
```

`EventBus.publish` takes the whole turn batch; the interface is in
[`src/core/events/EventBus.ts`](../../src/core/events/EventBus.ts).

`score-changed.total` is the running total owned by `ScoreTracker`; it is the
sum of `AreaProgress.earnedScore` at the moment of observation. It is not read
from a save, and no other writer exists.

### 6.1 Event to view mapping

A pure formatter turns the batch into transcript lines and panel updates:

```ts
// src/ui/formatEvent.ts
export function formatEvent(
  event: GameEvent,
  bundle: ContentBundle,
): readonly string[];
```

Channels are split by whether the text may be interpreted as Markdown:

| Channel                                                                                                                                     | Mode                 |
| ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Player command echo (`> raw input`)                                                                                                         | Plain only           |
| Status bar text, save status, errors                                                                                                        | Plain                |
| Sidebar score panel                                                                                                                         | Plain                |
| Formatted game events (`message`, `npc-spoke`, `hint-shown`, `answer-evaluated`, `room-entered`, `question-asked`, score/lives/topic lines) | Markdown block       |
| Quiz options                                                                                                                                | Markdown inline only |
| Quiz prompt and explanation                                                                                                                 | Markdown block       |
| Hint text                                                                                                                                   | Markdown block       |

The command echo stays plain: `> **look**` would otherwise be read as a
blockquote and lose the `>` prompt. Status, sidebar and save text are never
interpreted: the sidebar's `Ducks collected: N / M` line is plain text, with no
Markdown interpretation. The generated fixture reveal line is Markdown block
text through the same `message` channel; only the revealed handleable item names
are bold. The authored `blockedText` exit fallback, item `useText` replies and
`unseen-actor` replies are Markdown block text through the same `message`
channel; no new channel is needed.

Room entry is transcript entries in this order: a `##` heading, a blank line, the
description, an `Exits:` line, then one line per location. The blank line is a
real entry and must occupy height. `look` produces the same shape through one
shared helper in core (`roomEntryLines()`), so the two paths cannot drift.
Authored content headings start at `###`, because `##` belongs to the location.

Room entry text is a snapshot. `buildRoomSummary()` in `src/core/locations/index.ts`
resolves the entered room's description with a neutral context
(`neutralContext()`, §8) while the `move-player` effect is applied, before
`ScoreTracker` records the visit in phase 5. A variant keyed on
`visited-room` of the entered room therefore reads the pre-entry value in the
entry summary and the post-entry value on a later `look`; the exit states
generated in the same summary read the same snapshot. Authored cards cannot
key a room's own description or exit preconditions on that room's visit
(§3.3).

A `message` carrying `roomDescription: true` is room-description text from
`look`. `formatEvent()` resolves its `${npc:...}` and `${item:...}` markers to
visible bundle names per line before the Markdown lexer runs, with the existing
sentence-initial capitalisation, and emits the same room-entry shape as
`room-entered`. It uses the structured `lines` field when present, and falls
back to splitting `text` on newlines. An ordinary `message` stays byte-for-byte
as given and gains no entity span. Markers are authored only in
`rooms[].description`; item descriptions, dialogue, hints, quiz text and Help
keep their Markdown rules. The DOM classes are owned by [§7.1](#71-dom-layout).

Room-card scenery can answer `examine` with conditional text derived from live
flags: the scenery description's variants select on game state. Room entry
prose stays authored on the room card.

| Event(s)                                                                                                                                 | Transcript                                                                                                                               | Panel update                |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `message` with `roomDescription: true`                                                                                                   | room-entry shape with entity markers resolved to visible names                                                                           | —                           |
| `message` (ordinary), `npc-spoke`, `hint-shown`                                                                                          | Markdown block, text as given                                                                                                            | —                           |
| `topic-suggested`                                                                                                                        | suppressed — no transcript line; `Game` keeps its text as `ConversationView.prompt` metadata (§7.2)                                      | —                           |
| `answer-evaluated`                                                                                                                       | one Markdown block line: `Correct.` or `Incorrect.` followed by a space and the event's `explanation` unchanged                          | —                           |
| `room-entered`                                                                                                                           | `## <title>`, blank line, description, `Exits:`, then one location line per exit (`🔓**South:** Area name - *note*`)                     | ScorePanel via view data    |
| `question-asked`                                                                                                                         | prompt as Markdown block, then numbered options as Markdown inline                                                                       | QuizPanel                   |
| `score-changed`                                                                                                                          | no line without a real gain; on a real gain, the score gain line below, with no internal `reason` string and no room ID                  | ScorePanel via view data    |
| `topic-completed`                                                                                                                        | topic line below, with the title derived from `topicId` via the bundle                                                                   | ScorePanel via view data    |
| `lives-changed`                                                                                                                          | lives line below                                                                                                                         | ScorePanel (lives)          |
| `hazard-triggered`, `conversation-started`, `conversation-ended`, `quiz-started`, `quiz-ended`, `hint-penalty-applied`                   | suppressed — no transcript line, no internal ID or debug string                                                                          | —                           |
| `puzzle-activated`                                                                                                                       | suppressed — no transcript line, no internal puzzle ID or repeated activation notice                                                     | ScorePanel via view data    |
| `puzzle-solved`                                                                                                                          | suppressed — no transcript line, no internal ID or implementation string; the single `topic-completed` line shows the completion outcome | ScorePanel via view data    |
| `game-over`, `game-won`                                                                                                                  | final message with score                                                                                                                 | SaveControls Restart button |
| bookkeeping events (`flag-changed`, `item-moved`, `actor-state-changed`, `knowledge-gained`, `node-entered`, `node-exited`, `scheduled`) | suppressed — no transcript line                                                                                                          | —                           |

The generated value lines are fixed:

| Generated line   | Transcript text                                                               |
| ---------------- | ----------------------------------------------------------------------------- |
| Score gain       | `You earned **1** point.` at a delta of 1, `You earned **N** points.` above 1 |
| `score` command  | `Your score is **12**.`                                                       |
| Lives change     | `Lives: **2**.`                                                               |
| Topic completion | `Topic completed: **Data representation**.`                                   |
| Fixture reveal   | `You open it. Inside: **CLIVE**, **Practice block**.`                         |

Only the value is bold: the interpolated number on the status lines, or each
revealed item name on the fixture reveal line. The numbers and names are
examples of the agreed copy, not constants. A delta of 1 uses the singular
form. An empty fixture keeps the plain `You open it.` and closing keeps
`You close it.`

A **real gain** means a positive `delta` on `score-changed`; zero and negative
deltas yield no line. The transcript is a player-facing view, not a complete
event trace: internal-state events are omitted, and panels carry current state
through `GameViewData` (§7.2) rather than replaying the batch. The effect →
event mapping in §9 still holds for the event pipeline; suppression happens
only at render time. Submitted commands **are** echoed to the transcript as
`> <raw input>` before their resulting batch is rendered. A typed `restart` is
intercepted as a meta action before core dispatch (§4.1) and its echo is cleared
with the transcript, so the fresh game starts at the initial room batch. Every
other command keeps the echo rule.

`topic-suggested` is render-suppressed: `formatEvent` returns no transcript
line for it. The event is still emitted, and `Game` still stores its text as
`ConversationView.prompt` for other consumers and metadata (§7.2). The prompt's
player-facing form is the numbered menu label: `ConversationPanel` renders
`Talking with X.` and labels derived from each topic's authored `prompt` via
`menuLabel` (§7.2), and MUST NOT render `conversation.prompt`. The transcript
therefore no longer shows the question an answer belongs to. That is the
accepted cost of a cleaner first-time screen.

### 6.2 Authored Markdown affordances (N10)

Player-facing prose is constrained Markdown. Styling describes an affordance, not
a taxonomy: it gives one precedence rule when a noun is also a door or a person,
matches the parser's command families, and is taught in `help`.

A room description marks a person with `${npc:<actor-id>}` and a thing with
`${item:<item-id>}`. The marker replaces the noun alone, leaving its article and
adjectives as ordinary prose. Only `rooms[].description` takes markers; item
descriptions, dialogue, hints, quizzes and Help keep the Markdown rules below.
Scenery keeps `**bold**` and exits carry no styling, because wayfinding is the
generated location line. No exit or scenery marker exists. Marker resolution and
sentence-initial capitalisation are owned by §6.1.

Outside room descriptions, and for scenery inside them, the styles are:

| Style               | Meaning                                    | Commands it advertises                               |
| ------------------- | ------------------------------------------ | ---------------------------------------------------- |
| `**bold**`          | A thing the player can handle              | `examine`, `take`, `use`, `open`, `put`              |
| `***bold italic***` | A person the player can address            | `talk-to`, numbered menu pick, `bye`, `give`, `show` |
| `*italic*`          | Only the note on a generated location line | None                                                 |
| Plain               | Scene, atmosphere, abstract nouns          | None                                                 |

A room description carries no italic direction span: a way through is never
styled inside a sentence. The boot and authoring walk behind this rule covers
every string a room description can render — a plain string, the block
`default` and each variant `text` — with reported tokens deduplicated across
the field. A noun that is both a thing and a way through is styled
once, as the thing:

```text
The **east door** is bolted.
A **port label** on the east socket reads LIVE.
```

Do not stack `***` on a door or scenery; bold italic marks a person alone.

In a room description, every interactable is styled on its first mention,
non-interactables are not, and the room sets the number of spans rather than a
cap.

Guardrails:

1. **Resolvable spans only.** A marker ID must name a declared actor or item. A
   bold span must resolve through an item or actor name or alias, or a scenery
   entry. Italic appears only as the note on a generated location line, never as
   a direction span in a room description. Bold must never promise an `EXAMINE`
   that fails. The generated location line is an index, not authored prose, so
   this does not bind its direction labels.
2. **First mention only.** Mark or style a noun on its first mention in a room
   entry or message; repeat mentions are plain.
3. **No rhetorical emphasis.** No `*very*`, no `**never**` and no bold for
   shouting. Rewrite a sentence that needs stress; the cues stay unambiguous.
4. **Formatting supplements presence.** Every styled noun sits in a physical
   clause; no "Items here:" lists or labels stand in for prose
   ([pattern log](../content/pattern-log.md#presence-not-labels)).
5. **No styles in titles, names, aliases, topic prompts or quoted speech.**
   Dialogue stays in quotation marks; inline code is allowed when an NPC dictates
   code or a value.
6. **No emphasis in hints, quiz prompts, quiz options or quiz explanations.**
   Inline code, lists, tables and fences are enough; emphasis must not cue an
   answer.
7. **Accessibility does not depend on styling.** Screen readers flatten bold and
   italic and do not announce colour or weight, so each cue is additional and the
   words carry the meaning. An entity gets no aria label or screen-reader-only
   text.

Where each format belongs:

- **Room description:** paragraphs by default; ID markers for interactables and
  `**bold**` scenery; inline code sparingly. Keep the presumption against lists:
  a flat list with one idea per item is allowed only where it genuinely improves
  clarity, such as where the alternative would be a comma-separated run or a
  series of very short sentences. The allowance applies to every room
  description. No tables, fences or links. The
  [N8](areas.md#write-the-room-first) length limit still applies.
- **Generated location line:** no paragraphs; `**Direction:**` labels, a plain
  destination and an optional italic note. It is an index, not prose, so italic
  here is not a way through. No inline code, lists, tables, fences or links.
- **Item or actor description:** paragraphs, emphasis and inline code; lists when
  they teach, otherwise sparingly; tables for reference objects or a teaching
  comparison; ASCII-diagram fences when they teach; no links.
- **NPC dialogue or node text:** paragraphs and inline code for code and values;
  lists in a teachable reply (otherwise sparingly), tables in a teachable reply,
  and fences for machine readouts or an ASCII diagram in a teachable reply; no
  emphasis or links.
- **Hint:** paragraphs, inline code, lists for steps, tables for comparisons and
  fences for code; no emphasis or links.
- **Quiz prompt and options:** prompt paragraphs only, with inline code for
  expressions; a table only in the prompt, for one the player completes or reads,
  never in options; no emphasis, lists, fences or links.
- **Quiz explanation:** paragraphs, inline code, lists, tables and fences; no
  emphasis or links.
- **Help, title and credits:** paragraphs, group headings and the legend, inline
  code for syntax, lists and a directions table if useful; no fences. Links only
  to GitHub Pages when requested.
- **Anywhere:** no raw HTML, images or decorative rules.

A **teachable reply** or **teaching item text** is one whose job is to teach or
clarify a topic point ([teachable interactions](../content/teachable-interactions.md)).

**Links.** The renderer permits only the GitHub Pages site
`https://h-arnold.github.io/CompSciQuest/` and paths beneath it (§7.1). Links are
allowed by the renderer but must not appear in content unless the user explicitly
requests one; the default is no links. Link text is descriptive, never a bare URL
or "click here", and a link is never required to understand or solve anything.
Disallowed links render as plain label text.

## 7. UI structure and view-model

### 7.1 DOM layout

The app uses plain DOM and one stylesheet (`src/ui/style.css`). No UI framework.
"Browser window" is visual chrome, not a nested browsing context.

```
#app
└─ .window
   ├─ .titlebar                  home link with logo and title, save status, theme toggle
   ├─ .tab-bar                   role="tablist": Game, Help, Saves
   ├─ #help-panel                role="tabpanel", hidden by default
   ├─ .workspace                 hidden until the first published batch
   │  ├─ #game-panel             role="tabpanel", owns the ARIA panel wiring
   │  │  └─ main                 retains the main landmark
   │  │     ├─ .transcript-toolbar  read aloud, hidden without speech
   │  │     ├─ .output-log        transcript, role="log" aria-live="polite"
   │  │     ├─ .conversation-panel · .quiz-panel · .hint-panel
   │  │     └─ .terminal          input and Enter button
   │  └─ aside
   │     ├─ .score-panel
   │     ├─ .command-reference-panel
   │     └─ #saves-panel         role="tabpanel", hidden by default
   │        ├─ .save-controls    five buttons
   │        └─ .slots-panel
   ├─ .title-overlay             TitleScreen, covers the window until the first published batch
   └─ .window-footer             Licences and Source code external links
```

`.workspace` is revealed after the first published batch. `#game-panel` holds
`OutputLog`, `ConversationPanel`, `QuizPanel`, `HintPanel` and `Terminal`. In
the wide layout the `aside` holds `ScorePanel`, `CommandReferencePanel` below
it and `#saves-panel`; at a narrow viewport the command reference sits in
`main` after `Terminal` instead. `.title-overlay` offers Continue and New
Game.

On desktop widths from 48.0625rem the `.window` fills the viewport height with
`calc(100vh - 4rem)`, using the 2rem margin above and below set by `#app`. The
workspace and transcript absorb the spare height. While a dialogue, quiz or
hint panel is open that panel keeps its natural height and the transcript gives
up space, so the titlebar stays visible without page scroll. Narrow viewports
keep the stacked, scrollable layout and the transcript keeps a `20rem` minimum.

While `.title-overlay` is visible, every chrome element behind it is inert for
pointer and keyboard: the titlebar (including the theme toggle), the tab bar,
the help panel, the workspace and the footer links. Inertness is removed when
the overlay is dismissed after the first published batch. The theme toggle is
therefore deliberately not usable before then, which is intended behaviour, not
a bug. The overlay carries modal dialog semantics: `role="dialog"`,
`aria-modal="true"` and `aria-labelledby` pointing at its heading.

`.window-footer` holds two external links, "Licences" to the repository NOTICE
and "Source code" to the repository, both with `target="_blank"` and
`rel="noopener noreferrer"`. It is in the DOM from boot under the title overlay
and appears with the rest of the chrome once the overlay dismisses. CSS gives it
a top border, `font-size: 0.8rem` (smaller than the 16px body text), wrapping
links with a gap, the accent link colour and focus treatment used elsewhere in
both themes, and less padding at narrow viewports.

The tab bar is present from boot under the title overlay. Game is the default
tab. Each tab carries `aria-controls` for its panel and each panel carries
`aria-labelledby` for its tab. The selected tab carries `aria-selected="true"`
and `tabIndex=0`, and the other two carry `aria-selected="false"` and
`tabIndex=-1`. Arrow keys, Home and End move focus between tabs in DOM order.
Switching a tab toggles `hidden` on the three ARIA panels and updates
`aria-selected` and `tabIndex`. The overlay stays above the tabs until it
dismisses.

The Game tab keeps the score visible. The Help tab hides the `aside`. The Saves
tab hides `ScorePanel` while revealing the save controls and slot list.
`ScorePanel` remains in the game view and does not move into the Saves tab. The
Saves tab also hides `CommandReferencePanel`, with the same mask as
`ScorePanel`. `GameWindow` tracks the active tab and reapplies that mask on
every panel refresh, including when relocation has moved the panel into
`main`, out of the hidden `aside`.

The Help tab is read only. It renders the output of `helpText()`, the same
string the `help` command emits, through the allowlisted Markdown boundary
described below. `#saves-panel` owns the five save controls, Save, Load,
Download, Import and Restart, and the slot list. Those buttons produce the same
meta actions as the typed aliases (§4.1).

The titlebar's home link wraps the favicon and the `CompSciQuest` title. Its
`href` is `./`, so either element returns to the title overlay. The title is
1pt larger than the room heading in the transcript.

The titlebar theme toggle switches between a light and a dark palette. Both
palettes are CSS custom properties on a `data-theme` attribute on the document
element. Light mode uses a blue accent and dark mode a cyan accent on a dark
blue background. The accent colours the active tab, inline code, headings,
links, focus rings and selected text. Text, borders and focus rings stay
readable in both palettes. The toggle keeps the stable accessible name
`Dark mode` and conveys the state through `aria-pressed`: `true` when the dark
palette is active. A pressed toggle takes the accent border and text colour,
the same treatment as the selected tab, so the state is perceptible in both
palettes.

Dark mode uses a softened off-white for normal transcript text and keeps bold
transcript text pure white at weight 700 with a near-white underline, offset
`0.15em` and thickness `0.08em`. The underline is scoped to transcript bold, so
Help panel section labels keep their weight without it. Light mode renders bold
in the foreground colour at bold weight. This treatment stays for the remaining
[N10 emphasis](#62-authored-markdown-affordances-n10)
in other strings.

Resolved entity spans use the accent in both themes: weight 600 in light mode,
and weight 700 with an accent underline in dark mode at the same offset and
thickness, coloured `rgb(79 240 255 / 65%)`. They carry the affordance that
markers replace in room descriptions. No content-derived class or inline style
is permitted for either treatment.

The choice is written to browser storage under `compsciquest:theme:v1` and
stays out of game saves and the JSON export. With no stored choice the app opens
in light mode, and the toggle tolerates storage that is absent or failing. All text
surfaces use a fixed width font stack defined in the stylesheet.

Panels are mounted once at bootstrap and toggled from the view model, the event
stream or tab selection. They are never destroyed and recreated during a turn.
`GameWindow` keeps one `SlotsPanel` instance, so `refreshPanels()` updates it
while the Saves tab is hidden. `index.html` keeps only `#app`. All markup is
created by `GameWindow` and its children.

`CommandReferencePanel` is created once, with its fill callback wired to
`Terminal.setText`. One guarded `matchMedia('(max-width: 48rem)')` query
decides its single placement: in the `aside` below `ScorePanel` and before
`#saves-panel` when wide, in `main` after `Terminal` when narrow. The initial
placement reads the query match, a change listener moves the same mounted
node, and no second panel is created. When `matchMedia` is unavailable the
wide placement stands and no listener is registered.

`SlotsPanel` renders both banks from `GameViewData.slots`, one row per slot,
showing status, `savedAt`, position and turn. Manual rows offer Save and Load.
Auto rows offer Load only because area arrivals write that bank. The buttons
produce the same `save-slot` and `load-slot` meta actions as the typed aliases
(§4.1). The panel reads no storage itself.

`SlotsPanel` uses the global accessibility rules. Tab order follows DOM order
after the save controls within the Saves panel. The panel reflow uses the
current narrow viewport rule, buttons take the same focus treatment as other
buttons, and status text meets the same contrast rule as the rest of the panel.
CSS owns layout, focus and contrast. The panel adds no styling of its own.

`ConversationPanel` is a labelled region whose topic menu is an ordered list.
Each option is a `<button type="button">` in its list item, activated by click or
keyboard; its one-based index goes through `GameWindow.handleCommand`, the same
command path as a typed digit. CSS decimal markers on the items supply each
ordinal to assistive technology, so no numeral or `aria-label` is added to the
button label. Native button focus gives the visible accent focus ring. When
options are present, a plain `<p>` after the list reads exactly `Type a number
and press Enter, or click a line.` The hint is absent with no options,
including while a quiz is active, and it carries no `aria-live`.

`CommandReferencePanel` is a labelled region: `role="region"` with
`aria-labelledby` naming its `Commands` `<h2>`. Each entry renders as one
`<button type="button">` holding only its command in `<code>`. Group data stays
in the view model, but group headings, bullets, descriptions and the truncation
note are not rendered. The panel carries no `aria-live`.

Clicking an entry only fills the terminal input through
`Terminal.setText(command)`; it submits nothing. The panel hides itself when
`commandReference` is omitted or every group is empty. The full manual lives in
the Help tab and the `help` command, not in this panel.

`Terminal` owns its Enter button: a `<button type="button"
class="terminal-enter">` after the input inside `.terminal`. The button and
the Enter key share `submit()` (§7.2). `focus()` returns focus to the input,
and `GameWindow` calls it after a conversation menu pick submits.

`QuizPanel`'s pass requirement `<p>` is a polite live region
(`aria-live="polite"`), so assistive technology announces it when a quiz
starts.

`OutputLog`'s transcript element carries `role="log"` and `aria-live="polite"`,
so assistive technology announces appended lines without interrupting the
player. The log is a scroll region and carries `tabindex="0"`, so keyboard
users can focus and scroll the transcript in every browser. It appends
formatted events through the Markdown renderers and keeps the command echo
plain ([§6.1](#61-event-to-view-mapping)).

`ReadAloud` mounts `.transcript-toolbar` inside `main`, above the transcript. It
is a `role="group"` labelled `Read aloud` with two native buttons. The speaker
button is an action, not a toggle: its accessible name changes between
`Read last response aloud` and `Stop reading aloud`, and it carries no
`aria-pressed`. While speech is playing the button carries the `is-speaking`
class, which gives the accent border and text colour so the icon glows with the
accent. It reads the latest turn, including a meta-action confirmation,
never the `> command` echo or an earlier turn. The `Auto-read` toggle keeps the
fixed name `Auto-read` and mirrors the preference in `aria-pressed`.

Auto-read defaults to off and reads only completed ordinary commands. It never
reads `save`, `load`, `download`, `import` or `restart`, the batch restored by a
load or import, or the opening batch after the title screen. A new command,
restart or import stops speech in progress. When the browser has no speech
synthesiser the toolbar is hidden rather than disabled.

The preference is stored under `compsciquest:read-aloud:v1` with the values `on`
and `off`, through the guarded helper shared with the theme toggle. Like
`compsciquest:theme:v1`, it is a UI preference outside the save envelope and the
JSON export
([storage-schema.md §2](storage-schema.md#2-envelope-keys-and-file-format)). A
failed read means off and a failed write keeps the in-session choice.

The transcript keeps `role="log"` and `aria-live="polite"` (above). Auto-read
can duplicate that announcement for screen-reader users, which is why it
defaults to off.

Word highlighting is best effort. The spoken text is built from the turn's
rendered text nodes with block elements separated, so adjacent lines and options
never run together. When the platform reports word boundaries and the CSS Custom
Highlight API is present, the spoken word is registered as a `Range` under the
name `compsciquest-spoken`. Its style uses only the selection background and
foreground tokens, with no animation, and it never scrolls the transcript.
Speech still runs, without a highlight, when either API is missing.

A turn anchors the transcript on its echoed command. Content appended during
the turn scrolls so that echo sits at the top of the panel, clear of the border
and padding, so a response taller than the panel is read from its first line
and the rest is reached by scrolling down. A turn that fits inside the panel has
no such offset inside the scroll range, so the clamp leaves it at the newest
line. Content published outside a turn, and the first batch after the title
screen, keep the newest line. A player scroll away from that position is left
alone until the next turn, and a resize re-applies the current anchor only
while the player has not scrolled away from it.

Formatted events pass through a `marked`-based boundary. `renderBlock` uses
`Lexer.lex` and `renderInline` uses `Lexer.lexInline`; both return DOM nodes built
with `createElement`, `createTextNode`, `append` and `setAttribute`. Neither
builds an HTML string, touches `innerHTML` or emits a `style` attribute from
content; unknown token types become text nodes. A resolved entity marker becomes
a `span` whose only class is `entity-npc` or `entity-item`, taken from a fixed
allowlist and never from authored text. Malformed, unknown and unresolved markers
become literal text, and the plain command echo gains no markup. Tables are wrapped in
`div.table-scroll` and use real `table`, `thead`, `tbody` and `th scope="col"`
elements. Lists use real `ol` and `ul`; code uses real `pre` and `code`.
Alignment is a class rather than an inline style, and CSS owns layout, spacing
and contrast.

Links pass an allowlist: scheme `https`, host `h-arnold.github.io`, and path
`/CompSciQuest` or below it. Destinations are parsed as absolute URLs; malformed
URLs and embedded credentials (`username`/`password`) are rejected, as is an
explicit non-default port. Query strings and fragments are permitted because
they do not change the destination. Allowed links carry `target="_blank"` and
`rel="noopener noreferrer"`; every other link, raw HTML and images render as
plain text. Content uses no links by default; the Pages footer link in `help`
is the exception ([N10](#62-authored-markdown-affordances-n10)).

### 7.2 View data

Events are a stream; `ScorePanel` needs current aggregate state and is forbidden
from computing scores itself. `Game.getViewData()` is that state channel.

```ts
// src/application/GameViewData.ts
export interface SpecTopicView {
  readonly id: string;
  readonly title: string;
  readonly specReference: string;
  readonly status: SpecStatus;
  readonly label?: string; // Display override supplied by the view builder. The status field stays canonical.
  readonly complete: boolean;
}

export interface AreaProgressView {
  readonly worldId: string;
  readonly areaId: string;
  readonly worldName: string;
  readonly areaName: string;
  readonly earnedScore: number;
  readonly maxScore: number;
  readonly visitedRoomCount: number;
  readonly roomCount: number;
  readonly topics: readonly SpecTopicView[];
}

export interface QuizView {
  readonly quizId: string;
  readonly prompt: string;
  readonly options: readonly string[];
  readonly questionNumber: number;
  readonly questionCount: number;
  readonly passMark: number;
  readonly remainingWrong: number;
}

export interface ConversationView {
  readonly actorId: string;
  readonly actorName: string;
  readonly prompt?: string; // omitted when there is no suggestion
  readonly options: readonly {
    readonly index: number;
    readonly label: string;
  }[]; // enumerated topics from activeTopicsFor. Empty while a quiz is active
}

export interface HintView {
  readonly hintId: string;
  readonly level: number;
  readonly text: string;
}

export interface CommandReferenceEntry {
  readonly command: string;
  readonly description: string;
}

export interface CommandReferenceGroup {
  readonly heading: string;
  readonly entries: readonly CommandReferenceEntry[];
}

export interface CommandReferenceView {
  readonly groups: readonly CommandReferenceGroup[];
  readonly truncated: boolean;
}

export interface GameViewData {
  readonly status: SessionStatus;
  readonly position: Position;
  readonly turn: number;
  readonly lives: number;
  readonly score: number;
  readonly areas: readonly AreaProgressView[];
  // Optional so hand-built views can omit it; Game.getViewData() supplies it every call.
  readonly roomName?: string;
  readonly activeQuiz?: QuizView;
  readonly conversation?: ConversationView;
  readonly hints: readonly HintView[];
  readonly ducksCollected?: number;
  readonly ducksTotal?: number;
  // Optional so hand-built views can omit it; Game.getViewData() always supplies it.
  readonly slots?: readonly SlotSummary[];
  // Optional so hand-built views can omit it; Game.getViewData() supplies it every call.
  readonly commandReference?: CommandReferenceView;
}
```

When the `tutorial-complete` flag is set, the sidebar shows the label `ward
complete` on the tutorial topic that is not assessed, for example `Game
orientation: ward complete`. This is display only: `SpecTopicView.status` stays `in progress`,
`SpecTopic.status` stays `in progress`, and the topic makes no coverage claim.
`GameViewData` carries the label derived from the flag when the view is built,
and `ScorePanel` presents it as supplied. The flag is already persisted, so the
label needs no save or load path of its own.

The `Talking with ...` chrome names the actor through the shared display rule in
[§5.3](#53-display-names-in-generated-lines).

The rule is: **transcript and transient panels read events; ScorePanel reads
`GameViewData`.** No panel computes scores, resolves aliases or decides game
rules. `ScorePanel` presents the current area's true `areaName`, the current
`roomName` from the room card title, the headline `score` and `lives`, the
current area's `earnedScore`/`maxScore`, visited counts and the linked spec
topics using `SpecTopicCatalogue` labels. Field names are bold and the values
follow a colon. Other visited areas are not shown. `Game.getViewData()` caps
`visitedRoomCount` at the area's declared `roomIds.length`, so the panel never
shows more visits than the area has rooms.

`ConversationView.prompt` stays in the view model for other consumers and
metadata. It is set from the latest `topic-suggested` event and cleared when
the conversation ends; `formatEvent` renders no transcript line for that event
(§6.1). `ConversationPanel` renders `Talking with X.` and MUST NOT also render
`conversation.prompt`. Menu labels come separately from `activeTopicsFor` via
`menuLabel` (below).

`ConversationView` is built from the runtime conversation session, which holds
the session actor's ID and carries no authored state. `ConversationView.options`
carries the enumerated topics for that actor while a session is open: each entry
has an `index` starting at one and a `label` derived from the topic's `prompt`
via `menuLabel`, not from `ConversationView.prompt`. The label is the pupil's own short line, the question
or request they say to the actor. An authored topic carries a non blank `prompt`
([npcs.md §10](npcs.md#10-structural-validation-gates)), and `menuLabel` strips
the surrounding parentheses to give the unparenthesised menu label.
Authors write the line in the pupil's voice and keep active labels distinct
([npcs.md T6](npcs.md#technical-conversation-rules-t)). A missing or blank prompt
fails the `npc-content` gate in authored content, so an empty label occurs only
for a malformed imported save. With no quiz active, `Game.getViewData()` supplies
the list from `activeTopicsFor`. While a quiz is active the conversation menu is
suppressed, so `options` is empty and the `Talking with X.` chrome remains. In
that state a bare number is an `answer` (§5). When no session is open the whole
`conversation` view is undefined, so the list is absent with it. A load, import,
restart or new game creates no session. Terminal `won` or `lost` status closes
the session in the session observer, which emits a `conversation-ended` event
that is suppressed in the transcript.

`ConversationPanel` renders `Talking with X.` followed by the numbered
`options` list as an `<ol class="conversation-options">` when entries exist, and
is hidden when no conversation is active. Each item holds one button carrying
exactly the option's `label` from `menuLabel`; the ordered list and its CSS
decimal markers supply the ordinals, and the button gets no added numeral or
`aria-label` (§7.1). Clicking or keyboard-activating it submits its one-based
`index` through `GameWindow.handleCommand(String(index))`, the same `select-topic`
seam as typing the bare digit.

`ducksCollected` and `ducksTotal` are optional on the interface so hand-built
views can omit them; `Game.getViewData()` always supplies both. `ducksTotal` is
the number of authored ducks in the game and `ducksCollected` is the number
acquired in this save. `ScorePanel` presents them as the plain-text line
`Ducks collected: N / M` and derives no counts or rules itself. The line
appears only when at least one duck is authored, and it is UI chrome, not game
prose: characters never mention it
([narrative-principles.md §8](../content/narrative-principles.md#8-fourth-wall)).
The collectible contract itself is owned by
[areas.md §The duck collectible](areas.md#the-duck-collectible).

`slots` is optional on the interface so hand-built views can omit it;
`Game.getViewData()` always supplies it. It lists manual slots 1 to 5 first and
then auto slots 1 to 5, using the `SlotSummary` shape from
[storage-schema.md §10](storage-schema.md#10-api-contracts). A summary is
`empty`, `valid` or `invalid`. A valid summary carries `savedAt`, `position` and
`turn`. An invalid summary carries `status` `invalid` only, with those fields
omitted even when they parse from the stored text. `Game.getViewData()` builds
the list on every call, so `SlotsPanel` reads no storage and derives no slot
state.

`commandReference` is optional on the interface so hand-built views can omit
it; `Game.getViewData()` builds it from current state on every call through
`commandReferenceView(state, bundle, { conversationActorId?, quizActive })` in
`src/application/game/viewBuilders.ts`. The builder reads a read-only
`neutralContext` and the single-owner predicates the handlers use:
`itemVisibility`, `takeInteraction`, `resolveItemText`,
`isOpenable`/`isUnlocked` with the `open:<id>` flag,
`visibleContainerName`/`fixtureOf`, `isActorOutOfRoom` and `isPutAllowed`. It
derives nothing from the event stream or the last examined object, and no
panel logic decides eligibility. Item commands use the authored `name`
verbatim and actor commands the first alias; descriptions use `withArticle`
and `displayNameOf` (§5.3).

The context decides the candidate set. While a quiz is active the view holds
only the answer forms, `1-<n>` and `answer <n>`, so a bare number is never
offered as a topic pick. In `won`/`lost` status it holds only the Here core:
`look` and `inventory`. Otherwise an open conversation adds `1-<n>`
when topics exist, `bye` and `look` in Talking; visible actors add
`talk-to <alias>`; carried and visible room items add target-specific entries
(`examine <name>` always, `take <name>` only for an eligible visible
non-carried portable item, `drop <name>` only when carried, `open`/`close
<name>` only for an openable unlocked fixture according to `open:<id>`, and
`use <name>` only when resolved `useText` has non-blank success or blocked
text); examinable room scenery adds `examine <scenery name>` using the same
first alias the parser accepts; gated `put` rows add `put <item> in|on <target>`
(a container target only when the container is open), including the
one-carried-item and one-open-container pair when that pair is unique. The
`help` command and the Help tab own the full manual, so no `help` entry is
offered here.

Candidates are deduplicated by command string and capped at six in priority
order Talking, puts, open/close entries, carried items, remaining visible
room items, then the Here core (`inventory` plus `look` when no conversation is
open), so the remaining visible-item entries outrank the
core; `truncated` is set when the deduplicated list exceeds six. Groups stay
Talking, Here and Carrying in the view model, with empty groups omitted, but
`CommandReferencePanel` renders only their entries as buttons. It derives no
entry, name or eligibility itself and renders no truncation note (§7.1).

`QuizView.passMark` is the authored `quiz.passMark` count.
`QuizView.remainingWrong` is the wrong answers still affordable in the active
attempt: `questionCount - quiz.passMark`, minus `answers.length - correctCount`
from the live attempt (`questionCount` is `QuizStateDto.questionIds.length`),
clamped at zero. `Game.getViewData()` derives both at view-build time; a correct
answer leaves the allowance unchanged, a wrong answer reduces it by one and a
new quiz resets it. Attempts, lives, score and flags are ignored, and panels
present the values as supplied.

The two values appear in one childless `<p>` reading `Pass mark: N correct of
M. Wrong answers allowed: W.`; that paragraph is the live region described in
§7.1 and is absent when no quiz is active.

`GameViewData.hints` lists hint levels shown in the persisted state. A new quiz
attempt or a change to a different room empties that list in the view, and the
next `hint-shown` restores it. A ladder also stops appearing once its target
puzzle or quiz completes, while other displayed ladders stay. These clears are
view-only: persisted `HintStateDto` records, `hints-shown` counters, hint
penalties and cooldown counters are unchanged. `HintPanel` renders the list it
receives and adds no special case for a clear
([hints.md §3](hints.md#3-commands-and-delivery),
[combat.md §3](combat.md#3-flow)). State replacement through `newGame`,
`continueGame`, `restart`, `load` or an import clears this hint view with the
other transient view state. `restart` and a successful import also clear the
transcript (§4). A failed import leaves it unchanged.

`Terminal` owns the input, the Enter button and a bounded in-memory command
history with no persistence and no duplicate suppression, navigated with the
up/down arrows. `submit()` is shared by the Enter key and the button: it takes
the raw input value, clears the input, records history, calls the supplied
command callback and refocuses the input; echo and batch rendering stay with
`GameWindow`. The button is disabled while the trimmed input is empty, synced
on input, submit, history recall and `setText()`. `setText(command)` replaces
the input value, resets recall to the end, syncs the button and focuses the
input without submitting; it is the click-to-fill seam `CommandReferencePanel`
uses. During a quiz, `answer N` is typed into the same input.

`SaveControls` renders one button per meta action and maps each
`LoadFailureReason` to a distinct friendly message using its own copy table.
Failed imports never touch the live save or quarantine.

## 8. Behavioural signatures

These pins complement the data contracts in the other documents. Signatures
are deliberately small and pure where possible.

```ts
// src/core/TurnContext.ts — `world` is optional: neutral contexts built
// outside a turn (§6.1) omit it
export interface TurnContext {
  readonly turn: number;
  readonly state: GameState;
  readonly bundle: ContentBundle;
  readonly random: Random;
  readonly command: Command;
  readonly world?: World;
}

// src/core/rules/ConditionEvaluator.ts
export interface ConditionEvaluator {
  evaluate(
    condition: Condition,
    state: GameState,
    context: TurnContext,
  ): boolean;
}

// src/core/rules/Precondition.ts — a narrower named subset of Condition
export type Precondition = Condition & {
  readonly kind:
    | 'flag-set'
    | 'has-item'
    | 'visited-room'
    | 'puzzle-solved'
    | 'counter-at-least';
};

// src/core/rules/RuleEngine.ts — empty array means the command is allowed
export interface RuleEngine {
  check(command: Command, state: GameState): readonly string[];
}

// src/core/commands/NameResolver.ts
export interface NameResolver {
  resolve(
    phrase: string,
    state: GameState,
    bundle: ContentBundle,
  ): string | undefined;
}

`src/core/commands/TopicResolver.ts` resolves a `give` or `show` phrase to the
object the command already names, with actor binding preserved. It reads state
only and applies no topic gate
([npcs.md §3](npcs.md#3-commands-and-topic-resolution)).

// src/core/World.ts, Exit.ts — rooms are read from the bundle catalogues,
// so no core `Room` mirror exists
export interface World {
  canTraverse(exit: Exit, state: GameState): boolean;
}
export interface Exit {
  readonly direction: Direction;
  readonly targetRoomId: string;
  readonly preconditions: readonly Condition[];
}

// src/core/commands/ItemText.ts — the one resolved view of an item's text;
// field types are `ConditionalText` in §3.2 and every present field is
// selected through `selectText()` (§3.2, §5.2)
export interface ResolvedItemText {
  readonly description: string;
  readonly refusalText?: string;
  readonly unlockText?: string;
  readonly useText?: {
    readonly success: string;
    readonly blocked?: string;
  };
  readonly interactionText?: {
    readonly success: string;
    readonly blocked?: string;
  };
}

// src/core/scheduling/Scheduler.ts — constructed with an injected EffectApplier
export interface Scheduler {
  // reads context.turn and context.state
  tick(context: TurnContext): readonly GameEvent[];
}

// src/application/Clock.ts, src/core/Random.ts
export interface Clock {
  now(): string;
} // ISO 8601
export interface Random {
  nextInt(maxExclusive: number): number;
  // Seeded implementations only (shared-rules.md §7); test fakes may omit both.
  readonly seed?: number; // unsigned 32-bit PRNG state, persisted as rngSeed
  setSeed?(seed: number): void;
}

// src/core/scoring/ScoreTracker.ts, src/core/lifecycle/Session.ts
export interface ScoreTracker {
  observe(events: readonly GameEvent[]): readonly GameEvent[];
  getTotal(): number;
}
export interface Session {
  observe(events: readonly GameEvent[]): readonly GameEvent[];
  newGame(): void;
}

// Phase-4 systems (shared-rules.md §2). Each of the five below is constructed
// with an injected EffectApplier (its dependencies carry a shared
// `readonly applier: EffectApplier`), applies its own effects in declaration
// order and returns the resulting GameEvent[]; none emits to the EventBus.
export interface HazardSystem {
  react(
    context: TurnContext,
    events: readonly GameEvent[],
  ): readonly GameEvent[];
}
export interface DialogueSystem {
  react(
    context: TurnContext,
    events: readonly GameEvent[],
  ): readonly GameEvent[];
}
export interface PuzzleSystem {
  react(
    context: TurnContext,
    events: readonly GameEvent[],
  ): readonly GameEvent[];
}
export interface HintSystem {
  react(
    context: TurnContext,
    events: readonly GameEvent[],
  ): readonly GameEvent[];
}

// Phase 3 still returns effects; only phase 4 is event-returning.
export interface QuizSystem {
  handle(command: Command, state: GameState): readonly Effect[];
}

// src/application/ComposedReaction.ts — holds the five constructed systems
export interface ComposedReactionDependencies {
  readonly scheduler: Scheduler;
  readonly hazards: HazardSystem;
  readonly npcs: DialogueSystem;
  readonly puzzles: PuzzleSystem;
  readonly hints: HintSystem;
}

export type ComposedReaction = (
  context: TurnContext,
  events: readonly GameEvent[],
) => readonly GameEvent[];

export function createComposedReaction(
  dependencies: ComposedReactionDependencies,
): ComposedReaction;
```

`NameResolver.resolve` delegates to `resolveScopedName()` in
`src/core/commands/NameScoping.ts`, which owns tier precedence, candidate
filtering and the alias identity rule (§5.2). It tries the room tier, then the
area tier, then the world tier: an empty tier falls through, an ambiguous tier
resolves nothing and never falls through, and a winning tier returns its owner.
`resolveNameDetailed()` in `src/core/commands/NameMatching.ts` reports those
three outcomes, and `resolveName()` wraps it for callers with a flat candidate
list.

An alias entry is a plain string or `{ name, scope }`; `NameScope` and
`ScopedAlias` (§3.2) are its canonical DTO. A scoped name equivalent to a
world-scope name is allowed and warns once per (alias entry, world-scope name)
pair at the gate and at boot (§3.3).

`RuleEngine.check` gates `go` through exit preconditions only (§5.1). When a
precondition fails it emits one player-facing string: the exit's authored
`blockedText` when present, otherwise the exact fallback `That way is closed for
now.`. It never emits a precondition kind or an internal ID. An empty array
allows the move.

`EventBus`, `Random` and `EffectApplier.apply(effect): GameEvent[]` are defined in
[`src/core/events/EventBus.ts`](../../src/core/events/EventBus.ts),
[`src/core/Random.ts`](../../src/core/Random.ts) and
`src/core/effects/EffectApplier.ts`.

`TurnContext.command` carries the command being handled: `on-verb` matches
`command.kind === trigger.verb`, and `on-item-used` matches a `use` command
whose `itemId` equals `trigger.itemId`
([shared-rules.md §4](shared-rules.md#4-trigger)). `Command` is the single
canonical union in §5.

`Game` builds a single `TurnContext` per turn (including the resolved `Command`)
and passes it to `createComposedReaction`'s reaction; phase-4 systems read state
and command from that context rather than constructing their own.

The phase-4 contract is uniform: `Scheduler`, `HazardSystem`, `DialogueSystem`,
`PuzzleSystem` and `HintSystem` each apply their effects through their injected
`EffectApplier` and return `readonly GameEvent[]`. `createComposedReaction` calls
them in the order scheduler → hazards → npcs → puzzles → hints and concatenates
the returned events; it has no effect buffer and applies no effects itself. `Game`
owns the per-turn event buffer and the single publication at the end of the turn
([shared-rules.md §2](shared-rules.md#2-turn-pipeline)). Phase 3 handlers continue
to **return** `Effect[]` (§5.2).

`SpecTopic` and `SpecTopicCatalogue` are canonical here. `SpecTopic` carries
`roomIds`; the catalogue owns the `(worldId, areaId)` index, so do not add
`worldId` or `areaId` to the topic.

```ts
// src/core/scoring/SpecTopic.ts
export type SpecStatus = 'not started' | 'in progress' | 'covered';

export interface SpecTopic {
  readonly id: string;
  readonly title: string;
  readonly specReference: string;
  readonly codeLocation: string;
  readonly status: SpecStatus;
  readonly evidence: string;
  readonly roomIds: readonly string[];
  readonly maxScore: number;
}
```

```ts
// src/core/scoring/SpecTopicCatalogue.ts
export interface SpecTopicCatalogue {
  getById(id: string): SpecTopic | undefined;
  getByRoomId(roomId: string): readonly SpecTopic[];
  getByAreaId(worldId: string, areaId: string): readonly SpecTopic[];
}
```

`getByAreaId` is what
[storage-schema.md §7](storage-schema.md#7-restore-time-derivation) needs to
refresh `AreaProgress.maxScore`.

## 9. Effect to event mapping

[shared-rules.md §5](shared-rules.md#5-effect-and-effectapplier) promises one
buffered event per effect. The complete mapping is:

| Effect                                       | Event                                                                   |
| -------------------------------------------- | ----------------------------------------------------------------------- |
| `set-flag`                                   | `flag-changed`                                                          |
| `message`                                    | `message`                                                               |
| `change-lives`                               | `lives-changed`                                                         |
| `complete-topic`                             | `topic-completed`                                                       |
| `grant-item`, `remove-item`, `transfer-item` | `item-moved`                                                            |
| `move-player`                                | `room-entered`                                                          |
| `set-actor-state`                            | `actor-state-changed`                                                   |
| `learn-topic`                                | `knowledge-gained`                                                      |
| `enter-node`                                 | `node-entered`                                                          |
| `exit-node`                                  | `node-exited`                                                           |
| `set-puzzle-active`                          | `puzzle-activated`                                                      |
| `set-puzzle-solved`                          | `puzzle-solved`                                                         |
| `schedule`                                   | `scheduled`                                                             |
| `start-quiz`                                 | `quiz-started`, `question-asked`                                        |
| `ask-question`                               | `question-asked`                                                        |
| `evaluate-answer`                            | `answer-evaluated`                                                      |
| `end-quiz`                                   | `quiz-ended`, `actor-state-changed` (when the quiz names a known actor) |
| `show-hint`                                  | `hint-shown`, `hint-penalty-applied`                                    |
| `announce-hazard`                            | `hazard-triggered`                                                      |

A `message` effect may carry `roomDescription: true`; the emitted `message`
event preserves it, so the formatter can tell re-read room text from other
messages. The `message` row emits one event per effect.

A state-changing effect never emits room-entry text. Room entry and `look` are
the only producers of a room description. A dialogue reply, item success text or
quiz message that changes state includes its own `message` and names the next
command. Decision 2026-12-09.

`start-quiz` emits `quiz-started` and the first `question-asked` when it starts
an attempt ([combat.md §3](combat.md#3-flow)); `end-quiz` emits `quiz-ended`,
plus `actor-state-changed` when the quiz names a known
actor and its NPC returns to the actor's initial state; `show-hint` emits
`hint-shown` and `hint-penalty-applied` (the level's `scorePenalty`, or `0` when
omitted). Every other row is one event per effect. An effect that legitimately
needs to say something to the player includes its own `message` effect alongside
the state-changing one.
`ScoreTracker` consumes
`topic-completed`, `hint-penalty-applied`, `room-entered`, `puzzle-solved` and
`quiz-ended`; `Session` consumes `lives-changed` and the win condition (§11).
Per-puzzle points are awarded by `ScoreTracker` from `puzzle-solved` using the
declared `Puzzle.score`, so no score-carrying effect kind exists;
`score-changed.total` remains owned and emitted by `ScoreTracker` (§6).

## 10. Scoring with many puzzles per topic

The settled rule is **per-puzzle scoring**: each solved puzzle awards its own
declared points, so one spec topic can be scored several times, up to a budget.

Content declares each room, puzzle and quiz `score` but never writes score
itself (P6). `ScoreTracker` awards from the achievement events for covered topics
with evidence; `topic-completed` records completion and awards nothing. Hints
default to zero penalty.

- `Puzzle.score`, `Quiz.score` (awarded on pass) and `RoomDefinition.score`
  (first visit) are content-declared integers, zero when not scoreable.
- `SpecTopic.maxScore` is the **budget** for that topic. Validation requires
  that the sum of the scores of all puzzles, quizzes and rooms mapped to a topic
  does not exceed it.
- `AreaProgress.maxScore` is the sum of `SpecTopic.maxScore` for topics mapped
  to that area through `SpecTopicCatalogue.getByAreaId`, refreshed at restore.
- `topic-completed` itself awards **no** points. It records completion for the
  win check and the score panel; points come from the achievement events.
- Only topics with `status === 'covered'` and non-empty `evidence` are
  scoreable. Unmapped or unevidenced achievements emit no score change.
- Idempotency is derived from existing state, so no new persisted field is
  needed: a room scores once (`visitedRooms`), a puzzle once (its phase is
  `solved` before `puzzle-solved` is emitted), a quiz once on the first
  observed false→true transition of `quiz-passed:<quizId>` (below), and a hint
  penalty is applied per `hint-penalty-applied` event.
- A quiz pass scores only when the tracker observes `quiz-passed:<quizId>`
  changing from not-true to true across the pass; a retry that re-sets an
  already-true flag scores nothing. The tracker keeps the flag values it last
  observed, seeded from the live state when it is created (and again after a
  load), so no new persisted field is needed. `quiz-ended` alone is not a score
  trigger on a later pass. A pass with no `set-flag` and the flag still false
  follows the direct-achievement path and scores once on that batch; content
  that can be retried must set the flag.

A `complete-topic` effect can create its `(worldId, areaId)` progress row when
none exists, through the shared `AreaProgress` lookup. The new row takes
`maxScore` from the live catalogue and `earnedScore` at zero; completion is
never lost to empty progress, and no unrelated row or duplicate pair changes.

`ScoreTracker` is still the sole writer of `AreaProgress.earnedScore`, and the
runtime total remains derived from those area totals.

## 11. Win check owner

The in-play check belongs to `Session.observe(events)`, called in phase 5 after
`ScoreTracker.observe(events)` so end events carry the final score. It uses the
injected `ContentBundle` and follows
[storage-schema.md §7](storage-schema.md#7-restore-time-derivation): every
`SpecTopic` with `covered` status and evidence must have its ID in some
`progress[].completedTopics`. On success it sets `status = 'won'` and emits
`game-won`; on `lives === 0` it sets `status = 'lost'` and emits `game-over`.

Two conditions must both hold:

1. **Topics.** Every covered topic with evidence is complete, as above.
2. **Quizzes.** Only a quiz whose topic is in the win set gates the win. The win
   set is the `SpecTopic` set with `covered` status and non-empty evidence, the
   same set condition 1 uses. Every quiz in that set with at least one question
   must have been passed. A quiz mapped to any other topic is optional, even
   when it has questions: the Assistance Ward orientation quiz is non-assessed
   and its `tutorial-mechanics` topic sits outside the win set, so it cannot
   block `game-won`. A pass is recorded by the `quiz-passed:<quizId>` flag, or
   by a `quiz-ended` event with `passed: true` in the same batch (the
   direct-achievement path for content that supplies the event without the
   flag). The batch clause matters because the flag is applied before phase 5 in
   the same turn; the flag alone cannot distinguish the first pass from a
   replay.

Puzzle item protection seeds the pass flag of every unpassed win-gating quiz,
so the item that starts a required quiz is not transferred away
([puzzles.md §2](puzzles.md#2-model)).

`Quiz.score` itself is still awarded once per quiz by `ScoreTracker` (§10).

`SaveManager.restore()` performs the same derivation against the live catalogue
but **never emits** an event when `status !== 'playing'`, so a reloaded end
state cannot announce victory twice.

## 12. Behavioural guarantees

- Boot shows the title screen; Continue is enabled only for a valid save. New
  Game enters the initial room with visible output and a score panel.
- A save survives reload; download produces a valid JSON file and importing it
  restores state. Importing a corrupt file shows an error and leaves the live
  save intact.
- `submit` dispatches known verbs, turns unknown input into a friendly message
  without throwing, increments the turn once per game command and does not
  advance it for meta actions.
- Door and container verbs set the documented flags; failed preconditions leave
  state unchanged.
- `formatEvent` emits no line for suppressed internal-state events and for
  `score-changed` without a positive `delta`; a real gain yields one friendly
  line with no room ID. Room formatting includes the location list and question
  formatting includes numbered options.
- Read aloud never blocks command input: speech and highlighting run alongside
  the terminal, and the next command stops them.
- Word highlighting is best effort; speech still runs when the platform reports
  no word boundaries or the Custom Highlight API is absent.
- `look` re-reads the room through the room-entry shape with entity markers
  resolved to visible names and no raw IDs; every other message string keeps its
  Markdown as given.
- `ScoreTracker` accumulates per-puzzle awards on one topic, scores each
  achievement once, scores nothing for uncovered topics and keeps `total` equal
  to the area sum.
- `Session` runs the win check after scoring, and end states suppress further
  commands.
- `validateContent` rejects duplicate IDs, duplicate aliases, missing exit and
  level-start targets and over-budget topic scores.

Run `npm test`, `npm run test:e2e`, `npm run typecheck` and `npm run lint`; the
scripts are in `package.json`. `playwright.config.ts` sets `baseURL` to include
`/CompSciQuest/`.
