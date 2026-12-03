# Interaction graph plan

## Purpose

Give agents a queryable, directed map of authored game interactions so they can follow a chain from an area or room through items, actors, topics, conversation nodes, quizzes, puzzles, hazards, hints and flags without reading every card by hand.

The map is a derived artefact. It must match what the content generator emits, stay in step with generated source, and never become a second authority for course facts.

## Decision

Add a dedicated graph at `graphify-out/interactions/graph.json`.

Register it as a third MCP server named `interactions-local` in `opencode.json`, beside `graphify-local` and `coverage-local`. The user has approved this configuration route. The edit itself still follows the existing ask rule for user owned configuration, so `code-lead` owns that change.

Do not widen the current codebase graph at `graphify-out/graph.json` and do not fold this into the coverage graph at `docs/graphify-out/graph.json`. Those graphs answer different questions.

## Artefacts

- `tools/content/graph.ts` owns graph construction and serialisation. It is new source code.
- `tools/content/emit.ts` keeps ownership of compact catalogue emission and gains a line index helper. Its generated TypeScript output must stay byte identical.
- `tools/content/generate.ts` gains a shared catalogue build seam so the TypeScript files and the graph come from one pass.
- `tools/content/cli.ts` gains a `graph` command. The existing `generate` command writes both the TypeScript catalogues and the graph.
- `package.json` gains `content:graph`. The user owned configuration rule does not cover this file, so `code-implementer` may edit it.
- `graphify-out/interactions/graph.json` is the committed, generated graph.
- `graphify-out/interactions/GRAPH_REPORT.md`, `graph.html` and wiki output are optional review aids produced by Graphify exports from that graph.
- `docs/developer/content-toolchain.md` gains a short section describing the new artefact and its regeneration command. The `docs` agent owns that edit in the same slice.

No generated TypeScript file is hand edited.

## How agents interact with the graph

### MCP route

The `interactions-local` server runs `graphify-mcp` against `graphify-out/interactions/graph.json` with `cwd` set to the repository root.

Agent briefs must name all three graph servers and state which one owns the question:

- `graphify-local` for code structure, call paths and toolchain implementation.
- `coverage-local` for specification topics and the coverage map.
- `interactions-local` for authored entity chains, conversation flow and gameplay reachability.

Workers use the MCP equivalents of the CLI operations they already know:

- `query` for a broad neighbourhood after vocabulary expansion from node labels.
- `path` for a chain such as an item to a flag to an exit gate.
- `explain` for one entity and its direct connections.
- `affected` for reverse reachability and blast radius.
- `god-nodes` for hubs such as a widely used flag or room.

Every report that uses the graph includes a short Graph trace naming the expanded tokens and the cited nodes. A claim about authored content cites `source_file` and `source_location`. Graph edges are leads to confirm in the canonical card or generated entry, never a verdict on its own.

The read only reviewer does not save graph results. Other agents use `graphify save-result` with `useful`, `dead_end` or `corrected` as today.

### CLI route

The CLI remains available for tests, exports and agents that do not have the MCP namespace loaded. Every brief that uses it repeats the exact path:

```bash
graphify query "npc item room flag" --graph graphify-out/interactions/graph.json --dfs
graphify path "npc-nia" "flag-tutorial-complete" --graph graphify-out/interactions/graph.json
graphify path "topic-ai-recycling-bin" "topic-ai-respectable-yes" --graph graphify-out/interactions/graph.json
graphify explain "item-assistance-practice-key" --graph graphify-out/interactions/graph.json
graphify export html --graph graphify-out/interactions/graph.json
```

### Regeneration

`npm run content:generate` writes the generated TypeScript catalogues and the graph in one pass. `npm run content:graph` writes only the graph for recovery or inspection. Both use the same validated, normalised card set and the same catalogue builder.

`content-editor` may run these mechanical commands under the W6 exception in `AGENTS.md`. Toolchain or generator failures go to `code-lead`. `content-editor` does not author toolchain code or hand edit generated files.

`AGENTS.md` currently names `npm run content:verify`, but `package.json` does not define that script at the time of writing. This plan does not add it. The slice owner must confirm whether it is expected before relying on it.

## Graph shape

### Top level

The emitted JSON follows the Graphify graph file shape:

- `directed` is `true`, because interaction order matters.
- `multigraph` is `false` in the first version. Parallel relationships are avoided by giving each pair one edge whose `relation` names the role and whose metadata carries the detail.
- `nodes` uses stable ids and human readable labels.
- `links` carries `source`, `target`, `relation`, `confidence`, `source_file`, `source_location` and `_origin`.

A node looks like this:

