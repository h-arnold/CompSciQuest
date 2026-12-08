---
type: "query"
date: "2026-12-08T11:18:07.526412+00:00"
question: "F1 test-comment fix: which canonical node owns COMMAND_TABLE SINGLE_ALIASES ring alias?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["COMMAND_TABLE", "SINGLE_ALIASES", "CommandTable.ts", "RingAlias.test.ts"]
---

# Q: F1 test-comment fix: which canonical node owns COMMAND_TABLE SINGLE_ALIASES ring alias?

## Answer

COMMAND_TABLE in src/core/commands/CommandTable.ts L58 declares ring as a use alias; SINGLE_ALIASES derives from it. RingAlias.test.ts header no longer claims alias absent/red.

## Outcome

- Signal: useful

## Source Nodes

- COMMAND_TABLE
- SINGLE_ALIASES
- CommandTable.ts
- RingAlias.test.ts