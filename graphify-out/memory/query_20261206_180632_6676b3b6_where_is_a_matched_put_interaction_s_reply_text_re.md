---
type: "query"
date: "2026-12-06T18:06:32.815010+00:00"
question: "Where is a matched put interaction's reply text resolved under the amended speaksTargetText/speaksItemText contract?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["PUT_INTERACTIONS,putInteraction(),putHandler(),interactionText(),FlagInteraction,ItemDefinition"]
---

# Q: Where is a matched put interaction's reply text resolved under the amended speaksTargetText/speaksItemText contract?

## Answer

In InteractionRules.interactionText(): literal row text first, then speaksTargetText reads the target item's interactionText.success ?? useText.success ?? description, then speaksItemText reads the put item's same chain, else no message. Rows live in PUT_INTERACTIONS and are matched by putInteraction()/putHandler().

## Outcome

- Signal: useful

## Source Nodes

- PUT_INTERACTIONS,putInteraction(),putHandler(),interactionText(),FlagInteraction,ItemDefinition