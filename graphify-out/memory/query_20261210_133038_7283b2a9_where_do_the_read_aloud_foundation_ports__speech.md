---
type: "query"
date: "2026-12-10T13:30:38.206115+00:00"
question: "Where do the read-aloud foundation ports, speech, text index, highlight and shared stored-value helper live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["storedValue", "BrowserSpeech", "TurnTextIndex", "BrowserHighlight", "ports", "ThemeToggle"]
---

# Q: Where do the read-aloud foundation ports, speech, text index, highlight and shared stored-value helper live?

## Answer

New owners under src/ui/readAloud/ (ports.ts, BrowserSpeech.ts, TurnTextIndex.ts, BrowserHighlight.ts) plus src/ui/storedValue.ts; ThemeToggle reuses storedValue. No existing owner duplicated; the only shared label is the trivial isWhitespace() predicate in two modules with no shared home in the planned layout.

## Outcome

- Signal: useful

## Source Nodes

- storedValue
- BrowserSpeech
- TurnTextIndex
- BrowserHighlight
- ports
- ThemeToggle