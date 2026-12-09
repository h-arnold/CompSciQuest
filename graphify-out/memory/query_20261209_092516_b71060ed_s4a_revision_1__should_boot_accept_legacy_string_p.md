---
type: "query"
date: "2026-12-09T09:25:16.165055+00:00"
question: "S4a revision 1: should boot accept legacy string problems and should sharedFindings subtract alias-gate messages?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ContentProblem", "validateContent", "sharedFindings", "scopedAliasProblems", "aliasFindings"]
---

# Q: S4a revision 1: should boot accept legacy string problems and should sharedFindings subtract alias-gate messages?

## Answer

No compatibility union in src/main.ts: the injected validate dependency is typed as returning readonly ContentProblem[] and boot reads level/message directly. sharedFindings() in tools/content/adapt.ts recomputes the scopedAliasProblems() messages for the same bundle and subtracts them from the boot copy, exactly like shape and condition problems, so one alias defect yields one content-ids finding.

## Outcome

- Signal: useful

## Source Nodes

- ContentProblem
- validateContent
- sharedFindings
- scopedAliasProblems
- aliasFindings