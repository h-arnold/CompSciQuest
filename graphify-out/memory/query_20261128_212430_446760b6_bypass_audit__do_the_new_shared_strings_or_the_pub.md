---
type: "query"
date: "2026-11-28T21:24:30.448318+00:00"
question: "Bypass audit: do the new shared strings or the publish filter reappear outside their canonical hubs?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["UNKNOWN_COMMAND_MESSAGE", "NO_QUESTION_MESSAGE", "WARD_COMPLETE_LABEL", "submit()"]
---

# Q: Bypass audit: do the new shared strings or the publish filter reappear outside their canonical hubs?

## Answer

Grep found each new string only at its canonical constant and use site. The remaining I don't understand that line is the documented unseenActorHandler() in-room branch. ScoreTracker and formatEvent read topic-completed events without republishing or filtering them. No bypass was found.

## Outcome

- Signal: useful

## Source Nodes

- UNKNOWN_COMMAND_MESSAGE
- NO_QUESTION_MESSAGE
- WARD_COMPLETE_LABEL
- submit()