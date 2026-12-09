---
type: "query"
date: "2026-12-08T23:48:46.009588+00:00"
question: "Where do the scoped name seams live: resolveName, PHASES, sceneryCandidates, areaPairForRoom, aliasProblems, aliasFindings, getByRoomId, getByAreaId, isEquivalentName, stripLeadingArticle?"
contributor: "graphify"
outcome: "useful"
---

# Q: Where do the scoped name seams live: resolveName, PHASES, sceneryCandidates, areaPairForRoom, aliasProblems, aliasFindings, getByRoomId, getByAreaId, isEquivalentName, stripLeadingArticle?

## Answer

NameScoping.ts (new) owns parseAliasEntry, locationTiers over areaPairForRoom, buildNameIndex, candidatesInTier, resolveScopedName and scopedAliasProblems; NameMatching.ts owns PHASES and now resolveNameDetailed with resolveName as its wrapper; contentIds.aliasFindings and validateContent.aliasProblems both call scopedAliasProblems; the two SpecTopicCatalogue implementations now derive area membership through areaPairForRoom; InteractionRules keeps the legacy SCENERY candidate producer until Scenery.ts is deleted.

## Outcome

- Signal: useful