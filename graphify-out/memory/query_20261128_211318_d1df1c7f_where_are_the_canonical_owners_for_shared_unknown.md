---
type: "query"
date: "2026-11-28T21:13:18.771480+00:00"
question: "Where are the canonical owners for shared unknown command feedback, hint cooldown refusal, out-of-quiz answer, ward completion label and published topic-completion notices?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["HANDLERS.unknown,explicitHint(),QuizSystem.handle(),SpecTopicView,.getViewData(),Game.submit,applyStateEffect(),solveEffects()"]
---

# Q: Where are the canonical owners for shared unknown command feedback, hint cooldown refusal, out-of-quiz answer, ward completion label and published topic-completion notices?

## Answer

Canonical nodes: HANDLERS.unknown at src/core/commands/verbs/index.ts L448; explicitHint at src/core/hints/HintSystem.ts L136; QuizSystem.handle at src/core/combat/QuizSystem.ts L27; SpecTopicView and .getViewData() at src/application/Game.ts L519; Game.submit publish seam at src/application/Game.ts L495-508 and EffectApplier.applyStateEffect at src/core/effects/EffectApplier.ts L160 / solveEffects at src/core/puzzles/PuzzleSystem.ts L75. W7-F5 is a display-only filter immediately before publish, not an EffectApplier guard.

## Outcome

- Signal: useful

## Source Nodes

- HANDLERS.unknown,explicitHint(),QuizSystem.handle(),SpecTopicView,.getViewData(),Game.submit,applyStateEffect(),solveEffects()