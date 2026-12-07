---
type: "query"
date: "2026-12-07T16:20:41.545555+00:00"
question: "TP-S1: which canonical nodes own targetedPuts schema, adaptation into ContentBundle ItemDefinition and shape findings?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["itemShape,targetedUseShape,targetedUseEffectShape,shapeFinding(),nullFindings(),parseCardSet(),bundleOf(),ContentBundle,ItemDefinition"]
---

# Q: TP-S1: which canonical nodes own targetedPuts schema, adaptation into ContentBundle ItemDefinition and shape findings?

## Answer

itemShape/targetedUseShape/targetedUseEffectShape (tools/content/schema.ts L33-40), shapeFinding() L178 and nullFindings() L182, parseCardSet() L365; bundleOf() tools/content/adapt.ts L90; ContentBundle src/content/ContentBundle.ts L18; ItemDefinition src/content/ItemDefinition.ts L4

## Outcome

- Signal: useful

## Source Nodes

- itemShape,targetedUseShape,targetedUseEffectShape,shapeFinding(),nullFindings(),parseCardSet(),bundleOf(),ContentBundle,ItemDefinition