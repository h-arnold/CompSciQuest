---
type: "query"
date: "2026-12-12T11:46:08.669064+00:00"
question: "Where does a repeated room print its credited row change block beside its resolved prose?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["repeatedLines()", "roomLines()", ".afterRowsForRoom()", "roomDescriptionLines()", "roomProseAttribution()"]
---

# Q: Where does a repeated room print its credited row change block beside its resolved prose?

## Answer

repeatedLines() in tools/content/render/artefacts/rooms-items.ts now appends options.roomProse.afterRowsForRoom(id) after the repeat-resolved roomDescriptionLines(), sharing the blank-line body shape with roomLines().

## Outcome

- Signal: useful

## Source Nodes

- repeatedLines()
- roomLines()
- .afterRowsForRoom()
- roomDescriptionLines()
- roomProseAttribution()