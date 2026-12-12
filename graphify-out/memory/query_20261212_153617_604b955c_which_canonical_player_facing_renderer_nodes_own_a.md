---
type: "query"
date: "2026-12-12T15:36:17.481990+00:00"
question: "Which canonical player-facing renderer nodes own a node-topic room change and a non-printing topic state, and where does the CLI reject a conflicting --out?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["topicBlockLines()", "stepFactSources()", "setStateIds()", "arrivingStateLines()", "parseRenderArguments()", "applyFlag()", "RENDER_USAGE", "renderCommand()"]
---

# Q: Which canonical player-facing renderer nodes own a node-topic room change and a non-printing topic state, and where does the CLI reject a conflicting --out?

## Answer

topicBlockLines() in tools/content/render/playerFacing/speech.ts owns the topic block and prints the room change from a FactSource found by topic id, but stepFactSources() in producers.ts only builds topic sources from step.refs.topics, so a refed node's embedded topic has no source. setStateIds() in speech.ts removes a set-actor-state from the arriving block for every menu topic, including a topic that prints no block; arrivingStateLines() in scene.ts then never prints that state. parseRenderArguments()/applyFlag() in tools/content/render.ts reject --refs-only and --outline-only conflicts before any card read, and renderCommand() in tools/content/cli.ts never reaches the --out write. Tests: tests/content/QuestRenderPlayerFacingSceneSpeech.test.ts PF-27, tests/content/QuestRenderPlayerFacingScene.test.ts PF-28, tests/content/QuestRenderPlayerFacingCliConflict.test.ts PF-04.

## Outcome

- Signal: useful

## Source Nodes

- topicBlockLines()
- stepFactSources()
- setStateIds()
- arrivingStateLines()
- parseRenderArguments()
- applyFlag()
- RENDER_USAGE
- renderCommand()