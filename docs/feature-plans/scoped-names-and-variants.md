# Scoped names, YAML scenery and dialogue variants

- **Status:** Plan, revision 3 after code review (not yet implemented; reviews: `.opencode/scratchpad/slices/scoped-names-variants/review.md`, `review-r2.md`)
- **Issues:** [h-arnold/CompSciQuest#46](https://github.com/h-arnold/CompSciQuest/issues/46) (conditional text variants for NPC dialogue), [h-arnold/CompSciQuest#47](https://github.com/h-arnold/CompSciQuest/issues/47) (scoped name resolution, scenery in YAML, room aliases)
- **Scope:** Name resolution (`src/core/commands/NameMatching.ts`, `NameResolver.ts`, `InteractionRules.ts`), scenery (`src/core/commands/Scenery.ts`, `SectionLights.ts`), variant validation (`src/content/VariantTextValidation.ts`, `ConditionalText.ts`), NPC dialogue (`src/core/npcs/**`), the content toolchain (`tools/content/**`), the affected room and NPC cards, and the owning developer docs
- **Base:** `origin/main` at `7c147b2`

## 1. Context

Issue #47 wants short nouns to resolve to the right entity depending on where
the player stands, scenery declared in YAML instead of the hard-coded table,
and a decision on room aliases. Issue #46 wants NPC dialogue lines to vary
with game state, the same way room and item prose already can through
conditional text. Both issues touch the same surfaces, so they are planned as
one effort built on two centralised mechanisms.

Current state at the base commit:

- Scenery exists only as the nine-entry `SCENERY` table in
  `src/core/commands/Scenery.ts`, read by `InteractionRules.ts` and
  `NameResolver.ts`. `validateContent.ts` already shape-checks a room
  `scenery` array, but `tools/content/adapt.ts` drops it, so the YAML shape
  reaches nothing. One entry (`scenery-section-lights`) carries a code
  `describe` callback (`SectionLights.ts`) whose text is combinatorial over
  five flags.
- Name resolution is one flat candidate list in `NameResolver.ts` (visible
  items, every seeded actor, current-room scenery) through the eight-phase
  `resolveName` in `NameMatching.ts`. Alias uniqueness is global in the
  `content-ids` gate. Room `aliases` on cards are dropped by the adapter and
  resolve nowhere.
- Conditional text (`ConditionalText.ts`, `selectText`) covers room
  `description` and the item fields enumerated by hand in
  `VariantTextValidation.ts`. `ConversationTopic.responses` is a plain
  `readonly string[]` picked by strategy in `TopicResponse.ts`, so NPC lines
  cannot react to state (issue #46's Relay Tower examples).
- Scoping precedent to reuse: spec topics carry `roomIds` with
  `getByRoomId`/`getByAreaId` on the catalogue, and conditions have `in-room`
  and `in-area` kinds. The canonical room-to-`(worldId, areaId)` owner is
  already `areaPairForRoom` in `src/core/AreaProgress.ts`, used by
  `MovePlayerEffect.ts`, `src/core/locations/index.ts` and
  `ScoreTracker.ts`; both `SpecTopicCatalogue` implementations still inline
  the same `areas[].roomIds.includes(roomId)` derivation, and this plan
  rewires them onto the one hub instead of adding another.

## 2. Ratified decisions

- **D1.** Room `aliases` are removed from the card format. They resolve
  nowhere today and movement is by direction. One retired-key check in
  `tools/content/schema.ts` (alongside `blockedTextFindings`, since
  `roomShape` is passthrough) rejects `rooms[].aliases` so the field cannot
  silently return, the fields are deleted from every `rooms.yaml`, and the
  tests that rely on room aliases are removed with them.
- **D2.** Scenery descriptions accept `ConditionalText`. `SectionLights.ts`
  is deleted and the section-lights text becomes an ordered `variants` block
  on the scenery description (default is the all-dark line). Selection is
  ordered first-match in `selectText`; the validator rejects duplicate and
  shadowed variants, and scenery blocks additionally get the pairwise
  `isExclusive` check so at most one variant can match any flag state. No
  code-owned scenery override remains.
- **D3.** A scoped name that shadows a world-scope name is allowed but
  reported: `Finding` gains an optional `level: 'warning'`, warnings print
  without affecting the exit code, and every scoped/world shadow pair yields
  a warning. The scope-aware rule has one owner (section 6), called by both
  the `content-ids` gate and the boot mirror, so authoring and boot cannot
  drift and an allowed shadow pair never fails `content:generate`.
- **D4.** The alias entry form is uniform: a plain string means `world`;
  `{ name, scope }` accepts `world`, `area`, a room ID, or a list of room IDs.
  `area` means the area of the declaring card. The adapter parses entries once
  into a canonical `ScopedAlias`; runtime and gates never re-parse YAML.

## 3. Architecture A: one scoping model

One new module (proposed home `src/core/commands/NameScoping.ts`) owns every
piece of scoping so no game element re-implements it.

### 3.1 Types and parsing

- `NameScope = { kind: 'world' } | { kind: 'area' } | { kind: 'room'; roomIds: readonly string[] }`
  and `ScopedAlias = { name: string; scope: NameScope }` are DTO shapes, so
  they live in `src/content/` (new `src/content/NameScope.ts`, next to the
  other definition files); core modules import them type-only, the same
  boundary `ItemDefinition` already uses for `Effect`.
- One alias-entry parser, used by the adapter for items, actors and scenery
  alike. The default scope is `world` for items and actors and the owning room
  for scenery; an explicit scope overrides the default uniformly.
- DTO change: `aliases` on `ItemDefinition`, `ActorDefinition` and
  `SceneryDefinition` becomes `readonly ScopedAlias[]`. Items and actors also
  gain `areaId`, stamped by the adapter from the declaring card, so `area`
  scopes know their home area.

### 3.2 Shared location tiers

`locationTiers(bundle, roomId)` in `NameScoping.ts` is a thin composition over
`areaPairForRoom(bundle, roomId)` in `src/core/AreaProgress.ts`, the existing
canonical room-to-`(worldId, areaId)` owner. The two `SpecTopicCatalogue`
implementations (`src/content/index.ts`, `tools/content/adapt.ts`) are rewired
onto `areaPairForRoom` instead of inlining the derivation, so there is exactly
one room-to-area mapping in the codebase. The runtime resolver reads
`state.player.position` directly (kept in sync by `MovePlayerEffect`, which
itself goes through `areaPairForRoom`); `locationTiers` serves the index build
and the gates, so the two sources cannot drift.

### 3.3 One candidate index, one tiered resolver

- `buildNameIndex(bundle)` walks items, actors and room scenery once into
  owners carrying scoped names, kind (`object` | `scenery`) and home area.
- `candidatesInTier(index, tiers, tier)` produces ordinary `NameCandidate[]`
  for the room, area or world tier, so the existing eight-phase table applies
  unchanged inside each tier. Scenery lands in the room tier through its
  default scope. The world tier keeps both of today's filters: item
  visibility (`itemVisibility.visibleInRoom`) and seeded actor presence
  (`state.npcs[actor.id] !== undefined`).
- `resolveScopedName(phrase, index, state, bundle)` tries room, then area,
  then world. The tri-state `resolveNameDetailed` lives in `NameMatching.ts`
  next to the `PHASES` table, and `resolveName` becomes a thin wrapper around
  it, so the phase table stays written once in the one matcher; `NameScoping`
  only consumes it. A winning tier returns its owner; an ambiguous tier
  resolves nothing and never falls through to a weaker tier; an empty tier
  falls through.
- `NameResolver.ts` is rewired to this resolver, replacing the flat list, and
  the `sceneryCandidates`/`resolveScenery` helpers in `InteractionRules.ts`
  delegate to the same index, so there is one producer of the current room's
  scenery candidates. Result: `talk to warden` in `room-relay-hall` resolves
  to the room-scoped Bin Warden alias before the global Selvedge Warden is
  consulted, and with no local match the global surface is unchanged.

## 4. Architecture B: one variant model

`ConditionalText`, `variantsOf` and `selectText` are already the single
selection mechanism. What is duplicated today is the enumeration of
variant-bearing fields, which is hand-walked per kind in
`VariantTextValidation.ts`.

### 4.1 Field registry

`VARIANT_TEXT_FIELDS` maps each owner kind (`room`, `item`, `scenery`,
`topic`) to its field accessors: room `description`; the existing item fields
(`description`, `refusalText`, `unlockText`, `useText.success`,
`useText.blocked`, `interactionText.success`, `interactionText.blocked`);
`rooms[].scenery[].description`; and each `conversationTopics[].responses[]`
entry. Adding a variant field anywhere is one registry line.
`TextVariantEntry.ownerKind` extends to `'room' | 'item' | 'scenery' |
'topic'`, and every existing check (blank text, duplicate condition,
shadowed variant via `ConditionEntailment`, room-description self-visit,
condition references via `conditionProblems`) runs generically over the
entry list. The registry stays the single enumerator: all `textVariantsOf`
call sites are updated together (`VariantTextValidation.ts` itself,
`src/content/validateContent.ts` L575-581, which calls the public wrappers
`variantTextProblems`/`variantConditionProblems` at boot and must pass the
extended room/item/scenery/topic sources so boot and authoring enumerate the
same field set, `tools/content/graph/nodes.ts` `collectFlagsFromVariants`,
`tools/content/graph/entities.ts`, `tools/content/adapt.ts`
`sharedFindings`, `tools/content/gates/contentIds.ts`
`variantConditionFindings`), and both owner-label-to-card-path mappings
(the `/^(Room|Item) '([^']+)'/` regex in `adapt.ts` and the
`ownerKind === 'room' ? 'rooms' : 'items'` ternary in `contentIds.ts`) learn
the `scenery` and `topic` kinds.

### 4.2 Runtime wiring

One selector, one line per read site. `describeScenery` calls
`selectText(entry.description, context)`. NPC `responseFor` keeps its
strategy index pick and then calls `selectText(picked, context)`; because
`selectText` needs a `TurnContext`, `context` is threaded through
`responseFor`, `speakIdleTopic`, `respondToTopic` and `handleIdleTopic` in
`TopicResponse.ts` (signature change, no new logic).
`ConversationTopic.responses` becomes `readonly ConditionalText[]`.
Variants are pure reads of state, so a saved game restored with a flag set
selects the same variant with no save-shape change.

### 4.3 Schema

The existing `variantTextShape` in `tools/content/schema.ts` is reused for
`rooms[].scenery[].description` and for `responses[]` elements, and a shared
`aliasEntryShape` (string or `{ name, scope }`) is reused for items, actors
and scenery.

## 5. Scenery in YAML

- `SceneryDefinition` moves to `src/content/` with
  `description: ConditionalText` and scoped aliases; `RoomDefinition` gains
  `scenery: readonly SceneryDefinition[]`.
- The adapter maps `rooms[].scenery` through `variantTextOf`; generation
  emits it through the existing canonical `rooms.ts` path in
  `tools/content/generate.ts`.
- Runtime reads only the bundle: the `sceneryInRoom`, `sceneryCandidates`,
  `resolveScenery`, `isSceneryVisible`, `describeScenery` and
  `sceneryDisplayName` functions in `InteractionRules.ts` take the bundle and
  read the current room's scenery through the one index in section 3, so
  scenery has a single candidate source.
- The `SCENERY` table, `Scenery.ts` and `SectionLights.ts` are deleted once
  every entry is migrated byte-identical (names, aliases, descriptions) into
  its owning room card: `room-arrival` in `entry-interface/rooms.yaml`, and
  the eight Pattern Mill entries in `1-4-programming-constructs/rooms.yaml`.
- Line-cap note: `src/content/validateContent.ts` is at 582 of the 600-line
  cap and `InteractionRules.ts` at 541, so the scenery shape change and the
  scope-aware alias mirror do not land as new inline logic there; the rules
  live in `NameScoping`/`VariantTextValidation` and `validateContent` calls
  them, and the new `NameScoping.ts` itself stays under the cap.

## 6. Toolchain and gates

- The scope-aware alias rule has one owner, in `NameScoping` next to the one
  alias parser: world-scope names stay globally unique; equivalence is
  checked within one scope; a same-owner same-scope exact repeat fails;
  cross-scope repeats are allowed. Both consumers call that one rule, per
  the no-drift contract already recorded at `validateContent.ts`: the
  `content-ids` gate (`aliasFindings` in `contentIds.ts`) and the boot mirror
  (`aliasProblems` in `validateContent.ts`). The gate reads the adapted
  bundle's `ScopedAlias[]` (the same `bundleOf(cards)` pass
  `variantConditionFindings` already uses), never `stringList` over raw
  cards, so a `{ name, scope }` entry is never stringified to `''` and
  dropped.
- Scenery IDs carry the `scenery-` prefix and are globally unique; scenery
  aliases are non-blank and article-free; a scenery alias equivalent to
  another local name in the same room fails; the same alias in two rooms is
  accepted. `targetId` and fixture references accept declared scenery IDs.
- Variant condition findings run over the extended enumerator, so topic and
  scenery variants get the same `when` validation as rooms and items.
- `Finding.level` (`'error'` by default, or `'warning'`) is added to
  `contracts.ts`; the `finding()` helper in `tools/content/gates/common.ts`
  takes an optional level and the object literals in `adapt.ts`
  `sharedFindings` are routed through it. Warnings print in the CLI but
  `validateCommand`'s `exitCode`, `buildCatalogues`' `ok` and the CLI's
  finding lines count error-level findings only, so a warning never blocks
  `content:validate` or `content:generate`. Each scoped/world shadow pair
  yields one warning (D3), at both gate and boot.
- The interaction graph build is checked for scenery and alias references so
  card scenery can be named by interaction rows.

## 7. Content migration

All of this is card work for the content slices:

- Migrate the nine `SCENERY` entries to their owning room cards with stable
  `scenery-` IDs, byte-identical prose; write the section-lights
  `variants` block (D2).
- Delete `aliases:` from every room in every `rooms.yaml` (D1).
- Give `npc-bin-warden` the room-scoped alias
  `{ name: warden, scope: room-relay-hall }`.
- Add the Relay Hall nouns that issue #47's evidence section quotes from the
  W7 round-3 playtest (`PLAYTEST-relay-arc-round3.md`, findings 2 and 7:
  `rail`, `shaft`, `case`, `card`, `tray`, `shelf`, `stand`) as card scenery
  on `room-relay-hall`. The issue text is the citation; `PLAYTEST*` files are
  deleted from the repo root by the pre-commit hook, so the report itself is
  not committed.
- Author the two issue #46 dialogue variants in
  `1-2-1-data-representation/npcs.yaml`: the mosaic framer's frame clue
  (default, then `marks-done`) and the capacity auditor's ledger clue
  (default, then `signals-done`).

## 8. Slice sequence

1. **Core refactor (red-first).** `NameScoping` module, tri-state matcher and
   tiered resolver, registry-driven variant enumerator, DTO changes
   (`ScopedAlias`, `RoomDefinition.scenery`, `responses: ConditionalText[]`,
   `areaId` stamping), runtime rewiring, deletion of `Scenery.ts`, `SCENERY`
   and `SectionLights.ts`. Red tests for the matrix rows in section 9, then
   the implementation, then review. Slice 1 also greps the whole test tree
   for any reliance on room `aliases:` before D1 removes them.
2. **Toolchain.** Schema shapes, adapter mapping, scope-aware gates with the
   warning level, generate/emit, interaction-graph check. Gate tests for each
   new finding and warning.
3. **Content.** Section 7 card edits, then
   `npm run content:validate`, `content:generate`, `content:graph`,
   `content:verify`.
4. **Docs** alongside each slice through the `docs` agent (section 10).
   E2E is authored only after playtest confirmation of the affected areas,
   per `testing.md` sequencing.

## 9. Test matrix rows

NAME-SCOPE-01..06 and ROOM-SCENERY-01..04 are issue #47's proposed matrix rows,
unchanged, with issue #47's evidence section as their provenance (each row
records its mechanism and evidence path per `testing.md` when covered). Plus
for issue #46 and the scenery variants:

