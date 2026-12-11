# Content toolchain

How approved content is authored in YAML, validated and generated into the
runtime `ContentBundle`. This document owns the mechanism only: subsystem
documents own what a card means, `docs/content/world-design.md` and the
narrative principles own voice and frame, and
`docs/exam-specs/wjec-unit1.md` (with its PDF) owns course facts.

## 1. Purpose

| Command                              | Does                                                               |
| ------------------------------------ | ------------------------------------------------------------------ |
| `npm run content:scaffold -- <area>` | Write the seven YAML cards for an area (§3).                       |
| `npm run content:validate`           | Parse every card and run the schema checks and ten gates (§4).     |
| `npm run content:generate`           | Validate, then emit the committed TypeScript catalogues (§5).      |
| `npm run content:graph`              | Validate, then emit only the interaction graph (§8).               |
| `npm run content:render -- <area>`   | Render one area's quests as a Markdown reading view (§9).          |
| `npm run content:verify`             | `content:generate`, typecheck, lint, scoped Prettier check, tests. |

`package.json` owns the exact scripts.

## 2. Authoring format

YAML is the sole authoring format. One file per (area, kind) lives under
`docs/content/<area-id>/`; `spec-topics.yaml` is the single non-per-area card.
Each card carries `kind`, `areaId`, `status`, optional `topicIds` and one or
more named collections. Every artefact ID is allocated in the brief and
recorded on its card; writers propose new IDs and aliases for editor approval
(D2). Conditions, triggers and effects use only the unions in
[shared-rules.md](shared-rules.md). Each kind's card shape is owned by its
contract doc: [areas](areas.md#7-card-format),
[npcs](npcs.md#8-npc-card-format), [combat](combat.md#6-card-format),
[puzzles](puzzles.md#7-card-format), [hazards](hazards.md#7-card-format),
[hints](hints.md#6-card-format) and [quests](quests.md#3-card-envelope).

`tools/content/schema.ts` parses each card with the `yaml` package and applies
the Zod envelope in `tools/content/schema/shapes.ts`: `kind` enum, optional
document metadata, collection shapes and `status` values. It rejects stray
authoring keys outside `authoring:` and unresolved `todo` placeholders.
Cross-artefact meaning belongs to the gates in §4, not the schema.

- **Aliases.** An item, actor or scenery `aliases` entry is a plain string or
  `{ name, scope }`. A plain string means world scope for items and actors and
  the owning room's scope for scenery. `scope` is `world`, `area`, a room ID
  or a list of room IDs; `area` means the declaring card's area. One shape
  (`aliasEntryShape`) serves all three owners, and the adapter parses each
  entry once through `parseAliasEntry` into the canonical `ScopedAlias`
  ([application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions)).
  Alias identity is owned by
  [application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature).
  Room cards carry no `aliases` (retired; movement is by direction);
  `retiredAliasFindings()` reports a lingering key instead of passing it
  silently.
- **Actor states.** A top-level `specialDesc` key on an `actorStates` entry
  is retired. `retiredSpecialDescFindings()` in
  `tools/content/schema/findings.ts` reports one `shape` finding per
  offending entry,
  `Actor state '<id>' declares 'specialDesc', a retired key; remove the field`,
  and the key is never silently passed or ignored.
- **Scenery.** `rooms[].scenery` is optional, omitted when a room declares
  none. Each entry is `{ id, aliases, description }`
  ([areas.md §7](areas.md#7-card-format)). Scenery IDs carry the `scenery-`
  prefix and are unique across the card set (§4); a scenery ID may be a
  `targetedUses`/`targetedPuts`/hint/interaction target, but is never a room
  reference or a condition target.
- **Covered and variant text.** A covered text field (room, scenery and item
  fields in [areas.md §7](areas.md#7-card-format); conversation-topic
  `responses[]` entries in [npcs.md §2](npcs.md#2-model)) is a plain string or a variant
  block `{ default, variants: [{ when, text }] }`; selection semantics are
  owned by [application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions).
  At the schema layer `when` need only be a mapping: `conditionProblems()`
  owns kind, known-ness and ID resolution, and block blankness belongs to
  `VariantTextValidation` (§4).
- **Prose scalars and markers.** Multi-paragraph prose uses a literal block
  (`|`); a folded scalar (`>-`) is for single paragraphs only. The Markdown
  boundary joins single newlines into spaces, so end every line except the
  last with a backslash hard break; a blank line starts a new paragraph and
  needs none. Use the backslash, not trailing spaces, which formatters strip
  ([application-and-ui.md §6.1](application-and-ui.md#61-event-to-view-mapping)).
  A room description may carry `${npc:<actor-id>}` or `${item:<item-id>}`
  markers; syntax, resolution and placement are checked by `content-ids` (§4)
  and the convention is owned by
  [application-and-ui.md §6.2 N10](application-and-ui.md#62-authored-markdown-affordances-n10).

```yaml
description: |-
  Name: ______________\
  Date: ______________\
  Signed: ____________
```

- **Card ownership.** An artefact belongs in the card of the area that uses
  it, never parked in an unrelated zone. Cross-card `actorId` binding is
  permitted: `npc-content` resolves actor IDs across the whole card set, and a
  topic scoped to a room in another area moves with that room's card. The
  owning card is recorded in its `authoring:` block. The validator and
  generator merge every card into one catalogue, so the layout needs no
  special handling.

`spec-topics.yaml` grows as topics are created; do not enumerate the
specification up front. Each entry follows the `SpecTopic` contract in
[application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures),
with `id` declared in `spec-topics.yaml` ([coverage-rules.md](coverage-rules.md)).
World and area indexing stays in `SpecTopicCatalogue`; query the coverage
graph to find declared topics and never invent one.

Cards and `spec-topics.yaml` are the record of what the game does. A card's
`authoring:` block is the canonical home for the intent implemented in it
(role, voice, area detail, fairness and evidence notes).
`docs/content/topics/<spec-section>.md` holds approved zone design only until
the area's first card exists; after that the card wins and a topic file is not
a second copy of card prose, IDs, flags, hint levels or profiles.
`world-design.md` holds only material true across the whole game.

When sources disagree, resolve in this order:

1. Course facts → `docs/exam-specs/wjec-unit1.md` and the cited PDF; cite the
   spec section, never a paraphrase.
2. Coverage facts (status, evidence, room IDs, score budgets) →
   `docs/content/spec-topics.yaml`.
3. Implemented content and intent → the owning YAML card.
4. Game-wide narrative frame → `docs/content/world-design.md`.
5. Zone design for an area with no cards → the owning topic file.
6. Data shape, runtime behaviour and authoring practice → the subsystem
   documents and `shared-rules.md`; creative choices → the owning card's
   `authoring:` block.

### Review labels

Briefs, card notes and reviewer findings use three labels. A rule ID owns its
rule; the labels organise reading and never replace the cited rule.

| Label        | Meaning                                                       | If violated                                                       |
| ------------ | ------------------------------------------------------------- | ----------------------------------------------------------------- |
| **MUST**     | Required for acceptance.                                      | Blocker or major finding; the card cannot be approved while open. |
| **SHOULD**   | Expected quality default, not a hidden acceptance test.       | Minor finding, or major if repeated across a card set.            |
| **MUST NOT** | Forbidden in authored content, even when the rest is correct. | Blocker or major finding, according to the cited rule.            |

### Authoring rules

- **D1 — YAML cards only.** Writers populate YAML cards under
  `docs/content/<area-id>/` from the schema-driven scaffolds. They never edit
  the schema, validator, generator, generated TypeScript, engine code, design
  documents, agent files or `opencode.json`. There is no hand conversion to
  TypeScript.
- **D3 — Runtime data shape.** Runtime fields use exactly the names and types
  in the subsystem docs, as YAML keys of the same names, except exit `to` →
  `targetRoomId` and `conditions` → `preconditions` (§5). Only plain strings,
  numbers, arrays and records are allowed; omit optional fields rather than
  setting `undefined` or `null`
  ([storage-schema.md §3](storage-schema.md#3-persisted-shape-canonical)).
  Prose uses block scalars. `AreaDefinition.roomIds` is derived from the order
  of `rooms` and `ConversationNode.topics` from the node's `topicIds`; neither
  is authored. Each item declares `initialRoom`; after that, ownership lives
  on Player, NPC or Room state. `refusalText`, `collection: duck` and an
  actor's `displayName` are runtime data, not `authoring:` metadata
  ([application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions),
  [§5.3](application-and-ui.md#53-display-names-in-generated-lines)).
- **D4 — Authoring metadata is separate.** Keys such as
  `assessmentObjective`, `difficulty`, `clues`, `misconception`, `role`,
  `voice`, `motivation`, `relationship`, `telegraph`, `interesting` and
  `useNotes` live under an `authoring:` block on the artefact. The generator
  drops that block; a stray authoring key outside it is a validation finding.
  `startRoomId` is a runtime field. Room `topicIds` are an authoring reference
  for the gates only; the generator does not copy them into `RoomDefinition`.

D2 (IDs and aliases) is enforced by `content-ids` (§4). D5 (no review or
generation before validation passes) is stated in §4.

## 3. Scaffolds

`npm run content:scaffold -- <area-id>` writes the seven cards (`rooms`,
`npcs`, `quizzes`, `puzzles`, `hazards`, `hints`, `quests`) for that area.
Refusal is all-or-nothing: if any target exists, nothing is written and the
refused files are listed, unless `--force` is given. The rooms card seeds
`todo` placeholders for names, descriptions and a start room; the other six
are empty collections annotated with their required fields and rule IDs.

Two optional flags describe a world explicitly:

- `--world <world-id>` sets `definition.worldId` and, for the owning area, the
  `worlds:` entry.
- `--start-area <area-id>` sets the world's `startAreaId` and marks that area
  as the world's owner.

```sh
npm run content:scaffold -- entry-interface --world world-wjec-gcse-computer-science-2025-spec --start-area area-entry-interface
```

Only the `--start-area` area receives a `worlds:` block; every other area
receives only `definition.worldId` (the single-declaration rule in
[areas.md §2](areas.md#2-ownership-and-worlds)). The defaults match the rule:
`--world` defaults to `world-<area-id>` and `--start-area` to
`area-<area-id>`, so a plain scaffold uses them.

## 4. Validation

`npm run content:validate` parses every card, applies the Zod shapes and runs
the ten gates in [validate.ts](../../tools/content/validate.ts): `content-ids`,
`quiz-content`, `puzzle-graph`, `world-graph`, `hint-content`,
`hazard-content`, `npc-content`, `score-content`, `flag-graph` and
`quest-content`. Findings print as
`path/to/file.yaml:entry — what is wrong — gate ID`, with a `warning:` marker
on warning lines. Only an error-level finding fails the command. An absent
`level` means error; warnings stay in the list and print, but never block
`content:validate` or `content:generate`.

No card set is ready for review or generation until validation passes with no
error-level findings (D5, V1). Validation is a structural gate before
`content-critic` and `pck-reviewer`, never a replacement for either; their
checks, finding formats and verdicts live in
[`agents/content-critic.md`](../../agents/content-critic.md) and
[`agents/pck-reviewer.md`](../../agents/pck-reviewer.md).

- **Runtime-mirrored** — `content-ids`, `puzzle-graph`, `hazard-content` and
  `score-content` are re-run against the generated `ContentBundle` at boot and
  in tests ([application-and-ui.md §3.3](application-and-ui.md#33-loading-and-validation)),
  so authoring, test and boot cannot drift for these four.
- **Authoring-only** — `world-graph`, `quiz-content`, `hint-content`,
  `npc-content`, `flag-graph` and `quest-content` run at authoring time and
  again before generation, never against the runtime bundle.

Stray-authoring-key, document `status` and `todo` checks run only on YAML. The
stray-key walk inspects the card record, its `definition:` record and the
direct keys of collection entries; it does not descend into nested structures.
On the CLI path a missing or empty spec-topic registry is a hard
`content-ids` finding, not a skipped check.

Room interaction, scenery and exit shape share one owner,
`interactionShapeProblems()` in `src/content/validateContent.ts`, run against
raw cards at authoring time and against the bundle at boot and in tests. It
reports malformed interaction, scenery and `stateText` shape, an acting item
on EXAMINE, and legacy italic direction tokens naming an undeclared direction
([application-and-ui.md §6.2](application-and-ui.md#62-authored-markdown-affordances-n10)).
Authoring findings carry gate `shape`; target existence stays with
`content-ids`.

Variant-text findings report once, routed by owner: block blankness,
duplicates, shadowing, scenery exclusivity and the room-description
self-visit rule under `shape`; `when` defects under `content-ids`. Duplicate
detection (deep equality on `when`) runs before shadowing, so one mistake
yields one finding. Shadowing is reported only within `doesEntail` reach in
`src/core/rules/ConditionEntailment.ts` (literal, `all`/`any`/`not` and
`counter-at-least`); deeper reachability stays a review question. Scenery
description variants must be pairwise exclusive; the proof is conservative, so
an overlapping pair it cannot prove disjoint is still reported. Every
`flag-set` in a variant `when` is already walked by `flag-graph`. The
self-visit walk covers room description variants and exit preconditions.

Scoped aliases for items, actors and scenery share one owner,
`NameScoping.ts`, run by `content-ids` and by the boot mirror
([application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature)).
A room-ID scope must name declared rooms. A scoped name equivalent to a
world-scope name warns once per (alias entry, shadowed world name) pair.

### Gate definitions

Per-kind check summaries live in the owning subsystem doc; toolchain-owned
gates are summarised here. The gate code in `tools/content/gates/` is the
executable definition.

- `content-ids`: unique artefact IDs and the fixed prefix set; scoped aliases;
  every reference resolves (topic IDs, hint targets, exits, `move-player`,
  `startRoomId`, item `initialRoom`, `targetedUses`/`targetedPuts` targets and
  effect kinds, `unlockedBy` and lock fields); locked fixtures declare
  `fixture`; room references name rooms, never scenery; room-description
  entity markers are valid, resolve and appear only in
  `rooms[].description` ([areas.md §6](areas.md#6-gates)).
- `quiz-content`: see [combat.md §9](combat.md#9-gates).
- `puzzle-graph`: see [puzzles.md §10](puzzles.md#10-gates).
- `world-graph`: exactly one `worlds` declaration per world, declared by the
  area its `startAreaId` names; `definition.worldId`, `startAreaId` and
  `startRoomId` resolve; with several worlds the start world is declared
  first (boot starts at `worlds.all[0]`); every room is reachable from an
  area's `startRoomId`; every `covered` topic with evidence has a
  `complete-topic` source.
- `hint-content`: see [hints.md §9](hints.md#9-gates).
- `hazard-content`: see [hazards.md §10](hazards.md#10-gates).
- `npc-content`: see [npcs.md §10](npcs.md#10-structural-validation-gates),
  including the T5 overlap proof
  ([§10.1](npcs.md#101-free-text-topic-overlap-proof)).
- `score-content`: every room, puzzle and quiz declares a non-negative integer
  `score`; every `spec-topics.yaml` entry carries the `SpecTopic` fields
  ([application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures))
  and a non-empty evidence note; mapped scores total at most `maxScore`
  ([application-and-ui.md §10](application-and-ui.md#10-scoring-with-many-puzzles-per-topic));
  every area's `startRoomId` resolves.
- `flag-graph`: every `flag-set` condition (variant `when` included) and every
  `targetedUses` `requires` entry names a flag set by a card `set-flag`
  effect, a code-owned interaction table row or the engine unlock verb.
  `item-open` and `item-unlocked` consume `open:` and `unlocked:`, so an
  `open:` flag needs a card producer. A producer no card consumes is not a
  finding.
- `quest-content`: see [quests.md §9](quests.md#9-validation).

## 5. Generation

`npm run content:generate` validates first and, only on success, aggregates
all areas and emits the generated catalogues below. Generation runs with the retired
`special` keyword clause skipped and `topicOverlap` enabled, and emits no
keyword matching, so a card carrying `special` match metadata still generates
with that metadata inert. Standalone `content:validate` is the full audit and
reports every `special` keyword against its owning card.

`npm run content:verify` runs `content:generate`, `typecheck`, `lint`, a
scoped Prettier check and `test`. `content-editor` may run it under the W6
boundary exception because generation writes
`src/content/authored/*.ts` and `graphify-out/interactions/graph.json` (§8);
toolchain or verification failures go to `code-lead`.

| Source                          | Generated output                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------------------- |
| `docs/content/*/rooms.yaml`     | `src/content/authored/rooms.ts`, `items.ts`, `areas.ts`, `worlds.ts`                      |
| `docs/content/*/npcs.yaml`      | `src/content/authored/actors.ts`, `actor-states.ts`, `conversation-topics.ts`, `nodes.ts` |
| `docs/content/*/quizzes.yaml`   | `src/content/authored/quizzes.ts`, `questions.ts`                                         |
| `docs/content/*/puzzles.yaml`   | `src/content/authored/puzzles.ts`                                                         |
| `docs/content/*/hazards.yaml`   | `src/content/authored/hazards.ts`                                                         |
| `docs/content/*/hints.yaml`     | `src/content/authored/hints.ts`                                                           |
| `docs/content/spec-topics.yaml` | `src/content/authored/spec-topics.ts`                                                     |

Generation is deterministic: areas are visited in lexicographic directory
order, entries keep declaration order within each file, and entries are not
sorted by ID (`AreaDefinition.roomIds` derives from that order)
([application-and-ui.md §3.1](application-and-ui.md#31-catalogue-shape),
[shared-rules.md §10](shared-rules.md#10-determinism-and-ordering-rules)). No
timestamps are emitted; each file carries a generated header. The files are
committed, so Vite never parses YAML; CI regenerates and fails on any drift
under `src/content/authored/` ([ci.md](ci.md)). `src/content/index.ts`
exports `loadContent()`, which assembles the catalogues into one
`ContentBundle`.

Mapping is mechanical, not a second authoring pass. `normaliseExit()` renames
exit `to` to `targetRoomId` before validation and generation;
`tools/content/adapt.ts` derives `AreaDefinition.roomIds` from `rooms` order,
renames exit `conditions` to `preconditions` and copies only fields the
runtime types declare, verbatim, inventing nothing. The generator strips
`authoring:` from every entry, resolves a node's `topicIds` into embedded
`topics` in declared order, and drops a node's authoring-only `actorId` while
keeping a topic's optional binding.

## 6. Ownership

| Artefact                                                  | Owner                                                                           |
| --------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `docs/content/**/*.yaml`, `spec-topics.yaml`              | `content-editor` via writers                                                    |
| `tools/content/**`, generated `src/content/authored/*.ts` | `code-implementer`                                                              |
| `graphify-out/interactions/graph.json`                    | `code-implementer`; `content-editor` regenerates it under the W6 exception (§5) |
| `package.json` dependencies (`zod`, `yaml`) and scripts   | `code-implementer`                                                              |

Agent roles and documentation ownership are in the root
[`AGENTS.md`](../../AGENTS.md#agents-and-ownership). Code agents never write
cards or invent course facts; content agents never write TypeScript, schema or
tooling.

## 7. Coverage-graph extraction

The coverage graph is built from `docs/`, so cards must index as documents:
`docs/.graphifyrc` remaps `.yaml`/`.yml` to document classification for that
build. Never add a hand-maintained Markdown duplicate of a card. Graph
selection and refresh commands are in the root
[`AGENTS.md`](../../AGENTS.md#graphify).

## 8. Interaction graph

`content:generate` and `content:graph` both write
`graphify-out/interactions/graph.json` from one validated `buildCatalogues()`
pass: generate writes the TypeScript catalogues and the graph, graph writes
only the graph. Regenerate after a card or generator change; never hand-edit
the JSON. The graph is derived; the cards remain the record (§2).

Nodes cite the generated catalogue entry as `source_file`/`source_location`,
keep `card_path` as metadata and carry `_origin: derived`; links carry the
same fields with `confidence: EXTRACTED`. Scenery, nested in its room entry,
gets one node per declared entry citing that room's catalogue entry. Query
with `--graph graphify-out/interactions/graph.json` or the
`interactions-local` MCP server. Cite `source_file` and `source_location` for
claims about authored content, and treat an edge as a lead to confirm in the
cards.

The graph carries the code-owned flag producers `flag-graph` consumes: it
imports the same interaction tables from
`src/core/commands/interactionTables.ts` and emits producer edges for the
engine unlock verb (`unlocked:`). A table row anchors on its item (scenery
included) or, for a wildcard row, on the room; a flag named only by a table
row cites the table file. Quiz `onPass`/`onFail` effects become edges from the
quiz, so `quiz-passed:*` flags resolve alongside card-produced flags. Flags
produced only at runtime outside these seams are out of scope.

Conditions enter through the condition hub `linksForCondition()`
(`tools/content/graph/edges.ts`): a variant `when` (and an exit precondition)
with `flag-set` becomes a `requires-flag` edge. Effects enter through the
effect hub `linksForEffect()`: `set-flag` becomes a `sets-flag` edge, so one
hop answers what sets a flag. `targetedUses` effects anchor on the declaring
item; `targetedPuts` effects anchor on a specific row's `itemId`, or on the
target for a wildcard row. `acts-on` edges carry the acting item to its
target: a `targetedUses` row emits `acts-on` to its `targetId` with `requires`
as edge metadata (and a flag node), not a `requires-flag` edge; a specific
`targetedPuts` row emits `acts-on` from its `itemId` to the target; each
`unlockedBy` key emits `acts-on` from key to target. When several fields name
one flag, the strongest wins (`FIELD_PRIORITY` in
`tools/content/graph/types.ts` owns the ranking). A dangling target invents no
node or edge. Each writer skill states its own graph check and query.

## 9. Quest render

`npm run content:render -- <area-id>` prints one area's `quests.yaml` joined
with the card set as a Markdown reading view. It shares `parseCardSet` and
`buildCatalogues` with `content:generate`, so it sees the same artefacts
generation sees, and it writes no file unless `--out` is given.
[quests.md §8](quests.md#8-renderer) owns the document's structure and
finding behaviour.

- **Modes.** The default is a full render. `--refs-only` prints headings and
  refs without card prose, `--outline-only` prints the root arc and each
  node's outline, and `--step <id>` or `--group <id>` narrows a full render
  to one slice. A mode flag ignores a slice flag. `--out <path>` writes the
  document instead of printing it, creating parent directories, and a
  relative path resolves against the working directory.
- **Actions come from cards only.** The Actions block derives from a refed
  item's `targetedUses` rows, `targetedPuts` rows declared on a refed target
  or naming a refed put item, and refed topics' prompts. No code-owned
  interaction table is read, so a producer that lives only in code renders
  no action line.
- **Deterministic.** Output follows declaration order in the cards, with a
  step's effective-room `targetedUses` rows first, carries no timestamps,
  and is identical for identical input.

A render failure exits 1 without writing output, printing `quest-content`
findings for an absent or unresolved card and the parse findings for an
unparseable `quests.yaml`. An authored empty `quests:` list instead renders
`# <area-id>` and `No quests authored for this area.`; a slice flag against
it fails as an unknown slice ID.
