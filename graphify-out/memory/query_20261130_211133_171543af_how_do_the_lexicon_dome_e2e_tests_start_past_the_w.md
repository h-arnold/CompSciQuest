---
type: "query"
date: "2026-11-30T21:11:33.438352+00:00"
question: "How do the Lexicon Dome E2E tests start past the ward and what should they pin?"
contributor: "graphify"
outcome: "useful"
---

# Q: How do the Lexicon Dome E2E tests start past the ward and what should they pin?

## Answer

The committed fixture tests/fixtures/saves/tutorial-complete.json seeds localStorage via seedStorage (hub, tutorial-complete set); east opens the dome. The loft gate derives from the same fixture with the position moved to room-archive-loft and archive-packed false/true. Copy pinned from rooms.ts and conversation-topics.ts at runtime.

## Outcome

- Signal: useful