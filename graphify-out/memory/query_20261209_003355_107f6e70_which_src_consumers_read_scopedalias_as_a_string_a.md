---
type: "query"
date: "2026-12-09T00:33:55.378429+00:00"
question: "Which src consumers read ScopedAlias as a string after the canonical DTO migration?"
contributor: "graphify"
outcome: "useful"
---

# Q: Which src consumers read ScopedAlias as a string after the canonical DTO migration?

## Answer

shared.ts flagPrefix maps alias.name and examine uses aliases[0]?.name; formatEvent, TopicResponse and Game use aliases[0]?.name for actor fallbacks. Zero src type errors remain. The 110 tests errors and one e2e error are fixtures still declaring string aliases, reconciled by the test owner and browser tester.

## Outcome

- Signal: useful