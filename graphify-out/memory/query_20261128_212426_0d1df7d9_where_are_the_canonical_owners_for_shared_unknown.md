---
type: "query"
date: "2026-11-28T21:24:26.045186+00:00"
question: "Where are the canonical owners for shared unknown feedback, hint cooldown refusal, out-of-quiz answer, sidebar ward label and published topic-completion filtering?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["HANDLERS", "explicitHint()", "QuizSystem", "SpecTopicView", "renderTopic()", "areaViews()", "submit()"]
---

# Q: Where are the canonical owners for shared unknown feedback, hint cooldown refusal, out-of-quiz answer, sidebar ward label and published topic-completion filtering?

## Answer

HANDLERS lives in src/core/commands/verbs/index.ts. explicitHint() lives in src/core/hints/HintSystem.ts. QuizSystem.handle() lives in src/core/combat/QuizSystem.ts. The sidebar label is owned by SpecTopicView, Game.areaViews() and ScorePanel.renderTopic(). The publish filter lives in Game.submit(). No duplicate canonical owner was found.

## Outcome

- Signal: useful

## Source Nodes

- HANDLERS
- explicitHint()
- QuizSystem
- SpecTopicView
- renderTopic()
- areaViews()
- submit()