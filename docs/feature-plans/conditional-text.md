# Conditional text variants

A covered text field may declare state-dependent variants selected by the
shared `Condition` union. The first matching variant wins and the base text is
the fallback. A plain string stays valid, so existing cards are unchanged.

The mechanism covers every player-facing text field named here, not only
descriptions. It exists because static prose becomes a lie once the player
changes the state it describes: a range that reads "gone cold" after a burner
is lit, a towel "folded into a neat square" while it is tied round a bell.

## Authoring shape

```yaml
rooms:
  - id: room-servants-hall
    description:
      default: >-
        You come down into the servants' hall, a low room of scrubbed tables
        and a range gone cold.
      variants:
        - when: { kind: flag-set, flag: or-burner-lit }
          text: >-
            You come down into the servants' hall. The range ticks under a low
            blue flame, and the kettle above it has begun to mutter.

items:
  - id: item-hand-bell
    useText:
      success:
        default: You ring the bell. The red cloth takes the edge off the note.
        variants:
          - when: { kind: flag-set, flag: pop-quiz-muffled }
            text: You ring the bell. The tea towel swallows the note whole.
      blocked: The clapper is still wrapped.
    refusalText:
      default: The bell stays on the table.
      variants:
        - when: { kind: has-item, itemId: item-tea-towel }
          text: The towel is tied round it now, so the bell stays put.
```

The covered fields are:

| Artefact           | Field                                                   |
| ------------------ | ------------------------------------------------------- |
| Room               | `description`                                           |
| Scenery            | `description`                                           |
| Item               | `description`                                           |
| Item               | `refusalText`                                           |
| Item               | `unlockText`                                            |
| Item               | `useText.success` and `useText.blocked`                 |
| Item               | `interactionText.success` and `interactionText.blocked` |
| Conversation topic | `responses[]`                                           |

A later prose field joins by adding its path to this table and to the
enumerator, with no new selection mechanism. A row field such as
`targetedPuts[].text` would enumerate its rows first.

Rules:

- `variants` is an ordered array. Order is meaningful: the first entry whose
  `when` holds wins, so a specific condition goes before a broad one.
- `default` is required in the block form and is the fallback when no variant
  matches.
- A variant is runtime data, not authoring metadata, so it sits at the field and
  never under `authoring:`.
- A variant object admits only `when` and `text`. Any other key, such as
  `effects`, is a shape finding rather than silently ignored data.
- Variants are reads. They never apply effects. State-dependent effects stay
  with the authored effect producers: `targetedUses`, `targetedPuts`,
  interaction rows and puzzles.
- A variant is written only where the base prose would otherwise assert
  something false. Flavour that can stay true in every state stays one string.

## Relationship to exit `stateText`

`ExitDefinition.stateText` is a note for the generated exit line, keyed by the
derived `LocationState` (`open` or `shut`). Conditional text is keyed by an
authored `Condition` and covers prose fields. They stay separate because one is
a display index over traversal state and the other is authored prose.
`application-and-ui.md` §3.2 records that separation.

## Runtime contract

```ts
// src/content/ConditionalText.ts
export interface TextVariant {
  readonly when: Condition;
  readonly text: string;
}

export type ConditionalText =
  | string
  | {
      readonly default: string;
      readonly variants: readonly TextVariant[];
    };
```

