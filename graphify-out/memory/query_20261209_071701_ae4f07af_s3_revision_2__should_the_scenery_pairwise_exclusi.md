---
type: "query"
date: "2026-12-09T07:17:01.040592+00:00"
question: "S3 revision 2: should the scenery pairwise exclusivity skip an earlier-entails-later pair because one direction entails?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["groupExclusivityProblems", "isExclusive", "doesEntail"]
---

# Q: S3 revision 2: should the scenery pairwise exclusivity skip an earlier-entails-later pair because one direction entails?

## Answer

No. Only an exact duplicate or a later variant shadowed by an earlier one is already reported elsewhere; when the earlier variant entails the later one nothing else reports it and both can still match, so groupExclusivityProblems reports it. Verified in a scratch run: reverse entailment yields one exclusivity finding, while shadowed and duplicate pairs yield only their existing finding.

## Outcome

- Signal: useful

## Source Nodes

- groupExclusivityProblems
- isExclusive
- doesEntail