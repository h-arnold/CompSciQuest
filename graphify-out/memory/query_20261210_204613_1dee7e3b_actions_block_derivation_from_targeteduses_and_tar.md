---
type: "QUERY"
date: "2026-12-10T20:46:13.810907+00:00"
question: "Actions block derivation from targetedUses and targetedPuts rows and refed topics in the quest render document step block"
contributor: "graphify"
outcome: "useful"
source_nodes: ["actionLines", "declaredRows", "useLines", "putLines", "topicLines", "isPutDestructive", "topicPrompt", "expandedStepLines"]
---

# Q: Actions block derivation from targetedUses and targetedPuts rows and refed topics in the quest render document step block

## Answer

Actions lines are derived in tools/content/render/actions.ts from card rows only; document.ts expandedStepLines prints the H5/H3 Actions heading between Entry state and the per-kind headings. Reused effectList, conditionText, itemLabel, roomName, topicPrompt and isPutDestructive; no second humaniser or interaction table.

## Outcome

- Signal: useful

## Source Nodes

- actionLines
- declaredRows
- useLines
- putLines
- topicLines
- isPutDestructive
- topicPrompt
- expandedStepLines