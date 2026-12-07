---
type: "query"
date: "2026-12-07T07:22:14.860825+00:00"
question: "which nodes own the arrival scenery text and the AI default topic reply"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SCENERY", "describeScenery()", "conversationTopics", "TopicResolver", "resolveScenery()"]
---

# Q: which nodes own the arrival scenery text and the AI default topic reply

## Answer

SCENERY/describeScenery() in src/core/commands/InteractionRules.ts own the arrival scenery; conversationTopics in src/content/authored/conversation-topics.ts owns topic-ai-default replies; TopicResolver/resolveTopic route them. E2E pins should derive from these generated/authored sources.

## Outcome

- Signal: useful

## Source Nodes

- SCENERY
- describeScenery()
- conversationTopics
- TopicResolver
- resolveScenery()