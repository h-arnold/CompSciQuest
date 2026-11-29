---
type: "query"
date: "2026-11-28T21:30:48.972319+00:00"
question: "After the application viewData split, are areaViews, quizView and hintViews duplicated or bypassed?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["areaViews()", "quizView()", "hintViews()", "viewData.ts", "GameViewData"]
---

# Q: After the application viewData split, are areaViews, quizView and hintViews duplicated or bypassed?

## Answer

Graph nodes show one areaViews() at src/application/viewData.ts L13, one quizView() at L56 and one hintViews() at L85. Game.getViewData() calls all three with state and bundle. Bypass grep found WARD_COMPLETE_LABEL only at GameViewData and its use in viewData, with no second view builder. No duplicate canonical label or bypassed hub was found.

## Outcome

- Signal: useful

## Source Nodes

- areaViews()
- quizView()
- hintViews()
- viewData.ts
- GameViewData