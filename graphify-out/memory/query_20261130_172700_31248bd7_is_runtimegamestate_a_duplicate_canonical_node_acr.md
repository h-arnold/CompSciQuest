---
type: "query"
date: "2026-11-30T17:27:00.151543+00:00"
question: "Is RuntimeGameState a duplicate canonical node across src/core/GameState.ts and tests/fixtures/persistence.ts, and how was it resolved?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["src_core_gamestate_runtimegamestate"]
---

# Q: Is RuntimeGameState a duplicate canonical node across src/core/GameState.ts and tests/fixtures/persistence.ts, and how was it resolved?

## Answer

Yes. tests/fixtures/persistence.ts redeclared the canonical interface verbatim at L354. Resolved by test-writer: the fixture now imports RuntimeGameState from src/core/GameState and re-exports it with export type from, keeping asRuntime() and loadInitialState() bound locally. The interface is declared exactly once at src/core/GameState.ts L55; graph update leaves a single RuntimeGameState node and the tests_fixtures_persistence_runtimegamestate node is gone. No consumer file changed; 156 test files and 1014 tests stay green.

## Outcome

- Signal: useful

## Source Nodes

- src_core_gamestate_runtimegamestate