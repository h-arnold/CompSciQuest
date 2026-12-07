---
type: "query"
date: "2026-12-06T19:35:14.138867+00:00"
question: "How should the interaction graph pair itemId lines with table rows that have no itemId, and how should PutInteraction relate to FlagInteraction?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["PutInteraction, FlagInteraction, tableLines(), rowsOf(), anchorOf(), anchorMetadata(), emitTableFlagNodes(), InteractionGraphSources, interactionFlagsForItem()"]
---

# Q: How should the interaction graph pair itemId lines with table rows that have no itemId, and how should PutInteraction relate to FlagInteraction?

## Answer

PutInteraction is a standalone row type and FlagInteraction keeps its two item-bearing variants; interactionFlagsForItem() reads both tables structurally. In tools/content/graph/tables.ts, TableRow.itemId is optional, tableLines() aligns one itemId line per item-bearing row and returns all-undefined on a count mismatch, and emitTableFlagNodes() falls back to L1 only for rows without a line. InteractionGraphSources.putInteractions is typed PutInteraction.

## Outcome

- Signal: useful

## Source Nodes

- PutInteraction, FlagInteraction, tableLines(), rowsOf(), anchorOf(), anchorMetadata(), emitTableFlagNodes(), InteractionGraphSources, interactionFlagsForItem()