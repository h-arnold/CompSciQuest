---
type: "query"
date: "2026-12-10T14:00:37.319807+00:00"
question: "RA-2: where do the read-aloud toolbar, turn wrappers, speech lifecycle and composition-root ports belong?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ReadAloud", "GameWindow", "SaveActions", "OutputLog", "BrowserSpeech", "BrowserHighlight", "BootstrapDependencies"]
---

# Q: RA-2: where do the read-aloud toolbar, turn wrappers, speech lifecycle and composition-root ports belong?

## Answer

ReadAloud owns toolbar, play/stop, auto-read preference and highlight; GameWindow owns turnRendered and resetTurnState; SaveActions wraps sync meta actions; openImport owns its async lifecycle; startBrowserApp constructs BrowserSpeech and BrowserHighlight and passes them through BootstrapDependencies.

## Outcome

- Signal: useful

## Source Nodes

- ReadAloud
- GameWindow
- SaveActions
- OutputLog
- BrowserSpeech
- BrowserHighlight
- BootstrapDependencies