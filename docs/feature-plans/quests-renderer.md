# Quest renderer (`content:render`)

`docs/developer/quests.md` is the committed draft contract for an authored
`quests.yaml` per area: the quest arc at the root, a granular step trace,
bare-ID references to every carrying artefact, and a Markdown renderer that
joins the trace with the six existing cards. This plan covers the renderer
tool only, plus the minimal toolchain prerequisite that makes a `quests.yaml`
parseable. The `quest-content` validation gate, the Boole backfill pilot and
the burner/door content migrations in the contract's §7 are separate later
slices and are out of scope here.

The site stays static and runtime-free: the renderer is a dev-time CLI over
authored YAML. It generates no TypeScript, writes no committed output by
default, and never consults code-owned interaction tables (quests.md §8).

## 1. Context

Today the sequence a player walks is knowable only by joining six cards by
hand: puzzle `dependsOn` edges and authoring notes, NPC cross-card notes,
room clue notes, hint stall notes, hazard counterplay, and the whole-game
walkthrough trace written after the fact. Writers are briefed one card kind
at a time, so the joined view is exactly what they miss.

The renderer closes that gap mechanically. Given an area ID it renders the
area's `quests.yaml` joined with the card set into one Markdown document:
root arc first (premise, goal, outline), then the step trace with effective
room and narrative point per step, entry state, derived expected actions,
and every refed artefact expanded in place. Reviewers and writer briefs
consume per-step slices of that document.

## 2. Ratified decisions

Carried from quests.md and the design iterations that produced it. The
renderer slice does not reopen them.

| #   | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Narrative order at the root is premise, then goal, then outline, then startingPoint, midpoint, payoff (§4). Steps carry a terse outline only.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| D2  | Nesting implies order; there is no order field. Quest entries run in list order. Chains inside a group may complete in any order relative to each other, and a group must fully complete before the next quest entry. Steps inside a chain run in list order (§2).                                                                                                                                                                                                                                                                                                                       |
| D3  | Depth is capped at quest, group, chain, step. The chain is a pure ordering wrapper for causal runs that must not flatten into any-order siblings (§2, §5).                                                                                                                                                                                                                                                                                                                                                                                                                               |
| D4  | `room:` and `narrativePoint:` inherit from the nearest declaring ancestor. An ungrouped step MUST author its own narrative point. Renderer prints effective values per step (§2, §5).                                                                                                                                                                                                                                                                                                                                                                                                    |
| D5  | Refs are bare artefact IDs grouped by kind on steps only. No prose, runtime data or variant conditions are copied into `quests.yaml` (§1, §6).                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| D6  | Variants expand renderer-side from the owning cards. The renderer annotates "selected at this step" only where traced entry state entails the variant's `when`, using effective precedence. Same-step producers never select their own step. All variants always print (§6).                                                                                                                                                                                                                                                                                                             |
| D7  | Expected actions derive from card `targetedUses` and `targetedPuts` rows only, plus topic menu choices. Code-owned interaction tables are never consulted. A producer living only in code shows no action line until migrated to a card row (§8).                                                                                                                                                                                                                                                                                                                                        |
| D8  | Primary-home kinds (puzzles, quizzes, hints, hazards at any level) appear in exactly one node. Repeatable kinds may recur across steps (§6).                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| D9  | Modes: full render by default; `--refs-only` and `--outline-only` override slice expansion. Slices `--step` and `--group` render one step or group with ancestor context. Output goes to stdout, or to `--out <path>` (§8).                                                                                                                                                                                                                                                                                                                                                              |
| D10 | An unresolved or wrong-kind reference is a render failure: `quest-content` findings in the `content:validate` format, non-zero exit, no output file. Absent `quests.yaml` and authored empty `quests:` are distinct cases (§3, §8).                                                                                                                                                                                                                                                                                                                                                      |
| D11 | The renderer is a reading view over parseable cards. Gate findings on other cards never block a render and are dropped silently (§5.2). The quest model walk in `render/model.ts` is the shared structural validator: its findings (depth, counts, narrative point order and overrides) fail renders now, and the later `quest-content` gate slice reuses the same walk plus the `facts.ts` tracer with a render index built from the same parsed cards (`buildCatalogues` inside the gate, no CLI IO), adding the §9 sequence-contradiction check plus status-gated completeness rules. |

## 3. Architecture

One new pure module family under `tools/content/`, wired into the existing
side-effect-free CLI seam:

```
diskIo / memoryIo (ContentIo)
        |
runCli(['render', areaId, ...flags], io, options)
        |
        +-- parseCardSet(all card files)            schema.ts (existing)
        +-- buildCatalogues(parsedSet, settings)    generate.ts (existing)
        +-- buildRenderIndex(catalogues, parsedSet)  render/index.ts (new)
        +-- walkQuestModel(questsCard, index)       render/model.ts (new)
        |     -> findings (quest-content) or typed node tree
        +-- renderQuestArea(model, index, mode)     render/* printers (new)
        |
CliRun { stdout | io.writeFile(outPath), stderr findings, exitCode }
```

Graph trace for the reuse points: `runCli` and `parseCardSet` are the CLI
entry and card parser (`tools/content/cli.ts`, `tools/content/schema.ts`);
`buildCatalogues` is the one validated, normalised build feeding both
generation and the interaction graph (`tools/content/generate.ts`), and the
renderer consumes its catalogues the same way `emitInteractionGraph` does
(`tools/content/graph.ts`). Graph edges were leads; every reuse below was
confirmed in source.

Design rules the slice must hold:

- `runCli` stays side-effect free. All file access goes through the injected
  `ContentIo`. `main()` remains the only real-filesystem entry, exactly as
  for `validate`, `scaffold`, `generate` and `graph`.
- No new dependency. YAML parsing, catalogue building, condition entailment
  and variant enumeration are existing exports.
- Deterministic output: declaration order everywhere, no timestamps, no
  sorting by ID (content-toolchain.md §5). Repeated renders of the same card
  set are byte-identical.
- Every new source and test file stays under the 600-line `max-lines` cap,
  split by responsibility following the `tools/content/graph/` precedent
  (one orchestrator plus a sibling folder split by domain).

## 4. Prerequisite slice R0: `quest` kind registration

A `quests.yaml` cannot be parsed today: `KINDS` in
`tools/content/schema/shapes.ts` has no `quest` and `cardShape` has no
`quests` collection, so a quest card fails the kind enum. No stray-key
change is needed: `strayFindings` only checks direct entries of collections
named in `COLLECTION_KEYS`, which does not include `quests`, and R0
deliberately does not add it. Only `room:` among quest node keys overlaps
`AUTHORING_KEYS`, and it is never reached by the walk while `quests` stays
out of that list. If a later slice adds `quests` to `COLLECTION_KEYS`, it
must scope the exemption to `kind: quest` cards at the same time. R0 is
scaffolding-shaped and lands first, red-first like the rest of the slice
workflow.

