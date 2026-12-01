---
type: "query"
date: "2026-12-01T20:02:24.885402+00:00"
question: "Where is the content:verify npm script chain configured and what nodes own it?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["content:verify", "content:validate", "content:generate", "scripts", "typecheck", "lint", "prettier", "package.json"]
---

# Q: Where is the content:verify npm script chain configured and what nodes own it?

## Answer

content:verify is package.json L25 in the scripts community. Its chain starts at content:generate (L24), then typecheck (L9), lint (L13), the Prettier glob and npm test. content:validate (L22) was removed from the front of the chain by the user ruling because standalone validation is red by design while retired special keywords remain. Typecheck, lint and all 809 tests pass; the chain now reaches Prettier and stops on a pre-existing formatting warning in src/types/domain.ts, which is outside this slice's permitted paths.

## Outcome

- Signal: useful

## Source Nodes

- content:verify
- content:validate
- content:generate
- scripts
- typecheck
- lint
- prettier
- package.json