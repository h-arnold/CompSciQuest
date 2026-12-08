---
type: "query"
date: "2026-12-08T07:25:44.680622+00:00"
question: "feature-32 S2a review fixes nested null subtree suppression missing kind ownership room label unification unknown-room"
contributor: "graphify"
outcome: "useful"
source_nodes: ["hasNull", "roomIdentityOf", "schemaFindings", "roomExitProblems", "interactionShapeProblems", "sharedFindings"]
---

# Q: feature-32 S2a review fixes nested null subtree suppression missing kind ownership room label unification unknown-room

## Answer

Fix1 hasNull subtree suppression in schemaFindings; Fix2 variantWhenShape relaxed to z.record so kind owned solely by conditionProblems; Fix3 roomIdentityOf single label helper in validateContent unifies unknown-room fallback for raw and bundle passes. adapt.ts untouched: it produces no room label, only parses the prefix.

## Outcome

- Signal: useful

## Source Nodes

- hasNull
- roomIdentityOf
- schemaFindings
- roomExitProblems
- interactionShapeProblems
- sharedFindings