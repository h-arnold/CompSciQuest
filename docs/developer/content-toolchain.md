# Content toolchain

## 1. Purpose

This document defines how approved content is authored, validated and turned
into the runtime `ContentBundle`. It specifies the **mechanism**, not course
facts or narrative: `docs/content/world-design.md`, the narrative principles and
the subsystem documents own what a card means; this document owns how it is
stored, checked and generated. Course facts come from
`docs/exam-specs/wjec-unit1.md` and the cited PDF.
`docs/content/spec-topics.yaml` is the authoring source for coverage facts;
creative intent lives in the owning card's `authoring:` block and in
`world-design.md`.

## 2. Authoring format

YAML is the sole authoring format. One file per (area, kind) lives under
`docs/content/<area-id>/`; `docs/content/spec-topics.yaml` is the single
non-per-area card and holds spec topics across all areas. Each card carries
`kind`, `areaId`, `status`, optional `topicIds` and one or more named
collections; every artefact has an ID allocated in the brief and recorded on its
card. Runtime keys
use the exact names in the subsystem documents (D3), optional fields are omitted
rather than set to `null`, prose uses block scalars (`>-` or `|-`), and authoring
metadata lives under an `authoring:` block that the generator drops (D4).
Conditions, triggers and effects use only the unions in `shared-rules.md`. Each
kind's card shape is owned by its contract doc:
[areas](areas.md#7-card-format), [npcs](npcs.md#8-npc-card-format),
[combat](combat.md#6-card-format), [puzzles](puzzles.md#7-card-format),
[hazards](hazards.md#7-card-format) and [hints](hints.md#6-card-format).

The schema in `tools/content/schema.ts` parses each card with the `yaml` package
and validates the authoring envelope with Zod: the `kind` enum, the optional
document metadata, the shapes of the collections a card may hold and the
`status` values. It rejects a stray authoring key outside `authoring:` and any
unresolved `todo` placeholder. Field names and types come from the subsystem
documents (D3); the schema follows them. Item and actor cards may also carry the
optional runtime fields defined in
[application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions)
and [§5.3](application-and-ui.md#53-display-names-in-generated-lines), including
an item's `fixture`, `lockable`, `locked`, `unlockedBy`, `unlockNudge`,
`targetedUses` and `targetedPuts`; the schema enforces
their shape at parse time and §5 maps them into the bundle.
Cross-artefact meaning belongs to the gates in §4, not the schema.

An item, actor or scenery `aliases` entry is a plain string or
`{ name, scope }`; a plain string means world scope for items and actors and the
owning room's scope for scenery. `scope` is `world`, `area`, a room ID or a list
of room IDs; `area` means the area of the declaring card. `aliasEntryShape` in
`tools/content/schema/shapes.ts` owns this authored shape and is reused for all
three owners. The adapter parses each entry once through `parseAliasEntry` into
the canonical `ScopedAlias`
([application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions)),
so runtime and gates never re-parse an authored form.

A room card carries no `aliases`: the key is retired and movement is by
direction. `roomShape` is passthrough, so `retiredAliasFindings()` in
`tools/content/schema/findings.ts` reports it as a finding beside the
`blockedText` walk rather than letting it return silently
([application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature)).

`rooms[].scenery` is optional and omitted when a room declares none. Each entry
is `{ id, aliases, description }`: `id` identifies the fixture, `aliases` is the
same scoped entry list as items and actors, and `description` is a covered text
field. `sceneryShape` checks the entry types, and the shared
`interactionShapeProblems()` (§4) owns identity and description presence.

A covered text field ([areas.md §7](areas.md#7-card-format)) takes either a
plain string or a variant block. The schema's `variantTextShape` is the union
of a non-blank string and a strict block: a required string `default` and a
non-empty `variants` array of strict `{ when, text }` objects with string
`text`. A `when` need only be a mapping at this layer; kind presence and
stringness, known-ness and ID resolution belong solely to
`conditionProblems()` in `ConditionValidation` (§4), so a missing or
non-string `kind` passes the schema and reports through `content-ids`. The
shape applies to a room `description` and to `scenery[].description`; an item
`description`, `refusalText` (in `itemShape`) and `unlockText`; each
conversation-topic `responses[]` element ([npcs.md §2](npcs.md#2-model)); and to
`useText.success`, `useText.blocked`, `interactionText.success` and
`interactionText.blocked`, not to the `useText`/`interactionText` objects
themselves. `success` stays required and `blocked` optional in both holders.
The schema owns blankness for a plain string only; block `default` and variant
`text` blankness belong to `VariantTextValidation` (§4).

Multi-paragraph prose uses a literal YAML block scalar (`|`). A folded scalar
(`>-`) joins its lines into one paragraph and destroys paragraph breaks, so it
is reserved for single-paragraph strings. Fenced code and tables inside a
literal block are indented consistently with the rest of the block; YAML strips
that indentation, so the Markdown reaches the transcript unchanged. A room
description may carry `${npc:<actor-id>}` or `${item:<item-id>}` markers for
interactables; the marker replaces the noun alone and remains inside the same
string, so no schema change is required. The convention, its first mention rule
and the Markdown roles for scenery and the generated location line belong to
[application-and-ui.md §6.2 N10](application-and-ui.md#62-authored-markdown-affordances-n10).
`npm run content:validate` checks markers under the existing `content-ids` gate:
bad syntax, an ID with no declared actor or item, and a marker outside
`rooms[].description` are findings (§4).

A literal block keeps its newlines in the string, but the Markdown boundary
joins single newlines into spaces, so a printed form, a list of steps or an
address block still arrives as one line. End every line except the last with a
backslash hard break. A blank line still starts a new paragraph and needs no
backslash. Use the backslash rather than two trailing spaces, which formatters
and editors strip. A folded scalar cannot carry the structure because it removes
the newlines before rendering. The rule applies to item descriptions, room
descriptions and every other authored block that renders as Markdown, through
[application-and-ui.md §6.1](application-and-ui.md#61-event-to-view-mapping).

```yaml
description: |-
  Name: ______________\
  Date: ______________\
  Signed: ____________
```

Card ownership follows the area that uses the entity: an artefact belongs in
the card of the area that uses it, never parked in an unrelated zone for
convenience. Cross-card `actorId` binding is permitted — the `npc-content`
gate resolves actor IDs across the whole card set, so a topic may bind to an
actor declared in another area's card — and when a topic is scoped to a room in
another area, its topic card moves with that room. Which area card owns each
artefact is recorded in the owning card's `authoring:` block. The validator and
generator merge every card into the same catalogue, so this layout needs no
special handling.

`docs/content/spec-topics.yaml` grows as topics are created; do not enumerate
the specification up front. Each entry follows the `SpecTopic` contract in
[application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures) and
`src/core/scoring/SpecTopic.ts`, with `id` declared in `spec-topics.yaml`
([coverage-rules.md](coverage-rules.md)). World and area indexing stays in `SpecTopicCatalogue` and is not
repeated on the entry; these fields are what `score-content` needs. Query the
coverage graph (`graphify` from `docs/`, or the `coverage-local` MCP server) to
find the topics that exist, and never invent a topic that is not declared in
`spec-topics.yaml`.

### Authority and file split

Cards under `docs/content/<area-id>/` and `spec-topics.yaml` are the record of
what the game does. A card's `authoring:` block is the canonical home for the
intent implemented in it: role, voice, area detail, fairness and evidence notes.
`docs/content/topics/<spec-section>.md` holds the user-approved zone design until
the area's first card exists; once a card exists, its fields and `authoring:`
block win for implemented content and intent, and a topic file is not a second
copy of card prose, IDs, flags, hint levels or profiles. `world-design.md` holds
only material true across the whole game.

When sources disagree, resolve in this order: course facts →
`docs/exam-specs/wjec-unit1.md` and the cited PDF; coverage facts (status,
evidence, room IDs and score budgets) → `docs/content/spec-topics.yaml`; what
the game does and the intent implemented → the owning YAML card; the game-wide
narrative frame → `docs/content/world-design.md`; approved zone design → the
owning topic file, for an area with no cards; data shape and runtime behaviour →
the subsystem documents and `shared-rules.md`; authoring practice → the owning
documents and subsystem contracts; creative choices → the owning card's
`authoring:` block. Course facts always cite the spec section in `wjec-unit1.md`,
never a paraphrase.

### Glossary

- **world** — a group of areas; `WorldDefinition.areaIds` lists them and
  `WorldDefinition.startAreaId` names the boot area.
- **area / zone** — one game zone; `AreaDefinition.worldId` names its parent
  world. "Zone" is the design word, "area" the data-shape word and the ID
  prefix.
- **room** — a location inside an area, carrying a `room-` ID.
- **start point** — the room reached from the world's `startAreaId`, then that
  area's `startRoomId`.

The data shapes are owned by
[application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions).

### Review labels

Briefs, card notes and reviewer findings use three labels:

| Label        | Meaning                                                       | Failure handling                                                        |
| ------------ | ------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **MUST**     | Required for acceptance.                                      | Blocker or major finding; the card cannot be approved while it is open. |
| **SHOULD**   | Expected quality default, not a hidden acceptance test.       | Minor finding, or major if repeated across a card set.                  |
| **MUST NOT** | Forbidden in authored content, even when the rest is correct. | Blocker or major finding, according to the cited rule.                  |

A rule ID owns its rule. The labels organise reading; they do not replace the
cited rule or change its meaning.

### Authoring rules

- **D1 — YAML cards only.** Writers populate YAML cards under
  `docs/content/<area-id>/` from the schema-driven scaffolds. They never edit
  the schema, validator, generator, generated TypeScript, engine code, the
  design documents, agent files or `opencode.json`. There is no hand conversion to
  TypeScript.
- **D3 — Runtime data shape.** Runtime fields use exactly the names and types in
  the subsystem docs and appear as YAML keys of the same names, except the exit
  `to` → `targetRoomId` and `conditions` → `preconditions` renames (§5). Only
  plain strings, numbers, arrays and records are allowed; omit optional fields
  rather than assigning `undefined` or `null`
  ([storage-schema.md §3](storage-schema.md#3-persisted-shape-canonical)). Prose
  uses block scalars (`>-` or `|-`). `AreaDefinition.roomIds` is derived from the
  order of `rooms` and `ConversationNode.topics` is resolved from the node's
  `topicIds`; neither is authored. Each item declares its `initialRoom`; after
  that, ownership lives on Player, NPC or Room state. `refusalText`,
  `collection: duck` and an actor's `displayName` are runtime data, not
  `authoring:` metadata; their shapes are owned by
  [application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions)
  and [§5.3](application-and-ui.md#53-display-names-in-generated-lines).
- **D4 — Authoring metadata is separate.** Keys such as `assessmentObjective`,
  `difficulty`, `clues`, `misconception`, `role`, `voice`, `motivation`,
  `relationship`, `telegraph`, `interesting` and `useNotes` live under an
  `authoring:` block on the artefact. The generator drops that block wholesale;
  a stray authoring key outside the block is a validation finding. `startRoomId`
  is the runtime field of the area definition. Room `topicIds` are a separate
  authoring reference used by the gates; the generator does not copy them into
  `RoomDefinition`.

## 3. Scaffolds

`npm run content:scaffold -- <area-id>` writes the six YAML scaffold files for
that area. Refusal is all-or-nothing: if any target file already exists, the run
writes nothing and lists the refused files, unless `--force` is given. The rooms
card seeds `todo` placeholders for names, descriptions and a start room; the
other five cards are empty collections annotated with their required fields and
rule IDs.

Two optional flags describe a world explicitly:

- `--world <world-id>` sets the world ID recorded in `definition.worldId` and,
  for the owning area, in the `worlds:` entry.
- `--start-area <area-id>` sets that world's `startAreaId` and marks the area
  as the world's owner.

Use both flags when creating the start area of a multi-area world:

```sh
npm run content:scaffold -- entry-interface --world world-wjec-gcse-computer-science-2025-spec --start-area area-entry-interface
```

Only the area named by `--start-area` receives a `worlds:` block; every other
area in that world receives only `definition.worldId`, the single-declaration
rule owned by [areas.md §2](areas.md#2-ownership-and-worlds). The defaults match
the rule: `--world` defaults to `world-<area-id>` and `--start-area` to
`area-<area-id>`, so a plain `npm run content:scaffold -- <area-id>` uses them.

## 4. Validation

`npm run content:validate` parses every card with the `yaml` package, applies the
Zod shapes and runs the nine cross-artefact gates below as plain TypeScript:
`content-ids`, `quiz-content`, `puzzle-graph`, `world-graph`, `hint-content`,
`hazard-content`, `npc-content`, `score-content` and `flag-graph`. Findings
print as `path/to/file.yaml:entry — what is wrong — gate ID`, with a `warning:`
marker before the message on a warning line. Only an error-level finding fails
the command with a non-zero exit code.

`Finding` carries an optional `level` of `'error'` or `'warning'`; an absent
level means error, and `finding()` in `tools/content/gates/common.ts` accepts
it. A warning stays in the findings list and `content:validate` prints it, but
`validateCommand`'s `exitCode`, `buildCatalogues`' `ok` and therefore the CLI's
exit code count error-level findings only, so a warning never blocks
`content:validate` or `content:generate`. The scoped alias shadow rule is the
only warning source.

A card set is not ready for review or generation until validation passes with no
error-level findings (D5). These nine gates with their boot and test mirrors are
the V1 structural-gate rule. Validation is a structural gate before `content-critic`
and `pck-reviewer`, never a replacement for either. `content-critic` checks rule
conformance, voice, fairness, data shape, evidence-note presence and walkthrough
reachability against the rules in their owning documents; `pck-reviewer` checks
accuracy, GCSE depth, terminology, cognitive load, teaching depth, assessment
demand, distractor plausibility, evidence mapping and dialogue comprehension.
Their finding formats, checks and verdicts live in `content-critic.md` and
`pck-reviewer.md`.

ID prefixes come from the fixed set in `tools/content/gates/contentIds.ts` (D2),
including `area-` and `world-`; `content-ids` enforces them. Card scenery is a
`content-ids` artefact even though it is nested in its room card: its IDs carry
the `scenery-` prefix and are unique across the whole card set. A declared
scenery ID is a legal target for a `targetedUses` `targetId`, for a
`targetedPuts` row declared on the scenery entry, for a hint target and for a
specific interaction-table row. Scenery is not a legal room reference: an exit,
`move-player`, area start or `targetedPuts` `roomId` names a declared room.
Entity markers name an item or actor, and no condition target is scenery.
`tools/content/gates/scenery.ts` owns the scenery ID rules and `contentIds.ts`
composes them with the catalogue rules.

### Gate definitions

The gates split into two sets:

- **Runtime-mirrored** — `content-ids`, `puzzle-graph`, `hazard-content` and
  `score-content`. The boot-time check and the Vitest suite re-run their shared
  checks against the generated `ContentBundle`
  ([application-and-ui.md §3.3](application-and-ui.md#33-loading-and-validation)),
  so authoring, test and boot cannot drift for these four.
- **Authoring-only** — `world-graph`, `quiz-content`, `hint-content`,
  `npc-content` and `flag-graph` run at authoring time in `content:validate`
  and again before generation, never against the runtime bundle.

Shape checks for stray authoring keys, document `status` and unresolved `todo`
placeholders run only on YAML. The stray-key check inspects the card record, a
card's `definition:` record and the direct keys of collection entries; it does
not descend into nested structures, so authoring metadata belongs in an
`authoring:` block on the artefact or entry it describes. When the coverage
headings are unavailable, the CLI reports that clause as an unverified gap
rather than passing it.

Room interaction, scenery and exit shape checks are shared rather than
authoring-only. `interactionShapeProblems()` in `src/content/validateContent.ts`
is the single owner: `validateContent()` runs it against the generated bundle at
boot and in tests, and the authoring adapter runs it against raw card rooms. It
reports malformed interaction and scenery shape, including a present `itemId`
that is not a non-empty string and any acting item on EXAMINE, and it reports a
malformed `stateText` key or value. As a defensive check for legacy cards, it
also reports an italic direction token in a room description that names a
direction the room does not declare, walking a plain string, a block `default`
and each variant `text` with tokens deduplicated across the field; new italic direction spans are forbidden by
[application-and-ui.md §6.2](application-and-ui.md#62-authored-markdown-affordances-n10).
Authoring findings carry gate `shape` and the path of the room card that owns
the problem. Target existence stays with `content-ids`, so a shape finding never
substitutes for a missing target.

Variant text findings have one report each, routed by owner.
`variantTextProblems()` (block blankness, duplicate variants, shadowed
variants, scenery exclusivity and the room-description self-visit rule)
reports under gate `shape`, with the path and entry of the owning room, item
or conversation-topic card;
`sharedFindings()` subtracts the same messages from the boot copy, so no
second `world-graph` finding appears. Variant `when` defects report through
`variantConditionProblems()` under `content-ids` only, likewise subtracted
from the boot copy. Duplicate detection compares `when` values by deep
equality, ignoring key order, runs before shadowing, and the shadowing pass
skips an exact duplicate, so one mistake yields one finding. A later variant
is shadowed when `doesEntail(later.when, earlier.when)` holds in
`src/core/rules/ConditionEntailment.ts`, the same reasoner the `npc-content`
T5 proof reuses. Shadowing is reported only within `doesEntail` reach —
literal, `all`/`any`/`not` and `counter-at-least` entailment — and deeper
logical reachability is not proved by the gate; it stays a review question.
Scenery description blocks also get a pairwise exclusivity check through
`isExclusive()`: a pair is skipped when the reasoner proves the conditions
disjoint. An exact duplicate or a shadowed pair is also skipped because another
finding already owns it. Every other overlapping pair is a shape finding
labelled `Scenery '<id>'`, including an earlier variant that entails a later
one, because both can still match and at most one variant may match any flag
state. The proof is conservative, so a disjoint pair it cannot prove is still
reported.
Every `flag-set` in a variant `when` is already walked by `flag-graph`, so an
unproduced flag fails with no variant-specific rule. The self-visit walk
([application-and-ui.md §3.3](application-and-ui.md#33-loading-and-validation))
covers room description variants and exit preconditions, the latter read as
`preconditions` or the raw-card `conditions`.

The scoped alias rule for items, actors and scenery has one owner in
`NameScoping.ts`, run by the `content-ids` gate over all three and by the boot
mirror over items, actors and scenery
([application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature)).
Scenery aliases default to the owning room's scope: an alias must be non-blank
and must not begin with an article, an alias equivalent to another local name in
the same room fails, and the same alias in two different rooms is accepted
because each room is its own scope. A room-ID scope must name declared rooms; an
undeclared room is an error.
Scope identity is set equality after de-duplication, so room order and
repetition never split one scope into two while `[a]` and `[a, b]` differ. A
scoped name equivalent to a world-scope name is allowed and warns once per
(alias entry, shadowed world name) pair, however many rooms the scope names.

| Gate             | Checks                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `content-ids`    | Unique artefact IDs (nested scenery IDs included; scenery IDs carry the `scenery-` prefix); scoped aliases across items, actors and scenery (world-scope names globally unique, equivalence checked within one scope, a same-owner same-scope exact repeat rejected); ID prefixes from the fixed set in `tools/content/gates/contentIds.ts`; every topic ID used by a card, room, puzzle or quiz resolves to a declared spec topic; hint targets name a declared topic, puzzle, quiz, room or scenery entry; every exit target, `move-player` target and area `startRoomId` names a declared room; item `initialRoom` names a declared room or a declared non-portable item fixture, and a portable item or undeclared ID fails; every `targetedUses` `targetId` names a declared item or scenery entry and every `targetedUses` `effects` kind is in the `Effect` union; a `targetedPuts` row is read on an item or scenery entry and its `itemId` names a declared item, its `roomId` a declared room, every `targetedPuts` `effects` kind is in the `Effect` union, a row carrying `targetId`, `flags` or `requires` is rejected, a reward row with a positive `change-lives` or `grant-item` must be destructive without leaving the put item with the player, and a wildcard row may not grant an item; every `unlockedBy` entry is a non-empty ID naming a declared item and never the declaring item, and a duplicate ID in one list is one finding; an item that declares `lockable`, `locked` or `unlockedBy`, or is non-portable and owns authored contents, must declare `fixture`; a lock field (`fixture`, `lockable`, `locked`, `unlockedBy`) or `unlockNudge` on a non-item entry such as a scenery or room record is rejected, and `unlockNudge` is also rejected when blank or on an item that does not declare `unlockedBy`; a lingering `unlockKeys` key is one finding telling the author to use `unlockedBy`; exit directions valid; room-description entity markers have valid syntax, resolve to a declared actor or item and appear only in `rooms[].description`. |
| `quiz-content`   | `1 <= passMark <= questionIds.length`; every questionIds entry names a declared question; every question has at least one correct option within range; explanation non-empty; an AO tag and a difficulty in `authoring`; at least one AO1 and one AO2 per quiz; `onPass` sets `quiz-passed:<id>` and emits `complete-topic`; `onFail` includes `change-lives`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `puzzle-graph`   | `dependsOn` IDs exist; the graph is acyclic; requirements are action-set flags rather than bare `has-item`; at least two `authoring.clues`; `topicId` names a declared spec topic.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `world-graph`    | Exactly one `worlds` declaration per world and every `definition.worldId` resolves; a world is declared by the area its `startAreaId` names; `startAreaId` and that area's `startRoomId` resolve by ID; when several worlds are declared, the world owning the authored start area is first in declaration order, because boot starts at `worlds.all[0]`; every room is reachable from an area's `startRoomId`; every `covered` topic with evidence has a `complete-topic` completion source.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `hint-content`   | 2–4 levels in ascending order from 1; unlock keys from the counter namespaces; targets name a declared spec topic, puzzle, quiz, room or scenery entry; no level matches answer-revealing phrasing; `scorePenalty` absent or 0.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `hazard-content` | `authoring.telegraph` present; effects from the shared union and no `set-puzzle-*`; a declared `schedule` has positive `remainingTurns`; the area's `startRoomId` names a declared room.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `npc-content`    | Defined in [npcs.md §10](npcs.md#10-structural-validation-gates), including the T5 overlap proof ([§10.1](npcs.md#101-free-text-topic-overlap-proof)).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `score-content`  | Every room, puzzle and quiz declares a non-negative integer `score`; every `spec-topics.yaml` entry carries the `SpecTopic` fields declared in [application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures) and a non-empty evidence note; the mapped room, puzzle and quiz scores total at most `maxScore` ([application-and-ui.md §10](application-and-ui.md#10-scoring-with-many-puzzles-per-topic)); every area's `startRoomId` names a declared room.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `flag-graph`     | Every `flag-set` condition (a variant `when` included) and every `targetedUses` `requires` entry names a flag that a card `set-flag` effect (a `targetedPuts` effect included), a code-owned interaction table row (`USE_INTERACTIONS`, `PUT_INTERACTIONS`, `AUTHORED_USES`, `TAKE_INTERACTIONS` in `src/core/commands/interactionTables.ts`) or the engine unlock verb (`unlocked:`) actually sets; `item-open` and `item-unlocked` conditions consume `open:` and `unlocked:`, so an `open:` flag needs a card producer to satisfy the gate; a producer no card consumes is not a finding. This is the machine check behind the Stage 3 flag map ([content-editor.md](../../.opencode/agents/content-editor.md#design-stages-w1w2)).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

## 5. Generation

`npm run content:generate` validates first and, only on success, aggregates all
areas into one generated file per kind. Generation checks with the `special`
topic-keyword clause skipped and `topicOverlap` enabled, and emits no keyword
matching, so a card that carries `special` match metadata still generates while
that metadata stays inert. Standalone `npm run content:validate` is the full
audit: it reports every `special` keyword against its owning card.

`npm run content:verify` is the mechanical integration gate and runs
`content:generate`, `typecheck`, `lint`, a scoped Prettier check over code, test,
tool and html files, and `test`. `content-editor` may run it under the W6
boundary exception because generation writes generated
`src/content/authored/*.ts` and `graphify-out/interactions/graph.json` (§8); it
must not author toolchain code or edit generated files by hand, and toolchain or
verification failures go to `code-lead`.

| Source                          | Generated output                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------------------- |
| `docs/content/*/rooms.yaml`     | `src/content/authored/rooms.ts`, `items.ts`, `areas.ts`, `worlds.ts`                      |
| `docs/content/*/npcs.yaml`      | `src/content/authored/actors.ts`, `actor-states.ts`, `conversation-topics.ts`, `nodes.ts` |
| `docs/content/*/quizzes.yaml`   | `src/content/authored/quizzes.ts`, `questions.ts`                                         |
| `docs/content/*/puzzles.yaml`   | `src/content/authored/puzzles.ts`                                                         |
| `docs/content/*/hazards.yaml`   | `src/content/authored/hazards.ts`                                                         |
| `docs/content/*/hints.yaml`     | `src/content/authored/hints.ts`                                                           |
| `docs/content/spec-topics.yaml` | `src/content/authored/spec-topics.ts`                                                     |

Generation is deterministic: entries keep declaration order — areas are visited
in lexicographic order of their directory paths, then entries retain their order
within each file — because
[application-and-ui.md §3.1](application-and-ui.md#31-catalogue-shape) pins
`Catalogue.all` to declaration order and
[shared-rules.md §10](shared-rules.md#10-determinism-and-ordering-rules) requires
declaration-order evaluation. Entries are not sorted by ID: that would break the
order `AreaDefinition.roomIds` is derived from. No timestamps are emitted, and
each file carries a header marking it as generated. `JSON.stringify` emits
embedded newlines as `\n` escapes, so a literal block becomes one escaped line
and each generated entry stays on one line; the 600-line cap is unaffected.

The generated files are committed, so the site remains fully static; Vite never
parses YAML at build or runtime. CI enforces this contract by
regenerating the bundle and failing the job when regeneration changes anything
under `src/content/authored/` (see [ci.md](ci.md)). `src/content/index.ts`
exports `loadContent()`, which assembles the committed catalogues into one
`ContentBundle`.

The authoring-to-bundle mapping is split across two steps. `normalisedCards()`
calls `normaliseExit()` in `tools/content/gates/common.ts` to rename an exit's
`to` field to `targetRoomId` before validation and generation.
`tools/content/adapt.ts` then maps the normalised cards onto the canonical world,
area, room and item shapes: it derives `AreaDefinition.roomIds` from the order of
`rooms`, renames exit `conditions` to `preconditions`, and copies only fields the
runtime types declare. Optional runtime fields — exit `blockedText`, item
`refusalText`, `useText`, `interactionText`, `unlockText`, `fixture`,
`lockable`, `locked`, `unlockedBy`, `unlockNudge`, `targetedUses`,
`targetedPuts`,
`collection: duck` and actor `displayName` — are
copied verbatim when the card supplies them and omitted otherwise, with every
value taken from the card and nothing invented. A covered text field passes through `variantTextOf()` in
`tools/content/adapt.ts`: a plain string passes unchanged, and a block passes
unchanged when its `default` is a string and its `variants` is an array;
anything else yields the existing fallback — `''` for a `description`,
omission for an optional field — so a malformed card keeps its schema finding
instead of crashing validation. `useTextOf()` accepts variant values for both
`success` and `blocked`. Canonical rooms and items come from `bundleOf()` and
`cleanEntry()` strips only `authoring:`, so accepted variant blocks reach the
generated catalogues verbatim with no generator change. The generator strips the `authoring:` block from every entry,
resolves a node's `topicIds` into embedded `topics` in declared order, and drops
the node's authoring-only `actorId` while keeping a topic's optional binding.
Generation is a mechanical handoff, not a second authoring pass.

## 6. Ownership

| Artefact                                                  | Owner                                                                             |
| --------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `docs/content/**/*.yaml` and `spec-topics.yaml`           | `content-editor` via writers                                                      |
| `tools/content/**` — schema, validator, gates, generator  | `code-implementer`                                                                |
| `src/**`, including generated `src/content/authored/*.ts` | `code-implementer`                                                                |
| `graphify-out/interactions/graph.json` — generated graph  | `code-implementer`; `content-editor` regenerates it through the W6 exception (§5) |
| `package.json` dependencies (`zod`, `yaml`) and scripts   | `code-implementer`                                                                |

Agent roles, review outputs and documentation ownership are in the root
[`AGENTS.md`](../../AGENTS.md#agents-and-ownership). Code agents never write
cards or invent course facts; content agents never write TypeScript, schema or
tooling.

## 7. Coverage-graph extraction

The coverage graph is built from `docs/`, so the YAML cards must index as
documents. `docs/.graphifyrc` remaps `.yaml` and `.yml` to document
classification for that build, which lets the semantic pass read card prose and
keep card-derived topic, puzzle and hint nodes. Never add a hand-maintained
Markdown duplicate of a card: it would drift from the YAML. Graph selection and
refresh commands are in the root [`AGENTS.md`](../../AGENTS.md#graphify).

## 8. Interaction graph

`npm run content:generate` and `npm run content:graph` both write
`graphify-out/interactions/graph.json`, a directed, derived map of authored
entities and the links between them. Both commands build it from one validated,
normalised `buildCatalogues()` pass (§5): `content:generate` writes the
TypeScript catalogues and the graph, while `content:graph` writes only the graph.
Regenerate after a card or generator change; never hand edit the generated JSON.

The graph is derived; cards under `docs/content/` remain the record of
implemented content (§2). Nodes name the generated catalogue entry as
`source_file` and `source_location`, keep `card_path` as metadata and carry
`_origin: derived`; every link carries those fields and `confidence: EXTRACTED`.
Card scenery is nested in its room entry rather than a catalogue of its own, but
an interaction row may name it, so it gets one `scenery` node per declared
entry, citing its room's generated catalogue entry and keeping the room card as
`card_path`.
Query it with `--graph graphify-out/interactions/graph.json` or through the
`interactions-local` MCP server. Cite `source_file` and `source_location` for
claims about authored content, and treat an edge as a lead to confirm in the
cards.

The graph also carries the code-owned flag producers the `flag-graph` gate
consumes (§4): it imports the same interaction tables from
`src/core/commands/interactionTables.ts` rather than mapping them a second
time, and it emits producer edges for the engine unlock verb (`unlocked:`). A
table row anchors on its item (scenery included, since scenery is a node) and a
wildcard row with no item node anchors on the room where the interaction
happens; a flag named only by a table row cites the table file as its
`source_file`, and a flag a card also names keeps the card citation. A row anchored on its `itemId` also emits `acts-on` to its
`targetId`, which is how an interaction row targeting card scenery reaches the
scenery node; `addLink()` drops a target with no node, so a dangling target
invents no node or edge. Quiz `onPass` and `onFail` effects become flag, topic and
consequence edges from the quiz, so `quiz-passed:*` flags resolve in queries
alongside card-produced flags. Flags produced only at runtime outside these
seams remain out of scope.

Variant conditions enter the graph through the shared enumerator in both
phases. Before `emitFlagNodes()`, `collectFlagsFromVariants()` registers each
variant `when` through `registerConditionFlags()` under its top field name
(`useText` for `useText.success`), so `FIELD_PRIORITY` governs which field a
variant-only flag cites. In the edge phase, `emitVariantEdges()` walks each
variant with `visitCondition()` into the generalised `linksForCondition()`
hub — the same hub every other condition uses, with no second walker. The
hub's endpoints for the kinds variants add are: `in-area` links the world and
the area; `npc-knows` links the actor, and the topic only when a spec-topic
or conversation-topic node carries that ID (otherwise the topic rides as
metadata on the actor edge, because `knownTopics` is open); `in-node` links
the actor and the node; and `counter-at-least`, which has no counter node
kind, records a `counter-threshold` self-edge carrying its key and value.

### Reading the graph per writer skill

The `writer` loads the named skill for the domain. Typical reads per role:

| Skill            | Question                                 | Query                                                             |
| ---------------- | ---------------------------------------- | ----------------------------------------------------------------- |
| content-editor   | what a slice touches; load-bearing flags | `god-nodes`, `affected "<id>" --relation requires-flag`           |
| `area-writing`   | existing bindings for an entity          | `explain "<entity>"`                                              |
| `npc-writing`    | actor states and topic wiring            | `query "actorstate <actor id>"`                                   |
| `puzzle-writing` | flag setter and PDG chain                | `path "<item>" "<flag>"`, `depends-on` edges                      |
| `hazard-writing` | trigger placement and reachability       | `requires-room` edges                                             |
| `hint-writing`   | aid targets                              | `targets` edges                                                   |
| `quiz-writing`   | teaching coverage                        | `starts-quiz`, `contains-question`, `references-spec-topic` edges |
| play-tester      | expected path for the focus              | `path "room-arrival" "<goal room>"`                               |

Item `targetedUses` and `targetedPuts` set-flag effects resolve
as explicit `sets-flag` edges, so one `sets-flag` hop answers "what sets this
flag"; `requires-flag` edges name what gates on it. An `item-open` or
`item-unlocked` condition emits a `references-item` edge to the item it names. A
`targetedPuts` row is declared on its target: a specific row emits `acts-on` from
its `itemId` to the target and anchors its effect edges on that item, while a
wildcard row emits no `acts-on` and anchors its effect edges on the target, so
it never draws a self-loop. A specific row cannot name its declaring item, so it
cannot draw one either. An `unlockedBy` entry is also declared on its target:
each listed key emits `acts-on` from the key item to the target. A flag named by
`targetedPuts` carries `namedBy: targetedPuts`. When several fields name one
flag the strongest wins, ranked in `FIELD_PRIORITY`
(`tools/content/graph/types.ts`): `targetedUses` outranks `targetedPuts`, which
outranks `preconditions`. The variant text fields rank `description` 10,
`useText` 11, `interactionText` 12, `refusalText` 13, `unlockText` 14 and
`responses` 15, the conversation-topic response field. A state that no edge
enters and no condition requires is a dead card, and a required flag with no
setter is a soft-lock candidate — both are graph checks every writer runs before
finishing a card set.
