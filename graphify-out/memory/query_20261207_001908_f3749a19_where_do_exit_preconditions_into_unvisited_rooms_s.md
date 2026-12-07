---
type: "query"
date: "2026-12-07T00:19:08.231769+00:00"
question: "Where do exit preconditions into unvisited rooms seed puzzle item protection?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["isItemRequiredByUnsolvedPuzzle(),PuzzleItemProtection.ts,ExitDefinition,AreaProgress,requiredFlags(),chuteState(),wildcardChuteRow()"]
---

# Q: Where do exit preconditions into unvisited rooms seed puzzle item protection?

## Answer

isItemRequiredByUnsolvedPuzzle() at src/core/commands/PuzzleItemProtection.ts:L119 should seed its needed set from every exit of every room whose target room is unvisited; visited is the union of progress[].visitedRooms plus the player's current room; composite all/any/not conditions recurse through requiredFlags(). Red tests: tests/rules/PuzzleItemProtection.test.ts (EXIT-PROTECT-01..05) and tests/turn/RubbishChutePut.test.ts (RC-PUT-18..19).

## Outcome

- Signal: useful

## Source Nodes

- isItemRequiredByUnsolvedPuzzle(),PuzzleItemProtection.ts,ExitDefinition,AreaProgress,requiredFlags(),chuteState(),wildcardChuteRow()