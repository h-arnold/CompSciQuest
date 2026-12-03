---
type: "query"
date: "2026-12-02T22:40:17.271085+00:00"
question: "Why did flag node content_master_set cite items.ts while recording namedBy isActive, and what rule fixes provenance?"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["registerFlag()", "emitFlagNodes()", "FIELD_PRIORITY", "master-set", "content_master_set"]
---

# Q: Why did flag node content_master_set cite items.ts while recording namedBy isActive, and what rule fixes provenance?

## Answer

registerFlag fixed entryId at first registration while fields accumulated; emitFlagNodes chose namedBy by FLAG_FIELDS priority across all fields, producing a field absent from the cited entry. Fix: registerFlag now advances field and entryId together when a strictly higher-priority literal generated field names an already-known flag; emitFlagNodes uses the stored field, so namedBy always appears in the cited generated line. Verified all 65 real flag nodes pass the provenance check.

## Outcome

- Signal: corrected

## Source Nodes

- registerFlag()
- emitFlagNodes()
- FIELD_PRIORITY
- master-set
- content_master_set