---
name: area-writing
description: "Writer skill for area content: authors or revises one area's rooms.yaml card — definition, world, rooms, exits and items — through the thin, playable and enrichment passes"
---

# Area writing

The `writer` agent loads this skill to author or revise one area's
`rooms.yaml` card: the `definition`, a `worlds` entry where the area owns the
world, and the `rooms` and `items` collections. The brief names the batch and
the pass.

## Mandatory reading

Read `docs/developer/areas.md` in full before any other action. It owns every
area content and technical rule; this skill adds only workflow. Also read
`docs/content/difficulty-and-fairness.md`. The writer body's cross-cutting
reading list applies.

## Passes

- **Thin.** A structurally valid card that passes all nine gates: terse but
  real prose; real room, exit, item and topic IDs from the brief and the
  authored cards; the world declared once in the area that owns it;
  `definition.startRoomId` declared once and no `levelStart` key; every gate
  with its two discoverable clue placements named (N6); every item placed,
  `portable` by plausibility, with `authoring.useNotes` naming the action that
  sets its flag; the duck contract applied where the area teaches
  ([areas.md §3](../../../docs/developer/areas.md#the-duck-collectible)). No
  `todo` placeholder and no stub.
- **Playable.** Expand descriptions to the full
  [confirmed-pattern](../../../docs/developer/areas.md#confirmed-patterns)
  depth without changing IDs, flags, exits, clue placements, topic IDs or
  coverage.
- **Enrichment.** Examinable props and room detail only: no new gates, flags,
  puzzles, quiz content, topic IDs, scores or coverage claims. Mark new IDs
  and aliases `proposed — needs editor approval (D2)` in the return.

## Graph check

Before proposing an ID or alias, and again before finishing, query the
interaction graph: `explain "<entity>"` shows the bindings an entity already
carries, and `affected "<id>" --relation requires-flag` names what a rename
touches. The writer body owns the invariant;
[content-toolchain.md §8](../../../docs/developer/content-toolchain.md#8-interaction-graph)
owns the invocation.

## Checklist

1. Take every ID, alias and topic ID from the brief and the authored cards; a
   room with no teaching purpose is marked `navigation-only` (P1).
2. Write rooms and items before any kind that consumes their flags, so every
   flag has a producer by the time its consumer is written.
3. Draft each room description with the clue placements for its gates, then
   apply [§7 card format](../../../docs/developer/areas.md#7-card-format).
4. Run `npm run content:validate` and fix every finding in this card.
5. On a re-brief, keep clue and telegraph strings byte-identical and keep alias
   identity scoped: world-scope names globally unique, equivalence within one
   scope
   ([application-and-ui.md §5.2](../../../docs/developer/application-and-ui.md#52-verb-table-and-handler-signature)).

## Definition of done

[areas.md §9.1](../../../docs/developer/areas.md#91-definition-of-done). The
report names the card path, room and topic IDs, flagged assumptions and every
proposed extra item with its ID, aliases and `portable` value.
