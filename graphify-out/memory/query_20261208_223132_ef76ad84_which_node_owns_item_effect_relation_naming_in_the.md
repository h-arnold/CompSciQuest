---
type: "QUERY"
date: "2026-12-08T22:31:32.763076+00:00"
question: "Which node owns item-effect relation naming in the interaction graph?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["linksForEffect()", "addItemEffectLink()", "edges.ts"]
---

# Q: Which node owns item-effect relation naming in the interaction graph?

## Answer

linksForEffect() in tools/content/graph/edges.ts dispatches item-moving effects through addItemEffectLink(); addItemEffectLink now takes the relation (grants-item, removes-item, transfers-item) while references-item stays for has-item conditions in linksForCondition() and topic match items in rules.ts.

## Outcome

- Signal: useful

## Source Nodes

- linksForEffect()
- addItemEffectLink()
- edges.ts