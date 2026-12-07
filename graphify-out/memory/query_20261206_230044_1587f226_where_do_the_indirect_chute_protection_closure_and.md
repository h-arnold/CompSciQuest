---
type: "query"
date: "2026-12-06T23:00:44.626260+00:00"
question: "Where do the indirect chute protection closure and topic flag attribution belong?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["interactionFlagsForItem()", "isItemRequiredByUnsolvedPuzzle()", "ConversationTopic", "AUTHORED_USES", "USE_INTERACTIONS", "TAKE_INTERACTIONS", "Quiz"]
---

# Q: Where do the indirect chute protection closure and topic flag attribution belong?

## Answer

interactionFlagsForItem() in src/core/commands/InteractionRules.ts gains topic-produced flags; isItemRequiredByUnsolvedPuzzle() in src/core/commands/PuzzleItemProtection.ts seeds from unsolved puzzle requirements and closes over USE_INTERACTIONS, AUTHORED_USES, targetedUses, TAKE_INTERACTIONS and topic effects. New helpers flagsSetBy/producedFlagsForTopic/doesTopicMatchItem live in src/core/commands/TopicFlags.ts; conversation isActive is not read.

## Outcome

- Signal: useful

## Source Nodes

- interactionFlagsForItem()
- isItemRequiredByUnsolvedPuzzle()
- ConversationTopic
- AUTHORED_USES
- USE_INTERACTIONS
- TAKE_INTERACTIONS
- Quiz