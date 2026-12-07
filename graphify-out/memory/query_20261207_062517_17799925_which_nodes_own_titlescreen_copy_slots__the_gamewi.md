---
type: "query"
date: "2026-12-07T06:25:17.622270+00:00"
question: "Which nodes own TitleScreen copy slots, the GameWindow boot transcript pre-seed and overlay dismissal, and is there a duplicate or bypass?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["TitleScreen", "DEFAULT_TITLE_COPY", "GameWindow", ".dismissOverlayAfterFirstBatch()", "OutputLog", ".appendPlain()", "e2e/onboarding.spec.ts"]
---

# Q: Which nodes own TitleScreen copy slots, the GameWindow boot transcript pre-seed and overlay dismissal, and is there a duplicate or bypass?

## Answer

TitleScreen (src/ui/TitleScreen.ts) solely owns TitleCopy and DEFAULT_TITLE_COPY; GameWindow (src/ui/GameWindow.ts) owns the overlay and .dismissOverlayAfterFirstBatch(), and OutputLog owns .appendPlain(). The boot pre-seed in the GameWindow constructor was removed so the first published batch is the first transcript entry; overlay dismissal still happens only after that batch. No duplicate production owner and no new hub. Bypass lead: e2e/onboarding.spec.ts still pins the old objective literal and the deleted .title-help-prompt element, so the E2E copy duplicates the canonical constant instead of importing it.

## Outcome

- Signal: useful

## Source Nodes

- TitleScreen
- DEFAULT_TITLE_COPY
- GameWindow
- .dismissOverlayAfterFirstBatch()
- OutputLog
- .appendPlain()
- e2e/onboarding.spec.ts