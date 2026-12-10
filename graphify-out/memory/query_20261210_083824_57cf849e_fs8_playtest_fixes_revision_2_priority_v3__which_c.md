---
type: "query"
date: "2026-12-10T08:38:24.867219+00:00"
question: "fs8-playtest-fixes revision 2 priority v3: which canonical node owns CommandReferenceView cap priority for open/close above carried"
contributor: "graphify"
outcome: "useful"
source_nodes: ["commandReferenceView()", "ReferenceCandidateGroups", "CommandReferenceView"]
---

# Q: fs8-playtest-fixes revision 2 priority v3: which canonical node owns CommandReferenceView cap priority for open/close above carried

## Answer

commandReferenceView() in src/application/game/viewBuilders.ts (cappedReferenceView, ReferenceCandidateGroups) is canonical for the six-entry cap priority; render groups Talking/Here/Carrying unchanged in same function. V3 order Talking > puts > open/close visible > carried > remaining visible > Here core is pinned by FS8-22/FS8-29 tests against this builder seam.

## Outcome

- Signal: useful

## Source Nodes

- commandReferenceView()
- ReferenceCandidateGroups
- CommandReferenceView