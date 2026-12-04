---
type: "query"
date: "2026-12-04T15:17:34.593087+00:00"
question: "Where do the unlockHandler repeat guard, the plain-use useText fallback in useInteraction, and the use-verb leading-article stripping land?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["unlockHandler(),isUnlocked(),useInteraction(),useCommand(),withoutLeadingArticle(),AUTHORED_USES,LEADING_ARTICLES,ItemDefinition"]
---

# Q: Where do the unlockHandler repeat guard, the plain-use useText fallback in useInteraction, and the use-verb leading-article stripping land?

## Answer

unlockHandler guard added after the three gate checks at src/core/commands/verbs/index.ts (isUnlocked helper reused); plain-use fallback added in useInteraction's interaction===undefined branch in src/core/commands/InteractionRules.ts after the targeted/AUTHORED_USES early returns; withoutLeadingArticle helper added in src/application/commandResolution.ts and applied to useCommand's item and target phrases; ItemDefinition.useText comment updated

## Outcome

- Signal: useful

## Source Nodes

- unlockHandler(),isUnlocked(),useInteraction(),useCommand(),withoutLeadingArticle(),AUTHORED_USES,LEADING_ARTICLES,ItemDefinition