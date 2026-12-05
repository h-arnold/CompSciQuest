---
type: "query"
date: "2026-12-05T07:23:42.833899+00:00"
question: "Which canonical nodes own the ask/tell talk-to alias and actor-before-about resolution?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["COMMAND_TABLE talkToCommand singleIdCommand targetedCommand selectTopic"]
---

# Q: Which canonical nodes own the ask/tell talk-to alias and actor-before-about resolution?

## Answer

COMMAND_TABLE owns the ask/tell aliases; talkToCommand() in application/commandResolution.ts owns the actor-before-about split and actors.getById guard; singleIdCommand() no longer owns talk-to; selectTopic()/TopicMenu remain the only topic-selection surface.

## Outcome

- Signal: useful

## Source Nodes

- COMMAND_TABLE talkToCommand singleIdCommand targetedCommand selectTopic