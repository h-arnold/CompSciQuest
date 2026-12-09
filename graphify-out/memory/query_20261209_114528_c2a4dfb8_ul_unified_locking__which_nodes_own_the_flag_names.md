---
type: "query"
date: "2026-12-09T11:45:28.197047+00:00"
question: "UL unified locking: which nodes own the flag namespace, condition validation and engine lock prefixes?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["openOrClose(), unlockHandler(), isUnlocked(), isOpenable(), flagPrefix(), .visibleInRoom(), conditionProblems(), literalKey(), doesEntail(), ENGINE_PRODUCED_PREFIXES"]
---

# Q: UL unified locking: which nodes own the flag namespace, condition validation and engine lock prefixes?

## Answer

openOrClose/unlockHandler in fixtureHandlers.ts own the flag writes; isOpenable/isUnlocked/flagPrefix in shared.ts own the target predicates; .visibleInRoom() in ItemVisibility.ts owns held-item visibility; conditionProblems() owns condition shape and ID checks; literalKey()/doesEntail() own condition identity; ENGINE_PRODUCED_PREFIXES exists twice, in flagGraph.ts and graph/tables.ts.

## Outcome

- Signal: useful

## Source Nodes

- openOrClose(), unlockHandler(), isUnlocked(), isOpenable(), flagPrefix(), .visibleInRoom(), conditionProblems(), literalKey(), doesEntail(), ENGINE_PRODUCED_PREFIXES