# CompSciQuest architecture

This document describes the game's **logic and mechanics** structure. Game content
(rooms, items, puzzles and the GCSE topics) is deliberately out of scope; where
content is involved, this document defines the contracts the engine consumes, not
the content itself.

## 1. Scope and goals

- Build a Zork-style text adventure as a **fully static site** on GitHub Pages.
  There is no runtime server and no server-side state.
- All game state lives in **browser storage** and is exportable/importable as a
  single JSON file containing the complete save.
- Keep data (content) separate from behaviour (engine).
- Keep the core engine **DOM-free and deterministic** so it is unit-tested
  without a browser.
- Give every system a typed seam and keep each contract in its owning document.

The subsystem document index is [docs/developer/README.md](README.md).

## 2. Design principles

| Principle              | What it means in practice                                                                                                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Static-first           | No backend calls. `localStorage` is the live store; JSON files are the portable store.                                                                                                                                    |
| Data and behaviour     | Core entities are interfaces plus `create*` factories; UI views are classes. Composition over deep inheritance.                                                                                                           |
| Separation of concerns | The engine never touches the DOM; the UI never owns game rules. They communicate through commands in and events out.                                                                                                      |
| Data-driven content    | Rooms, items and spec topics are declarative definitions consumed by the engine. No content is hard-coded into engine logic.                                                                                              |
| One source of truth    | The persisted shape is defined in [storage-schema.md](storage-schema.md); `GameState` is its runtime counterpart. Score is derived from per-area progress at restore; `ScoreTracker` is the sole writer of `earnedScore`. |
| Versioned saves        | Saves carry `SCHEMA_VERSION` and are validated on load; [storage-schema.md](storage-schema.md) owns the migration rule.                                                                                                   |
| Testability            | Dependencies (event bus, storage adapter, clock, random) are injected; no hidden globals in the core.                                                                                                                     |

## 3. Layers and dependency direction

```
  ┌──────────────────────────────────────────────────────────────┐
  │ Outermost adapters                                           │
  │ UI (src/ui) · Storage (src/storage)                          │
  │ Render events / send commands; implement StorageAdapter.     │
  ├──────────────────────────────────────────────────────────────┤
  │ Application services (src/application)                       │
  │ Game façade · turn pipeline · SaveManager · DTO · schema ·   │
  │ Clock                                                        │
  ├──────────────────────────────────────────────────────────────┤
  │ Core engine (src/core)                                       │
  │ GameState · World · items · commands · rules · effects       │
  │ · events · scoring · lifecycle. Pure TS: no DOM, no storage. │
  ├──────────────────────────────────────────────────────────────┤
  │ Content definitions (src/content)                            │
  └──────────────────────────────────────────────────────────────┘
```

**Dependency rule:** imports point downward. `src/core` imports nothing from
`application`, `ui`, `storage` or the DOM. `application` depends on `core`; the one
outward import allowed is a **type-only** import of the `StorageAdapter` interface
(a port) from `src/storage` — no implementation is imported. The real
`localStorage` implementation lives in `src/storage` and is injected at bootstrap.
The UI depends on `application`/`core`. The only upward channel from the engine is
the `EventBus` (event objects, not UI callbacks). Conditional text crosses the
core/content boundary in both directions: `src/core/rules/TextSelection.ts`
imports the `variantsOf()` value downward from `src/content`; the definition
module `src/content/ConditionalText.ts` imports the `Condition` type only
from `src/core/rules`; and the content validators import core rule values —
`src/content/VariantTextValidation.ts` imports `conditionProblems()` and
`doesEntail()`, and `src/content/validateContent.ts` imports
`conditionTargetsOf()`. The content toolchain in `tools/content` imports the
`src` owners (`ConditionValidation`, `ConditionEntailment`,
`VariantTextValidation`) directly; `src` never imports `tools`.

## 4. Source layout

