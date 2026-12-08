---
type: "query"
date: "2026-12-08T08:14:43.120255+00:00"
question: "feature-32 S4 CT-ITEM item text resolution: where are ItemDefinition text fields read (describeTarget, useInteraction, takeInteraction, takeGate, unlockHandler, putReplyText) and what is the fixture pattern for block fields before the type flip?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["describeTarget() useInteraction() authoredUseEffects() authoredUseRuleEffects() takeInteraction() takeGate() unlockHandler() putReplyText() ItemDefinition ConditionalText TurnContext targetedPuts()"]
---

# Q: feature-32 S4 CT-ITEM item text resolution: where are ItemDefinition text fields read (describeTarget, useInteraction, takeInteraction, takeGate, unlockHandler, putReplyText) and what is the fixture pattern for block fields before the type flip?

## Answer

Canonical nodes: describeTarget() src/core/commands/verbs/shared.ts L92; useInteraction()/authoredUseEffects()/authoredUseRuleEffects()/putReplyText()/takeInteraction() src/core/commands/InteractionRules.ts L343/L232/L197/L398/L503; takeGate() src/core/commands/verbs/itemHandlers.ts L180 (refusalText || GENERIC at L186, the CT-ITEM-20 change site); unlockHandler() src/core/commands/verbs/fixtureHandlers.ts L76. resolveItemText/ResolvedItemText do not exist yet (S4 creates src/core/commands/ItemText.ts). Test fixture pattern: tests/fixtures/conditionalItems.ts ctItem() casts block values through unknown confined to fixture construction; engine-constant AUTHORED_USES/TAKE_INTERACTIONS rows driven by real IDs/rooms (dial room-assistance-records, check-dial room-boole-study, check-plate room-pantry, soup room-back-stairs).

## Outcome

- Signal: useful

## Source Nodes

- describeTarget() useInteraction() authoredUseEffects() authoredUseRuleEffects() takeInteraction() takeGate() unlockHandler() putReplyText() ItemDefinition ConditionalText TurnContext targetedPuts()