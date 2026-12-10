# Storage schema

Index: [docs/developer/README.md](README.md).

## 1. Scope and authority

This document is the **single canonical definition of the persisted shape**: what
is written to `localStorage`, what is exported as JSON, and how it is validated
and restored. The subsystem documents own the meaning of individual fields; this
document owns their serialised names and types.

The storage design holds to these constraints:

- Fully static site: `localStorage` is the live store, a JSON file is the portable
  store, and there is no backend or server-side state.
- `SCHEMA_VERSION` is `1`. **No migration** is implemented while the game is
  unreleased; new fields are added directly to v1 and old saves are allowed to
  fail strict validation. Migration is revisited before public release.
- Only plain strings, numbers, booleans, arrays and records enter a DTO — no
  `Set`, `Map`, functions, class instances or `undefined` values. Optional fields
  are **omitted**, never assigned `undefined` (`exactOptionalPropertyTypes`).
- The core engine stays DOM-free and content-free; derivation from content
  happens in the application layer at restore time.

## 2. Envelope, keys and file format

```ts
// src/application/SaveDto.ts
export interface SaveDto {
  readonly version: 1; // literal; see schema.ts
  readonly savedAt: string; // ISO 8601, supplied by the injected Clock
  readonly state: GameStateDto;
}
```

- Live save key: `compsciquest:save:v1`.
- Quarantine key: `compsciquest:save:v1:corrupt` (§9).
- Manual slot keys: `compsciquest:slot:v1:manual:1` to
  `compsciquest:slot:v1:manual:5`.
- Auto slot keys: `compsciquest:slot:v1:auto:1` to
  `compsciquest:slot:v1:auto:5`.
- Auto cursor key: `compsciquest:slot:v1:auto:cursor`, a plain integer string
  holding the next auto write position. It survives reload. When the key is
  absent the cursor starts at `1`. The sequence is `1`, `2`, `3`, `4`, `5` and
  then wraps to `1`.
- `SaveManager.buildDto()` adds `version` and `savedAt` to `GameState.toDto()`;
  `JSON.stringify` produces the stored/imported text.
- Download filename: `compsciquest-save-<ISO-timestamp>.json`, so successive
  exports do not overwrite one another.
- On import the file's original `savedAt` is **preserved**; it is not restamped.
- The UI renders every imported string via `textContent`, never as HTML.

Every slot stores the same `SaveDto` envelope as the live save. The schema
version stays at `1`, and slots add no persisted field to the DTO.

