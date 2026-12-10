---
type: "query"
date: "2026-12-10T14:01:47.111164+00:00"
question: "Where do renderCommand, finding, SLOT_LABELS, REF_SLOTS, RenderOutcome and CliRun live in the content toolchain and who owns each contract?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["finding", "renderCommand", "SLOT_LABELS", "REF_SLOTS", "ReferenceSlot", "CliRun", "contracts.ts"]
---

# Q: Where do renderCommand, finding, SLOT_LABELS, REF_SLOTS, RenderOutcome and CliRun live in the content toolchain and who owns each contract?

## Answer

finding() owns Finding (gates/common.ts); REF_SLOTS/ReferenceSlot own the slot set (render/index.ts); CliRun now lives once in contracts.ts and renderQuestArea returns CliRun<Finding>; RenderOutcome is deleted; SLOT_LABELS is typed by ReferenceSlot.

## Outcome

- Signal: useful

## Source Nodes

- finding
- renderCommand
- SLOT_LABELS
- REF_SLOTS
- ReferenceSlot
- CliRun
- contracts.ts