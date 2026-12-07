---
type: "query"
date: "2026-12-05T22:46:23.376913+00:00"
question: "Where should room exit stateText/italic-direction validation live (roomExitProblems) and which seams must report it?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["validateContent(),interactionShapeProblems(),sharedFindings(),ExitDefinition,DIRECTIONS,bundleOf()"]
---

# Q: Where should room exit stateText/italic-direction validation live (roomExitProblems) and which seams must report it?

## Answer

Plan S3 (generated-location-options) requires roomExitProblems() in src/content/validateContent.ts, wired into both boot validation (validateContent/shared shape gate) and authoring shared findings adapter (tools/content/adapt.ts sharedFindings/interactionShapeProblems path). Findings must carry shape gate; no new gate ID; check italic direction token only when recognised direction and no declared exit; blockedText stays separate.

## Outcome

- Signal: useful

## Source Nodes

- validateContent(),interactionShapeProblems(),sharedFindings(),ExitDefinition,DIRECTIONS,bundleOf()