1. **Schema kind.** Add `'quest'` to `KINDS` and `quests: entriesShape` to
   `cardShape`. `entryShape` is a passthrough `{ id }` record, so nested
   `steps`, `chains` and `refs` records pass through untouched. No nested
   Zod shape in R0: field-level structural checking is owned by the model
   walk in `render/model.ts` (§5.4), which the later gate slice reuses.
2. **No stray-walk change.** See the paragraph above. The null walk and
   todo walk already descend the whole record and need no change:
   omitted-not-null and no-`todo` apply to quest cards as to every other
   card.
3. **Scaffold.** `content:scaffold` gains a seventh file, `quests.yaml`,
   from the same all-or-nothing refusal logic. All four scaffold
   registrations in `tools/content/scaffold.ts` gain a `quests` entry:
   `FILES` (`quests: 'quests.yaml'`), `RULES` (`quests: 'D2, D4'` plus the
   contract sections, in the same string form `ContentScaffold.test.ts`
   accepts), `SCAFFOLD_KINDS` (`quests: 'quest'`, so the header prints the
   singular kind through the existing mapping rather than the plural
   fallback), and `bodyFor` (a `quests` case emitting the contract pointer
   comment and `quests: []`). The envelope is `kind: quest`, `areaId`,
   `status: draft`, `quests: []`. An empty list is the honest skeleton
   start; the file is filled outline-first in the pilot slice, not here.
   `ContentScaffold.test.ts` expectations update from six files to seven,
   including the header kind and rules assertions.
4. **Not in R0.** ID prefix registration (`quest-`, `group-`, `chain-`,
   `step-`) in the `content-ids` gate, the `quest-content` gate itself, and
   any `quests.yaml` on disk. `AcceptedContentHandoff.test.ts` enumerates
   accepted card files on disk and is untouched. `buildCatalogues` ignores
   the `quests` collection (it is in neither `EMITTED_EXTRA_COLLECTION_KEYS`
   nor the canonical adapter kinds), so generation output is unchanged and
   `content:generate` stays clean with R0 landed.

## 5. Renderer design

### 5.1 CLI contract

`runCli` gains a `render` branch. Argument grammar, all after the area ID:

```
render <area-id> [--step <id> | --group <id>] [--refs-only | --outline-only] [--out <path>]
```

- Unknown flags, a missing area ID, both slice flags, or both mode flags
  print usage to stderr and exit 1. The two mode flags combined are an
  error rather than a precedence guess (quests.md §8 gives mode flags
  precedence over slices, not over each other).
- `<area-id>` is the bare directory name, matching the scaffold command.
  The quest card read is `<area-id>/quests.yaml`.
- **Absent file.** The render branch checks
  `io.exists('<area-id>/quests.yaml')` before parsing anything. Absent is
  a render failure with one finding, exit 1, no stdout render:
  `<area-id>/quests.yaml:<areaId> — no quests.yaml found for area
'<areaId>' — quest-content`. Because the check precedes
  `parseCardSet`, absence takes precedence over every parse finding, and
  a present but unparseable file never takes this branch: it fails on
  its quests-path parse findings (§5.2 step 2) instead. This is renderer
  behaviour; the later gate
  reports absence as a warning under quests.md §3 and §9, which is a
  different command with a different contract. An authored empty `quests:`
  list is not a failure: every mode renders the heading-only document
  `# <areaId>` followed by `No quests authored for this area.` and exits 0.
  Slice flags against an empty list fail as unknown slice IDs.
- On success the Markdown goes to `stdout` lines of `CliRun`, or, with
  `--out`, through `io.writeFile(resolvedPath, text)` and
  `wrote <resolvedPath>` on stdout. On render failure, findings print to
  stderr in the `path:entry — message — quest-content` format
  (`findingLines` in `cli.ts`), exit code is 1, and no output is written.
- **`--out` resolution** happens in exactly one place: the `runCli`
  render branch resolves the flag through the pure exported helper
  `resolveOutPath(path, rootDir)` in `cli.ts` (absolute paths pass
  through unchanged; relative paths resolve against `rootDir`, the
  `ROOT` constant the branch passes, i.e. the process working directory
  the npm scripts run from) and hands the absolute result to
  `io.writeFile`. `diskIo.writeFile` gains absolute-path passthrough
  ahead of its existing root/content base logic, by path shape rather
  than by caller: scaffold and generate writes are always relative and
  unaffected, renderer writes are always absolute by construction, so
  no write-kind marker and no `ContentIo` change (§6) are needed.
  Memory-IO tests record the resolved string the branch passes; the
  resolver table itself is pinned by direct unit tests of the helper
  with explicit `rootDir` values, no disk access.
- `package.json` gains `"content:render"` beside the other four `content:*`
  scripts. No other script changes.

### 5.2 Input assembly

The render branch follows the graph/generate path in `cli.ts`:

1. Read every card file through the injected `ContentIo`
   (`cardFilesOf(io)`), including `spec-topics.yaml`. The index is
   whole-card-set because refs may cross areas (toolchain §2 permits
   cross-card actor binding; the game-wide AI actor lives in
   `entry-interface` while quests in other areas ref it).
2. `parseCardSet`. Findings whose path is the area's `quests.yaml` block
   the render (the quest model cannot be walked reliably). Shape findings
   on other cards do not block and are dropped silently: the index builders
   are total functions over records (`asRecord`, `asText`), a reading view
   over a draft area is a stated use (D11), and stdout must stay clean
   Markdown for piping into briefs. A successful render therefore never
   claims validation; `content:validate` remains the only validity signal.
3. `buildCatalogues(parsedSet, settings)` with the generation settings the
   graph branch uses (`topicOverlap: true`, retired keyword findings off).
   The renderer consumes `catalogues` and the parsed card set (for
   `cardPaths` source attribution and the raw scenery `targetedPuts`
   overlay, §5.3) and ignores
   `build.ok` and every gate finding, for the reason in step 2; entries are
   built regardless, as they are for graph inspection. Catalogue shapes
   differ by source, and the index (§5.3) is written against the real ones:
   - Canonical `bundleOf` entries: worlds, areas, rooms, items, actors and
     questions. Rooms carry normalised exits (`targetRoomId`,
     `preconditions`, optional `blockedText` and `stateText`),
     `entryEffects`, and canonical scenery (`targetedPuts` overlaid from raw cards, §5.3). Items carry
     scoped-alias objects (`{name, scope}` after `aliasEntries`), typed
     fields with defaults applied and extra authored keys dropped, and
     `targetedUses`/`targetedPuts` copied verbatim. Questions carry
     canonical options after `optionTextOf` conversion.
   - Raw `cleanEntry` copies via `EMITTED_EXTRA_COLLECTION_KEYS` and
     `TARGET_OF`: actorStates, conversationTopics, quizzes, puzzles,
     hazards, hints (from `hintSequences`) and specTopics (from `topics`).
     These keep authored field names verbatim with only `authoring:`
     stripped. Conversation topics additionally pass `emittedTopic`, which
     rewrites a `special` match to the inert `askTell` catch-all.
   - Nodes: `nodeEntry` copies with `topicIds` replaced by embedded
     `topics` in declared order and the authoring-only `actorId` dropped.
