---
type: "query"
date: "2026-12-06T00:10:11.139839+00:00"
question: "Which node owns the inventory reply's item naming and which helper owns the display article rule?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["withArticle(),inventoryHandler(),displayNames.ts"]
---

# Q: Which node owns the inventory reply's item naming and which helper owns the display article rule?

## Answer

inventoryHandler() in src/core/commands/verbs/index.ts L457 joins raw catalogue names without the display-article helper; withArticle() in src/core/displayNames.ts L48 is the canonical article rule used by take/put/show/give (block capitals verbatim, every other name keeps 'the', never strips). QA minor glo-s5: inventory must use withArticle too.

## Outcome

- Signal: useful

## Source Nodes

- withArticle(),inventoryHandler(),displayNames.ts