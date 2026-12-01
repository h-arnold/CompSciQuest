---
type: "query"
date: "2026-12-01T09:07:09.403499+00:00"
question: "Which code seams and authored hint IDs decide Weft Counter ladder selection, else plate slot wording and Warp Walk section lights?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["hintTargetId()", "explicitHint()", "sequenceForRoom()", "HintSystem", "putInteraction()", "sectionLightsText()", "ladderFixture()", "plateFixture()", "hasUniqueItemOwnership()", "seedStorage()"]
---

# Q: Which code seams and authored hint IDs decide Weft Counter ladder selection, else plate slot wording and Warp Walk section lights?

## Answer

sequenceForRoom() picks the active paused puzzle with the largest turns-since counter; hintTargetId() only accepts puzzle/hint sequence IDs; hint-weft-tally unlocks at turns-since:puzzle-seat-the-ratchet 3 and hint-bobbin-window at turns-since:puzzle-mend-the-bell 3; putInteraction() seats the else plate for 'plain rectangular slot' and 'rectangular slot'; sectionLightsText() reads five repair flags and omits the dark fragment when all five hold.

## Outcome

- Signal: useful

## Source Nodes

- hintTargetId()
- explicitHint()
- sequenceForRoom()
- HintSystem
- putInteraction()
- sectionLightsText()
- ladderFixture()
- plateFixture()
- hasUniqueItemOwnership()
- seedStorage()