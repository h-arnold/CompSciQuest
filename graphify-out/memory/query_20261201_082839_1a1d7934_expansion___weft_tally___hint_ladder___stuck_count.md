---
type: "query"
date: "2026-12-01T08:28:39.206612+00:00"
question: "EXPANSION: 'Weft Tally' 'hint ladder' 'stuck counter' authoredHintText() 'hints-shown' weftCounter cooldown refusal"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ladderFixture", "explicitHint", "activeCooldown", "hintCooldownMessage"]
---

# Q: EXPANSION: 'Weft Tally' 'hint ladder' 'stuck counter' authoredHintText() 'hints-shown' weftCounter cooldown refusal

## Answer

Weft Counter ladder contracts live in tests/hints/PatternMillHintLadder.test.ts ladderFixture(); threshold 3 unlocks hint-weft-tally level 1, threshold 1 waits, second hint inside cooldown is refused by HintSystem explicitHint().

## Outcome

- Signal: useful

## Source Nodes

- ladderFixture
- explicitHint
- activeCooldown
- hintCooldownMessage