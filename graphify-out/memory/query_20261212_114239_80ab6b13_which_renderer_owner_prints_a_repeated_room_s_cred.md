---
type: "query"
date: "2026-12-12T11:42:39.025193+00:00"
question: "Which renderer owner prints a repeated room's credited row change block, and where is its step-block suppression?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["repeatedLines()", "roomLines()", ".afterRowsForRoom()", "roomProseAttribution()"]
---

# Q: Which renderer owner prints a repeated room's credited row change block, and where is its step-block suppression?

## Answer

repeatedLines() in tools/content/render/artefacts/rooms-items.ts:214 prints only the pointer and resolved prose; it never calls options.roomProse.afterRowsForRoom(id), so afterStep() in roomProse.ts emits the after-row text as a step block. Canonical owner: repeatedLines() tools/content/render/artefacts/rooms-items.ts:214. Test pin: QuestRenderRoomRepeat.test.ts RS-08/RS-12 repeatRowQuest.

## Outcome

- Signal: useful

## Source Nodes

- repeatedLines()
- roomLines()
- .afterRowsForRoom()
- roomProseAttribution()