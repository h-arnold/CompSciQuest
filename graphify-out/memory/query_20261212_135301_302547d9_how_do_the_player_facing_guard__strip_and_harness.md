---
type: "query"
date: "2026-12-12T13:53:01.185195+00:00"
question: "How do the player-facing guard, strip and harness tests locate the quest renderer output contract?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["renderDocument(), artefactBlock(), artefactLines(), variantLines(), boldArtefactIdOf(), sectionOf(), substituteMarkers(), markerName()"]
---

# Q: How do the player-facing guard, strip and harness tests locate the quest renderer output contract?

## Answer

Guard/strip tests drive runCli(['render', area, '--player-facing']) with MemoryContentIo and assert against renderDocument() output; the harness fix adds Hint to FIELD_LABELS so boldArtefactIdOf() and sectionOf() treat **Hint** as structural prose.

## Outcome

- Signal: useful

## Source Nodes

- renderDocument(), artefactBlock(), artefactLines(), variantLines(), boldArtefactIdOf(), sectionOf(), substituteMarkers(), markerName()