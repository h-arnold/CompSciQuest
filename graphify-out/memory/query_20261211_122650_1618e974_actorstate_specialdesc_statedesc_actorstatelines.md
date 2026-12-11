---
type: "query"
date: "2026-12-11T12:26:50.953891+00:00"
question: "ActorState specialDesc stateDesc actorStateLines"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ActorState", "actorStateLines", "slotLabel", "retiredAliasFindings", "cardFindings", "referenceLabel"]
---

# Q: ActorState specialDesc stateDesc actorStateLines

## Answer

ActorState src/core/npcs/ActorState.ts L4 is sole canonical shape; actorStateLines tools/content/render/artefacts/actors-topics.ts L41 prints stateDesc only after slice; slotLabel labels.ts L42 fallback stateDesc->id; retiredSpecialDescFindings findings.ts L324 follows retiredAliasFindings L299 precedent, wired in cardFindings. No duplicate ActorState definition.

## Outcome

- Signal: useful

## Source Nodes

- ActorState
- actorStateLines
- slotLabel
- retiredAliasFindings
- cardFindings
- referenceLabel