4. The quest model itself is read from the parsed `quests.yaml` record,
   not from catalogues, because generation emits nothing for this kind
   (§4, item 4).

`CoverageOptions` does not apply: render resolution failures are its own
`quest-content` findings, and topic-overlap checking is a gate concern
belonging to the later gate slice.

### 5.3 Index

`render/index.ts` builds ID maps from the catalogues, one map per slot kind:

| Map         | Source                                                                                                                                                            | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| rooms       | `catalogues.rooms`                                                                                                                                                | Keyed by room ID.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| scenery     | `catalogues.rooms` canonical scenery, flattened with owning room ID, enriched with raw `targetedPuts` by (room ID, scenery ID) from the parsed rooms cards (§5.2) | Canonical-first: `sceneryOf` in `adapt.ts` keeps `id`, scoped-alias objects and the normalised description but drops `targetedPuts` declared on scenery entries, so the index overlays those rows verbatim (as item rows are copied) onto the canonical entry. Aliases and descriptions print in the same canonical forms as every other map, with no raw alias unwrapping; only the put rows are raw-sourced, keeping them reachable for Actions (§5.7). |
| items       | `catalogues.items`                                                                                                                                                | Includes `targetedUses`, `targetedPuts`, variants verbatim.                                                                                                                                                                                                                                                                                                                                                                                               |
| actors      | `catalogues.actors`                                                                                                                                               | Name, aliases, `initialStateId`, `displayName`.                                                                                                                                                                                                                                                                                                                                                                                                           |
| actorStates | `catalogues.actorStates`                                                                                                                                          | `stateDesc`.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| topics      | `catalogues.conversationTopics`                                                                                                                                   | Raw topics; node-embedded copies resolve to the same IDs.                                                                                                                                                                                                                                                                                                                                                                                                 |
| nodes       | `catalogues.nodes`                                                                                                                                                | Embedded `topics` in declared order, `defaultTopicId`.                                                                                                                                                                                                                                                                                                                                                                                                    |
| puzzles     | `catalogues.puzzles`                                                                                                                                              | Requirements, `onSolve`, `dependsOn`, `topicId`, `score`.                                                                                                                                                                                                                                                                                                                                                                                                 |
| quizzes     | `catalogues.quizzes` + `catalogues.questions`                                                                                                                     | Questions joined by `questionIds` in authored order.                                                                                                                                                                                                                                                                                                                                                                                                      |
| hazards     | `catalogues.hazards`                                                                                                                                              | Trigger, `when`, effects, `once`.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| hints       | `catalogues.hints` (from `hintSequences`)                                                                                                                         | Targets, levels with unlocks, `cooldownTurns`.                                                                                                                                                                                                                                                                                                                                                                                                            |
| specTopics  | `catalogues.specTopics` (raw `cleanEntry` copies, §5.2)                                                                                                           | Authored field names verbatim: title, spec reference, status, evidence as carded.                                                                                                                                                                                                                                                                                                                                                                         |

Every map entry also records its `cardPaths` source for the pointer line
and for finding messages. Duplicate IDs across kinds are resolved by slot:
a `refs.puzzles` entry only ever looks in the puzzles map, so a wrong-kind
reference is a resolution failure naming the slot (quests.md §6), never a
cross-kind hit.

### 5.4 Quest model walk

`render/model.ts` converts the raw `quests` array into a typed tree:

```ts
interface QuestNode {
  id;
  title;
  premise;
  goal;
  outline;
  startingPoint;
  midpoint;
  payoff;
  room;
  specTopics;
  teaching?;
  completesWith;
  hazards;
  entries: EntryNode[];
}
type EntryNode = StepNode | GroupNode;
interface GroupNode {
  id;
  title?;
  outline;
  narrativePoint;
  room?;
  hazards;
  chains: ChainNode[];
}
interface ChainNode {
  id;
  title?;
  outline;
  narrativePoint?;
  room?;
  steps: StepNode[];
}
interface StepNode {
  id;
  title?;
  outline;
  narrativePoint?;
  room?;
  refs;
}
```

Node kind is read from structure, not from a type field: a quest entry with
`chains` is a group, an entry with `refs` or no children is a step, a group
child is a chain. The walk resolves and validates, collecting
`quest-content` findings instead of throwing (the toolchain walkers are
total over malformed records):

- Missing or blank `id`, `outline` or root narrative fields; a group with
  fewer than two chains; a chain with fewer than one step; steps inside a
  step or chains outside a group (depth).
- `narrativePoint` missing where §5 requires it (ungrouped step, group),
  invalid enum value, or a chain/grouped step carrying a different value
  from its inherited one.
- Non-decreasing narrative points along ordered quest entries, where a
  group contributes its single effective point.
- Effective room per step by nearest-ancestor inheritance (§2); declared
  rooms must resolve in the rooms map.
- `specTopics` entries must resolve.
- `plainTakes` list shape and ID resolution: a malformed list or entry,
  including an empty list, an unresolved ID, or an ID resolving to a
  non-item. Placement outside a step is a `quest-content` gate finding, not
  a render failure.
- Root `completesWith` splits into two distinct checks with different mode
  behaviour. **Final step** is defined over authored entries, because
  completion order inside a trailing group is any-order: when the last
  entry is a step, that step; when it is a group, every step of every
  chain in that group is a final-candidate step; when the quest has no
  entries, there is no final step. **Resolution** (the ID exists in the
  puzzles or quizzes map) fails only renders that expand the proof
  name: the full render and slice renders without a mode flag.
  `--refs-only` prints the raw authored ID and `--outline-only` omits
  the line, and neither fails on resolution, so a draft skeleton naming
  an allocated but not yet authored puzzle or quiz (§10) can still be
  skimmed; quests.md §9 makes that case a draft warning for the gate,
  and §8's unresolved-reference failure binds the expanding views that
  would print a name. **Final-step appearance** (the ID appears in a
  final-candidate step's `puzzles` or `quizzes` refs) fails only the
  full render, and only when some final-candidate step refs any puzzle
  or quiz at all while none refs the `completesWith` ID. A skeleton
  whose final entry refs no puzzle or quiz, and a zero-entry quest,
  render in full with the annotation `Completes with: <name> (<id>)
(not yet refed)` and no failure. Refs-only and outline-only never
  fail on appearance. The later gate slice promotes appearance to a
  `reviewed`-status error under quests.md §9; the renderer rule here
  is the render-time subset.

Refs are kept as authored ID lists per slot, in file order. The walk does
not check primary-home uniqueness or completeness: those are
`quest-content` gate errors at `reviewed` status (quests.md §9), and the
renderer slice deliberately does not implement them. A `plainTakes` ID that
resolves to a non-item draws only the resolution finding; the gate's
portability, `refs.items` membership and duplicate checks skip it. The walk's own
structural findings (depth, counts, narrative point rules above) are the
shared validator core declared in D11: `model.ts` exports the walk and its
findings, the renderer fails on them now, and the gate slice reuses the
same walk plus the `facts.ts` tracer with a render index built from the
same parsed cards (`buildCatalogues` inside the gate, no CLI IO),
adding the §9 sequence-contradiction check plus the status-gated
completeness rules. Skeleton
review therefore catches narrative-order and override defects at render
time, before the gate exists.

### 5.5 Effective precedence and traced facts

`render/facts.ts` owns the sequence semantics both the entry-state block
and variant annotation depend on (quests.md §2, §6, §9).

**Effective precedence** is a partial order over steps: step A precedes
step B when A sits earlier in the same chain, or A's entry completes before
B's entry begins (an earlier quest entry, or any step of a group entry that
ends before a later quest entry). Steps in different chains of one group
never precede each other. The walk stamps each step with a comparable
position key (entry index, then chain index or none, then step index) and
precedence is computed from those keys plus the group boundary rule.

