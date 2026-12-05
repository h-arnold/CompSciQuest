---
type: "query"
date: "2026-12-05T22:57:43.364010+00:00"
question: "Where is the Reading the room / help legend owned, and where to add exit-direction and lock-state conventions?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["CommandTable.ts,READING_THE_ROOM,helpText(),HelpPanel.ts,CommandTableModule"]
---

# Q: Where is the Reading the room / help legend owned, and where to add exit-direction and lock-state conventions?

## Answer

CommandTable.ts owns READING_THE_ROOM (loc L145) and helpText() (L206); HelpPanel.ts renders help. Add bullets to READING_THE_ROOM array; helpText() derives output. GroupedHelp/HelpOutput tests pin existing 4 bullets but not total count.

## Outcome

- Signal: useful

## Source Nodes

- CommandTable.ts,READING_THE_ROOM,helpText(),HelpPanel.ts,CommandTableModule