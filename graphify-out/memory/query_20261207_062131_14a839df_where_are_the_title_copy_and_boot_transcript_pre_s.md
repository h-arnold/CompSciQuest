---
type: "query"
date: "2026-12-07T06:21:31.456069+00:00"
question: "Where are the title copy and boot transcript pre-seed asserted, and how does the overlay dismiss?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["TitleScreen", "DEFAULT_TITLE_COPY", "GameWindow", ".dismissOverlayAfterFirstBatch()", "Onboarding.test.ts", ".overlayPresent()"]
---

# Q: Where are the title copy and boot transcript pre-seed asserted, and how does the overlay dismiss?

## Answer

DEFAULT_TITLE_COPY and TitleScreen live in src/ui/TitleScreen.ts; GameWindow seeds the transcript in its constructor from DEFAULT_TITLE_COPY and dismisses the overlay only after the first published batch via dismissOverlayAfterFirstBatch(); tests/ui/Onboarding.test.ts asserts the overlay via tests/fixtures/ui.ts overlayPresent.

## Outcome

- Signal: useful

## Source Nodes

- TitleScreen
- DEFAULT_TITLE_COPY
- GameWindow
- .dismissOverlayAfterFirstBatch()
- Onboarding.test.ts
- .overlayPresent()