---
type: "query"
date: "2026-11-30T11:46:00.812522+00:00"
question: "Where are the canonical whole-game V4 trace and accepted Relay Tower NPC handoff topics after regeneration?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AuthoredWinPath.test.ts,AuthoredWinPathRun.ts,AuthoredRun,conversationTopics,conversation-topics.ts,TopicResolver,npc-exact-handoff-phrases.test.ts"]
---

# Q: Where are the canonical whole-game V4 trace and accepted Relay Tower NPC handoff topics after regeneration?

## Answer

The canonical whole-game trace is AuthoredWinPath.test.ts driven by AuthoredWinPathRun.ts (AuthoredRun, TRACE_FLAGS). The accepted NPC handoffs are conversationTopics in src/content/authored/conversation-topics.ts, with quiz IDs in quizzes.ts. Gate flags are master-set, counting-done, marks-done, signals-done and archive-packed; the Relay Tower leg loses no life and the earned final score is 35.

## Outcome

- Signal: useful

## Source Nodes

- AuthoredWinPath.test.ts,AuthoredWinPathRun.ts,AuthoredRun,conversationTopics,conversation-topics.ts,TopicResolver,npc-exact-handoff-phrases.test.ts