# Walkthrough trace — V4

**Status:** W4/V4 reviewed — Assistance Ward extension PASS WITH MINORS
(2026-11-27), then the Assistance Ward depth revision PASS WITH MINORS
(2026-11-28) with every in-scope minor closed. The W7 round 6b findings were
closed and the focused round 10 re-test passed with no in-focus finding, so the
area is verified against the accepted path. Areas:
`area-entry-interface`, `area-network-hub`, `area-assistance-ward`,
`area-1-2-1-data-representation` (The Switchyard) and
`area-1-4-programming-constructs` (The Pattern Mill, §8), all in the single world
`world-wjec-gcse-computer-science-2025-spec`.

This trace is the editor's ordered, complete path from the world's start area and
`startRoomId` to `game-won`. It proves that each gate condition can be satisfied
in-world, that every declared room, exit, item, NPC topic, quiz, puzzle, hazard trigger
and hint target is reachable or triggerable, and that no dependency creates a
soft-lock. It is built from the accepted cards only: the opening cards
`entry-interface/rooms.yaml`, `network-hub/rooms.yaml` and the revised Switchyard
`rooms.yaml` and `npcs.yaml`, plus the six approved Switchyard card kinds, the six
Assistance Ward card kinds and five owning-card amendments, and the approved
bible and topic files. `content-critic` verifies it read-only on the final pass
(`content-critic.md` check 7, `content-editor.md` Gate 2).

**Boot chain.** The single world declares `startAreaId: area-entry-interface`; that
area declares `startRoomId: room-arrival`. `GameState.createInitial()` resolves
`worlds.all[0]` → `startAreaId` → `startRoomId` by ID, never by array position
(`application-and-ui.md` §3.2, `src/core/GameState.ts` L104–115). Lives start at 3
and reset on area change (application-and-ui.md §3.2).

> **Format migration.** Those six cards were migrated verbatim to the
> corresponding `.yaml` files under `docs/content/1-2-1-data-representation/`, and
> the Markdown originals were retired. The `.md` names above and
> elsewhere in this trace are historical provenance; they resolve to the YAML
> cards. Migration changed format only, so this trace remains the V4 oracle;
> later amendments are made to the YAML cards.

## 1. Win set and completion sources

Per application-and-ui.md §11, `game-won` fires when every mapped spec topic with `covered`
status and evidence is completed. This zone contributes the eight topics below; each
has at least one `complete-topic` source on the path in §2 (puzzle `onSolve` or quiz
`onPass`). `switch-to-bit` is `maxScore 0` but still needs its completion source.

| Spec topic ID                            | Completion source(s) on the path                                                                                                                   |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `switch-to-bit`                          | `quiz-switchyard` onPass → `complete-topic switch-to-bit` (step 3)                                                                                 |
| `data-types`                             | `quiz-data-types` onPass and `puzzle-sort-the-data-types` onSolve (steps 3, 5)                                                                     |
| `number-conversion`                      | `quiz-number-systems` onPass plus five puzzles (steps 3, 7)                                                                                        |
| `character-representation`               | `quiz-character-representation` onPass, `puzzle-match-characters`, `puzzle-make-room-for-the-welsh-letter` (step 9)                                |
| `graphics-representation`                | `quiz-graphics-representation` onPass, `puzzle-build-mosaic`, `puzzle-weigh-the-pixels`, `puzzle-scale-the-badge` (step 11)                        |
| `sound-representation`                   | `quiz-sound-representation` onPass (step 15, gated on `bit-rate-counted`), `puzzle-tune-sampling` (step 13), `puzzle-count-the-bit-rate` (step 15) |
| `data-storage-units`                     | `quiz-storage-units` onPass, `puzzle-stack-the-bytes`, `puzzle-label-the-capacity` (step 15)                                                       |
| `data-compression`                       | `quiz-data-compression` onPass, `puzzle-pack-the-archive`, `puzzle-choose-the-compression` (step 17)                                               |
| `algorithms-and-pseudocode` (Zone A, W5) | `quiz-pattern-bureau` onPass and `quiz-finished-rail` onPass (§8 steps 21, 30)                                                                     |
| `programming-constructs` (Zone A, W5)    | the four construct quizzes' onPass and all six puzzles' onSolve (§8 steps 23–28)                                                                   |

