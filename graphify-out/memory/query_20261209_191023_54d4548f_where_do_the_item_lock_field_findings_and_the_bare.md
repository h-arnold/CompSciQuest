---
type: "query"
date: "2026-12-09T19:10:23.364126+00:00"
question: "Where do the item lock-field findings and the bare unlock nudge checks live after splitting the 649-line common.ts?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["lockFieldFindings()", "unlockNudgeFindings()", "itemLockEntryFindings()", "nonItemLockFindings()", "lockFieldEntryFindings()", "LOCK_FIELDS", "lockFields.ts", "common.ts"]
---

# Q: Where do the item lock-field findings and the bare unlock nudge checks live after splitting the 649-line common.ts?

## Answer

They are owned by tools/content/gates/lockFields.ts: lockFieldFindings() is the exported gate entry, with itemLockEntryFindings(), unlockNudgeFindings(), nonItemLockFindings(), lockFieldEntryFindings() and LOCK_FIELDS private. validate.ts is the only import site (validate.ts -> lockFields.ts -> common.ts, no cycle). common.ts keeps the shared helpers.

## Outcome

- Signal: useful

## Source Nodes

- lockFieldFindings()
- unlockNudgeFindings()
- itemLockEntryFindings()
- nonItemLockFindings()
- lockFieldEntryFindings()
- LOCK_FIELDS
- lockFields.ts
- common.ts