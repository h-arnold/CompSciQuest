---
type: "query"
date: "2026-11-28T18:49:10.990408+00:00"
question: "Does any existing production node render slot summaries as sidebar rows before SlotsPanel is added?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SlotSummary", "ScorePanel", "HintPanel", ".slotSummaries()"]
---

# Q: Does any existing production node render slot summaries as sidebar rows before SlotsPanel is added?

## Answer

No. The graph showed only SaveManager.slotSummaries, MetaAction slot parsers and test fixtures. ScorePanel, HintPanel, QuizPanel and ConversationPanel exist but none render slot rows. SlotSummary is referenced by GameViewData only.

## Outcome

- Signal: useful

## Source Nodes

- SlotSummary
- ScorePanel
- HintPanel
- .slotSummaries()