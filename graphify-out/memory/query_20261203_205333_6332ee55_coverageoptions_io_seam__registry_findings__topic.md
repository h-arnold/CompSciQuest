---
type: "query"
date: "2026-12-03T20:53:33.592290+00:00"
question: "coverageOptions io seam, registry findings, topic duplicate check for coverage-removal slice"
contributor: "graphify"
outcome: "useful"
source_nodes: ["coverageOptions(),runCli(),topicFindings(),registryFindings(),ValidationOptions,knownTopicIds(),COLLECTIONS"]
---

# Q: coverageOptions io seam, registry findings, topic duplicate check for coverage-removal slice

## Answer

coverageOptions() rewritten in cli.ts as exported io-seam helper returning topicOverlap/coverageTopicIds/requireSpecTopicRegistry; topicFindings() early-returns when known empty; registryFindings() added to contentIds; coverageTopicFindings() and topicHeadings() deleted; COLLECTIONS gains topics

## Outcome

- Signal: useful

## Source Nodes

- coverageOptions(),runCli(),topicFindings(),registryFindings(),ValidationOptions,knownTopicIds(),COLLECTIONS