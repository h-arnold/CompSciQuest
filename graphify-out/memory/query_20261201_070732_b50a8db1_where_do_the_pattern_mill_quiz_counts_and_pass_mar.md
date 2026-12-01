---
type: "query"
date: "2026-12-01T07:07:32.806888+00:00"
question: "Where do the Pattern Mill quiz counts and pass marks, the Dierdre gate, the Weft Tally prompt and the browser save seeding seam live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["src_content_authored_quizzes_quizzes", "src_ui_quizpanel_quizpanel", "src_core_npcs_conversationtopic_conversationtopic", "src_application_savemanager_savemanager", "e2e_helpers_seedstorage"]
---

# Q: Where do the Pattern Mill quiz counts and pass marks, the Dierdre gate, the Weft Tally prompt and the browser save seeding seam live?

## Answer

The generated quizzes node in src/content/authored/quizzes.ts owns the six Pattern Mill quizzes and their pass marks, ConversationTopic owns the Dierdre gate and deferral topics, QuizPanel renders the pass mark, and SaveManager plus seedStorage own the crafted save seam used for browser exploration.

## Outcome

- Signal: useful

## Source Nodes

- src_content_authored_quizzes_quizzes
- src_ui_quizpanel_quizpanel
- src_core_npcs_conversationtopic_conversationtopic
- src_application_savemanager_savemanager
- e2e_helpers_seedstorage