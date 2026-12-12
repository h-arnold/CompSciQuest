---
type: "query"
date: "2026-12-12T13:56:06.484113+00:00"
question: "Which canonical renderer nodes own the player-facing scene contract for PF-05 to PF-15?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["resolveRoomDescription(),conditionTruth(),coveredTextLines(),markerName(),variantLines(),actorStateLines(),nodeLines(),topicAttribution(),replyLeadIn(),topicBodyLines(),actionEntries(),useCommand(),putCommand(),roomProseAttribution(),stepFactSources(),effectText(),puzzleLines(),hintLines(),wrapProse()"]
---

# Q: Which canonical renderer nodes own the player-facing scene contract for PF-05 to PF-15?

## Answer

The canonical owners are resolveRoomDescription/conditionTruth in roomProse.ts, coveredTextLines/markerName/variantLines in variants.ts, actorStateLines/nodeLines in artefact actors-topics.ts, topicAttribution in topics.ts, replyLeadIn/topicBodyLines in actors-topics.ts, actionEntries/useCommand/putCommand in actions.ts, roomProseAttribution in roomProse.ts with stepFactSources in producers.ts, effectText in conditions.ts, puzzleLines in puzzles-quizzes.ts, hintLines in hazards-hints.ts, and wrapProse in markdown.ts. The new player-facing arriving-state resolver, menu assembly, message-only puzzle filter and level-1 hint filter are UNMAPPED at HEAD.

## Outcome

- Signal: useful

## Source Nodes

- resolveRoomDescription(),conditionTruth(),coveredTextLines(),markerName(),variantLines(),actorStateLines(),nodeLines(),topicAttribution(),replyLeadIn(),topicBodyLines(),actionEntries(),useCommand(),putCommand(),roomProseAttribution(),stepFactSources(),effectText(),puzzleLines(),hintLines(),wrapProse()