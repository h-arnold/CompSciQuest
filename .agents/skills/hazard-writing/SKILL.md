---
name: hazard-writing
description: 'Writer skill for hazard content: telegraphed, bounded life-loss hazards as a hazards.yaml card, through thin, playable and enrichment passes'
---

# Hazard writing

Authors the `hazards.yaml` card for one area: declarative, telegraphed life
loss — traps and penalties, never puzzles and never quiz combat. The brief
names the batch, the pass, the output path and the pinned hazard selection.

## Mandatory reading

Read `docs/developer/hazards.md` in full before any other action; it owns
every hazard content and technical rule, and this skill adds only workflow.
Also read `docs/developer/shared-rules.md` §3–§5. The writer body's
cross-cutting reading list applies.

## Passes

- **Thin.** A structurally valid card that passes every gate: a telegraph
  clue recorded in `authoring.telegraph` and placed where the player reads it
  before the trigger can fire (H1); counterplay — a disarm flag or an
  avoidable action inferable from the warning (H1a); harm bounded to
  `message`, `change-lives` with `delta: -1`, `move-player` to
  `definition.startRoomId` and level-local `set-flag` resets (H1b);
  `trigger` and `when` from the shared unions; `once` or `cooldownTurns`
  bounding a repeatable hazard; `schedule` only for a fuse the brief declares
  and names a room for. No `todo` placeholder and no stub.
- **Playable.** Expand the telegraph and failure prose to full N4/N5 depth
  without changing IDs, flags, triggers or effects.
- **Enrichment.** Texture only: no new hazards, triggers, flags, scores or
  coverage claims. New IDs are marked
  `proposed — needs editor approval (D2)` in the return.

## Graph check

Query the interaction graph before proposing an ID or alias and before
finishing; [content-toolchain.md §8](../../../docs/developer/content-toolchain.md#8-interaction-graph)
owns the invocation, and the writer body owns the general check. For this
kind: `requires-room` edges show where the trigger can fire — a trigger room
with no path from the area's start room is unreachable content, and a hazard
flag with no setter is a soft-lock candidate; both are findings, not
assumptions.

## Checklist

1. Take hazard IDs, triggers and the telegraph placement from the brief and
   the authored cards.
2. Write the warning first, then the failure text that points back to it.
3. Design counterplay and bound the harm
   ([Write the hazard first](../../../docs/developer/hazards.md#write-the-hazard-first)).
4. Write the card in
   [hazards.md §7](../../../docs/developer/hazards.md#7-card-format) format
   and confirm the level-start room exists.
5. Run `npm run content:validate` (the `hazard-content` gate) and fix every
   finding in this card.

## Definition of done

Follow
[hazards.md §9.1](../../../docs/developer/hazards.md#91-definition-of-done).
The report names the card path, hazard IDs, triggers and flagged assumptions.
