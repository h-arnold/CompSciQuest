---
type: "query"
date: "2026-12-10T08:42:01.214282+00:00"
question: "commandReferenceView cappedReferenceView isOpenable"
contributor: "graphify"
outcome: "useful"
---

# Q: commandReferenceView cappedReferenceView isOpenable

## Answer

Priority v3 in viewBuilders.ts only: cappedReferenceView() tier order Talking, puts, openClose, carried, roomItems, core. openCloseEntry() is the single isOpenable/isUnlocked/open-flag gate reused by itemReferenceEntries() and openCloseReferenceEntries(); visibleRoomItems() is the single visible-room filter shared by roomItemReferenceEntries() and openCloseReferenceEntries(). Open/close entries remain in roomItems for Here rendering; dedup by command counts them once in the open/close tier. No duplicate canonical node, no new hub/cycle/cross-layer edge (no new imports).

## Outcome

- Signal: useful