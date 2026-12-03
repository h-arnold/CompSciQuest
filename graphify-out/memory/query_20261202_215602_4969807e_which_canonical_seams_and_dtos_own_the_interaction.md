---
type: "query"
date: "2026-12-02T21:56:02.884510+00:00"
question: "Which canonical seams and DTOs own the interaction-graph emitter: parseCardSet(), bundleOf(), generateContent(), emitCatalogue(), cleanEntry(), ContentBundle, Puzzle, Hazard, HintSequence, Quiz, Condition, Effect?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["generateContent(),emitCatalogue(),parseCardSet(),bundleOf(),ContentBundle,Puzzle,Hazard,HintSequence,Quiz,Condition,Effect,conversation-topics.ts"]
---

# Q: Which canonical seams and DTOs own the interaction-graph emitter: parseCardSet(), bundleOf(), generateContent(), emitCatalogue(), cleanEntry(), ContentBundle, Puzzle, Hazard, HintSequence, Quiz, Condition, Effect?

## Answer

The canonical content-toolchain seams are parseCardSet() at tools/content/schema.ts:L349, bundleOf() at tools/content/adapt.ts:L90, generateContent() at tools/content/generate.ts:L195 with collectCard() L172, nodeEntry() L153, OUTPUTS L24, TARGET_OF L116, and emitCatalogue()/cleanEntry()/stripAuthoring() at tools/content/emit.ts:L38/L21/L11. DTO owners: ContentBundle src/content/ContentBundle.ts:L18, Puzzle src/core/puzzles/Puzzle.ts:L5, Hazard src/core/hazards/Hazard.ts:L7, HintSequence src/core/hints/HintSequence.ts:L11, Quiz src/core/combat/Quiz.ts:L4, ConversationTopic src/core/npcs/ConversationTopic.ts:L7, Condition src/core/rules/Condition.ts:L2, Effect src/core/effects/Effect.ts:L4, standalone conversation-topics.ts:L4. The graph emitter must reuse these, not duplicate bundleOf().

## Outcome

- Signal: useful

## Source Nodes

- generateContent(),emitCatalogue(),parseCardSet(),bundleOf(),ContentBundle,Puzzle,Hazard,HintSequence,Quiz,Condition,Effect,conversation-topics.ts