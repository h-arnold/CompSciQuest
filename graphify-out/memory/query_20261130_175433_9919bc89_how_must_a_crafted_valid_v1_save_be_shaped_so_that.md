---
type: "query"
date: "2026-11-30T17:54:33.746728+00:00"
question: "How must a crafted valid v1 save be shaped so that actor and item resolution work in browser QA seeding for the Lexicon Dome flows"
contributor: "graphify"
outcome: "useful"
source_nodes: ["src/core/commands/NameResolver.ts,src/core/GameState.ts,src/application/SaveManager.ts,src/core/commands/verbs/index.ts"]
---

# Q: How must a crafted valid v1 save be shaped so that actor and item resolution work in browser QA seeding for the Lexicon Dome flows

## Answer

A crafted save that passes SaveManager.validate() can still be unplayable: the NameResolver (src/core/commands/NameResolver.ts) only resolves actors whose record exists in state.npcs and items held per the state.rooms inventories, so empty npcs/rooms records make ask AI hello and examine token note fall to the generic UNKNOWN_COMMAND_MESSAGE. Seeds must mirror createInitial() output: npc records for every actor (stateId, empty knownTopics/inventory/topicUses) and a rooms record whose inventories place each item at its bundle initialRoom. With that shape all dome behaviours resolve: the greeting topic fires, all four notes are examinable, and the area-change lives reset renders.

## Outcome

- Signal: useful

## Source Nodes

- src/core/commands/NameResolver.ts,src/core/GameState.ts,src/application/SaveManager.ts,src/core/commands/verbs/index.ts