`RoomDefinition.description`, `SceneryDefinition.description` and the item
fields above become `ConditionalText`, as does each `ConversationTopic.responses`
entry ([npcs.md §2](../developer/npcs.md#2-model) owns the topic shape).

Item text has one resolved view:

```ts
// src/core/commands/ItemText.ts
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

export function resolveItemText(
  item: ItemDefinition,
  context: TurnContext,
): ResolvedItemText;
```

A field absent on the definition stays absent in the view, with one exception:
`description` is always present, as `''` when the definition omits it, because
the adapter has always defaulted it. Every present field is resolved through
`selectText()`, and no other field is materialised as an empty string or
`undefined`. The existing fallback chains therefore keep their precedence:
`interactionText ?? useText`, `useText.blocked ?? refusalText` and
`interactionText.success ?? useText.success ?? description`.

## Selection

```ts
// src/core/rules/TextSelection.ts
export function selectText(
  value: ConditionalText,
  context: TurnContext,
): string;
```

1. A string returns itself.
2. Otherwise the variant entries from `variantsOf(value)` are tried in order,
   and the first variant whose `when` evaluates true returns its `text`.
3. Otherwise `default` is returned.

`variantsOf()` is the one walk of the array, shared with validation, so a
malformed entry is skipped rather than dereferenced and selection falls back
instead of throwing.

`selectText()` delegates condition truth to the canonical evaluator:
`createConditionEvaluator().evaluate(variant.when, context.state, context)`.
It owns only first-match order and fallback, and never grows a second switch
over `kind`.

Selection is pure: it reads live state, writes nothing and caches nothing. It
runs at read time, so a save restored with the same flags shows the same text
and no new field is persisted.

Item call sites pass the live `TurnContext`. The room summary has no turn
context, so it passes a neutral one. `src/core/rules/ConditionContext.ts`, moved
there from `TopicMenu`, owns that factory:

```ts
export function neutralContext(
  bundle: ContentBundle,
  state: GameState,
): TurnContext;
```

It sets `turn: state.turn`, `state`, `bundle`, an inert `{ kind: 'look' }`
command and a random port that fails loudly rather than inventing a value.
`world` is omitted.

## Read sites

| Surface                                                                  | Owner                                     | Rule                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------ | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Room description                                                         | `buildRoomSummary()`                      | Resolve with the neutral context.                                                                                                                                                                                                                                                                   |
| Generated exit states                                                    | `buildLocationOptions()`                  | Classified by `World.canTraverse()` in the same pre-observer summary; `stateText` stays the separate per-state mechanism.                                                                                                                                                                           |
| Room position during a move                                              | `MovePlayerEffect`                        | Owns the ordering change; `EffectApplier.applyEntityEffect()` delegates.                                                                                                                                                                                                                            |
| Item text                                                                | `resolveItemText()`                       | One resolved view of every covered item text field, read by the call sites below.                                                                                                                                                                                                                   |
| Examine, and the open/close fallback for a non-openable fixture          | `describeTarget()` in `verbs/shared.ts`   | Read the resolved view.                                                                                                                                                                                                                                                                             |
| Use and interaction text, description fallbacks, take-group blocked text | `InteractionRules.ts`                     | Read the resolved view.                                                                                                                                                                                                                                                                             |
| Put replies                                                              | `putReplyText()` in `InteractionRules.ts` | The row's literal `interaction.text` keeps precedence; only the spoken card line (`interactionText.success ?? useText.success ?? description`) reads the resolved view, from the target for `speaksTargetText` or the put item for `speaksItemText`. `targetedPuts[].text` is not part of the view. |
| Take refusal                                                             | `itemHandlers.ts`                         | Read the resolved view.                                                                                                                                                                                                                                                                             |
| Conversation topic reply                                                 | `responseFor()` in `TopicResponse.ts`     | The topic's `strategy` picks a `responses[]` entry by index, then `selectText()` resolves it against the live `TurnContext`. [npcs.md §2](../developer/npcs.md#2-model) owns the reply rule.                                                                                                        |
| Unlock success                                                           | `fixtureHandlers.ts`                      | Read the resolved view.                                                                                                                                                                                                                                                                             |

Boot room text comes from `viewBuilders.initialBatch()`. The `look` handler and
the `move-player` application are the other two summary builders, both in the
table.

`buildRoomSummary()` returns an empty description when the room cannot be
found. The remaining degraded branch has a bundle and no world, so the neutral
context can still evaluate conditions and the description is resolved normally;
only the exit options are empty.

A `move-player` application runs in this order:

1. Capture `previous = { ...player.position }`.
2. Derive the destination area pair.
3. Write the destination position, replacing the position object.
4. Build the room summary.
5. Emit `room-entered` and the area-change events, passing the captured
   `previous` and the pair to `areaChangeEvents()`.

The area life gate keeps reading the departed position, so a completed area
still resets lives on the way out. The summary and its exit states now read the
room being entered. A regression pins a cross-area move that still emits
`lives-changed`.

`EffectApplier.ts` sits at the line cap, so the `move-player` application moves
into `src/core/effects/MovePlayerEffect.ts` in a behaviour-preserving step
before the ordering change. The first step preserves today's behaviour:
`applyMovePlayer()` returns `{ roomEvent, previous, pair }`, builds the
canonical `room-entered` event without extending it, and still builds the
summary before the write. The next step swaps the write and the summary and
pins the regression. `areaChangeEvents()` stays in `EffectApplier`, which
appends its events, so the two modules do not import each other.
`applyMovePlayer()` is called only from `EffectApplier.apply`, so the mutation
path stays behind that one entry point, as `shared-rules.md` §5 is clarified to
state.

Room entry text is a snapshot taken while the effect is applied: `ScoreTracker`
has not yet recorded the visit. A variant keyed on `visited-room` of the room
being entered reads the pre-entry value, while a later `look` reads the
post-entry value. The same snapshot governs the exit states generated in the
same summary. Entry variants and exit preconditions key on state already
settled before entry. A `visited-room` condition naming the owning room inside
that room's own description or exit preconditions is a shape finding, and the
walk that finds it recurses through `all`, `any` and `not`. Because that shape
rule rejects the condition in an authored card, the snapshot is pinned by a
runtime fixture that constructs the content directly, not through content
validation. The fixture builds a description variant and one exit precondition,
each keyed on `visited-room` of the entered room, and asserts both in the move
summary and again after a later `look`.

No call site reads the raw union.

## Content pipeline

- **Schema.** `tools/content/schema.ts` gains a `variantTextShape`: a non-blank
  string, or a strict object with a required string `default` and a
  non-empty `variants` array of strict `{ when, text }` objects with string
  `text`. `when` is a mapping with a string `kind`. It applies to room
  `description`; item `description`, `refusalText` and `unlockText`; each
  conversation-topic `responses[]` element; and to `useText.success`,
  `useText.blocked`, `interactionText.success` and `interactionText.blocked`,
  not to the `useText` objects themselves.
  `description` stays optional because the adapter has always defaulted an
  absent one to `''`, so the blank rule for a plain string is authoring-only:
  at boot `''` is the legal default and cannot be told from an authored blank.
  The schema owns the non-empty `variants` rule, and the boot mirror does not
  repeat it. `success` stays required in both `useText` and `interactionText`,
  `blocked` stays optional in both, and every other covered field is optional.
  `refusalText` joins `itemShape` and the separate `refusalTextFindings()`
  retires, so one owner decides the field.
- **Adapter.** `tools/content/adapt.ts` gains `variantTextOf()`. It returns a
  plain string unchanged, a block unchanged when `default` is a string and
  `variants` is an array, and otherwise the existing fallback: `''` for
  `description` and omission for an optional field, matching `text()` and
  `useTextOf()`. Malformed cards still keep their schema finding instead of
  crashing validation. `useTextOf()` accepts variant values. Accepted
  `description`, `refusalText` and `unlockText` values are preserved unchanged.
- **Generator.** Canonical rooms and items come from `bundleOf`, and
  `cleanEntry` strips only `authoring`, so variants reach the generated
  catalogues without generator changes. Regenerating the cards that do not
  intentionally change must leave the committed catalogues unchanged before
  the Boole content step; that content step regenerates and commits its own
  intended diff.

## Validation

The nine gate IDs keep their contract; no new gate is added.

- **Shape owners.** The Zod schema owns structural card shape and the blank
  rule for a plain string. `src/content/VariantTextValidation.ts` owns the
  boot-time text semantics in a shared `variantTextProblems()`, keeping
  `validateContent.ts` under the line cap: it is the only owner for block
  blankness (a non-blank block `default` and non-blank variant `text`), and it
  also owns duplicate `when` values and variants shadowed by an
  earlier condition. The duplicate check runs first and the shadowing pass
  skips an exact duplicate `when`, so one mistake yields one finding. A plain
  string is not re-checked at boot because the
  adapter's `''` default is indistinguishable from an authored blank. It runs
  at boot over the bundle and at authoring through `sharedFindings()` in
  `tools/content/adapt.ts`, which adds its messages to the existing shape
  problem set, so the finding is labelled `shape` once instead of also being
  reported under the `world-graph` default. Each message carries
  `Room '<id>'`, `Item '<id>'` or `Topic '<id>'`, and the shape path mapping
  resolves all three collections so the finding names the owning card and
  entry, not the first card.

- **Snapshot consistency.** The self-visit rule has two owners by field:
  `VariantTextValidation` checks a room description variant, and
  `roomExitProblems()` in `validateContent.ts` checks exit preconditions. Both
  use `selfVisitProblems()` from `src/content/SelfVisit.ts`, which walks a
  condition through `all`, `any` and `not` and reports a `visited-room` naming
  the owning room. The exit half reads `exit['preconditions'] ??
exit['conditions']`, because raw cards use `conditions` until `bundleOf()`
  renames it.

- **Condition shape and references.** One owner,
  `src/core/rules/ConditionValidation.ts`, holds an exhaustive switch over the
  input's `kind`. It rejects an unknown kind, checks each kind's required
  fields, recurses through `all`, `any` and `not`, and resolves IDs through a
  `ConditionTargets` record supplied by the caller. The per-kind targets are:

  | Kind                      | Checked                                                                                                                                                          |
  | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `flag-set`                | `flag` is a non-empty string; `flag-graph` owns the producer                                                                                                     |
  | `has-item`                | `itemId` is an item                                                                                                                                              |
  | `visited-room`, `in-room` | `roomId` is a room                                                                                                                                               |
  | `in-area`                 | `worldId` is a world and `areaId` is an area in that world                                                                                                       |
  | `topic-complete`          | `topicId` is a spec topic                                                                                                                                        |
  | `npc-knows`               | `actorId` is an actor; `topicId` is a non-empty string, because `knownTopics` is an open namespace that holds spec topics and conversation topics (`npcs.md` §4) |
  | `actor-state`             | `actorId` is an actor and `stateId` is a declared actor state; the flat catalogue declares no actor ownership, and inventing one here would reject valid states  |
  | `in-node`                 | `actorId` is an actor and `nodeId` is a conversation node                                                                                                        |
  | `puzzle-solved`           | `puzzleId` is a puzzle                                                                                                                                           |
  | `quiz-passed`             | `quizId` is a quiz                                                                                                                                               |
  | `counter-at-least`        | `key` is a string and `value` is a finite number; the counter namespace itself is unchecked (`storage-schema.md` §4)                                             |

  `content-ids` runs it at authoring time with the card-set catalogues, and
  `validateContent()` runs the same function at boot with the bundle
  catalogues, keeping the runtime mirror. At authoring, `sharedFindings()`
  computes the same condition problem set and subtracts it from the boot copy,
  exactly as it does for shape problems, so `content-ids` is the single report
  and the `world-graph` default never labels it. One enumerator,
  `textVariantsOf(rooms, items, conversationTopics)` in
  `VariantTextValidation.ts` walks each covered field through
  `variantsOf(value)` in `ConditionalText.ts`. A list field such as a topic's
  `responses` is enumerated per element, each named `responses.<index>`, so
  two blocks in one list are never grouped. A plain string yields no entry,
  so the adapter's `''` default is never re-checked. A block yields
  `{ owner, field, kind: 'default', text }` followed by one
  `{ owner, field, kind: 'variant', when, text }` per variant.
  `variantsOf()` is total over `unknown`: a non-array `variants` yields none,
  a non-record entry or `when` is skipped, and an entry is yielded only when
  its payload is a string, so `text: 42` or `default: 42` yields nothing and
  the schema finding remains the only report. `textVariantsOf()` is likewise
  total over malformed room, item and topic records: a non-record owner, a
  non-record `useText` or `interactionText`, a non-array `responses`, and a
  `variants` value that is not an array are skipped rather than thrown on.
  `content-ids` passes its card-set rooms, items and conversation topics, and
  `validateContent()` passes the bundle's.
  `variantTextProblems()` consumes both entry kinds of a block;
  `ConditionValidation` consumes only variant entries.
  `ConditionTargets` and `conditionTargetsOf(bundle)` live with
  `ConditionValidation` in `src/core/rules/ConditionValidation.ts`, and the
  gates import them from that owner directly; `bundleOf()` stays in
  `tools/content/adapt.ts`.
  `conditionTargetsOf()` derives the target catalogues from a `ContentBundle`,
  so a definition-only area is included. `checkContentIds()` builds
  `bundleOf(cards)` once and passes it, `sharedFindings()` passes its existing
  bundle, and boot passes its own, so all three use one target set and `src`
  never imports `tools`. `topic-complete` resolution is a membership test
  through `SpecTopicCatalogue.getById()`, because that catalogue exposes no
  `all`, so a declared spec topic referenced by no room or area resolves the
  same at authoring and boot.

- **Shadowed variants.** With first-match order, a later variant is
  unreachable when its own condition entails an earlier one: every state where
  it holds already matched the earlier entry. Each later `when` is tested with
  `doesEntail(later.when, earlier.when)` against every earlier variant. The
  condition entailment predicates in `tools/content/gates/topicOverlap.ts`
  move to `src/core/rules/ConditionEntailment.ts` with small local record
  accessors, so `validateContent` and the gate reuse one reasoner without a
  `src` to `tools` import. The moved `literalKey()` gains a `topic-complete`
  case, so `topic-complete` variants are compared by the same reasoner. The
  same case reaches the `npc-content` T5 proof, because `isExclusive()` reuses
  this reasoner: `not topic-complete:X` is now exclusive with
  `topic-complete:X`. `npcs.md` §10.1 owns that limit: it moves
  `topic-complete` into its covered-literal list and drops "A `topic-complete`
  complement is not proved". `content-toolchain.md` §4 keeps its pointer, and
  a gate case pins the exclusive pair. Deeper
  logical
  reachability stays a review question, recorded in `content-toolchain.md` §4.

- **flag-graph.** Every `flag-set` in a variant is already walked by the gate,
  so a flag with no producer fails with no gate change.

- **Boot mirror.** The italic-direction walk runs over every string a room
  description can render, the block `default` and each variant `text`, with
  reported tokens deduplicated across the field. Item and topic variant text
  has no exits and is limited to the text-shape checks. Entity markers stay
  authoring-only in `content-ids`, whose existing recursion already reaches
  variant text.

- **Interaction graph.** The variant field enumerator calls the existing
  `visitCondition()` for every condition in every variant, so no second
  condition walker is added. The graph is built in two phases, so the
  enumerator is used twice: the flag-collection pass before `emitFlagNodes()`
  calls `registerConditionFlags()`, and the edge-emission pass with the other
  `emit*Edges()` functions calls `linksForCondition()`. The
  hub gains the missing kinds with these endpoints: `in-area` links the world
  and the area; `npc-knows` links the actor, and links the topic only when a
  spec-topic or conversation-topic node carries that ID, keeping the topic as
  metadata on the actor edge otherwise because `knownTopics` is open; `in-node`
  links the actor and the node. `counter-at-least` has no counter node kind, so
  it records a `counter-threshold` self-edge with its key and value, following
  the `change-lives` precedent. Variant field names added to `FIELD_PRIORITY`
  are `description`, `useText`, `interactionText`, `refusalText`, `unlockText`
  and `responses`.

## Documentation

When the mechanism lands, the owning sections change rather than gaining
amendment notes:

| Document                                     | Owner of                                                                                                                                                                                  |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `areas.md` §7 and N4                         | Card shape, and when a variant is allowed instead of one stable description                                                                                                               |
| `application-and-ui.md` §3.2                 | The text contract: first match, fallback, and its separation from exit `stateText`                                                                                                        |
| `application-and-ui.md` §3.3                 | Loading and validation, including the shared text-shape check                                                                                                                             |
| `application-and-ui.md` §5.2, §6.1, §6.2, §8 | Text read rules, room entry text and the italic-direction rule                                                                                                                            |
| `shared-rules.md` §3 and §5                  | The condition reference contract (ID spaces, open namespaces and nesting) and the sole-mutator contract across the delegated move path                                                    |
| `architecture.md` §4 and §5                  | The `ConditionalText`, `TextSelection`, `ConditionContext`, `ItemText`, `ConditionValidation`, `ConditionEntailment`, `VariantTextValidation`, `SelfVisit` and `MovePlayerEffect` modules |
| `content-toolchain.md` §2, §4, §5, §8        | Schema, gates and their documented limits (including conservative shadowing reachability), generation and interaction graph                                                               |
| `npcs.md` §2                                 | The `ConversationTopic` shape and the strategy-then-`selectText()` reply rule                                                                                                             |
| `npcs.md` §10.1                              | The T5 overlap proof's covered literals, now including `topic-complete`                                                                                                                   |
| `narrative-principles.md`                    | Each variant stands alone in voice and avoids counterfactual wording                                                                                                                      |

## Sequence

1. Add the text contract, the shared neutral context, the selector and its
   evaluator delegation, with unit coverage.
2. Add the schema, adapter, condition validation, shadowing findings and
   interaction-graph registration, with gate coverage.
3. Extract the `move-player` application, then resolve room descriptions in the
   room summary, including the degraded branch and the move order, with boot,
   `look` and `move-player` coverage.
4. Resolve every item text field through the one view, with one check per field
   and for each fallback chain.
5. Add persistence coverage and browser QA.
6. Reconcile the owning developer docs and the narrative rules.
7. As a content task, author the Boole Study variants and run the W7 playtest.
8. After the content playtest findings are fixed, author the mechanism E2E, the
   content E2E and one regression per playtest bug.

## Verification

- Unit: selection with one literal, one `all`, one `any` and one `not`, plus
  order, fallback, purity, static passthrough and a malformed entry that falls
  back instead of throwing. Per-kind condition truth stays
  with `ConditionEvaluator.test.ts`.
- Integration: boot, `look`, `move-player` including a cross-area move with a
  non-zero life delta, a move whose entered-room description variant is keyed
  on `in-room` of the destination and resolves against the entered room, the
  pre-observer entry snapshot for both a description variant and an exit state
  through a runtime fixture that builds the content directly, `examine`, each
  item text field and each
  fallback chain.
- Persistence: set a flag, save, restore, and read a variant whose text differs
  from the base.
- Content gates: blank text, a blank variant text inside an item card whose
  finding names that item card and the item id, unknown condition kind,
  unresolved ID in each catalogue class, a declared spec topic referenced by no
  room or area, an `in-area` world/area mismatch, an `npc-knows` value from each
  topic registry, duplicate `topic-complete` variants, an exclusive
  `not topic-complete:X` / `topic-complete:X` pair in the `npc-content` T5
  proof, two identical `when`
  values reported once, a later condition narrower than an earlier one
  reported, an earlier condition narrower than a later one not reported, a
  self-visit condition in a room's own description, in an exit precondition
  authored with `conditions` and inside a nested `not`, an unproduced flag, a
  malformed variant entry with `text: 42` and `default: 42`, and graph
  registration for each new condition kind.
- Gate routing: a variant condition defect reports exactly one finding under
  `content-ids`, and a blank variant text reports exactly one finding with gate
  `shape` at the `content:validate` entry point, each with no second
  `world-graph` copy.
- Boot validation: `validateContent()` rejects an unresolved variant condition
  ID and a blank block text, and reports nothing for a plain `''` description.
- Generation: regenerate before content authoring and assert the committed
  catalogues are unchanged.
- Browser: one room and one item whose prose changes after a flag, with
  screenshots.
