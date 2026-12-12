---
type: "query"
date: "2026-12-11T21:06:00.003878+00:00"
question: "HintSystem hintCooldownMessage activeCooldown scorePenalty HintLevel checkHint penaltyFindings"
contributor: "graphify"
outcome: "useful"
source_nodes: ["HintSystem,hintCooldownMessage(),activeCooldown(),HintLevel,penaltyFindings(),checkHint()"]
---

# Q: HintSystem hintCooldownMessage activeCooldown scorePenalty HintLevel checkHint penaltyFindings

## Answer

Canonical owners: hintCooldownMessage() and activeCooldown() in src/core/hints/HintSystem.ts (L31/L294) own cooldown refusal text/count; penaltyFindings() in tools/content/gates/hint.ts (L119) currently reads sequence-level scorePenalty while runtime HintLevel.scorePenalty is at HintSequence.ts L8. P-05/P-06 red tests pin per-level gate checks (tests/content/ContentGates.test.ts) and true remaining wait (tests/hints/CooldownCopy.test.ts).

## Outcome

- Signal: useful

## Source Nodes

- HintSystem,hintCooldownMessage(),activeCooldown(),HintLevel,penaltyFindings(),checkHint()