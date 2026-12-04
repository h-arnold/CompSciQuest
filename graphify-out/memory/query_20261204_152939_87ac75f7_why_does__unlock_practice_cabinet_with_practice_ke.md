---
type: "query"
date: "2026-12-04T15:29:39.901766+00:00"
question: "Why does 'unlock practice cabinet with practice key' not reach unlockHandler's success path in the browser?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["unlockHandler(),matchingInteraction(),CommandTable.ts,commandResolution.ts"]
---

# Q: Why does 'unlock practice cabinet with practice key' not reach unlockHandler's success path in the browser?

## Answer

unlockCommand() in src/application/commandResolution.ts L269-282 assigns the FIRST noun phrase (before 'with') to itemId and the SECOND to targetId; unlockHandler() expects itemId=the key and targetId=the thing unlocked (flag and unlockText keyed on targetId, verbs/index.ts L224-238). So the natural form 'unlock <target> with <key>' is inverted: for the practice cabinet (fixed) and key (portable), the fixed-fixture guard at L194-205 intercepts with 'The practice cabinet stays in place; turn its lock with the practice key instead.' The engine-documented order (Help tab: 'unlock <item> <target>', i.e. key first, with or without 'with') reaches the success path and the slice's repeat guard ('It is already unlocked.'). Pre-existing convention (UNLOCK_PREPOSITIONS added in 530bded), not touched by the w7-followups diff.

## Outcome

- Signal: useful

## Source Nodes

- unlockHandler(),matchingInteraction(),CommandTable.ts,commandResolution.ts