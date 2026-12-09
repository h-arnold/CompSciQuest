# Unified locking for doors and containers

- **Status:** Proposed
- **Scope:** Lock/open state model, item card fields, verb handlers, exit conditions, content migration, canonical docs
- **Base:** `origin/main`

## 1. Context

Locking is currently split between YAML fields and code conventions:

- Item cards carry only `unlockKeys` and `unlockText` on the lock target (`tools/content/schema.ts` itemShape, `src/content/ItemDefinition.ts`). No card declares that an item is lockable or starts locked.
- Locked and open state lives in runtime flags with a name-derived prefix: `flagPrefix()` in `src/core/commands/verbs/shared.ts` classifies an item as `door` when its name or an alias contains the substring "door", otherwise `container`. That yields `door-open:<id>`, `container-open:<id>`, `door-unlocked:<id>` and `container-unlocked:<id>` (`docs/developer/storage-schema.md` §3.3). New games start with `flags: {}`, so every openable fixture starts locked implicitly.
- The `open`, `close` and `unlock` handlers (`src/core/commands/verbs/fixtureHandlers.ts`) gate on those flags; `isOpenable()` in `shared.ts` decides openability from the name heuristic, flag presence and held contents.
- Passage gating is a separate system: `RuleEngine.check` (`src/core/rules/RuleEngine.ts`) evaluates only exit `preconditions` for `go`, and no exit condition reads a door flag. Authors keep the two systems in sync by hand.
- Save validation checks `door-open:` flag references only (`src/application/SaveManager.ts`).
- One authored lock exists: `item-assistance-practice-cabinet` in `docs/content/assistance-ward/rooms.yaml`, whose `authoring:` notes spell the flag names out by hand. Authoring notes in `docs/content/1-6-logical-operators/rooms.yaml` name `container-open:item-ornament-box` the same way.

## 2. Decisions

### 2.1 One flag namespace per item

Replace the four prefixed flags with two, keyed by item ID alone: `open:<itemId>` and `unlocked:<itemId>` in `state.flags`. `item-used:<itemId>` and `collected:<itemId>` are unchanged. The door/container distinction stops affecting state; it survives only as a display distinction (contents reveal on open).

### 2.2 Explicit card fields replace the name heuristic

The item card gains four fields, and `unlockKeys` is removed in favour of `unlockedBy`:

