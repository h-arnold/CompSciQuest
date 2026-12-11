---
type: "query"
date: "2026-12-11T08:00:03.772350+00:00"
question: "variantTextOf descriptionOf useTextOf (quest-render-format Revision 1 defaultless preservation)"
contributor: "graphify"
outcome: "useful"
---

# Q: variantTextOf descriptionOf useTextOf (quest-render-format Revision 1 defaultless preservation)

## Answer

Query located variantTextOf/descriptionOf/useTextOf in tools/content/adapt.ts (L87/L95/L99 pre-change) with single owner. Revision 1 removed only the string-default guard in variantTextOf and updated its comment; callers in adapt.ts cast/passthrough and never dereference default (grep: no record default access), so no guard fix was needed. QR-VAR-07/14 pass; CT-VAL-11 names the pinned old drop behaviour.

## Outcome

- Signal: useful