UI preferences use their own keys beside the save keys:
`compsciquest:theme:v1` and `compsciquest:read-aloud:v1`. They never enter a
`SaveDto`, a slot or the JSON export, and
[application-and-ui.md §7.1](application-and-ui.md#71-dom-layout) owns them.

## 3. Persisted shape (canonical)

### 3.1 Top-level DTO

```ts
// src/core/GameState.ts
import type { Position } from '../types/domain';

export interface GameStateDto {
  readonly player: {
    readonly position: Position; // { worldId, areaId, roomId }
    readonly inventory: readonly string[]; // item IDs carried by the player
    readonly lives: number;
  };
  readonly rooms: Readonly<Record<string, RoomStateDto>>; // room or fixture item ID
  readonly npcs: Readonly<Record<string, NpcStateDto>>; // keyed by actor ID
  readonly hazards: Readonly<Record<string, HazardStateDto>>;
  readonly puzzles: Readonly<Record<string, PuzzleStateDto>>;
  readonly hints: Readonly<Record<string, HintStateDto>>;
  readonly quiz: QuizStateDto;
  readonly quizAttempts: Readonly<Record<string, number>>; // lifetime retries per quiz
  readonly flags: Readonly<Record<string, boolean>>; // authored world flags (bare) and prefixed state keys (§3.3)
  readonly progress: readonly AreaProgress[];
  readonly turn: number;
  readonly status: SessionStatus;
  readonly schedule: readonly ScheduledEvent[];
  readonly rngSeed: number; // 32-bit unsigned PRNG state
  readonly counters: Readonly<Record<string, number>>;
}
```

`score` is **not** stored. It is a runtime value derived at restore as
`sum(progress[].earnedScore)`. `ScoreTracker` remains the sole writer of
`earnedScore`; `GameState.score` and `ScorePanel` read the derived total.

`AreaProgress.maxScore` is stored, but **refreshed from content at restore**
(§7). Its saved value is only a display fallback.

### 3.2 Entity and system state

```ts
export type SessionStatus = 'playing' | 'won' | 'lost';

export interface RoomStateDto {
  readonly inventory: readonly string[]; // items dropped in this room
}
// A room absent from `rooms` has an empty inventory; entries are created lazily.

export interface NpcStateDto {
  readonly stateId: string;
  readonly knownTopics: readonly string[];
  readonly inventory: readonly string[]; // items given to this actor
  readonly activeNodeId?: string; // omitted when no node is active
  readonly topicUses: Readonly<Record<string, number>>;
}

`stateId` carries the actor's authored presentation state only. The active
conversation is a runtime only `conversation?: { actorId: string }` on
`GameState`. It is absent from `GameStateDto` in the same way as the derived
`score`, so it is never persisted, imported or exported. `createFromDto` creates
every restored state with no conversation, and a load, import, restart or new
game cannot resurrect a speaker. Terminal status closes the session in the
session observer without writing a DTO field.

export interface HazardStateDto {
  readonly lastFiredTurn?: number; // omitted until first fire
  readonly timesFired: number;
}

export type PuzzlePhase = 'unsolved' | 'active' | 'solved';
export interface PuzzleStateDto {
  readonly phase: PuzzlePhase;
}

export interface HintStateDto {
  readonly levelsShown: readonly number[];
  readonly lastShownTurn?: number; // omitted until first hint
}

export interface QuizStateDto {
  readonly activeQuizId?: string; // omitted when no quiz is active
  readonly questionIds: readonly string[]; // shuffled order, fixed for this attempt
  readonly index: number;
  readonly correctCount: number;
  readonly answers: readonly number[]; // choices in this attempt (0-based)
}

export interface AreaProgress {
  readonly worldId: string;
  readonly areaId: string;
  readonly visitedRooms: readonly string[];
  readonly completedTopics: readonly string[];
  readonly earnedScore: number;
  readonly maxScore: number; // refreshed from content at restore
}
```

`ScheduledEvent`, `Condition`, `Trigger` and `Effect` are the shapes defined in
[shared-rules.md](shared-rules.md) §§3–6; a schedule serialises its
`remainingTurns`, optional `repeatEveryTurns` and its `Effect` as plain data.

### 3.3 Invariants

1. Every item ID occurs in **exactly one** owner list: `player.inventory`, an
   `NpcStateDto.inventory`, or a `RoomStateDto.inventory`. `transfer-item` uses
   the reserved owner ID `'player'`, actor IDs for NPCs and room IDs for rooms,
   and updates both lists atomically. An item held by a fixture is keyed in
   `state.rooms` by that fixture's declared item ID, while the player's
   `position.roomId` must be a room ID. A key naming neither a declared room
   nor a declared item fails validation as `invalid-content` (§8) and is
   quarantined when it is the live save at boot (§9).
2. Mutable fixture and item state uses a kebab-case `flags` convention:
   `open:<itemId>`, `unlocked:<itemId>`, `item-used:<itemId>` and
   `collected:<itemId>`. `open:` and `unlocked:` are the one state pair for
   every openable fixture, door or container alike
   ([application-and-ui.md §5.1](application-and-ui.md#51-door-and-container-verbs));
   save validation checks both prefixes against declared item IDs (§8.1).
   `collected:<itemId>` is set on first acquisition of a
   duck ([areas.md §The duck collectible](areas.md#the-duck-collectible)) and
   stays true through drops, gifts and transfers: dropping a duck, giving it to
   an NPC, putting it in a container or leaving it behind never reduces the
   tally, and no duck is expendable or permanently losable. A deliberate
   `restart` or new game starts a fresh save and therefore a fresh tally. It
   lives in the existing
   `flags` record, so the v1 DTO shape and `SCHEMA_VERSION` in §§1–3.1 cover it.
   A save without the flag is valid under §8.1 and shows a zero tally. There is
   no separate item-state record. Each item's starting room or fixture owner is
   declared in content (§6).
3. Authored world flags are bare keys in the same `flags` record. The
   `set-flag` effect writes the card's `flag` value verbatim and the
   `flag-set` condition reads that exact key, so `tutorial-complete` is stored
   as `"flags": { "tutorial-complete": true }` at state level, with no prefix.
   The prefixed state keys of invariant 2 and `quiz-passed:<quizId>` share the
   record, and an authored flag stays bare.
4. `progress` entries are unique by `(worldId, areaId)`.
5. `status` is `'playing'` during normal play and is set by `Session` on
   `game-over` (`'lost'`) or `game-won` (`'won'`).
6. `rngSeed` is an unsigned 32-bit integer. The seeded PRNG advances on every
   draw and the new seed is written to the save, so question order and varied
   replies reproduce exactly after a reload.

## 4. Counters and stuckness

`counters` is a free-form `Record<string, number>`; validation does not restrict
keys. Only conditions interpret the three agreed prefixes:

| Key                        | Incremented by                                   |
| -------------------------- | ------------------------------------------------ |
| `hints-shown:<hintId>`     | `show-hint` effect                               |
| `failed-attempts:<quizId>` | wrong quiz answer                                |
| `turns-since:<puzzleId>`   | every turn after the puzzle first becomes active |

`PuzzleSystem` creates `turns-since:<puzzleId>` with value `0` when the puzzle
becomes `active`, then increments it on every subsequent turn in phase 4 —
including turns spent in conversation or answering a quiz. Counters are **never
pruned**: the save keeps a complete audit trail.

## 5. Quiz attempts

`quizAttempts[quizId]` is the lifetime number of times that quiz has been
started; absent means none. [combat.md §3](combat.md#3-flow) owns the retry
policy. The active attempt's question order, index, correct count and answers
live in `QuizStateDto`; they are reset when the quiz ends and `activeQuizId` is
omitted.

## 6. Content dependencies

The save stores IDs, not content. Content must therefore declare:

- each item's `initialRoom`, naming a room or a non-portable fixture owner
  ([areas.md §3](areas.md#3-exits-and-items));
- each area's `startRoomId` for hazard and quiz-failure teleports, as defined in
  [application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions);
- each topic's `status` and `evidence` in `docs/content/spec-topics.yaml`,
  generated into `src/content/authored/spec-topics.ts`, used for the covered +
  evidence scoring rule and for the win check.

Validation receives the content catalogues so it can check that referenced IDs
exist (§8). The engine never hard-codes content IDs.

## 7. Restore-time derivation

`SaveManager.restore(dto)` performs two derivations before constructing
`GameState`:

1. **Score** — compute the total from `progress[].earnedScore` and expose it as
   the runtime `GameState.score`. It is never read from the save.
2. **Maxima** — for each `AreaProgress`, refresh `maxScore` from
   `SpecTopicCatalogue.getByAreaId(worldId, areaId)` (the lookup is defined in
   [application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures)), so
   an older save adjusts when content changes.

The win check is evaluated against the **live catalogue**, not a topic list in
the save:

- Every `SpecTopic` with `status === 'covered'` and non-empty `evidence` has its
  ID in some `progress[].completedTopics`.
- No recorded quiz attempt lacks its `quiz-passed:<quizId>` flag. Restore cannot
  see the events that passed a quiz, so an attempt with no pass flag means that
  quiz has not been passed and the save is still playing. A save with no recorded
  attempts is treated as a completed run when every covered topic is complete.

If `status !== 'playing'` the check is skipped. During play the same check is
owned by `Session.observe` in phase 5
([application-and-ui.md §11](application-and-ui.md#11-win-check-owner)); restore
only derives and never emits.

## 8. Validation contract

### 8.1 Strictness

- Check that every **required key is present and has the right type**; reject
  missing keys and wrong types.
- **Ignore unknown extra keys**, which permits additive v1 fields and forward
  compatibility.
- Validate in order: JSON parse → version → shape → content references.
- A `version` other than the literal `1` is rejected: lower versions as
  `wrong-version`, higher as `newer-version`. No migration is attempted.
- Content validation checks: unique `(worldId, areaId)`; every room, item,
  actor, quiz, topic and schedule ID referenced by the save exists in the
  catalogues; every `open:` or `unlocked:` flag key names a declared item; every
  item appears in exactly one owner list.

### 8.2 Result type

```ts
// src/application/SaveDto.ts
export type LoadFailureReason =
  | 'invalid-json'
  | 'wrong-version'
  | 'newer-version'
  | 'invalid-shape'
  | 'invalid-content';

export type LoadResult =
  | { readonly ok: true; readonly dto: SaveDto }
  | { readonly ok: false; readonly reason: LoadFailureReason };
```

`SaveControls` maps each reason to a distinct, friendly message. `JSON.parse`
and file-read failures become `'invalid-json'`; a bad import never touches the
live save.

## 9. Quarantine

On **boot only**, if the live save exists but validation fails for any reason,
`SaveManager` writes the original text to `compsciquest:save:v1:corrupt` as:

```ts
export interface QuarantineDto {
  readonly quarantinedAt: string; // ISO 8601, from Clock
  readonly reason: LoadFailureReason;
  readonly raw: string; // exact text read from storage
}
```

- Only one quarantine slot exists; an existing quarantine is **never
  overwritten**.
- Boot then continues to the title screen with Continue disabled, rather than
  blocking the player; `createInitial()` runs when New Game is chosen
  ([application-and-ui.md §2](application-and-ui.md#2-boot-title-screen-and-session-start)).
- The quarantined copy stays in storage for manual inspection by a developer;
  `SaveControls` has no download action for it.
- Import failures show an error and leave both the live save and quarantine
  untouched.

## 10. API contracts

```ts
// src/storage/StorageAdapter.ts — interface only; BrowserStorage implements it
export interface StorageAdapter {
  read(key: string): string | null;
  write(key: string, json: string): void;
  remove(key: string): void;
}

// src/application/SaveManager.ts
export type SlotBank = 'manual' | 'auto';
export type SlotStatus = 'empty' | 'valid' | 'invalid';

export interface SlotSummary {
  readonly bank: SlotBank;
  readonly number: number; // 1 to 5
  readonly status: SlotStatus;
  readonly savedAt?: string; // omitted for empty and invalid slots
  readonly position?: Position; // omitted for empty and invalid slots
  readonly turn?: number; // omitted for empty and invalid slots
}

export interface SaveManager {
  buildDto(state: GameStateDto): SaveDto; // adds version + savedAt from Clock
  save(state: GameStateDto): void; // buildDto → stringify → storage.write
  load(): LoadResult; // read live save; quarantine on failure
  validate(text: string): LoadResult; // import path; never writes storage
  restore(dto: SaveDto): GameState; // derives score + maxScore (§7)
  saveSlot(bank: SlotBank, slot: number, state: GameStateDto): void;
  loadSlot(bank: SlotBank, slot: number): LoadResult; // read and validate only
  slotSummaries(): readonly SlotSummary[];
}
```

`saveSlot` and `loadSlot` throw a `RangeError` whenever `slot` is not an integer
from 1 to 5. That guard is in the backing store. The shared parser never emits
a slot meta action with an invalid number, and panel buttons are generated only
for valid numbers, so the façade keeps its no throw contract.

Catalogues and `StorageAdapter`/`Clock` are injected into `SaveManager`, keeping
it testable with in-memory fakes and a fake clock.

`saveSlot` writes the slot key for its bank and number. For the auto bank it
takes the next write position from the cursor key and advances that position
after the write. An absent cursor key starts at `1`, and the position wraps from
`5` back to `1`. `loadSlot` reads the slot key, passes the text through
`validate` and returns its `LoadResult`. A slot whose text fails validation
carries the canonical `LoadFailureReason` from `validate` and is reported as
`invalid` in `slotSummaries()`. Slot reads never quarantine and write no key, so
a failed slot load leaves all storage untouched. An invalid summary carries
`status` `invalid` only, with `savedAt`, `position` and `turn` omitted even when
those fields parse from the stored text. `slotSummaries()` returns manual slots
1 to 5 first and then auto slots 1 to 5.

`Game.submit` autosaves through `SaveManager.save()` after each core command
that advances the turn, once the turn's events are final. Meta actions and
commands rejected in an end state never trigger that turn-advancing autosave.
`newGame`, `restart` and typed `restart` write the fresh state through the same
seam instead (§11); all these writes touch only the live save key.

## 11. Flow

```
save:     GameState.toDto() → buildDto() → JSON.stringify
          → StorageAdapter.write('compsciquest:save:v1', json)

autosave: successful turn-advancing command → final turn events
          → the same write as save (live key only; quarantine untouched)

new game: newGame() / restart() / typed restart → createInitial()
          → the same write as save (live key only; quarantine untouched)

download: GameState.toDto() → buildDto() → JSON.stringify
          → downloadFile(filename, json)  (dated filename, injected via src/main.ts; no storage write)

boot:     StorageAdapter.read(...) → validate()
          ├─ ok    → title screen with Continue enabled → restore(dto) → GameState
          └─ fail  → quarantine raw text → title screen with Continue disabled
                     → New Game → createInitial()

import:   File.text() → validate() → restore(dto) → GameState
          (no storage writes on success or failure)

manual:   GameState.toDto() → buildDto() → JSON.stringify
          → StorageAdapter.write('compsciquest:slot:v1:manual:<n>', json)

auto:     area arrival → the same envelope → cursor key gives the position
          → StorageAdapter.write('compsciquest:slot:v1:auto:<n>', json)
          → advance the cursor to the next position

slot load: StorageAdapter.read(slot key) → validate()
          ├─ ok → restore(dto) → GameState, with no storage write
          └─ fail → canonical LoadFailureReason, slot marked invalid,
                    no quarantine and no write
```

Area arrival autosave compares the world and area in the final post observer
state with the state before the turn. It fires when either differs. The live
save still autosaves after each core command that advances the turn.

Meta actions (`save`, `save-slot`, `load`, `load-slot`, `download`, `import`,
`restart`) are intercepted by `Game` before core command dispatch and do not
advance the turn or trigger the autosave after a command. Game commands rejected
in an end state behave the same
([application-and-ui.md §4.1](application-and-ui.md#41-meta-actions)). Typed
`restart` is a fresh start path and writes the new state as shown above.
`download`, `load`, `load-slot` and `import` write no live save, and `save-slot`
writes only its slot key.

## 12. Invariants the implementation must keep

- A save round-trips through `GameState → DTO → JSON → DTO → GameState` without
  losing a field.
- Unknown extra v1 fields are ignored; missing and wrongly typed fields are
  rejected. Wrong and newer versions are rejected with distinct reasons, and
  content IDs are checked against the catalogues.
- Every item has exactly one owner after `drop`, `give` and every
  `transfer-item` effect, including one authored on a `show` topic. On a `show`
  turn, an owner changes only through an authored `transfer-item` effect.
- `score` is absent from the JSON and derived after restore; `maxScore` is
  refreshed from content.
- `status` round-trips, and a won save does not re-emit `game-won`.
- `quizAttempts` caps retries across attempts, and active quiz state resets when
  the quiz ends.
- `turns-since` starts at 0 on activation and ticks on all later turns.
- `savedAt` survives import, and filenames carry the timestamp.
- Boot quarantine keeps the first corrupt copy for manual inspection; a failed
  import leaves the live save and quarantine untouched.
- Autosave writes only the live save key after a turn-advancing command; it
  never clears or overwrites the quarantine slot.
- Slots reuse the v1 envelope and add no persisted field or schema version.
- Slot numbers are integers from 1 to 5. `saveSlot` and `loadSlot` reject any
  other value with a `RangeError`.
- A slot read validates through `validate`. A bad slot carries the canonical
  `LoadFailureReason`, is marked `invalid` and never enters quarantine. A failed
  slot load writes no key.
- Loading a slot never writes the live save.
- The auto bank holds the last five area arrivals. Its cursor key survives
  reload, and a full bank overwrites the least recent entry.
- Area arrival autosave fires when the world or area in the final post observer
  state differs from the state before the turn.
- The seeded sequence is identical across save and load (`rngSeed` round-trip).

## 13. Out of scope

Checksums/integrity hashes and multi-tab concurrency protection are explicitly
not in v1: shape validation is considered sufficient. Also out of scope:
schema migration and undo.
