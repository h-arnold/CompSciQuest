---
type: "query"
date: "2026-12-09T18:41:18.263552+00:00"
question: "Where does the bare unlock nudge choose the spoken text from an item card?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["unlockCommand()", "ItemDefinition", "itemShape", "bundleOf()", "ContentBundle"]
---

# Q: Where does the bare unlock nudge choose the spoken text from an item card?

## Answer

unlockCommand() in src/application/commandResolution.ts resolves the one visible target, looks it up in ContentBundle.items and speaks ItemDefinition.unlockNudge when non-blank, else the UNLOCK_NUDGE constant. itemShape accepts the plain string, bundleOf() copies it, and unlockNudgeFindings() in tools/content/gates/common.ts rejects a blank value or a nudge without unlockedBy.

## Outcome

- Signal: useful

## Source Nodes

- unlockCommand()
- ItemDefinition
- itemShape
- bundleOf()
- ContentBundle