---
type: "query"
date: "2026-12-10T20:34:56.193586+00:00"
question: "Where does the quest renderer print the Actions block for targeted uses, targeted puts and topic menu choices, and which test asserts its absence?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["QuestRenderCli.test.ts,targetedUseShape,conversationTopics,renderTopic(),5.7 Actions derivation"]
---

# Q: Where does the quest renderer print the Actions block for targeted uses, targeted puts and topic menu choices, and which test asserts its absence?

## Answer

P §5.7/§5.10 and Q §8: the block prints when a step has a targetedUses/targetedPuts row or refs a topic, and is omitted only when it has neither. tests/content/QuestRenderCli.test.ts QR-CLI-01 asserted its absence on a step that has both; reconciled to expect the H5 Actions heading plus a counterfactual bare-step slice test.

## Outcome

- Signal: useful

## Source Nodes

- QuestRenderCli.test.ts,targetedUseShape,conversationTopics,renderTopic(),5.7 Actions derivation