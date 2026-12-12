# CompSciQuest architecture

This document describes the game's **logic and mechanics** structure. Game content
(rooms, items, puzzles and the GCSE topics) is deliberately out of scope; where
content is involved, this document defines the contracts the engine consumes, not
the content itself.

## 1. Scope and goals

- Keep the core engine **DOM-free and deterministic** so it is unit-tested
  without a browser.
- Give every system a typed seam and keep each contract in its owning document.

## 2. Design principles

| Principle              | What it means in practice                                                                                                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Static-first           | No backend calls. `localStorage` is the live store; JSON files are the portable store.                                                                                                                                    |
| Data and behaviour     | Core entities are interfaces plus `create*` factories; UI views are classes.                                                                                                                                              |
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

**Dependency rule:** imports point downward.

- **Core:** `src/core` imports nothing from `application`, `ui`, `storage` or
  the DOM.
- **Application:** `application` depends on `core`; the one outward import
  allowed is a **type-only** import of the `StorageAdapter` interface (a port)
  from `src/storage` — no implementation is imported. The real `localStorage`
  implementation lives in `src/storage` and is injected at bootstrap.
- **UI:** the UI depends on `application`/`core`. The only upward channel from
  the engine is the `EventBus` (event objects, not UI callbacks).
- **Content:** conditional text crosses the core/content boundary in both
  directions: `src/core/rules/TextSelection.ts` imports the `variantsOf()`
  value downward from `src/content`; the definition module
  `src/content/ConditionalText.ts` imports the `Condition` type only from
  `src/core/rules`; and the content validators import core rule values —
  `src/content/VariantTextValidation.ts` imports `conditionProblems()` and
  `doesEntail()`, and `src/content/validateContent.ts` imports
  `conditionTargetsOf()`.
- **Content bundle:** many core modules import the `ContentBundle` type from
  `src/content` (downward, per the §3 diagram); the one core value import
  besides `variantsOf()` is `GameState.createInitial`'s default
  `loadContent()`.
