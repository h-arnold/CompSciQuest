---
type: "query"
date: "2026-12-08T23:30:39.745299+00:00"
question: "Why did the possession-only ITEM-USE-05 fixture pre-satisfy puzzle-frame-the-mosaic after puzzle-file-the-marks began requiring three flags?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["producerState(),requirementFlags(),PuzzleSystem"]
---

# Q: Why did the possession-only ITEM-USE-05 fixture pre-satisfy puzzle-frame-the-mosaic after puzzle-file-the-marks began requiring three flags?

## Answer

producerState() seeded the requirement flags of every non-target puzzle, so a downstream puzzle sharing flags with the target pre-satisfied it. Exclude the target puzzle's own requirements from seeding and supply them through extraFlags instead.

## Outcome

- Signal: useful

## Source Nodes

- producerState(),requirementFlags(),PuzzleSystem