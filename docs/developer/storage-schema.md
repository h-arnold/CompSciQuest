# Storage schema

Index: [docs/developer/README.md](README.md).

## 1. Scope and authority

This document owns the rules for the persisted shape: what is written to
`localStorage` and exported as JSON, and how it is validated and restored. It
owns the keys, derivation, validation, quarantine and slot-cursor rules; DTO
definitions are owned by the linked source files (§3), and subsystem documents
own the meaning of individual fields.

The storage design holds to these constraints:

- Fully static site: `localStorage` is the live store, a JSON file is the portable
  store, and there is no backend or server-side state.
- `SCHEMA_VERSION` is `1`; there is no migration path — a version other than
  `1` is rejected (§8).
- Only plain strings, numbers, booleans, arrays and records enter a DTO — no
  `Set`, `Map`, functions, class instances or `undefined` values. Optional fields
  are **omitted**, never assigned `undefined` (`exactOptionalPropertyTypes`).
- The core engine stays DOM-free and content-free; derivation from content
  happens in the application layer at restore time.

## 2. Envelope, keys and file format

The envelope is `SaveDto` in
[`src/application/SaveDto.ts`](../../src/application/SaveDto.ts).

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
  `JSON.stringify` produces the stored/imported text. It also adds three
  additive v1 fields, `context`, `notes` and `guidance`. Each carries the
  canonical educational-enhancement one-liner held in
  `tools/enhancement/instruction.txt` and generated into
  `src/application/saveDirective.ts`. Live saves, all slots and the downloaded
  JSON use this same envelope. `npm run generate:save-directive` regenerates the
  module.
- Download filename: `compsciquest-save-<ISO-timestamp>.json`, so successive
  exports do not overwrite one another.
- On import the file's original `savedAt` is **preserved**; it is not restamped.

