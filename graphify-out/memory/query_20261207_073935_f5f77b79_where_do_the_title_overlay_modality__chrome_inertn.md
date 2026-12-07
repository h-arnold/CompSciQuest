---
type: "query"
date: "2026-12-07T07:39:35.362749+00:00"
question: "Where do the title overlay modality, chrome inertness and theme toggle live for E2E-3 to E2E-7?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["TitleScreen,ThemeToggle,TabBar,GameWindow,.setChromeInert(),.dismissOverlayAfterFirstBatch()"]
---

# Q: Where do the title overlay modality, chrome inertness and theme toggle live for E2E-3 to E2E-7?

## Answer

TitleScreen builds the dialog; GameWindow.setChromeInert marks the five chrome siblings inert and dismissOverlayAfterFirstBatch clears them; ThemeToggle's click listener is blocked by inertness while the overlay is up. Covered in e2e/onboarding.spec.ts.

## Outcome

- Signal: useful

## Source Nodes

- TitleScreen,ThemeToggle,TabBar,GameWindow,.setChromeInert(),.dismissOverlayAfterFirstBatch()