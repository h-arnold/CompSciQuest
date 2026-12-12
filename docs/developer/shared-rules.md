# Shared rule spine

Index: [docs/developer/README.md](README.md).

## 1. Purpose

NPCs, hazards, quiz combat, puzzles and hints all reduce to the same primitive:
_when a condition holds, apply a set of effects, possibly on a schedule_. Building
five separate engines would duplicate the same machinery five times, so this
document defines one small **rule spine** in `src/core/` and the thin domain
systems documented separately sit on top of it.

| Concept     | Question it answers       | Where it lives                     |
| ----------- | ------------------------- | ---------------------------------- |
| `Condition` | "Is this true right now?" | `src/core/rules/Condition.ts`      |
| `Trigger`   | "When should I check?"    | `src/core/rules/Trigger.ts`        |
| `Effect`    | "What should change?"     | `src/core/effects/Effect.ts`       |
| `Scheduler` | "When on the turn clock?" | `src/core/scheduling/Scheduler.ts` |

`EffectApplier` is the only code that applies effects to `GameState` (its
delegated `move-player` helper is called only from it, §5). Scoring is
owned by [application-and-ui.md §10](application-and-ui.md#10-scoring-with-many-puzzles-per-topic):
`ScoreTracker` is the sole writer of `AreaProgress.earnedScore`; `EffectApplier`
records `completedTopics` when applying `complete-topic`.

## 2. Turn pipeline

Events are **buffered for the whole turn** and published once, after all state is
final. This is the TADS "transcript" idea: it makes output deterministic, prevents
the UI rendering a half-updated state, and makes observer order explicit.

```
1. Resolve     Tokenizer → Parser → NameResolver → commandResolution → Command
2. Validate    RuleEngine gates `go` exits; handlers check their own preconditions in phase 3
3. Execute     verb handler applies Effects; events go into a per-turn buffer
4. React       Scheduler → Hazards → NPC reactions → Puzzles → Auto-hints
5. Observe     ScoreTracker.observe(events) → Session.observe(events)
6. Publish     EventBus.publish(events) → UI renders one coherent batch
```

Notes:

- `Game` (application layer) owns the buffer and the ordering. `EventBus` stays a
  simple publish/subscribe channel, but its `publish` method takes the **whole
  batch**.
- `ScoreTracker` runs **before** `Session` so `game-over` and `game-won` carry the
  final score. Neither subscribes to the bus; both are explicit phase-5 calls.
- Phase 4 is ordered: scheduled events, then hazards, then NPC reactions, then
  puzzle completion, then automatic hints.
- **NPC reactions** are handled by `DialogueSystem` in phase 4. It selects the
  conversation topic through `TopicResolver`, applies the effects and ends the
  conversation when the player leaves the room, says `bye`, addresses another
  actor, or the session ends. Phase 1 resolves verbs and
  nouns into a `Command` through `commandResolution` and does no topic
  matching. [npcs.md §4](npcs.md#4-conversation-flow)
  owns the conversation-flow rule.
- **Auto-hints** in phase 4 only deliver hints whose counter thresholds have been
  reached. Answering a quiz question happens in phase 3 via the `answer` command;
  `QuizSystem` has no reactive step beyond auto-hints.
- A reaction effect can enable another rule. Each rule ID may fire **at most once
  per turn**; a repeat is skipped **silently**. One extra reaction pass is
  allowed; a third is not.

## 3. Condition

A `Condition` is data, evaluated by `ConditionEvaluator` against `GameState` and
the current turn context. The union is pinned in
[`src/core/rules/Condition.ts`](../../src/core/rules/Condition.ts). Exit gates
use `Condition` directly (`Exit.preconditions`).

`in-room` and `in-area` are the only position-sensitive kinds. They compare the
player's **current** `Position` (`worldId`/`areaId`/`roomId`) with the named IDs:
`in-room` is true only in that room; `in-area` is true only when BOTH `worldId`
and `areaId` match, because area IDs are unique only together with `worldId`
([application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions))
and `AreaProgress` is keyed by the pair. `visited-room` and `topic-complete` are
true once the room or topic has ever been seen; they scan **every** `AreaProgress`
row.

Missing IDs evaluate to `false` for all four kinds.

A **location scope** is an `in-room`/`in-area` condition, or an `all` containing
at least one such condition. A `not` or `any` shape is not a single location
scope: a check that needs to extract one reports a gap rather than guessing.
Conversation topics use these kinds through their existing `isActive`
([npcs.md §2](npcs.md#2-model)).

`counter-at-least` is deliberately generic. The three counter prefixes and their
increments are owned by
[storage-schema.md §4](storage-schema.md#4-counters-and-stuckness).

`quiz-passed` reads the flag `quiz-passed:<quizId>`, which the quiz's `onPass`
effects must set with `set-flag`. There is no other writer.

`item-open` reads `open:<itemId>` and `item-unlocked` reads `unlocked:<itemId>`
from `state.flags`
([storage-schema.md §3.3](storage-schema.md#33-invariants)). Both are literal
conditions: the entailment key is `<kind>:<itemId>`, so one entails only the
same kind and item ID.

Rules: conditions are pure; missing flags/IDs evaluate to `false`, never throw
(`noUncheckedIndexedAccess`); the same evaluator powers pre-turn validation and
post-turn reaction checks.

**Variant condition references.** A conditional-text variant `when`
([application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions))
is validated by one owner, `conditionProblems()` in
`src/core/rules/ConditionValidation.ts`, against caller-supplied
`ConditionTargets`: the `content-ids` gate at authoring time and
`validateContent()` at boot run the same checker, so both report the same
defects. The checker is strict about keys (only `kind` and the kind's own
fields are admitted), recurses through `all`, `any` and `not`, requires a
non-empty `of` array for `all`/`any` and a single condition object for `not`,
and rejects an empty `counter-at-least` key. Per kind it checks:

| Kind                         | Checked                                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `flag-set`                   | `flag` a non-empty string; a producer is `flag-graph`'s concern ([content-toolchain.md §4](content-toolchain.md#4-validation))                                |
| `has-item`                   | `itemId` is a declared item                                                                                                                                   |
| `item-open`, `item-unlocked` | `itemId` is a declared item                                                                                                                                   |
| `visited-room`, `in-room`    | `roomId` is a declared room                                                                                                                                   |
| `in-area`                    | `worldId` is a declared world and `areaId` an area in that world                                                                                              |
| `topic-complete`             | `topicId` is a declared spec topic (catalogue membership, so an unreferenced declared topic resolves)                                                         |
| `npc-knows`                  | `actorId` is a declared actor; `topicId` a non-empty string only — `knownTopics` is an open namespace ([npcs.md §4](npcs.md#4-conversation-flow))             |
| `actor-state`                | `actorId` is a declared actor and `stateId` a declared actor state; the flat catalogue declares no actor ownership                                            |
| `in-node`                    | `actorId` is a declared actor and `nodeId` a declared conversation node                                                                                       |
| `puzzle-solved`              | `puzzleId` is a declared puzzle                                                                                                                               |
| `quiz-passed`                | `quizId` is a declared quiz                                                                                                                                   |
| `counter-at-least`           | `key` a non-empty string and `value` a finite number; the counter namespace is unchecked ([storage-schema.md §4](storage-schema.md#4-counters-and-stuckness)) |

## 4. Trigger

The union is pinned in [`src/core/rules/Trigger.ts`](../../src/core/rules/Trigger.ts).
`Trigger` is carried by hazards only; puzzles and topics gate on conditions in
phase 4. `on-room-enter` also matches the area start room on turn 1 only, with
no buffered `room-entered` event ([hazards.md §3](hazards.md#3-execution)).

Triggers are checked in phase 4 against the turn's buffered events, final state
and the command being handled. The command carrier is `TurnContext.command`,
pinned in [application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures):
`on-verb` matches `command.kind === trigger.verb`, and `on-item-used` matches a
`use` command whose `itemId` equals `trigger.itemId`. `Command` is the single
canonical union in
[application-and-ui.md §5](application-and-ui.md#5-canonical-command-union-and-verbs).
A definition may have one trigger; multiple conditions combine with `all`.

## 5. Effect and EffectApplier

The union is pinned in [`src/core/effects/Effect.ts`](../../src/core/effects/Effect.ts).
Quiz progress is carried by effects so phase 3 stays effects-only.

Conventions:

- `EffectApplier` is the only mutator of these fields; each effect mutates
  only its declared fields. Handlers and domain systems **return** effects; they
  do not write state directly.
  Delegation stays behind this entry point: the `move-player` application in
  `src/core/effects/MovePlayerEffect.ts` (`applyMovePlayer()`, which writes the
  destination position and builds the room summary) is called only from
  `EffectApplier`'s entity-effect path, and `areaChangeEvents()` stays in
  `EffectApplier`, which appends its events, so the two modules do not import
  each other.
  On a `roomDescription` message, `lines` are propagated unchanged to the
  emitted `message` event.
- `transfer-item` uses the reserved owner ID `'player'`; other owners are actor
  IDs or room IDs. It updates both inventories atomically — no separate
  remove/grant pair is needed for `give`. `show` has no built-in transfer, and
  an authored `transfer-item` effect still applies for either verb, so a `give`
  or `show` topic must not carry one for an item still required by an unsolved
  puzzle. Every item has exactly one owner
  ([storage-schema.md §3.3](storage-schema.md#33-invariants)).
- `enter-node` requires a `nodeId`; `exit-node` has none. Optional properties are
  omitted, never assigned `undefined` (`exactOptionalPropertyTypes`).
- Every effect produces at least one buffered event, except a redundant
  `start-quiz` during a live attempt, which is a no-op; the complete effect →
  event mapping is canonical in [application-and-ui.md §9](application-and-ui.md#9-effect-to-event-mapping).
  `formatEvent` suppresses internal-state events from the player-facing
  transcript, with a real score gain as the sole exception; panels carry
  current state via view data ([application-and-ui.md §6.1](application-and-ui.md#61-event-to-view-mapping)).
- `set-flag` emits exactly one `flag-changed` on every application, including a
  re-set to the value already held. Quiz retry scoring compares the flag with
  the value observed before the batch rather than treating the event as a score
  trigger
  ([application-and-ui.md §10](application-and-ui.md#10-scoring-with-many-puzzles-per-topic)).
- `Session` owns game-over. There is no score-carrying effect variant.
- `change-lives` also drives the gated area-entry reset; its gate and content
  mapping are owned by
  [application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions).

## 6. Scheduler (TADS fuse / daemon)

The shape is pinned in
[`src/core/scheduling/ScheduledEvent.ts`](../../src/core/scheduling/ScheduledEvent.ts).

- A **fuse** counts down by one each turn and fires at `0`, then is removed.
- A **daemon** fires whenever `remainingTurns` reaches `0` and is reset to
  `repeatEveryTurns`. An omitted `repeatEveryTurns` means the authored first
  countdown: registration materialises it as the repeat interval, so a daemon
  authored with `remainingTurns: 3` repeats every three turns. A daemon saved
  without the field (from an older save) resets to 1 at its first firing; saves
  are not migrated.
- Authoring rejects `remainingTurns: 0`; `1` fires on the next turn's phase 4.
- `Scheduler` runs first in phase 4 (signature pinned in
  [application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures)).
  All scheduled state is serialised in `GameStateDto.schedule`, so a reload
  resumes timers accurately.
- Fire order is array order in the save.

## 7. Random port

Quiz question order and varied NPC replies need randomness, but the core must
stay deterministic for saves and tests.

- `Random` is an injected port ([`src/core/Random.ts`](../../src/core/Random.ts)).
- The static site supplies a small seeded LCG from `src/main.ts`; `src/core` sees
  only the `Random` port. The seed lives in `GameStateDto.rngSeed` as an unsigned
  32-bit integer and **advances on each draw and is saved**
  ([storage-schema.md §3.3](storage-schema.md#33-invariants)).
- A seeded implementation exposes its current state as `seed` and accepts
  `setSeed(seed)`. The game writes that value into the live state after each
  turn and before a save or download, and calls `setSeed` with the restored
  `GameStateDto.rngSeed` whenever a state is created, loaded or imported, so a
  reload resumes the sequence instead of restarting it. Test fakes may omit
  both members; they are deterministic by construction.
- No `Math.random()` anywhere in `src/core`.

## 8. Persisted-shape constraints for rule-spine state

Rule-spine state is part of `GameStateDto`;
[storage-schema.md §3](storage-schema.md#3-persisted-shape-canonical) owns the
shapes. Spine-specific: scheduled events and counters are plain data (see §6 and
§3).

## 9. Content registration

Each system has a catalogue exposing `getById(id)`, `all` and any targeted
lookups, bundled into one injected `ContentBundle`, except `specTopics`, which
exposes `getById`/`getByRoomId`/`getByAreaId` and no `all`; concrete interfaces
and the boot-time `validateContent` gate are canonical in
[application-and-ui.md §3](application-and-ui.md#3-content-bundle-and-registration).

Content validation enforces object and NPC alias identity within each name
scope so `NameResolver` never has to guess
([application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature)).

## 10. Determinism and ordering rules

1. Definitions are evaluated in declaration order (arrays), never by object-key iteration.

Phase ordering, cascades and publish-once are owned by §2; randomness by §7; UI text rendering by [application-and-ui.md §7](application-and-ui.md#7-ui-structure-and-view-model).