| ID                 | Behaviour                                                                                                |
| ------------------ | -------------------------------------------------------------------------------------------------------- |
| NPC-VARIANT-01     | The framer's frame clue speaks the default line before `marks-done` and the variant after it.            |
| NPC-VARIANT-02     | The auditor's ledger clue speaks the default line before `signals-done` and the variant after it.        |
| NPC-VARIANT-03     | A save restored with the flag set selects the same variant as the live game.                             |
| SCENERY-VARIANT-01 | `examine` of a scenery entry with a variants block selects the first matching variant, else the default. |
| SCENERY-VARIANT-02 | The section-lights scenery text matches the live flag combination through its variants block.            |

Unit and integration kinds: matcher tiers and phase order, resolver shadowing
and no leakage, tri-state ambiguity with no fallthrough, scenery merge and
take/put against card scenery, variant enumeration per owner kind, dialogue
selection and save/restore, authoring and boot gates, adapter/emitter.

## 10. Documentation

Owned by the `docs` agent in the same slices:

| Document                                           | Change                                                                                                                                                   |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/developer/application-and-ui.md` §5.2 and §8 | Tier precedence, tri-state ambiguity, alias scope form, shadow warnings; §5.2's room-alias sentence (authoring-only, never resolved) is rewritten for D1 |
| `docs/developer/content-toolchain.md`              | Scenery card shape, scoped aliases, `Finding.level` warnings, the `schema.ts` retired-key check for `rooms[].aliases`, gate table                        |
| `docs/developer/npcs.md`                           | `responses` as `ConditionalText`, selection rule                                                                                                         |
| `docs/developer/application-and-ui.md` §3.2        | `ScopedAlias`, `SceneryDefinition`, `RoomDefinition.scenery`, `areaId`                                                                                   |
| `docs/feature-plans/conditional-text.md`           | Covered-fields table gains scenery descriptions and topic responses                                                                                      |
| `docs/developer/areas.md` §7                       | Scenery authoring rules on room cards; the `aliases: # authoring-only` example line is removed with D1                                                   |

## 11. Verification

- `npm test`, `npm run typecheck`, `npm run lint` and `npx prettier --check` on
  the files each slice changed.
- `npm run content:verify` after the content slice.
- W7 playtest of the Relay Tower and Pattern Mill before any E2E is written.
