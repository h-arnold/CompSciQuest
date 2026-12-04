---
type: "query"
date: "2026-12-03T20:42:58.717989+00:00"
question: "Where do coverageOptions, the content-ids topic findings and the zone1 coverage-heading fixture live for the COVERAGE.md removal slice?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ZONE1_OPTIONS"]
---

# Q: Where do coverageOptions, the content-ids topic findings and the zone1 coverage-heading fixture live for the COVERAGE.md removal slice?

## Answer

Canonical nodes: coverageOptions() and runCli() in tools/content/cli.ts (io seam, L88-101/L131); topicFindings()/coverageTopicFindings()/duplicateFindings() in tools/content/gates/contentIds.ts (COLLECTIONS L38, registry branch to be added at topicFindings L239); ValidationOptions in tools/content/contracts.ts L34 mirrored by tests/fixtures/contentToolchain.ts; ZONE1_OPTIONS/ZONE1_SPEC_TOPIC_IDS in tests/fixtures/zone1.ts. The score-gate topicFindings() in tools/content/gates/score.ts L39 is a different responsibility, not a duplicate.

## Outcome

- Signal: useful

## Source Nodes

- ZONE1_OPTIONS