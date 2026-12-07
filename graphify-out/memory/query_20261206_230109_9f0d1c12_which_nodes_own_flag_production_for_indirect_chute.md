---
type: "query"
date: "2026-12-06T23:01:09.444455+00:00"
question: "Which nodes own flag production for indirect chute protection?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["isItemRequiredByUnsolvedPuzzle()", "interactionFlagsForItem()", "ConversationTopic", "AUTHORED_USES", "USE_INTERACTIONS", "TAKE_INTERACTIONS", "putInteraction()", "PuzzleSystem", "Quiz", "TopicMatch"]
---

# Q: Which nodes own flag production for indirect chute protection?

## Answer

interactionFlagsForItem() src/core/commands/InteractionRules.ts L140 and isItemRequiredByUnsolvedPuzzle() src/core/commands/PuzzleItemProtection.ts L102; producers read from AUTHORED_USES/USE_INTERACTIONS/TAKE_INTERACTIONS/PUT_INTERACTIONS in src/core/commands/interactionTables.ts, ConversationTopic src/core/npcs/ConversationTopic.ts L7, TopicMatch src/core/npcs/TopicMatch.ts L2 and Quiz src/core/combat/Quiz.ts L4.

## Outcome

- Signal: useful

## Source Nodes

- isItemRequiredByUnsolvedPuzzle()
- interactionFlagsForItem()
- ConversationTopic
- AUTHORED_USES
- USE_INTERACTIONS
- TAKE_INTERACTIONS
- putInteraction()
- PuzzleSystem
- Quiz
- TopicMatch
- PutInteraction