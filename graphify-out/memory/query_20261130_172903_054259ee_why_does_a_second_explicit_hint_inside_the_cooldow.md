---
type: "query"
date: "2026-11-30T17:29:03.238121+00:00"
question: "Why does a second explicit hint inside the cooldown print the refusal twice in the mill threading-order context?"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["explicitHint,hintCooldownMessage,react,puzzle-activated"]
---

# Q: Why does a second explicit hint inside the cooldown print the refusal twice in the mill threading-order context?

## Answer

Game.ts phase 4 runs a second reaction pass when the first pass emits a non-message event. While puzzle-dress-the-warp is active, the puzzle system re-applies set-puzzle-active each turn and EffectApplier always emits puzzle-activated for it, so the cooldown turn's first pass carries that non-message event and the second pass re-runs the hint system, whose cooldown guard (wasShownThisTurn) only covers shown levels, not cooldown refusals. The refusal message is therefore emitted twice. Unit W7-F2 pins one refusal in a context with no active puzzle. Reported to code-lead as a minor engine wart; the browser assertion pins the refusal prefix, not the duplication.

## Outcome

- Signal: corrected

## Source Nodes

- explicitHint,hintCooldownMessage,react,puzzle-activated