**Entry state** for a step is the set of facts produced by steps that
effectively precede it, plus facts its own refs assert (refed actor states,
effective room). Producers are extracted from catalogue artefacts the step
refs:

| Producer artefact     | Facts extracted                                                                                                                                                                                                                                                                                                               |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Puzzle `onSolve`      | `set-flag` flags, `grant-item` items, `complete-topic` topics, `puzzle-solved` itself, actor states set.                                                                                                                                                                                                                      |
| Quiz `onPass`         | `quiz-passed:<id>`, `set-flag` flags, completed topic, actor states set. (`onFail` effects are printed, not traced as entry facts, because the pass path is the traced route; see §10 open point 2.)                                                                                                                          |
| Topic effects         | `set-flag` flags and actor states from effects, and `npc-knows` **only** from an explicit `learn-topic` effect naming that actor and topic. Refing a topic alone learns nothing: the runtime grants knowledge only through `learn-topic`, so a refed topic with no such effect produces no `npc-knows` fact.                  |
| Room `entryEffects`   | `set-flag` flags, items and topics as per effect kind, attributed to steps whose effective room is that room and that are not the step that first enters it in the trace (entry effects fire on entry, so they feed later steps).                                                                                             |
| Node `onEnterEffects` | `set-flag` flags and `learn-topic` facts, attributed to steps refing that node.                                                                                                                                                                                                                                               |
| Targeted row effects  | `set-flag` flags, `grant-item`/`remove-item` items, per §5.7 attribution. Only rows whose `roomId` matches the step's effective room produce facts. A wildcard `targetedPuts` row produces facts only on a step refing its target in the row's room. Rows scoped to any other room print in Actions (§5.7) but trace nothing. |
| Plain take            | `has-item` for each ID in the step's `plainTakes` list, sourced to the item ID. The atom feeds effectively later steps only, and it is produced even when the item is already held. A targeted use never retracts it: only a traced `remove-item` or destructive put does.                                                    |
| Hazard effects        | Printed under the hazard; not traced as producers (hazards are pressures on a step, not progress through it).                                                                                                                                                                                                                 |

Within a step, fact sources apply in this order: puzzles, quizzes, topics,
nodes, credited targeted rows, plain takes, locks.

Facts are applied step by step in effective-precedence order for chains and
ordered entries. Inside a group, each chain's facts start from the facts
effective at the group entry and never from a sibling chain. Item facts are
conservative: a granted or plainly taken item counts as held until a traced
`remove-item` or destructive put removes it; untraced consumption stays
unmarked rather than
guessed.

**Annotation entailment** builds an `all` condition from the entry facts
(`flag-set`, `has-item`, `npc-knows`, `puzzle-solved`, `topic-complete`,
`visited-room`, `actor-state` for refed states, `in-room` for the effective
room) and calls the existing
`doesEntail(factsCondition, variant.when)`
(`src/core/rules/ConditionEntailment.ts`). Conditions the trace cannot
settle (`counter-at-least`, lives, consumed-item ambiguity) entail nothing
and stay unmarked. This reuses the one reasoner the variant shadowing gate
already trusts, including its documented reach limits. The `visited-room`
fact set is defined exactly: rooms effectively entered by preceding steps
(their effective rooms and `refs.rooms`), excluding the current step's own
effective room, so a first entry selects the default text and only a later
re-entry annotates a self-visit variant.

### 5.6 Artefact printers

One printer per kind, in `render/artefacts/` split by domain following the
`graph/` precedent. All printers are total over malformed catalogue data:
a missing field prints its heading with the available fields, never throws.
Printer outputs follow the quests.md §8 item 3 slot order within each step.
Covered text fields are driven by the exported `VARIANT_TEXT_FIELDS`
registry from `src/content/VariantTextValidation.ts` (R2 exports the
registry; printers iterate its item, room, scenery and topic field lists
instead of re-listing field names, so a new covered field renders with no
printer edit).

| Printer     | Prints                                                                                                                                                                                                                                                                                                                                                                               |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| rooms       | Title; description variants (§5.9); exits in authored order with direction, target room name and ID, preconditions humanised (§5.8 conditions), `blockedText`, and `stateText` entries. The effective room prints in full at its first step; a step whose effective room differs only by inheritance still prints the room at that step if it is the first appearance in the render. |
| items       | Name and aliases; portable/fixture/lock summary where declared (`fixture`, `locked`, `unlockedBy` names); every covered text field for the item owner kind in the exported `VARIANT_TEXT_FIELDS` registry, each via the variant printer; `targetedUses` and `targetedPuts` rows in full (also summarised in Actions, §5.7).                                                          |
| scenery     | Owning room name and ID; aliases; description variants (§5.9).                                                                                                                                                                                                                                                                                                                       |
| actors      | Display name or first alias as heading name; aliases; initial state name. Actors are exempt from pointer reduction (§5.10): this short entry is all the catalogue prose an actor ref carries, so it prints in full at every appearance.                                                                                                                                              |
| actorStates | State ID, `stateDesc` for each refed state, in ref order.                                                                                                                                                                                                                                                                                                                            |
| topics      | Prompt (menu label); `match` summary for `askTell` (`objectIds` names); `isActive` condition humanised, including `npc-knows` gating; each response via the variant printer. Topics print in listed order per step.                                                                                                                                                                  |
| nodes       | Embedded topics in declared order with `defaultTopicId` marked, each topic printed by the topics printer. Attribution follows the node's `actorId` where the raw card carries it; catalogues drop it, so the render names the node ID and its topics only.                                                                                                                           |
| puzzles     | Requirements humanised; `dependsOn` names; `onSolve` effects humanised including message text; `topicId` and score.                                                                                                                                                                                                                                                                  |
| quizzes     | Actor name, `topicId`, pass mark and score; each question in `questionIds` order: prompt, options with correct markers, explanation; `onPass` and `onFail` effects humanised.                                                                                                                                                                                                        |
| hazards     | Trigger humanised, `when` condition, effects, `once`. Charged at quest or group level, hazards print under that heading before its steps.                                                                                                                                                                                                                                            |
| hints       | Targets by name and ID; levels in order with level number, unlock condition humanised, text; `cooldownTurns`.                                                                                                                                                                                                                                                                        |
| specTopics  | Root-level line per topic: title, spec reference, status. Default is this one-line form (see §10 open point 1).                                                                                                                                                                                                                                                                      |

