---
type: "query"
date: "2026-12-10T15:33:13.789135+00:00"
question: "RA-2b: is the quiz question-asked turn collected before ReadAloud.setTurn, and is the toolbar button height owned by one selector?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ReadAloud", "TurnTextIndex", ".renderQuestion()", ".setTurn()", "questionAskedEvent()", "BrowserSpeech"]
---

# Q: RA-2b: is the quiz question-asked turn collected before ReadAloud.setTurn, and is the toolbar button height owned by one selector?

## Answer

Question-asked is published in the same synchronous batch as the topic reply; GameWindow.renderQuestion collects the prompt wrapper and every option wrapper into turnRendered before setTurn. The QA finding was a stub-chain artefact: BrowserSpeech advances chunks only on utterance end. Toolbar heights are normalised in the existing .transcript-toolbar button selector in style.css; no new owner was added.

## Outcome

- Signal: useful

## Source Nodes

- ReadAloud
- TurnTextIndex
- .renderQuestion()
- .setTurn()
- questionAskedEvent()
- BrowserSpeech