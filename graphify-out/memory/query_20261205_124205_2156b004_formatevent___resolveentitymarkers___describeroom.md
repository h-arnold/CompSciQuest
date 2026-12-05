---
type: "query"
date: "2026-12-05T12:42:05.200891+00:00"
question: "formatEvent() resolveEntityMarkers() describeRoom() lookHandler() roomEntryLines() RoomSummary roomSummary() applyEntityEffect() renderEntityText() message() loadFormatEvent() markerBundle()"
contributor: "graphify"
outcome: "useful"
source_nodes: ["src_ui_formatevent_formatevent,src_ui_formatevent_resolveentitymarkers,src_core_commands_verbs_index_lookhandler,src_core_commands_verbs_index_describeroom,src_core_roomtext_roomentrylines,src_core_events_gameevent_roomsummary,tests_fixtures_turn_loadformatevent,tests_ui_entitymarkers_test_markerbundle"]
---

# Q: formatEvent() resolveEntityMarkers() describeRoom() lookHandler() roomEntryLines() RoomSummary roomSummary() applyEntityEffect() renderEntityText() message() loadFormatEvent() markerBundle()

## Answer

Canonical nodes: lookHandler() and describeRoom() in src/core/commands/verbs/index.ts (L435, L90) build look message text via roomEntryLines() (src/core/RoomText.ts L7); formatEvent() and resolveEntityMarkers() in src/ui/formatEvent.ts (L50, L36) with capitaliseFirst() (L17) and visibleName() (L22) own transcript rendering and marker resolution; RoomSummary (src/core/events/GameEvent.ts L4) and roomSummary() (src/core/effects/EffectApplier.ts L189) carry the entry event; renderEntityText() (src/ui/markdown/renderMarkdown.ts L213) is the inline renderer; fixtures loadFormatEvent() (tests/fixtures/turn.ts L62), markerBundle() (tests/ui/entityMarkers.test.ts L49), makeRoom()/withRooms() (tests/fixtures/content.ts), messageTexts() (tests/fixtures/authored.ts L280).

## Outcome

- Signal: useful

## Source Nodes

- src_ui_formatevent_formatevent,src_ui_formatevent_resolveentitymarkers,src_core_commands_verbs_index_lookhandler,src_core_commands_verbs_index_describeroom,src_core_roomtext_roomentrylines,src_core_events_gameevent_roomsummary,tests_fixtures_turn_loadformatevent,tests_ui_entitymarkers_test_markerbundle