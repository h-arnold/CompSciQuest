---
type: "query"
date: "2026-12-09T08:18:42.961859+00:00"
question: "S4a levelled findings: where do the alias shadow warning and undeclared room error live, and how do gate, CLI and boot read the level?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["scopedAliasProblems", "aliasFindings", "aliasProblems", "validateContent", "Finding", "finding", "validateCommand", "buildCatalogues"]
---

# Q: S4a levelled findings: where do the alias shadow warning and undeclared room error live, and how do gate, CLI and boot read the level?

## Answer

scopedAliasProblems() in src/core/commands/NameScoping.ts is the one alias rule and now takes declared roomIds plus AliasOwner.id. aliasFindings() (tools/content/gates/contentIds.ts) and aliasProblems()/validateContent() (src/content/validateContent.ts) are the two consumers; Finding/finding() carry the optional level, validateCommand().exitCode, buildCatalogues().ok and the CLI finding lines count errors only, and src/main.ts bootstrap logs warnings and throws on errors.

## Outcome

- Signal: useful

## Source Nodes

- scopedAliasProblems
- aliasFindings
- aliasProblems
- validateContent
- Finding
- finding
- validateCommand
- buildCatalogues