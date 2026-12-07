---
type: "query"
date: "2026-12-06T07:19:51.644958+00:00"
question: "Which canonical node owns the kind value emitted by scaffoldArea() and parsed by parseCardSet() for per-area YAML scaffolds?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["scaffold.ts", "header()", "roomsScaffold()", "template()", "scaffoldArea()", "parseCardSet()", "KINDS", "loadScaffolder()", "loadSchema()", "ContentScaffold.test.ts"]
---

# Q: Which canonical node owns the kind value emitted by scaffoldArea() and parsed by parseCardSet() for per-area YAML scaffolds?

## Answer

tools/content/scaffold.ts header() writes kind: <kind>; roomsScaffold() passes area and the other groups pass the plural file-group name, so parseCardSet() reports Invalid card shape at kind. The KINDS enum in tools/content/schema.ts owns the singular values. tests/fixtures/contentToolchain.ts loadScaffolder()/loadSchema() are test seams, not competing owners.

## Outcome

- Signal: useful

## Source Nodes

- scaffold.ts
- header()
- roomsScaffold()
- template()
- scaffoldArea()
- parseCardSet()
- KINDS
- loadScaffolder()
- loadSchema()
- ContentScaffold.test.ts