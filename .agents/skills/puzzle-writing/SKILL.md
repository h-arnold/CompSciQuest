---
name: puzzle-writing
description: 'Writer skill for puzzle content: action-flag puzzles and their dependency graph as a puzzles.yaml card, through thin, playable and enrichment passes'
---

# Puzzle writing

Authors the `puzzles.yaml` card for one area: the `puzzles` collection and its
dependency graph. The brief names the batch, the pass, the output path and the
pinned goals with their PDG sketch.

## Mandatory reading

Read `docs/developer/puzzles.md` in full before any other action; it owns
every puzzle content and technical rule, and this skill adds only workflow.
Also read `docs/developer/shared-rules.md` §3 and §5 and
`docs/content/difficulty-and-fairness.md`. The writer body's cross-cutting
reading list applies.

## Passes

- **Thin.** A structurally valid card that passes every gate: goal and
  blocker stated for each puzzle; `requirements` that are action-set flags
  with the producing action named and never bare `has-item`; `dependsOn` edges
  that resolve, stay acyclic and leave every puzzle reachable from a root;
  `onSolve` using only shared effects and emitting `complete-topic` when a
  `topicId` is set; at least two `authoring.clues` per puzzle with the room or
  NPC text where each appears; every `topicId` declared in
  `docs/content/spec-topics.yaml`. No `todo` placeholder and no stub.
- **Playable.** Expand clue and response prose to full N6/N7 depth without
  changing IDs, flags, dependency edges or coverage; prose references only
  ancestor plot points.
- **Enrichment.** Room and item detail only: no new flags, puzzles, topic
  IDs, scores or coverage claims. New IDs and aliases are marked
  `proposed — needs editor approval (D2)` in the return.

## Graph check

Query the interaction graph before proposing an ID or alias and before
finishing; [content-toolchain.md §8](../../../docs/developer/content-toolchain.md#8-interaction-graph)
owns the invocation, and the writer body owns the general check. For this
kind: `path "<item>" "<flag>"` proves a flag's producer chain in one query,
and walking the `depends-on` edges must reach a root — an unreachable puzzle
or a cycle is a soft-lock candidate, which is a finding, not an assumption.

## Checklist

1. Take puzzle IDs, flags, topic IDs and the PDG sketch from the brief; walk
   the graph by hand before finishing.
2. State goal, blocker, tools and clue route for each puzzle; place both clues
   before the gate is needed.
3. Name the action that sets each required flag, and keep prose to plot
   points in the puzzle's ancestor set (N7).
4. Write the card in
   [puzzles.md §7](../../../docs/developer/puzzles.md#7-card-format) format;
   set `hintSequenceId` only when a ladder exists.
5. Run `npm run content:validate` (the `puzzle-graph` and `flag-graph` gates
   fail first); fix findings in your card or return them as blockers.

## Definition of done

Follow
[puzzles.md §9.1](../../../docs/developer/puzzles.md#91-definition-of-done).
The report includes a topological solve order and the fairness check for each
puzzle.
