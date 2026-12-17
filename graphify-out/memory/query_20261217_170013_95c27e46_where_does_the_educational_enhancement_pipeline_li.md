---
type: "query"
date: "2026-12-17T17:00:13.206725+00:00"
question: "Where does the educational enhancement pipeline live and does a tagging script owner already exist?"
contributor: "graphify"
outcome: "useful"
---

# Q: Where does the educational enhancement pipeline live and does a tagging script owner already exist?

## Answer

No prior owner existed in the code graph (post-merge hook and OutputLog.append were unrelated). The slice added tools/enhancement/tag.sh and tools/enhancement/prime-directive.md; the restructured deploy.yml gained an enhance job (ci -> enhance -> deploy) and a dist tagging step. Post-update the graph shows tag.sh and prime-directive.md as isolated communities with no cross-layer edges, and the god-node set is unchanged. Bypass greps for earnedScore, compsciquest:save:v1, nextInt and door-open: hit only tests, docs and agent files that reference canonical owners.

## Outcome

- Signal: useful