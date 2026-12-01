---
type: "query"
date: "2026-12-01T20:05:04.589995+00:00"
question: "Where is the Direction union defined and which nodes own the content:verify Prettier gate?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["Direction", "domain.ts", "content:verify", "prettier", "isDirection()", "DIRECTIONS"]
---

# Q: Where is the Direction union defined and which nodes own the content:verify Prettier gate?

## Answer

Direction lives at src/types/domain.ts:2 as the canonical union. The content:verify chain is at package.json:25 and runs content:generate, typecheck, lint, a scoped prettier --check and npm test. Prettier reformats the Direction union at src/types/domain.ts:2-10; no other type or member changes.

## Outcome

- Signal: useful

## Source Nodes

- Direction
- domain.ts
- content:verify
- prettier
- isDirection()
- DIRECTIONS