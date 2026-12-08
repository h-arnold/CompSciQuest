---
type: "query"
date: "2026-12-08T11:10:29.348891+00:00"
question: "F1 ring as use alias: which canonical node owns COMMAND_TABLE aliases and parser single aliases?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["COMMAND_TABLE,SINGLE_ALIASES,MULTIWORD_ALIASES,helpText(),useHandler()"]
---

# Q: F1 ring as use alias: which canonical node owns COMMAND_TABLE aliases and parser single aliases?

## Answer

COMMAND_TABLE (src/core/commands/CommandTable.ts L21) is canonical for verb aliases and helpText() (L208); SINGLE_ALIASES/MULTIWORD_ALIASES in Parser.ts (L73/L31) derive from it; useHandler() in itemHandlers.ts L148 handles resolved use commands. Adding ring to the use entry aliases makes parse/resolve/help agree. Pinned red by tests/parser/RingAlias.test.ts (F1).

## Outcome

- Signal: useful

## Source Nodes

- COMMAND_TABLE,SINGLE_ALIASES,MULTIWORD_ALIASES,helpText(),useHandler()