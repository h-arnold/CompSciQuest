---
type: "query"
date: "2026-12-10T18:58:05.150543+00:00"
question: "R2b revision: reconcile QR-DUP-03 actor dedupe assertion and QR-ROOT-01 spec-topic pin"
contributor: "graphify"
outcome: "useful"
source_nodes: ["specTopicLine(),DedupeRegistry,artefactLines(),aliasNames(),actorStateLines(),SpecTopic,ConversationTopic,ActorState"]
---

# Q: R2b revision: reconcile QR-DUP-03 actor dedupe assertion and QR-ROOT-01 spec-topic pin

## Answer

Scope the QR-DUP-03 no-pointer assertion to the actor sections (sectionOf(appearance, ACTOR)) and pin the expected room pointer; update the QR-ROOT-01 pin to 'Spec topic: Data types (data-types) · §1.2.1 · covered' per QR-ART-08. npm test fully green (257 files, 1767 tests).

## Outcome

- Signal: useful

## Source Nodes

- specTopicLine(),DedupeRegistry,artefactLines(),aliasNames(),actorStateLines(),SpecTopic,ConversationTopic,ActorState