Authoring blocks never print. Catalogue entries are already stripped by
`cleanEntry`, and the renderer's contract is runtime text plus derived
actions (quests.md §1). The one deliberate exception a reviewer may ask for
is item `authoring.useNotes`, which today is where several code-owned rows
are documented; §5.7 makes those rows' absence visible instead, by design.

### 5.7 Actions derivation

The Actions block (rendered item 2, quests.md §8) is computed in
`render/actions.ts` from card rows on refed items only:

- **`targetedUses`** declared on a refed item: one line per row,
  `USE <item name> ON <target name>`, with room name and ID, `requires`
  flags humanised, and effects summarised (set flags, granted items,
  message presence). Rows for the step's effective room sort first, other
  rooms after, declaration order within each group (quests.md §6).
- **`targetedPuts`** declared on a refed target, or naming a refed put
  item: `PUT <put item> INTO <target>`, wildcard rows (no `itemId`) as
  `PUT <any item> INTO <target>`, with room, destructive marker where the
  row destroys or transfers the put item, and effects. Destructive
  detection reuses the exported `isPutDestructive` predicate from
  `tools/content/gates/common.ts` (exported in R2) rather than a second
  definition.
- **Topics** refed by the step print as menu choices: the topic prompt as
  the player sees it in the conversation menu.
- The block prints when any targeted row or topic exists for the step;
  otherwise it is omitted entirely.

No code table is read. The current Boole burner and bell-cord rows live in
`AUTHORED_USES`, so their steps render no Actions block today. That is the
intended visible gap (quests.md §7 migration note), and the plan's tests
pin it: a fixture item with a card `targetedUses` row produces the line, a
fixture item with only prose produces none.

### 5.8 Conditions and effects humaniser

`render/conditions.ts` prints the shared condition and effect unions in
words. It is a printer only: no evaluation, no new condition kinds.

- Conditions: `flag-set` (``flag `<flag>` set``), `has-item` (`` holding
`<item name>` ``), `item-open`/`item-unlocked`, `visited-room`,
  `in-room`, `in-area`, `topic-complete`, `npc-knows`, `actor-state`,
  `in-node`, `puzzle-solved`, `quiz-passed`, `counter-at-least`, and
  `all`/`any`/`not` joined with commas and parentheses. IDs resolve to
  catalogue names where the index has them, with the ID always shown.
- Effects: every member of the `Effect` union in
  `src/core/effects/Effect.ts` prints in words: `set-flag` (`` sets
`<flag>` ``), `message` with its full text on the following indented
  line, `change-lives` with delta and reason, `complete-topic` (`` completes topic `<id>` ``), `grant-item` and `remove-item` with item name
  and ID, `transfer-item` (item, from owner, to owner), `move-player` with
  destination and reason, `set-actor-state` (actor and state names),
  `learn-topic` (`` <actor> learns topic `<topicId>` ``), `enter-node` and
  `exit-node` with actor and node names, `set-puzzle-active` and
  `set-puzzle-solved` with puzzle name, `schedule` with the scheduled
  event ID and kind where the payload carries them, `start-quiz` with quiz
  and actor names, `show-hint` with hint ID, level and text, `ask-question`
  with prompt and options, `evaluate-answer` with the chosen option,
  correctness and explanation, `end-quiz` with passed or failed outcome,
  and `announce-hazard` with the hazard name. Destruction markers for
  destructive put rows come from §5.7. A kind outside the union prints the
  kind plus a compact JSON rendering, so a future union member degrades to
  visible text instead of dropping silently. The JSON fallback exists only
  for kinds outside the union.
- Triggers: every member of the `Trigger` union in
  `src/core/rules/Trigger.ts` prints in words: `on-room-enter` (entering
  the named room), `on-turn` (every turn), `on-verb` (on the named verb),
  `on-item-used` (using the named item), `on-event` (on the named event
  type), and `on-schedule` (on scheduled event `<eventId>`). A trigger kind
  outside the union, like an unknown condition kind, prints the kind plus
  a compact JSON rendering rather than dropping.

The humaniser is shared by entry state, actions, exits, requirements,
hazard triggers, hint unlocks and variant `when` headings, so one
vocabulary serves the whole document.

### 5.9 Variant printing and markers

`render/variants.ts` prints a covered text field (plain string or block):

- Plain string: verbatim, paragraph breaks preserved.
- Block: variants in authored order under sub-headings
  (`Variant when <condition humanised>`), each followed by its text; the
  `default` last under a `Default` sub-heading (quests.md §6). A variant
  entailed by the step's traced entry state (§5.5) carries the suffix
  `(selected at this step)`.
- Variant-bearing fields always expand in full at every appearance
  (quests.md §8). Non-variant catalogue prose follows first-appearance
  reduction (§5.10).

Room description entity markers (`${item:<id>}`, `${npc:<id>}`) render as
`<name> (<id>)` using the index names. Unknown marker IDs render as the raw
marker text, visible rather than dropped. No other Markdown is rewritten:
authored emphasis and hard breaks pass through unchanged.

### 5.10 Modes, slices, dedupe and headings

Heading scheme (stable, ID-bearing, so anchors survive prose edits). Every
heading uses the node's `title` when present and its `outline` otherwise,
with the ID always appended. Levels never skip:

```
# <quest title> (<quest id>)
<root fields in the fixed order below>
## Hazards                                     [quest-charged hazards]
### <hazard name> (<hazard id>)
## <group title or outline> (<group id>)        [grouped entries]
### Hazards                                    [group-charged hazards]
#### <hazard name> (<hazard id>)
### <chain title or outline> (<chain id>)
#### <step title or outline> (<step id>)        [grouped steps]
##### Entry state / Actions                     [step blocks, when printed]
##### Items / Topics / Puzzles / ...            [per-kind sub-headings]
###### <artefact name> (<artefact id>)
##### Exit state                                [step block, when printed]
## <step title or outline> (<step id>)          [ungrouped steps]
### Entry state / Actions                       [step blocks, when printed]
### Items / Topics / Puzzles / ...              [per-kind sub-headings]
#### <artefact name> (<artefact id>)
### Exit state                                  [step block, when printed]
```

Block levels follow the diagram with no skips: entry-state, actions and
exit-state headings sit one level below their step (H5 for a grouped
step, H3 for an ungrouped step), sharing that level with the per-kind
sub-headings; level-charged hazard kind headings sit one level below
the charging heading (H2 under the quest, H3 under a group) with the
hazard artefact heading one level deeper. The trace line is not a
heading.

Root fields print in this fixed order regardless of file order, for
deterministic output: premise, goal, outline, startingPoint, midpoint,
payoff, room (name and ID), spec topics (one line each), teaching,
`Completes with: <name> (<id>)`, then level-charged quest hazards.
`completesWith` visibility is pinned per mode: the full render and
slice renders without a mode flag print the resolved name and ID at
the root, with the not-yet-refed annotation of §5.4 where it applies;
`--refs-only` prints the raw authored ID as a root ref line and does
not resolve it; `--outline-only` prints only premise, goal and outline
at the root and omits the line entirely (§5.4 resolution modes).

- **Full** (default): every quest in the file, every ref expanded subject
  to first-appearance reduction.
