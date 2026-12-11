---
type: "query"
date: "2026-12-10T06:35:41.263587+00:00"
question: "FS8 commandReferenceView GameViewData itemVisibility putInteraction takeInteraction isOpenable isActorOutOfRoom displayNameOf Terminal setText"
contributor: "graphify"
outcome: "useful"
---

# Q: FS8 commandReferenceView GameViewData itemVisibility putInteraction takeInteraction isOpenable isActorOutOfRoom displayNameOf Terminal setText

## Answer

Builder reuses itemVisibility, takeInteraction, resolveItemText, isOpenable/isUnlocked, visibleContainerName, isActorOutOfRoom, activeTopicsFor, displayNameOf/withArticle, neutralContext and putAllowed wrapping putRefusal; panel renders GameViewData only; sibling owners QuizPanel/HintPanel/ScorePanel and neutralContext/ConditionContext located via graph before reads.

## Outcome

- Signal: useful