Rendering of imported text is owned by
[application-and-ui.md §§6–7](application-and-ui.md#6-canonical-event-union-and-rendering).

Every slot stores the same `SaveDto` envelope as the live save. The schema
version stays at `1`, and slots add no persisted field to the DTO.

UI preferences use their own keys beside the save keys:
`compsciquest:theme:v1` and `compsciquest:read-aloud:v1`. They never enter a
`SaveDto`, a slot or the JSON export, and
[application-and-ui.md §7.1](application-and-ui.md#71-dom-layout) owns them.

## 3. Persisted shape (canonical)

### 3.1 Top-level DTO

`GameStateDto` is owned by
[`src/core/GameState.ts`](../../src/core/GameState.ts).

`SaveDto` also has three optional additive v1 fields, `context`, `notes` and
`guidance`, carrying the canonical one-liner from
`tools/enhancement/instruction.txt` (§2). `buildDto()` always writes them. Their
absence in an older save file is accepted; loading normalises the resulting
`dto` to carry the canonical text (§8.1).

`score` is **not** stored. It is a runtime value derived at restore as
`sum(progress[].earnedScore)`. `ScoreTracker` remains the sole writer of
`earnedScore`; `GameState.score` and `ScorePanel` read the derived total.

`AreaProgress.maxScore` is stored. At restore it is **refreshed from content**
for areas with spec topics (§7); an area with no spec topics keeps its saved
value, which is then the display fallback.

`claimedGroupTakes` is optional: item ID → the room IDs in which that item
claimed its take group. Absent means no claims and is the default for an older
save; a present record is authoritative and is never merged with a derived one
(§7). An empty record is never written, so a save with no claims carries no
key.

### 3.2 Entity and system state

Sub-DTOs are owned by their source files:
[`RoomStateDto`](../../src/core/RoomStateDto.ts),
[`NpcStateDto`](../../src/core/NpcStateDto.ts),
[`HazardStateDto`](../../src/core/HazardStateDto.ts),
[`PuzzleStateDto`](../../src/core/PuzzleStateDto.ts),
[`HintStateDto`](../../src/core/HintStateDto.ts),
[`QuizStateDto`](../../src/core/QuizStateDto.ts),
[`AreaProgress`](../../src/core/AreaProgress.ts) and
[`SessionStatus`](../../src/core/SessionStatus.ts).

`stateId` carries the actor's authored presentation state only. The active
conversation is a runtime-only `conversation` on `GameState`
([`src/core/GameState.ts`](../../src/core/GameState.ts)). It is absent from
`GameStateDto` in the same way as the derived `score`, so it is never
persisted, imported or exported. `createFromDto` on a plain DTO (the
restore/import path) starts with no conversation, and a load, import, restart
or new game cannot resurrect a speaker; a runtime state passed back into
`createFromDto` shares its conversation via a getter/setter, while `toDto()`
still strips it. Terminal status closes the session in the session observer
without writing a DTO field.

`ScheduledEvent`, `Condition`, `Trigger` and `Effect` are the shapes defined in
[shared-rules.md](shared-rules.md) §§3–6; schedule entries serialise as plain
data.

### 3.3 Invariants

1. Every item ID occurs in **exactly one** owner list: `player.inventory`, an
   `NpcStateDto.inventory`, or a `RoomStateDto.inventory`. `transfer-item` uses
   the reserved owner ID `'player'`, actor IDs for NPCs and room IDs for rooms,
   and updates both lists atomically. An item held by a fixture is keyed in
   `state.rooms` by that fixture's declared item ID, while the player's
   `position.roomId` must be a room ID. A key naming neither a declared room
   nor a declared item fails validation as `invalid-content` (§8) and is
   quarantined by `load()` when the live save fails (§9). Each item's starting
   room or fixture owner is declared in content (§6).
2. `open:<itemId>` and `unlocked:<itemId>` are the one state pair for every
   openable fixture, door or container alike
   ([application-and-ui.md §5.1](application-and-ui.md#51-door-and-container-verbs));
   save validation checks both prefixes against declared item IDs (§8.1).
   `item-used:<itemId>` is a distinct prefixed key in the same `flags` record.
3. `collected:<itemId>` in `flags` records a duck's first acquisition; set/read
   rules are owned by
   [areas.md §The duck collectible](areas.md#the-duck-collectible). A save
   without the flag is valid (§8.1) and shows a zero tally.
4. Authored world flags are bare keys in the same `flags` record. The
   `set-flag` effect writes the card's `flag` value verbatim and the
   `flag-set` condition reads that exact key, so `tutorial-complete` is stored
   as `"flags": { "tutorial-complete": true }` at state level, with no prefix.
   The prefixed state keys of invariants 2–3 and `quiz-passed:<quizId>` share
   the record, and an authored flag stays bare.
5. `progress` entries are unique by `(worldId, areaId)`.
6. `status` is `'playing'` during normal play and is set by `Session` on
   `game-over` (`'lost'`) or `game-won` (`'won'`).
7. `rngSeed` is an unsigned 32-bit integer. The seeded PRNG advances on every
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

`SaveManager.restore(dto)` clones the DTO state and performs three derivations
before constructing `GameState`:

1. **Score** — compute the total from `progress[].earnedScore` and expose it as
   the runtime `GameState.score`. It is never read from the save.
2. **Maxima** — for each `AreaProgress` with spec topics, refresh `maxScore`
   from `SpecTopicCatalogue.getByAreaId(worldId, areaId)` (the lookup is
   defined in
   [application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures)),
   so an older save adjusts when content changes. An area with no spec topics
   keeps its saved `maxScore`.
3. **Group-take claims** — when `claimedGroupTakes` is absent, record every
   `targetedTakes` row whose group flag is already true in the saved `flags`
   as item ID → that row's room ID. A legacy save carries only the group flag,
   which cannot name the claimer, so the repair may also record a sibling item
   sharing the flag in that save; that widening is accepted. A present record
   is authoritative and is never merged with a derived one, and a state with
   no matching row gains no key.

The clone keeps the restored runtime from aliasing the caller's save: play
mutates the runtime's entity and inventory records in place, so a kept or
re-restored DTO still reads the snapshot it carried.

Boot Continue calls `restore` too: the boot path loads with
`SaveManager.load()` and `Game.continueGame(dto)` runs
`saveManager.restore(dto)`, like the meta load, import and slot-load paths.
Every path therefore refreshes maxima and runs the win derivation below;
`restore` writes no storage key.

The win check is evaluated against the **live catalogue**, not a topic list in
the save:

- Every `SpecTopic` with `status === 'covered'` and non-empty `evidence` has its
  ID in some `progress[].completedTopics`.
- No started-but-unpassed quiz attempt blocks the win: an attempt counted in
  `quizAttempts` (`attempts > 0`) without its `quiz-passed:<quizId>` flag means
  that quiz has not been passed at restore. A save with no recorded attempts is
  treated as a completed run when every covered topic is complete. The in-play
  win-gating-quiz requirement is owned by
  [application-and-ui.md §11](application-and-ui.md#11-win-check-owner);
  restore does not apply it.

If `status !== 'playing'` the check is skipped. During play the same check is
owned by `Session.observe` in phase 5
([application-and-ui.md §11](application-and-ui.md#11-win-check-owner)); restore
only derives and never emits.

Restore derives no lives value. Lives load as saved, so a save in a completed
area with lives below the area's restore value loads at the saved value and is
not refilled on load
([application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions)).

## 8. Validation contract

### 8.1 Strictness

- Check that every **required key is present and has the right type**; reject
  missing keys and wrong types.
- **Ignore unknown extra keys**, which permits additive v1 fields and forward
  compatibility. The three additive v1 fields `context`, `notes` and `guidance`
  are optional. `validate()` does not trust their file values; it emits the
  canonical single-sourced values in the returned `dto` (§2).
- Validate in order: JSON parse → version → shape → content references.
- A missing or non-number `version` is `invalid-shape`. A numeric version
  below `1` is `wrong-version`; above `1` is `newer-version`.
- A schedule entry's `repeatEveryTurns` must be absent or a number; any other
  type is `invalid-shape`.
- `claimedGroupTakes` is optional; when present, it must be a record whose
  values are all arrays of strings, and any other value is `invalid-shape`.
- Content validation (`hasValidReferences` in
  [`src/application/SaveManager.ts`](../../src/application/SaveManager.ts))
  checks:
  - the player position's world, area and room exist, and every player, NPC
    and room inventory item ID exists;
  - every `rooms` key names a declared room or item, and every `npcs` key
    names a declared actor;
  - every `quizAttempts` key and the active quiz ID name a declared quiz, and
    every quiz question ID names a declared question;
  - every `progress` world and area exist, every `completedTopics` entry
    names a declared spec topic, and every `visitedRooms` entry names a
    declared room;
  - every `hazards`, `puzzles` and `hints` record key names a declared hazard,
    puzzle or hint;
  - every `open:` or `unlocked:` flag key names a declared item;
  - `(worldId, areaId)` progress pairs are unique, and no item ID appears in
    more than one owner list across player, NPC and room inventories.

  It does not catalogue-check schedule IDs or the item and room IDs in
  `claimedGroupTakes`.

### 8.2 Result type

`LoadFailureReason` and `LoadResult` are owned by
[`src/application/SaveDto.ts`](../../src/application/SaveDto.ts).

`loadFailureMessage` in
[`src/ui/loadFailureMessage.ts`](../../src/ui/loadFailureMessage.ts) maps each
reason to a distinct, friendly message; `GameWindow` calls it. `JSON.parse`
and file-read failures become `'invalid-json'`; a bad import never touches the
live save.

## 9. Quarantine

`load()` quarantines on failure: if the live save exists but validation fails
for any reason, `SaveManager` writes the original text to
`compsciquest:save:v1:corrupt` as a `QuarantineDto` in
[`src/application/QuarantineDto.ts`](../../src/application/QuarantineDto.ts).
Boot and the in-game `load` meta action invoke `load()`; both quarantine on the
same terms (§11 flow).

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

`StorageAdapter` is owned by
[`src/storage/StorageAdapter.ts`](../../src/storage/StorageAdapter.ts)
(interface only; `BrowserStorage` implements it). `SlotBank`, `SlotStatus`,
`SlotSummary` and the `SaveManager` interface are owned by
[`src/application/SaveManager.ts`](../../src/application/SaveManager.ts).

`saveSlot` and `loadSlot` throw a `RangeError` whenever `slot` is not an integer
from 1 to 5. That guard is in the backing store. The shared parser never emits
a slot meta action with an invalid number, and panel buttons are generated only
for valid numbers, so the façade keeps its no throw contract.

Catalogues and `StorageAdapter`/`Clock` are injected into `SaveManager`, keeping
it testable with in-memory fakes and a fake clock.

`saveSlot` writes the slot key for its bank and number. For the auto bank the
`slot` argument is range-checked but ignored: the cursor chooses the position.
`nextAutoSlot()` takes the next write position from the cursor key, writes the
following cursor value **before** the slot write, and the position wraps from
`5` back to `1` (an absent cursor key starts at `1`). `loadSlot` reads the slot
key, passes the text through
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

Area arrival autosave compares the world and area in the final post observer
state with the state before the turn. It fires when either differs. The live
save still autosaves after each core command that advances the turn.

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
          ├─ ok    → title screen with Continue enabled
          │          → Continue → restore(dto) → GameState (no storage write)
          └─ fail  → quarantine raw text → title screen with Continue disabled
                     → New Game → createInitial()

import:   File.text() → validate() → restore(dto) → GameState
          (no storage writes on success or failure)

manual:   GameState.toDto() → buildDto() → JSON.stringify
          → StorageAdapter.write('compsciquest:slot:v1:manual:<n>', json)

auto:     area arrival → the same envelope → cursor key gives the position and
          is advanced to the next position before the write
          → StorageAdapter.write('compsciquest:slot:v1:auto:<n>', json)

slot load: StorageAdapter.read(slot key) → validate()
          ├─ ok → restore(dto) → GameState, with no storage write
          └─ fail → canonical LoadFailureReason, slot marked invalid,
                    no quarantine and no write
```

## 12. Out of scope

Checksums/integrity hashes and multi-tab concurrency protection are explicitly
not in v1: shape validation is considered sufficient. Undo is also out of
scope.
