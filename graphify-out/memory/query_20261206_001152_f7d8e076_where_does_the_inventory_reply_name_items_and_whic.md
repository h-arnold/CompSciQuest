---
type: "query"
date: "2026-12-06T00:11:52.031702+00:00"
question: "Where does the inventory reply name items and which helper owns the display article?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["withArticle()"]
---

# Q: Where does the inventory reply name items and which helper owns the display article?

## Answer

inventoryHandler() at src/core/commands/verbs/index.ts L457 joins carried names; fixed to wrap resolved catalogue names in withArticle() (src/core/displayNames.ts L48) while keeping the unresolved-ID fallback raw. Single canonical withArticle; no duplication. Bypass leads found: hard-coded 'The/the' prefixes at verbs/index.ts L138, L217, L232 (pre-existing, outside slice).

## Outcome

- Signal: useful

## Source Nodes

- withArticle()