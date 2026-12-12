---
type: "query"
date: "2026-12-12T12:13:10.822312+00:00"
question: "Where does a repeated room body lose the blank line before a following refs.rooms room lead-in?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["repeatedLines()", "roomLines()", "artefactBlock()", "normalizeLines()", "roomDescriptionLines()", ".afterRowsForRoom()"]
---

# Q: Where does a repeated room body lose the blank line before a following refs.rooms room lead-in?

## Answer

repeatedLines() in tools/content/render/artefacts/rooms-items.ts builds body = [...description, '', ...rowChanges]; when rowChanges trail, no trailing blank is appended, artefactBlock() joins room entries with no separator and normalizeLines() does not blank bold lead-ins. roomLines() mirrors the required trailing blank at line 118. Description-only repeats already end with '' from the separator before an empty rowChanges. Red tests: tests/content/QuestRenderRoomRepeat.test.ts multi-room cases.

## Outcome

- Signal: useful

## Source Nodes

- repeatedLines()
- roomLines()
- artefactBlock()
- normalizeLines()
- roomDescriptionLines()
- .afterRowsForRoom()