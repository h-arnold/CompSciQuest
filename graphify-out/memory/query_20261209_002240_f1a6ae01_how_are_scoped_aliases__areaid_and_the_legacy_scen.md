---
type: "query"
date: "2026-12-09T00:22:40.628303+00:00"
question: "How are scoped aliases, areaId and the legacy SCENERY table indexed after revision 1?"
contributor: "graphify"
outcome: "useful"
---

# Q: How are scoped aliases, areaId and the legacy SCENERY table indexed after revision 1?

## Answer

aliasEntries in tools/content/adapt.ts now returns canonical ScopedAlias[] through parseAliasEntry (world default for items and actors); areaId is stamped on every adapted item and actor, resolving the short card area key to the declared area ID; NameScoping indexes SCENERY with its owning room default. Generated items.ts is typed ScopedItemDefinition and widened to ItemDefinition at src/content/index.ts; generated actors stay legacy because e2e/content-generated.spec.ts and four runtime consumers still read aliases as strings.

## Outcome

- Signal: useful