---
type: "query"
date: "2026-12-09T07:50:33.239273+00:00"
question: "Where are levelled findings owned for scoped alias shadow warnings across the content gate, CLI and boot?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["scopedAliasProblems", "aliasFindings", "aliasProblems", "validateContent", "Finding", "finding", "buildCatalogues", "validateCommand"]
---

# Q: Where are levelled findings owned for scoped alias shadow warnings across the content gate, CLI and boot?

## Answer

scopedAliasProblems() in src/core/commands/NameScoping.ts is the one alias rule; aliasFindings() (tools/content/gates/contentIds.ts L114) is the gate consumer and aliasProblems()/validateContent() (src/content/validateContent.ts L381/L562) the boot consumer. Finding/finding() own the optional level, buildCatalogues().ok and validateCommand().exitCode count errors only, and boot (src/main.ts bootstrap) must log warnings and throw only on errors.

## Outcome

- Signal: useful

## Source Nodes

- scopedAliasProblems
- aliasFindings
- aliasProblems
- validateContent
- Finding
- finding
- buildCatalogues
- validateCommand