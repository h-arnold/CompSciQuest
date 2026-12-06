---
type: "query"
date: "2026-12-06T06:34:44.678557+00:00"
question: "Which nodes own the put and take container display lines (GLO-S5 follow-up sites)?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["putResultText(),takeHandler(),visibleContainerName(),withArticle()"]
---

# Q: Which nodes own the put and take container display lines (GLO-S5 follow-up sites)?

## Answer

putResultText() (verbs/index.ts L257) builds the put line from visibleContainerName(); takeHandler() (L364) builds the take-from-container line via visibleContainerOwner(). Both hard-code 'the' before the container name; the fix routes the container slot through withArticle() (displayNames.ts L48). Red tests live in tests/turn/TransportNameLines.test.ts (GLO-S5 put/take line tests).

## Outcome

- Signal: useful

## Source Nodes

- putResultText(),takeHandler(),visibleContainerName(),withArticle()