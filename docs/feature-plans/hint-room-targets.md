# Restrictive room targets for hint ladders

- **Status:** Implemented (revision 2; issue #4 slice)
- **Issue:** [h-arnold/CompSciQuest#4](https://github.com/h-arnold/CompSciQuest/issues/4)
- **Scope:** Hint resolution in code, hint contract doc, `1-2-1` and `1-4` hint cards, generated content
- **Base:** `origin/main` at `c1d4e65`

## 1. Context

Issue #4 tracks the KF-1 symptom from the Assistance Ward W7 playtest: the visible hint panel follows the player between rooms and can be mistaken for guidance for the current room. The issue was reopened after the blind playtest of 2026-12-07 (finding 8, "Hints sometimes describe another room's puzzle").

The current code at the base commit has three distinct parts to that symptom set:

| Symptom                                                                                                                                    | State at the base commit                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Last hint panel persists across room changes and ward completion                                                                           | Fixed by the view clearing in `src/application/Game.ts` (room change, new quiz attempt, state restore) plus completed-ladder hiding in `viewBuilders.ts` (`isLadderComplete`). Covered by RT-04/RT-05/RT-06 in `tests/application/HintViewClear.test.ts`.                                              |
| Automatic puzzle hints firing in an unrelated room (for example the sampler hint in the Pattern Mill, the framer hint in the Signal Vault) | Fixed for automatic puzzle hints: `autoCandidates` in `src/core/hints/HintSystem.ts` requires reachability from the current room. Covered by `tests/hints/HintAutoRoomScope.test.ts`.                                                                                                                  |
| Explicit `hint` in The Threading Order returning the Colour Court ladder                                                                   | **Open at the base commit.** Reproduced against authored content: in `room-threading-order`, `hint` returns `hint-colour-court` when `puzzle-lift-the-shed` is active and `puzzle-dress-the-warp` is inactive, and also when both are active with the larger stuck counter on the Colour Court puzzle. |

Root cause of the open symptom: `isReachableFromRoom` in `src/core/hints/HintSystem.ts` treats a ladder as reachable from a room when its `targets` include the room ID **or any spec topic mapped to that room** (`docs/developer/hints.md` §3 step 3). The `programming-constructs` topic is mapped to seven Pattern Mill rooms in `docs/content/spec-topics.yaml`, and every Pattern Mill puzzle ladder targets that shared topic (the two quiz ladders target `algorithms-and-pseudocode` instead). Any active puzzle ladder in the mill therefore competes in every mill room, ranked by stuck counter. Relay Tower topics each map to one room, so the same code path does not leak there today, but the contract is fragile wherever a topic spans rooms.

## 2. Decisions

### 2.1 Room targets are restrictive

A ladder whose `targets` name one or more room IDs is reachable **only** from those rooms. Topic-based reachability applies only to a ladder that names no room. A target string counts as a room target when it resolves to a room in `bundle.rooms`.

Consequences:

- Adding a room ID to a ladder's targets restricts that ladder to that room, even though the topic target remains (the topic target is required by `hints.md` H2a and is also how quiz and puzzle resolution find the ladder).
- Ladders with no room target keep today's topic behaviour unchanged. The Assistance Ward and Boole ladders that already name rooms gain exact restriction; ladders in other areas keep topic reachability until their cards name rooms.
- A topic-mapped room that owns no ladder becomes a no-hint room. Concretely, `room-warp-walk` is mapped by both Pattern Mill topics but owns no ladder after this slice: a bare `hint` there returns "No hints available here.", and an automatic crossing there is missed under the §4 rule. This is the intended consequence of the restrictive rule and is pinned in section 6.

### 2.2 Scope of the content change

Room targets are added first to the ladders in the two areas named in the issue evidence: `1-2-1-data-representation` (nine ladders) and `1-4-programming-constructs` (seven ladders). Other areas are out of scope for this slice. If the follow-up playtest elicits further misplaced hints, those areas get follow-up slices on the same predicate.

Quiz ladders are included. `hint-pattern-bureau` and `hint-finished-rail` gain room targets alongside the puzzle ladders, so a bare `hint` in the Finished Rail no longer falls back to the Pattern Bureau ladder through the shared `algorithms-and-pseudocode` topic.

### 2.3 Not-started local puzzle: the room ladder still answers (Option A)

The direct room fallback in `sequenceForRoom` (`sequenceForTarget(bundle, roomId)`) returns the first declared ladder naming the room that is not bound to a solved puzzle, whether its puzzle is unsolved or active, subject to its level unlocks. The topic-fallback candidates apply the same solved-puzzle skip; active-puzzle ladder selection is unchanged, and `docs/developer/hints.md` §3 owns the rule. The accepted consequences, recorded here so the reviewer and the playtest can check them:

- **Threading Order, puzzle never started:** level 1 unlocks at `turns-since:puzzle-dress-the-warp` ≥ 3, and that counter only advances while the puzzle is active (`PuzzleSystem.ts`). A bare `hint` therefore returns the locked reply ("Not yet. The loom has not given you enough to offer a hint…") instead of another room's guidance. Retuning that unlock is a content decision for a follow-up, not part of this slice.
- **Solved puzzle, unshown levels left:** a bare `hint` in the room skips a ladder bound to a solved puzzle, so the transcript never names a completed step. The panel already hides completed ladders (`isLadderComplete` in `viewBuilders.ts`).
- **Rooms with several ladders** (Mark Racks and the Signal Vault each gain three): the active-puzzle candidate loop still takes precedence when a puzzle is active, so a sibling ladder only shadows another when no puzzle in the room is active. The direct fallback, used only when no candidate is chosen, returns the first declared ladder naming the room that is not bound to a solved puzzle, and declaration order matches progression order in those rooms (for example `hint-verify-glyphs` before its Mark Racks siblings, `hint-sample-wave` before its Signal Vault siblings), so the fallback names the earliest stalled step still unsolved. This first-declared behaviour is accepted explicitly under Option A.

### 2.4 Alternatives rejected

- **Content only** (add room targets, no code change): insufficient. `targets` is a union list, so the shared topic target would still make another room's ladder reachable.
- **Option B for decision 2.3** (puzzle ladders answer only while their puzzle is active): rejected on simplicity. The Assistance Ward orientation ladder targets both a quiz and `puzzle-calibrate-assistance` and is authored to answer in the Records Office in states where neither is active. An active-only rule would need to exclude not-started puzzles as well as solved ones in the direct and topic fallbacks, plus a rule for multi-target ladders whose quiz and puzzle lifecycles differ, against the simplest-solution aim. (The fallbacks returning the orientation ladder while its puzzle is unsolved is the behaviour Option A deliberately keeps.)
- **Deriving each puzzle's room from item placements:** couples hint resolution to item data and is far more machinery for the same outcome.

## 3. Code design

One predicate change in `src/core/hints/HintSystem.ts`. Both current consumers already share `isReachableFromRoom`, so the rule lands in one place:

```ts
function isReachableFromRoom(
  bundle: ContentBundle,
  sequence: HintSequence,
  roomId: string,
): boolean {
  const roomTargets = sequence.targets.filter(
    (targetId) => bundle.rooms.getById(targetId) !== undefined,
  );
  if (roomTargets.length > 0) return roomTargets.includes(roomId);
  return bundle.specTopics
    .getByRoomId(roomId)
    .some((topic) => sequence.targets.includes(topic.id));
}
```

Call-site and fallback changes in the same file:

1. `sequenceForRoom`: pass `bundle` to the predicate for the candidate filter. Remove the local `topicIds` derivation used only for that filter; keep a derivation only if the fallback still needs it (see point 3).
2. `autoCandidates` puzzle loop: pass `bundle` to the predicate in place of the locally derived `topicIds` (`HintSystem.ts` currently derives them at the top of the loop). The exact-threshold, missed-not-deferred semantics in `hints.md` §4 are unchanged.
3. `sequenceForRoom` topic fallback: keep the current topic-outer iteration and add the predicate as a filter — for each of the room's topics in order, take the first ladder targeting that topic that also passes `isReachableFromRoom`; if none passes, move to the next topic. This preserves today's ordering while stopping a ladder room-targeted elsewhere from leaking through the fallback when no candidate is chosen. (Declaration-order-first across topics would change ordering and needs its own fixture; it is not proposed.)
4. Unchanged: quiz resolution order (explicit target, active quiz, then room), candidate ranking (`shouldReplace`), and cooldown and unlock handling. Both bare `hint` fallbacks skip a ladder bound to a solved puzzle, while a ladder bound to a not-started puzzle stays eligible (`hints.md` §3). Two quiz paths stay room-unrestricted by design, and the plan states this rather than leaving it implicit:
   - The active-quiz explicit branch (`hints.md` §3 step 2) bypasses room restriction. Four `1-4` puzzle ladders are also quiz ladders through `hintSequenceId`, so an in-quiz `hint` may return the room's own puzzle ladder; that path is the contract, not a leak.
   - The automatic quiz branch stays unfiltered. The reason is the fail edge, not the common case: a final wrong answer ends the quiz and its `onFail` moves the player (every `1-4` quiz returns the player to `room-pattern-bureau`) before phase 4 delivers the automatic hint from the event batch. A room filter there would suppress the intended offer after a failed Finished Rail attempt.

No new types, no new files. `ContentBundle.rooms` is a `Catalogue<RoomDefinition>` with `getById`, so room-target detection needs no new catalogue API.

## 4. Content design

Add the owning room ID to `targets` in the two hint cards. The writer verifies each room against the puzzle or quiz card and the spec-topic `roomIds` before writing; the expected mapping is:

`docs/content/1-2-1-data-representation/hints.yaml`:

| Ladder               | Room                 |
| -------------------- | -------------------- |
| `hint-bin-values`    | `room-relay-hall`    |
| `hint-tally-carries` | `room-counting-deck` |
| `hint-verify-glyphs` | `room-mark-racks`    |
| `hint-file-marks`    | `room-mark-racks`    |
| `hint-frame-mosaic`  | `room-mark-racks`    |
| `hint-sample-wave`   | `room-signal-vault`  |
| `hint-sign-signals`  | `room-signal-vault`  |
| `hint-climb-ladder`  | `room-signal-vault`  |
| `hint-bale-archive`  | `room-archive-loft`  |

`docs/content/1-4-programming-constructs/hints.yaml`:

| Ladder                       | Room                    |
| ---------------------------- | ----------------------- |
| `hint-pattern-bureau` (quiz) | `room-pattern-bureau`   |
| `hint-threading-order`       | `room-threading-order`  |
| `hint-colour-court`          | `room-colour-court`     |
| `hint-weft-tally`            | `room-weft-counter`     |
| `hint-selvedge`              | `room-endless-selvedge` |
| `hint-finished-rail` (quiz)  | `room-finished-rail`    |
| `hint-bobbin-window`         | `room-bobbin-window`    |

No level text, unlock, threshold, cooldown or penalty changes in this slice. One authoring obligation comes with the room targets: all nine `1-2-1` ladders carry a fairness note stating that no room ID target was added because it would shadow sibling ladders in a shared room. The writer amends each of those nine blocks to record the new rationale from decision 2.3 (candidate-loop precedence while a puzzle is active, declaration order matching progression order for the direct fallback), and checks the `1-4` authoring notes for any statement the room targets contradict. Regeneration follows the normal W6 path (`content:validate`, `content:generate`, `content:graph`, `content:verify`), which also rebuilds the interaction graph and the generated `src/content/authored/hints.ts`.

## 5. Documentation

`docs/developer/hints.md` gains the restrictive rule in §3 step 3 and §4, and §2 clarifies that room targets restrict reachability:

- A ladder naming room target(s) is reachable only from those rooms.
- Topic reachability applies only to a ladder that names no room.
- The automatic puzzle trigger keeps its exact-threshold, missed-not-deferred semantics under the same reachability test.

`docs/developer/application-and-ui.md` §7.2 needs no change: the view clearing it describes is already correct and is not modified here.

## 6. Tests

Red-first unit coverage, following the existing hint suites. One fixture rule applies to every restrictive case below: the predicate treats a target as a room target only when `bundle.rooms.getById(targetId)` resolves, and the shared fixture builders leave `rooms` holding only stub rooms (`makeBundle` spreads the local bundle and overrides other catalogues, not `rooms`). Every new fixture therefore registers each room it targets by overriding `rooms` with `catalogueOf([...])` in the fixture bundle, following the existing `hints`/`puzzles` override pattern in `HintRoomRanking`. The test-writer also registers `room-hint-hall` in the ranking fixtures so they exercise the new branch instead of passing through the topic branch.

1. **Fixture, restrictive predicate:** two ladders sharing a topic, each room-targeted to a different room, both puzzles active, the other room's stuck counter larger. `hint` in room A returns room A's ladder. Control: room B's puzzle alone active in room A returns room A's ladder via the direct fallback.
2. **Fixture, backwards compatibility:** a topic-only ladder (no room target) still answers in a room mapping its topic when the room-targeted ladder is not active. This pins the unchanged behaviour for areas outside the content scope.
3. **Fixture, automatic crossing:** two ladders sharing one topic, room-targeted to different rooms, level 1 unlocked in both. The room B ladder's counter crossing its threshold while the player is in room A emits nothing; the same crossing in room B fires. This pins the automatic-path change, which no authored `1-2-1` case distinguishes (each `1-2-1` topic maps to one room, so topic mismatch and room restriction coincide there). Exact-threshold, missed-not-deferred semantics stay as in `hints.md` §4.
4. **Authored integration:** in `room-threading-order` with `puzzle-lift-the-shed` active and `puzzle-dress-the-warp` inactive, `hint` returns `hint-threading-order` (level 1 if unlocked by the fixture counters, otherwise the locked reply) and never `hint-colour-court`. This case is written red-first in step 2 of section 7 but only goes green after the section 4 content regeneration in step 5.
5. **Authored guards:** existing `HintAutoRoomScope` cases keep passing with the room targets added (the tally ladder crossing in `room-signal-vault` still emits nothing); a bare `hint` in `room-warp-walk` returns "No hints available here." (decision 2.1); and a final wrong answer in the Finished Rail quiz still delivers its automatic hint after the `onFail` move to `room-pattern-bureau` (section 3 point 4).

## 7. Sequence and ownership

1. Pull `origin/main` fast-forward. (`code-lead`)
2. Red tests for section 6. (`test-writer`)
3. Predicate and fallback change in `HintSystem.ts`, plus `graphify update .`. (`code-implementer`)
4. Restrictive rule in `hints.md` §2, §3 and §4. (`docs`)
5. Room targets in the two hint cards, including the amended `1-2-1` fairness notes from section 4, then W6 regeneration and verification. (`writer` for the cards; `content-editor` for the mechanical W6 integration)
6. Independent review with zero open in-slice findings; full verification (`npm test`, typecheck, lint, scoped Prettier). (`code-reviewer`, then `code-lead`)
7. W7 playtest with purpose "content playability and effectiveness review": the Threading Order route, a bare `hint` in the Warp Walk (expected: "No hints available here."), the original Records Office routes, and one Boole room (`room-servants-hall` or `room-back-stairs`) to confirm the already room-targeted Boole ladders still answer in their own rooms. For Pattern Mill automatic crossings, the expected outcome is no offer: all seven `1-4` ladders set `autoOfferAfter: 1` while their puzzle level 1 unlocks at 3, so a puzzle automatic offer is locked at its crossing turn and never fires; only the quiz ladders can offer automatically. The playtester records that expected no-offer outcome rather than reporting pre-existing behaviour as a regression. Close #4 only on playtest confirmation.

## 8. Out of scope

- Room targets for areas other than `1-2-1` and `1-4` (including Boole ladders that name no room today).
- Any change to quiz-triggered automatic hints, hint panel or view-data behaviour, penalties, cooldowns, or persisted hint state.
- Retuning level 1 unlock thresholds (for example the Threading Order `turns-since` gate in decision 2.3); that is a content follow-up if playtesting elicits it.

## 9. Verification

- Focused suites: `HintAutoRoomScope`, `HintRoomRanking`, `HintViewClear`, `PatternMillHintSelection`, `BooleHintLadders` (the only authored suite mixing room-targeted and topic-only ladders in one room, so the suite most exposed to the restrictive predicate), `W7RoomHints`, and the new tests from section 6.
- `npm run content:verify` after regeneration.
- `npm test`, `npm run typecheck`, `npm run lint`, and Prettier on changed files.
- W7 playtest evidence recorded against issue #4 before closing it.
