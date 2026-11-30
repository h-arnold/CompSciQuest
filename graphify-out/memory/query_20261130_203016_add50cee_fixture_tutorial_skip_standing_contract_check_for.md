---
type: "query"
date: "2026-11-30T20:30:16.060090+00:00"
question: "fixture-tutorial-skip standing contract check for tests/fixtures/saves/tutorial-complete.json"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SaveManager,validate,restore,buildDto,createInitial,createFromDto,ensureProgressRow,GameStateDto,NameResolver"]
---

# Q: fixture-tutorial-skip standing contract check for tests/fixtures/saves/tutorial-complete.json

## Answer

tests/persistence/TutorialSkipFixture.test.ts proves the committed JSON matches the createInitial/createFromDto/ensureProgressRow/SaveManager.buildDto derivation; canonical nodes .validate/.restore/.buildDto confirmed on SaveManager.ts

## Outcome

- Signal: useful

## Source Nodes

- SaveManager,validate,restore,buildDto,createInitial,createFromDto,ensureProgressRow,GameStateDto,NameResolver