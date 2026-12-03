---
type: "query"
date: "2026-11-30T22:16:12.279024+00:00"
question: "zone1 card set fixture declaration"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["zone1CardSet(),zone1.ts,CardSet,RAW_YAML"]
---

# Q: zone1 card set fixture declaration

## Answer

zone1CardSet() in tests/fixtures/zone1.ts already declares all 26 authored card paths including 1-2-concourse/npcs.yaml and 1-2-concourse/rooms.yaml in sorted position, committed in 4061a63. RAW_YAML import.meta.glob auto-loads docs/content/**/*.yaml so no manual loader list exists. tests/content was green at 145/145 with zero failures. The dispatch premise that the declaration still listed 24 was stale.

## Outcome

- Signal: corrected

## Source Nodes

- zone1CardSet(),zone1.ts,CardSet,RAW_YAML