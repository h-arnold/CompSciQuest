---
type: "query"
date: "2026-12-08T23:01:38.392964+00:00"
question: "Where do the scoped-name seams live: resolveName/PHASES, sceneryCandidates, areaPairForRoom, aliasProblems, aliasFindings, getByRoomId/getByAreaId, isEquivalentName, stripLeadingArticle?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["resolveName()", "PHASES", "sceneryCandidates()", "areaPairForRoom()", "aliasProblems()", "aliasFindings()", ".getByRoomId()", ".getByAreaId()", "isEquivalentName()", "stripLeadingArticle()"]
---

# Q: Where do the scoped-name seams live: resolveName/PHASES, sceneryCandidates, areaPairForRoom, aliasProblems, aliasFindings, getByRoomId/getByAreaId, isEquivalentName, stripLeadingArticle?

## Answer

All cited nodes exist at base: NameMatching.ts owns PHASES L31, stripLeadingArticle L55, isEquivalentName L92 and resolveName L165; InteractionRules.ts owns sceneryCandidates L94; AreaProgress.ts owns areaPairForRoom L27; validateContent.ts owns aliasProblems L354; contentIds.ts owns repeats L51, equivalenceFindings L133, aliasFindings L156 and checkContentIds L622; SpecTopicCatalogue.ts declares getByRoomId L6 and getByAreaId L7. NameScoping.ts, NameScope.ts, resolveNameDetailed, locationTiers, buildNameIndex, candidatesInTier, resolveScopedName and parseAliasEntry are planned and absent at base.

## Outcome

- Signal: useful

## Source Nodes

- resolveName()
- PHASES
- sceneryCandidates()
- areaPairForRoom()
- aliasProblems()
- aliasFindings()
- .getByRoomId()
- .getByAreaId()
- isEquivalentName()
- stripLeadingArticle()