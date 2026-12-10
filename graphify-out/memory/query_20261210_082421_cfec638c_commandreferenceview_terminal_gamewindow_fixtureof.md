---
type: "query"
date: "2026-12-10T08:24:21.745725+00:00"
question: "commandReferenceView Terminal GameWindow fixtureOf visibleContainerName ConversationPanel"
contributor: "graphify"
outcome: "useful"
---

# Q: commandReferenceView Terminal GameWindow fixtureOf visibleContainerName ConversationPanel

## Answer

Canonical owners reused: commandReferenceView()/cappedReferenceView()/putReferenceEntries() in viewBuilders.ts, visibleContainerName()/fixtureOf() in shared.ts, Terminal in Terminal.ts, ConversationPanel wiring in GameWindow.ts. Added only Terminal.focus() as new seam on existing owner; no duplicate canonical node, no new hub/cycle/cross-layer edge after update.

## Outcome

- Signal: useful