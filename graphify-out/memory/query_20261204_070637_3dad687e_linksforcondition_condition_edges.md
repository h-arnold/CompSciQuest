---
type: "query"
date: "2026-12-04T07:06:37.393257+00:00"
question: "linksForCondition Condition edges"
contributor: "graphify"
outcome: "useful"
source_nodes: ["linksForCondition() edges.ts Condition"]
---

# Q: linksForCondition Condition edges

## Answer

linksForCondition (tools/content/graph/edges.ts L241) switch: flag-set, actor-state, has-item, visited-room, in-room, quiz-passed, topic-complete, puzzle-solved, no-op default. No in-area case, so in-area conditions create no interaction-graph edges and isActive-only amendments are graph-invisible. The interaction graph is built from the generated src/content/authored bundle (node source_file points there), so content:graph must run after content:generate.

## Outcome

- Signal: useful

## Source Nodes

- linksForCondition() edges.ts Condition