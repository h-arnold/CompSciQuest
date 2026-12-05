---
type: "query"
date: "2026-12-05T08:11:19.808206+00:00"
question: "Where should the W7C-26 conversation note be added to grouped help?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["helpText(),groupLines(),HelpGroup,GROUP_ORDER,COMMAND_TABLE,READING_THE_ROOM,SAVE_ACTIONS"]
---

# Q: Where should the W7C-26 conversation note be added to grouped help?

## Answer

Add CONVERSATION_TOPIC_NOTE beside READING_THE_ROOM and SAVE_ACTIONS and append it to groupLines('People') after the computed command lines; helpText() and COMMAND_TABLE stay unchanged.

## Outcome

- Signal: useful

## Source Nodes

- helpText(),groupLines(),HelpGroup,GROUP_ORDER,COMMAND_TABLE,READING_THE_ROOM,SAVE_ACTIONS