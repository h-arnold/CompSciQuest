---
type: "query"
date: "2026-11-30T13:53:41.316616+00:00"
question: "Where are the SaveControls export and import seam and the v1 save envelope validated?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SaveControls", "SaveManager", ".validate()", ".download()", ".openImport()", "GameViewData"]
---

# Q: Where are the SaveControls export and import seam and the v1 save envelope validated?

## Answer

SaveControls at src/ui/SaveControls.ts owns Download and Import; SaveManager.validate() at src/application/SaveManager.ts checks v1 content references; SAVE_KEY lives in e2e/helpers.ts and storage-schema.md.

## Outcome

- Signal: useful

## Source Nodes

- SaveControls
- SaveManager
- .validate()
- .download()
- .openImport()
- GameViewData