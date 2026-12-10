---
type: "query"
date: "2026-12-10T11:08:03.845728+00:00"
question: "targetedUseEffects unlockHandler resolveItemText"
contributor: "graphify"
outcome: "useful"
source_nodes: ["targetedUseEffects()", "unlockHandler()", "resolveItemText()"]
---

# Q: targetedUseEffects unlockHandler resolveItemText

## Answer

targetedUseEffects() owns CO-1 at InteractionRules.ts L343; unlockHandler() owns CO-2 at fixtureHandlers.ts L93; resolveItemText() is the shared ItemText.ts L24 resolver. Reused both existing owners, added no class or function.

## Outcome

- Signal: useful

## Source Nodes

- targetedUseEffects()
- unlockHandler()
- resolveItemText()