---
type: "query"
date: "2026-11-30T22:16:12.407747+00:00"
question: "Onboarding objective DEFAULT_TITLE_COPY transcript"
contributor: "graphify"
outcome: "useful"
source_nodes: ["DEFAULT_TITLE_COPY,TitleScreen,Onboarding.test.ts,transcriptLines()"]
---

# Q: Onboarding objective DEFAULT_TITLE_COPY transcript

## Answer

tests/ui/Onboarding.test.ts pins DEFAULT_TITLE_COPY.objective via OBJECTIVE_PLACEHOLDER and uses it in transcript-order assertions. Once the constant holds the live string from src/ui/TitleScreen.ts (344 chars), all 4 failures resolve. Verified in the browser on a cwd-verified dev server: .title-objective renders the string byte for byte, New Game and (after autosave reload) Continue both dismiss the overlay.

## Outcome

- Signal: useful

## Source Nodes

- DEFAULT_TITLE_COPY,TitleScreen,Onboarding.test.ts,transcriptLines()