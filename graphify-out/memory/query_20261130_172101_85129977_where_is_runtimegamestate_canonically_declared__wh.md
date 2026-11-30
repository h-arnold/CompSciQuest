---
type: "query"
date: "2026-11-30T17:21:01.408321+00:00"
question: "Where is RuntimeGameState canonically declared, which fixture redeclared it, and what repair leaves the canonical owner as the only declaration?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["src_core_gamestate_runtimegamestate,tests_fixtures_persistence_runtimegamestate,tests_fixtures_persistence_asruntime,tests_fixtures_persistence_loadinitialstate,tests_content_contenthandoff_test,tests_fixtures_authored,tests_fixtures_ducks"]
---

# Q: Where is RuntimeGameState canonically declared, which fixture redeclared it, and what repair leaves the canonical owner as the only declaration?

## Answer

RuntimeGameState is declared canonically only at src/core/GameState.ts L55 (node src_core_gamestate_runtimegamestate). tests/fixtures/persistence.ts L354 redeclared it character for character (node tests_fixtures_persistence_runtimegamestate). Repair in tests/fixtures/persistence.ts only: the type-only import from src/core/GameState was extended with RuntimeGameState, the duplicate interface was deleted, and the canonical type is re-exported at the deleted site via export type { RuntimeGameState }; so the fixture declares no interface or alias and its export surface is unchanged. Local uses asRuntime() (L364) and loadInitialState() (L396) now bind the imported canonical type. Consumers confirmed: tests/content/ContentHandoff.test.ts L30 imports the re-export; tests/fixtures/authored.ts L17 and tests/fixtures/ducks.ts L19 already import from src/core/GameState directly. No consumer file changed, no expectation changed, no test weakened or deleted. Full npm test stayed green: 156 test files, 1014 tests, 0 failures.

## Outcome

- Signal: useful

## Source Nodes

- src_core_gamestate_runtimegamestate,tests_fixtures_persistence_runtimegamestate,tests_fixtures_persistence_asruntime,tests_fixtures_persistence_loadinitialstate,tests_content_contenthandoff_test,tests_fixtures_authored,tests_fixtures_ducks