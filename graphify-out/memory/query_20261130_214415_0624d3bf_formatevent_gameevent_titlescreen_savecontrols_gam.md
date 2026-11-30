---
type: "query"
date: "2026-11-30T21:44:15.473376+00:00"
question: "formatEvent GameEvent TitleScreen SaveControls GameViewData QuizView real names for round-2 re-anchor assertions"
contributor: "graphify"
outcome: "useful"
source_nodes: ["formatEvent(),GameEvent,TitleScreen,SaveControls,GameViewData,QuizView"]
---

# Q: formatEvent GameEvent TitleScreen SaveControls GameViewData QuizView real names for round-2 re-anchor assertions

## Answer

formatEvent() at src/ui/formatEvent.ts L12 with topicLabel() at L8; GameEvent and RoomSummary at src/core/events/GameEvent.ts L11/L4; TitleScreen at src/ui/TitleScreen.ts L18 with TitleCopy and DEFAULT_TITLE_COPY at L4/L11; SaveControls at src/ui/SaveControls.ts L17 with SaveActions at L6 and methods .save .load .saveSlot .loadSlot .openImport .restart .setStatus .addButton .download; GameViewData at src/application/GameViewData.ts L56 with QuizView L31, SpecTopicView L10, AreaProgressView L19, HintView L50, WARD_COMPLETE_LABEL L8; Hazard at src/core/hazards/Hazard.ts L7; e2e helpers transcript() at e2e/helpers.ts L202

## Outcome

- Signal: useful

## Source Nodes

- formatEvent(),GameEvent,TitleScreen,SaveControls,GameViewData,QuizView