```json
{
  "id": "content_item_clock_key",
  "label": "item-clock-key",
  "source_file": "src/content/authored/items.ts",
  "source_location": "L8",
  "file_type": "code",
  "_origin": "derived",
  "metadata": {
    "node_type": "item",
    "card_path": "docs/content/relay-tower/items.yaml",
    "area_id": "relay-tower"
  }
}
```

Node ids are prefixed and normalised from canonical ids. Labels keep the authored id so vocabulary expansion splits on the built in separators and agents can search for `item`, `clock` and `key`.

`source_file` points at the generated entry that the graph mirrors. `source_location` is the line of that entry in the generated file. `card_path` preserves the authored source when the parsed card is available. Exact authored line numbers are out of scope because `ParsedCard` at `tools/content/contracts.ts:L25` carries a path and parsed data but no line positions.

### Node kinds

Create a node for each canonical entry in the generated catalogues:

- world
- area
- room
- item
- actor
- actor state
- conversation topic
- conversation node
- quiz
- question
- puzzle
- hazard
- hint sequence
- specification topic
- flag

Flags become nodes only when a canonical effect or condition names them, or when a code-owned interaction table row names them; such a node cites `src/core/commands/interactionTables.ts`. No flag is invented.

### Edge kinds

Every edge is `EXTRACTED` from a canonical field or from the same code-owned producers the `flag-graph` gate consumes (§4). Effects are stored on the edge metadata rather than as free text.

- world contains area, from `areaIds`.
- area contains room, from `roomIds`.
- room exits to room, from `exits.targetRoomId`, with direction and any preconditions on the edge.
- room holds item, from `item.initialRoom`.
- item acts on item, from `targetedUses.targetId`, with the use room and effect flags on the edge.
- actor speaks topic, from `topic.actorId`.
- node contains topic, from `conversationNode.topicIds`, with `defaultTopicId` marked on its edge.
- topic enters node, from `effects.enter-node`.
- topic exits node, from `effects.exit-node`.
- topic active in room, from `isActive` and nested `in-room` conditions.
- topic references item, from `match.objectIds` and item bearing effects.
- topic starts quiz, from `effects.start-quiz`.
- topic requires flag, from flag conditions in `isActive`.
- topic sets flag, from `effects.set-flag`.
- item sets flag, from the code-owned interaction table rows (`USE_INTERACTIONS`, `AUTHORED_USES`, `PUT_INTERACTIONS` in `src/core/commands/interactionTables.ts`), anchored on the item, or on the room when the instrument is scenery.
- item requires flag, from interaction table row `requires` and `AUTHORED_USES` `requires`.
- item sets flag, from the engine unlock verb, for `door-unlocked:` and `container-unlocked:` flags a card or table names.
- quiz onPass and onFail effects become `sets-flag`, `references-topic`, `life-loss` and `sets-room` edges from the quiz.
- puzzle links to room, item and flag from its validated canonical fields.
- hazard links to room and life loss from its validated canonical fields.
- hint sequence links to its target topic, room or flag from its validated canonical fields.
- specification topic covers room, from `roomIds`.

The precise extraction for puzzles, hazards and hints is fixed by `test-planner` against the documents that own those cards. No edge is added from prose descriptions in this version. Prose clue edges would need content review and are out of scope.

## Generator reuse

### What is reused

The graph must not get a second mapping from YAML shorthand to runtime data. The current toolchain already has one owner for that work:

- `parseCardSet()` at `tools/content/schema.ts:L349` reads and shapes the cards.
- `bundleOf()` at `tools/content/adapt.ts:L90` maps YAML shorthand to canonical DTOs.
- `generateContent()` at `tools/content/generate.ts:L178` validates and assembles every catalogue.
- `cleanEntry()` at `tools/content/emit.ts:L21` strips authoring blocks.
- `OUTPUTS` at `tools/content/generate.ts:L23` and `TARGET_OF` at `L115` own target paths and names.
- `collectCard()` at `tools/content/generate.ts:L161` and `nodeEntry()` at `L142` own the extra collections and embedded conversation topics.

`emitCatalogue()` at `tools/content/emit.ts:L38` is reused only for its compact entry shape and line numbering. It is not turned into a graph serialiser.

### Required seam

Extract the in memory catalogue build from `generateContent()` into a function such as `buildCatalogues()`. It returns the normalised, validated entries plus the bundle needed for shared validation findings. Keep `generateContent()` as a thin wrapper that calls this function and emits the existing TypeScript files.

Add `emitInteractionGraph()` in `tools/content/graph.ts`. It consumes the same catalogue entries and the same line index. The CLI `generate` command calls both emitters from one build result.

