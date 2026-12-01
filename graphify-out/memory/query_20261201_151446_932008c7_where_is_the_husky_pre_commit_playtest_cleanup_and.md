---
type: "query"
date: "2026-12-01T15:14:46.365236+00:00"
question: "Where is the Husky pre-commit PLAYTEST cleanup and staged lint helper owned?"
contributor: "graphify"
outcome: "dead_end"
source_nodes: ["PLAYTEST-arrival-hall.md", "eslint.config.js", "scripts"]
---

# Q: Where is the Husky pre-commit PLAYTEST cleanup and staged lint helper owned?

## Answer

The code graph has no .husky/pre-commit or lint-staged.sh nodes. The literal-label query surfaced only PLAYTEST reports and build config nodes, so raw hook files must be read directly after this query.

## Outcome

- Signal: dead_end

## Source Nodes

- PLAYTEST-arrival-hall.md
- eslint.config.js
- scripts