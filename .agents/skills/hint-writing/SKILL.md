---
name: hint-writing
description: 'Writer skill for hint content: escalating hint ladders as a hints.yaml card, through thin, playable and enrichment passes'
---

# Hint writing

Authors the `hints.yaml` card for one area: the `hintSequences` collection.
Ladders escalate in levels and unlock on evidence the player is stuck; a
ladder is designed last, after the puzzle it targets is pinned. The brief
names the batch, the pass, the output path and each ladder's stalled step.

## Mandatory reading

Read `docs/developer/hints.md` in full before any other action; it owns every
hint content and technical rule, and this skill adds only workflow. Also read
`docs/developer/shared-rules.md` §3 and
`docs/content/difficulty-and-fairness.md`. The writer body's cross-cutting
reading list applies.

## Passes

- **Thin.** A structurally valid card that passes every gate: 2–4 levels per
  sequence that escalate nudge → structure → procedure, each strictly less
  revealing than the next and none revealing the answer (H2); `targets`
  including at least one spec topic ID plus the puzzle or quiz ID (H2a);
  unlock keys only from `hints-shown:<hintId>`, `failed-attempts:<quizId>` or
  `turns-since:<puzzleId>`, each with a producing card named (H3);
  `cooldownTurns` for explicit requests; `autoOfferAfter` only where genuine
  stuck evidence exists; `scorePenalty` omitted unless the brief opts in.
  Terse rungs, no `todo` placeholder and no stub.
- **Playable.** Expand rung prose to full H2 depth without changing IDs,
  targets, unlock keys, thresholds or the level count.
- **Enrichment.** Texture only: no new ladders, levels, targets, unlock keys,
  scores or coverage claims. New IDs are marked
  `proposed — needs editor approval (D2)` in the return.

## Graph check

Query the interaction graph before proposing an ID or alias and before
finishing; [content-toolchain.md §8](../../../docs/developer/content-toolchain.md#8-interaction-graph)
owns the invocation, and the writer body owns the general check. For this
kind: every `targets` entry must resolve to a node the graph carries, and a
puzzle or quiz with no `targets` edge from a hint sequence is an unwired aid —
flag it in the return rather than leaving it silent.

## Checklist

1. Name the stalled step each ladder addresses: the goal, the obstacle and
   the likely misconception
   ([Write the ladder first](../../../docs/developer/hints.md#write-the-ladder-first)).
2. Take hint, target and counter keys from the brief and the authored cards;
   a counter with no producing card is a blocker for the editor.
3. Write the card in
   [hints.md §6](../../../docs/developer/hints.md#6-card-format) format: no
   HTML, no emphasis, plain textContent-safe prose.
4. Read each ladder in order and confirm no level gives the answer away.
5. Run `npm run content:validate` (the `hint-content` gate) and fix every
   finding in this card.

## Definition of done

Follow [hints.md §8.1](../../../docs/developer/hints.md#81-definition-of-done).
The report includes the fairness check for each ladder.