- **`--refs-only`:** headings, trace lines (effective room, narrative
  point) and ref ID lists per slot. No card prose, no actions, no entry
  state. Works on a draft skeleton with partially filled refs, including
  one whose `completesWith` names an allocated but not yet authored ID
  (printed raw, unresolved, per §5.4).
- **`--outline-only`:** root premise, goal and outline, then every group,
  chain and step heading with its trace line. No refs, no artefacts, and
  no `Completes with:` line: root resolution is not checked in this mode
  (§5.4). This is the skeleton review view.
- **Slices:** `--step <id>` renders the quest root fields, ancestor group
  and chain outlines, then the one step in full. `--group <id>` renders
  the root fields and the group with all chains. Mode flags override slice
  expansion (quests.md §8). An unknown slice ID is a render failure naming
  the ID.
- **Dedupe:** the first full appearance of an artefact wins. Later
  appearances print the artefact heading at its level plus `Seen earlier
under <anchor>` linking to the first heading anchor. Exemptions:
  variant-bearing fields (§5.9), clue-surface first appearances (which are
  the first appearance by construction), actor short entries (§5.6, which
  print in full at every appearance because they carry no fuller prose to
  reduce), and slice renders, which always expand in full subject to mode
  flags.
- **Level-charged hazards** print under their quest or group heading before
  the steps they press on, keyed by the same dedupe registry.

## 6. Module layout

| File                                                | Responsibility                                                                                                                                                                             | Budget |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| `tools/content/render.ts`                           | Orchestrator: assemble inputs, walk the model, emit the Markdown string or `quest-content` findings. Pure; no IO.                                                                          | ~300   |
| `tools/content/render/index.ts`                     | Catalogue ID maps per slot kind, canonical scenery flattening with raw `targetedPuts` overlay by (room, scenery) ID, name resolution helpers.                                              | ~200   |
| `tools/content/render/model.ts`                     | Raw quest walk into the typed tree; structural findings; inheritance and final-step resolution.                                                                                            | ~300   |
| `tools/content/render/facts.ts`                     | Effective precedence, producer extraction, entry-state snapshots, entailment annotation inputs.                                                                                            | ~300   |
| `tools/content/render/actions.ts`                   | Actions derivation from `targetedUses`/`targetedPuts` rows and topic prompts.                                                                                                              | ~200   |
| `tools/content/render/variants.ts`                  | Covered-text printing, variant headings, selected annotation, marker substitution.                                                                                                         | ~200   |
| `tools/content/render/conditions.ts`                | Condition and effect humaniser shared by every printer.                                                                                                                                    | ~250   |
| `tools/content/render/artefacts/rooms-items.ts`     | Room, exit and scenery printers; item printer with registry-driven covered fields and lock summary.                                                                                        | ~350   |
| `tools/content/render/artefacts/actors-topics.ts`   | Actor short entries, actor state descriptions, topic and node printers with gating.                                                                                                        | ~350   |
| `tools/content/render/artefacts/puzzles-quizzes.ts` | Puzzle and quiz/question printers.                                                                                                                                                         | ~300   |
| `tools/content/render/artefacts/hazards-hints.ts`   | Hazard and hint printers, level-charged hazard placement.                                                                                                                                  | ~200   |
| `tools/content/render/markdown.ts`                  | Heading and anchor generation, list and trace-line formatting, dedupe registry.                                                                                                            | ~150   |
| `tools/content/cli.ts` (edit)                       | `render` branch in `runCli` resolving `--out` via pure `resolveOutPath` (§5.1) before `io.writeFile`; `diskIo.writeFile` gains absolute-path passthrough ahead of its existing base logic. | small  |
| `package.json` (edit)                               | `content:render` script.                                                                                                                                                                   | 1 line |

No changes to `src/**`, generated catalogues, or any card. `contracts.ts`
is unchanged: `ContentIo.writeFile` already carries arbitrary text to a
path, and `diskIo` only gains absolute-path passthrough, which needs no caller marker because renderer writes arrive absolute by construction and scaffold/generate writes stay relative.

## 7. Testing

Red-first per slice (testing.md sequencing for the deterministic toolchain
core): test-planner matrix rows first, test-writer red Vitest tests against
the rows, then code-implementer. Tests import the render modules and
`runCli` through the injected `ContentIo` seam. The seam helpers are
`memoryIo` and `loadCliSeam` in `tests/fixtures/interactionGraph.ts` (the
pattern `InteractionGraph.test.ts` uses); `loadCliSeam` types the third
`runCli` argument as graph sources, so render tests pass render options
explicitly through the same loader shape or the `contentToolchain.ts`
`loadCli` loader with its `MemoryContentIo`, whichever the test-writer
pins first against the real signatures. No test touches the real
filesystem, the real card set, the clock or the network.

Fixture shape: one synthetic area built as in-memory card literals —
`spec-topics.yaml` stub with one topic, a rooms card with two rooms (one
variant description with an `or-burner-lit`-style flag variant, one exit
with preconditions and `stateText`, one room `entryEffects` row), items
covering a plain description, a variant `useText`, a `targetedUses` row
and a wildcard `targetedPuts` row on a container fixture, plus a locked
fixture item (`fixture`, `locked`, `unlockedBy`) for the lock summary,
scenery with a variant description and a scenery-declared `targetedPuts`
row, an NPC with before/after states and a two-topic ladder where the first
topic carries a `learn-topic` effect and the second a plain effect (the
negative case for QR-VAR-04), one node refed by a step carrying an `onEnterEffects` learn-topic row, one puzzle, one quiz with two questions,
hazards charged at quest level, group level and step level, one hint
sequence, and a quests card exercising quest, group, chain, ungrouped step,
inherited room and narrative point, and every refs slot. Assertions combine
an exact golden render for a minimal skeleton quest with targeted substring
and ordering assertions for the full fixture, so prose edits in one printer
do not rewrite unrelated goldens.

