---
type: "query"
date: "2026-11-30T10:42:27.732963+00:00"
question: "Which canonical node owns the hint-content unlock-key check for nested any/all counter-at-least Conditions?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["levelFindings()", "checkHint()", "UNLOCK_PREFIXES", "Condition", "3. Condition"]
---

# Q: Which canonical node owns the hint-content unlock-key check for nested any/all counter-at-least Conditions?

## Answer

levelFindings() in tools/content/gates/hint.ts:24, called by checkHint() at L119, is canonical; UNLOCK_PREFIXES is at L17. shared-rules.md §3 Condition (L60) defines the nested union. The current flat key read causes the nested-unlock defect. Fixture helpers loadValidation() and parsedSet() live in tests/fixtures/contentToolchain.ts (L204, L477).

## Outcome

- Signal: useful

## Source Nodes

- levelFindings()
- checkHint()
- UNLOCK_PREFIXES
- Condition
- 3. Condition