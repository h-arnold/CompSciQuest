---
type: "query"
date: "2026-12-05T11:57:03.859172+00:00"
question: "Which canonical nodes own room-description entity marker resolution, DOM-only rendering and content-ids validation?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["formatEvent(),renderBlock(),appendPlain(),validateCards(),checkContentIds(),FakeElement,withRooms()"]
---

# Q: Which canonical nodes own room-description entity marker resolution, DOM-only rendering and content-ids validation?

## Answer

formatEvent() at src/ui/formatEvent.ts:L12 resolves marker IDs from the injected ContentBundle before the Markdown lexer; renderBlock()/renderInline() at src/ui/markdown/renderMarkdown.ts:L277/L281 build DOM nodes only; appendPlain() at src/ui/appendMarkdown.ts:L10 is the plain echo seam; validateCards() at tools/content/validate.ts:L54 delegates marker findings to checkContentIds() at tools/content/gates/contentIds.ts:L383; FakeElement at tests/fixtures/ui.ts:L30 supplies the fake DOM; withRooms() at tests/fixtures/content.ts:L185 builds the bundle.

## Outcome

- Signal: useful

## Source Nodes

- formatEvent(),renderBlock(),appendPlain(),validateCards(),checkContentIds(),FakeElement,withRooms()