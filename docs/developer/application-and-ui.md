# Application and UI contracts

Index: [docs/developer/README.md](README.md).

## 1. Purpose and authority

This document owns the application-layer and UI behaviour around the content
bundle, the boot/title flow, the `Game` façade, command resolution, event
rendering, the UI view-model and DOM layout, and the behavioural signatures
the other documents name. Source files own the `Command` and `GameEvent`
union types and the other exported symbols cited here; this document links to
them instead of restating them.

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

Boot has two phases in [`src/main.ts`](../../src/main.ts). `startBrowserApp()`
is the composition root: it constructs the clock, browser storage, the content
bundle, the save manager, the event bus, the seeded `Random`, the
`ThemeToggle`, the `Game` façade, and the speech, highlight, download and
open-file ports. It then calls `bootstrap()` with those collaborators.

`bootstrap()` finds `#app` (from `index.html`) or throws a clear error, then
validates the bundle, loads the save, and constructs `GameWindow`. Validation
logs each warning and continues; only an error stops boot (§3.3). A failed save
load is quarantined by `SaveManager`
([storage-schema.md §9](storage-schema.md#9-quarantine)) and boot continues
with no usable save.

Show the title screen. It offers **Continue** (enabled only when the load
returned `ok: true`) and **New Game**.

- Continue calls `Game.continueGame(dto)` with the loaded DTO.
- New Game calls `Game.newGame()`.

The chosen action starts the session and emits the initial room description as
a buffered `GameEvent[]` batch, which the views render. The title overlay is
modal: it covers an empty log at boot, and the chrome behind it is inert for
pointer and keyboard until it is removed. It is removed only after that first
batch has been published, so the first thing revealed is the initial room
description, not an empty terminal.

Restart from a won/lost state uses the `restart` meta action (§4.1), which
replaces the session like New Game and clears the `output-log` transcript.

A corrupt or quarantined save disables Continue; the player starts fresh. The
quarantined text stays in storage for manual inspection by a developer;
`SaveControls` has no action to download it.

## 3. Content bundle and registration

### 3.1 Catalogue shape

All definitions are declarative data under `src/content/`, never hard-coded in
engine classes. `Catalogue` is owned by
[`src/content/Catalogue.ts`](../../src/content/Catalogue.ts): `all` is in
declaration order, never object-key order, and `getById` returns `undefined`
for missing IDs. `ContentBundle` is owned by
[`src/content/ContentBundle.ts`](../../src/content/ContentBundle.ts).

### 3.2 World, area, room and item definitions

`WorldDefinition`, `AreaDefinition`, `RoomDefinition`, `SceneryDefinition`,
`ExitDefinition` and `ItemDefinition` are owned by the files of the same names
under `src/content/`; `TargetedPut` is defined in
[`src/content/ItemDefinition.ts`](../../src/content/ItemDefinition.ts) alongside
`ItemDefinition`; `ConditionalText` by `src/content/ConditionalText.ts`;
`NameScope` and `ScopedAlias` by `src/content/NameScope.ts`. The per-artefact interfaces (`ActorState`,
`ConversationTopic`, `ConversationNode`, `Quiz`, `QuizQuestion`, `Puzzle`,
`Hazard`, `HintSequence`) are owned by their subsystem documents and are not
redeclared here. `SpecTopic` and `SpecTopicCatalogue` are indexed in §8.

`ScopedAlias` takes a plain string, parsed once by the adapter with the
owner's default scope, or a `{ name, scope }` entry. `ActorDefinition.aliases`
has the same shape and its optional `areaId` is stamped the same way;
[npcs.md §2](npcs.md#2-model) owns the actor definition.
`SceneryDefinition.aliases` uses the same entry form, with the owning room as
the default scope; [areas.md §7](areas.md#7-card-format) owns the scenery
authoring rule.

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
([content-toolchain.md §5](content-toolchain.md#5-generation)).

`startRoomId` is the runtime level start for hazards and quiz-failure teleports;
[content-toolchain.md D4](content-toolchain.md#authoring-rules) owns the authoring
rule for `startRoomId` and `lives`. A new game starts with 3 lives:
`Session.newGame` assigns them after `createInitial` has read `WorldDefinition.lives`, so a world that declares
another value is not yet honoured. After the start, ordinary lives changes run
through `change-lives`.

**Area completion restores lives.** An area completes when it has at least one
win-set topic, every win-set topic mapped to that area through
`SpecTopicCatalogue.getByAreaId` appears in some `progress[].completedTopics`,
and every win-gating quiz for those topics has been passed. A win-set topic
has status `covered` with non-empty evidence, and a win-gating quiz has
questions and a topic in the area's win-set topics (§11). Puzzles do not gate
completion.

On the transition into completion, lives restore upward to the area's
`AreaDefinition.lives` when they are below it. Lives at or above that value
stay unchanged and no lives event fires. The restore fires once only: entering
or re-entering an area and loading a save never heal, and post-completion
losses persist. This check reads `quiz-passed:<quizId>` flags as the persisted
pass fact, so a flagless same-batch `quiz-ended` pass (the direct-achievement
path in §11) does not count here. The restore runs through the `change-lives`
writer and emits one marked `lives-changed` event (§§6.1, 9). No persisted
field records the restore; the transition derives from completed topics and
pass flags.

### 3.3 Loading and validation

`loadContent()` in `src/content/index.ts` returns the `ContentBundle` assembled
from the committed generated files in `src/content/authored/`; it never reads
or parses YAML. `validateContent` in `src/content/validateContent.ts` returns
levelled, human-readable problems. Boot logs each `warning` with `console.warn`
and continues, and throws a readable `Invalid content bundle` error only when
an `error` remains. A scoped name equivalent to a world-scope name is allowed
and warns, while every other problem, including a room scope naming an
undeclared room, is an error.

At boot, validation re-runs the runtime mirrors of the `content-ids`,
`puzzle-graph`, `hazard-content` and `score-content` gates, plus the interaction
and scenery shape checks shared with authoring. The `world-graph`,
`quiz-content`, `hint-content` and `npc-content` gates run at authoring time
only. Gate internals are owned by
[content-toolchain.md §4](content-toolchain.md#4-validation). The four
runtime-mirrored gates share one check function across authoring, test and
boot. The remaining shape checks run only in `npm run content:validate` on the
YAML.

A plain `''` is not re-checked at boot: the adapter supplies `''` for an absent
room or item description, so boot cannot tell it from an authored blank.

`createInitial(bundle?)` takes its world, area, room and room inventory from the
supplied bundle and resolves the area by the world's `startAreaId` and the room
by that area's `startRoomId`. `Game.newGame()` calls it directly, so array
position is never a substitute for the authored start. Boot assembles the
committed generated catalogues; unit tests inject small fixtures; e2e uses the
real generated bundle.

## 4. Game façade and meta actions

The `Game` interface is owned by
[`src/application/Game.ts`](../../src/application/Game.ts).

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
SaveControls buttons**, intercepted before core dispatch. The `MetaAction`
union is owned by [`src/application/MetaAction.ts`](../../src/application/MetaAction.ts).

`Game` owns interception so the behaviour is identical whether the action came
from a button or the terminal. Meta actions never enter the core `Command`
union and never advance `turn`. Typed `restart` starts a new game, clears the
transcript and writes that fresh state through the `saveGame()` →
`SaveManager.save()` seam (§4).
`download`, `load`, `load-slot` and `import` do not autosave, and `save-slot`
writes only its slot key. `openSaveFile` is injected from `src/main.ts` and
`GameWindow` owns the download and import controls; import from a button
supplies `text` from `openSaveFile`. Typed `import` in the terminal opens the
file picker through `GameWindow` and discards any typed text.
`Game.submit` with `import <text>` imports the supplied text.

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

The `Command` union is owned by
[`src/core/commands/Command.ts`](../../src/core/commands/Command.ts). This
section owns only the resolution and handler behaviour the type cannot carry.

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

`open` or `close` on visible scenery (scenery of the current room) answers with
the scenery's selected description, writes no `open:` flag and never the
already-open or already-closed line. Scenery declared on another room is not
visible to the command, so `open` or `close` on it keeps the
`You cannot see that here.` reply.

The `flags` convention and the one-owner-per-item rule are owned by
[storage-schema.md §3.3](storage-schema.md#33-invariants). Handlers check their
own preconditions; `RuleEngine` gates `go` through declared exit preconditions
(§8). An invalid attempt emits a friendly in-voice message and leaves state
unchanged. `use <item> on <target>` remains supported as a general interaction,
including puzzle solutions.

#### Bare unlock nudge

A bare `unlock <target>` that resolves to exactly one visible object and names
no acting item gets an in-voice nudge instead of the generic unparsed message.
The resolved target item's `unlockNudge`
([`src/content/ItemDefinition.ts`](../../src/content/ItemDefinition.ts)) supplies
the reply verbatim when it is non-blank. A resolved target that is not an item,
an item without the field and a blank value all speak the static nudge, which
points at the needed key and the item-first order. An unresolved or ambiguous name, a preposition
form without a resolvable item and target, and a bare `unlock` with no target
keep the plain unknown reply. The nudge is feedback only: it changes no flag,
item or lock. It is resolved during command resolution, before a `TurnContext`
exists: the resolver reads the target item's `unlockNudge` as a plain string
and selects no variant text. A pair form, with or without a preposition, never
speaks the nudge. The nudge is carried as the reply of an `unknown` command.

#### Unlock keys and replies

A successful `unlock <item> <target>` sets `unlocked:<targetId>` and emits one
`message` effect: the target's resolved `unlockText` when present, otherwise
`You unlock it.`. The field is read from the item being unlocked, not from the
key. The key is not consumed and the fixture is not opened.

A target is already unlocked when `unlocked:<targetId>` is `true`, or when its
card declares `lockable: false`: `lockable: false` wins over `locked: true`, so
no lock is ever turned on it. Unlocking an already unlocked target emits
exactly one fixed `message`, `It is already unlocked.`, writes no flag and does
not repeat the authored `unlockText`. For a lockable target, an absent or
`false` flag keeps the successful path above. Existing gates keep their order
and fixed lines: the non-portable item nudge, the key-carried check, the
target-visibility check and the already-unlocked check.

A target's declared `unlockedBy`
([`src/content/ItemDefinition.ts`](../../src/content/ItemDefinition.ts)) narrows
which keys its lock accepts; the engine hard-codes no key ID. When the target
declares `unlockedBy`, only a typed item whose ID is in that list is accepted,
and a key outside the list is
refused in world and changes nothing. A non-matching key against a non-empty
list emits one in-world message naming the declared key or keys. An explicitly
empty list (`unlockedBy: []`) declares a lock that accepts nothing and emits
one in-world message, with no flag written. A target with no `unlockedBy`
accepts any carried item. No path throws, including a missing item or target
definition, an empty ID or an empty list.

#### Fixture visibility and contents

An item whose declared `initialRoom` names a non-portable fixture stays hidden
from name resolution and `take` until `open:<fixtureId>` is true, unless its
holder declares `transparent: true`: authored contents of a visible transparent
holder are nameable while it is closed. Held-item visibility reads the `open:`
flag for every opaque fixture, door or container alike, through live ownership
chains only, so a transparent holder inside a closed opaque holder stays hidden
with its contents. Opening a `container` fixture emits one engine-generated
line naming its contents, with each revealed handleable item name in bold
Markdown through the existing Markdown-block `message` channel and no authored
card prose for that reveal. A `door` fixture, or a contents-holding item that
declares no `fixture`, speaks the plain open line instead. An item placed into
a fixture during play stays nameable and retrievable while the fixture is
closed: `put` transfers it without setting `open:<fixtureId>`. The
unlock/open/close/put/take cycle keeps its flags and item transfers as
described above.

Authored contents live-owned by a closed transparent holder are sealed. They
refuse as a `take`, `use` or `put` source with the holder's resolved
`refusalText`; a holder with none speaks `It is locked.` while locked and
`It is closed.` while unlocked but closed, with locked and unlocked carrying
the meanings above. A sealed refusal transfers nothing, writes no flag and
claims no take group, and the read-only put predicate `isPutAllowed()` refuses
a sealed source as the `put` handler does. Examining sealed contents speaks
the contents item's description; the container-owner suffix in §5.3 belongs to
an open holder.

#### Targeted use rows

A targeted `use <item> on <target>` may also be authored on the item card through
`targetedUses` ([areas.md §7](areas.md#7-card-format)). A targeted row
applies only when the player's room equals its `roomId`, the used item is the
card carrying the field and the command target equals its `targetId`.

With every flag in `requires` true, the handler returns the row's `effects` and
the existing `EffectApplier` writer applies them. A `set-flag` effect writes an
arbitrary flag name. A matching row with an unmet prerequisite runs none of its
effects and speaks the used item's resolved `useText.blocked` when it has one,
staying silent otherwise. A wrong target contributes no authored effects. Every
effect comes from the pinned `Effect` union
([shared-rules.md §5](shared-rules.md#5-effect-and-effectapplier)).

A row that has run is remembered for the life of the live state, keyed by item,
target and room; the record is not persisted. A repeat runs again only when at
least one of the row's authored `set-flag` effects would change the current
flag value, with an absent flag counting as false. Otherwise the repeated-use
refusal in §5.4 answers and no effect is applied, so a repeat that would change
nothing neither replays the success prose nor rewrites state. A message-only
row therefore keeps the once-per-state refusal, while a reversible pair runs
again once another action clears its flag.

A `targetedUses` row with no `targetId` is the bare form. It matches only a
command with no target, on the card of the used item, when the player's room
equals its `roomId`; the first matching bare row in card order applies.
Precedence is targeted card row, then bare card row, then the bare-use
fallback (§5.2). A targeted command never matches a bare row. A bare row
carries either `requires` (every listed flag must be set) or a `condition`
object (`all` flags set, `none` clear, `rows` expected states matched,
`reset` flags cleared on failure), never both. Its `effects` are the sole
state writers on success, and a bare row may carry a `message` effect.
When a `message` effect is present, the row's effects are the only messages
on success and no derived success line is appended. A message-less row
takes its success prose derived from the used item: `interactionText`, then
`useText`, then `description`, appended after the row effects. The plain
and rule flavours compose their success, blocked
and decline outcomes as §5.2 states.

Bare rows carry a spoken guard of their own, keyed by item and room in the
live state and not persisted, marked only on a success path. A bare repeat
that would change state (a `set-flag` effect would flip a flag) runs again
and re-speaks success. A bare repeat that would change no state takes the
§5.4 bare refusal and applies nothing. Failures never mark: blocked,
decline and reset outcomes run exactly as §5.2 states on every attempt. A
message-less no-text row refuses on the spoken mark alone, because its
success path applies no effects.

A targeted `put` row is remembered the same way, keyed by item, target and
room in the live state and not persisted, marked only when the put
executes. A put repeat is a no-op only when all three hold: the row has
spoken, no `set-flag` effect in the matched row would change its flag (an
absent flag counts as false), and the put item is currently placed (its
owner is the target item or the current room, not carried by the player).
A no-op put repeat takes the §5.4 put refusal, applies nothing and speaks
no success prose. The guard runs in the put handler after the protection
refusals, so their order and wording are unchanged. An unmatched put, a
second instance of a destructive row, and a take-back-and-rehang are not
no-ops: they run normally, the last because the item is carried again.

#### Protected items

An item still required by an unsolved puzzle is protected from the generic
transfer paths. The same protection covers gate items for exits the player
still needs, including exits into rooms not yet visited
([puzzles.md §2](puzzles.md#2-model)). Protection also has two live-ownership
seeds: a not-unlocked fixture owned by a visited room protects its declared
`unlockedBy` keys, and a specific `targetedPuts` row protects its `itemId`
while any set-flag effect would still change state (an absent flag counts as
false), except the exact put it intends. A wildcard row protects no item. For
a `put`, the guard covers every item the row removes or transfers away from the
player, not only the put item. Put rows are not exit-gate producers;
[puzzles.md §2](puzzles.md#2-model) owns both sets. An unmatched `put`, a
destructive `put` row and a `give` without an authored `transfer-item` effect
refuse in world and leave state unchanged, so the actor and the item stay where
they were. `show` has no built-in transfer. A matched non-destructive `put`
interaction and an authored `transfer-item` effect still apply, so a `give` or
`show` topic must not carry a `transfer-item` effect for an item that is still
required ([puzzles.md §2](puzzles.md#2-model)).

#### Compound-half refusal

An untargeted `use` that supplies only one half of a compound action must not
emit a success line while a requirement is unmet. It refuses in world and leaves
state unchanged. The accepted card owns the mechanic and the refusal wording
([puzzles.yaml](../content/1-6-logical-operators/puzzles.yaml)).

### 5.2 Verb table and handler signature

Canonical verbs and aliases are owned by `COMMAND_TABLE` in
[`src/core/commands/CommandTable.ts`](../../src/core/commands/CommandTable.ts);
help text derives from the same constant. The `CommandHandler` type is owned by
[`src/core/commands/CommandHandler.ts`](../../src/core/commands/CommandHandler.ts).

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
`<n>` is the count of available topics. With no active topics in an open
session the reply is `There are no topics to choose from.` instead. An
absent-actor address never creates that empty session
([npcs.md §4](npcs.md#4-conversation-flow)), so this reply is reachable only
with a session already open.

Handlers **return** effects and emit no events directly; `EffectApplier` is the
only state mutator. Name resolution is tiered: room scope first, then area, then world, with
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

Every covered item text field
([`src/content/ItemDefinition.ts`](../../src/content/ItemDefinition.ts)) is read
through `resolveItemText()` in `src/core/commands/ItemText.ts`, which returns
one resolved view: each present field is selected by `selectText()` (§3.2) and
a field absent on the item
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
form such as `turn on the lantern` leaves the item half empty and stays
`unknown`, unless the resolved item declares that verb alias (below):
`turn on <burner>` works only where an item declares `turn on`. A postposed
form such as `turn <item> on` stays `unknown`; no pattern covers a particle
after the item.

#### Per-item verb aliases

An item may declare item-scoped verb aliases in `ItemDefinition.verbAliases`
([areas.md §7](areas.md#7-card-format) owns the card shape). In
`resolveGameCommand()`, `verbAliasCommand()` in
[`src/application/verbAliasResolution.ts`](../../src/application/verbAliasResolution.ts)
runs after the exact-option quiz seam, so a quiz option matching the whole raw
input still wins. A match rewrites the input to a canonical `use` or `put`
`Command` and to no other command; the existing handlers, visibility tiers,
refusals and effect rules then apply exactly as for the typed canonical form.
An alias is therefore never more permissive than its canonical equivalent: an
invisible implied companion speaks the canonical refusal, and an absent implied
tool keeps the canonical unreachable-source refusal. Form-independence
includes the repeat guards: an alias-rewritten `use` or `put` takes the
identical guard and §5.4 reply as the canonical typed form (§5.1).

| Pattern         | Typed form                       | Canonical command                                     |
| --------------- | -------------------------------- | ----------------------------------------------------- |
| `bare`          | `<verb> <declaring>`             | `use <declaring>`                                     |
| `onTarget`      | `<verb> <declaring> on <target>` | `use <declaring> on <target>`                         |
| `wrappedIn`     | `<verb> <target> in <declaring>` | `use <declaring> on <target>`                         |
| `impliedTarget` | `<verb> <declaring>`             | `<command> <declaring> on <targetId>` (default `use`) |
| `impliedItem`   | `<verb> <declaring as target>`   | `use <itemId> on <declaring>`                         |

The longest declared verb token sequence at the input start wins, so a
two-token verb beats a one-token candidate at the same start. The authored verb
runs through the existing tokenizer, so authored `turn-on` matches typed
`turn on`. Each noun phrase resolves through the ordinary tiered resolver after
stripping exactly one leading article, and the resolved item must be the
declaring item in the place the pattern requires: the first phrase, except for
`wrappedIn`, where it is the phrase after `in`. Any non-match falls through to
the existing resolution unchanged: an undeclared item or verb, an unresolved or
ambiguous phrase, a bare verb with no noun phrase, a verb away from the input
start, and extra words the pattern does not cover. For `impliedTarget` and
`impliedItem` the whole remainder must resolve to the declaring item alone, so
`light <burner> on <target>` and `hang <portrait> on <frame>` stay `unknown`
even though their canonical forms work.

Per-item aliases live only in this resolution step. `COMMAND_TABLE`, the parser
and the help text carry canonical verbs only, so help never lists a per-item
alias.

`take` transfers a visible portable item to the player. A
visible item whose `portable` is `false` is never transferred: it stays in the
room and remains examinable, and the handler emits exactly one `message` effect
using the item's resolved `refusalText` when present, otherwise the generic
take refusal (§5.4). The fallback is nullish: a resolved `''` is a present
value. This is in-world feedback under
[narrative-principles.md §2](../content/narrative-principles.md#2-register-and-voice), not a parser-style
denial. `drop` shares `takeHandler()` and is unaffected
by `portable`: it transfers from the player to the room. A portable item sealed
in a closed transparent holder refuses under §5.1 instead, after the
already-carried check and before any group claim.

Grouped take uses card `targetedTakes` rows on the taken item. A row carries
`roomId` and `effects` with exactly one `set-flag` effect whose value is
`true` and no other effect kinds (validator-enforced). The claimed group
flag is derived from that sole effect; the row names no separate flag field.
In that room, a take while the group flag is unset claims the flag and
transfers that item. While the flag is set, a take of any other group item,
even its first, refuses before any transfer and moves nothing, speaking the
taken item's resolved `useText.blocked`, then `refusalText`, then the generic
take refusal (§5.4). The claiming item is the exception: once it is no
longer carried, taking it again in that room transfers it with no second
claim. A row for another room neither claims nor refuses: the take is free.

A first take emits one `claim-group-take` effect carrying the group flag, the
item ID and the room ID; `EffectApplier` sets the flag and records the claim in
the persisted `claimedGroupTakes` record
([storage-schema.md §3.1](storage-schema.md#31-top-level-dto)). A retake of the
claiming item emits neither the claim nor a flag change. The record travels
with the save, so a restored game keeps the retake exception; a save written
before the record existed is repaired at restore from the group flags
([storage-schema.md §7](storage-schema.md#7-restore-time-derivation)). The
command reference offers `take` through the same predicate, so it agrees with
the handler.

Neither `take` nor `drop` acts on room scenery. A visible scenery name answers
the fixed scenery line (§5.4) with no transfer and no flag change.

`use` and `put` accept a **visible source**: a carried item, a visible room item
or a visible scenery ID. `use` has an optional target and `put` requires one;
both targets must be visible. Sealed transparent contents are visible room
items by that rule, but refuse as a source before any interaction runs (§5.1).
The sealed refusal applies to the source only; a sealed item named as a target
or companion, and `give` or `show` naming sealed contents, follow the
handlers' ordinary visibility rules. `put` derives `fromOwnerId` from live
state —
`player` when the source is carried, otherwise the current room — and sends a
scenery target's transfer to that room. An unreachable source keeps the source
refusal (§5.4). This is the runtime allowance for the authored
trace, whose rows act on room items and scenery without an intervening `take`
([walkthrough.md](../content/walkthrough.md)).

Bare `use <item>` with no target matches a bare card row: a `targetedUses`
entry with no `targetId` on the used item's own card whose `roomId` is the
player's room (§5.1 owns matching, precedence and the repeat guard).
The first matching bare row in card order applies. All derived
player-facing text comes from the item (§3.2), preferring
`interactionText` and falling back to `useText`. A bare row carries one gate
flavour, plain or rule, never both.

Plain flavour: `requires` lists flags that must all be set. With text
present and every requirement met, the row's `effects` apply, then the
derived `success` line is spoken, unless a row effect is a `message`
effect, in which case the row effects are the only messages spoken. With
no text at all and requirements met, a message-less row speaks only the
item's `description` and applies no row effect, while a message-carrying
row applies its effects and speaks only them. With no text at all and
requirements unmet, the row declines. With requirements unmet and text
present, the derived `blocked` line is spoken and no effect applies; with
no `blocked` line the row declines and the handler's fixed refusal answers
(§5.4). A row carrying both `requires` and
`condition` is a validator finding; if both somehow reach runtime,
`condition` governs and `requires` is ignored.

Rule flavour: the row carries a `condition` object instead of a flat
prerequisite list. `all` names flags that must be set, `none` flags that must
be clear, `rows` the expected row states (each a flag, a label and its
expected `lit` value) and `reset` flags cleared when the pattern fails. The
engine runs the pattern generically; no content flag name appears in engine
logic. Success applies the row's effects, then speaks the derived success
line (`text.success`, falling back to `description`), unless a row effect
is a `message` effect, in which case the row effects are the only messages
spoken. Failure applies the
`reset` clears, then speaks the derived blocked line (`text.blocked`,
falling back to `description`), with `{row}` replaced by the first
mismatching row's label in declared order when `rows` mismatch. A blocked
line without the token, or one whose failure comes from `all` or `none`
alone, is spoken unchanged. The rule flavour never declines.

The bare form also has a general fallback: a `use <item>` with no target that
matches no targeted row and no bare card row emits one `message` with the
item's authored `useText.success` and changes no state. This fallback tier
carries no spoken guard, so a repeat reaching it re-speaks the same line
(§5.4), unlike a bare card row. The fallback reads only `useText`, never
`interactionText`. The
condition is which rows match the command as given, not the
item's shape: an item whose `targetedUses` rows address other targets still
reaches the fallback when none of them matches. An item with no `useText`
keeps that fixed refusal instead. A matched row owns the response even when it
declines, so the fallback fires only when nothing matches. A compound-action
half must not carry `useText`: its bare form matches no bare card row and
would speak success while the requirement is unmet (§5.1). Its authored
prose belongs in `interactionText`.

A `put` interaction row may omit `itemId` to match any item put into its
target. Rows come from `targetedPuts` on the target item's card, whose row
shape is the `TargetedPut` definition in
[`src/content/ItemDefinition.ts`](../../src/content/ItemDefinition.ts); a card
row applies only when the player's room equals its `roomId`. The candidates
rank in a fixed order: a card row specific to the put item, then a card
wildcard row. A specific row therefore wins over a wildcard row regardless of
declaration order.

A matched row transfers the item first; a destructive row consumes it instead.
A row is destructive when it sets `destroysItem`, removes the put item with an
explicit `remove-item`, or transfers the put item from the player to another
owner. The row's other effects emit in order: its `effects` in declared
order, then one expanded `remove-item` when the row is destructive and
no effect already takes the put item from the player, then its reply. So one
destruction emits one `item-moved` event. A destructive row refuses an uncarried
item (§5.4); the protected-item refusal is in
[§5.1](#51-door-and-container-verbs).

A row replies with its literal `targetedPuts[].text` first, or with card text
when it is authored to speak it. The literal `targetedPuts[].text` keeps
precedence and is never resolved; only the spoken card line reads the resolved
view (`resolveItemText()`), as `interactionText.success`, then
`useText.success`, then `description`, from the target for a
`speaksTargetText` row or the put item for a `speaksItemText` row.
`targetedPuts[].text` is not part of that view. A wildcard card row
may speak the item, and then speaks the actual item put. A row carries at most
one reply source: one of `text`, `speaksItemText`, `speaksTargetText` or
message effects, which count as one source however many there are.

A put repeat that would change no state takes the §5.4 put refusal and
speaks no success prose; a repeat that would change state runs and speaks
success again (§5.1 states the no-op test).

The targeted `use <item> on <target>` seam is authored on the item card. The
item card author supplies the `targetedUses` entries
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

For scenery the display name is the first alias. Sentence-start capitalisation
of a resolved entity marker is stated in §6.1.

### 5.4 Fixed replies for the item verbs

These engine-owned lines answer `use`, `take`, `drop` and `put` when no authored
content speaks. Angle-bracketed parts are filled from resolved display names
(§5.3), never printed literally: the nudge uses the bare name, and the take
lines and the repeated-use refusal apply the article rule, with the
repeated item slots taking the sentence-article form (§5.3) and the
targeted-use target slot the article form. `take` checks portability and an existing copy before
visibility; `use` and `put` check the source before the target.

| Situation                                                                                                   | Exact reply                                                                                     |
| ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `use` or `put` names a source the player cannot reach                                                       | `You are not carrying that.`                                                                    |
| `use` or `put` names an invisible target, or `take` a portable, uncarried invisible item                    | `You cannot see that here.`                                                                     |
| `use` with a target matches no USE row, and the PUT path would accept the pair                              | `That does not fit as a use. Put <item> on <target> instead.`                                   |
| `use` with a target matches no USE row, and the PUT path would not accept it                                | `That does not fit the mechanism here.`                                                         |
| repeated targeted `use` whose card row would change no flag (§5.1)                                          | `<Item> has already been used on <target>. Nothing changes. Try another action or look around.` |
| repeated bare `use` whose card row would change no state (§5.1)                                             | `<Item> has already been used. Nothing changes. Try another action or look around.`             |
| repeated targeted `put` that would change no state (§5.1)                                                   | `<Item> has already been placed. Nothing changes. Try another action or look around.`           |
| `take` or `drop` of visible room scenery                                                                    | `That is part of the room. It stays where it is.`                                               |
| `take` of a non-portable item with no `refusalText`                                                         | `You cannot take that item with you.`                                                           |
| second `take` of a carried item                                                                             | `You already have <item> with you. Check your inventory or try using it.`                       |
| destructive `put` of an uncarried item                                                                      | `You can only put in what you are carrying.`                                                    |
| unmatched `put` of an item still needed by an unsolved puzzle, or a `put` row that removes or transfers one | `That is still needed for something unfinished here.`                                           |
| successful `take` from a fixture                                                                            | `You take <item> from <container>.`                                                             |
| successful `take` of a room item / `drop`                                                                   | `Taken.` / `Dropped.`                                                                           |

The scenery line answers before any transfer or take-group claim, so a scenery
name moves nothing and claims no group flag.

Repeats are per family. A targeted-use, bare-use or targeted-put repeat
that would change no state takes its fixed reply in the table and applies
nothing; a repeat that would change state runs and speaks success again
(the no-op tests are in §5.1). The bare-use fallback is a lower tier with
no card row: it carries no spoken guard and re-speaks `useText.success` on
a repeat. `take` is unchanged by this family rule: a second take of a
carried item keeps its table line, and a grouped take keeps its authored
blocked prose, except the claiming item's retake (§5.2). Targeted and bare
use, targeted put and grouped take
behaviour comes only from card rows (`targetedUses`, `targetedPuts` and
`targetedTakes`). No code table supplies any of them.

## 6. Canonical event union and rendering

`GameEvent` and `RoomSummary` are owned by
[`src/core/events/GameEvent.ts`](../../src/core/events/GameEvent.ts). `EventBus`
is owned by [`src/core/events/EventBus.ts`](../../src/core/events/EventBus.ts);
its `publish` takes the whole turn batch. This section owns only the rendering
rules in §6.1.

`score-changed.total` is the running total owned by `ScoreTracker`; it is the
sum of `AreaProgress.earnedScore` at the moment of observation. It is not read
from a save, and no other writer exists.

### 6.1 Event to view mapping

`formatEvent()` in [`src/ui/formatEvent.ts`](../../src/ui/formatEvent.ts) is a
pure formatter that turns the batch into transcript lines and panel updates.

Channels are split by whether the text may be interpreted as Markdown:

| Channel                                                                                                                       | Mode                 |
| ----------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Player command echo (`> raw input`)                                                                                           | Plain only           |
| Status bar text, save status, errors                                                                                          | Plain                |
| Sidebar score panel                                                                                                           | Plain                |
| Formatted game events (`message`, `npc-spoke`, `answer-evaluated`, `room-entered`, `question-asked`, score/lives/topic lines) | Markdown block       |
| Quiz options                                                                                                                  | Markdown inline only |
| Quiz prompt and explanation                                                                                                   | Markdown block       |
| Hint text                                                                                                                     | Markdown block       |

Room entry text is a snapshot. `buildRoomSummary()` in
`src/core/locations/index.ts` resolves the entered room's description with a
neutral context (`neutralContext()`, §8) while the `move-player` effect is
applied, before `ScoreTracker` records the visit in phase 5. A variant keyed on
`visited-room` of the entered room therefore reads the pre-entry value in the
entry summary and the post-entry value on a later `look`; the exit states
generated in the same summary read the same snapshot. Authored cards cannot
key a room's own description or exit preconditions on that room's visit.
`look` produces the same shape through the shared `roomEntryLines()` helper, so
the two paths cannot drift.

Each exit name is the destination room title verbatim, including any leading
article that title carries, so the exit list matches the heading on arrival.
If the destination room is absent from the bundle catalogue, the exit name is
the exit's `targetRoomId`.

| Event(s)                                                                                                                                 | Transcript                                                                                                                                    | Panel update                |
| ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `message` with `roomDescription: true`                                                                                                   | room-entry shape with entity markers (`npc`, `item`, `scenery`) resolved to visible names; markers are authored only in `rooms[].description` | —                           |
| `message` (ordinary), `npc-spoke`                                                                                                        | Markdown block, text as given                                                                                                                 | —                           |
| `hint-shown`                                                                                                                             | suppressed — no transcript line; `HintPanel` presents it via `GameViewData.hints` (§7.2)                                                      | HintPanel via view data     |
| `topic-suggested`                                                                                                                        | suppressed — no transcript line; `Game` keeps its text as `ConversationView.prompt` metadata (§7.2)                                           | —                           |
| `answer-evaluated`                                                                                                                       | one Markdown block line: `Correct.` or `Incorrect.` followed by a space and the event's `explanation` unchanged                               | —                           |
| `room-entered`                                                                                                                           | `## <title>`, blank line, description, `Exits:`, then one location line per exit (`🔓**South:** Destination room title - *note*`)             | ScorePanel via view data    |
| `question-asked`                                                                                                                         | prompt as Markdown block, then numbered options as Markdown inline                                                                            | QuizPanel                   |
| `score-changed`                                                                                                                          | no line without a real gain; on a real gain, one friendly gain line with the bold value, no internal `reason` string and no room ID           | ScorePanel via view data    |
| `topic-completed`                                                                                                                        | one friendly completion line with the bold title derived from `topicId` via the bundle                                                        | ScorePanel via view data    |
| `lives-changed`                                                                                                                          | one friendly lives line, bold value; marked: `Completing this area restores your lives to **N**.`; unmarked: `Lives: **N**.`                  | ScorePanel (lives)          |
| `hazard-triggered`, `conversation-started`, `conversation-ended`, `quiz-started`, `quiz-ended`, `hint-penalty-applied`                   | suppressed — no transcript line, no internal ID or debug string                                                                               | —                           |
| `puzzle-activated`                                                                                                                       | suppressed — no transcript line, no internal puzzle ID or repeated activation notice                                                          | ScorePanel via view data    |
| `puzzle-solved`                                                                                                                          | suppressed — no transcript line, no internal ID or implementation string; the single `topic-completed` line shows the completion outcome      | ScorePanel via view data    |
| `game-over`, `game-won`                                                                                                                  | final message with score                                                                                                                      | SaveControls Restart button |
| bookkeeping events (`flag-changed`, `item-moved`, `actor-state-changed`, `knowledge-gained`, `node-entered`, `node-exited`, `scheduled`) | suppressed — no transcript line                                                                                                               | —                           |

Marker resolution looks up the declared ID across the bundle. Scenery resolves
to its first alias by that ID across every room, with no current-room
restriction as for commands (§5.2). A resolved marker at the start of a line,
or after sentence-ending punctuation followed by whitespace, takes the
capitalised form, first character only; other resolved markers stay verbatim.
An unresolvable, malformed or unknown-kind marker stays literal.

Only the interpolated value is bold: the number on the score, lives and topic
lines, or each revealed item name on the fixture reveal line. A delta of 1 uses
the singular form. An empty fixture keeps the plain `You open it.` and closing
keeps `You close it.`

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

`ConversationPanel` renders `Talking with X.` and labels derived from each
topic's authored `prompt` via `menuLabel` (§7.2), and must not render
`conversation.prompt`.

### 6.2 Authored Markdown affordances (N10)

Player-facing prose is constrained Markdown. Styling describes an affordance, not
a taxonomy: it gives one precedence rule when a noun is also a door or a person,
matches the parser's command families, and is taught in `help`.

A room description marks a person with `${npc:<actor-id>}`, a thing with
`${item:<item-id>}` and scenery with `${scenery:<scenery-id>}`. The marker
replaces the noun alone, leaving its article and adjectives as ordinary prose.
Exits carry no styling, because wayfinding is the generated location line; no
exit marker exists. Marker scope and resolution are owned by §6.1.

Outside room descriptions, and for bold scenery prose inside them, the styles
are:

| Style               | Meaning                           | Commands it advertises                               |
| ------------------- | --------------------------------- | ---------------------------------------------------- |
| `**bold**`          | A thing the player can handle     | `examine`, `take`, `use`, `open`, `put`              |
| `***bold italic***` | A person the player can address   | `talk-to`, numbered menu pick, `bye`, `give`, `show` |
| `*italic*`          | A generated location-line note    | None                                                 |
| Plain               | Scene, atmosphere, abstract nouns | None                                                 |

A resolved scenery span carries bold weight only, with no colour or italics.
It advertises `examine` and `use` or `put` with the scenery as target;
`open` or `close` on it answers the scenery description (§5.1).

The boot and authoring walk behind guardrail 1 covers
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

1. **Resolvable spans only.** A marker ID must name a declared actor, item or
   scenery entry. A bold span must resolve through an item or actor name or
   alias, or a scenery entry. Italic appears only as the note on a generated
   location line, never as a direction span in a room description. Bold must
   never promise an `EXAMINE` that fails. The generated location line is an
   index, not authored prose, so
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

- **Room description:** paragraphs, with dialogue on separate lines or
  paragraphs where it aids readability; ID markers for interactables and
  scenery markers, with `**bold**` scenery as the unmigrated-prose form; inline
  code sparingly; authored headings start at `###`. Keep the presumption against
  lists: a flat list with one idea per item is allowed only where it genuinely
  improves clarity, such as where the alternative would be a comma-separated
  run or a series of very short sentences. The allowance applies to every room
  description. No tables, fences or links. The
  [N8](areas.md#write-the-room-first) word-count rule still applies.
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
- **Anywhere in authored text:** no raw HTML, images or decorative rules. The
  Help tab's bundled screenshots sit outside this rule: `HelpPanel` builds them
  as real DOM figures outside the Markdown boundary, not Markdown images.
  Authored Markdown still permits no images.

A **teachable reply** or **teaching item text** is one whose job is to teach or
clarify a topic point ([teachable interactions](../content/teachable-interactions.md)).

**Links.** The renderer permits only the GitHub Pages site
`https://h-arnold.github.io/CompSciQuest/` and paths beneath it, over `https`
with no embedded credentials and no explicit non-default port
([`links.ts`](../../src/ui/markdown/links.ts)). Links are allowed by the
renderer but must not appear in content unless the user explicitly requests one;
the default is no links. Link text is descriptive, never a bare URL or "click
here", and a link is never required to understand or solve anything. Disallowed
links render as plain label text.

## 7. UI structure and view-model

### 7.1 DOM layout

The app uses plain DOM and two stylesheets. No UI framework. `src/main.ts`
imports the entry `src/ui/style.css`, which loads `src/ui/shell.css` first
via `@import './shell.css';`. That import position fixes the cascade order,
shell rules before entry rules. `src/ui/shell.css` owns the design tokens,
base elements, chrome and the workspace layout with its desktop and narrow
blocks; the entry owns the reading typography, panel components, controls
and the title overlay with its narrow-width block.
"Browser window" is visual chrome, not a nested browsing context. Panels are
mounted once at bootstrap and toggled from the view model, the event stream or
tab selection; they are never destroyed and recreated during a turn.
`GameWindow` keeps one `SlotsPanel` instance, so `refreshPanels()` updates it
while the Saves tab is hidden. `index.html` keeps only `#app`; all markup is
created by `GameWindow` and its children.

```text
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

`.workspace` is revealed after the first published batch, so the first thing
revealed is the initial room description. In the wide layout the `aside` holds
`ScorePanel`, `CommandReferencePanel` and `#saves-panel`. At a narrow viewport
the command reference sits in `main` after `Terminal` instead.

The layout boundary is 48rem: the desktop layout applies at widths of 48rem
and above through `@media (width >= 48rem)`, and the narrow stacked layout
applies below 48rem through `@media (width < 48rem)`. The two ranges are exact
complements, so exactly one layout applies at every width, and at exactly 48rem
the desktop layout applies. On desktop widths `.window` fills the viewport
height with `calc(100vh - 4rem)`, using the 2rem padding above and below set by
`#app`. At 1280x720 the intended desktop Game and Help `documentHeight` is 722
against the 720 viewport, a 2px page scroll range owned by `#app`. The range
is border-related: the `.window` 1px top and bottom borders sit outside the
content-box height. The Help tab hides the whole `.workspace`, so `#help-panel`
takes the spare height as a flex child of `.window` (`flex: 1; min-height: 0`,
with no `max-height` cap), scrolling its own overflow so the whole manual is
reachable within the panel, while the page keeps only the intended 2px
border-related range. Narrow viewports keep the stacked, scrollable layout.

The Saves tab is the content-driven exception at desktop widths, distinct from
the border-related 2px page range on Game and Help. When the Saves tab content
is taller than the viewport, the page grows and scrolls: the footer follows the
content, every manual and automatic slot row is reachable, and no slot row is
covered by the footer. The page owns the scrolling; the Saves panel has no
scrolling region of its own.

While `.title-overlay` is visible, every chrome element behind it is inert for
pointer and keyboard: the titlebar (including the theme toggle), the tab bar,
the help panel, the workspace and the footer links. Inertness is removed when
the overlay is dismissed after the first published batch. The overlay carries
modal dialog semantics.

Tab masks are cross-component rules. The Game tab keeps the score visible. On
the Help tab the whole `.workspace`, including the `aside`, is hidden so the
manual takes the full window height. Switching to Game or Saves reveals it. The
workspace stays hidden behind the title overlay until the first published batch
dismisses it, even though the tab callback runs at construction. The Saves tab
hides `ScorePanel`, and hides `CommandReferencePanel` with the same mask, while
revealing the save controls and slot list. `ScorePanel` remains in the game view
and does not move into the Saves tab. `GameWindow` tracks the active tab and
reapplies the mask on every panel refresh, including when relocation has moved
the panel into `main`, out of the hidden `aside`.

The Help tab is read only. It is an illustrated manual built from the same
legend and command reference as `helpText()`, with a primer, three figures and
worked examples added. `HelpPanel` builds one section per heading: How to play,
Reading the room, Moving and looking, Talking to people, Using things,
Answering questions, Asking for help, Saving your work, Worked examples and
Command reference. `src/ui/help/helpCopy.ts` owns the primer prose, the three
bundled figures and the worked-examples table; the Reading the room legend
imports `READING_THE_ROOM` from `CommandTable`. Each figure is real DOM with an
intrinsic width and height, descriptive `alt` and a caption: the game screen,
a conversation menu and the Commands panel. Prose and the reference pass
through the allowlisted Markdown boundary described below; the reference
section renders `commandReferenceText()`. The typed `help` command still emits
the compact `helpText()` in the transcript.

`OutputLog` and `HelpPanel` both put the `reading-surface` class on their root
element. It is the single owner of the reading typography they share:
`line-height: 1.5`, `<h2>` at `calc(1.15em + 1pt)` and weight 700, paragraphs
with `0 0 0.75rem` margins plus `0.75rem` above a following paragraph and no
bottom margin on the last, and `0.25rem` between successive Markdown block
wrappers on both surfaces (`.markdown-block + .markdown-block`). Rules unique
to one surface stay on that surface: the transcript's geometry,
`var(--reading-fg)` foreground, dark-mode bold underline, entity spans and
empty-entry height; Help's figure framing and wrapped table cells.

`CommandReferencePanel` is created once, with its fill callback wired to
`Terminal.setText`. Clicking an entry only fills the terminal input; it submits
nothing. One guarded `matchMedia('(width < 48rem)')` query in
`GameWindow.narrowViewportQuery()` decides its single placement: in the `aside`
below `ScorePanel` and before `#saves-panel` when wide, in `main` after
`Terminal` when narrow. Its `(width < 48rem)` condition is the same range as
the CSS narrow blocks and the exact complement of the desktop block, so panel
placement and CSS layout agree at every width, including exactly 48rem, where
the wide placement and the desktop layout both apply. A change listener moves
the same mounted node; no second panel is created. When `matchMedia` is
unavailable the wide placement stands and no listener is registered.

Browser-storage UI preferences stay outside game saves and the JSON export:

- Theme choice: key `compsciquest:theme:v1`. With no stored choice the app
  opens in light mode. The toggle tolerates storage that is absent or failing.
- Read-aloud preference: key `compsciquest:read-aloud:v1`, values `on` and
  `off`, through the guarded helper shared with the theme toggle
  ([storage-schema.md §2](storage-schema.md#2-envelope-keys-and-file-format)). A
  failed read means off and a failed write keeps the in-session choice.

Formatted events pass through a `marked`-based boundary. `renderBlock` uses
`Lexer.lex` and `renderInline` uses `Lexer.lexInline`; both build DOM nodes
with `createElement`, `createTextNode`, `append` and `setAttribute`. Neither
builds an HTML string, touches `innerHTML` or emits a `style` attribute from
content; unknown token types become text nodes. A resolved entity marker
becomes a `span` whose only class is `entity-npc`, `entity-item` or
`entity-scenery`, taken from a fixed allowlist and never from authored text.
Malformed, unknown-kind and unresolved markers become literal text, and the
plain command echo gains no markup. Tables are wrapped in `div.table-scroll`
and use real `table`,
`thead`, `tbody` and `th scope="col"` elements. Lists use real `ol` and `ul`;
code uses real `pre` and `code`. Alignment is a class rather than an inline
style, and CSS owns layout, spacing and contrast.

The `.quiz-panel` direct children are, in order: the question chrome,
`Question N of M:` followed by a space, as a bare text node kept separate
from the prompt so a table-first prompt still lexes as a table; the prompt's
Markdown block nodes straight into the panel with no wrapper element (a
prompt table keeps its `div.table-scroll` wrapper); one wrapper `div` per
numbered option, in Markdown inline; and last, the pass-mark requirement
paragraph with `aria-live="polite"`.

Component files own their DOM, ARIA and styling:
[`GameWindow.ts`](../../src/ui/GameWindow.ts),
[`TitleScreen.ts`](../../src/ui/TitleScreen.ts),
[`TabBar.ts`](../../src/ui/TabBar.ts), [`Terminal.ts`](../../src/ui/Terminal.ts),
[`OutputLog.ts`](../../src/ui/OutputLog.ts),
[`ConversationPanel.ts`](../../src/ui/ConversationPanel.ts),
[`QuizPanel.ts`](../../src/ui/QuizPanel.ts),
[`HintPanel.ts`](../../src/ui/HintPanel.ts),
[`ScorePanel.ts`](../../src/ui/ScorePanel.ts),
[`CommandReferencePanel.ts`](../../src/ui/CommandReferencePanel.ts),
[`SlotsPanel.ts`](../../src/ui/SlotsPanel.ts),
[`SaveControls.ts`](../../src/ui/SaveControls.ts),
[`HelpPanel.ts`](../../src/ui/HelpPanel.ts),
[`ThemeToggle.ts`](../../src/ui/ThemeToggle.ts) and
[`ReadAloud.ts`](../../src/ui/readAloud/ReadAloud.ts) with its speech and
highlight ports in `src/ui/readAloud/`.

### 7.2 View data

Events are a stream. `Game.getViewData()` in
[`src/application/Game.ts`](../../src/application/Game.ts) is the state channel
for panels that need current aggregates. `GameViewData` and its member views
are owned by [`src/application/GameViewData.ts`](../../src/application/GameViewData.ts);
the builders are in [`src/application/game/viewBuilders.ts`](../../src/application/game/viewBuilders.ts),
except the command reference, whose availability builder is
[`commandReferenceView.ts`](../../src/application/game/commandReferenceView.ts)
and whose verb presentation is
[`commandReferenceVerbs.ts`](../../src/application/game/commandReferenceVerbs.ts);
`commandReferenceView` is re-exported from `viewBuilders.ts`. This section
states only builder-derivation rules.

- Transcript and transient panels read events. `ScorePanel` reads
  `GameViewData`. No panel computes scores, resolves aliases or decides game
  rules. `Game.getViewData()` caps `visitedRoomCount` at the area's declared
  `roomIds.length`, so the panel never shows more visits than the area has
  rooms.
- When the `tutorial-complete` flag is set, the builder derives the sidebar
  label `ward complete` for that topic. `SpecTopicView.status` and
  `SpecTopic.status` stay `in progress`, and the topic makes no coverage claim.
- `ConversationView` is built from the runtime conversation session. Its
  `prompt` is set from the latest `topic-suggested` event and cleared when the
  conversation ends. `options` carries one-based entries for the session actor,
  each label the full parenthesis-stripped topic `prompt` via `menuLabel`; the
  label is never truncated or ellipsised. While a quiz is active, `options` is
  empty, the `Talking with X.` chrome remains, and a bare number is an
  `answer` (§5).
  When no session is open, `conversation` is undefined. A load, import, restart
  or new game creates no session.
- `ducksCollected` and `ducksTotal` are supplied on every
  `Game.getViewData()` call. `ducksTotal` counts authored ducks and
  `ducksCollected` counts ducks acquired in the save. `ScorePanel` presents
  them as the plain-text line `Ducks collected: N / M` only when at least one
  duck is authored. The collectible contract is owned by
  [areas.md §The duck collectible](areas.md#the-duck-collectible).
- `slots` is supplied on every call: manual slots 1 to 5, then auto slots 1 to
  5, in the `SlotSummary` shape from
  [storage-schema.md §10](storage-schema.md#10-api-contracts). An invalid
  summary carries `status` `invalid` only. The list is built on every call, so
  `SlotsPanel` reads no storage and derives no slot state.
- `commandReference` is built on every `Game.getViewData()` call through
  `commandReferenceView(state, bundle, { conversationActorId?, quizActive, world })`.
  It derives nothing from the event stream or the last examined object, reads
  a read-only `neutralContext` and the single-owner predicates the handlers
  use, and mutates no state. Availability collapses the concrete candidate
  pool by verb, plus unlock, show and `targetedUses` existence checks that
  mirror the handler gates. No concrete entity command is offered: one
  template per available verb, transitive verbs as the verb plus one
  trailing space and intransitives (`look`, `inventory`, `bye`, directions,
  select ranges) as exact words. Normal play follows the fixed order
  talk-to, examine, take, use, put, unlock, open, close, show, drop,
  directions, look, inventory, with every available template rendered and
  no `truncated` field; directions keep authored exit order and appear only
  when `world.canTraverse` passes. One group per mode: `Talking` for conversation
  (select range, only when topics exist, plus `bye`) and quiz (select range
  plus the `answer` template, no group when there are no options),
  `Here` otherwise, with won/lost showing only `look` and `inventory`.
  Unlock needs a visible locked effectively lockable target and a carried
  key accepted under `unlockedBy` (a declared list narrows; an omitted list
  accepts any carried item), excluding the non-portable-key/portable-target
  nudge pair. Show needs a carried item and an in-room aliased actor. A
  `targetedUses` row feeds `use` by row matching alone (current room,
  visible source with carried items counting as visible and, when present,
  visible target or visible scenery; prerequisites unread,
  `useInteraction` never called). Sealed contents of
  a closed transparent holder feed no take, use or put template. `give`,
  `hint`, `help` and `score` are deliberately not offered. Descriptions are
  builder-owned per-verb glosses; the panel renders command strings only.
- `QuizView.passMark` is the authored `quiz.passMark` count.
  `QuizView.remainingWrong` is `questionCount - quiz.passMark` minus the wrong
  answers in the live attempt, clamped at zero, where `questionCount` is
  `QuizStateDto.questionIds.length`. Both are derived at view-build time.
  `QuizPanel` renders the view in the direct-child order stated in §7.1.
- `GameViewData.hints` lists hint levels shown in the persisted state. A new
  quiz attempt, a room change or a conversation starting empties that list in
  the view, and the next `hint-shown` restores it. Ending the conversation
  with `bye` does not restore it without a fresh `hint-shown`. A ladder stops
  appearing once its target puzzle or quiz completes, while other displayed
  ladders stay. These clears are view-only: persisted hint records, counters,
  penalties and cooldowns are
  unchanged ([hints.md §3](hints.md#3-commands-and-delivery),
  [combat.md §3](combat.md#3-flow)). State replacement clears this hint view
  with the other transient view state.

## 8. Behavioural signatures

Source owns each signature. This index names the owning file for the symbols
the other documents cite and states only the rule this document adds.

| Name                                                           | Owning file                                                                                                                               | Rule added here                                                                                                                                                                                                       |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TurnContext`                                                  | `src/core/TurnContext.ts`                                                                                                                 | `world` is optional, so neutral contexts outside a turn omit it (§6.1). `Game` builds one per turn.                                                                                                                   |
| `ConditionEvaluator`                                           | `src/core/rules/ConditionEvaluator.ts`                                                                                                    | See [shared-rules.md §3](shared-rules.md#3-condition) for the per-kind contract.                                                                                                                                      |
| `Precondition`                                                 | `src/core/rules/Precondition.ts`                                                                                                          | A narrower named subset of `Condition`, used for exit preconditions.                                                                                                                                                  |
| `RuleEngine`                                                   | `src/core/rules/RuleEngine.ts`                                                                                                            | Gates `go` through exit preconditions only. On failure the reply is the exit's `blockedText` when present, otherwise `That way is closed for now.` An empty result allows the move.                                   |
| `NameResolver`                                                 | `src/core/commands/NameResolver.ts`                                                                                                       | Delegates to `resolveScopedName()` in `src/core/commands/NameScoping.ts`. Tier precedence and alias identity are stated in §5.2.                                                                                      |
| `TopicResolver`                                                | `src/core/commands/TopicResolver.ts`                                                                                                      | Resolves a `give` or `show` phrase to the object the command already names, with actor binding preserved and no topic gate ([npcs.md §3](npcs.md#3-commands-and-topic-resolution)).                                   |
| `World`, `Exit`                                                | `src/core/World.ts`, `src/core/Exit.ts`                                                                                                   | Rooms are read from the bundle catalogues, so no core `Room` mirror exists. `Exit` carries the optional `blockedText` and `stateText` fields declared in source.                                                      |
| `ResolvedItemText`                                             | `src/core/commands/ItemText.ts`                                                                                                           | The one resolved view of an item's text. Selection and fallback are stated in §5.2.                                                                                                                                   |
| `Scheduler`                                                    | `src/core/scheduling/Scheduler.ts`                                                                                                        | Constructed with an injected `EffectApplier`. Phase-4 order is in [shared-rules.md §2](shared-rules.md#2-turn-pipeline).                                                                                              |
| `Clock`, `Random`                                              | `src/application/Clock.ts`, `src/core/Random.ts`                                                                                          | Seeded implementations only for `Random` ([shared-rules.md §7](shared-rules.md#7-random-port)).                                                                                                                       |
| `ScoreTracker`, `Session`                                      | `src/core/scoring/ScoreTracker.ts`, `src/core/lifecycle/Session.ts`                                                                       | Behaviour is owned by §§10-11 of this document.                                                                                                                                                                       |
| `HazardSystem`, `DialogueSystem`, `PuzzleSystem`, `HintSystem` | `src/core/hazards/HazardSystem.ts`, `src/core/npcs/DialogueSystem.ts`, `src/core/puzzles/PuzzleSystem.ts`, `src/core/hints/HintSystem.ts` | Each applies its own effects through its injected `EffectApplier` and returns events. None emits to the `EventBus`.                                                                                                   |
| `QuizSystem`                                                   | `src/core/combat/QuizSystem.ts`                                                                                                           | Phase 3 still returns effects. Only phase 4 is event-returning.                                                                                                                                                       |
| `ComposedReaction`                                             | `src/application/ComposedReaction.ts`                                                                                                     | `createComposedReaction` calls scheduler, hazards, npcs, puzzles and hints in that order and concatenates their events. It applies no effects itself. `Game` owns the per-turn buffer and the single publication.     |
| `EventBus`                                                     | `src/core/events/EventBus.ts`                                                                                                             | `publish` takes the whole turn batch.                                                                                                                                                                                 |
| `SpecTopic`, `SpecTopicCatalogue`                              | `src/core/scoring/SpecTopic.ts`, `src/core/scoring/SpecTopicCatalogue.ts`                                                                 | `SpecTopic` carries `roomIds`. The catalogue owns the `(worldId, areaId)` index and `getByAreaId` supplies the restore-time `maxScore` refresh ([storage-schema.md §7](storage-schema.md#7-restore-time-derivation)). |

## 9. Effect to event mapping

[shared-rules.md §5](shared-rules.md#5-effect-and-effectapplier) promises at
least one buffered event per effect, except a redundant `start-quiz` during a
live attempt, which is a no-op. The complete mapping is:

| Effect                                       | Event                                                                                                                                         |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `set-flag`, `claim-group-take`               | `flag-changed`, plus marked `lives-changed` on an area-completion transition (§3.2)                                                           |
| `message`                                    | `message`                                                                                                                                     |
| `change-lives`                               | `lives-changed`                                                                                                                               |
| `complete-topic`                             | `topic-completed`, plus marked `lives-changed` on an area-completion transition (§3.2)                                                        |
| `grant-item`, `remove-item`, `transfer-item` | `item-moved`                                                                                                                                  |
| `move-player`                                | `room-entered`, plus `conversation-ended` (reason `left the room`) when the destination room differs and a conversation session is open       |
| `set-actor-state`                            | `actor-state-changed`                                                                                                                         |
| `learn-topic`                                | `knowledge-gained`                                                                                                                            |
| `enter-node`                                 | `node-entered`                                                                                                                                |
| `exit-node`                                  | `node-exited`                                                                                                                                 |
| `set-puzzle-active`                          | `puzzle-activated`                                                                                                                            |
| `set-puzzle-solved`                          | `puzzle-solved`                                                                                                                               |
| `schedule`                                   | `scheduled`                                                                                                                                   |
| `start-quiz`                                 | `quiz-started`, `question-asked` when an attempt starts; no events while an attempt is live; a lone `message` when attempts are exhausted     |
| `ask-question`                               | `question-asked`                                                                                                                              |
| `evaluate-answer`                            | `answer-evaluated`                                                                                                                            |
| `end-quiz`                                   | `quiz-ended`, `actor-state-changed` (when the quiz names a known actor), plus `conversation-ended` when that actor owns the open conversation |
| `show-hint`                                  | `hint-shown`, `hint-penalty-applied`                                                                                                          |
| `announce-hazard`                            | `hazard-triggered`                                                                                                                            |

A `message` effect may carry `roomDescription: true`; the emitted `message`
event preserves it, so the formatter can tell re-read room text from other
messages. The `message` row emits one event per effect.

A state-changing effect never emits room-entry text. Room entry and `look` are
the only producers of a room description. A dialogue reply, item success text or
quiz message that changes state includes its own `message` and names the next
command.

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
itself (P6). `ScoreTracker` awards from the achievement events;
`topic-completed` records completion and awards nothing, and `EffectApplier`
records `completedTopics`. Hints default to zero penalty.

- `Puzzle.score`, `Quiz.score` (awarded on pass) and `RoomDefinition.score`
  (first visit) are content-declared integers, zero when not scoreable.
- `SpecTopic.maxScore` is the **budget** for that topic. Validation requires
  that the sum of the scores of all puzzles, quizzes and rooms mapped to a topic
  does not exceed it.
- `AreaProgress.maxScore` is the sum of `SpecTopic.maxScore` for topics mapped
  to that area through `SpecTopicCatalogue.getByAreaId`, refreshed at restore.
- `topic-completed` itself awards **no** points. It records completion for the
  win check and the score panel; points come from the achievement events.
- A room, puzzle or quiz award is gated on a mapped topic with
  `status === 'covered'` and non-empty `evidence`. A puzzle award requires its
  topic. A quiz award requires a passed `quiz-ended` under the pass rules
  below and a quiz definition whose topic passes the gate. A room award
  requires a first visit and at least one room-mapped topic that passes the
  gate.
- Idempotency derives from existing state: a room scores once (`visitedRooms`),
  a puzzle once (a replayed `puzzle-solved` for an already-solved puzzle with
  no `topic-completed` in the same batch scores nothing), a quiz once on the
  first observed false→true transition of `quiz-passed:<quizId>` (below), and a
  hint penalty is applied per `hint-penalty-applied` event.
- A quiz pass scores only when the tracker observes `quiz-passed:<quizId>`
  changing from not-true to true across the pass; a retry that re-sets an
  already-true flag scores nothing. The tracker keeps the flag values it last
  observed, seeded from the live state when it is created (and again after a
  load). `quiz-ended` alone is not a score trigger on a later pass. A pass with
  no `set-flag` and the flag still false
  follows the direct-achievement path and scores once on that batch; content
  that can be retried must set the flag.

A `complete-topic` effect can create its `(worldId, areaId)` progress row when
none exists, through the shared `AreaProgress` lookup. The new row takes
`maxScore` from the live catalogue and `earnedScore` at zero; completion is
never lost to empty progress, and no unrelated row or duplicate pair changes.

`ScoreTracker` is the sole writer of `AreaProgress.earnedScore`, and the
runtime total derives from those area totals.

## 11. Win check owner

The in-play check belongs to `Session.observe(events)`, called in phase 5 after
`ScoreTracker.observe(events)` so end events carry the final score. It uses the
injected `ContentBundle` and follows
[storage-schema.md §7](storage-schema.md#7-restore-time-derivation): every
`SpecTopic` with `covered` status and evidence must have its ID in some
`progress[].completedTopics`. On success it sets `status = 'won'` and emits
`game-won`; on `lives === 0` it sets `status = 'lost'` and emits `game-over`.

`lives <= 0` is tested before the win conditions, so a loss wins over a
same-batch win. Either end first closes any open conversation
(`conversation-ended`, suppressed in the transcript) and then emits its end
event. An area-completion restore (§3.2) applies in phases 3–4, before this
phase-5 check, so `Session` reads the restored lives value when completion
and the whole-game win land in the same turn.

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

`Quiz.score` is awarded once per quiz by `ScoreTracker` (§10).

`SaveManager.restore()` performs the same derivation against the live catalogue
but **never emits** an event when `status !== 'playing'`, so a reloaded end
state cannot announce victory twice.

## 12. Behavioural guarantees

Verification commands:

```bash
npm test
npm run test:e2e
npm run typecheck
npm run lint
```

The scripts are in `package.json`. `playwright.config.ts` sets `baseURL` to include `/CompSciQuest/` by default, overridable with `E2E_BASE_URL`.
