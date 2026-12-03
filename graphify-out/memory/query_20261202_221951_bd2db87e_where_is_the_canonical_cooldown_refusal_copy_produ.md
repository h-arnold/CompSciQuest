---
type: "query"
date: "2026-12-02T22:19:51.332965+00:00"
question: "Where is the canonical cooldown refusal copy produced and is there a duplicate owner?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["hintCooldownMessage() activeCooldown() sequenceReply() HintSystem"]
---

# Q: Where is the canonical cooldown refusal copy produced and is there a duplicate owner?

## Answer

hintCooldownMessage() in src/core/hints/HintSystem.ts:L31 is the sole producer; activeCooldown() at L192 owns the state window and sequenceReply() calls the message. No duplicate owner or bypass found.

## Outcome

- Signal: useful

## Source Nodes

- hintCooldownMessage() activeCooldown() sequenceReply() HintSystem