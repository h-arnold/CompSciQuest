---
type: "query"
date: "2026-12-08T08:37:57.586110+00:00"
question: "feature-32 S5a persistence SaveManager GameState toDto selectText buildRoomSummary resolveItemText TurnContext canonical nodes for conditional text save restore"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SaveManager,GameState,GameStateDto,stateToDto(),selectText(),buildRoomSummary(),resolveItemText(),TurnContext"]
---

# Q: feature-32 S5a persistence SaveManager GameState toDto selectText buildRoomSummary resolveItemText TurnContext canonical nodes for conditional text save restore

## Answer

Canonical nodes: SaveManager src/application/SaveManager.ts L52 (.buildDto L53, .restore L57), GameState/GameStateDto src/core/GameState.ts L48/L15, stateToDto() L69 / .toDto() L66, createFromDto() L93, selectText() src/core/rules/TextSelection.ts L11, buildRoomSummary() src/core/locations/index.ts L115, resolveItemText() src/core/commands/ItemText.ts L24, TurnContext src/core/TurnContext.ts L8. CT-PERSIST-01..03 pinned in tests/persistence/ConditionalTextPersistence.test.ts via authoredGame/readSave/submit load+look+examine; all pass, DTO keys are canonical storage-schema S3.1 with no prose/variant keys.

## Outcome

- Signal: useful

## Source Nodes

- SaveManager,GameState,GameStateDto,stateToDto(),selectText(),buildRoomSummary(),resolveItemText(),TurnContext