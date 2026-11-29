---
type: "query"
date: "2026-11-29T09:10:36.105627+00:00"
question: "Which canonical nodes own the calibration checklist reply rendering and its test, and how should the W6-REGEN assertion survive response reordering?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["renderBlock()", "renderList()", "firstResponse()", "renderedElements()", "FakeElement", "authoredBundle", "ConversationTopic"]
---

# Q: Which canonical nodes own the calibration checklist reply rendering and its test, and how should the W6-REGEN assertion survive response reordering?

## Answer

Canonical render seam is renderBlock() in src/ui/markdown/renderMarkdown.ts with renderList() for ordered lists; the fake DOM is FakeElement/FakeDocument in tests/fixtures/ui.ts. The W6-REGEN guard lives in tests/ui/CalibrationReplyMarkdown.test.ts (firstResponse()/renderedElements()/tree()/fakeNode()) and now selects the checklist by rendered shape across all authored responses instead of responses[0]; ConversationTopic.responses is readonly string[] from a Catalogue. Order and copy are authored content, so assert one response yields exactly one OL of five non-empty LI children.

## Outcome

- Signal: useful

## Source Nodes

- renderBlock()
- renderList()
- firstResponse()
- renderedElements()
- FakeElement
- authoredBundle
- ConversationTopic