---
type: "query"
date: "2026-11-30T17:44:58.522256+00:00"
question: "Does the rotating topic-ai-default reply deterministically after a prior default use in one session"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["defaultTopic() findDefaultTopic() selectTopic() conversation-topics.ts"]
---

# Q: Does the rotating topic-ai-default reply deterministically after a prior default use in one session

## Answer

Yes. topic-ai-default (src/content/authored/conversation-topics.ts L132) uses strategy rotating; each default-topic use advances the index within a session, so after whyAtHub consumes response 0 the next ask ai about fail outside the ward deterministically returns response 1, 'The east route leads to the Network Hub...'. E2E should pin the live rotation fragment, not the retired 'Take the east route' wording.

## Outcome

- Signal: corrected

## Source Nodes

- defaultTopic() findDefaultTopic() selectTopic() conversation-topics.ts