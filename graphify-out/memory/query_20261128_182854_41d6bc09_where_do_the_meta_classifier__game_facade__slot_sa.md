---
type: "query"
date: "2026-11-28T18:28:54.591725+00:00"
question: "Where do the meta classifier, Game facade, slot SaveManager and view builders live, and can they be shared without duplication?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["MetaAction,Game,SaveManager,GameViewData,initialBatch(),areaViews(),hintViews(),quizView(),metaActionOf()"]
---

# Q: Where do the meta classifier, Game facade, slot SaveManager and view builders live, and can they be shared without duplication?

## Answer

MetaAction.ts owns the pure metaActionOf classifier and union; Game.ts owns slot meta interception and post-observer arrival autosave; SaveManager.ts owns slot keys, cursor and validation; the four view builders moved to src/application/game/viewBuilders.ts. No duplicate production owner.

## Outcome

- Signal: useful

## Source Nodes

- MetaAction,Game,SaveManager,GameViewData,initialBatch(),areaViews(),hintViews(),quizView(),metaActionOf()