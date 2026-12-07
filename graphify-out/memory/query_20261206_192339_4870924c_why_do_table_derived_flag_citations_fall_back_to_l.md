---
type: "query"
date: "2026-12-06T19:23:39.048880+00:00"
question: "Why do table-derived flag citations fall back to L1 when a put row omits itemId?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["tableLines(),rowsOf(),tableSources()"]
---

# Q: Why do table-derived flag citations fall back to L1 when a put row omits itemId?

## Answer

tableLines() in tools/content/graph/tables.ts collects itemId: lines from interactionTablesText and returns them only when the count equals rowsOf() rows; a wildcard put row has no itemId line, so the count differs, tableLines returns [], and every flag node cites L1. The regression fixture tableSourcesWithWildcardPut() and IG-33 pin that item-bearing rows keep their lines.

## Outcome

- Signal: useful

## Source Nodes

- tableLines(),rowsOf(),tableSources()