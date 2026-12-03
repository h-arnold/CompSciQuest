---
type: "query"
date: "2026-12-02T22:35:51.976020+00:00"
question: "Regression round 1: which canonical nodes own the interaction-graph flag provenance mismatch where metadata.namedBy disagrees with source_file/source_location (for example content_master_set at items.ts L8 with namedBy isActive)?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["master-set,content_master_set,emitFlagNodes(),FLAG_FIELDS,buildLineIndex(),emitInteractionGraph()"]
---

# Q: Regression round 1: which canonical nodes own the interaction-graph flag provenance mismatch where metadata.namedBy disagrees with source_file/source_location (for example content_master_set at items.ts L8 with namedBy isActive)?

## Answer

In the interaction graph, master-set is a flag node at src/content/authored/items.ts L8 (content_master_set) while namedBy 'isActive' names src/content/authored/conversation-topics.ts L41 (content_topic_engineer_master_set_complete). The implementation owner in the codebase graph is emitFlagNodes() at tools/content/graph/nodes.ts:L160, which picks namedBy from FLAG_FIELDS (tools/content/graph/types.ts:L76) but takes location from context.index[info.entryId], the first registration. buildLineIndex() at tools/content/emit.ts:L75 and emitInteractionGraph() at tools/content/graph.ts:L34 are the surrounding seams.

## Outcome

- Signal: useful

## Source Nodes

- master-set,content_master_set,emitFlagNodes(),FLAG_FIELDS,buildLineIndex(),emitInteractionGraph()