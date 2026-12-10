---
type: "query"
date: "2026-12-10T08:21:32.655267+00:00"
question: "fs8-playtest-fixes red tests: commandReferenceView ConversationPanel Terminal fixtureOf visibleContainerName canonical seams for priority revision, targeted-put container gate, menu focus return"
contributor: "graphify"
outcome: "useful"
source_nodes: ["commandReferenceView()", "CommandReferenceView", "ConversationPanel", "Terminal", "fixtureOf()", "visibleContainerName()"]
---

# Q: fs8-playtest-fixes red tests: commandReferenceView ConversationPanel Terminal fixtureOf visibleContainerName canonical seams for priority revision, targeted-put container gate, menu focus return

## Answer

Canonical builder is commandReferenceView() in src/application/game/viewBuilders.ts (cap in cappedReferenceView priority array Talking, puts, carried, core, roomItems; targeted puts in putReferenceEntries()). Container-open predicate is visibleContainerName() in src/core/commands/verbs/shared.ts; fixture kind is fixtureOf() same file. Menu click wiring is ConversationPanel onSelect -> GameWindow.handleCommand in src/ui/GameWindow.ts; Terminal in src/ui/Terminal.ts owns input focus (setText/submit focus, no focus() yet). Boot harness loadBootstrap+makeBootSetup is the lowest seam owning both menu button and terminal input.

## Outcome

- Signal: useful

## Source Nodes

- commandReferenceView()
- CommandReferenceView
- ConversationPanel
- Terminal
- fixtureOf()
- visibleContainerName()