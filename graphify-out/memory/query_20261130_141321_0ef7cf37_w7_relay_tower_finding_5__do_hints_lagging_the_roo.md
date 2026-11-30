---
type: "query"
date: "2026-11-30T14:13:21.879858+00:00"
question: "W7 Relay Tower finding 5: do hints lagging the room and outliving the puzzle indicate a code defect in HintSystem?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["resolveContext()", "sequenceForRoom()", "autoCandidates()", "HintSystem", "hintViews()"]
---

# Q: W7 Relay Tower finding 5: do hints lagging the room and outliving the puzzle indicate a code defect in HintSystem?

## Answer

Intended behaviour under docs/developer/hints.md sections 3 and 4. resolveContext (src/core/hints/HintSystem.ts:82-97) resolves explicit hint by active quiz then sequenceForRoom (L69-80) on current room ID or mapped spec topics, with no puzzle-completion filter, exactly as hints.md L90-97 requires. autoCandidates (L177-227) offers on a stuck counter for every active puzzle with no room filter, exactly as hints.md L147-150 requires. The Relay puzzles are deliberately two-flag cross-room (src/content/authored/puzzles.ts:6-13), so a ladder firing in another room is correct guidance toward the missing flag. The visible hint persisting across rooms is GameViewData.hints plus HintPanel.refresh (data.hints.at(-1)); application-and-ui.md L991-998 clears that view only on a new quiz attempt or state replacement. No code change; changing this needs a rule change to hints.md 3/4 and application-and-ui.md 7.2 plus card retargeting by content-editor.

## Outcome

- Signal: useful

## Source Nodes

- resolveContext()
- sequenceForRoom()
- autoCandidates()
- HintSystem
- hintViews()