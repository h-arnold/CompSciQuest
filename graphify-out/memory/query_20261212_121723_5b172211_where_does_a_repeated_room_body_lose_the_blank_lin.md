---
type: "query"
date: "2026-12-12T12:17:23.923336+00:00"
question: "Where does a repeated room body lose the blank line before a later refs.rooms room?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["repeatedLines()", "roomLines()", "artefactBlock()", "normalizeLines()", ".afterRowsForRoom()"]
---

# Q: Where does a repeated room body lose the blank line before a later refs.rooms room?

## Answer

repeatedLines() in tools/content/render/artefacts/rooms-items.ts pushes body without a trailing blank, unlike roomLines(); artefactBlock() concatenates room entries with no separator and normalizeLines() only blanks headings. Fixed by appending one blank after a non-empty repeat body, mirroring the first-appearance body.

## Outcome

- Signal: useful

## Source Nodes

- repeatedLines()
- roomLines()
- artefactBlock()
- normalizeLines()
- .afterRowsForRoom()