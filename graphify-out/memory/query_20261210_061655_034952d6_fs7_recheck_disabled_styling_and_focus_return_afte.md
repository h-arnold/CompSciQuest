---
type: "query"
date: "2026-12-10T06:16:55.952295+00:00"
question: "FS7 recheck disabled styling and focus return after Enter button activation"
contributor: "graphify"
outcome: "useful"
source_nodes: ["Terminal,.submit(),.syncEnterButton()"]
---

# Q: FS7 recheck disabled styling and focus return after Enter button activation

## Answer

Re-check on port 5199: .terminal-enter:disabled now grey/muted with cursor default in light (rgb125,138,155 on white) and dark (rgb91,118,201 on rgb0,0,77), visually distinguishable from enabled black/white in screenshots 11/12/15/16. Tab to button + Enter (light) and Space (dark) each submit exactly once and document.activeElement returns to the Command input (same node as .terminal input); typing l-o-o-k via raw key presses with no re-tab fills input and typed Enter submits exactly once each time. PASS both minors.

## Outcome

- Signal: useful

## Source Nodes

- Terminal,.submit(),.syncEnterButton()