---
type: "query"
date: "2026-11-30T16:35:58.899186+00:00"
question: "Which seams and authored strings anchor the restart-clears-transcript E2E and the stale dial/saving prose pins?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameWindow,.handleCommand(),.makeActions(),.renderBatch(),.restart(),transcript(),SaveActions"]
---

# Q: Which seams and authored strings anchor the restart-clears-transcript E2E and the stale dial/saving prose pins?

## Answer

GameWindow.makeActions() restart calls outputLog.clear() then game.restart(), so the typed echo at handleCommand() L182 is wiped before the fresh renderBatch(). SaveControls.restart() shares the action, and the transcript helper reads .output-log > div. DIAL_BLOCKED must equal item-assistance-calibration-dial useText.blocked from the generated bundle, which says 'REASON from Priya's reason' (no 'comes'); SAVING_REPLY equals the folded topic-ai-ward-save response with backticks stripped.

## Outcome

- Signal: useful

## Source Nodes

- GameWindow,.handleCommand(),.makeActions(),.renderBatch(),.restart(),transcript(),SaveActions