This gives the guarantee the user asked for. The graph nodes are the canonical entries that become `src/content/authored/*.ts`, so the graph and generated source cannot drift.

Do not parse generated TypeScript back into the graph. Do not duplicate `bundleOf()` rules in the graph emitter.

### Line index

Extend catalogue emission with a deterministic line index that records the line of each emitted entry. The existing file text must not change. Tests assert byte identical output against the current generator fixture.

## Work slices

This is code work. `code-lead` owns it and dispatches workers in this order.

1. `test-planner` extends `.opencode/scratchpad/branch-matrix.md`. Proposed row IDs are `IG-01` to `IG-09`, but the planner owns the final IDs. Every row cites a canonical document section, mainly `docs/developer/content-toolchain.md` section 5, `docs/developer/architecture.md` sections 4 and 5, `docs/developer/areas.md`, `docs/developer/testing.md` and the owning card documents for puzzles, hazards and hints.
2. `test-writer` writes red Vitest tests under `tests/content/`. The emitter is deterministic core, so red first is mandatory. Tests use injected `ContentIo` fakes from `tools/content/contracts.ts` and do not touch the browser.
3. `code-implementer` makes the smallest compliant change, runs `graphify update .` after source changes, and writes `.opencode/scratchpad/slices/ig/implementation.md` with reuse decisions and the full graphify duplication audit.
4. `code-reviewer` writes `.opencode/scratchpad/slices/ig/review.md`. It checks canonical reuse, exact generated output, graph schema, edge provenance and the duplication audit.
5. The `docs` agent updates `docs/developer/content-toolchain.md` and the relevant agent instruction files in the same slice, then keeps `docs/developer/README.md` and the key documentation references section of `.opencode/agents/code-reviewer.md` in step.
6. `code-lead` applies the approved `opencode.json` change and verifies the MCP server starts against the generated graph.

There is no browser slice. Visual checks use Graphify exports and are recorded in the implementation report.

## Red test cases

- Every canonical catalogue id has exactly one graph node.
- Generated TypeScript output stays byte identical after the seam refactor.
- Room exit edge carries direction and target room from the canonical entry.
- Item ownership edge follows `initialRoom`.
- Targeted use edge carries target item, room and effect flags.
- Actor to topic edge follows `actorId`.
- Node to topic edges follow `topicIds`, with the `defaultTopicId` edge marked.
- Topic to node edges follow `enter-node` and `exit-node` effects.
- Topic to quiz and topic to item edges follow effects and match objects.
- Every edge endpoint resolves to a node and every confidence is `EXTRACTED`.
- Node ids and ordering are stable across two builds from the same cards.
- The emitted graph is directed and loads in `graphify query`, `path` and `explain`.

## Verification gates

Run from the repository root:

```bash
npm test
npm run typecheck
npm run lint
npx prettier --check tools/content/graph.ts tools/content/emit.ts tools/content/generate.ts tools/content/cli.ts tests/content/InteractionGraph.test.ts package.json
npm run content:validate
npm run content:generate
git diff --exit-code src/content/authored
graphify query "item room flag" --graph graphify-out/interactions/graph.json
graphify path "item-clock-key" "flag-master-set" --graph graphify-out/interactions/graph.json
graphify path "topic-ai-recycling-bin" "topic-ai-respectable-yes" --graph graphify-out/interactions/graph.json
graphify export html --graph graphify-out/interactions/graph.json
graphify update .
```

`git diff --exit-code src/content/authored` proves that the refactor did not alter generated source when content is unchanged.

`code-lead` owns the final green check. A row is marked `COVERED` only with recorded evidence from one of the approved mechanisms in `docs/developer/testing.md`.

## Risks and controls

- A second mapper could drift from `bundleOf()`. Control it with the shared `buildCatalogues()` seam and a byte identical generation test.
- Parallel edges could collapse in a simple directed graph. Control it with one edge per pair and relation, with effects in metadata.
- `source_location` could mislead if it points at authored cards without line data. Control it by pointing at generated entry lines and keeping card paths as extra metadata.
- A new MCP server could be confused with the code graph. Control it with explicit graph ownership language in `AGENTS.md`, briefs and the docs update.
- Generated graph output could be treated as design authority. Control it with the derived artefact statement in this plan and in `docs/developer/content-toolchain.md`.

## Acceptance criteria

- `npm run content:generate` writes generated TypeScript and `graphify-out/interactions/graph.json` from one validated build.
- The graph and generated TypeScript stay in step for the existing accepted content.
- `interactions-local` is configured with user approval and answers `query`, `path` and `explain` against the new graph.
- Agents have documented rules for choosing the graph and for citing its nodes.
- All verification gates pass, and `code-lead` records the evidence in the branch matrix.
