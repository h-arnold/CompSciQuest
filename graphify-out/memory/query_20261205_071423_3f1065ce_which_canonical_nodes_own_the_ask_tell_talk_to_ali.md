---
type: "query"
date: "2026-12-05T07:14:23.625126+00:00"
question: "Which canonical nodes own the ask/tell talk-to aliases, the read examine alias and engine player-facing punctuation?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["COMMAND_TABLE,resolveGameCommand,helpText,ScorePanel,formatEvent,repeatedUseReply,unlockHandler,takeHandler"]
---

# Q: Which canonical nodes own the ask/tell talk-to aliases, the read examine alias and engine player-facing punctuation?

## Answer

COMMAND_TABLE owns the aliases and help copy, resolveGameCommand owns actor/about resolution, helpText renders help, ScorePanel and formatEvent render status punctuation, and repeatedUseReply, unlockHandler and takeHandler own interaction copy.

## Outcome

- Signal: useful

## Source Nodes

- COMMAND_TABLE,resolveGameCommand,helpText,ScorePanel,formatEvent,repeatedUseReply,unlockHandler,takeHandler