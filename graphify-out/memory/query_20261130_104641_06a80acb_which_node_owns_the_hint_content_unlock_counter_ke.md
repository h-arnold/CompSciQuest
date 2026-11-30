---
type: "query"
date: "2026-11-30T10:46:41.091239+00:00"
question: "Which node owns the hint-content unlock counter-key validation and is there an existing collector for nested any/all counter-at-least keys?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["UNLOCK_PREFIXES,levelFindings(),checkHint(),Condition,asText(),asObjectArray(),asRecord(),finding(),isConditionMet()"]
---

# Q: Which node owns the hint-content unlock counter-key validation and is there an existing collector for nested any/all counter-at-least keys?

## Answer

UNLOCK_PREFIXES and levelFindings() in tools/content/gates/hint.ts own the gate; ConditionEvaluator's any/all traversal is canonical for evaluation. No existing gate-level collector of counter keys was found, so a private recursive unlockCounterKeys() helper in hint.ts reuses asRecord/asObjectArray/asText and leaves other gates untouched.

## Outcome

- Signal: useful

## Source Nodes

- UNLOCK_PREFIXES,levelFindings(),checkHint(),Condition,asText(),asObjectArray(),asRecord(),finding(),isConditionMet()