| Test file                                    | Covers                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/content/QuestSchemaKind.test.ts` (R0) | Kind registration parses; no stray-walk change (quest `room:` unflagged only because `quests` is absent from `COLLECTION_KEYS`, other kinds still flag a stray `room:`); scaffold writes seven files through all four registrations and refusal stays atomic; generation output unchanged with a quests card present.                                                                             |
| `tests/content/QuestRender.test.ts`          | CLI grammar and failures; `--out` through memory IO plus direct `resolveOutPath` unit tests; modes and precedence; slices with ancestor headings; fixed root field order including `Completes with:`; trace lines with inherited room and narrative point; refs-only on a draft skeleton; absent quests.yaml vs authored empty `quests:`; unknown slice ID; structural walk failures (QR-MDL-01). |
| `tests/content/QuestRenderArtefacts.test.ts` | Every printer in §5.6 against the fixture: rooms/exits/stateText, item text fields and lock summary, scenery variants, actor states, topic gating in words, node order with default marked, puzzle requirements and solve text, quiz questions with correct markers and pass/fail effects, hazard trigger/when, hint levels and unlocks, spec topic line.                                         |
| `tests/content/QuestRenderActions.test.ts`   | Actions derivation: targetedUses line format and room-first grouping, targetedPuts specific and wildcard lines, topic menu choices, no-block rule with `useText` fallback still printing, and the negative test that an item with only prose (the burner shape today) yields no action line.                                                                                                      |
| `tests/content/QuestRenderVariants.test.ts`  | Variant printing order and default-last labelling; selected annotation from effectively earlier producers (same-chain, earlier entry), no annotation from sibling chains or same-step producers, annotation through `doesEntail` reach limits (counters unmarked); marker substitution including unknown IDs; plain strings verbatim.                                                             |
| `tests/content/QuestRenderDedupe.test.ts`    | First-appearance expansion and pointer lines with anchors; slice renders always expand; variant fields and clue surfaces exempt from reduction; level-charged hazards under quest and group headings.                                                                                                                                                                                             |

Existing suites that must stay green untouched: `ContentScaffold.test.ts`
(only its file-count expectations change in R0), `ContentGeneration` and
`InteractionGraph` suites (proving R0 and the renderer did not alter
generation), and `AcceptedContentHandoff` (no quests card on disk).

## 8. Slice sequence

1. **R0 prerequisite (schema and scaffold).** §4 items 1 to 3. Red tests
   first (`QuestSchemaKind.test.ts`), then implementation, then review.
   No renderer code in this slice.
2. **R1 model and CLI skeleton.** `render/model.ts`, `render/index.ts`,
   `render/markdown.ts`, the `runCli` render branch with full, refs-only
   and outline-only modes over the quest tree, and stdout only. Artefact
   refs print as ID lists (the refs-only form) in full mode for this slice.
   `--out` lands here through the `runCli` resolution and `diskIo`
   absolute-passthrough change (§5.1) so the CLI surface
   is complete before printers arrive.
3. **R2 artefact printers.** `render/artefacts/` folder per §6
   (rooms-items, actors-topics, puzzles-quizzes, hazards-hints),
   `render/conditions.ts`, `render/variants.ts` with annotation,
   dedupe registry wired. Two export-only edits in existing files land
   here: `VARIANT_TEXT_FIELDS` exported from
   `src/content/VariantTextValidation.ts` and `isPutDestructive`
   exported from `tools/content/gates/common.ts` (both unexported
   today). Entry-state and exit-state blocks print from
   `render/facts.ts` producer extraction.
4. **R3 actions.** `render/actions.ts` and the Actions block, including
   the negative code-row test. No card changes: the burner migration is
   content-editor work in the pilot slice, and until it lands those steps
   render no action line by design.
5. **Docs alongside each slice** through the `docs` agent (§11). Each
   slice closes with code-reviewer findings resolved, then `code-lead`
   runs `npm test`, `npm run typecheck`, `npm run lint` and scoped
   Prettier, and commits. No browser-tester slice: this is a dev CLI with
   no UI surface, verified by the Vitest suites above.

## 9. Test matrix rows

For the test-planner to ratify into `branch-matrix.md` with mechanism and
evidence per row. Each row cites its contract section.

| ID          | Behaviour                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| QR-R0-01    | A `kind: quest` card parses with no shape finding; nested steps, chains and refs survive parsing. (quests.md §3)                                                                                                                                                                                                                                                                                                                                                                                                                          |
| QR-R0-02    | No stray-walk change: `quests` stays out of `COLLECTION_KEYS`, so a quest node's `room:` is not flagged while a stray `room:` on another kind still is. (content-toolchain.md §2 D4)                                                                                                                                                                                                                                                                                                                                                      |
| QR-R0-03    | Scaffold writes seven files including `quests.yaml` with `quests: []`; refusal remains atomic when any target exists. (quests.md §3)                                                                                                                                                                                                                                                                                                                                                                                                      |
| QR-R0-04    | `content:generate` output is byte-identical with and without a quests card in the set. (quests.md §1)                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| QR-CLI-01   | `render <area>` with no flags prints the full render to stdout and exits 0. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| QR-CLI-02   | Missing area ID, unknown flag, `--step` with `--group`, or both mode flags exit 1 with usage on stderr and no stdout render. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                                                               |
| QR-CLI-03   | `--out` writes the identical text through the injected IO and prints `wrote <resolvedPath>`; `resolveOutPath` unit tests pin absolute passthrough and root-relative resolution with no disk access, and the memory-IO recorded path equals the resolved string the branch passes. (quests.md §8)                                                                                                                                                                                                                                          |
| QR-CLI-04   | An unresolved or wrong-kind ref fails the render with `quest-content` findings in `path:entry — message — gate` format, exit 1, and no `--out` write. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                                      |
| QR-CLI-05   | An unknown `--step` or `--group` ID fails naming the ID. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| QR-MODE-01  | `--refs-only` prints headings, trace lines and ref lists with no card prose, on a fully filled and on a draft skeleton card alike. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                                                         |
| QR-MODE-02  | `--outline-only` prints root premise, goal, outline and every group, chain and step outline with effective room and narrative point, prints no `Completes with:` line and never resolves it, whatever slice is selected. (quests.md §8)                                                                                                                                                                                                                                                                                                   |
| QR-MODE-03  | `--step` renders ancestor root, group and chain headings plus the one step in full; `--group` renders the whole group. Mode flags override slice expansion. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                                |
| QR-ROOT-01  | In full mode, root fields print in the fixed order premise, goal, outline, startingPoint, midpoint, payoff, room, spec topics, teaching, then `Completes with:`, regardless of file order. (quests.md §4, §8)                                                                                                                                                                                                                                                                                                                             |
| QR-STP-01   | Effective room resolves step, then chain, then group, then quest; the trace line prints it per step. (quests.md §2)                                                                                                                                                                                                                                                                                                                                                                                                                       |
| QR-STP-02   | Narrative point inheritance: ungrouped step without one is a render failure; grouped step inherits; a differing grouped value fails. (quests.md §2, §5, §9)                                                                                                                                                                                                                                                                                                                                                                               |
| QR-STP-03   | Narrative points do not decrease along ordered entries; a group sits at its single point. (quests.md §9)                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| QR-ENTRY-01 | Entry state lists consumed flags with producing steps and artefacts for puzzle requirements, quiz pass flags and topic gating. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                                                             |
| QR-ENTRY-02 | Room `entryEffects` feed effectively later steps only: the step that first enters the room gets no flag from its own entry effects in entry state or annotation, the next effectively later step in that room does. Node `onEnterEffects` are attributed to steps refing the node and likewise feed only effectively later steps. (quests.md §6, §8)                                                                                                                                                                                      |
| QR-ACT-01   | A card `targetedUses` row renders as `USE <item> ON <target>` with room, requires and effects, effective-room rows first. (quests.md §6, §8)                                                                                                                                                                                                                                                                                                                                                                                              |
| QR-ACT-02   | A `targetedPuts` row renders as `PUT <item> INTO <target>`; a wildcard row renders `PUT <any item> INTO <target>` attributed by refed target and room. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                                     |
| QR-ACT-03   | An item with only `useText` prose yields no Actions line, and the block is omitted when the step also refs no topics. No code table is consulted in any case. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                              |
| QR-ACT-04   | Refed topics print in Actions as menu choices with their prompts. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| QR-ART-01   | Rooms print description variants, exits with humanised preconditions, `blockedText` and `stateText`. (quests.md §6, §8)                                                                                                                                                                                                                                                                                                                                                                                                                   |
| QR-ART-02   | Items print every covered text field, lock summary, and full targeted rows. (quests.md §6, §8)                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| QR-ART-03   | Scenery prints with owning room and description variants from canonical entries, enriched with raw `targetedPuts` by (room, scenery) ID so scenery-declared put rows reach Actions through the canonical alias and description forms. (quests.md §6, §8)                                                                                                                                                                                                                                                                                  |
| QR-ART-04   | Actors print entry summary; refed actor states print `stateDesc` in ref order. (quests.md §6, §8)                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| QR-ART-05   | Topics print in listed order with `isActive` and `npc-knows` gating in words and response variants. Nodes print embedded topics in order with the default marked. (quests.md §6, §8)                                                                                                                                                                                                                                                                                                                                                      |
| QR-ART-06   | Puzzles print requirements, `dependsOn` names, solve effects with message text, topic and score. Quizzes print questions in order with options, correct markers, explanations, pass mark and both effect lists. (quests.md §8)                                                                                                                                                                                                                                                                                                            |
| QR-ART-07   | Hazards print trigger, `when`, effects and `once`; hints print targets, levels with unlocks and cooldown. Level-charged hazards print under their quest or group heading. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                  |
| QR-VAR-01   | Variant blocks print variants in authored order under condition headings, default last and labelled; plain strings print verbatim. (quests.md §6, §8)                                                                                                                                                                                                                                                                                                                                                                                     |
| QR-VAR-02   | A variant entailed by an effectively earlier producer annotates selected; sibling-chain and same-step producers do not; counter conditions stay unmarked. (quests.md §6)                                                                                                                                                                                                                                                                                                                                                                  |
| QR-VAR-03   | `${item:}` and `${npc:}` markers render as name plus ID; an unknown marker ID renders raw. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| QR-DUP-01   | First appearance expands in full; later appearances print name, ID and an anchor pointer. Variant fields and slice renders are exempt. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                                                     |
| QR-DUP-02   | Clue-surface artefacts print in full at their first (discovery) step, before the puzzle step that needs them, in step order. (quests.md §6, §8)                                                                                                                                                                                                                                                                                                                                                                                           |
| QR-ABS-01   | Absence is detected by `io.exists('<area>/quests.yaml')` before parsing and fails with the single `quest-content` finding of §5.1, exit 1, no stdout render; a present but unparseable quests.yaml fails on its parse findings instead and never emits the absent finding. (quests.md §3, §8)                                                                                                                                                                                                                                             |
| QR-ABS-02   | An authored empty `quests:` list renders `# <areaId>` plus `No quests authored for this area.` in every mode and exits 0; slice flags fail as unknown IDs. (quests.md §3, §8)                                                                                                                                                                                                                                                                                                                                                             |
| QR-CW-01    | `completesWith` resolution failure (ID absent from puzzles/quizzes maps) fails only expanding renders (full and slice-full); `--refs-only` prints the raw ID and `--outline-only` omits it, neither failing. Final-step appearance failure (final step defined in §5.4, including trailing groups and zero-entry quests) fails only the full render when a final-candidate step refs a puzzle or quiz but none refs the ID; skeletons and zero-entry quests render with the `(not yet refed)` annotation in full mode. (quests.md §8, §9) |
| QR-MDL-01   | Structural walk failures: group with fewer than two chains, chain with fewer than one step, steps inside a step, chains outside a group, and a differing grouped `narrativePoint` each fail the render with `quest-content` findings. (quests.md §2, §5, §9)                                                                                                                                                                                                                                                                              |
| QR-EXIT-01  | Item 5 exit-state block prints at H5 in a grouped step and H3 in an ungrouped step (§5.10) what the step's puzzle, quiz or targeted row produces, distinct from the artefact entries that print the same effects in full. (quests.md §8)                                                                                                                                                                                                                                                                                                  |
| QR-VAR-04   | A refed topic without a `learn-topic` effect produces no `npc-knows` fact: a later step whose variant requires that knowledge stays unannotated. (quests.md §6)                                                                                                                                                                                                                                                                                                                                                                           |
| QR-DUP-03   | Actor short entries print in full at every appearance and are never pointer-reduced. (quests.md §8)                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| QR-DET-01   | Two renders of the same in-memory card set are byte-identical, and artefact order follows declaration order, never ID sorting. (shared-rules.md §10)                                                                                                                                                                                                                                                                                                                                                                                      |

