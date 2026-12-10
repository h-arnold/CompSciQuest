---
type: "query"
date: "2026-12-10T12:11:39.093220+00:00"
question: "Revision 1 QR-R0-01: does a negative quests card discriminate the quests entriesShape registration?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["cardShape,entriesShape,entryShape,shapeFinding(),parseCardSet(),KINDS"]
---

# Q: Revision 1 QR-R0-01: does a negative quests card discriminate the quests entriesShape registration?

## Answer

Yes. cardShape is .passthrough(), so quests survives unregistered, but with quests: entriesShape a quests entry without id raises a shape finding at quests.0.id and a non-array quests value raises one at quests. Both name the quests path and the quest kind; without the registration both cards parse with zero findings.

## Outcome

- Signal: useful

## Source Nodes

- cardShape,entriesShape,entryShape,shapeFinding(),parseCardSet(),KINDS