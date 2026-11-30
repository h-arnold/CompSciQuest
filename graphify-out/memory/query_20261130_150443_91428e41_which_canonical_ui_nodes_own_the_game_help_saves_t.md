---
type: "query"
date: "2026-11-30T15:04:43.242539+00:00"
question: "Which canonical UI nodes own the Game/Help/Saves tabs, Saves panel controls, help text and themed title overlay buttons for terminal-theme E2E?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameWindow,TabBar,SlotsPanel,TitleScreen,SaveControls,SaveActions,helpText(),.mountWorkspace(),7.1 DOM layout"]
---

# Q: Which canonical UI nodes own the Game/Help/Saves tabs, Saves panel controls, help text and themed title overlay buttons for terminal-theme E2E?

## Answer

GameWindow mounts TabBar (tab-game/tab-help/tab-saves) and SaveControls plus SlotsPanel into #saves-panel; HelpPanel renders helpText() through appendMarkdownBlock; style.css owns the light/dark custom properties and the shared themed button rule that includes .title-overlay button.

## Outcome

- Signal: useful

## Source Nodes

- GameWindow,TabBar,SlotsPanel,TitleScreen,SaveControls,SaveActions,helpText(),.mountWorkspace(),7.1 DOM layout