| Field        | Type                  | Default                          | Meaning                                                                                                                                                                                       |
| ------------ | --------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fixture`    | `door` or `container` | absent                           | The item is an openable fixture; `container` fixtures reveal held contents when opened                                                                                                        |
| `lockable`   | boolean               | `true` when `fixture` is present | The fixture has a lock; `open` requires an unlock first                                                                                                                                       |
| `locked`     | boolean               | `true` when lockable             | Initial lock state; `locked: false` seeds `unlocked:<id>` = `true` at new game                                                                                                                |
| `unlockedBy` | list of item IDs      | absent                           | The carried items that turn the lock; absent means any carried item unlocks (the current generic fallback); an empty list accepts no key, mirroring `unlockedBy: []` = `unlockKeys: []` today |

`unlockText` stays as the success line. Defaults preserve current behaviour exactly: an openable fixture with no lock fields is locked until unlocked.

### 2.3 Scenery stays out of the lock system

Lock and open state exist only on item cards. The `SCENERY` catalogue (`src/core/commands/Scenery.ts`) stays static: description-only, no flags, no state. Handlers resolve lock/open targets through `bundle.items` only, so a scenery ID can never be opened or unlocked. A door that must open or lock is authored as an item card, never as scenery. The content gates flag any lock field on a non-item entry.

### 2.4 Exits can follow a fixture

The `Condition` union gains two kinds, `{ kind: 'item-open', itemId }` and `{ kind: 'item-unlocked', itemId }`, evaluated against `open:<id>` / `unlocked:<id>`. This lets an exit precondition follow a door's state without hard-coding flag names, merging the passage gate with the lock system for future cards. Existing exit preconditions are puzzle flags and stay unchanged in this slice.

### 2.5 Alternatives rejected

- **Keep the name-derived prefix:** a rename or an alias containing "door" silently changes which flags gate the item, and saves made before the rename keep stale flags.
- **Lock scenery entries:** scenery is static by design; anything with state is an item card.
- **Keep per-key `unlockKeys` rows with effects and text:** no authored row uses them (the single authored lock declares one key with no row effects), so `unlockedBy` covers the content. Per-key effects can be added later if a card needs them.

## 3. Code design

- `src/content/ItemDefinition.ts` — add `fixture?: 'door' | 'container'`, `lockable?: boolean`, `locked?: boolean`, `unlockedBy?: readonly string[]`; remove `UnlockKey` and `unlockKeys`; keep `unlockText`.
- `tools/content/schema.ts` — itemShape: `fixture: z.enum(['door', 'container']).optional()`, `lockable`/`locked: z.boolean().optional()`, `unlockedBy: z.array(z.string().min(1)).optional()`; drop `unlockKeyShape`.
- `tools/content/adapt.ts` — map the new fields; drop the `unlockKeys` mapping.
- `tools/content/gates/common.ts` — replace the `unlockKeys` row checks with `unlockedBy` checks: non-empty IDs naming declared items, never the declaring item itself.
- `tools/content/graph/nodes.ts`, `entities.ts`, `types.ts` — follow the rename from `unlockKeys` to `unlockedBy`.
- `tools/content/gates/flagGraph.ts` and `tools/content/graph/tables.ts` — both hard-code `ENGINE_PRODUCED_PREFIXES = ['door-unlocked:', 'container-unlocked:']`; the constant becomes the renamed `unlocked:` prefix so the flag-graph gate and the interaction graph keep attributing engine-produced lock flags.
- `src/core/commands/verbs/shared.ts` — delete `flagPrefix`; add `fixtureOf()` reading the definition. `isUnlocked` reads `flags['unlocked:<id>'] === true` and the card's `lockable`. `isOpenable` is true when `fixture` is declared or the item holds contents.
- `src/core/commands/verbs/fixtureHandlers.ts` — write and read `open:<id>` / `unlocked:<id>`; the contents-reveal line fires only for `fixture === 'container'`; `unlockHandler` checks `unlockedBy` when declared.
- `src/core/commands/ItemVisibility.ts` — read `open:<id>` for held-item visibility.
- `src/application/SaveManager.ts` — validate `open:` and `unlocked:` flag references symmetrically against declared items, replacing the `door-open:`-only check.
- `src/core/GameState.ts` — the initial-state builder already receives the bundle; seed `unlocked:<id> = true` for fixtures authored `locked: false`.
- `src/core/rules/Condition.ts`, `ConditionEvaluator.ts`, `ConditionValidation.ts` — add the `item-open` and `item-unlocked` kinds.
- `src/application/commandResolution.ts` — unlock parsing and the bare-`unlock` nudge are unchanged.

## 4. Content design

Seven items are openable under current code (non-portable items holding contents, plus non-portable items whose name or an alias contains "door"). The migration assigns `fixture` to the five that are genuine fixtures and deliberately assigns none to the two that are only door-_named_:

| Item                               | Area                       | New fields                                                         | Note                              |
| ---------------------------------- | -------------------------- | ------------------------------------------------------------------ | --------------------------------- |
| `item-assistance-practice-cabinet` | assistance-ward            | `fixture: container`, `unlockedBy: [item-assistance-practice-key]` | the only authored lock            |
| `item-ornament-box`                | 1-6-logical-operators      | `fixture: container`                                               | holds `item-wooden-goose`         |
| `item-prompt-press`                | 1-6-logical-operators      | `fixture: container`                                               | holds contents                    |
| `item-back-door`                   | 1-6-logical-operators      | `fixture: door`                                                    | name "door"                       |
| `item-1-4-sealed-archways`         | 1-4-concourse              | `fixture: door`                                                    | alias "sealed doors"              |
| `item-sign`                        | 1-6-logical-operators      | none                                                               | a sign, not a fixture; see below  |
| `item-woven-door-label`            | 1-4-programming-constructs | none                                                               | a label, not a fixture; see below |

The five fixtures keep today's behaviour: lockable and locked by default, so only the cabinet's `unlockedBy` changes semantics. For `item-sign` (alias "door sign") and `item-woven-door-label` (alias "door label") the name heuristic currently makes `open` answer "It is locked."; with explicit `fixture` they are not openable, so `open` answers with their ordinary description instead. That is a deliberate behaviour correction, pinned by a test in section 6.

The writer updates the `authoring:` notes in `docs/content/assistance-ward/rooms.yaml` and `docs/content/1-6-logical-operators/rooms.yaml` that spell out the old flag strings, then runs the W6 path (`npm run content:validate`, `content:generate`, `content:graph`, `content:verify`). A validator gate enumerates non-portable items so no door-named item is missed by hand.

## 5. Documentation

- `docs/developer/application-and-ui.md` §3.2 and §5.1/§5.2 — new item fields, unified flags, handler order.
- `docs/developer/storage-schema.md` §3.3 — the flag convention.
- `docs/developer/areas.md` §7 — the item card format.
- `docs/developer/content-toolchain.md` §2 — schema fields.
- `docs/developer/shared-rules.md` §3 — the new condition kinds.

## 6. Tests

Red-first, per `docs/developer/testing.md`. Every test that references the four old prefix literals (`door-open:`, `container-open:`, `door-unlocked:`, `container-unlocked:`) moves to the `open:<id>` / `unlocked:<id>` names — grep `tests/` for those literals; the hits include `tests/parser/VerbHandlers.test.ts`, `tests/parser/OpenNonOpenableTarget.test.ts`, `tests/turn/PlacedBlockClosure.test.ts`, `tests/turn/UnlockTextSeam.test.ts`, `tests/turn/RepeatUnlockGuard.test.ts`, `tests/turn/DuckOpenReveal.test.ts`, `tests/persistence/SaveManager.test.ts` and `tests/content/FlagGraphGate.test.ts`. Separately, `tests/fixtures/parser.ts` contains no prefix literals but its `DOOR_ID` and `CHEST_ID` fixtures rely on the removed name heuristic, so they gain `fixture: 'door'` and `fixture: 'container'`. New coverage:

1. `unlockedBy` refusal names the declared keys in world and sets nothing; an empty `unlockedBy: []` accepts no key.
2. A door-named item without `fixture` is not openable: `open` on `item-sign` and `item-woven-door-label` answers with the ordinary description, not "It is locked." — pins the removal of the name heuristic and the section 4 correction.
3. `lockable: false` opens without an unlock; `locked: false` seeds `unlocked:<id>` at new game.
4. `unlock` sets `unlocked:<id>` and does not set `open:<id>`.
5. `item-open` and `item-unlocked` conditions evaluate and validate like the other kinds.
6. Save validation accepts both `open:` and `unlocked:` references and rejects unknown item IDs in either.
7. The flag-graph gate attributes `unlocked:<id>` flags to the engine unlock verb (flagGraph.ts and graph/tables.ts constants updated).

## 7. Sequence and ownership

1. Branch-matrix rows citing the canonical sections above. (`test-planner`)
2. Red tests for section 6. (`test-writer`)
3. Code changes in section 3, plus `graphify update .`. (`code-implementer`)
4. Card migration and W6 regeneration. (`writer`, then `content-editor`)
5. Canonical doc updates in section 5. (`docs`)
6. Independent review with zero open in-slice findings, then full verification: `npm test`, `npm run typecheck`, `npm run lint`, Prettier on changed files. (`code-reviewer`, then `code-lead`)
7. `code-lead` commits the green slice; no push.

## 8. Out of scope

- Save-game migration: the game is not live, so old `door-`/`container-` flags in stored saves need no shim.
- Locking scenery: the scenery catalogue stays static.
- Changing existing exit preconditions; puzzle flags keep gating passages.
- Per-key effects or per-key text on unlock rows.
- A `lock` verb that re-locks a fixture.

## 9. Verification

- `npm test`, `npm run typecheck`, `npm run lint`, `npx prettier --check` on changed files.
- `npm run content:verify` after regeneration; `graphify update .` after code changes.
