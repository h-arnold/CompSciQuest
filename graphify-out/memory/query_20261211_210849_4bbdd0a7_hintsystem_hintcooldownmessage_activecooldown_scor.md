---
type: "query"
date: "2026-12-11T21:08:49.090942+00:00"
question: "HintSystem hintCooldownMessage activeCooldown scorePenalty HintLevel checkHint penaltyFindings"
contributor: "graphify"
outcome: "useful"
source_nodes: ["HintSystem", "hintCooldownMessage", "activeCooldown", "HintLevel", "checkHint", "penaltyFindings"]
---

# Q: HintSystem hintCooldownMessage activeCooldown scorePenalty HintLevel checkHint penaltyFindings

## Answer

P-05/P-06 implemented: penaltyFindings() in tools/content/gates/hint.ts now checks per-level scorePenalty (absent/0 pass, else one hint-content finding per level, sequence-level ignored); activeCooldown() in src/core/hints/HintSystem.ts returns cooldownTurns-(turn-lastShownTurn) while blocked and hintCooldownMessage(remainingTurns) names max(1,remaining-1) ordinary commands. No duplicate canonical node, no bypass: hintCooldownMessage sole caller is sequenceReply; scorePenalty runtime read in EffectApplier is the legitimate HintLevel consumer, distinct from the tools gate. Graph update: no new hub, no import cycles.

## Outcome

- Signal: useful

## Source Nodes

- HintSystem
- hintCooldownMessage
- activeCooldown
- HintLevel
- checkHint
- penaltyFindings