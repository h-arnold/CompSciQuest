---
type: "query"
date: "2026-12-06T11:31:34.598128+00:00"
question: "Where are the .entity-npc/.entity-item CSS rules?"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["EntityMarkerStyle,entityMarkerStyles()"]
---

# Q: Where are the .entity-npc/.entity-item CSS rules?

## Answer

Not graph nodes; they live in src/ui/style.css L276-291 (shared accent+italic, npc weight 700, dark underline). The code graph surfaces the e2e reader (EntityMarkerStyle, entityMarkerStyles in e2e/dark-emphasis-helpers.ts) and spec but no CSS rule nodes.

## Outcome

- Signal: corrected

## Source Nodes

- EntityMarkerStyle,entityMarkerStyles()