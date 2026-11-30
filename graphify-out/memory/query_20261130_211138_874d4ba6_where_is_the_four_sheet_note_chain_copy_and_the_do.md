---
type: "query"
date: "2026-11-30T21:11:38.315249+00:00"
question: "Where is the four-sheet note chain copy and the dome greeting defined?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["item-token-note"]
---

# Q: Where is the four-sheet note chain copy and the dome greeting defined?

## Answer

item-token-note, item-neighbour-note, item-learned-link-note and item-follow-note live in src/content/authored/items.ts with initialRoom room-1-2-concourse; the dome greeting and dome default live in src/content/authored/conversation-topics.ts (topic-ai-lexicon-greeting, topic-ai-lexicon-default).

## Outcome

- Signal: useful

## Source Nodes

- item-token-note