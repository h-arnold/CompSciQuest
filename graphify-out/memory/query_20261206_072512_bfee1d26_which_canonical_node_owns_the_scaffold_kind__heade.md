---
type: "query"
date: "2026-12-06T07:25:12.021961+00:00"
question: "Which canonical node owns the scaffold kind: header and the plural file-group to schema-kind mapping?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["header()", "roomsScaffold()", "template()", "bodyFor()", "targetsFor()", "scaffoldArea()", "FILES", "RULES", "parseCardSet()", "KINDS"]
---

# Q: Which canonical node owns the scaffold kind: header and the plural file-group to schema-kind mapping?

## Answer

Expanded from graph.json node labels (12 tokens): [scaffold.ts, header(), roomsScaffold(), template(), bodyFor(), targetsFor(), scaffoldArea(), RULES, FILES, parseCardSet(), KINDS, ContentScaffold.test.ts]. Traversal cited header() at tools/content/scaffold.ts L28 (now L39 after edit), roomsScaffold() L40 (L51), template() L92 (L103), bodyFor() L101 (L112), targetsFor() L155 (L166), scaffoldArea() L168 (L179), FILES L10, RULES L20; parseCardSet() at tools/content/schema.ts L359 and KINDS L15; ContentScaffold.test.ts L1. header() is the sole writer of the emitted kind: field; KINDS owns the allowed singular values. No prior owner existed for the plural-to-singular map, so SCAFFOLD_KINDS was added in tools/content/scaffold.ts (single node at L30). NODE_TYPE_OF in tools/content/graph/types.ts L60 is a different responsibility (interaction-graph node typing), not a bypass.

## Outcome

- Signal: useful

## Source Nodes

- header()
- roomsScaffold()
- template()
- bodyFor()
- targetsFor()
- scaffoldArea()
- FILES
- RULES
- parseCardSet()
- KINDS
- SCAFFOLD_KINDS
- ContentScaffold.test.ts