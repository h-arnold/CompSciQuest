---
type: "query"
date: "2026-12-06T11:18:11.969248+00:00"
question: "Does an existing helper own openable-container detection or whole-phrase item use?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ItemVisibility,isOpenable(),container-open:,resolvePair()"]
---

# Q: Does an existing helper own openable-container detection or whole-phrase item use?

## Answer

No. ItemVisibility only derives visible contents from container-open, and resolvePair is shared by unlock but not a whole-phrase owner. Added isOpenable() locally in verbs/index.ts and a whole-phrase item check in useCommand().

## Outcome

- Signal: useful

## Source Nodes

- ItemVisibility,isOpenable(),container-open:,resolvePair()