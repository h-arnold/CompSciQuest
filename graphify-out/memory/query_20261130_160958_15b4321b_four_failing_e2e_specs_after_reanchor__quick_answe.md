---
type: "query"
date: "2026-11-30T16:09:58.979030+00:00"
question: "Four failing e2e specs after reanchor: quick-answers quiz seam, w7-full-win interface detour step, w7-opening-walkthrough signal vault route, ward-give-feedback orientation completion line"
contributor: "graphify"
outcome: "useful"
source_nodes: ["WARD_COMPLETE_LABEL"]
---

# Q: Four failing e2e specs after reanchor: quick-answers quiz seam, w7-full-win interface detour step, w7-opening-walkthrough signal vault route, ward-give-feedback orientation completion line

## Answer

Cited: engine-issue-9-quick-answers.spec.ts L1, w7-full-win-trace.ts L264 OPENING playFullWin L391, ward-checkpoint.ts WARD_ROUTE L127 runStep L112, w7-opening-walkthrough.spec.ts expectEntry L142, ward-give-feedback.spec.ts L1, QuizSystem L8, startQuiz() EffectApplier L358, WARD_COMPLETE_LABEL. Content facts decision file Group 1 and Group 4 own the seams; raw files read only at cited lines.

## Outcome

- Signal: useful

## Source Nodes

- WARD_COMPLETE_LABEL