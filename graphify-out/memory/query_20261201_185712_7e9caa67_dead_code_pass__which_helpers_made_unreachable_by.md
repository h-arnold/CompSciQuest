---
type: "query"
date: "2026-12-01T18:57:12.472213+00:00"
question: "Dead code pass: which helpers made unreachable by dropping ask/tell, free text and keyword topic matching?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ResolvedTopic,AskTellMatch,findDeclaredObjectPhrase(),normalise(),TopicSelection.ts,TopicPhrase.ts"]
---

# Q: Dead code pass: which helpers made unreachable by dropping ask/tell, free text and keyword topic matching?

## Answer

Expansion AskTellMatch isAskTellMatch() hasKeyword() inferAskActor() speakingActorIds() TALKING_STATE findDeclaredObjectPhrase() normalise() ResolvedTopic TopicMatch createNpcTopicResolver(). Pre-update graph cited removed nodes at old locations; source confirmed all were already deleted except the ResolvedTopic keyword variant, which had no producer in src/tools/tests and is unreachable per npcs.md section 3. AskTellMatch at TopicSelection.ts:22 and findDeclaredObjectPhrase are live for give/show; normalise is used internally.

## Outcome

- Signal: useful

## Source Nodes

- ResolvedTopic,AskTellMatch,findDeclaredObjectPhrase(),normalise(),TopicSelection.ts,TopicPhrase.ts