## 10. Open points for the implementing slices

1. **Spec-topic evidence prose.** §5.6 prints spec topics as a one-line
   root summary by default. Printing the full evidence note per quest
   bloats every render; printing nothing loses the coverage link a
   reviewer checks. Default in this plan: root line only (title,
   reference, status). Revisit only if pilot reviews ask for evidence.
2. **Quiz `onFail` in traced facts.** §5.5 traces only the pass path.
   Failure effects (lives, move-player, actor reset) print in the quiz
   entry and exit blocks but never feed later steps' entry state. If a
   quest step legitimately continues from a fail state, that is a design
   smell under quests.md §2 and belongs in review, not in the tracer.

## 11. Documentation

Owned by the `docs` agent in the same slices:

| Document                              | Change                                                                                                                                                                                                                                                                                    |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/developer/quests.md`            | Slice R3. Status line: renderer implemented (only true after R3 lands), gate and pilot still pending. §8 gains the implemented command form as built; any deviation found during implementation is written back here first.                                                               |
| `docs/developer/content-toolchain.md` | Slice R0: §2 kind list gains `quest`; §3 scaffold count becomes seven files (same-change obligation, lands with R0). Slice R3: new short subsection for `content:render` (command, modes, card-only actions derivation, deterministic output). Gate table unchanged until the gate slice. |
| `docs/developer/README.md`            | No change in any slice. `quests.md` is already indexed.                                                                                                                                                                                                                                   |
| Agent files and writer skills         | Pilot slice, not this plan. No change here. Briefing writers with rendered slices and any guide updates belong to the pilot slice, after a Boole render exists to quote.                                                                                                                  |

## 12. Verification

Per slice, closed by `code-lead`:

- Targeted suites first (`QuestSchemaKind`, `QuestRender*`), then
  `npm test`, `npm run typecheck`, `npm run lint`, and
  `npx prettier --check` on changed files.
- `npm run content:validate` stays green throughout: R0 adds no card on
  disk, and generation output is byte-identical (QR-R0-04).
- `graphify update .` after code changes, per root AGENTS.md.
- No manual smoke render against `docs/content`: no `quests.yaml` exists
  until the pilot slice authors one for the Boole Study. The CLI is
  verified end to end through `runCli` with memory IO in tests.
- E2E and browser QA: none. This is a dev-only CLI with no UI surface
  (testing.md sequencing: browser evidence is for UI-affecting slices).
