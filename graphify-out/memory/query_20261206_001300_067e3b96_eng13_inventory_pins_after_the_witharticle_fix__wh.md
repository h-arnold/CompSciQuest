---
type: "query"
date: "2026-12-06T00:13:00.865659+00:00"
question: "ENG13 inventory pins after the withArticle fix: what does the inventory reply print for resolved and unresolved items?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["inventoryHandler()", "withArticle()", "LEADING_ARTICLES"]
---

# Q: ENG13 inventory pins after the withArticle fix: what does the inventory reply print for resolved and unresolved items?

## Answer

inventoryHandler (src/core/commands/verbs/index.ts L457) wraps resolved catalogue names in withArticle (src/core/displayNames.ts L48, 'the ' unless block capitals per LEADING_ARTICLES/isBlockCapitals rules); unresolved IDs fall back raw with no article. ENG13 pins in tests/turn/Inventory.test.ts updated accordingly.

## Outcome

- Signal: useful

## Source Nodes

- inventoryHandler()
- withArticle()
- LEADING_ARTICLES