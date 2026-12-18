# Quests

`quests.yaml` is the authored index of an area's intended play sequence: the
quest arc stated once at the root, then a fine-grained step trace showing
which existing artefacts carry each beat, in order. It exists so a writer
or reviewer can see how rooms, items, scenery, actors, topics, puzzles,
quizzes, hazards and hints combine before relying on any one card in
isolation.

**Status:** The `quest` schema kind, the scaffold and the Markdown renderer
are implemented. The `quest-content` gate is implemented as the tenth gate
in `content:validate` (§9). The Assistance Ward pilot `quests.yaml` exists
at `status: reviewed`; the Boole Study `quests.yaml` exists at
`status: approved`. Additional implemented gate checks exist whose defect
classification is pending user decision.

Rule map: [purpose and limits](#1-purpose-and-limits), [model](#2-model),
[card envelope](#3-card-envelope), [root narrative fields](#4-root-narrative-fields),
[group, chain and step fields](#5-group-chain-and-step-fields), [references](#6-references),
[worked example](#7-worked-example), [renderer](#8-renderer),
[validation](#9-validation), [authoring workflow](#10-authoring-workflow).

## 1. Purpose and limits

`quests.yaml` records intent and indexing only. Three consequences follow:

- **No prose is copied into the file.** Descriptions, dialogue, hint text and
  question text stay in their owning cards. The renderer pulls them at render
  time, so each fact has one source.
- **No runtime data is restated.** Conditions, effects, scores, pass marks
  and `dependsOn` edges stay in the puzzle, quiz, hazard, room and item
  cards. The `quest-content` gate cross-checks the step sequence against
  those cards instead of trusting a second copy. A step's `plainTakes`
  records authoring intent for a plain take, not a runtime inventory
  snapshot, a second copy of an effect or a new source of course facts (§6).
- **The file generates nothing.** It is an authoring-only card. Generation
  produces no `src/content/authored/` output for it and the runtime bundle
  never contains it.

The root states the arc once: the problem (`premise`), the end state to
reach (`goal`), and what happens overall (`outline`). Steps then trace the
sequence moment by moment. A reviewer who finds a step where the trace
disagrees with the rendered artefacts has a finding against the owning card
or, if the step itself is wrong, against the quest design.

## 2. Model

One area quest file holds one or more quests. Each quest carries the full
narrative arc at its root and an ordered `steps:` list. A step entry is
either a single **step** or a **group** of chains:

| Node type | ID prefix | Carries                                                                                                                | Order semantics                                                                                                                                  |
| --------- | --------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Quest     | `quest-`  | The full arc (§4), the opening `room:`, `specTopics:`, `completesWith:` and the ordered `steps:` list.                 | Entries run in list order.                                                                                                                       |
| Group     | `group-`  | A terse `outline:`, a `narrativePoint:`, an optional `room:` and its `chains:`.                                        | Chains may be completed in any order relative to each other. The next entry after a group starts only once every chain in the group is complete. |
| Chain     | `chain-`  | One ordered run of steps inside a group, with a terse `outline:` and optional inherited `room:` and `narrativePoint:`. | Steps run in list order within the chain.                                                                                                        |
| Step      | `step-`   | One granular beat: terse `outline:`, `narrativePoint:`, optional `room:`, `refs:`.                                     | Completes when the player has done what the outline states.                                                                                      |

Depth is capped at quest, group, chain, step. The chain is a pure ordering
wrapper with no narrative fields of its own beyond a terse outline, because
granular steps inside one causal run (read the table, pull the cords, pass
the quiz) must keep their order while independent runs stay any-order
relative to each other. Groups hold chains only, chains hold steps only,
and steps hold nothing further.

Two properties inherit down the tree:

- **`room:`** names where a beat happens. The quest root `room:` is
  required and names the opening room (normally the area `startRoomId`).
  A group, chain or step `room:` overrides it. An omitted `room:` inherits
  from the nearest ancestor that declares one: step, then chain, then
  group, then quest. The renderer prints the effective room for every step.
- **`narrativePoint:`** names the arc point a step serves: `startingPoint`,
  `midpoint` or `payoff`. An ungrouped step authors its own. A group
  carries one for all its chains and steps. A chain or grouped step may
  repeat the inherited value or omit it, and MUST NOT carry a different
  one (§9). Steps in ordered position run starting point beats first, then
  midpoint beats, then payoff beats (§9).

List order of chains inside a group carries no completion requirement. It
records the suggested teaching order, and the renderer lists chains in
authored order under the group heading, followed by the line "Chains may
be completed in any order." There is no order field:
nesting alone carries the rule. Chains inside a group may complete in any
order relative to each other. Steps inside a chain must complete in list
order. Entries inside a quest must complete in list order, and a group
entry must be fully complete before the next quest entry begins.

There are no `requires:` fields. Sequence is expressed by list position,
group membership and the cards' own dependency edges, which the gate
cross-checks by step position (§9). A dependency that list position cannot
express is a design smell to surface in review, not a field to add.

## 3. Card envelope

One `quests.yaml` per area at `docs/content/<area-id>/`. The envelope follows
[content-toolchain.md §2](content-toolchain.md#2-authoring-format), with one
difference: spec topics live on each quest node as `specTopics:` (§4),
because one file may hold several quests serving different topics.

| Field    | Required | Rule                                                                                                                                                      |
| -------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `kind`   | Always   | The literal `quest`.                                                                                                                                      |
| `areaId` | Always   | The bare area ID, matching the directory name.                                                                                                            |
| `status` | Always   | `draft`, `reviewed` or `approved`, with the meanings in §10.                                                                                              |
| `quests` | Always   | The quest list. May be empty only for an area with no quest line. The §9 completeness gate still applies to any puzzle, quiz, hazard or hint in the area. |

IDs use the prefixes in §2 and join the fixed prefix set enforced by the
`content-ids` gate. Allocation follows D2: the editor allocates quest,
group, chain and step IDs for new areas, and a writer-proposed ID is marked
`proposed — needs editor approval (D2)` until ratified.

Absence is distinct from emptiness. A missing `quests.yaml` in an area that
has cards is a `quest-content` warning (§9), not an error, so introducing
the gate does not fail every existing area at once. An authored empty
`quests:` list is the stronger claim that the area has no quest line, and
the reviewed-status completeness errors then apply in full. An area cannot
be accepted while its file is absent (§10).

## 4. Root narrative fields

The quest root carries the whole arc. Fields are written in this order:
`premise`, then `goal`, then `outline`, then the three arc points. The
renderer prints them in the same order.

The framework card created after Gate 0 (§10) carries the root arc and a loose
subplot outline. It omits the root `room`, `specTopics`, `teaching` and
`completesWith` until the design stages pin them, and validation starts when
the card is fleshed out at the thin-card stage (§9); the rules below state the
fleshed-out card.

| Field           | Required             | Rule                                                                                                 |
| --------------- | -------------------- | ---------------------------------------------------------------------------------------------------- |
| `title`         | Always               | Short player-facing name for the quest.                                                              |
| `premise`       | Always               | The problem this quest exists to solve.                                                              |
| `goal`          | Always               | The end state that proves the quest complete.                                                        |
| `outline`       | Always               | One sentence stating what happens over the quest.                                                    |
| `startingPoint` | Always               | Player position, knowledge, items and flags at entry.                                                |
| `midpoint`      | Always               | The blocker or turn the player must understand to proceed.                                           |
| `payoff`        | Always               | The resulting state, reward and what it unlocks.                                                     |
| `room`          | Always               | The opening room. Steps inherit it unless they override (§2).                                        |
| `specTopics`    | Always               | Spec topic IDs this quest teaches, applies or assesses. Every ID must resolve in `spec-topics.yaml`. |
| `teaching`      | Once refs are filled | One line naming the assessment objectives and beat types the quest delivers.                         |
| `completesWith` | Always               | One puzzle or quiz ID proving completion (§5).                                                       |
| `hazards`       | Optional             | Hazard IDs charged to the whole quest as area pressure (§6).                                         |

### `premise`, then `goal`, then `outline`

- **`premise`** example: "The AI is passing itself off as George Boole and
  has made the household non-deterministic. The staff are unhappy, and
  strange things happen in the house."
- **`goal`** test: a testable end state checkable against game state.
  "Learn about AND" is an activity and fails. "The system prompt printed,
  the professor unmasked and the final demonstration passed" passes.
- **`outline`** test: it MUST be true of the step trace below it. If the
  rendered steps do not do what the outline says, either the trace or the
  outline is wrong; that mismatch is a reviewer finding, not a wording
  preference. Example: "Catch the professor in his own tables, hear the
  confession and settle the household."

### `startingPoint`, `midpoint`, `payoff`

- `midpoint` MUST be discoverable in-world before it is needed, under N6
  in [areas.md](areas.md). Inside an any-order group, a step tagged
  `midpoint` MUST be solvable without completing any sibling step (§2).
- The root arc does not map mechanically onto any one puzzle: each puzzle
  keeps its own local `task`, `blocker`, `tools` and `clues`, and
  `narrativePoint` only tags which phase of the root arc a step serves.
  The step trace before a puzzle step shows that puzzle's clue route in
  sequence (§6).

### `teaching`

Example: "`logical-operators`: AO1 taught in the trials, AO2 assessed in
each operator quiz and the final demonstration." A quest carrying no teaching
claim states that instead, with the reason, rather than omitting the
field. Per-step teaching detail stays in the owning cards; the steps trace
where each beat lands in sequence.

## 5. Group, chain and step fields

Groups, chains and steps carry no premise, goal or arc fields. The root arc
is stated once, and steps reference it through `narrativePoint:`.

| Field            | Group    | Chain     | Step      | Rule                                                                                               |
| ---------------- | -------- | --------- | --------- | -------------------------------------------------------------------------------------------------- |
| `id`             | Required | Required  | Required  | Unique across the whole card set. Prefix per §2.                                                   |
| `title`          | Optional | Optional  | Optional  | Short name. Required on a group when its outline needs a heading name beyond the outline itself.   |
| `outline`        | Required | Required  | Required  | Terse statement of what happens at this group, chain or step.                                      |
| `narrativePoint` | Required | Inherited | Inherited | One of `startingPoint`, `midpoint`, `payoff` (§2 owns inheritance; §9 owns the mismatch error).    |
| `room`           | Optional | Optional  | Optional  | Room ID where the beat happens. Inherits from the nearest declaring ancestor when omitted (§2).    |
| `chains`         | Required | None      | None      | Group entries only, at least two chains.                                                           |
| `steps`          | None     | Required  | None      | Chain entries only, at least one step.                                                             |
| `refs`           | None     | None      | Optional  | Artefact IDs carrying this beat (§6). A movement-only step may carry none.                         |
| `plainTakes`     | None     | None      | Optional  | Item IDs the step takes by a plain take. Each ID must appear in the same step's `refs.items` (§6). |
| `hazards`        | Optional | None      | In `refs` | Hazard IDs charged to the group as pressure on its steps (§6).                                     |

Step outlines are terse because the trace is granular. One short sentence
or imperative fragment naming the action and its object: "Speak to AND.",
"Pull both bell cords.", "Take the dot sigil." The gate warns past roughly
120 characters. An outline that needs more is two steps.

`completesWith` sits on the quest root only. It names the single puzzle or
quiz whose success proves the quest goal, and it must appear in the `refs`
of the final step in sequence. Intermediate puzzle and quiz completions are
traced by the steps that reference them, not by further `completesWith`
fields.

## 6. References

`refs` appears on steps only. Every entry is a bare artefact ID string.
Slots are grouped by kind so a wrong-kind reference is a gate error at the
slot, not a silent miss. Most slots are empty for most steps and are
omitted rather than written as `[]`, except where the renderer or a reader
needs the explicit empty. Slot order in the file follows the table.

| Slot          | Names                                                                                                                | May repeat across steps                          |
| ------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `rooms`       | Room IDs the beat occupies, when different from the effective `room:`.                                               | Yes                                              |
| `items`       | Item IDs the beat uses, examines, grants or gates on.                                                                | Yes                                              |
| `scenery`     | Scenery IDs examined or used in the beat.                                                                            | Yes                                              |
| `actors`      | Actor IDs present or addressed.                                                                                      | Yes                                              |
| `actorStates` | The specific states in entry and exit. Listing states, not the actor alone, is how NPC variants are pinned per step. | Yes                                              |
| `topics`      | Conversation topic IDs carrying the beat's dialogue, in conversation order.                                          | Yes                                              |
| `nodes`       | Conversation node IDs whose topic sequence is the beat.                                                              | Yes                                              |
| `puzzles`     | Puzzle IDs solved at this step. The step position is the trace record of when.                                       | No. Primary home only.                           |
| `quizzes`     | Quiz IDs run at this step.                                                                                           | No. Primary home only.                           |
| `hazards`     | Hazard IDs charged to this step.                                                                                     | No. One home across quest, group and step level. |
| `hints`       | Hint sequence IDs covering the stall this step can cause.                                                            | No. Primary home only.                           |

Primary-home kinds (`puzzles`, `quizzes`, `hints`, and `hazards` at any
level) appear in exactly one node in the whole card. Counting covers the
`refs` slots and the quest and group `hazards` lists only. The root
`completesWith` pointer never counts as a home, so the quest and its final
step may both name the same proving puzzle or quiz. Repeatable kinds may
appear in several steps where the beat genuinely reuses them, for example
the lead actor across a confession sequence.

Questions are never referenced directly. A quiz ref pulls its questions through
the quiz card's `questionIds` at render time.

`plainTakes` is not a ref slot. It is action metadata on an item the step
already references, so every ID must appear in the same step's
`refs.items`. It asserts a successful plain take on the authored action
route. The take room is never inferred from the item's `initialRoom`:
items move and can sit in containers. `refs.items` covers items used,
examined, granted or gated on, so the reference never implies a take by
itself: a step that only examines an item declares nothing, and outline
prose is never parsed for actions.

### Variants and states

Refs name artefacts, never variants. Every kind that can vary does so in its
own card, and the step context is the reference that selects among them.
`quests.yaml` records no variant IDs and restates no conditions, so a
variant change in a card cannot drift from the index.

| Kind    | How it varies                                                                                                                                                                                                                                                                                                                  | How the step references the state                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Actor   | Actor states (`actorStates`) change which topics are offered and what the actor looks like. Conversation topics carry variant response blocks and `isActive` conditions, including `npc-knows` knowledge gating. `ConvNode` sequences order topic ladders.                                                                     | `refs.actorStates` pins the exact states in entry and exit for the step. `refs.topics` in conversation order traces a ladder, where each successive topic is the variant the previous topic's knowledge flag unlocks. `refs.nodes` pins a node sequence. The renderer prints the refed states' descriptions and each topic's action, gating and replies with the reply strategy visible.                                                                                                                                                                                                                                                                                                                                                                                 |
| Item    | Covered text fields (`description`, `refusalText`, `useText`, `interactionText`, `unlockText`) may be variant blocks. Behavioural state comes from lock fields (`locked`, `unlockedBy`), from `targetedUses` rows scoped by target, room and `requires`, and from `targetedPuts` rows scoped by put item and room disposition. | `refs.items` names the item. Selection is by traced entry state: flags and items produced by effectively earlier steps (§9), and the step's effective room for targeted rows. The renderer prints only entailed-selected variants, or all variants with the labelled default when nothing is entailed at a first or slice appearance, and the default plus other-variants line at a later appearance (below; §8). Targeted rows are grouped with the effective room's rows first.                                                                                                                                                                                                                                                                                        |
| Room    | `description` may be a variant block, including self-visit variants. Exits carry `blockedText` and per-state `stateText` with `preconditions` gating passage.                                                                                                                                                                  | The step's effective `room:` (declared or inherited, §2) is the room reference. `refs.rooms` is used only when the beat occupies a second room. A `description` resolves to the step's entry state: a plain string prints as authored; a variant block prints the first variant in authored order whose `when` is true, otherwise the authored `default`, otherwise nothing. Truth is closed world over the entry atoms: an atom in the set is true and an absent atom is false, so a negated guard resolves; a condition kind outside the atom vocabulary is unknown and does not match. Item, scenery and topic variants keep the selection display below. Each exit prints with its preconditions and denial text. §8 owns the room resolution and its change blocks. |
| Scenery | `description` may be a variant block. Variants on one scenery entry are mutually exclusive by state, enforced by the `shape` gate, so at most one variant text can match at a time. Aliases are room-scoped.                                                                                                                   | `refs.scenery` names the entry at the examining step. The renderer prints variants by the item selection rule (below; §8).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

The owning contracts stay in their cards: actor states, topics and nodes in
[npcs.md §2](npcs.md#2-model), covered-text variants in the
[conditional-text contract in application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions),
exit `stateText` and item basics in
[areas.md §3](areas.md#3-exits-and-items), and item, room and exit variants
and targeted rows in [areas.md §7](areas.md#7-card-format).

Quiz pass and fail branches and hazard once behaviour follow the same rule
through their owning cards: `refs.quizzes` and `refs.hazards` name the
artefact, and the renderer expands both branches under the step.

Selection annotation is a render-time derivation, never authored data. The
renderer marks a variant selected only where the traced entry state
entails its `when`: flags set by effectively earlier steps, items granted
or plainly taken by effectively earlier steps, the actor in a refed state,
or a room effectively entered earlier in the trace (§9 precedence). A producer
inside the same step never marks that step's own variants selected. It
selects from the next effectively later step. Conditions the trace cannot
settle, such as counters, stay unmarked. Outside player-facing mode, this
entailment reading governs item, scenery and topic covered fields. A room
`description` uses the closed-world first-match resolution in §8 instead,
where an absent atom is false and a `not(...)` guard can match.
Player-facing mode resolves every conditioned field it prints under that same
closed-world rule (§8).

Except in player-facing mode, item, scenery and topic covered fields follow
mode and appearance:

- **Full render, first appearance:** only entailed-selected variants print
  (several, if several are entailed), with the default and unselected
  variants suppressed and no ancillary list. When nothing is entailed, all
  variants print in authored order with the labelled default.
- **Full render, later appearance:** only entailed-selected variants
  print. When nothing is entailed, the default prints in full plus one
  line, `Other variants at first appearance: <conditions>`; no variant
  text repeats.
- **Slice renders (`--step`/`--group`):** only entailed-selected variants
  print. When nothing is entailed, all variants print with the default;
  the slice is the reader's only context.
- **`--refs-only` and `--outline-only`:** print no artefact prose.
- **Defaultless blocks:** a no-selection later appearance prints an empty
  **Default** label plus the other-variants line. No-selection first and
  slice appearances print variants only, with no Default label.
- Selection applies per covered field (item, scenery and topic registry
  entries). Embedded node topics visit the same dedupe registry
  as standalone topics, slot-independently, so a repeat in either slot
  reduces to the pointer plus the repeat variant form (§8).

Two limits bound the traced-entry-state derivation:

- **Negation:** for item, scenery and topic covered fields, conditions
  containing `not(...)` stay unselected where the negation can only be
  proved by absence from the register: the fact register holds positive
  atoms only, so a negated flag, held item, completed topic, quiz or
  puzzle fact has no atom to entail it. Room descriptions read the entry
  atoms closed world, so a negated guard there resolves when its atom is
  absent (§8). Negated condition atoms contribute no Entry state line.
  Negations print only where the consumed condition itself prints: the
  topic Active-when meta line, variant When bullets, and puzzle
  requirements under the artefact entry.
- **Transfer:** `transfer-item` effects are not traced as facts. A card
  put that transfers an item therefore produces no `has-item` atom for
  the recipient, and a held-item variant is never selected on that basis.

Entry state tracing also follows these rules:

- **Puzzle requirements:** a puzzle-requirement atom appears in Entry
  state only when an effectively earlier step produces it. A requirement
  with no earlier producer prints no `(no effectively earlier producer)`
  line, because requirements are satisfied during the solving step, not
  necessarily at its boundary. Topic `isActive` conditions and refed
  actor states still print their unproduced lines.
- **Targeted set-actor-state:** a targeted row's `set-actor-state`
  effect prints as an Exit state outcome and does not enter the traced
  entry facts for later steps. Puzzle, quiz and topic `set-actor-state`
  effects remain traced entry facts.
- **Plain takes:** each ID in a step's `plainTakes` contributes one
  `take` fact source with a single `has-item` addition, sourced to the
  item ID. The atom enters the trace after this step, so it affects
  only effectively later steps; the step's own entry snapshot is
  unchanged. A targeted use does not retract it: only a traced
  `remove-item` or destructive put does.
- **Lock state:** an item declaring `unlockedBy` keys traces the flag
  `unlocked:<itemId>` at a step that refs the item together with at
  least one declared key while in the item's `initialRoom`, credited to
  that step with the lock item as source. A container-fixture lock also
  traces `open:<itemId>` at the same step. Steps refing the item consume
  both flags variant-style, printed only when an effectively earlier
  step produced them. Both are ordinary flag facts using the engine
  flag names.
- **Source order:** a step's fact sources apply as puzzles, quizzes,
  topics, nodes, credited targeted rows, plain takes, then lock state.

A reviewer who disagrees with an annotation has a finding against the
step trace or the card condition, recorded in review, not by editing the
annotation into `quests.yaml`.

### Clue route

There is no separate clues field. The discovery route N6 requires is the
trace itself: steps before a puzzle step that reference the items, topics,
rooms or scenery carrying its clues, in the order the player meets them. The
renderer prints a step's refs in authored order, so the route reads before
the solution. Quoted clue evidence stays in the puzzle card's
`authoring.clues`, where the `puzzle-graph` gate already requires at
least two discoverable clues.

## 7. Worked example

Condensed Boole Study shape, illustrative. The study's north door to the
notation cabinet requires all four sigils. The burners, the portraits and
the press handle carry their producers in card `targetedUses` and
`targetedPuts` rows, so the renderer prints Actions for them (§8). Within
the trace, refs pin AND's and OR's before and recruited states. The
valve-key step between the downstairs and upstairs trial groups renders
the servants' hall lit-range room variant, its `or-burner-lit` condition
produced by the completed OR chain.

```yaml
kind: quest
areaId: 1-6-logical-operators
status: approved

quests:
  - id: quest-boole-study
    title: The Boole Study
    premise: >-
      The AI is passing itself off as George Boole and has made the household
      non-deterministic. The staff are unhappy. In the Main Hall, a pendulum
      swings a beat too often.
    goal: >-
      The printed system prompt has unmasked the professor, every operator
      is settled in the restored household and the final demonstration is
      passed.
    outline: Catch the professor in his own tables, hear the confession and settle the household.
    startingPoint: The player comes through the Garden Gate into the Main Hall unbriefed.
    midpoint: The household's records disagree with the master story.
    payoff: >-
      The press prints the prompt and the disguise fails. The operators
      settle, then the AI offers one final demonstration.
    room: room-entrance-hall
    specTopics: [logical-operators]
    teaching: >-
      `logical-operators`: AO1 taught in the trials, AO2 assessed in seven
      quizzes including the final demonstration.
    completesWith: quiz-final-demonstration
    steps:
      - id: group-downstairs-trials
        title: The downstairs trials
        narrativePoint: startingPoint
        room: room-servants-hall
        outline: Recruit AND and OR downstairs, each on its own table.
        chains:
          - id: chain-and-trial
            room: room-servants-hall
            outline: Recruit AND on the double bell board.
            steps:
              - id: step-and-clue
                outline: Hear why one bell rings nothing at the bell board.
                refs:
                  items:
                    [item-bell-board, item-left-bell-cord, item-right-bell-cord]
                  actors: [npc-and-operator]
                  actorStates: [actorstate-and-before]
                  topics: [topic-and-trial-clue]
              - id: step-and-muffle
                outline: Wrap the hand bell in the tea towel.
                refs:
                  items: [item-tea-towel, item-hand-bell]
                  hazards: [hazard-pop-quiz]
              - id: step-and-bells
                outline: Pull both bell cords with AND.
                refs:
                  items: [item-left-bell-cord, item-right-bell-cord]
                  puzzles: [puzzle-and-trial]
              - id: step-and-quiz
                outline: Sigil in hand from the trial, pass AND's quiz, then say bye.
                refs:
                  items: [item-sigil-dot]
                  actorStates: [actorstate-and-before, actorstate-and-recruited]
                  topics: [topic-and-quiz]
                  quizzes: [quiz-and]
          - id: chain-or-trial
            room: room-servants-hall
            outline: Warm the kettle and settle OR's tea order.
            steps:
              - id: step-or-clue
                outline: Hear OR refuse to choose a burner for the tea.
                refs:
                  items: [item-left-burner, item-right-burner, item-kettle]
                  actors: [npc-or-operator]
                  actorStates: [actorstate-or-before]
                  topics: [topic-or-trial-clue]
              - id: step-or-burner
                outline: Light one burner under the kettle.
                refs:
                  items: [item-left-burner, item-right-burner, item-kettle]
              - id: step-or-tea
                outline: Give OR the tea order.
                refs:
                  actors: [npc-or-operator]
                  actorStates: [actorstate-or-before, actorstate-or-recruited]
                  topics: [topic-or-tea-order]
                  puzzles: [puzzle-or-trial]
              - id: step-or-quiz
                outline: Sigil in hand from the trial, pass OR's quiz, then say bye.
                refs:
                  items: [item-sigil-plus]
                  actorStates: [actorstate-or-before, actorstate-or-recruited]
                  topics: [topic-or-quiz]
                  quizzes: [quiz-or]
      - id: step-take-valve-key
        narrativePoint: startingPoint
        room: room-servants-hall
        outline: Take the brass valve key.
        refs:
          items: [item-valve-key]
          hazards: [hazard-boiler-overheat]
      - id: group-upstairs-trials
        title: The upstairs trials
        narrativePoint: midpoint
        room: room-back-stairs
        outline: Recruit NOT and XOR upstairs, each on its own table.
        chains:
          - id: chain-not-trial
            outline: Cool the boiler with the valve key and recruit NOT.
            steps:
              - id: step-not-boiler
                outline: Use the valve key on the brass valve.
                refs:
                  items: [item-valve-key, item-brass-valve, item-boiler]
                  actors: [npc-not-operator]
                  actorStates: [actorstate-not-before]
              - id: step-not-quiz
                outline: Sigil in hand from the trial, pass NOT's quiz, then say bye.
                refs:
                  items: [item-sigil-negation]
                  actorStates: [actorstate-not-before, actorstate-not-recruited]
                  quizzes: [quiz-not]
          - id: chain-xor-trial
            outline: Serve XOR one course and recruit her.
            steps:
              - id: step-xor-choice
                outline: Say the one course to XOR.
                refs:
                  actors: [npc-xor-operator]
                  puzzles: [puzzle-xor-trial]
              - id: step-xor-quiz
                outline: Sigil in hand from the trial, pass XOR's quiz, then say bye.
                refs:
                  items: [item-sigil-xor]
                  actorStates: [actorstate-xor-before, actorstate-xor-recruited]
                  quizzes: [quiz-xor]
      # Portrait, truth-table, testimony, pantry and compound steps
      # follow in order before the notation stamp.
      - id: step-stamp-notation
        narrativePoint: midpoint
        room: room-notation-cabinet
        outline: Stamp all four sigils into the notation press.
        refs:
          items:
            [
              item-sigil-dot,
              item-sigil-plus,
              item-sigil-negation,
              item-sigil-xor,
              item-notation-press,
            ]
          puzzles: [puzzle-stamp-notation]
      - id: step-press-handle
        narrativePoint: payoff
        room: room-prompt-press
        outline: Pull the press handle and print the system prompt.
        refs:
          items: [item-press-handle, item-prompt-press]
          actors: [npc-boole]
          actorStates: [actorstate-boole-disguise, actorstate-boole-caught]
      - id: step-confession
        narrativePoint: payoff
        room: room-prompt-press
        outline: Hear the professor's confession.
        refs:
          actors: [npc-boole]
          actorStates: [actorstate-boole-caught, actorstate-boole-unmasked]
          topics: [topic-boole-confession]
          nodes: [node-boole-confession]
          puzzles: [puzzle-press-system-prompt]
      # The settled-household group follows, with one settled visit
      # per operator in any order, then the settle step.
      - id: step-final-demonstration
        narrativePoint: payoff
        room: room-prompt-press
        outline: Pass the AI's final demonstration in the Prompt Press.
        refs:
          items: [item-boole-system-prompt]
          actors: [npc-the-ai]
          actorStates: [actorstate-ai-cold]
          topics: [topic-ai-final-demonstration]
          quizzes: [quiz-final-demonstration]
```

The Boole cards declare no scenery entries, so a short Relay Tower excerpt
shows the scenery slot and a room-exit state. The gallery scenery here
carries plain descriptions. Scenery with a variant-block description
follows the item selection rule (§6).

```yaml
# Relay Tower excerpt, inside a quest root whose room is room-relay-dock.
steps:
  - id: step-gallery-rehearsal
    narrativePoint: startingPoint
    room: room-switch-gallery
    outline: Examine the gallery card and rehearse the master switch.
    refs:
      items:
        [item-training-bit-switch, item-master-switch-lever, item-clock-key]
      scenery: [scenery-switch-gallery-card, scenery-switch-gallery-rail]
      actors: [npc-relay-engineer]
# The step's effective room prints its up exit with the master-set
# precondition and the shut stateText at this first appearance.
```

## 8. Renderer

`npm run content:render` renders one area's `quests.yaml` joined with the
card set into Markdown. It is a reading view for writers and reviewers,
not a record: rendered output is a working artefact and the cards remain
the source. Expected actions derive from card `targetedUses`,
`targetedPuts` and `targetedTakes` rows only, and no other source is
consulted, so a producer with no card row shows no action line. A
`targetedTakes` row candidate-keys on its declaring taken item plus the
step's effective room, as a `targetedUses` row does.

```sh
npm run content:render -- <area-id> [--step <id> | --group <id>] [--player-facing] [--refs-only | --outline-only] [--out <path>]
```

| Option            | Behaviour                                                                                                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Default           | Full render to stdout.                                                                                                                                                                                                    |
| `--step <id>`     | Renders that step in full, headed by the quest root fields and, when grouped, its group and chain headings.                                                                                                               |
| `--group <id>`    | Renders that group's slice in full: quest root fields, then the group, its chains and their steps.                                                                                                                        |
| `--player-facing` | Prints quest scenes as a complete reading view: every scene in the selected slice or area shows every authored player-facing prose surface, with design metadata stripped. See [Player-facing mode](#player-facing-mode). |
| `--refs-only`     | Headings, effective room, narrative point and refs, with no card prose. The thin-card sequence review view.                                                                                                               |
| `--outline-only`  | Root premise, goal and outline, then every group, chain and step outline with its effective room and narrative point. The whole-arc trace skim view.                                                                      |
| `--out <path>`    | Writes the render to `path`, creating parent directories, and prints `wrote <resolved path>`. A relative path resolves against the working directory; without it, output goes to stdout.                                  |

`--step` and `--group` are mutually exclusive, as are `--refs-only` and
`--outline-only`. `--player-facing` composes with `--step` and `--group`, and
is mutually exclusive with `--refs-only` and `--outline-only`. A conflict
between flags, an unknown flag, a missing value or a missing area ID prints the
usage line to stderr and exits 1. `npm run content:render -- --help` prints the
usage and help text to stdout and exits 0; the `--` separator is still required,
and the help states that the area ID comes first, then flags in any order with
space-separated values. `--refs-only` and `--outline-only` ignore a
slice flag: the whole area renders in that mode, whatever `--step` or
`--group` names.

An absent `quests.yaml` fails with one `quest-content` finding and no render.
An authored empty `quests:` list renders `# <area-id>` and
`No quests authored for this area.` in the default, `--refs-only` and
`--outline-only` modes and exits 0, and a slice flag against it fails as an
unknown slice ID. An unresolved or wrong-kind reference, or an unknown slice
ID, is a render failure too: the command
prints `quest-content` findings in the `content:validate` format and exits
non-zero without writing output. A `plainTakes` field outside a step is not a
render failure: the `quest-content` gate reports it (§9). A `quests.yaml`
parse error fails with its parse findings instead.

### Output structure

Headings are the model nodes only: quest H1, group H2, chain H3, ungrouped
step H2, grouped step H4. Maximum depth is 4. Entry/Actions/Exit blocks,
slot titles, artefact names and level-hazard titles print as bold lead-ins,
not headings. Blank lines surround headings, change blocks and variant header
blocks.

Quest root fields print as labelled own lines, definition-list style, in
file order: premise, goal, outline, starting point, midpoint, payoff, room,
spec topics, teaching and completes with. Each spec topic prints `Spec
topic:` on its own line, then `Spec reference:` and `Status:` on their own
lines where present. Each step section prints one trace line first
(effective room, narrative point, outline), then its refs expanded in order:

1. Entry state: flags the step consumes with their producing steps and
   artefacts, extracted from the cards, traced as in §6. Negated atoms
   contribute no line, puzzle-requirement atoms print only when an
   effectively earlier step produces them, and a targeted row's
   `set-actor-state` effect prints under Exit state instead. Steps
   refing a lock item consume `unlocked:<itemId>` and, for a
   container-fixture lock, `open:<itemId>` variant-style, printed only
   when an effectively earlier step produced them.
2. Actions: the derived expected actions for this step, from card rows
   only. For each referenced item, its `targetedUses` rows print as
   `USE <item> ON <target>` with room, `requires` and effects, and
   `targetedPuts` rows naming a refed put item or declared on a refed
   target print as `PUT <item> INTO <target>` with room and effects. A bare
   `targetedUses` row, with no `targetId`, prints as `USE <item>` with room,
   `requires` and effects and no `ON` target. A
   `targetedPuts` row with no `itemId` is a wildcard row declared on its
   target. It prints as `PUT <any item> INTO <target>` and is attributed
   to the step refing that target in the row's room (§9). A `targetedTakes`
   row on a refed taken item prints as `TAKE <item>` at its credited
   producing step, the step refing that item in the row's room. The block
   prints
   only when the step has a credited targeted row: a refed topic never
   prints here, because each topic carries its own **Action** line under
   item 3. A step with no credited targeted row therefore prints no
   Actions block, and its bare `useText` fallback prose still prints with
   the item in item 3. A credited row's room description change block
   prints under the room entry, not here.
3. Artefacts in `refs` slot order (§6 table order, so clue-bearing slots
   print before puzzle and quiz solutions): room descriptions and exits,
   item and scenery text fields and targeted rows, actor entries (name,
   aliases and initial state as carded), actor state descriptions for the
   refed states, topic entries, node topic order, then puzzle requirements
   and solve output and quiz questions with options, correct answers and
   explanations plus pass and fail effects. A room's resolved description
   prints as bare prose, followed by any credited targeted row's change
   block and then the room's `Exit` lines.
4. Charged hazards with trigger, condition and effects, then hint ladders
   with unlock conditions.
5. Exit state: what the step's puzzle, quiz or targeted row produces, taken
   from the card. A step whose fact sources change a room's resolved prose
   prints its change block after this block, or at the end of the step when
   no Exit state prints.

Room descriptions resolve to the step's entry state and print as bare prose.
A plain string prints as authored. A variant block prints the first variant in
authored order whose `when` is true, otherwise the authored `default`,
otherwise nothing. Truth is closed world over the step's entry atoms (§6): an
atom in the set is true, an absent atom is false, and a condition kind outside
the atom vocabulary (`in-area`, `in-node`, `counter-at-least`, `item-open`,
`item-unlocked`) is unknown and does not match. `all` is false when any child
is false and unknown when a child is unknown with none false, `any` is true
when any child is true and unknown when a child is unknown with none true, and
`not` flips true and false and preserves unknown. The authored order and the
closed-world reading mirror runtime `selectText()`. Room prose resolves under
this rule, while outside player-facing mode item, scenery and topic fields
keep the `isVariantSelected()`/`doesEntail()` entailment reading. A room
description prints no `**Variant**` lead-in, no `**Default**` label, no
`When:` bullet
list and no `Other variants at first appearance:` line.

A state change that alters a room's resolved prose prints the new prose beside
its cause: the label, a blank line, then the prose wrapped at 100 columns.
Markers substitute before wrapping. Each change source prints one block per
changed room, in the step's room order. A text already printed for that room
is not reprinted, and a block prints only when the resolved text changes. A
flag change with no room-prose consequence prints no block, while the flag
still appears in the topic effects or `**Exit state**` lines.

- **Credited targeted row:** after the room's entry prose in `**Rooms**` and
  before that room's `Exit` lines, labelled
  `**Room description after USE <item> ON <target>: <room name>**` for a
  targeted row, `**Room description after USE <item>: <room name>**` for a
  bare row, or
  `**Room description after PUT <item> INTO <target>: <room name>**`. The label
  names the command in bare display names with no ID suffixes; the
  `**Actions**` line above keeps its `name (id)` labels.
- **Refed topic:** after its `**Action**` line and after its `Active when:`
  line when authored, before the first `**Reply**` block, labelled
  `**Room description after this action: <room name>**`.
- **Step:** after `**Exit state**`, or at the end of the step when there is
  none, labelled `**Room description after this step: <room name>**`. Step
  facts apply in the source order of §6, then the effective room's
  `entryEffects` on the first step in that room. A plain take is one
  such source, so a plain-take step that changes the resolved prose prints
  this block. The block is suppressed when a topic or row block already
  printed the final text.

Item text fields print under bold labels: **Description**, **Refusal**,
**Unlock text**, **Use text (success)**, **Use text (blocked)**,
**Interaction text (success)** and **Interaction text (blocked)**. An
absent branch prints no label. **Targeted uses** and **Targeted puts** print
as labelled bullets in the item entry.

Each topic with an authored `responses` entry prints as:

1. **Action:** the topic's prompt under the bold lead-in **Action**, falling
   back to the topic ID when no prompt is authored.
2. **Gating:** the `Active when:` condition on its own line beneath the
   action, printed only when the topic declares `isActive`. The match text
   (match kind and its referenced IDs) never prints. An ungated topic
   prints no gating line at all, and that blank is deliberate: it tells the
   reader the topic is ungated, which is usually a construction mistake
   worth noticing. Never replace the blank with an always-true line.
3. **Room change:** when the topic's effects change a room's resolved prose,
   one block per changed room prints here, after the action and its gating
   line and before the replies. The label is
   **Room description after this action: <room name>**.
4. **Replies:** one block per `responses` entry, each a reply lead-in, a blank,
   the response prose in authored order (a variant block keeps its own
   header spacing), and a blank.

The reply lead-in is `**Reply**` for a single entry, or when the topic
declares no `strategy`. Several entries under an authored strategy print
`**Reply variant <n> of <total> · <kind>**`, where `<kind>` is the declared
strategy kind printed raw, so an unknown kind prints as authored. The word
`variant` marks the entries as alternatives the player may meet rather than
a sequence of replies spoken one after another, and the count makes the
size of that set explicit. A topic with no
authored `responses` prints no entry at all, action and gating included.
[npcs.md](npcs.md) owns the strategy and its runtime semantics. The render
prints every authored entry, not the reply the live turn chooses: a `once`
topic with three entries still prints all three.

Prose wraps greedily at 100 characters at these sites: covered texts, room
descriptions and their change blocks, root prose field lines, hint level
lines, quiz explanations and actor-state descriptions. A word is never split,
so a word longer than the remaining width overflows on its own line past the
limit. Entity markers substitute before wrapping, so a substituted name never
straddles a line break. Action lead-ins wrap the same
way, with continuation lines taking a two-space hanging indent, and a prompt
that opens with a list marker or a strong-emphasis run prints verbatim after
the lead-in. Code-like lines never wrap or split mid-token: headings, bold
lead-ins, trace lines, When bullets, Entry/Actions/Exit bullets, targeted
rows, condition lines, Active when lines, reply lead-ins and other-variants
lines.

Each printed item, scenery or topic variant prints under a bold lead-in,
**Variant — selected at this step** when selected and **Variant** otherwise,
then a `When:` bullet list (an `all` splits per top-level child, a nested
`all` flattens, and `any`/`not` stay as a single bullet), then the text. The
default prints under **Default**. Room descriptions print none of these
labels or lists: they resolve to one text under the room rule above.

Level-charged hazards (§4) print under their quest or group heading, before
the steps they press on. Where an artefact appears in several steps, the
first appearance in the render carries full text: variant-bearing item,
scenery and topic fields follow the §6 display rule, and a room resolves its
description under the room rule above. Later appearances print the name, the
ID and the shortened pointer
`*Full text under [<first step/quest/group id>](#<heading anchor>).*` except
in a `--step` or `--group` render, where the slice expands in full with no
pointer, subject to the mode flags above. Artefacts refed by an early step as
discovery surfaces (before the puzzle step that needs them) print in full at
that first step, which is the clue-route trace in §6. Actors print in full at
every appearance. A repeated topic entry reduces to its bold lead-in, the
pointer and, when it carries variants, the repeat variant form, with no
action line or reply lead-in. A repeated room keeps the pointer. When its
description is a variant block, it also prints the resolved prose for that
appearance, because the state may have changed; a plain-string description
reduces to the pointer alone. A room never prints an
`Other variants at first appearance:` line. A repeated room's credited row
change block prints after that resolved prose, in the same form and order as
a first appearance, and the step block is suppressed when that row block
already printed the final text. Variant-bearing item, scenery and topic
fields print by the §6 display rule rather than by pointer reduction of
their text, because the selected variant depends on the entry state of the
step printing it.

Outside player-facing mode, room description markers render as the referenced
name plus its ID in brackets, such as "the professor (npc-boole)", so player
text and reference targets are both visible. A scenery marker renders as its
first alias plus `(scenery-id)`, such as "brass rail (scenery-brass-rail)". A
marker whose ID does not resolve stays as the raw `${...}` marker verbatim.

### Player-facing mode

`--player-facing` prints quest scenes as a complete reading view, one scene per
step, showing every authored player-facing prose surface with design metadata
removed. A reviewer uses it to judge whether the dialogue explains itself
without the authoring notes. Every quiz pass and fail branch, hazard message,
blocked exit denial and hint level prints. The cards remain the source for
variant review.

#### Flag grammar

`--player-facing` is off by default. Omitting it produces the render documented
above.

The flag composes with `--step` and `--group`: `--step` prints one scene,
`--group` prints every scene in the group in quest order (chains in group
order), and no slice flag prints every scene in the area in quest order. The
chain is the review unit, and there is no `--chain` flag.

It is mutually exclusive with `--refs-only` and `--outline-only`, and the
usage errors above apply. `--out` writes the selected render to its path as
for the other modes. The failure behaviour above applies to this mode. The
rendered Markdown is passed through Prettier before it prints or is written,
so both stdout and `--out` files are formatted.

Every player-facing render opens with one top-level heading derived from the
area id: leading all-digit segments become a dotted section number, the
remaining words are title-cased and the fixed suffix is `Walkthrough
(player-facing)`. For example, area `1-4-1-programming-constructs` prints the
heading `# 1.4.1 Programming Constructs Walkthrough (player-facing)`. This
keeps generated files valid under MD041. The heading prints on stdout and
under `--out`, including the empty case below.

With no slice flag, an authored empty `quests:` list in player-facing mode
prints the document heading, then `No player-facing scenes authored for this
area.`, and exits 0.

#### What a player-facing render prints

Beyond the one document heading, no quest root fields, group, chain or step
headings, trace lines, narrative points, or spec-topic, status and teaching
lines print. The output is a sequence of scenes, one per step, separated by
one blank line. Each scene prints these blocks in order:

1. **Opening room block.** The arriving-state clue, exactly one line with no
   flags and no IDs:
   - `Arriving state: <room display name>. Room text <n> of <m>.` when the
     resolved room description is the nth of m authored variants, 1-based in
     authored order.
   - `Arriving state: <room display name>. Room text: default.` when the
     authored default resolves.
   - `Arriving state: <room display name>. Room text: plain.` when the
     description is a plain string.
   - `Arriving state: <room display name>. Room text: none.` when nothing
     resolves.

   A room with no display name keeps the line and omits the name and its full
   stop. No condition syntax appears. This is the mode's only diagnostic line.
   The resolved room description then prints as bare prose under the closed
   world rule in Text resolution. The room's `entryEffects` prose follows on
   the scene that is the room's first entry in the facts walk, in effect order:
   each non-blank `message` text and each `set-actor-state` description under
   the owning actor's display name. A repeated visit prints no
   entry-effect prose.

   The authored exits then print, one block per exit that carries prose, in
   declaration order: `**Exit <direction>**`, the non-blank `stateText` note
   for the resolved state, then `**If blocked**` and the `blockedText` denial
   whenever one exists. An exit is open when every precondition is true under
   the arriving facts and shut when one is false or unknown; an exit with no
   precondition is open. An exit whose `stateText` exists only for the other
   state and which has no `blockedText` prints nothing. The denial prints even
   on a scene where the exit stands open, because both authored branches are
   visible. No destination, precondition, trigger or state metadata prints.
   Every hazard that item 7 places at this scene's arrival prints next, under
   `**Hazard**`.

2. **Observations.** Refed items in ref order. Each prints the item display
   name as a bold lead-in, then each authored item text field under its
   existing bold label (Description, Refusal, Unlock text, Use text (success),
   Use text (blocked), Interaction text (success), Interaction text
   (blocked)), then `**Unlock nudge**` and its prose when `unlockNudge` is
   non-blank. The nudge is plain authored prose, not a covered field: it
   follows every covered field, wraps like other prose, and prints no ID when
   the item has no name. No aliases, item summaries (`portable`, `fixture`,
   `locked`, `unlocked by`), targeted rows or initial-state lines print. Refed
   scenery follows, with its display name as a bold lead-in and its
   description. Refed actor state descriptions then print under the owning
   actor's display name, for each state that belongs to the arriving state and
   is not set by a credited command or a printing topic in this step. A state
   set by a credited command or a topic prints after that source's outputs
   instead. A topic with no authored prompt or no responses prints no block and
   claims no state, so a state it sets prints here. Only the arriving room
   supplies a description; a second room in `refs.rooms` prints none.

3. **Speech with embedded quizzes.** The actor menu in runtime order, node
   topics first in declared order, then standing topics in authored order,
   skipping a topic already printed in this scene. When a topic carries an
   actor binding, its block prints the speaking actor's display name as a bold
   lead-in above `**Action**`. A topic with no actor binding prints no speaker
   label. The lead-in is the display name only, never an ID. Each topic with
   authored responses prints `**Action** (<prompt>)`, then the player's
   selection as `` `choose "<prompt>"` `` (a stable readable form of the menu
   pick, while the live numbered menu also accepts the option number), then
   the room description change caused by the topic as bare new prose with no
   label, then each authored response under `**Reply**` for one entry or an
   absent strategy, or `**Reply variant <n> of <m> · <kind>**` for several
   entries under an authored strategy with the kind printed raw. The prompt
   sits in one pair of parentheses, and an authored prompt that already
   carries its own parentheses keeps that pair. Each response text resolves to
   one text. Each `message` effect of the topic prints once per indexed
   response, in authored order, after that response's prose. A topic that
   prints a block and sets an actor state prints that state's description
   after the topic's replies and messages. A topic with no responses prints no
   block. A topic with no authored prompt prints no block at all, including
   its action and responses, because the default render's topic ID fallback
   would print an ID. When a printing topic carries a `start-quiz` effect, its
   quiz block (item 4) prints straight after that topic's replies, messages and
   state. A quiz prints at most once per scene, at the first topic that starts
   it.

4. **Remaining quizzes.** Every refed quiz that a printing topic did not
   start, in step ref order. Each prints its resolved questions in authored
   `questionIds` order. A question prints when it has a non-blank prompt and at
   least one usable option; a missing or malformed question contributes no
   block and no place in the total. Each resolved question prints `**Question
<n> of <total>**`, numbered 1 to the resolved count, then the prompt, then
   its authored options as a plain numbered list, unmarked. No correct-answer
   annotation, `correctOptionIds`, pass mark or score prints. A non-blank
   explanation prints under `**Explanation**`. After the questions, `**If
passed**` and the `onPass` effect prose print, then `**If failed**` and the
   `onFail` effect prose. Branch prose is each non-blank `message` text in
   effect order and each `set-actor-state` description under the owning actor's
   display name. A branch with no prose prints no label. A fail move's
   destination room prose is not simulated; the fail message carries the
   outcome. The reading view keeps authored question order while the runtime
   shuffles `questionIds`.

5. **Player commands.** Each targeted use, put or take row credited to the
   step prints as a literal command in backticks, in lower case throughout,
   display names included, such as `` `use gill sans font on poster` ``,
   `` `put <item> into <target>` `` or `` `take <item>` ``, with no effects, no
   `requires` and no flag names. A bare `targetedUses` row, with no
   `targetId`, prints as `` `use <item>` `` and names no target. Commands print
   in the renderer's action order: uses before puts, then takes, each in the
   order derived for the step. After a command, its `message` effects print in
   order, then a credited put row's reply, then any room description change as
   bare new prose, then any actor state description the row sets. A put reply
   follows runtime precedence: the row's literal `text`, else the target's
   card line when `speaksTargetText` is true, else the put item's card line
   when `speaksItemText` is true. The card line is the resolved
   `interactionText.success`, then `useText.success`, then `description`. A row
   with no reply source prints no reply. An `on-item-used` hazard prints once
   after the first credited use command on its trigger item; a put or take
   never matches. A step-level room change prints after the commands as one
   block for the arriving room only. A change to another room's prose does not
   print. The block is suppressed when an earlier block already printed the
   final text. The step-level block leaves out plain-take contributions: at a
   step declaring `plainTakes`, the take sources print nothing here, while
   every other contribution stays visible, including arriving prose and row,
   topic, lock and room-entry changes. The suppression compares the displayed
   final text, with plain takes excluded, against the text the scene has
   already printed. A plain take prints no player command line and no speech
   or topic block.

6. **Puzzle prose.** Each refed puzzle's `onSolve` effect prose prints after
   the step change, in step ref order and effect order: each non-blank
   `message` text and each `set-actor-state` description under the owning
   actor's display name. No puzzle requirements, scores, effects or topic lines
   print.

7. **Remaining hazards.** Every hazard placed at this scene's remaining
   position, in gather order. Gather order is each rendered step's
   `refs.hazards` in ref order, then the enclosing group's `hazards` in
   declaration order, then the quest's `hazards` in declaration order, with the
   first occurrence of a duplicate ID winning. Each hazard prints `**Hazard**`
   then its effect prose: each non-blank `message` text and each
   `set-actor-state` description under the owning actor's display name. A
   hazard with no prose prints nothing. Conditions and effect metadata never
   print. Placement is computed over the rendered scenes only, and the owner is
   the step, enclosing group or quest that names the hazard:
   - `on-room-enter` prints at the owner's first rendered step whose effective
     room matches `trigger.roomId`, at its arrival block. If no rendered step
     matches, it prints at the owner's first rendered scene, at that arrival
     block.
   - `on-item-used` prints after the owner's first credited matching use
     command. If none matches, it prints at the owner's first rendered scene,
     here.
   - `on-verb`, `on-event`, `on-turn`, `on-schedule` and any unmatched trigger
     print at the owner's first rendered scene, here.

   A slice render is self-contained: a hazard whose match lies outside a
   `--step` or `--group` slice prints at the owner's first rendered scene, so
   the hazard can sit at a different scene than in the full-area render. A
   hazard is never dropped or moved outside its owner.

8. **Hints.** For each refed hint sequence, every valid level with non-blank
   text prints in authored order under `**Hint <level>**`, wrapped. No unlock
   conditions, targets or cooldowns print.

9. **Any-order note.** A multi-chain group prints the plain line
   `Chains may be completed in any order.` before its first scene, in full-area
   and `--group` renders. A `--step` render prints no note. Every valid group
   holds at least two chains, a depth violation below, so the note prints for
   every rendered group.

Reading labels are bold lead-ins and reading aids, never card copy. The mode
prints only the item field labels above, `**Action**`, `**Reply**`, `**Reply
variant <n> of <m> · <kind>**`, `**Question <n> of <m>**`, `**Explanation**`,
`**If passed**`, `**If failed**`, `**Hazard**`, `**Exit <direction>**`,
`**If blocked**`, `**Unlock nudge**` and `**Hint <level>**`, plus the
arriving-state line and the any-order note. Any other label is design metadata
and never prints.

#### What a player-facing render strips

Stripping is structural, never keyword-based. In-game prose that merely looks
meta, such as a notice, a printed form or a sign, is player-facing and stays at
its point in the sequence. A token such as `authoring`, `when:` or `correct` in
authored prose prints unchanged. Only design metadata is removed:

- `authoring:` blocks; all `When:` and `Active when:` conditions; flags and
  flag effects; entry state and exit state; trace lines; narrative points;
  spec-topic, status and teaching lines; artefact, flag, topic, node, room,
  actor, actor-state, puzzle, quiz, hazard, hint and scenery IDs;
  `Other variants at first appearance` summaries; and variant and default
  headers.
- Metadata labels and values: `Trigger:`, `When:`, `Effects:`, `Once:`,
  `Preconditions:`, `Blocked:`, `State ...:`, `Pass mark:`, `Score:`,
  `On pass:`, `On fail:`, narrative-point labels and any text from an
  `authoring:` block.
- Generated quiz answer data: `correctOptionIds`, correct-answer annotations,
  pass marks and scores.
- No heading, no `--ids` appendix and no context header naming the preceding
  step. A repeated artefact prints in full in every scene, with no pointer to
  an earlier appearance.

#### Text resolution

Conditioned text prints one text, resolved closed world against the step's
arriving facts: the first authored variant whose condition is true, otherwise
the authored default, otherwise nothing. This is the room description rule
above extended to every conditioned field the mode prints. Entity markers
(`npc`, `item` and `scenery`) in resolved text substitute the display name
only; a marker whose referenced entry does not resolve prints nothing. Topic
prompts and choose lines print as authored, mirroring the live menu, and are
not marker-resolved.

Before marker substitution, a backslash immediately before a line break becomes
one space, so hard-broken source lines reflow into one paragraph. A blank line
still starts a new paragraph. Resolved prose wraps greedily at 100 columns, and
a token longer than the width stays unsplit on its own line. No raw `${...}`
marker, ID or invented placeholder prints in resolved text, and the surrounding
authored prose stays. No variant labels, condition lists or Default labels
print.

#### Guard rule

A guard test checks the renderer's structural output, case-insensitively, for
the five tokens `authoring`, `when:`, `active when`, `sets flag` and
`narrativePoint`, and for any card identifier: artefact, area, world,
spec-topic, quest, step, question, flag, topic, node, room, actor, actor-state,
puzzle, quiz, hazard, hint or scenery ID. The fixture that test reads authors
player prose without those tokens. Elsewhere the strip stays structural, so
authored prose that contains a guard token or the word `correct` prints
unchanged. A quiz guard check asserts the absence of a generated correct-answer
annotation and `correctOptionIds` data, never a blanket absence of the word
`correct`. A room, item, scenery, actor or actor state with no display name
prints no name lead-in, and the arriving-state clue omits the room name. An ID
never substitutes.

## 9. Validation

A tenth authoring-only gate, `quest-content`, runs inside
`content:validate`. It never runs against the runtime bundle, because the
card generates nothing. Severity labels follow
[content-toolchain.md](content-toolchain.md#review-labels).

The framework card created after Gate 0 (§10) is not run through this gate
until the Pass 2 thin-card stage. While it is a framework, required root and
step fields may be missing or blank and refs stay empty; from the thin-card
stage onward the rules below apply in full.

Errors at every validated status, including `draft` once the card is fleshed
out. The `quest-content` gate owns every rule below except the topic
`strategy` shape and the plain-take shape and resolution findings, which the
shared model walk owns so the renderer and the gate agree:

- A blank `title`, root narrative field, or group, chain or step `outline`,
  or a missing or invalid `narrativePoint` value.
- A conversation topic whose `strategy` is not an object with a string
  `kind`. A scalar or list `strategy` is a shape finding naming the topic
  entry, and the shape gate owns it. Any `kind` string passes, including
  one outside the `ResponseStrategy` union.
- Depth violation: a group inside a group, a chain outside a group, a group
  with fewer than two chains, or a chain with fewer than one step.
- Narrative point order violated: along the ordered quest entries, the
  effective narrative points must not decrease (`startingPoint`, then
  `midpoint`, then `payoff`) (§2 owns inheritance and effective values). A
  chain or grouped step carrying a `narrativePoint` different from its
  inherited value is also an error.
- Among filled refs: a ref that does not resolve or resolves to the wrong
  kind for its slot, a `specTopics` ID that does not resolve, an undeclared
  `room:`, and a sequence contradiction with the cards where both artefacts
  are referenced. Sequence is judged by effective precedence, not authored
  list position alone (§2 owns precedence). A sequence contradiction is
  any consumed condition whose producing artefact is referenced by a step
  that does not effectively precede the consuming step: a puzzle `dependsOn`
  edge, a `flag-set` condition including `quiz-passed:` flags, a
  `puzzle-solved` condition, a `has-item` condition for an item granted by
  a puzzle, quiz or topic effect or asserted by a plain take, an `npc-knows`
  condition, or an
  actor-state condition. A card targeted row is attributed to the step
  referencing its carrying item (`targetedUses`), its declaring taken item
  (`targetedTakes`), or its put item or target (`targetedPuts`), matching
  the step's effective room where the row carries a `roomId`. Producers
  inside the consuming step itself, and
  producers with no step ref (earlier areas, or producers outside this
  quest's cards), are exempt. A plain take of an already-held item is still
  a producer here and for the unprovable-condition warnings below.
- A `plainTakes` field outside a step: on the quest, a group or a chain.
  The gate reports this; the renderer does not reject the card.
- A malformed `plainTakes` list or entry, including an empty list, an ID
  that does not resolve, or an ID that resolves as a non-item entry. The
  shared model walk reports these, so the renderer and this gate reject the
  same card.
- A `plainTakes` ID that is not portable, that does not appear in the same
  step's `refs.items`, or that repeats within the list. When an ID does not
  resolve to an item, only the resolution finding above is reported:
  portability, membership and duplicate checks are skipped for that ID.

Errors additionally at `reviewed` and `approved`:

- A primary-home artefact (any puzzle, quiz, hazard or hint sequence in
  the area) referenced nowhere, or referenced by more than one node.
  Counting covers
  `refs` slots and quest and group `hazards` lists (§6).
- Root `completesWith` not appearing in the final step's `refs.puzzles` or
  `refs.quizzes`.
- A missing or blank root `teaching`.
- A step with no `refs` and no effective room change from its parent.
  Movement-only steps carry their `room:` and so satisfy this by the room
  they declare.

An authored empty `quests:` list at `reviewed` or `approved` takes the
completeness errors above in full, so it fails while the area holds any
puzzle, quiz, hazard or hint sequence.

Warnings:

- An absent `quests.yaml` for an area that has cards (§3). Distinct from an
  authored empty list, which is an error case above.
- `status: draft` with unfilled refs. Draft is the framework phase (§10), so
  the reviewed-status errors on refs completeness, `completesWith`
  resolution and `teaching` warn at draft until the card is reviewed.
- A room, item, scenery, actor, actor state, topic or node not referenced
  by any step. Enrichment content legitimately sits outside the quest
  sequence, so this warns for review rather than failing.
- A root `outline` over roughly 240 characters, or a group, chain or step
  `outline` over roughly 120 characters.
- A quest whose steps never tag a `midpoint` beat, or whose final step is
  not tagged `payoff`.
- A puzzle step with no effectively earlier step in the quest referencing
  an item, topic, room or scenery artefact (§2 owns precedence). The clue
  route trace (§6) is missing, and the puzzle card's own `authoring.clues`
  remains the N6 proof.
- An unprovable condition at a genuine site: a negated traced atom with no
  producer anywhere in the quest trace, a `has-item` provable only by a
  `transfer-item` effect and never by a traced grant, or a
  `counter-at-least` with no traced settlement. Plain takes are producers
  in this analysis like any other source, so they can silence a `has-item`
  warning.

## 10. Authoring workflow

Authoring runs outline-first. The area's `quests.yaml` is its first card: the
editor creates it as a framework immediately after Gate 0 approval and before
the design stages, then fleshes it out at Pass 2. The three states match the
card `status`:

1. **Framework (`draft`).** Immediately after Gate 0 approval, before design
   stage 1, create `quests.yaml` using the `quest-writing` skill. Write the
   root arc fields in order (`title`, `premise`, `goal`, `outline`,
   `startingPoint`, `midpoint`, `payoff`) and a loose group, chain and step
   outline with `id`, terse `outline`, `narrativePoint` where §5 requires it,
   and a per-node `room` where the opening room and beats are already known.
   Leave `refs` empty, and leave the root `room`, `specTopics`, `teaching` and
   `completesWith` absent until the design stages pin them. The framework is
   not run through `content:validate`; it grounds design-stage ideation and
   writer briefs in the intended arc and subplots. The topic file remains the
   zone design record through the design stages and is retired when the card is
   fleshed out
   ([content-design skill](../../.agents/skills/content-design/SKILL.md#topic-file-lifecycle)).
   For an existing area, derive the framework from the accepted cards and the
   walkthrough trace.
2. **Fleshed out (`reviewed`).** At Pass 2, after the other thin cards exist,
   fill the root `room`, `specTopics`, `teaching` and `completesWith`, and
   fill `refs` per step from the cards. Set `status: reviewed` and run
   `content:validate`; validation starts at this stage and the gate's
   reviewed-status errors apply. The card joins the other thin cards in the
   Pass 3 design review, and the topic file is deleted in the same slice as
   the design moves into the cards' `authoring:` blocks. Briefs for kind
   writers carry the rendered sections for their steps plus the root fields,
   never the whole area render.
3. **Approved (`approved`).** All three content reviewers pass on the rendered
   trace and the cards. Any later change to a root field, a step outline or
   a ref reopens the affected node for focused review.

Writer briefs quote the rendered step sections. At the framework stage they
quote the root arc and subplot outlines. A premise or step outline that
cannot be written faithfully — because fulfilling it would break a named rule
such as N6 reachability, contradict a pinned profile or voice, or only work by
weakening the outline — is a design blocker, not a writing problem. The
writer returns `BLOCKED: <step id> cannot be fulfilled because <evidence> —
needs content-editor`, citing the rendered section, and does not shoehorn the
writing or silently soften the outline. The editor reopens the owning design
stage, revises the pin and re-briefs. Difficulty alone is not a blocker: the
BLOCKED note must show the attempted mapping from premise to artefacts.

Existing areas are backfilled from their cards and walkthrough traces,
framework first. Backfill order is per area: an area must carry a
`quests.yaml` before it is next accepted or materially changed, and new
areas create the file after Gate 0 as the framework. A `quests.yaml` for an
area with a trivial sequence is a single-step quest. An area with no quest
line carries an empty `quests:` list, and the completeness gate then
guarantees the claim by failing on any puzzle, quiz, hazard or hint sequence
not referenced by any step.
