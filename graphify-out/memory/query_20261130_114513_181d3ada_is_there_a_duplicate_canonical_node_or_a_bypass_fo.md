---
type: "query"
date: "2026-11-30T11:45:13.689483+00:00"
question: "Is there a duplicate canonical node or a bypass for quiz option stringification after adding optionTextOf()?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["bundleOf()", "optionTextOf()", "normaliseOptionText()", "strings()"]
---

# Q: Is there a duplicate canonical node or a bypass for quiz option stringification after adding optionTextOf()?

## Answer

bundleOf() has two labels: canonical tools/content/adapt.ts:L90 and a method on the AdaptModule dynamic-import interface in tests/fixtures/contentToolchain.ts:L177, not a competing production owner. normaliseOptionText() already existed in src/application/commandResolution.ts for player answers, so the new helper was named optionTextOf() to avoid a cross-layer duplicate label. Bypass grep found only UI display numbering in src/ui/formatEvent.ts and strings() for non-question lists; no reimplementation of option stringification outside the canonical hub. No new hub or cross-layer import edge.

## Outcome

- Signal: useful

## Source Nodes

- bundleOf()
- optionTextOf()
- normaliseOptionText()
- strings()