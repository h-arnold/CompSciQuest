---
type: "query"
date: "2026-12-18T11:32:42.845023+00:00"
question: "Where are the canonical save envelope build/validate owners and exact-shape test helpers for the six-key v1 envelope (SaveManager, saveDirectiveFields, instruction.ts, expectSaveKeys)?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["saveDirectiveFields(),.buildDto(),.validate(),expectSaveKeys(),instructionFields(),readInstructionText(),DIRECTIVE_KEYS,ENVELOPE_KEYS"]
---

# Q: Where are the canonical save envelope build/validate owners and exact-shape test helpers for the six-key v1 envelope (SaveManager, saveDirectiveFields, instruction.ts, expectSaveKeys)?

## Answer

Graph located saveDirectiveFields()/SAVE_DIRECTIVE_TEXT (src/application/saveDirective.ts L8/L6), SaveManager .buildDto()/.validate() (src/application/SaveManager.ts L57/L60), expectSaveKeys() (e2e/terminal-theme.spec.ts L144), instructionFields()/readInstructionText() (tests/fixtures/instruction.ts L22/L18), DIRECTIVE_KEYS/ENVELOPE_KEYS (tests/persistence/SaveDirective.test.ts L33/L35).

## Outcome

- Signal: useful

## Source Nodes

- saveDirectiveFields(),.buildDto(),.validate(),expectSaveKeys(),instructionFields(),readInstructionText(),DIRECTIVE_KEYS,ENVELOPE_KEYS