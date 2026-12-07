---
type: "query"
date: "2026-12-06T06:08:25.609627+00:00"
question: "GLO-S5 article bypasses: which nodes own the three name-bearing verb templates and the withArticle rule?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["withArticle(),examineHandler(),describeTarget(),verbs/index.ts"]
---

# Q: GLO-S5 article bypasses: which nodes own the three name-bearing verb templates and the withArticle rule?

## Answer

withArticle() in src/core/displayNames.ts L48 is the canonical article rule (isBlockCapitals -> verbatim, else 'the '); unresolved IDs stay raw. The three hard-coded templates that bypass it are all in src/core/commands/verbs/index.ts: L138 describeTarget examine container line, L217 putResultText... actually L217/L232 are unlockHandler refusal nudges. Red tests: tests/parser/Round2UnlockRefusal.test.ts (2) and tests/turn/PlacedBlockClosure.test.ts (1).

## Outcome

- Signal: useful

## Source Nodes

- withArticle(),examineHandler(),describeTarget(),verbs/index.ts