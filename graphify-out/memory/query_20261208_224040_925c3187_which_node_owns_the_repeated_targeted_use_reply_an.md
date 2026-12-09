---
type: "query"
date: "2026-12-08T22:40:40.143484+00:00"
question: "Which node owns the repeated targeted-use reply and its capitalised item name?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["withArticleSentence", "repeatedUseReply"]
---

# Q: Which node owns the repeated targeted-use reply and its capitalised item name?

## Answer

repeatedUseReply() in src/core/commands/InteractionRules.ts L287 builds the reply; withArticleSentence() in src/core/displayNames.ts L54 supplies the sentence-initial display name.

## Outcome

- Signal: useful

## Source Nodes

- withArticleSentence
- repeatedUseReply