---
type: "query"
date: "2026-12-01T20:38:42.996586+00:00"
question: "Dead-code cleanup verification after conversation refactor and ward special match migration: are AskTellMatch/isAskTellMatch, findDeclaredObjectPhrase, retiredKeywordFindings, the talking role or any zero-reference export genuinely unreachable?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AskTellMatch", "isAskTellMatch", "findDeclaredObjectPhrase", "normalise", "retiredKeywordFindings", "entriesWith", "effectList", "DEFERRED_GATES", "GameObject", "Serialisable"]
---

# Q: Dead-code cleanup verification after conversation refactor and ward special match migration: are AskTellMatch/isAskTellMatch, findDeclaredObjectPhrase, retiredKeywordFindings, the talking role or any zero-reference export genuinely unreachable?

## Answer

No further dead code was removed. isAskTellMatch (TopicSelection.ts:30) is called by hasObjectMatch and hasResolvedMatch for live give/show askTell object matches; findDeclaredObjectPhrase (TopicPhrase.ts:50) is called by createTopicResolver, exactDeclaredTopic, chooseCandidate and createNpcTopicResolver; normalise is internal to TopicPhrase. The special kind remains in the canonical TopicMatch union and in tests, and retiredKeywordFindings (npc.ts:170) is live via checkNpc with the retiredKeywordFindings option. No engine talking role exists in src; only the UI 'Talking with' text and authored prose remain, and tests assert the absence. Zero-reference exports DEFERRED_GATES, GameObject, Serialisable, entriesWith and effectList all predate the refactor and are canonical or explicitly out of scope. All gates green; graphify update rebuilt 4825 nodes/11241 edges with no new hub or cross-layer edge.

## Outcome

- Signal: useful

## Source Nodes

- AskTellMatch
- isAskTellMatch
- findDeclaredObjectPhrase
- normalise
- retiredKeywordFindings
- entriesWith
- effectList
- DEFERRED_GATES
- GameObject
- Serialisable
- AskTellMatch