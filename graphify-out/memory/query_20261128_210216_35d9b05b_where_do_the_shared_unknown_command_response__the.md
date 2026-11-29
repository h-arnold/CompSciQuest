---
type: "query"
date: "2026-11-28T21:02:16.031735+00:00"
question: "Where do the shared unknown-command response, the hint cooldown refusal, the out-of-quiz answer message and the sidebar topic label live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["bareAnswerCommand(),answerCommand(),resolveGameCommand(),unseenActorHandler(),HintSystem,explicitHint(),SpecTopicView,GameViewData,topicLabel(),Parser.ts"]
---

# Q: Where do the shared unknown-command response, the hint cooldown refusal, the out-of-quiz answer message and the sidebar topic label live?

## Answer

Shared command resolution in src/application/commandResolution.ts (resolveGameCommand L403, answerCommand L353, bareAnswerCommand L341); unseenActorHandler in src/core/commands/verbs/index.ts L434; hint cooldown refusal in src/core/hints/HintSystem.ts (HintSystem L13, explicitHint L136); view data in src/application/GameViewData.ts (SpecTopicView L7, GameViewData L52); topic label in src/ui/formatEvent.ts topicLabel L8.

## Outcome

- Signal: useful

## Source Nodes

- bareAnswerCommand(),answerCommand(),resolveGameCommand(),unseenActorHandler(),HintSystem,explicitHint(),SpecTopicView,GameViewData,topicLabel(),Parser.ts