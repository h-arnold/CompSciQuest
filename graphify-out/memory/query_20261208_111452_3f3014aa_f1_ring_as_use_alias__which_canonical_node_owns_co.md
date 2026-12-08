---
type: "query"
date: "2026-12-08T11:14:52.989200+00:00"
question: "F1 ring as use alias: which canonical node owns COMMAND_TABLE aliases and parser single aliases?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["COMMAND_TABLE", "SINGLE_ALIASES", "helpText()", "useHandler()", "CommandTable.ts"]
---

# Q: F1 ring as use alias: which canonical node owns COMMAND_TABLE aliases and parser single aliases?

## Answer

COMMAND_TABLE in src/core/commands/CommandTable.ts L21 (use entry L55-60) is the sole owner of use aliases ['calibrate','ring','turn']; Parser.ts SINGLE_ALIASES L73 and helpText() L208 derive from it, so adding 'ring' to the table alone routes ring hand bell / ring bell to the existing useHandler path.

## Outcome

- Signal: useful

## Source Nodes

- COMMAND_TABLE
- SINGLE_ALIASES
- helpText()
- useHandler()
- CommandTable.ts