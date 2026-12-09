---
type: "query"
date: "2026-12-09T11:15:21.367784+00:00"
question: "Which nodes own room description variants, flag-driven reprint and the transcript formatter for a flag-selected room block refresh?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["roomVariantReprint(),TextVariant,formatEvent(),GameEvent,RoomSummary,GameViewData,TitleScreen,SaveControls,describeRoom(),renderBlock()"]
---

# Q: Which nodes own room description variants, flag-driven reprint and the transcript formatter for a flag-selected room block refresh?

## Answer

roomVariantReprint() in src/core/effects/roomVariantReprint.ts, TextVariant in src/content/ConditionalText.ts, formatEvent() in src/ui/formatEvent.ts, GameEvent/RoomSummary in src/core/events/GameEvent.ts, GameViewData in src/application/GameViewData.ts, TitleScreen in src/ui/TitleScreen.ts, SaveControls in src/ui/SaveControls.ts, describeRoom() in src/core/commands/verbs/worldHandlers.ts, renderBlock() in src/ui/markdown/renderMarkdown.ts; application-and-ui.md §9 confirms set-flag emits a room-description message when the flag is consumed by a current-room variant and the reply is buffered before topic effects

## Outcome

- Signal: useful

## Source Nodes

- roomVariantReprint(),TextVariant,formatEvent(),GameEvent,RoomSummary,GameViewData,TitleScreen,SaveControls,describeRoom(),renderBlock()