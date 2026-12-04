---
type: "query"
date: "2026-12-04T11:22:37.977700+00:00"
question: "Where do the turn-event test files (ScorePanelState, LogIds, ScoreGain, Activation, SuccessIds, AnswerFeedback, formatEvent, SharedRules, AreaChangeLifeGate, CommandTable, HelpOutput) and e2e specs (save-import, meta-and-endstates, autosave, onboarding, sidebar-state, content-generated) live in the code graph, for a comment-only provenance cleanup?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["sidebar-state.spec.ts"]
---

# Q: Where do the turn-event test files (ScorePanelState, LogIds, ScoreGain, Activation, SuccessIds, AnswerFeedback, formatEvent, SharedRules, AreaChangeLifeGate, CommandTable, HelpOutput) and e2e specs (save-import, meta-and-endstates, autosave, onboarding, sidebar-state, content-generated) live in the code graph, for a comment-only provenance cleanup?

## Answer

All 17 touched files are existing leaf test/spec nodes in the code graph (e.g. LogIds.test.ts src=tests/turn/LogIds.test.ts loc=L1, SuccessIds.test.ts loc=L1, sidebar-state.spec.ts src=e2e/sidebar-state.spec.ts loc=L1, meta-and-endstates.spec.ts loc=L1); edits were comment/title text only, no structural change, so the refreshed graph shows the same node set with updated comment text. No new hubs or cross-layer edges.

## Outcome

- Signal: useful

## Source Nodes

- sidebar-state.spec.ts