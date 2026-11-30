---
type: "query"
date: "2026-11-30T20:47:32.928783+00:00"
question: "Does an existing owner already enumerate active conversation topics for a menu?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["TopicMenu.ts,TopicResolver,renderTopic,collectTopics"]
---

# Q: Does an existing owner already enumerate active conversation topics for a menu?

## Answer

No: renderTopic is ScorePanel UI, collectTopics is the generator, TopicResolver matches phrases. activeTopicsFor is a new responsibility in src/core/npcs/TopicMenu.ts

## Outcome

- Signal: useful

## Source Nodes

- TopicMenu.ts,TopicResolver,renderTopic,collectTopics