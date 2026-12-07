---
type: "query"
date: "2026-12-07T20:01:32.647441+00:00"
question: "Which put-resolution tests still have live table competitors after the rubbish-chute migration?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["PUT_INTERACTIONS,putInteraction(),TargetedPutResolution.test.ts,RubbishChutePut.test.ts,RubbishChuteProtection.test.ts"]
---

# Q: Which put-resolution tests still have live table competitors after the rubbish-chute migration?

## Answer

TP-RES-02 and TP-RES-03 were re-pointed to the surviving rogue-thread table row (item-rogue-thread into item-counterfoil-drawer, room-endless-selvedge); TP-RES-04 and TP-RES-05 were retired because no PUT_INTERACTIONS wildcard row remains after TP-MIG-02. RC-PUT-04 was renamed and RC-PUT-15 now asserts the real cartridge interactionText.success.

## Outcome

- Signal: useful

## Source Nodes

- PUT_INTERACTIONS,putInteraction(),TargetedPutResolution.test.ts,RubbishChutePut.test.ts,RubbishChuteProtection.test.ts