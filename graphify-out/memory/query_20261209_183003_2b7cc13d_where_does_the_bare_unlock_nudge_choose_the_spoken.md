---
type: "query"
date: "2026-12-09T18:30:03.154573+00:00"
question: "Where does the bare unlock nudge choose the spoken text and how does a card field reach the runtime item?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["unlockCommand()", "fixedMessage()", "NameResolver", "resolveName()", "itemShape", "bundleOf()", "ItemDefinition"]
---

# Q: Where does the bare unlock nudge choose the spoken text and how does a card field reach the runtime item?

## Answer

unlockCommand() in src/application/commandResolution.ts L270 owns the bare-unlock reply. The unknown handler fixedMessage() in src/core/commands/verbs/worldHandlers.ts L117 speaks command.reply, else UNKNOWN_COMMAND_MESSAGE (L129). NameResolver/ resolveName() decide uniqueness. The card field path is itemShape in tools/content/schema.ts L79, lockFieldFindings in tools/content/gates/common.ts L568, bundleOf() in tools/content/adapt.ts L111 and ItemDefinition in src/content/ItemDefinition.ts L19. UNLOCK_PREFIXES is not the runtime preposition set; PREFIXES in contentIds.ts is a different node.

## Outcome

- Signal: useful

## Source Nodes

- unlockCommand()
- fixedMessage()
- NameResolver
- resolveName()
- itemShape
- bundleOf()
- ItemDefinition