---
type: "query"
date: "2026-11-28T17:58:19.690610+00:00"
question: "Where do the canonical save slot API, envelope, cursor key and validation contracts live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SaveManager, buildDto(), validate(), 10. API contracts, 2. Envelope, keys and file format"]
---

# Q: Where do the canonical save slot API, envelope, cursor key and validation contracts live?

## Answer

SaveManager at src/application/SaveManager.ts owns buildDto/save/load/validate/restore and now owns saveSlot, loadSlot and slotSummaries; storage-schema.md sections 2, 9, 10, 11 and 12 own the keys, quarantine, API and invariants.

## Outcome

- Signal: useful

## Source Nodes

- SaveManager, buildDto(), validate(), 10. API contracts, 2. Envelope, keys and file format