With the Zone A rows the authored win set is **ten `covered` topics**; the end state
itself moves to §8 step 30 (the rail quiz's pass), because `areQuizzesPassed`
(`Session.ts`) also requires every quiz with questions to have been passed — Zone A's
six quizzes join that set. Zone-1's step 18 was the end state when only the
Switchyard's topics were `covered`; the annotation there records the move.

`tutorial-mechanics` is non-assessed onboarding, not a win-set topic. It remains
`in progress` with `maxScore 0`, outside the ten-topic win set, and supplies no
WJEC evidence. Its quiz and puzzle are mandatory practice before the teaching
ports open, but they do not change the score or the §8 step 30 end state.

## 2. Ordered path from the world start to `game-won`

World boot start is `room-arrival`, resolved through `area-entry-interface`'s
`startRoomId`; the Switchyard area's own `startRoomId` remains `room-binary-hall` for
hazard and quiz-failure returns. Starting lives are 3. Within the Switchyard, rooms
are entered from the Binary Hall unless stated; every spoke exits back to the Binary
Hall (N2). Hazards are noted where they can fire.

**Opening beats and mandatory ward checkpoint:**

- **A — `room-arrival`.** The classroom mark is read, the room folds into switches
  and you land in the cable bay. The AI is present and states the verdict. **Ask it
  about the verdict** (`topic-ai-verdict`; words such as "verdict" or "mastery"): it
  gives its own observation that you have not been paying attention in computer
  science, says your teacher asked it to help you get the perfect score, states
  that mastery of the whole of Unit 1 is the route out, sets
  `npc-knows ai-ethics-and-implications` and enters `node-ai-verdict`. The verdict
  is keyword-addressed, so it cannot swallow the two scoped questions below (T5);
  its prompt points to the catch-all, whose rotations restate the attention
  premise and mastery demand, the route east to the Network Hub and south to the
  Assistance Ward, and where mistakes go.
- **B — Conversation with `npc-the-ai` in `room-arrival`.** `topic-ai-why-here`
  (keywords such as "why here", "attendance") says plainly that the pupil was
  pulled into the machine's world and stays until they have shown they understand
  every Unit 1 topic, restates the attention premise and the teacher's direction,
  and sends the player east to the Network Hub, then south to the Assistance
  Ward. `topic-ai-failure` ("fail", "failure", "dev null") now gives the in-world
  threat and a short account: `/dev/null` is a special file which discards writes,
  returns nothing on reads and silences unwanted output; the AI would rather you
  did not end up there. It states no mechanic list. Both carry
  `isActive: { kind: in-room, roomId: room-arrival }`, so they are answerable only
  in the arrival room; the verdict is already on record, so neither is shadowed by
  it. `topic-ai-unit-two-taunt` stays global and keyword-addressed, and
  `topic-ai-default` keeps the AI in voice in every room (T1).
- **B2 — The recycling-bin question and the fatal answer.**
  `topic-ai-recycling-bin` ("recycling bin", "recycling", "waste bin"), also scoped
  to `room-arrival`, explains that there is no bin because, in the AI's opinion,
  self-respecting computer scientists use Linux; it states the `/dev/null` threat
  before asking whether you are a respectable computer scientist. It enters sticky
  `node-ai-respectable`: `ask ai yes` (`topic-ai-respectable-yes`) earns warm praise
  and exits the node, while `ask ai no` (`topic-ai-respectable-no`) applies
  `change-lives: -3` as its sole effect, taking lives from 3 to 0, setting
  `status: 'lost'` and emitting `game-over` (application-and-ui.md §11). Its reply
  is a flat, warmly polite cartoon absurdity — into `/dev/null`, part of the empty
  void, never seen or heard from again — so the immediate game-over lands the joke
  that catches the player out at the opening, where nothing has been lost; the
  answer is not flagged as fatal in the question. The existing `restart` action or
  button begins a fresh game; there is no automatic title overlay, flag, gate or
  score change. The in-node default
  (`topic-ai-respectable-default`) keeps the question open without effects, and
  `bye` or leaving the room ends it (T3). This beat is in-fiction and adds no
  teaching evidence.
- **C — East → `room-network-hub`.** The hub shows every route at once. South
  opens into the Assistance Ward; the east Switchyard socket and north Rule
  Machine socket stay dark until the ward's calibration mark is entered. Ask
  `npc-the-ai` about "escape", "route" or "door": `topic-ai-escape` is scoped to
  this room and directs the player south. The hub itself is navigation-only and
  owns no teaching topic or score.
- **C2.1 — South → `room-assistance-intake`.** Ungated hub south exit. Starting
  lives remain 3. Use `look`, `examine observation card`, `take` the tally token,
  `drop` it, check `inventory`, `score` and `help`. Use `ask AI about look` or
  `ask AI about examine` to reach `topic-ai-ward-intake`. The room's name is not a keyword, so
  `the intake` and `the intake bay` reach the ward default; the intake lesson is
  addressed by the command words it teaches. Every ward score is 0; no hazard or
  life-loss trigger exists.
- **C2.2 — Nia recovery.** `ask nia about observation card` selects
  `topic-nia-observation`. Nia identifies the fixed card's chipped corner and
  records it herself; the topic sets `nia-observation-recovered` and
  `actorstate-nia-observant`. The card cannot be lost.
- **C2.3 — East → `room-assistance-demonstration`.** Examine the fixed
  instruction card and practice crank. The room prints the working first move:
  `take practice key`, then `unlock practice key with practice cabinet`, then
  `open practice cabinet`. The unlock accepts the documented item-first form and
  the same command with `with`, and it does not consume the key. OPEN, CLOSE,
  PUT and TAKE give reversible practice. Ask AI about the cabinet, the key or
  the block to reach `topic-ai-ward-demonstration`. The block is left on the
  bench and the
  cabinet's chalk outline shows where it belongs, so the placement result stays
  visible in-game. `use practice bell` belongs
  here, where the bell is screwed to the bench, and reuses the item description
  with no flag or score change. The block is the handover prop: `show Mateo
practice block` or `give Mateo practice block` moves it out of your hand for
  good, and losing it strands nothing. Both conversation verbs transfer any
  carried item, including the key and the tally token, so the key must be kept
  until the cabinet is unlocked and no hand-over is a required step.
- **C2.3a — Optional CLIVE collection.** Inside the closed practice cabinet is
  `item-duck-clive`, a tiny yellow resin duckling. It is not visible or nameable
  before the cabinet opens. Examining the cabinet gives the only in-world
  location cue: a sliver of yellow resin at the hinge, with no name or
  explanation attached. `take practice key`, then `unlock practice key with
practice cabinet`, then `open practice cabinet`, produces the engine reveal
  `You open it. Inside:
CLIVE.` with `CLIVE` in bold as a handleable thing (N10); `take clive` moves
  the duck into the inventory and records
  `collected:item-duck-clive` on first acquisition. The side panel reads
  `Ducks collected: 1 / 1`. Dropping, giving or putting the duck away never
  lowers the tally, and the game survives save and load with it intact; a
  deliberate Restart begins a new game with a fresh tally by contract; autosave
  uses the same single slot after each turn, so a command after Save replaces it
  and Load restores the latest world state. No ward
  route, score, quiz, hint, life or win condition depends on this beat; skipping
  it cannot strand the player.
- **C2.4 — Mateo and Kofi recoveries.** `ask mateo about instruction card` sets
  `mateo-reading-recovered`; `ask kofi about practice crank` sets
  `kofi-operation-recovered`. The recoveries are order-independent.
- **C2.5 — North → `room-assistance-records`.** Examine the fixed audit card,
  recovery board and calibration dial. The board carries four printed classmate
  labels (OBSERVE is Nia, READ is Mateo, REASON is Priya, OPERATE is Kofi) and a
  fifth slot marked ORIENTATION PASS; the dial repeats those five labels and a
  socket rule that stays true as sockets light.
- **C2.6 — Priya recovery.** `ask priya about audit card` enters sticky
  `node-priya-choice`. Use `ask priya checked` or `ask priya assumed`;
  `topic-priya-choice-made` sets `priya-choice-taken`. Follow the prompt and
  `tell` Priya in your own words what you checked and what it showed;
  `topic-priya-choice-reason` sets `priya-reasoning-recovered`, applies
  `actorstate-priya-reasoning` and exits the node. `talk-to priya` or repeating
  the retired choice with `ask` reaches the non-producing default and grants no
  recovery.
- **C2.7 — Conversation and help practice.** Six keyword-addressed Records
  topics answer the obvious question: `topic-ai-ward-records` for records,
  `topic-ai-ward-conversation` for conversation verbs, `topic-ai-ward-answers`
  for answer forms, `topic-ai-ward-hints` for hints, `topic-ai-ward-failure` for
  failure and lives, and `topic-ai-ward-save` for manual save controls (including
  `saving`). `hint` may be
  used explicitly; one three-level ladder resolves per ward room, names the
  stalled step without giving the answer, has a two-turn cooldown, no score
  penalty and no automatic offer.
- **C2.8 — Orientation quiz.** Ask AI about the orientation, as in
  `ask ai about orientation`, because a bare keyword is not a command. This is
  the only wording the printed prompt advertises. The audit and practice test
  keywords still select the topic with their original `for` wording, but their
  `about` forms resolve to items and are not advertised.
  Before all four records are signed, the same wording reaches
  `topic-ai-ward-quiz-gate`, which names the four records and their sources,
  sends the player back to each classmate and starts no quiz. Its prompt is the
  same as the quiz topic's, so both states advertise reachable wording.
  `topic-ai-ward-quiz` is active only with all four recovery flags and starts
  `quiz-assistance-orientation`; an answer-format question routes to
  `topic-ai-ward-answers` instead, and another AI question cannot silently
  restart a live attempt. All three taught answer forms work: `answer N`, a
  bare `N`, and a displayed option copied verbatim. Pass 3 of 4. A fail costs 0
  lives, does not move the pupil and permits unlimited retries from the current
  room. Pass sets `quiz-passed:quiz-assistance-orientation`.
- **C2.9 — Final calibration.** With all five prerequisites recorded, including
  the quiz pass, `use calibration dial` sets `assistance-dial-calibrated`, and
  `assistance dial` is an item alias so both resolve; early
  use changes nothing and gives the approved blocked feedback, which now refers
  to lit and dark sockets so it stays accurate after four records are entered.
  The conditional
  `use` seam has landed and the dial's strings come from the card's `useText`
  field.
- **C2.10 — Puzzle solve.** The one composite `all` requirement becomes true.
  `puzzle-calibrate-assistance` sets `tutorial-complete` and reports that the
  teaching-zone ports brighten. The engine derives the `tutorial-mechanics`
  completion from the puzzle's topic, and a code guard emits a completion notice
  only on the first transition, so the quiz pass at C2.8 is the single notice.
  The AI then
  answers `ask ai about ward complete` through `topic-ai-ward-complete`.
- **C2.11 — West → `room-network-hub`.** The hub's east and north exits now
  satisfy their `tutorial-complete` preconditions. Before that, each blocked
  attempt gives its authored in-world `blockedText` rather than a technical
  token, and the room prose stays true after the gates open.
- **C2.12 — Optional `in` → `room-entry-interface`.** Its `out` exit remains
  ungated; its east exit now also requires `tutorial-complete` and carries the
  same in-world blocked feedback. Its prose stays true once the arrow is live.
  Return `out` to the hub, then take east to `room-switch-floor` at beat E.

- **E — East → `room-switch-floor` (first entry).** The heat-haze telegraph is read,
  then `hazard-switch-overheat` fires on entry (`switch-cooled` is unset, `once: true`),
  costing one life and ejecting you to `room-binary-hall`. The verified Switchyard
  path resumes from that room.

**Life budget (Switchyard, steps E–18):** the only unavoidable losses in this zone
are the two first-entry hazard firings (step E and step 6), leaving one life at
step 18. Beats A–C2 cost no life; step E costs the first of the two. `bit-rot` is
disarmed before the Storage Stacks are entered (`stacks-sealed`, step 3);
`glyph-corruption` is disarmed in the room (`tiles-verified`, step 9) before the
stamp is used; the cartridge is left unused; and all eight quizzes are passed.
**Whole-game end state:** §8 step 30, 2 of 3 lives — entering the concourse and then
the mill resets lives to 3, and the dye pad's scripted loss is the only Zone A loss
(§8.2).

1. **`room-binary-hall` (returned here by the step E ejection).** Read the five type
   bins, the sixth unlabelled decimal sample and the painted route diagram (all
   gates and their two clues). `item-comic-sans-cartridge` is present but
   expendable; leave it unused.
2. **Down → `room-switch-floor` (safe re-entry).** The heat-haze telegraph is still
   in the room text, but the hazard has fired once and cannot fire again. Take
   `item-switch-gauge`.
3. **USE the switch gauge on the belt.** Sets `switch-cooled` and `switches-set`
   together (item useNotes). This solves `puzzle-set-the-switches` →
   `complete-topic number-conversion` and opens the north arch. Talk to the foreman:
   `topic-foreman-switches` → `quiz-switchyard` (onPass → `complete-topic
switch-to-bit`; score 0, no life loss). That beat stays askable until the test
   passes, so a failed attempt is retried on the spot. **Pass `quiz-switchyard`**,
   which opens `topic-foreman-lift`; it sets `stacks-sealed` and → `quiz-data-types`
   (onPass → `complete-topic data-types`).
4. **Up → `room-binary-hall`.**
5. **PUT the unlabelled decimal sample on the `real` bin.** Sets `types-sorted`,
   solving `puzzle-sort-the-data-types` → `complete-topic data-types`.
6. **North → `room-hex-deck`** (gate `switches-set`, first visit). The room text gives
   the dripping-lamp telegraph; `hazard-carry-overflow` then fires on entry (it has
   `once: true`, `carry-cleared` unset), costing one life and ejecting you to `room-binary-hall`.
   **North again** on the safe re-entry and take `item-hex-nibble-card`.
7. **USE the nibble card on the carry lamp** → `carry-cleared` (disarms the hazard);
   **USE the nibble card on the nibble groups** → `hex-read`, solving
   `puzzle-read-nibbles` (opens the east arch). Talk to the clerk while you hold the
   card: `topic-clerk-bases` (the three bases), then `topic-clerk-carries` (the carry
   rule, before the token), then `topic-clerk-bases-known` (the card's back).
   **USE the carry token on the rightmost column** → `carries-added`
   (`puzzle-add-with-carries`). **USE the shift lever on the row** → `row-shifted`
   (`puzzle-shift-the-row`). In the same hex-deck leg, **SHOW the switch gauge to the
   foreman** → `overflow-checked` (`puzzle-check-the-overflow-register`, via
   `topic-foreman-show-gauge`), then talk to the clerk again: `topic-clerk-shifts` →
   `quiz-number-systems` → `complete-topic number-conversion`. The shift beat stays
   askable until that audit passes; a failed attempt lands you in the Binary Hall, so
   walk north again (`switches-set` still holds) and re-ask.
8. **South → the Binary Hall. East → `room-character-tiles`** (gate `hex-read`). Take
   `item-ascii-stamp`.
9. **EXAMINE the tiles in the character case** → `tiles-verified` (disarms
   `hazard-glyph-corruption`). **USE the ASCII stamp on the tiles in the character
   case** → `characters-matched`, solving `puzzle-match-characters` (opens the south
   arch). Talk to the typesetter: `topic-setter-ascii` (character versus string),
   then ask about the spare tile with `topic-setter-unicode` → `unicode-tile-cut`
   (`puzzle-make-room-for-the-welsh-letter`) and `quiz-character-representation` →
   `complete-topic character-representation`. The unicode beat stays askable until
   the test is passed, so a failed attempt can re-open it; `topic-setter-string`
   opens once the pass is recorded.
10. **West → the Binary Hall. South → `room-picture-mosaic`** (gate `characters-matched`). Take
    `item-pixel-lens`.
11. **USE the pixel lens on the mosaic** → `picture-built`, solving
    `puzzle-build-mosaic` (opens the up arch). **USE the pixel lens on the nibble
    card** → `pixels-weighed` (`puzzle-weigh-the-pixels`). **SHOW the pixel lens to
    the foreman** → `badge-scaled` (`puzzle-scale-the-badge`). Talk to the critic:
    `topic-critic-vectors` (vector versus raster), `topic-critic-depth` (bit depth
    and colour depth), then `topic-critic-storage` → `quiz-graphics-representation`
    → `complete-topic graphics-representation`; that beat stays askable until the
    test passes.
12. **North → the Binary Hall. Up → `room-sound-choir`** (gate `picture-built`). Take
    `item-sample-fork`.
13. **USE the sample fork on the bit-rate desk** → `sound-sampled`, solving
    `puzzle-tune-sampling` (opens the in arch). Ask the choirmaster
    `topic-conductor-samples` (samples and channels) and `topic-conductor-depth`
    (bit depth and sample rate) now; the quiz topic (`topic-conductor-storage`)
    gates on `bit-rate-counted`, so the audio test is taken in step 15, after the
    fork is shown. The fork is shown to the foreman in step 15, after its last USE,
    so a `show`-transferred fork cannot strand the ladder task.
14. **Down → the Binary Hall. In → `room-storage-stacks`** (gate `sound-sampled`).
    `hazard-bit-rot` is disarmed by `stacks-sealed` set at step 3; the keeper's
    `topic-keeper-units` is the alternative route. Read the flaking-label telegraph.
15. **USE the sample fork on the unit ladder** → `stacks-sorted`, solving
    `puzzle-stack-the-bytes` (opens the out arch). **SHOW the fork to the foreman**
    → `bit-rate-counted` (`puzzle-count-the-bit-rate`); now
    `topic-conductor-storage` is active, so talk to the choirmaster →
    `quiz-sound-representation` → `complete-topic sound-representation`; the beat
    stays askable until that test passes. Then **SHOW
    the nibble card to the foreman** → `capacity-labelled` (`puzzle-label-the-capacity`).
    Both SHOWs come after the items' last USE; the choirmaster is globally
    addressable. Finally, talk to the stack keeper: `topic-keeper-units` (the unit
    ladder and the 1,024 rule), then `topic-keeper-capacity` → `quiz-storage-units`
    → `complete-topic data-storage-units`; that beat stays askable until the test
    passes.
16. **Out → the Binary Hall. Out → `room-compression-press`** (gate `stacks-sorted`). Take
    `item-compression-die`.
17. Talk to the press operator first: `topic-operator-lossy` (lossless versus lossy,
    and the choice the lever offers); that beat is what `topic-operator-ratio`
    requires. **USE the compression die** → `archive-packed`, solving
    `puzzle-pack-the-archive`. **USE the compression die on the ASCII stamp** →
    `compression-chosen` (`puzzle-choose-the-compression`). Then
    `topic-operator-ratio` → `quiz-data-compression` → `complete-topic
data-compression`; the ratio beat stays askable until that test passes.
18. **All eight Switchyard `covered` topics are complete** — the zone-1 milestone.
    The whole-game win is §8 step 30, once Zone A's two topics and six quizzes are
    also complete; continue at step 19. No zone-1 gate remains.
    _(End-state annotation, 2026-11-25: once Zone A's two topics flip `covered`
    at W5 (§8), the win set is ten topics and the end state moves to §8 step 30 —
    the rail quiz's pass — because `areQuizzesPassed` then also requires Zone A's
    six quizzes. Zone-1's steps 1–18 remain exactly as verified.)_

## 3. Gate conditions and their in-world satisfaction

`room-arrival` east → `room-network-hub` is ungated. Hub south →
`room-assistance-intake` is also ungated and starts the mandatory ward loop.
Hub east → `room-switch-floor`, hub north → `room-1-4-concourse` and the older
interface's east → `room-switch-floor` all require `tutorial-complete`; the
hub `in` → `room-entry-interface`, interface `out` → hub and Switch Floor west →
hub remain ungated. The four arrival-scoped opening AI topics and the hub escape
topic set no flag and gate no exit. The global `topic-ai-default` excludes the ward, where
`topic-ai-ward-default` provides the complementary catch-all. None of this
changes the ten-topic win set or the score budget.

| Room exit / gate                           | Condition                                | Satisfied by       | Two discoverable clues (N6)                                  |
| ------------------------------------------ | ---------------------------------------- | ------------------ | ------------------------------------------------------------ |
| Hub south → Intake                         | none                                     | C2.1               | Hub room prose; `topic-ai-escape`                            |
| Hub east → Switch Floor                    | `tutorial-complete`                      | C2.10 puzzle solve | Hub room prose; `item-port-label`                            |
| Hub north → Concourse                      | `tutorial-complete`                      | C2.10 puzzle solve | Hub room prose; THE RULE MACHINE label                       |
| Older-interface east → Switch Floor        | `tutorial-complete`                      | C2.10 puzzle solve | Interface room prose; `item-assistance-interface-plaque`     |
| Orientation quiz start                     | four recovery flags                      | C2.2, C2.4, C2.6   | Recovery board; AI quiz topic                                |
| Dial success                               | four recoveries + quiz pass              | C2.2–C2.8          | Recovery board; dial labels; early-use blocker               |
| Final ward puzzle                          | all six flags including dial calibration | C2.9               | Recovery board; dial labels                                  |
| Binary Hall north → `room-hex-deck`        | `switches-set`                           | step 3 gauge-use   | route diagram "north switches-set"; north arch "switches"    |
| Binary Hall east → `room-character-tiles`  | `hex-read`                               | step 7 nibble-use  | route diagram "east hex-read"; east arch "nibbles"           |
| Binary Hall south → `room-picture-mosaic`  | `characters-matched`                     | step 9 stamp-use   | route diagram "south characters-matched"; south arch "tiles" |
| Binary Hall up → `room-sound-choir`        | `picture-built`                          | step 11 lens-use   | route diagram "up picture-built"; up arch "image"            |
| Binary Hall in → `room-storage-stacks`     | `sound-sampled`                          | step 13 fork-use   | route diagram "in sound-sampled"; in arch "sound"            |
| Binary Hall out → `room-compression-press` | `stacks-sorted`                          | step 15 ladder-use | route diagram "out stacks-sorted"; out arch "stacks"         |

The Binary Hall's `down` and `west` exits are ungated; the six gated exits form the PDG chain
with no cycle (topic file §5).

## 4. Reachability table (opening areas, Assistance Ward and Switchyard)

This table covers the two opening area cards, the Assistance Ward and the
Switchyard; Zone A's table is §8.4. Totals below are for this slice, not the whole
bundle.

| Kind               | Declarations                                                                                                                                                                                                                                                                                                                                       | Reached / triggered at                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rooms              | 14 in this slice (arrival, network hub, three ward rooms, entry interface, switch floor, binary hall, hex deck, character tiles, picture mosaic, sound choir, storage stacks, compression press)                                                                                                                                                   | `room-arrival` is the world boot start; `room-network-hub` via its east exit; all three ward rooms via C2.1–C2.5; `room-entry-interface` via hub `in`; `room-switch-floor` via hub east after C2.10; `room-binary-hall` via switch floor `up`; all other Switchyard rooms via the six gated exits in §3; every spoke exits back to the Binary Hall, whose `west` exit returns to the hub                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Exits              | all declared in the four in-scope area cards (`entry-interface`, `network-hub`, `assistance-ward`, `1-2-1-data-representation`)                                                                                                                                                                                                                    | opening exits and ward gates in §3; the ward's six exits (four intra-ward, two to the hub) plus the hub south entrance; each Switchyard spoke has its single return exit (N2)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Items              | 33 in this slice: 8 gameplay (switch gauge, nibble card, ASCII stamp, pixel lens, sample fork, compression die, comic sans cartridge, decimal sample) and 12 examinable-only props (before label, oil can, rule card, overflow tray, spare drawer, mosaic ruler, vector sheet, patch lead, brass plate, sample tray, port label, patch-bay legend) | every `initialRoom` is a room on the path: `room-binary-hall` (step 1), `room-switch-floor` (beats E/2), `room-hex-deck` (6), `room-character-tiles` (8), `room-picture-mosaic` (10), `room-sound-choir` (12), `room-storage-stacks` (14), `room-compression-press` (16) and `room-network-hub` (beat C, which also reaches the pilot's patch-bay legend). The eight gameplay items are portable; step 5 puts the decimal sample on the real bin, and each SHOW follows the item's last USE. Of the props, five are portable by plausibility (oil can, rule card, mosaic ruler, vector sheet, patch lead) and seven are fixed scenery (before label, overflow tray, spare drawer, brass plate, sample tray, port label, patch-bay legend). The props carry no flag, gate or completion source. `P-TAKE-01` is landed: `takeHandler()` refuses `portable: false` items and uses the item's `refusalText` or the approved in-voice fallback, so W7 can assert that fixed props stay put. Ward additions: 12 items in `assistance-ward/rooms.yaml` plus the fixed `item-assistance-interface-plaque` in the Switchyard card. The extra item is `item-duck-clive`, whose declared `initialRoom` is the practice-cabinet fixture: it is hidden until the cabinet opens, revealed by the engine line, and carried on first `take`. Ward fixtures are fixed; tally token, key, block and CLIVE are optional portable props, and no essential item can be lost through the taught sequence.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Collectibles       | 1 in this slice (`item-duck-clive`)                                                                                                                                                                                                                                                                                                                | declared inside `item-assistance-practice-cabinet` at C2.3a; the cabinet's examine text carries a name-free yellow-resin cue at the hinge; hidden until `container-open:item-assistance-practice-cabinet`, announced by the open line with `CLIVE` in bold, taken into the inventory and counted permanently. `Ducks collected: 1 / 1` is a plain-text panel line with no game effect.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| NPC topics         | 72 in this slice: 45 opening/Switchyard (AI 10, predecessor 4, foreman 7, clerk 6, typesetter 4, critic 4, choirmaster 4, keeper 3, operator 3) plus 27 ward                                                                                                                                                                                       | `topic-ai-verdict`, `topic-ai-why-here`, `topic-ai-failure` and `topic-ai-recycling-bin` are reachable in `room-arrival` (steps A, B and B2) and `topic-ai-escape` in `room-network-hub` (step C) via their `special` keywords and matching `in-room` scopes; `topic-ai-verdict` enters `node-ai-verdict` when learned at A; the in-node `topic-ai-respectable-yes`/`topic-ai-respectable-no` and their catch-all reach the `ask ai yes`/`ask ai no` beat at B2, with `no` as a terminal `change-lives: -3`; actors stay globally addressable and the AI catch-all stays global (T2); primary topics gate on `not npc-knows`; each middle beat records a `*-heard` flag (`clerk-carry-heard`, `critic-depth-heard`, `conductor-depth-heard`) that the next beat requires, and the predecessor's cartridge beat records `predecessor-cartridge-heard` for the duck-as-bit beat (`topic-predecessor-geese` is a keyword topic); every quiz handoff gates on `not quiz-passed <its quiz>` and stays askable, re-issuing the test, until that pass (P5), which makes steps 3, 7, 9, 11, 15 and 17 retryable; `topic-foreman-lift` requires `quiz-passed quiz-switchyard`, `topic-setter-string` requires `quiz-passed quiz-character-representation`, and `topic-operator-ratio` requires the lossy beat plus `archive-packed`; `topic-clerk-shifts-known` is reachable on the add-carries-first branch and `topic-clerk-bases-known` between the carry beat and the token; four foreman `show` topics are always active. Ward additions: 27 topics and `node-priya-choice` at C2.2–C2.10. The AI's thirteen ward topics are `topic-ai-ward-default`, `topic-ai-ward-intake`, `topic-ai-ward-demonstration`, `topic-ai-ward-records`, `topic-ai-ward-conversation`, `topic-ai-ward-answers`, `topic-ai-ward-hints`, `topic-ai-ward-failure`, `topic-ai-ward-save`, `topic-ai-ward-quiz-gate`, `topic-ai-ward-quiz`, `topic-ai-ward-calibration` and `topic-ai-ward-complete`. The six non-default pupil topics are `topic-nia-observation`, `topic-mateo-instruction`, `topic-priya-choice-start`, `topic-priya-choice-made`, `topic-priya-choice-reason` and `topic-kofi-practice-cycle`, each supported by that pupil's room default and recovered default. The arrival default excludes the ward and the ward default is complementary. Each pupil recovery has one local producer; inactive exact topics cannot fire remotely, out-of-room pupil input returns the canonical absence response, and Priya uses a non-producing node default plus an explicit post-choice `tell` producer. |
| Quizzes            | 9 (`quiz-switchyard` … `quiz-data-compression`)                                                                                                                                                                                                                                                                                                    | each has a `start-quiz` owner topic on the path (§1). Ward addition: `quiz-assistance-orientation` starts at C2.8 after four recoveries, passes 3 of 4, costs no life, does not move the pupil and permits unlimited retries.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Puzzles            | 18 (10 chain + 7 leaves, plus the ward root)                                                                                                                                                                                                                                                                                                       | roots at steps 3 and 5; every `dependsOn` ancestor precedes its node; leaves at steps 7, 9, 11, 15, 17 (two at 11: weigh pixels, scale badge; two at 15: bit rate, capacity). Ward addition: `puzzle-calibrate-assistance` is a root with no `dependsOn` and one composite `all` requirement; C2.9 supplies the deferred dial flag contract and C2.10 solves it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Hazard triggers    | 5                                                                                                                                                                                                                                                                                                                                                  | overheat at step E (first entry) and carry-overflow at step 6 (first entry) fire; detention-bell is optional on cartridge use at step 1 (`once: true`). bit-rot is disarmed at step 3 (`stacks-sealed`) before the Stacks are entered, and glyph-corruption is disarmed at step 9 (`tiles-verified`) in the room before the stamp is used; both remain triggerable in an alternate pre-disarm state. Ward addition: zero hazards, zero life loss and zero forced movement; lives remain 3 through C2.12.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Hint targets       | 6 Switchyard ladders (`hint-switchyard` … `hint-compression-ratio`); 9 in this slice with the ward's three                                                                                                                                                                                                                                         | every target topic/quiz/puzzle ID exists on the path; unlock counters use the approved keys only. Ward addition: three explicit-only ladders — `hint-assistance-intake` targets `room-assistance-intake` and `tutorial-mechanics`, `hint-assistance-demonstration` targets `room-assistance-demonstration` and `tutorial-mechanics`, and `hint-assistance-orientation` targets `room-assistance-records`, the quiz, the puzzle and `tutorial-mechanics`. Each has three levels, `cooldownTurns: 2`, no score penalty and no automatic offer; level state is per sequence, so each room starts at level 1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Conversation nodes | 6 nodes in this slice: `node-ai-verdict`, `node-ai-respectable`, `node-predecessor-advice`, `node-operator-choose`, `node-priya-choice` (ward) and the reserved `node-foreman-switch-lesson`                                                                                                                                                       | `node-ai-verdict` fires at A as a one-turn key-node beat with the global catch-all as its default; `node-ai-respectable` is entered at B2, sticky with a non-producing default, no timeout and no `onEnterEffects`, closed by the yes reply or the terminal no reply, and safe on `bye`/leave; the ward node is entered at C2.6, sticky with a non-producing default, no timeout and no `onEnterEffects`; choice sets only `priya-choice-taken`; a natural post-choice `tell` sets the recovery, applies the recovered state and exits; `bye`/leave/resume are safe; `node-predecessor-advice` opens from `topic-predecessor-duck-as-bit` once `predecessor-cartridge-heard` is set (the cartridge beat recorded in the NPC topics row above) and expires after one turn; `node-operator-choose` opens from `topic-operator-lossy` at step 17, is sticky across the lossy/lossless comparison and ends on `bye`, leaving the room or `start-quiz`; `node-foreman-switch-lesson` is reserved and deliberately never entered, so it gates nothing and supplies no clue                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Flags              | four ward recoveries, `priya-choice-taken`, quiz pass, dial calibration, `tutorial-complete` and `collected:item-duck-clive`                                                                                                                                                                                                                       | each has its approved single producer on C2.2–C2.10; `priya-choice-taken` also gates choice-start activity/resume; the collection flag is first written on real inventory entry at C2.3a and stays set through drops, gifts and transfers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

## 5. Per-topic evidence completion

The opening areas add no teaching, retrieval or application evidence:
`room-arrival` is the verdict beat, the opening AI topics are flavour only and the
Network Hub is navigation-only with `topicIds: []`. The Assistance Ward supplies
real command, quiz, puzzle and hint practice only for `tutorial-mechanics`; that
topic is non-assessed, `in progress`, `maxScore 0`, outside the win set and not
evidence for `ai-ethics-and-implications` or any WJEC topic. The eight zone-1
`covered` topics below are unchanged; Zone A's two topics and their evidence are
§8.1.

Each `covered` topic has a teaching beat (room fixture or NPC), a retrieval beat
(quiz question) and an application beat (puzzle), except `switch-to-bit` which is
"should be aware of" (teaching + retrieval only):

- `switch-to-bit` — teaching: switch floor description and `topic-foreman-switches`;
  retrieval: `quiz-switchyard`. No scored puzzle by design.
- `data-types` — teaching: five-bin fixture and foreman's five-type beat; retrieval:
  `quiz-data-types`; application: `puzzle-sort-the-data-types`.
- `number-conversion` — teaching: carry track, shift gutter, nibble card, clerk
  topics; retrieval: `quiz-number-systems`; application: five puzzles.
- `character-representation` — teaching: character case and typesetter topics;
  retrieval: `quiz-character-representation`; application: two puzzles.
- `graphics-representation` — teaching: mosaic labels and critic topics; retrieval:
  `quiz-graphics-representation`; application: three puzzles.
- `sound-representation` — teaching: bit-rate desk and choirmaster topics;
  retrieval: `quiz-sound-representation`; application: two puzzles.
- `data-storage-units` — teaching: unit ladder and keeper topics; retrieval:
  `quiz-storage-units`; application: two puzzles.
- `data-compression` — teaching: ratio window and operator topics; retrieval:
  `quiz-data-compression`; application: two puzzles.

## 6. V4 verification points and their resolutions

These were the reachability risks the whole-set `content-critic` passes were asked to
adjudicate. The first pass (FAIL) confirmed the first, third and fourth as blockers or
majors; the editor routed fixes to the owning writers, recorded below. Three further
passes closed successive findings, and the fourth returned PASS on 2026-11-24. The
opening amendment and the Zone A fold each added their own pass on 2026-11-25; the
verdicts are recorded in §7.

1. **Entry-hazard counterplay reachability — RESOLVED.** `hazard-switch-overheat`
   (step E) and `hazard-carry-overflow` (step 6) are `on-room-enter` ejectors whose
   disarms are in-room item uses; they had no `once`/cooldown, so the player never
   owned a turn inside the room and the game was unwinnable. The hazard writer added
   `once: true` to both (and to `hazard-bit-rot`): the first entry is a telegraphed
   one-life penalty that ejects to the level start (`room-binary-hall`), and a later
   entry is safe, so the counterplay item action can set `switch-cooled`/`switches-set`
   and `carry-cleared`/`hex-read`. The trace places the overheat firing at step E and
   the overflow firing at step 6; steps 2 and 6 continue with the safe re-entry where
   the counterplay item is taken.
2. **`bit-rot` disarm lifetime — RESOLVED.** `stacks-sealed` is set by
   `topic-foreman-lift` (askable wherever the foreman is, including the Binary Hall;
   open once `quiz-switchyard` has passed, and until `quiz-data-types` passes, so the
   disarm is obtainable before step 14). `hazard-bit-rot` now also has
   `once: true`, so even without that disarm the in-room keeper route is reachable
   on a later entry.
3. **Foreman "SHOW" flag producers — RESOLVED.** The four leaf flags had no runtime
   producer because the foreman had no `show`-matched topics and his helpful state is
   one-off. The NPC writer added four `show`-matched topics (`topic-foreman-show-gauge`,
   `-show-lens`, `-show-fork`, `-show-nibble`) with the matching `itemIds`, each
   `set-flag` for `overflow-checked`, `badge-scaled`, `bit-rate-counted` and
   `capacity-labelled`, gated always-on rather than on the helpful state. Actors are
   globally addressable by alias in this engine (`NpcStateDto` has no room field), so
   the SHOW works in any room. The trace now places the SHOW actions in their legs:
   gauge in step 7, lens in step 11, fork and nibble card in step 15.
4. **AI / predecessor placement — confirmed.** Game-wide actors appear in the
   arrival, hub and switch areas; topics are flavour or the duck-as-bit teaching
   beat and gate no flag, quiz, puzzle or exit. Five AI topics carry `in-room`
   locality (four in arrival, escape in the hub). The AI catch-all stays global
   outside the ward; inside the ward the global default is inactive and
   `topic-ai-ward-default` provides the complementary reply (T1, T2).
5. **SHOW item transfer — RESOLVED.** The second pass noted that `show` uses
   `transfer-item` (npcs.md §4/§9), so showing an item could move it into the actor's
   inventory and strand a later USE. Every SHOW in the trace now follows that item's
   last USE: gauge USE step 3 → SHOW step 7; lens USEs step 11 → SHOW step 11; fork
   USE step 15 → SHOW step 15; nibble card USEs step 7/11 → SHOW step 15. This holds
   whether `show` is display-only or transfers ownership.

6. **Ward hint context — RESOLVED.** Each ward room has its own ladder targeted
   directly at its room ID, so bare `hint` resolves in Intake, Demonstration and
   Records, and the quiz keeps `hint-assistance-orientation`. All ladders are
   explicit-only, start at level 1 in their own room and are non-revealing.
7. **Exact-topic locality — RESOLVED.** Active exact-object pupil topics work in
   their home rooms. Inactive exact matches cannot apply remote effects or use
   accounting; out-of-room pupil input returns `You cannot see that here.` through
   the canonical message path. Node-default priority, first-active catalogue
   defaults, global AI selection and exhausted-once behaviour remain intact.
8. **Priya choose-then-reason — RESOLVED.** `topic-priya-default` is the
   non-producing node default before and after the choice. `ask` selects CHECKED
   or ASSUMED; a natural post-choice `tell` reaches the explicit empty-object
   `tell` producer, sets only the recovery effects and exits. `talk-to` and retired
   `ask` choices grant no recovery. The selector now treats only empty-object
   `askTell` topics as defaults, so the reason producer is reachable.
9. **Fixed-fixture evidence — RESOLVED.** Nia independently identifies the
   observation card's chipped corner; the tally token alone retains three
   scratches and the peeled-label shadow. Mateo and Kofi use their fixed fixtures.
10. **Safe object teaching — RESOLVED.** Concrete unlock examples take the key
    first and are item-first. SHOW and GIVE are optional and transfer any carried
    item for good, so the block is the handover prop and the key must be kept
    until the cabinet is unlocked. No required dependency relies on a hand-over.
11. **Quiz failure and retry — RESOLVED.** The 3-of-4 quiz costs zero lives, does
    not move the pupil, preserves the current room and permits unlimited retries.
    Hints nudge without revealing an answer.
12. **Mandatory gate and use seam — RESOLVED.** Hub south is open; hub east/north
    and older-interface east require `tutorial-complete`. The approved conditional
    dial `use` producer and verbatim bell-description reuse landed in W6; the dial
    sets `assistance-dial-calibrated` only after the five recorded prerequisites and
    uses the card's `useText` strings. The ward W7 playtest is unblocked.

The first-pass majors about trace ordering (hex-deck actions after the move to the
character-tiles), quiz ownership (`topic-setter-unicode`, not `-ascii`), and the
"six puzzles" miscount have all been corrected in §1, §2, §3, §4 and §5. The second
pass also corrected the stale leaf-step list in §4.

**Code follow-up (not a content finding).** The former ID-word preference
`TopicSelection.isIdMatchingPhrase` has been removed and keyword priority for
`special`/`command` topics has landed. Every actor's ask/tell pair is exclusive on
`isActive` after the 2026-11-25 repairs; the AI verdict and three Pattern Mill
demonstrations are keyword-addressed. The ward extension additionally closes
exact-topic locality and empty-object `tell` selection with independent code PASS.
The remaining W7 prerequisites are regeneration of the authored bundle and the
outstanding runtime fixes; no walkthrough step may depend
on an ID word.

## 7. Verdict

**PASS WITH MINORS (2026-11-25, final whole-game `content-critic` pass — V4, N2, N6,
N7, D3 — over the two opening area cards, the Switchyard's six cards, Zone A's six
cards, the two amendment rooms cards and this trace).** No blocker and no major
remains.

**Assistance Ward extension verdict:** **PASS WITH MINORS (2026-11-27, final
whole-set `content-critic` V4/N2/N6/N7/D3 pass over the six ward cards, five
owning-card amendments, `spec-topics.yaml` and this trace).** No blocker or major
remains.

**CLIVE collectible verdict:** **PASS WITH MINORS (2026-11-28, final whole-set
`content-critic` V4/N2/N6/N7/D3 pass over every authored card, `spec-topics.yaml`
and this trace).** No blocker or major remains. The single minor — the stale
32-item slice total in §4's Items row — was closed editor-side the same day; the
row now reads 33. The card also returned `content-critic` PASS and `pck-reviewer`
PASS with no findings at Gate 2. AW-V4-01 was the deferred dial producer at V4 and is closed in W6; AW-V4-02/03/04 are
closed editor-side in this trace; AW-V4-05 is closed in code by
`ward-keyword-activity` and AW-CC04-CR-04 is closed in content. Focused closure
returned content-critic PASS WITH MINORS (no blocker or major) and PCK PASS with no
findings; the accepted AW-V4-01 dial-producer deferral was subsequently closed in W6.

**Assistance Ward depth-revision verdict:** **PASS WITH MINORS (2026-11-28, final
whole-set `content-critic` V4/N2/N6/N7/D3 pass over every authored card,
`spec-topics.yaml` and this trace, then a focused minor-closure confirmation).**
No blocker or major remains, every in-scope minor is closed, and the PCK reviewer
returned PASS on the accuracy confirmation. The scoped controls tutorial
exception is recorded in `docs/developer/npcs.md` and
`docs/content/narrative-principles.md` §9, with the ward scope pinned in
`docs/content/topics/assistance-ward.md` §6.2 and §9.1. The calibration numbered
list was confirmed as a renderer list and needs no hard breaks. The two Network
Hub findings from the whole-set pass (the patch-bay legend state and
`topic-ai-escape` third person) are outside this ward-only revision and remain
recorded for a later hub pass.

**W7 round 6b closure revision, 2026-11-28.** The focused playtest in
`PLAYTEST-assistance-ward-round6b.md` confirmed the regenerated build and then
raised twenty in-focus findings. The user approved the closure decisions recorded
in `docs/content/topics/assistance-ward.md`. Five cards were revised and the whole
set revalidated with zero findings. The subject reviewer returned PASS after its
two minors closed. The prose reviewer returned PASS WITH MINORS after both majors
closed; its one residual count slip is corrected in §4. The V4 trace now records
the gated orientation exchange at C2.8, thirteen AI ward topics and one
completion notice. The area stays unverified until W6 regeneration and a focused
W7 re-test pass with no open content finding.

**W7 round 7 closure revision, 2026-11-28.** The focused re-test in
`PLAYTEST-assistance-ward-round7.md` passed the build identity check and the full
ward path, confirmed the completion notice appears once, and raised six in-focus
findings. The user approved all three closure choices. Four ward cards were
revised: the twelve AI prompts and two hint literals now use the parser-accepted
`ask AI ...` form, the Intake hint ladder is state aware, the Demonstration room
prints the short `take practice key` and points to `key` and `block` in-world,
the board describes printed labels, and the audit retry instruction uses the
accepted address form. The interface arrow finding was deferred by user decision
because it belongs to the data-representation area. Whole-set validation is clean.
The subject reviewer returned PASS with no finding. The prose reviewer returned
PASS WITH MINORS; both residual minors are closed and its confirmation returned
PASS. The trace now aligns its board and instruction wording with the cards. The
area stays unverified until W6 regeneration and a second focused W7 re-test pass
with no open content finding.

**W7 round 8 closure revision, 2026-11-29.** The focused re-test in
`PLAYTEST-assistance-ward-round8.md` again passed build identity, the full path,
the completion notice count and the round 7 repairs, then raised four in-focus
findings. The user approved the closures. The orientation prompt is narrowed to
the one advertised `ask AI about the orientation` form in both gated states, the
level 3 orientation hint names the Records Office and the window before the dial
is turned, the dial's early use reply is a source map rather than a stale list of
outstanding work, and the quiz pass praise stays as the bible's approved voice
model. Whole-set validation is clean. Both reviewers passed; the prose reviewer's
one residual C2.8 wording ambiguity is corrected above. The area stays unverified
until W6 regeneration and a third focused W7 re-test pass with no open content
finding.

**W7 round 9 closure revision, 2026-11-29.** The focused re-test in
`PLAYTEST-assistance-ward-round9.md` confirmed every round 8 repair and raised two
hint-ladder findings. Levels 1 and 2 of the orientation ladder now split on
whether the audit has been passed, so the first hint at the final step points to
calibration instead of back to finished work. The calibration topic's two replies
are reordered so the first ask gives `use calibration dial`, which is what level 3
promises. Whole-set validation is clean. Both reviewers passed; the prose
reviewer's one pinned-order residue in §4.2 is corrected. At this round the area
remained unverified pending a fourth focused W7 re-test, which passed with no
in-focus finding in round 10 as recorded below.

**W7 round 10 closure revision, 2026-11-29.** The focused re-test in
`PLAYTEST-assistance-ward-round10.md` passed the build identity check, the full
ward path and both round 9 repairs, then returned Pass with no in-focus finding.
The state-aware orientation hints point to calibration after the quiz pass while
the not-passed branch still guides the player to Priya and the audit. The first
`ask AI about the calibration` gives `use calibration dial` in one ask. The
completion notice appeared once, the sidebar showed the ward completion label at
score 0 / 0, and the teaching-zone gates opened after calibration. No ward card,
code or coverage change arose from this re-test. The interface arrow wording
stays deferred to the data-representation area, and the Switch Floor entry hazard
and area-change lives reset stay outside this ward review.

The pass follows four earlier acceptances: the zone-1 fourth pass (PASS,
2026-11-24), the opening extension (PASS WITH MINORS, 2026-11-25), the Switchyard NPC
C7/P5 repair (content-critic PASS WITH MINORS round 2; pck-reviewer PASS WITH MINORS
round 3, 2026-11-25) and Zone A's §8 acceptance (PASS WITH MINORS, 2026-11-25, §8.7).
Its own first run returned FAIL with three majors — the AI verdict shadowing its
scoped topics, the two-port hub contradiction and the life-budget contradiction — and
a second run returned FAIL on one major — the three Pattern Mill demonstrations
selected only by the ID-word preference. All four were repaired: the verdict and the
three middle beats are keyword-addressed, the hub and escape line show two live ports,
the life budget is one life at step 18 and 2 of 3 at §8 step 30, and the trace's
counts and exit wording match the declarations. The four minors left by the passing
run (the shadowed-flavour-special record, the ratified-ID notes, the §8.4 exit/item
coverage wording and the spent-verdict default lines) were closed the same day.

At that 2026-11-25 verdict, the ordered path from `room-arrival` to `game-won` at
§8 step 30 was complete; all ten `covered` topics had a `complete-topic` source;
40 exits, 51 items, 97 NPC topics, 14 quizzes, 23 puzzles, 8 hazards and 13 hint
ladders were reachable; the score budget was 43 (24 + 19); and no soft-lock
remained. Two pre-existing `quizzes.yaml` PCK minors (q-dr-28's untaught format
lists and q-dr-02's effects clause) are accepted for a future quiz round and are
not blockers.

With the Assistance Ward inserted and the 2026-11-27 W7 fix round landed, the
current authored totals are **47 exits, 65 items, 128 NPC topics, 15 quizzes,
24 puzzles, 8 hazards and 16 hint ladders**, with one collectible duck. The five
extra ward topics are the keyword-addressed Records lessons; the two extra
ladders are the room-scoped Intake and Demonstration ladders. The ten-topic win
set, score budget 43 and §8 step 30 end state are unchanged.

**Code prerequisites before W7.** The ID-word preference is removed and keyword
priority has landed. AW-V4-01, the deferred conditional dial producer, closed in
W6: `code-lead` regenerated the authored bundle with `useText` verbatim and the
ward W7 playtest was unblocked. The focused V4 minor closure is complete. The
2026-11-27 W7 fix round added parser aliases, authored exit feedback, quiz-start
idempotence and transfer messages; the final V4 trace pass above reflects that
round.

## 8. Zone A — The Pattern Mill (1.4.1 programming constructs): the trace extension

Zone A's cards are the accepted, editor-verified set under
`docs/content/1-4-programming-constructs/` (`rooms.yaml` incl. the concourse and hub
amendments, `npcs.yaml`, `puzzles.yaml`, `quizzes.yaml`, `hazards.yaml`, `hints.yaml`),
built on the approved topic file `docs/content/topics/1-4-1-programming-constructs.md`
and bible §§5–10. All ids used here are ratified in the approved cards (2026-11-25
review close-out);
quotes byte-match the cards. The area's `startRoomId` is `room-pattern-bureau` — the
return point for quiz failures and hazard teleports (lives reset on area change,
application-and-ui.md §3.2).

### 8.1 Zone A win-set contribution and completion sources

Zone A contributes two topics; both need a completion source on the path (§1's table,
rows added). The four construct quizzes each onPass `complete-topic programming-constructs`;
the six puzzles each onSolve `complete-topic programming-constructs` (double-covered —
puzzles ARE the completion sources for their own requirement flags). The two
`algorithms-and-pseudocode` sources are `quiz-pattern-bureau` and `quiz-finished-rail`
onPass (§6 of the topic file: L1169 is that topic's write/correct/test/interpret line;
the rail quiz is the synthesis capstone).

Because `areQuizzesPassed` (`Session.ts`) requires every quiz with questions to have
been passed, the winning run passes all six Zone A quizzes (the route does anyway —
every demonstration's quiz is on the path); `game-won` fires at §8 step 30, when the
rail quiz passes (the last quiz) — by then every `covered` topic of the ten is
complete.

### 8.2 Ordered path, continued from step 18 (steps 19–30)

Life arithmetic for the extension: entering `area-1-4-concourse` and then
`area-1-4-programming-constructs` each resets lives to 3 (area change, §8). One
scripted loss is unavoidable on the route — `hazard-dye-pad` fires on the first entry
to `room-weft-counter` (the disarm topic is `in-room` scoped to that room, so the
armed first entry cannot be preceded; the room description on that same entry is the
telegraph). Two hazards are avoidable and are avoided: the avalanche never arms on
the canonical route (the puzzle completes in the demonstration's own visit, so no
re-entry happens armed), and the slop worksheet is never used. **End state: 2 of 3
lives.**

- **19 — Return to the Network Hub.** `in` from the Compression Press to the Binary
  Hall, then `west` to the hub (the press's return exit is `in`; the hall's west exit
  is ungated).
- **20 — North → `room-1-4-concourse`** (area change; lives reset to 3). The
  concourse reads: the Rule Machine's front hall, "Y Felin" woven on the wall — the
  mill's good morning. Two exits: south back to the hub, east to the mill.
- **21 — East → `room-pattern-bureau`** (area change into Zone A; lives reset to 3;
  the area's `startRoomId`). Read the five stencilled shapes with their glosses (the
  terminator, input and output, the decision, the process, the flow lines), the
  leaflet FIVE SHAPES AND WHAT THEY DO, the Demonstration Book, and the bolted east
  door's legend UNTIL A DEMONSTRATION IS ON RECORD. Talk to the Loomwright:
  `topic-loomwright-welcome` → `topic-loomwright-pseudocode` (learn-topic
  `algorithms-and-pseudocode`) → `topic-loomwright-shapes`. Then
  `topic-loomwright-demonstration` → **`quiz-pattern-bureau`** (4 questions) → pass:
  `complete-topic algorithms-and-pseudocode`, `demo-on-record` set,
  `quiz-passed:quiz-pattern-bureau` set. The east door's bolt draws.
- **22 — East → `room-warp-walk`.** Read the five dark doorways (each a construct
  rank), the mill board's 3, the woven door label, the stopped clock, and the east
  rail door under its caption RUNS WHEN PROVEN: **four glass section lights** named
  ORDER, COLOURS, COUNTS and END — the last carrying a second wick lit only when
  both of the selvedge's actions are done — all four dark. Nothing gates the spokes;
  only the rail door gates (the five flags across the four lights).
- **23 — North → `room-threading-order`.** Read the pattern paper's five steps
  (ground, first stripe, cross-stripe, border, hem), the shade cards hung in
  somebody else's sequence, and the lectern's PATTERN WORKBOOK — **do not use it**
  (`hazard-slop-worksheet` arms on `on-item-used`; the Warp Dresser's warning and the
  room text are the telegraphs; the workbook is the tempting-object trap). Talk to
  the Warp Dresser: `topic-warp-dresser-order` (learn-topic) →
  `topic-warp-dresser-demonstration` → **`quiz-threading-order`** (4 questions) →
  pass: `complete-topic programming-constructs`, `quiz-passed:quiz-threading-order`,
  `grant-item item-pattern-card-sequence`. **GIVE the sequence card to the Warp
  Dresser** (`topic-warp-dresser-give`): transfer + `card-sequence-given`. Then the
  puzzle's action: **PUT the shade cards on the step hangers in the card's order**
  (interaction pin P1, below) → `dressing-re-ordered`. Both requirements of
  `puzzle-dress-the-warp` hold → onSolve → `threading-ordered` (Warp Walk light 1).
  **TAKE the else plate** (portable; carried).
- **24 — South → `room-warp-walk`. Out → `room-bobbin-window`.** Read the intake
  bell, the addressing plate (its letter rack slopped the way the cousin's
  find-and-replace left it), the postmark album and pad. **TAKE the shed plate**
  (portable; carried). **USE the addressing plate** — work the letter rack,
  re-lettering the slopped addresses back (interaction pin P2) →
  `addressing-plate-re-lettered`. `bell-mended` still waits on the wire.
- **25 — In → `room-warp-walk`. South → `room-weft-counter` (first entry).**
  **`hazard-dye-pad` fires**: `on-room-enter`, when `pad-checked` is not set,
  `once: true` — the dried pad miscounts the weft, **−1 life (3 → 2)**, teleport to
  `room-pattern-bureau`. This loss is scripted and unavoidable (the crackle-test topic
  is `in-room` to this room); the room text read on the same entry is the telegraph.
  Re-enter (bureau → warp walk → south). Talk to the Weft Tally:
  `topic-weft-tally-count` (learn-topic) → `topic-weft-tally-pad` (**the crackle-test:
  sets `pad-checked`; the hazard is dead**) → `topic-weft-tally-count-known` (the
  ratchet guidance; sets `weft-ratchet-heard`) → `topic-weft-tally-prediction` (the
  prediction beat: `pass-count-predicted` set — predict before any run) →
  `topic-weft-tally-demonstration` → **`quiz-weft-tally`** (4 questions) → pass:
  `complete-topic programming-constructs`, `quiz-passed:quiz-weft-tally`,
  `grant-item item-pattern-card-count-iteration`. **GIVE the count card to the Weft
  Tally** → `card-count-given`. Then the ratchet's two actions: **USE the slip tooth
  on the counting ratchet** (interaction pin P7) → `slip-tooth-pried`; **USE the
  counting ratchet** to re-seat it (pin P8) → `counting-ratchet-reseated`. All four
  requirements of `puzzle-seat-the-ratchet` hold → onSolve → `weft-counted` (Warp
  Walk light 3). **TAKE the bell wire** (portable; carried).
- **26 — North → `room-warp-walk`. Out → `room-bobbin-window`.** **USE the bell wire
  on the intake bell** (interaction pin P3) → `bell-wire-seated`. Both requirements
  of `puzzle-mend-the-bell` hold (the wire seated; the plate re-lettered at 24) →
  onSolve → `bell-mended` (the Bobbin Lad's beat reads it).
- **27 — In → `room-warp-walk`. In → `room-colour-court`.** Read the case rail, the
  plate frame's two slots, the pick trolley's tray (picks 9, 12, 15). Talk to the
  Shed Opener: `topic-shed-opener-selection` (learn-topic) →
  `topic-shed-opener-demonstration` → **`quiz-colour-court`** (4 questions) → pass:
  `complete-topic programming-constructs`, `quiz-passed:quiz-colour-court`,
  `grant-item item-pattern-card-selection`. **GIVE the selection card to the Shed
  Opener** → `card-selection-given`. Then the puzzle's actions: **PUT the shed plate
  in its diamond slot** (pin P4) → `shed-plate-returned`; **PUT the else plate in
  its plain rectangular slot** (pin P5) → `else-plate-restored`; **route the tray by
  the plate's condition** (pin P6) → `tray-routed-by-condition`. All four
  requirements of `puzzle-lift-the-shed` hold → onSolve → `colours-lifted` (Warp
  Walk light 2; the avalanche is disarmed by completion — no armed re-entry happens
  on this route).
- **28 — Out → `room-warp-walk`. Down → `room-endless-selvedge`.** Read WHILE THE
  CLOTH IS NICE, the plate frame, the whist table, the skein shelf (the rogue
  thread — the rogue value — reading −1), the counterfoil drawer, the signing
  board, the dye vat. Talk to the Selvedge Warden:
  `topic-selvedge-warden-until` (learn-topic) →
  `topic-selvedge-warden-demonstration` → **`quiz-selvedge`** (4 questions) →
  pass: `complete-topic programming-constructs`, `quiz-passed:quiz-selvedge`,
  `grant-item item-pattern-card-condition-iteration`. **GIVE the condition card to
  the Selvedge Warden** → `card-condition-given`. Then the two PUTs: **PUT the until
  plate on the selvedge's empty exit frame** (pin P9) → `until-clause-restored`;
  **PUT the rogue thread in the counterfoil drawer** (pin P10) →
  `rogue-thread-in-drawer`. Both requirements of `puzzle-close-the-selvedge` hold →
  onSolve → `condition-plate-set` (light 4); both requirements of
  `puzzle-file-the-rogue-thread` hold → onSolve → `rogue-thread-filed` (light 4's
  second half; the section light burns with both).
- **29 — Up → `room-warp-walk`.** All four section lights are lit — ORDER,
  COLOURS, COUNTS, and END with both of its wicks — the east rail door's
  guard (threading-ordered, colours-lifted, weft-counted, condition-plate-set,
  rogue-thread-filed) is satisfied. **East → `room-finished-rail`.** Read the master
  cloth, the flowchart beside it, the rota board, PREDICT. THEN WEAVE. — and the
  Loomwright, come up from the Bureau, ledger squared, to audit the despatch (the
  audit topic is `in-room` scoped here).
- **30 — `topic-loomwright-audit` → `quiz-finished-rail`** (4 questions — the
  capstone: choose the construct for a fresh problem) → pass:
  `complete-topic algorithms-and-pseudocode`, `quiz-passed:quiz-finished-rail`,
  `master-demonstrated` set. **All ten `covered` topics are complete and every
  quiz in the bundle has been passed** → `Session.observe` emits **`game-won`**
  with the final score. End state: won, 2 of 3 lives (the dye-pad's scripted loss
  is the route's only loss).

### 8.3 Gate conditions and their in-world satisfaction

| Gate                     | Condition                                                                                                      | Satisfied at                                                                                                      |
| ------------------------ | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Bureau east door         | `demo-on-record`                                                                                               | step 21 (`quiz-pattern-bureau` onPass)                                                                            |
| Warp Walk spoke doors    | none                                                                                                           | steps 23–28 walk in and out freely                                                                                |
| Warp Walk east rail door | `threading-ordered` AND `colours-lifted` AND `weft-counted` AND `condition-plate-set` AND `rogue-thread-filed` | steps 23, 27, 25, 28, 28 — door opens for step 29                                                                 |
| Hub north → concourse    | `tutorial-complete` (area change: lives reset)                                                                 | C2.10; traversed at step 20                                                                                       |
| Concourse east → Bureau  | none (area change; the area's `startRoomId`)                                                                   | step 21                                                                                                           |
| Rail quiz                | `topic-loomwright-audit` is `in-room: room-finished-rail`                                                      | step 30 (presence, not a placement field: `docs/developer/areas.md`; the rail description carries the attendance) |

The three hazards against the route: `hazard-dye-pad` fires once, scripted, at step
25's first entry (predicted −1); `hazard-pick-avalanche` arms on `quiz-passed:
quiz-colour-court` AND NOT `colours-lifted` on re-entry — never armed-and-entered on
this route (the puzzle completes in the demonstration's visit); `hazard-slop-worksheet`
arms on `on-item-used` of `item-slop-worksheet` — never used on this route (the
workbook is read as the trap it is and left shut).

### 8.4 Reachability table (Zone A)

Every declared entity is reachable or triggerable on the path; the covering step is
shown.

| Entity                                                                                                                                                                                                                                       | Covered at                                                                                                                                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `room-pattern-bureau` (+8 items: the four pattern cards — granted on the quizzes, filed on the gives — carthen, paned mug, leaflet, Demonstration Book)                                                                                      | step 21 (startRoomId; the leaflet, mug and book read at 21; the four pattern cards are granted at 23/25/27/28 and filed by their gives)                                                                                                                                                                                                                                              |
| `room-1-4-concourse`                                                                                                                                                                                                                         | step 20                                                                                                                                                                                                                                                                                                                                                                              |
| `room-warp-walk` (+ mill clock, woven label, mill board)                                                                                                                                                                                     | step 22                                                                                                                                                                                                                                                                                                                                                                              |
| `room-threading-order` (+ else plate, slop worksheet)                                                                                                                                                                                        | step 23                                                                                                                                                                                                                                                                                                                                                                              |
| `room-bobbin-window` (+ shed plate, addressing plate, postmark album + pad)                                                                                                                                                                  | step 24                                                                                                                                                                                                                                                                                                                                                                              |
| `room-weft-counter` (+ counting ratchet, slip tooth, bell wire, dye pad, mill duck)                                                                                                                                                          | step 25 (first entry fires the dye pad); the ratchet and slip tooth are used at 25–26, the bell wire is taken at 25, and the dye pad and mill duck are examined at 25                                                                                                                                                                                                                |
| `room-colour-court` (+ pick trolley, quality book)                                                                                                                                                                                           | step 27                                                                                                                                                                                                                                                                                                                                                                              |
| `room-endless-selvedge` (+ condition plate, rogue thread, whist cards, weft kettle, counterfoil drawer, signing board, dye vat)                                                                                                              | step 28                                                                                                                                                                                                                                                                                                                                                                              |
| `room-finished-rail` (+ rota board)                                                                                                                                                                                                          | steps 29–30                                                                                                                                                                                                                                                                                                                                                                          |
| All 47 exits in the bundle (30 opening/ward/Switchyard exits are covered in §4 and steps 1–18; Zone A's 15 mill exits and the concourse's 2 at steps 19–29; both concourse/hub pairs cross-file, per §8.3)                                   | steps 19–29 (Zone A)                                                                                                                                                                                                                                                                                                                                                                 |
| `npc-the-loomwright` (7 topics: welcome, pseudocode, shapes, demonstration→`quiz-pattern-bureau`, cousin, audit→`quiz-finished-rail`, default)                                                                                               | steps 21, 29–30 (audit at the rail)                                                                                                                                                                                                                                                                                                                                                  |
| `npc-the-warp-dresser` (7 topics: order, order-known, demonstration→`quiz-threading-order`, mended, give→`item-pattern-card-sequence`, stray, default)                                                                                       | step 23                                                                                                                                                                                                                                                                                                                                                                              |
| `npc-the-shed-opener` (8 topics: selection, selection-known, demonstration→`quiz-colour-court`, mended, urgent, give→`item-pattern-card-selection`, stray, default)                                                                          | step 27                                                                                                                                                                                                                                                                                                                                                                              |
| `npc-the-weft-tally` (10 topics: count, count-known, demonstration→`quiz-weft-tally`, mended, pad (the crackle-test → `pad-checked`), tuesdays, prediction→`pass-count-predicted`, give→`item-pattern-card-count-iteration`, stray, default) | step 25 (pad at re-entry)                                                                                                                                                                                                                                                                                                                                                            |
| `npc-the-selvedge-warden` (9 topics: until, until-known, demonstration→`quiz-selvedge`, mended, signal, whist, give→`item-pattern-card-condition-iteration`, stray, default)                                                                 | step 28                                                                                                                                                                                                                                                                                                                                                                              |
| `npc-the-bobbin-lad` (6 topics: trade, average, bell (reads `bell-mended`), prediction, paned, default — no give topic; the lad files nothing)                                                                                               | steps 24, 26                                                                                                                                                                                                                                                                                                                                                                         |
| `npc-the-slop-cousin` (8 topics: seven per-room vandal beats — bureau, bobbin-window, warp-walk, threading-order, colour-court, weft-counter, selvedge — + default; flavour only)                                                            | encountered in any room; not a required step                                                                                                                                                                                                                                                                                                                                         |
| `npc-the-ai` (1 topic: `topic-ai-licence`, flavour-only, no flags/quiz — the Bureau cameo)                                                                                                                                                   | step 21 (optional)                                                                                                                                                                                                                                                                                                                                                                   |
| Two conversation nodes (`node-loomwright-demonstration`, `node-selvedge-signal`)                                                                                                                                                             | step 21 (`node-loomwright-demonstration` opens from `topic-loomwright-pseudocode`, lands the five flowchart shapes, then expires after one turn) and step 28 (`node-selvedge-signal` opens from `topic-selvedge-warden-until`, lands the rogue-value signal, then expires after one turn); both end on `bye`, leaving the room or `start-quiz`, and no other Zone A node is declared |
| Six quizzes                                                                                                                                                                                                                                  | steps 21, 23, 25, 27, 28, 30                                                                                                                                                                                                                                                                                                                                                         |
| Six puzzles                                                                                                                                                                                                                                  | steps 23 (dress), 25 (ratchet), 26 (bell), 27 (shed), 28 (selvedge + rogue)                                                                                                                                                                                                                                                                                                          |
| Three hazard triggers                                                                                                                                                                                                                        | step 25 (dye pad, fires); 27 (avalanche, never armed-and-entered); 23 (worksheet, never used)                                                                                                                                                                                                                                                                                        |
| Seven hint ladders (`hintSequences`)                                                                                                                                                                                                         | every ladder's `targets` resolve to step-covered entities: bureau (21), threading (23), colour (27), tally (25), selvedge (28), rail (29–30), bobbin/bell (26)                                                                                                                                                                                                                       |

### 8.5 Per-topic evidence completion (Zone A)

| Spec topic                                              | References                                                                                                                                                                             | Evidence on the path                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `programming-constructs` (1.4.1 constructs; L1161–1516) | the four constructs as the mill's four rank doors: sequence (L1253), selection (L1255), count-controlled (L1259), condition-controlled (L1218–1221); DIV/MOD bailing beat (L1292–1293) | taught in four rooms (dress/shed/tally/selvedge — learn-topic each), demonstrated in four quizzes (steps 23, 27, 25, 28), applied in six puzzles (the flags ARE the constructs' working steps), completed by the quizzes' `complete-topic` (steps 23, 25, 27, 28) and the puzzles' onSolve; the retrieval beats are the quizzes (P5 retries; the trace passes first-try) |
| `algorithms-and-pseudocode` (1.4.1 algorithms; L1169)   | the Bureau's five shapes (terminator, input, output, decision, process, flow lines); PREDICT. THEN WEAVE.                                                                              | taught by the Loomwright (learn-topic, step 21), retrieved in `quiz-pattern-bureau` (step 21), synthesised in `quiz-finished-rail` (step 30 — the construct chosen for a fresh problem; master-demonstrated set), completed by both onPass sources                                                                                                                       |

Arrays (L1261's strand) are prose-taught in the zone without a quiz or puzzle
retrieval beat in Zone A — the W5 evidence note records the deferral to a later
zone (the npc card's arrays pledge: the 1.2.2 applies-and-extends later).

### 8.6 Trace-pinned verb-action rows (the W6 contract)

The engine seam is landed (`src/core/commands/InteractionRules.ts` —
`USE_INTERACTIONS`/`PUT_INTERACTIONS`, zone-1's rows present). W6 wires Zone A as the
ten rows below (shape per `FlagInteraction`: itemId, optional targetId, roomId, flags,
text) and declares the three new sceneries the rows need (`scenery-step-hangers` +
`scenery-shade-cards` in room-threading-order; `scenery-intake-bell` in
room-bobbin-window; `scenery-plate-frame` in room-colour-court's two-slot frame;
`scenery-exit-frame` in room-endless-selvedge). Until W6 wires them, the actions are
authored route the hints and useNotes teach — no card rewrite is needed either way.

| #   | Verb | itemId                             | targetId                            | roomId                  | flags                          | row text (suggested)                                                                                                                                              |
| --- | ---- | ---------------------------------- | ----------------------------------- | ----------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1  | PUT  | `scenery-shade-cards` (W6 scenery) | `scenery-step-hangers` (W6 scenery) | `room-threading-order`  | `dressing-re-ordered`          | The shade cards go back on the hangers in the card's order: ground, first stripe, cross-stripe, border, hem.                                                      |
| P2  | USE  | `item-addressing-plate`            | — (self)                            | `room-bobbin-window`    | `addressing-plate-re-lettered` | You work the letter rack and the slopped addresses read true again.                                                                                               |
| P3  | USE  | `item-bell-wire`                   | `scenery-intake-bell` (W6 scenery)  | `room-bobbin-window`    | `bell-wire-seated`             | The wire seats on the intake bell and the bell rings round.                                                                                                       |
| P4  | PUT  | `item-shed-plate`                  | `scenery-plate-frame` (W6 scenery)  | `room-colour-court`     | `shed-plate-returned`          | The shed plate seats into the diamond slot it was cut for.                                                                                                        |
| P5  | PUT  | `item-else-plate`                  | `scenery-plate-frame`               | `room-colour-court`     | `else-plate-restored`          | The else plate finds its plain rectangular slot beside the diamond.                                                                                               |
| P6  | USE  | `item-pick-trolley`                | — (self)                            | `room-colour-court`     | `tray-routed-by-condition`     | The tray routes by the plate's condition: if the count is twelve or more, the pick lifts; else it posts routine — nine posts, twelve itself lifts, fifteen lifts. |
| P7  | USE  | `item-slip-tooth`                  | `item-counting-ratchet`             | `room-weft-counter`     | `slip-tooth-pried`             | The slip tooth comes out of the ratchet. The chalk line reads count = count + 1.                                                                                  |
| P8  | USE  | `item-counting-ratchet`            | — (self)                            | `room-weft-counter`     | `counting-ratchet-reseated`    | The ratchet seats true: one tooth, one pass.                                                                                                                      |
| P9  | PUT  | `item-condition-plate`             | `scenery-exit-frame` (W6 scenery)   | `room-endless-selvedge` | `until-clause-restored`        | The until plate goes up on the exit frame and the selvedge can want an ending again.                                                                              |
| P10 | PUT  | `item-rogue-thread`                | `item-counterfoil-drawer`           | `room-endless-selvedge` | `rogue-thread-in-drawer`       | The rogue thread files in the counterfoil drawer, initialled W.                                                                                                   |

Solve coupling (engine-side, already the puzzle contract): a puzzle's onSolve fires
when its requirement flags all hold — P1+step 23's give solve `puzzle-dress-the-warp`;
P3+P2 solve `puzzle-mend-the-bell` (order-free); P4+P5+P6 + step 27's give solve
`puzzle-lift-the-shed`; P7+P8 + step 25's prediction + give solve
`puzzle-seat-the-ratchet`; P9 + step 28's give solve `puzzle-close-the-selvedge`;
P10 + step 28's give solve `puzzle-file-the-rogue-thread`.

### 8.7 Zone A verdict

**PASS WITH MINORS (2026-11-25, final whole-set `content-critic` pass over the six
Zone A cards, both amendment rooms cards and this §8 — rules V4, N2, N6, N7, D3).**
No blocker, no major; nothing routed to writers. Three minors, all
editor-dispositioned the same day: (1) V4 — the trace's rail-door prose said "five
lights"; the room carries **four glass section lights across five flags** (the END
light's second wick) — steps 22 and 29 corrected; (2) N6/H1 — `hint-bobbin-window`'s
room shares a cousin vandal topic's room; the bell and cousin keyword sets overlap
on `bell`, `focus`, `llan` and `data`, but the topics bind to different actors, so
there is no C7 capture risk — recorded for the W6 record, no card change; (3) D3 — the §8.6 "W6
scenery" ids are code-side declarations per this contract, not unregistered content
ids — recorded so W6's reviewer does not re-flag them. The five editor judgement
items returned sound: the avalanche race (entry-time guard evaluation + the puzzle
completing in the demonstration's own visit), all ten rows conform to the useNotes
(P6's USE route is now authored in `item-pick-trolley`'s useNotes), the selvedge
frame shorthand describes one before/after state, zone-1's steps 1–18 are
byte-identical, and the hints' escalation passes with no leak level.

The extension keeps zone-1's steps intact, orders Zone A from the hub through the
concourse into the mill, satisfies every gate in order, accounts for every hazard
(one scripted loss; two avoided), and completes both Zone A topics with the quizzes
as retrieval beats. The trace-pinned interaction rows are the W6 contract. Zone A is
accepted for the W5 coverage flip and the W6/W7 hand-off.
