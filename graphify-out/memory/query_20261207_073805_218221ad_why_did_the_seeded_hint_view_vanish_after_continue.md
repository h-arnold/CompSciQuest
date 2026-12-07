---
type: "query"
date: "2026-12-07T07:38:05.091709+00:00"
question: "Why did the seeded hint view vanish after Continue, and how does a live explicit hint restore it?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["HintSystem", "HintPanel", "HintView", "ConditionEvaluator", "hintTargetId", "sequenceForTarget", "hintViews", "isLadderComplete", "showHint", "puzzle-bin-the-values"]
---

# Q: Why did the seeded hint view vanish after Continue, and how does a live explicit hint restore it?

## Answer

Continue is a state replacement that clears GameViewData.hints (application-and-ui.md §7.2). HintSystem.explicitHint resolves the typed phrase through hintTargetId (commandResolution.ts L75) to puzzle-bin-the-values, sequenceForTarget (HintSystem.ts L42) finds hint-bin-values by its targets list, and showHint (EffectApplier.ts L462) records levelsShown plus lastShownTurn. hintViews (viewBuilders.ts L161) renders each ladder with a level shown, sorted by lastShownTurn, and isLadderComplete (L111) drops the bin ladder once quiz-relay-types is passed, leaving the seeded tally ladder as the most recent view.

## Outcome

- Signal: useful

## Source Nodes

- HintSystem
- HintPanel
- HintView
- ConditionEvaluator
- hintTargetId
- sequenceForTarget
- hintViews
- isLadderComplete
- showHint
- puzzle-bin-the-values
- hint-bin-values
- counter-at-least