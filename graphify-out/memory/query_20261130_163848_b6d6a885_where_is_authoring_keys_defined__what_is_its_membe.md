---
type: "query"
date: "2026-11-30T16:38:48.785850+00:00"
question: "Where is AUTHORING_KEYS defined, what is its membership, and how does strayFindings use it for the stray-authoring-key walk per content-toolchain.md §2 D4 and §5 authoring-block handling?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AUTHORING_KEYS", "strayFindings", "COLLECTION_KEYS", "shapeFinding", "parseCardSet", "stripAuthoring", "validateCards", "AuthoringKeyCoverage.test.ts"]
---

# Q: Where is AUTHORING_KEYS defined, what is its membership, and how does strayFindings use it for the stray-authoring-key walk per content-toolchain.md §2 D4 and §5 authoring-block handling?

## Answer

AUTHORING_KEYS is a ReadonlySet<string> defined once at tools/content/schema.ts L90. strayFindings() at tools/content/schema.ts L307 uses AUTHORING_KEYS.has(key) at L322 to emit shapeFinding 'Authoring key <key> must live inside an authoring block' for keys found outside an authoring block at card level, definition level, or one level of collection entries over COLLECTION_KEYS. Slice w6-lexicon-dome adds eight canonical authoring-only keys: sensory, spatial, atmosphere, motifs, tone, fixtures, noteIntent, readability. COLLECTION_KEYS at L138 lists collection keys. shapeFinding at L154 wraps finding(). parseCardSet at L341 calls strayFindings. stripAuthoring at tools/content/emit.ts L11 strips authoring blocks for generation. validateCards at tools/content/validate.ts L52. AKP-06 in tests/content/AuthoringKeyCoverage.test.ts verifies every shipped authoring-block key is enforced.

## Outcome

- Signal: useful

## Source Nodes

- AUTHORING_KEYS
- strayFindings
- COLLECTION_KEYS
- shapeFinding
- parseCardSet
- stripAuthoring
- validateCards
- AuthoringKeyCoverage.test.ts