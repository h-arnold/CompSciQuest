---
type: "query"
date: "2026-12-09T14:03:41.385543+00:00"
question: "how is alias identity kept at parity between content-ids and boot for scenery owners?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["aliasOwners", "scopedAliasProblems", "sharedFindings"]
---

# Q: how is alias identity kept at parity between content-ids and boot for scenery owners?

## Answer

src/content/validateContent.ts::aliasOwners is the shared owner list (items, actors, room scenery with the room's area); NameScoping::scopedAliasProblems is total over malformed owners and entries; tools/content/adapt.ts::sharedFindings subtracts the same messages.

## Outcome

- Signal: useful

## Source Nodes

- aliasOwners
- scopedAliasProblems
- sharedFindings