# Content-authored put interactions (`targetedPuts`)

- **Status:** Proposed (revision 5)
- **Issue:** [h-arnold/CompSciQuest#30](https://github.com/h-arnold/CompSciQuest/issues/30)
- **Scope:** Engine seam, content toolchain, content migration and docs

## 1. Context

The rubbish-chute slice added a reusable put seam in code
(`src/core/commands/interactionTables.ts`,
`src/core/commands/InteractionRules.ts`, `src/core/commands/verbs/index.ts`).
`PutInteraction` rows already support an optional `itemId` (wildcard), a
general `effects: Effect[]` list, `destroysItem`, `speaksTargetText` and
`speaksItemText`, and specific rows beat wildcard rows regardless of
declaration order.

Future put interactions still need a code slice even when they only compose
existing effect kinds. This plan adds a YAML path for put rows, mirroring the
`targetedUses` path, and migrates the rubbish-chute rows out of the table.

## 2. Design decisions

The issue lists five decisions. This plan settles them as follows.

### 2.1 Row placement and wildcard semantics

`targetedPuts` is an optional array on `ItemDefinition`. Every row is authored
on the **target** item, the thing being put into:

- `itemId` names the put item. Omitted `itemId` is the wildcard ("any item
  put into me").
- `targetId` is not authored: the declaring item is the target.

Why target-owned rather than mirroring `targetedUses` exactly:

- The target is the only entity that can own a wildcard, and the wildcard is a
  requirement of this issue.
- One anchor rule avoids the ambiguity of deciding, per row, which side owns
  it.
- The existing `PutInteraction` table is already keyed by target, so the
  migration is mechanical.
- A source-owned form ("this item behaves specially wherever it is put") can
  be added later as an additive change. No current design needs it.

Consequence: the cartridge reward row lives on the chute card. The cartridge
keeps its `interactionText` prose, which the row speaks through
`speaksItemText`.

The declaring item is the target, so it exists by construction and the
acceptance criterion "rejects unknown targets" reduces to rejecting unknown
`itemId`, `roomId` and effect-kind references. If a source-owned form is added
later, its `targetId` joins the same validator.

Targets are items. Scenery targets (`SCENERY` in `InteractionRules.ts`) have no
card entity, so scenery-targeted put rows stay in the code table. This is an
explicit limitation of the "no code change" goal.

### 2.2 Precedence

Rank every matching row:

1. Specific rows (`itemId` equals the put item) beat wildcard rows.
2. Between equally specific rows, card rows beat code-table rows.

A card row shadowing a table row is intentional and documented; it is how
content overrides a code default. The duplicate check only runs across cards,
with the normalised key `(itemId | wildcard, target, roomId)`. Specific and
wildcard rows for the same target and room coexist by design. Two rows with the
same key are a finding.

Resolution keeps card rows and table rows in separate candidate lists and
picks in the fixed order: card specific, table specific, card wildcard, table
wildcard. No provenance marker is added to `PutInteraction`.

### 2.3 Prose

Keep `text`, `speaksItemText` and `speaksTargetText`. Literal prose can also be
a `message` effect, so no new `Effect` kind is needed. A `message` effect
counts as a reply source: a row may have at most one of `text`,
`speaksItemText`, `speaksTargetText` or a `message` effect, and more than one
is a finding. The validator enforces the rule because `putReplyText()`
currently prefers the target silently.

The reply preference stays as it is today: literal text, then the spoken
card's `interactionText.success`, `useText.success`, description. A wildcard
row may set `speaksItemText`; it speaks the actual put item's card line through
`putReplyText()`, using that same preference. The one-reply-source rule still
applies.

### 2.4 `destroysItem` and affected items

Keep `destroysItem` as a shorthand that removes the **actual** put item,
because a wildcard row cannot name that item at authoring time. Explicit
`remove-item` effects stay legal.

- Destructive means `destroysItem`, an explicit `remove-item` naming the put
  item, or a `transfer-item` naming the put item with `fromOwnerId: 'player'`
  and a `toOwnerId` other than `player`.
- The guard keeps the carrying check on the put item when the row is
  destructive.
- The guard runs `isItemRequiredByUnsolvedPuzzle()` for **every** item the row
  removes or transfers away from the player, not only the put item. Without
  that, a row that removes a different protected item bypasses protection.
- The expanded removal is not appended when an explicit `remove-item` already
  names the put item, so one destruction emits one `item-moved` event.

The validator does not restrict which items a put row may name. The runtime
guard covers them.

### 2.5 Protection attribution

`interactionFlagsForItem()` gains `targetedPuts` rows: a specific row's
produced flags are attributed to its `itemId`, and a wildcard row's are
attributed to no item. This mirrors the current table, where only rows with an
`itemId` contribute to that item's protection.

`PuzzleItemProtection.flagProducers()` stays unchanged. `PUT_INTERACTIONS`
rows are not exit-gate producers today ([puzzles.md §2](../developer/puzzles.md#2-model)),
so `targetedPuts` keeps parity. Put rows still protect items through
`interactionFlagsForItem()`, which already includes the PUT table.

### 2.6 Repeat semantics

Card put rows repeat on every match, like table rows: there is no spoken-row
guard. Idempotent rows (message, set-flag, transfer) may repeat. To stop a
reward farm, the validator requires a row carrying a positive `change-lives`
or a `grant-item` effect to be destructive per §2.4: a reward row must consume
the put item or move it away from the player, so it cannot repeat. It also
rejects a reward that restores the put item: a reward row may not end with the
put item in the player's inventory. The guard covers any effect that returns
it, not only `grant-item`: `grant-item` naming the put item, or
`transfer-item` naming it with `toOwnerId: player`. A wildcard reward row still
may not carry `grant-item` at all because the put item is unknown. A
message-only repeat is pinned by a test. The deferred `requires` field is the
future way to gate any remaining repeat.

### 2.7 `requires`

Deliberately deferred. None of the migrated rows needs it, and it can be added
later as an optional field with defined gating semantics. Card rows carry no
`flags` field: flag production is expressed as `set-flag` effects, exactly
like `targetedUses`.

A row carrying `targetId`, `flags` or `requires` is rejected by the content
validator with a finding naming the unsupported key. `targetId` is never
authored because the declaring item is the target (§2.1), `flags` is not a card
row field, and `requires` has no defined gating yet. The Zod shape strips
unknown keys only from its parsed output while `bundleOf()` copies raw rows, so
this validator rule is what prevents silent leakage.

## 3. Row shape

```yaml
# On the target: wildcard (no itemId)
targetedPuts:
  - roomId: room-servants-hall
    destroysItem: true
    speaksTargetText: true

# On the target: specific item
targetedPuts:
  - itemId: item-comic-sans-cartridge
    roomId: room-servants-hall
    destroysItem: true
    speaksItemText: true
    effects:
      - { kind: change-lives, delta: 1, reason: cartridge reward }

# On the target: flag and literal prose
targetedPuts:
  - itemId: item-some-item
    roomId: room-some-room
    effects:
      - { kind: set-flag, flag: some-flag, value: true }
      - { kind: message, text: 'Something happens.' }
```

`roomId` is required. `effects` is optional and defaults to empty.
`itemId`, `text`, `speaksItemText`, `speaksTargetText` and `destroysItem` are
optional. Each effect's `kind` must be a kind of the pinned `Effect` union,
checked by the validator. Per-effect required fields are not shape-checked,
the same limitation `targetedUses` has today.

## 4. Work plan

Sequencing follows `AGENTS.md` "Running a slice": the branch matrix and red
Vitest tests precede each deterministic-core implementation slice.

### Slice 0: branch matrix

`test-planner` extends the branch matrix with the rows in §5, each citing this
plan or a canonical document section.

### Slice 1: types, schema and adapter (red tests first)

- `src/content/ItemDefinition.ts`: add the `TargetedPut` authoring DTO and the
  optional `targetedPuts` field. The DTO is the only new type: the runtime
  normalises a row into the existing `PutInteraction` shape with `flags: []`
  and resolved ids, so matching has one owner, `putInteraction()`.
- `tools/content/schema.ts`: add `targetedPutShape`, reusing the existing
  effect shape and prose fields, and attach it to `itemShape`.
- `tools/content/adapt.ts`: copy `targetedPuts` verbatim into the canonical
  item, omitting the field when the card has none.

**Done when:** a card with `targetedPuts` parses and reaches the canonical
bundle, and a card without the field produces no key.

### Slice 2: runtime resolution (red tests first)

- `src/core/commands/InteractionRules.ts`: gather rows from the target's
  card, normalise them into `PutInteraction`, rank card and table rows by
  §2.2, then assemble effects in the existing order (row effects, one
  `remove-item` when destructive, reply text).
- `src/core/commands/verbs/itemHandlers.ts`: the guard walks every affected
  item (§2.4).
- `src/core/commands/PuzzleItemProtection.ts` /
  `interactionFlagsForItem()`: attribute produced flags per §2.5.

**Done when:** a new put interaction that composes existing effect kinds
needs no code change, and the existing chute behaviour is identical.

### Slice 3: validator and graph tooling (red tests first)

- `tools/content/gates/common.ts`: add `targetedPutFindings` covering
  `itemId` existence, `roomId` existence (cross-card is legal), effect kinds,
  unsupported row keys (§2.7), a specific row naming its declaring item,
  duplicate normalised rows, more than one reply source, and a positive
  `change-lives` or `grant-item` row that is not destructive or that returns
  the put item to the player (§2.6). It mirrors `targetedUseFindings`.
- `tools/content/validate.ts`: call it alongside `targetedUseFindings`.
- `flag-graph`: no code change needed. The card walk already treats
  `set-flag` effects as producers and `requires` as consumers.
- `tools/content/graph/types.ts`: `FIELD_PRIORITY` gains `targetedPuts: 8`
  and `preconditions` moves to 9, so `targetedUses` (7) outranks
  `targetedPuts` (8), which outranks `preconditions` (9).
- `tools/content/graph/nodes.ts`: register flags named by `targetedPuts`
  effects.
- `tools/content/graph/entities.ts`: emit `acts-on` from `itemId` to the
  target only for specific rows. A wildcard row has no acting item, so it
  emits no `acts-on` (no self-loop) and anchors its effect edges on the
  target. A specific row whose `itemId` equals its declaring item's id is
  rejected by the validator, so no graph self-loop rule is needed beyond the
  existing wildcard case. Pass each effect through `linksForEffect`.
- Generation needs no extra code: authored items are emitted from the
  canonical bundle.

**Done when:** the validator rejects unknown references, effect kinds,
duplicate rows and double replies, and graph rows cite their source card and
register flag producers.

### Slice 4: content migration and fixtures

- `docs/content/1-6-logical-operators/rooms.yaml`: the chute gains the
  wildcard row and the cartridge reward row (§3), and its `authoring.useNotes`
  describes the card-owned rows.
- `docs/content/1-2-1-data-representation/rooms.yaml`: the cartridge's
  `authoring.useNotes` records that its reward row lives on the chute.
- Remove both rows from `PUT_INTERACTIONS` in
  `src/core/commands/interactionTables.ts`.
- `tests/fixtures/rubbishChute.ts`: `chuteItem()` gains both the wildcard row
  and the cartridge-specific reward row, mirroring the card. `cartridgeItem()`
  stays unchanged because it is the put item, not the target. The shed-plate
  helper in `RubbishChutePut.test.ts` keeps reading the table row because that
  row is not migrating.
- Run W6: `npm run content:validate`, `content:generate`, `content:graph`,
  `content:verify`.

**Done before:** any put rows added between now and the migration are
included.

### Slice 5: documentation

Delegated to the `docs` agent:

- `docs/developer/application-and-ui.md` §3.2 (canonical `ItemDefinition`
  interface) and §5.1/§5.2 (resolution order, target-owned departure from
  `targetedUses`, wildcard, derived destructiveness, one removal, reply
  sources, protection).
- `docs/developer/content-toolchain.md` §2 (card shape), §4 (flag-graph
  wording), §5 (generation) and §8 (graph edges).
- `docs/developer/areas.md` §7 (item card format).
- `docs/developer/puzzles.md` §2 (add `targetedPuts` to the item-protection
  flags list only, not the exit-producer list).
- Card `authoring:` notes and `walkthrough.md` references to
  `PUT_INTERACTIONS`.

## 5. Test plan

New matrix rows, grouped by seam:

| Group      | Rows                                                                                                                                                                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Schema     | targetedPuts parses; absent field omitted; bad row shape rejected; unsupported keys stripped from parsed output but kept in the bundle                                                                                                             |
| Validation | unknown `itemId`; unknown `roomId`; unknown effect kind; unsupported row key; specific row naming its declaring item; duplicate key; specific plus wildcard accepted; two reply sources; reward without destruction; reward restoring the put item |
| Resolution | specific beats wildcard; card beats table; wildcard matches any item; effects order; explicit `remove-item` counted once                                                                                                                           |
| Protection | protected put item refused; protected third item refused; wildcard flags protect no item; specific row flags protect its item                                                                                                                      |
| Repeat     | a message-only row repeats and is pinned; a positive `change-lives` row without destruction is a finding                                                                                                                                           |
| Graph      | `set-flag` effect becomes a `sets-flag` edge citing the card; `acts-on` for specific rows only, never a wildcard self-loop                                                                                                                         |
| Migration  | real bundle has the chute rows and no chute table rows; cartridge reward still grants one life and speaks its card line                                                                                                                            |

Existing tests: `RubbishChuteProtection.test.ts` is the real-card gate. It is
the only chute test that calls `loadContent()`. `LookInChuteResolution.test.ts`
and `RubbishChuteHazard.test.ts` use `chuteBundle()` fixtures and stay
unchanged. RC-PUT-15 already asserts the cartridge reward against the real
bundle, so no extra real-card reward test is added; it exercises the migrated
card row automatically.

`tests/...` paths are owned by `test-writer` per the delegation protocol.

## 6. Acceptance criteria

- A new item-targeted put interaction that composes existing effect kinds
  needs no code change. Scenery targets stay in the code table.
- Existing chute behaviour, prose and tests are unchanged: a carried item put
  in the chute is destroyed and the chute card speaks, the cartridge grants
  one life and the cartridge card speaks, and protected items are refused.
- The validator rejects unknown `itemId` / `roomId` references, unknown effect
  kinds, unsupported row keys, a specific row naming its declaring item,
  duplicate rows and double reply sources. The declaring item is the target, so
  target existence is inherent.
- The required-item soft-lock guard covers every item a row removes or
  transfers away from the player.
- A reward row cannot repeat without limit: a positive `change-lives` or
  `grant-item` row must be destructive, and a reward row cannot leave the put
  item in the player's inventory.
- A wildcard row and a specific row for the same target resolve to the
  specific row.
- The interaction graph cites the declaring card and registers every
  `set-flag` producer.

## 7. Risks and notes

- `RubbishChutePut.test.ts` reads the real table directly today, so its chute
  row helpers must be re-pointed at the fixture rows even though its behaviour
  assertions do not change.
- `graphify-out/interactions/graph.json` and
  `src/content/authored/items.ts` are generated whole, so large diffs are
  expected.
- Scenery-targeted put rows cannot move to YAML. The plan states that
  limitation rather than growing a scenery registry.

## 8. Out of scope

- The leading-article parser gap for `put`, tracked in issue #14.
- `requires` gating and a repeat guard for put rows.
- Source-owned put rows.
- New `Effect` kinds, including a "speak a card line" effect.
- Validating item references inside effects, shared with `targetedUses`.

## Graph trace

Field-name tokens expanded from node labels: `targetedPuts` and
`targetedUses` (field names, not nodes), `PutInteraction`, `ItemDefinition`,
`interactionTables.ts`, `InteractionRules.ts`, `putInteraction()`,
`PutInteractionOutcome`, `targetedUseShape`, `adapt.ts`,
`PuzzleItemProtection.ts`, `isItemRequiredByUnsolvedPuzzle()`,
`rubbishChute.ts`.

Graph: `graphify-out/graph.json` (codebase graph).

Cited nodes:

- `ItemDefinition`, `src/content/ItemDefinition.ts` L4
- `PutInteraction` and `PUT_INTERACTIONS`,
  `src/core/commands/interactionTables.ts` L25 and L220
- `PutInteractionOutcome` and `putInteraction()`,
  `src/core/commands/InteractionRules.ts` L503 and L509
- `targetedUseShape`, `tools/content/schema.ts` L34
- `adapt.ts`, `tools/content/adapt.ts` L1
- `isItemRequiredByUnsolvedPuzzle()`,
  `src/core/commands/PuzzleItemProtection.ts` L192
- `chuteBundle()`, `tests/fixtures/rubbishChute.ts` L182

Edges from this graph are leads to confirm in source, never verdicts.
