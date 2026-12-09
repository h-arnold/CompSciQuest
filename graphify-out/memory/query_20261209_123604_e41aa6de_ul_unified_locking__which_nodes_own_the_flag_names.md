---
type: "query"
date: "2026-12-09T12:36:04.506773+00:00"
question: "UL unified locking: which nodes own the flag namespace, unlock keys, fixture gates and condition kinds?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["isOpenable", "isUnlocked", "visibleContainerName", "unlockHandler", "openOrClose", "ItemDefinition", "itemShape", "linksForCondition", "FIELD_PRIORITY", "ENGINE_PRODUCED_PREFIXES"]
---

# Q: UL unified locking: which nodes own the flag namespace, unlock keys, fixture gates and condition kinds?

## Answer

Cited nodes: isOpenable()/isUnlocked()/visibleContainerName() (src/core/commands/verbs/shared.ts), unlockHandler()/openOrClose() (src/core/commands/verbs/fixtureHandlers.ts), ItemDefinition (src/content/ItemDefinition.ts), itemShape (tools/content/schema.ts), linksForCondition() (tools/content/graph/edges.ts), FIELD_PRIORITY (tools/content/graph/types.ts), ENGINE_PRODUCED_PREFIXES (tools/content/gates/flagGraph.ts and tools/content/graph/tables.ts), ConditionEvaluator (src/core/rules/ConditionEvaluator.ts), ConditionValidation.ts, SaveManager (src/application/SaveManager.ts), createInitial() (src/core/GameState.ts). Duplication lead confirmed and resolved: ENGINE_PRODUCED_PREFIXES was declared twice and both copies now read ['unlocked:'].

## Outcome

- Signal: useful

## Source Nodes

- isOpenable
- isUnlocked
- visibleContainerName
- unlockHandler
- openOrClose
- ItemDefinition
- itemShape
- linksForCondition
- FIELD_PRIORITY
- ENGINE_PRODUCED_PREFIXES
- ConditionEvaluator
- ConditionValidation
- SaveManager
- createInitial