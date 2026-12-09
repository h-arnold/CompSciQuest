---
type: "query"
date: "2026-12-09T14:26:13.395086+00:00"
question: "does aliasFindings build its own owner list?"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["aliasFindings", "aliasOwners"]
---

# Q: does aliasFindings build its own owner list?

## Answer

No: tools/content/gates/aliases.ts calls src/content/validateContent.ts::aliasOwners, the same owner list as boot; card paths stay a parallel index-aligned list.

## Outcome

- Signal: corrected

## Source Nodes

- aliasFindings
- aliasOwners