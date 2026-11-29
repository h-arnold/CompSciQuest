---
type: "query"
date: "2026-11-28T20:14:06.141888+00:00"
question: "Which canonical UI node owns block Markdown ordered-list rendering and which authored catalogue supplies the ward calibration topic response?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["renderBlock(),renderList(),conversationTopics,authoredBundle,ConversationTopic"]
---

# Q: Which canonical UI node owns block Markdown ordered-list rendering and which authored catalogue supplies the ward calibration topic response?

## Answer

renderBlock() in src/ui/markdown/renderMarkdown.ts owns block rendering (renderList at L58 builds OL/LI). The generated conversationTopics catalogue, loaded through authoredBundle in tests/fixtures/authored.ts, supplies topic-ai-ward-calibration responses. Tests should derive copy from the bundle instead of pinning literals.

## Outcome

- Signal: useful

## Source Nodes

- renderBlock(),renderList(),conversationTopics,authoredBundle,ConversationTopic