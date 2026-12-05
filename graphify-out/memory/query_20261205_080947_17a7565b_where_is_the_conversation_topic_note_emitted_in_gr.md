---
type: "query"
date: "2026-12-05T08:09:47.627186+00:00"
question: "Where is the conversation topic note emitted in grouped help?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["helpText() groupLines() GROUP_ORDER COMMAND_TABLE"]
---

# Q: Where is the conversation topic note emitted in grouped help?

## Answer

The note must be emitted by helpText() via groupLines() for the People group in src/core/commands/CommandTable.ts, appended after the People command lines and before the Progress heading.

## Outcome

- Signal: useful

## Source Nodes

- helpText() groupLines() GROUP_ORDER COMMAND_TABLE