- **Toolchain:** the content toolchain in `tools/content` imports the `src`
  owners (`ConditionValidation`, `ConditionEntailment`,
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

| Module                                   | Responsibility                                                        | Owner                                                                                       |
| ---------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `GameState`                              | Runtime state; score derived at restore.                              | [storage-schema.md §3](storage-schema.md#3-persisted-shape-canonical)                       |
| `GameState.player`                       | Position, inventory and lives.                                        | [storage-schema.md §3.2](storage-schema.md#32-entity-and-system-state)                      |
| `World`                                  | `canTraverse(exit, state)`; single traversal predicate, no `getRoom`. | [application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures)                  |
| `Exit`                                   | Directed connection gated by conditions.                              | [shared-rules.md §3](shared-rules.md#3-condition)                                           |
| `Tokenizer` / `Parser`                   | Text to `ParsedCommand`: verb plus raw noun phrases.                  | [application-and-ui.md §5](application-and-ui.md#5-canonical-command-union-and-verbs)       |
| `NameResolver`                           | Noun phrase to object ID or `undefined`.                              | [application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature)     |
| `NameScoping` (`src/core/commands`)      | Scoped matching: room, then area, then world.                         | [application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature)     |
| `RuleEngine`                             | Delegates `go` to `World`; handlers check their own.                  | [application-and-ui.md §5.1](application-and-ui.md#51-door-and-container-verbs)             |
| `TextSelection` (`src/core/rules`)       | First matching variant, `default` fallback.                           | [application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions) |
| `ConditionContext` (`src/core/rules`)    | Shared turn-free context for summaries and menus.                     | —                                                                                           |
| `ConditionValidation` (`src/core/rules`) | One `Condition` shape and reference checker.                          | [shared-rules.md §3](shared-rules.md#3-condition)                                           |
| `ConditionEntailment` (`src/core/rules`) | Condition entailment and exclusivity reasoner.                        | —                                                                                           |
| `ItemText` (`src/core/commands`)         | Resolved conditional text at handler time.                            | [application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature)     |
| `MovePlayerEffect` (`src/core/effects`)  | Applies `move-player`; builds destination room summary.               | [shared-rules.md §5](shared-rules.md#5-effect-and-effectapplier)                            |
| `EventBus`                               | Whole-turn event batch publish/subscribe.                             | [application-and-ui.md §6](application-and-ui.md#6-canonical-event-union-and-rendering)     |
| `ScoreTracker`                           | Sole `earnedScore` writer, driven by events.                          | [application-and-ui.md §10](application-and-ui.md#10-scoring-with-many-puzzles-per-topic)   |
| `SpecTopicCatalogue`                     | Implemented in `src/content`; lookups by ID, room, area; no `all`.    | [application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures)                  |
| `Session`                                | `lives <= 0` loss; win and quiz gating.                               | [application-and-ui.md §11](application-and-ui.md#11-win-check-owner)                       |

### Content definitions

| Module                           | Responsibility                                             | Owner                                                                                       |
| -------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `ItemDefinition` (`src/content`) | Declarative items; `initialRoom` seeds ownership in state. | [application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions) |
| `ConditionalText`                | Conditional-text types and `variantsOf()` walk.            | [application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions) |
| `VariantTextValidation`          | Variant blankness, duplication and shadowing checks.       | [application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions) |
| `SelfVisit`                      | Reports own-room `visited-room` variants.                  | —                                                                                           |

### Application services

| Module              | Responsibility                                               | Owner                                                                                 |
| ------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| `Game`              | Façade; intercepts meta actions before core dispatch.        | [application-and-ui.md §4](application-and-ui.md#4-game-façade-and-meta-actions)      |
| `commandResolution` | `ParsedCommand` plus IDs into `Command`; `unknown` fallback. | [application-and-ui.md §5](application-and-ui.md#5-canonical-command-union-and-verbs) |
| `SaveManager`       | Builds, validates and restores save envelopes and slots.     | [storage-schema.md §10](storage-schema.md#10-api-contracts)                           |
| `Clock`             | Injected timestamps: saves, quarantine, download filenames.  | [storage-schema.md §2](storage-schema.md#2-envelope-keys-and-file-format)             |
| `schema`            | `SCHEMA_VERSION`; migration rule owned elsewhere.            | [storage-schema.md §1](storage-schema.md#1-scope-and-authority)                       |

### Persistence and UI

| Module                               | Responsibility                                                      | Owner                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `StorageAdapter` / `BrowserStorage`  | `localStorage` port and browser implementation.                     | [storage-schema.md §10](storage-schema.md#10-api-contracts)                             |
| `downloadFile` / `openSaveFile`      | Injected file download and import ports.                            | [application-and-ui.md §4](application-and-ui.md#4-game-façade-and-meta-actions)        |
| `GameWindow`                         | Page shell and layout; mounts views once.                           | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `TitleScreen`                        | Boot Continue/New Game overlay.                                     | [application-and-ui.md §2](application-and-ui.md#2-boot-title-screen-and-session-start) |
| `Terminal`                           | Command input, history and click-to-fill.                           | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `OutputLog`                          | Appends plain/Markdown lines built by `GameWindow`.                 | [application-and-ui.md §6.1](application-and-ui.md#61-event-to-view-mapping)            |
| `formatEvent`                        | `GameEvent` to transcript lines.                                    | [application-and-ui.md §6.1](application-and-ui.md#61-event-to-view-mapping)            |
| `ScorePanel`                         | Renders score, lives, ducks, current-area topics; computes nothing. | [application-and-ui.md §7.2](application-and-ui.md#72-view-data)                        |
| `ConversationPanel`                  | Renders NPC dialogue and suggested topics.                          | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `CommandReferencePanel`              | Renders command buttons; fills terminal without submitting.         | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `QuizPanel`                          | Renders question and numbered options as text.                      | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `HintPanel`                          | Renders hint text and cooldown message.                             | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `HelpPanel`                          | Read-only help tab from `helpText()`.                               | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `TabBar`                             | Tab strip, panel visibility and roving focus.                       | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `ThemeToggle`                        | Light/dark preference toggle outside saves.                         | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `SaveControls`                       | Save/load/download/import controls and error messages.              | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `SlotsPanel`                         | Manual and auto slot rows and buttons.                              | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `ReadAloud`                          | Speaker button, auto-read toggle, spoken-state glow.                | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `BrowserSpeech` (`SpeechPort`)       | Web Speech adapter for read-aloud.                                  | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `TurnTextIndex`                      | Spoken text and word-range derivation.                              | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `BrowserHighlight` (`HighlightPort`) | CSS Highlight adapter registering spoken word.                      | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |
| `storedValue`                        | Guarded preference storage shared by UI toggles.                    | [application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)                       |

## 6. Key flows

### 6.1 Bootstrap (`src/main.ts`)

The authoritative boot sequence is in [application-and-ui.md §2](application-and-ui.md#2-boot-title-screen-and-session-start).

### 6.2 One command turn

The turn pipeline — phase order, per-turn event buffer, cascade limit and
observer ordering — is canonical in [shared-rules.md §2](shared-rules.md#2-turn-pipeline).
`Game.submit` runs it and publishes the buffered batch;
[application-and-ui.md §4](application-and-ui.md#4-game-façade-and-meta-actions)
owns the façade contract.

### 6.3 Room entry, score and spec-topic mapping

1. A successful `go` resolves the `Exit`, checks its conditions and returns a
   `move-player` effect.
2. `EffectApplier` moves `GameState.player.position` and emits `room-entered`
   with a `RoomSummary`.
3. `ScoreTracker` marks the room visited on first entry, and adds the room's
   declared points only when a room-mapped topic is `covered` with evidence.
   Puzzle and quiz points take the same gate, and quiz points award on the
   pass transition. `EffectApplier` records `completedTopics` when applying
   `complete-topic`.
4. `ScorePanel` renders the current area and room names, score and spec topic
   from `GameViewData`; it computes nothing.

`look` does not emit `room-entered`. It re-reads the room through a `message`
effect carrying `roomDescription: true`, so the scoring and import consumers
of `room-entered` do not fire (start-room entry hazards have their own
initial-room match — [hazards.md §3](hazards.md#3-execution)).

Scoring rules are owned by [application-and-ui.md §10](application-and-ui.md#10-scoring-with-many-puzzles-per-topic)
and the persisted shape by [storage-schema.md §3](storage-schema.md#3-persisted-shape-canonical).

### 6.4 Save, load, download and import

`GameState.toDto()` → `SaveManager.buildDto()` envelope; auto-slot cursor in
`SaveManager`. The envelope, keys, validation, quarantine and flow are
canonical in [storage-schema.md §8](storage-schema.md#8-validation-contract),
[§9](storage-schema.md#9-quarantine), [§10](storage-schema.md#10-api-contracts)
and [§11](storage-schema.md#11-flow).

### 6.5 Losing a life and winning

Life loss comes from hazards and failed adversarial quizzes; both emit
`lives-changed`, and `Session` turns `lives <= 0` into `game-over`. A qualifying
area change emits `lives-changed` too; the gate is owned by
[application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions).
The win and loss conditions are owned by
[application-and-ui.md §11](application-and-ui.md#11-win-check-owner).

## 7. Core contracts

Each contract has one owning document. This table is the pointer set; do not
declare a second copy.

| Contract                                                           | Owner                                                                                                                                                                                                |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Command`                                                          | [application-and-ui.md §5](application-and-ui.md#5-canonical-command-union-and-verbs)                                                                                                                |
| `GameEvent`, `EventBus`                                            | [application-and-ui.md §6](application-and-ui.md#6-canonical-event-union-and-rendering)                                                                                                              |
| `Effect`, `Condition`, `Trigger`, `ScheduledEvent`                 | `src/core/effects/Effect.ts`, `src/core/rules/Condition.ts`, `src/core/rules/Trigger.ts`, `src/core/scheduling/ScheduledEvent.ts`; semantics in [shared-rules.md §§3–6](shared-rules.md#3-condition) |
| `SpecTopic`, `SpecTopicCatalogue`                                  | [application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures)                                                                                                                           |
| `GameStateDto`, `SaveDto`, sub-DTOs, `LoadResult`, `QuarantineDto` | [storage-schema.md §3](storage-schema.md#3-persisted-shape-canonical), [§8](storage-schema.md#8-validation-contract), [§9](storage-schema.md#9-quarantine)                                           |
| `Direction`, `Position`                                            | `src/types/domain.ts`                                                                                                                                                                                |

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
- **Name for the domain.** Use the owning document's vocabulary. No bare
  catch-all names (`Utils`, `Helpers`, `Manager`); compound domain names such
  as `SaveManager` are fine.
- **Add no dependency without user approval.** A new runtime or development
  dependency is the user's decision.
- **Split before the cap.** `max-lines` is hard. Split by responsibility, not
  line count; no pass-through modules or new god module.

### 8.2 TypeScript and file shape

Compiler flags live in [`tsconfig.json`](../../tsconfig.json); the non-obvious
consequences for code shape are:

- **Name the file after its subject**; group related exports (e.g. verb
  handlers) in the owning domain file. Small related types may share a
  `types` module.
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
- Never use `innerHTML`; text reaches the DOM via `textContent` or the
  allowlisted Markdown renderer. Never build HTML from game data or imported
  saves.
- **Linting:** `eslint.config.js` covers TypeScript; keep methods short and avoid
  duplicated blocks for the `sonarjs` rules.

## 9. Testability

Core stays DOM-free and deterministic (see §2). Run the checks in `package.json`; evidence rules are owned by [testing.md](testing.md).

## 10. Out of scope

Content of any kind; light/dark and time-of-day gameplay mechanics; undo;
localisation; recorded, streamed or background audio; mobile-specific gameplay
layouts; leaderboards
and multiplayer. The browser read-aloud accessibility affordance is in scope
([application-and-ui.md §7.1](application-and-ui.md#71-dom-layout)).