| Directory         | Responsibility                                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------------------------- |
| `src/application` | `Game` façade, turn orchestration, save/load, view data and schema.                                                   |
| `src/core`        | DOM-free engine: state, commands, rules, effects, scheduling, scoring, lifecycle, subsystems.                         |
| `src/content`     | Declarative definitions, committed generated catalogues, `loadContent()`, conditional-text types and boot validation. |
| `src/storage`     | `StorageAdapter` port and its `localStorage` implementation.                                                          |
| `src/types`       | Shared domain types.                                                                                                  |
| `src/ui`          | Browser-window chrome, terminal, panels and event formatting.                                                         |
| `tools/content`   | YAML scaffolds, schemas, validator and generator for authored content.                                                |
| `tests`           | Vitest coverage of engine logic.                                                                                      |
| `e2e`             | Playwright browser flows.                                                                                             |

The subsystem folders under `src/core` share the rule spine in
[shared-rules.md](shared-rules.md); [docs/developer/README.md](README.md) indexes
their documents.

## 5. Module responsibilities

### Core

| Module                                   | Responsibility                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Collaborators                                                             |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `GameState`                              | Runtime state and the canonical DTO. `createInitial(bundle?)` starts a game; `createFromDto(dto)` restores one; `RuntimeGameState.toDto()` returns the DTO shape only. Score is derived.                                                                                                                                                                                                                                                                                                                                    | `World`, `AreaProgress`                                                   |
| `GameState.player`                       | The player's position, inventory and lives.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `Position`                                                                |
| `World`                                  | `canTraverse(exit, state)` over exit preconditions. Rooms are read from the bundle catalogues; no core `Room` mirror exists.                                                                                                                                                                                                                                                                                                                                                                                                | `Exit`                                                                    |
| `Exit`                                   | A directed connection with conditions for traversing it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `Condition`                                                               |
| `Item`                                   | Portable and fixed objects as declarative definitions with an owner in state.                                                                                                                                                                                                                                                                                                                                                                                                                                               | `RuleEngine`                                                              |
| `Tokenizer` / `Parser`                   | Turn text into a `ParsedCommand` (verb plus raw noun phrases); verb aliases and direction shortcuts.                                                                                                                                                                                                                                                                                                                                                                                                                        | `ParsedCommand`                                                           |
| `NameResolver`                           | Resolve noun phrases to object IDs and produce a `Command`; unresolved nouns produce `unknown`. Delegates name matching to `NameScoping`.                                                                                                                                                                                                                                                                                                                                                                                   | `NameScoping`                                                             |
| `NameScoping` (`src/core/commands`)      | `parseAliasEntry()`: the one alias parser. `locationTiers()`: the room, area and world around a room, over `areaPairForRoom`. `buildNameIndex()`/`candidatesInTier()`: the scoped name index and its per-tier candidates. `resolveScopedName()`: room, then area, then world, with no fall-through from an ambiguous tier. `scopedAliasProblems()`: the alias identity rule shared by the `content-ids` gate and boot. Contract in [application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature). | `NameMatching`, `AreaProgress`, `ItemVisibility`, `NameScope` (type only) |
| `RuleEngine`                             | Evaluates declared `go` exit preconditions (application-and-ui.md §8); verb handlers check their own ([application-and-ui.md §5.1](application-and-ui.md#51-door-and-container-verbs)).                                                                                                                                                                                                                                                                                                                                     | `Condition`                                                               |
| `TextSelection` (`src/core/rules`)       | `selectText()`: first-match order and `default` fallback over `ConditionalText`; condition truth stays with `ConditionEvaluator`, and a non-string runtime `default` throws. Contract in [application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions).                                                                                                                                                                                                                                       | `variantsOf`, `ConditionEvaluator`                                        |
| `ConditionContext` (`src/core/rules`)    | `neutralContext()`: the shared turn-free `TurnContext` (no `world`, inert `look` command, a random port that throws if drawn) for room summaries and topic menus.                                                                                                                                                                                                                                                                                                                                                           | `TurnContext`                                                             |
| `ConditionValidation` (`src/core/rules`) | `conditionProblems()` / `conditionTargetsOf()`: the one shape and reference checker for a `Condition`, shared by the `content-ids` gate and boot validation. Contract in [shared-rules.md §3](shared-rules.md#3-condition).                                                                                                                                                                                                                                                                                                 | —                                                                         |
| `ConditionEntailment` (`src/core/rules`) | `doesEntail()` / `isExclusive()` / `literalKey()`: the one condition reasoner serving variant shadowing and the NPC T5 overlap proof (including `topic-complete` literals).                                                                                                                                                                                                                                                                                                                                                 | —                                                                         |
| `ItemText` (`src/core/commands`)         | `resolveItemText()`: the one resolved view of an item's conditional text at handler time. Contract in [application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature).                                                                                                                                                                                                                                                                                                                              | `TextSelection`, `ItemDefinition`                                         |
| `MovePlayerEffect` (`src/core/effects`)  | `applyMovePlayer()`: writes the destination position, then builds the room summary, returning the departed position for the area life gate. Called only from `EffectApplier` ([shared-rules.md §5](shared-rules.md#5-effect-and-effectapplier)).                                                                                                                                                                                                                                                                            | `buildRoomSummary`, `AreaProgress`                                        |
| `EventBus`                               | Decouples engine from UI; `publish` takes a whole turn's event batch.                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `GameEvent`                                                               |
| `ScoreTracker`                           | Sole writer of `AreaProgress.earnedScore`, driven by events; total score is derived.                                                                                                                                                                                                                                                                                                                                                                                                                                        | `GameState`, `SpecTopic`                                                  |
| `SpecTopicCatalogue`                     | Look up topic title and spec reference; owns the `(worldId, areaId)` index.                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `SpecTopic`                                                               |
| `Session`                                | New game/restart/win/lose; handles `lives == 0`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `GameState`, `EventBus`                                                   |

### Content definitions

| Module                  | Responsibility                                                                                                                                                                                                                                                                 | Collaborators                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| `ConditionalText`       | The `ConditionalText` / `TextVariant` types and `variantsOf()`, the one total walk of a variant block over unknown input. Field types in [application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions).                                          | `Condition` (type only)                                                 |
| `VariantTextValidation` | `textVariantsOf()` (the one enumerator over covered room, item, scenery and conversation-topic fields) and `variantTextProblems()`: block blankness, duplicate and shadowed variants, pairwise exclusivity for scenery descriptions, and the room-description self-visit rule. | `variantsOf`, `ConditionValidation`, `ConditionEntailment`, `SelfVisit` |
| `SelfVisit`             | `selfVisitProblems()`: the walk through `all`/`any`/`not` that reports a `visited-room` naming its owning room, shared by description and exit-precondition checks.                                                                                                            | —                                                                       |

### Application services

| Module        | Responsibility                                                                                                                                                                                                                                              | Collaborators                                                                                                                  |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `Game`        | Façade: `submit`, `newGame`, `continueGame`, `restart`, `getViewData`. It intercepts meta actions, including slot save and load, before core dispatch. Full signatures in [application-and-ui.md §4](application-and-ui.md#4-game-façade-and-meta-actions). | `Tokenizer`, `Parser`, `NameResolver`, verb handlers, `RuleEngine`, `ScoreTracker`, `EventBus`, `SaveManager`, `ContentBundle` |
| `SaveManager` | Assemble `SaveDto` from `GameState.toDto()` with version and `savedAt`, then validate and restore. It catches parse errors and owns both slot banks and the auto cursor.                                                                                    | `GameState`, `StorageAdapter`, `Clock`, `schema`                                                                               |
| `Clock`       | Injectable `now()` used for `savedAt`.                                                                                                                                                                                                                      | —                                                                                                                              |
| `schema`      | `SCHEMA_VERSION`; the migration rule is owned by [storage-schema.md §1](storage-schema.md#1-scope-and-authority).                                                                                                                                           | `SaveDto`                                                                                                                      |

### Persistence and UI

| Class / module                       | Responsibility                                                                                                                                                                                                                                                                                                       |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `StorageAdapter` / `BrowserStorage`  | Abstract and implement `localStorage` access; the seam used by tests.                                                                                                                                                                                                                                                |
| `downloadFile` / `openSaveFile`      | Injected from `src/main.ts`; `GameWindow` owns the download and import controls.                                                                                                                                                                                                                                     |
| `GameWindow`                         | Create the page shell, mount child views once, own the overall layout, tab visibility masks and `CommandReferencePanel` relocation between `aside` and `main`.                                                                                                                                                       |
| `TitleScreen`                        | Continue / New Game overlay shown at boot; Continue disabled without a valid save.                                                                                                                                                                                                                                   |
| `Terminal`                           | Owns the command input and Enter button, shared `submit()` for Enter key and button, `setText()` click-to-fill without submitting, disabled sync and bounded in-memory command history.                                                                                                                              |
| `OutputLog`                          | Append event text safely (`textContent`, never `innerHTML`), using `formatEvent`.                                                                                                                                                                                                                                    |
| `formatEvent`                        | Pure `GameEvent` → transcript lines, using the bundle for labels.                                                                                                                                                                                                                                                    |
| `ScorePanel`                         | Render the current area and room names, headline and area scores, lives, visited count and the linked GCSE spec topic from `GameViewData`, using `SpecTopicCatalogue` for labels.                                                                                                                                    |
| `ConversationPanel`                  | Render NPC dialogue and suggested topics from conversation events.                                                                                                                                                                                                                                                   |
| `CommandReferencePanel`              | Render the `Commands` region from `GameViewData.commandReference` as buttons only; each button carries its command in `<code>` and only fills the terminal through `Terminal.setText`. Contract in [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout) and [§7.2](application-and-ui.md#72-view-data). |
| `QuizPanel`                          | Render the current question and numbered options as text.                                                                                                                                                                                                                                                            |
| `HintPanel`                          | Render escalating hint text and the hint cooldown message.                                                                                                                                                                                                                                                           |
| `SaveControls`                       | Save/load/download/import buttons and user-facing error messages.                                                                                                                                                                                                                                                    |
| `SlotsPanel`                         | Render manual and auto slot rows from `GameViewData.slots`; its buttons produce the same meta actions as the typed slot aliases.                                                                                                                                                                                     |
| `ReadAloud`                          | The transcript toolbar's play/stop speaker button and `Auto-read` toggle; owns the per-turn play state, the `is-speaking` glow class, the stored preference and the boundary-to-word mapping. Contract in [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout).                                         |
| `BrowserSpeech` (`SpeechPort`)       | Web Speech adapter: private sentence and whitespace chunking, absolute word-boundary offsets, cancellation guard and error recovery.                                                                                                                                                                                 |
| `TurnTextIndex`                      | Concatenates a turn's rendered text nodes into the spoken string and derives the DOM word range for a boundary offset.                                                                                                                                                                                               |
| `BrowserHighlight` (`HighlightPort`) | CSS Custom Highlight adapter registering the spoken word under `compsciquest-spoken`.                                                                                                                                                                                                                                |
| `storedValue`                        | Guarded UI preference read and write shared by `ThemeToggle` and `ReadAloud`; both preference keys sit outside the save envelope.                                                                                                                                                                                    |

## 6. Key flows

### 6.1 Bootstrap (`src/main.ts`)

Boot finds `#app`, constructs the clock, storage adapter, save manager, event bus,
seeded `Random` and `ContentBundle`, validates the bundle, loads any live save,
then mounts `GameWindow` and the title screen. The authoritative sequence is in
[application-and-ui.md §2](application-and-ui.md#2-boot-title-screen-and-session-start).

### 6.2 One command turn

The turn pipeline — phase order, per-turn event buffer, cascade limit and
observer ordering — is canonical in [shared-rules.md §2](shared-rules.md#2-turn-pipeline).
`Game.submit` runs it and publishes the buffered batch;
[application-and-ui.md §4](application-and-ui.md#4-game-façade-and-meta-actions)
owns the façade contract.

### 6.3 Room entry, score and spec-topic mapping

1. A successful `go` command resolves the `Exit`, checks its conditions and
   returns a `move-player` effect.
2. `EffectApplier` moves `GameState.player.position` and emits `room-entered` with
   a `RoomSummary`.
3. `ScoreTracker` marks the room visited in `AreaProgress`, adds room points to
   `AreaProgress.earnedScore` and records topic progress. Only topics whose status
   is `covered` **and** which have evidence are scoreable; unmapped topics award
   no points.
4. `ScorePanel` renders the current area and room names, score and the spec
   topic from `GameViewData`, using `SpecTopicCatalogue` for labels; it never
   computes scores.

`look` does not emit `room-entered`. It re-reads the room through a `message`
effect carrying `roomDescription: true`, so the hazard, scoring and import
consumers of `room-entered` do not fire.

The `EffectApplier` owns effect application and is the sole writer of the state
its effects govern, node membership (`activeNodeId`) included.

Scoring rules are owned by [application-and-ui.md §10](application-and-ui.md#10-scoring-with-many-puzzles-per-topic)
and the persisted shape by [storage-schema.md §3](storage-schema.md#3-persisted-shape-canonical).
Puzzles and quizzes complete topics through the same `topic-completed` event.

### 6.4 Save, load, download and import

`GameState.toDto()` produces the state shape; `SaveManager.buildDto()` adds the
version and `savedAt`, and the JSON is written to the live save key, a slot key
or the injected `downloadFile`. Manual and auto slots use separate keys and the
same envelope as the live save. Area arrival autosave writes one auto slot at
the cursor position and overwrites the least recent entry when the bank is full.
The cursor key survives reload. A slot load validates and restores without
writing any key. Import validates the text and restores a new state without
touching storage on failure. The envelope, keys, validation reasons, quarantine
and flow are canonical in
[storage-schema.md §8](storage-schema.md#8-validation-contract),
[§9](storage-schema.md#9-quarantine),
[§10](storage-schema.md#10-api-contracts) and
[§11](storage-schema.md#11-flow).

### 6.5 Losing a life and winning

Life loss comes from hazards and failed adversarial quizzes; both emit
`lives-changed`, and `Session` turns `lives === 0` into `game-over`. A qualifying
area change emits `lives-changed` too; the gate is owned by
[application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions).
The win and loss conditions are owned by
[application-and-ui.md §11](application-and-ui.md#11-win-check-owner).

## 7. Core contracts

Each contract has one owning document. This table is the pointer set; do not
declare a second copy.

| Contract                                                           | Owner                                                                                                                                                      |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Command`                                                          | [application-and-ui.md §5](application-and-ui.md#5-canonical-command-union-and-verbs)                                                                      |
| `GameEvent`, `EventBus`                                            | [application-and-ui.md §6](application-and-ui.md#6-canonical-event-union-and-rendering)                                                                    |
| `Effect`, `Condition`, `Trigger`, `ScheduledEvent`                 | [shared-rules.md §§3–6](shared-rules.md#3-condition)                                                                                                       |
| `SpecTopic`, `SpecTopicCatalogue`                                  | [application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures)                                                                                 |
| `GameStateDto`, `SaveDto`, sub-DTOs, `LoadResult`, `QuarantineDto` | [storage-schema.md §3](storage-schema.md#3-persisted-shape-canonical), [§8](storage-schema.md#8-validation-contract), [§9](storage-schema.md#9-quarantine) |
| `Direction`, `Position`                                            | `src/types/domain.ts`                                                                                                                                      |

`score` is derived at restore rather than stored, and `status` is persisted;
[storage-schema.md §7](storage-schema.md#7-restore-time-derivation) owns both
rules.

## 8. Code conventions

### 8.1 Design standards

- **Keep it simple.** The smallest design that satisfies the contract. Add no
  abstraction, option or generic helper before a second caller needs it.
- **One owner per responsibility.** A rule, computation or persisted shape has
  one canonical home. Extend it; never add a parallel helper, registry, shim or
  re-export. Similar code shape alone is not a reason to merge unrelated things.
- **Encapsulate behaviour with its data.** State changes go through the object
  or system that owns the state. Classes for stateful objects with a lifecycle;
  interfaces plus `create*` factories for core entities; composition over
  inheritance.
- **Handle failure explicitly.** Recoverable failure returns a result type at the
  boundary. Never swallow an error or hide corruption behind a default. A
  caller-contract violation may throw: `saveSlot` and `loadSlot` throw
  `RangeError` for an out-of-range slot
  ([storage-schema.md §10](storage-schema.md#10-api-contracts)), and a factory
  rejects invalid authored content. Save, load and import fail closed and leave
  existing state untouched;
  [storage-schema.md §8](storage-schema.md#8-validation-contract) owns the
  contract.
- **Comment the why, not the what.** JSDoc states the contract. Update comments
  with the behaviour; delete commented-out code and ownerless TODOs.
- **Name for the domain.** Use the owning document's vocabulary. No `Utils`,
  `Helpers` or catch-all `Manager` classes.
- **Add no dependency without user approval.** A new runtime or development
  dependency is the user's decision.
- **Split before the cap.** `max-lines` is hard. Split by responsibility, not
  line count; no pass-through modules or new god module.

### 8.2 TypeScript and file shape

Compiler flags live in [`tsconfig.json`](../../tsconfig.json); the non-obvious
consequences for code shape are:

- **One primary export per file**, named after the file. Small related types may
  share a `types` module.
- **`erasableSyntaxOnly`**: no enums, parameter properties or namespaces. Use
  string-literal unions and ordinary modules.
- **`verbatimModuleSyntax`**: use `import type` / `export type` for type-only
  imports and exports.
- **`exactOptionalPropertyTypes`**: omit optional properties rather than assigning
  `undefined`.
- **`noUncheckedIndexedAccess`**: guard lookups into maps and arrays, and use
  bracket notation for index signatures.
- **Mark overrides** with `override` and give exported APIs explicit return types.
- No DOM APIs, `localStorage`, `fetch`, `Blob` or `URL` inside `src/core`.
- All user-visible text is rendered as text nodes; never build HTML from game data
  or imported saves.
- **Linting:** `eslint.config.js` covers TypeScript; keep methods short and avoid
  duplicated blocks for the `sonarjs` rules.

## 9. Testability

The core stays DOM-free and deterministic: inject `EventBus`, `StorageAdapter`,
`Clock` and `Random`, use in-memory fakes and a fake clock rather than real
`localStorage` or the system clock, and keep content fixtures small and
deterministic. Run `npm test`, `npm run test:e2e`, `npm run typecheck` and
`npm run lint`; `package.json` lists every script. The evidence rule, test-value
filter and copy-pinning guidance are owned by [testing.md](testing.md).

Persistence invariants are listed in
[storage-schema.md §12](storage-schema.md#12-invariants-the-implementation-must-keep);
the app's behavioural guarantees are in
[application-and-ui.md §12](application-and-ui.md#12-behavioural-guarantees).

## 10. Out of scope

Content of any kind; light/dark and time-of-day mechanics; undo; localisation;
recorded, streamed or background audio; mobile-specific layouts; leaderboards
and multiplayer. The browser read-aloud accessibility affordance is in scope
([application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)).
