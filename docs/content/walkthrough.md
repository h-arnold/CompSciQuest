# Walkthrough trace — V4

**Status:** accepted V4 trace. It covers `area-entry-interface`,
`area-network-hub`, `area-1-2-concourse` (The Lexicon Dome, §4.1),
`area-assistance-ward`, `area-1-2-1-data-representation` (The Relay Tower) and
`area-1-6-concourse` plus `area-1-6-logical-operators` (The Boole Study, §8), all
in the single world `world-wjec-gcse-computer-science-2025-spec`.

This trace is the editor's ordered, complete path from the world's start area and
`startRoomId` to `game-won`. It proves that each gate condition can be satisfied
in-world, that every declared room, exit, item, NPC topic, quiz, puzzle, hazard trigger
and hint target is reachable or triggerable, and that no dependency creates a
soft-lock. It is built from the accepted cards only: the opening cards
`entry-interface/rooms.yaml`, `entry-interface/npcs.yaml`,
`network-hub/rooms.yaml` and `network-hub/npcs.yaml`, the two Lexicon Dome cards
`1-2-concourse/rooms.yaml` and `1-2-concourse/npcs.yaml`, the Relay Tower
`rooms.yaml` and `npcs.yaml`, plus the six Relay Tower card kinds and the six
Assistance Ward card kinds. The remaining files under `docs/content/topics/`
are ideation or parked records for unbuilt zones and contribute nothing to
this trace.

**Boot chain.** The single world declares `startAreaId: area-entry-interface`; that
area declares `startRoomId: room-arrival`. `GameState.createInitial()` resolves
`worlds.all[0]` → `startAreaId` → `startRoomId` by ID, never by array position
(`application-and-ui.md` §3.2, `src/core/GameState.ts` L104–115). Lives start at 3
and reset on area change (application-and-ui.md §3.2).

## 1. Win set and completion sources

Per application-and-ui.md §11, `game-won` fires when every mapped spec topic with
`covered` status and evidence is completed. The whole-game win set is the topics
below. Each has a `complete-topic` source on the path in §2, from a quiz
`onPass` or a puzzle `onSolve`. The prologue `switch-to-bit` has `maxScore 0` but
still needs its completion source.

| Spec topic ID                    | Completion source(s) on the path                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `switch-to-bit`                  | `quiz-relay-prologue` onPass after the engineer lesson (step 2), unscored and harmless                             |
| `data-types`                     | `quiz-relay-types` onPass and `puzzle-bin-the-values` onSolve (steps 4 and 5)                                      |
| `number-conversion`              | `quiz-relay-conversion` onPass and `puzzle-tally-the-carries` onSolve (steps 6 and 7)                              |
| `character-representation`       | `quiz-relay-characters` onPass, `puzzle-verify-the-glyphs` and the `puzzle-file-the-marks` sign off (steps 7 to 9) |
| `graphics-representation`        | `quiz-relay-graphics` onPass and `puzzle-frame-the-mosaic` onSolve (steps 7 and 8)                                 |
| `sound-representation`           | `quiz-relay-sound` onPass, `puzzle-sample-the-wave` and the `puzzle-sign-the-signals` sign off (steps 10 to 12)    |
| `data-storage-units`             | `quiz-relay-capacity` onPass and `puzzle-climb-the-ladder` onSolve (steps 10 and 11)                               |
| `data-compression`               | `quiz-relay-compression` onPass and `puzzle-bale-the-archive` onSolve (steps 13 to 15)                             |
| `logical-operators` (Zone B, W5) | every Boole puzzle onSolve and every Boole quiz onPass (§8 steps 21–29)                                            |

Where both a quiz `onPass` and a puzzle `onSolve` carry `complete-topic` for the
same Relay Tower topic, the quiz pass normally lands first in play, so the topic
completion notice fires there. Scoring is per achievement
(`application-and-ui.md` §10): the quiz pass awards its point at the pass and
the puzzle awards its point at completion, with no second completion notice.
The gate flags are unaffected by that ordering.

With the Zone B row the authored win set is **nine `covered`
topics**. The end state is §8 step 33, because the win check also requires
every covered-topic quiz with questions to have been passed, and Zone B's seven
covered-topic quizzes join that set. Step 17 below is the Relay Tower milestone. `tutorial-mechanics`
is non-assessed onboarding, remains `in progress` with `maxScore 0`, and supplies
no WJEC evidence; its orientation quiz is outside the win set and does not gate
the win. The duck is a collectable comedy beat only and is not a completion
source.

## 2. Ordered path from the world start to `game-won`

World boot start is `room-arrival`, resolved through `area-entry-interface`'s
`startRoomId`. The Relay Tower's own `startRoomId` is `room-relay-hall`, used by
hazard and scored quiz-failure returns. Entering the area resets lives to 3. The
area is a hub and spoke: dock up to gallery, gallery up to hall, and five arches
from the hall, each spoke returning to the hall (N2). All three entry hazards are
warned before the threshold and can be prevented by carrying a countermeasure
takeable in advance, so the accepted path loses no life. Hazards and their
counterplay are noted where they matter.

**Opening beats and optional Assistance Ward checkpoint:**

- **Title screen.** Before any room, the title overlay tells the story: another
  Computer Science lesson, the AI tutor's hello, the teacher's coffee and Reddit,
  the discovery that his duck collection is gone, his demand, the pupil's wrong
  answer and the absorption into the PC. It ends "Ready to find a way out?" The
  overlay is modal, the transcript behind it is not pre-seeded with the story, and
  it lifts after the first published batch. New Game starts the session at
  `room-arrival`.
- **A — `room-arrival`.** You land on a floor that hums. The **attendance
  record** lies open on a lectern of coiled wire, a **mark** beside your name.
  `${npc:npc-the-ai}` reads it aloud in a flat voice. The AI waits, a shape
  assembled from the record, and one paper finger taps the mark. The room names
  no rule: the exits are east to `room-network-hub` and south to
  `room-assistance-intake`, the latter labelled in-world as the optional tutorial,
  and the static block names the route.
  The classroom story is on the title screen, so the room does not repeat the
  folding or the absorption.
- **B — Conversation with `npc-the-ai` in `room-arrival`.** The standing topic
  `topic-ai-why-here`, offered as "(Why am I here?)", carries the opening reply:
  the AI says it was built to teach the class, that the pupil looked out of the
  window and the teacher and the AI noticed, that the teacher asked for the
  perfect score, and that the pupil stays inside the machine until every Unit 1
  topic is understood. It sets `npc-knows ai-ethics-and-implications` and enters
  `node-ai-verdict`, which declares no topics of its own, so the menu goes on with
  the AI's standing topics. The reply prints no attendance readout. It ends with
  the route line naming `south` and `east`, the same two exits the static room
  block shows. The topic is scoped to `room-arrival`, so it cannot swallow the
  other scoped questions (T5); its menu label is the pupil's own question and no
  typed keyword selects it.
  The new `topic-ai-ducks`, offered as "(Do you know anything about the ducks?)",
  is once-only with no effects: the AI denies all knowledge, too precisely to
  believe, without naming duck kinds, materials, counts or features. It makes no
  coverage claim.
  `topic-ai-failure`, offered as "(What happens if I fail?)", gives the in-world
  threat and a short account: `/dev/null` is a special file which discards
  writes, returns nothing on reads and silences unwanted output; the AI would
  rather you did not end up there. It states no mechanic list. Both are scoped to
  `room-arrival` (`isActive: { kind: in-room, roomId: room-arrival }`), so they
  are answerable only in the arrival room; the opening topic is already on
  record, so neither is shadowed by it.
  `topic-ai-default`, offered as "(What should I do next?)", is the catch-all and
  stays in voice outside the ward and the two concourses, which carry their own
  scoped defaults (T1). Its rotations give the route from the arrival bay (east
  to the Network Hub for the lessons, south to the Assistance Ward for the
  optional controls tutorial), the hub's own directions (east and north to the
  teaching areas), and a line that promises to remember the visit. It restates no
  attention premise and explains no `/dev/null`.
- **B2 — The recycling-bin question and the fatal answer.**
  `topic-ai-recycling-bin`, offered in the menu as "Why is there no recycling bin?", also scoped
  to `room-arrival`, explains that there is no bin because, in the AI's opinion,
  self-respecting computer scientists use Linux; it states the `/dev/null` threat
  before asking whether you are a respectable computer scientist. It enters
  `node-ai-respectable`: `(Yes, I'm respectable.)` (`topic-ai-respectable-yes`) earns warm praise
  and exits the node, while `(No, I'm not respectable.)` (`topic-ai-respectable-no`) applies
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
- **C — Opening route choice.** From `room-arrival`, east → `room-network-hub`
  starts without the tutorial, or south → `room-assistance-intake` enters the
  Assistance Ward tutorial, labelled in-world as the optional tutorial. The
  arrival block is one static three-bullet block that names `talk-to ai` and the
  "(Why am I here?)" pick, then `south` and `east`; the topic names both exits.
  No arrival flag is set. The hub
  shows every route at once: south into the tutorial, east and north into the
  teaching areas, west back to arrival. Select `(Which route is open?)` from the
  numbered menu with `npc-the-ai`: `topic-ai-escape` is scoped to this room and
  explains the four exits. Three further menu picks are scoped here:
  `topic-ai-hub-centre` `(Why is the hub in the middle of everything?)`,
  `topic-ai-hub-history` `(When were hubs last widely used?)` and
  `topic-ai-hub-spec` `(Why is it still on the specification?)`. Each is
  once-only with no effects, explains a hub only at Unit 1 teacher-guidance
  depth, and makes no coverage claim. `npc-custodian` is scoped here too, with
  five once-only topics on the list, the one setting, the slow reply, the
  foreseen problem and the escape procedure, plus a rotating catch-all. They
  set no flag and gate nothing. `tutorial-complete` is set on ward solve but
  gates nothing. The hub itself is navigation-only and owns no teaching topic
  or score.
- **C2.1 — South → `room-assistance-intake`.** Reachable south from
  `room-arrival` (opening tutorial route) or south from `room-network-hub`
  (always-open tutorial spoke). Ungated. Starting lives remain 3. The room has
  two exits: east to `room-assistance-demonstration` and north back to
  `room-network-hub`. The AI holds a clipboard, Nia kneels by the nine waiting
  chairs, and the counter carries the folded `lyrics sheet` beside the brass
  `tally token`. The notice reads INDEPENDENCE CLINIC. NO ASSISTANCE BEYOND
  THIS POINT. The AI's first menu line is
  `(What is this place and why am I here?)` on `topic-ai-ward-records`, which
  explains the clinic, the four records, the audit and the dial before the
  player meets the lesson. The command tour is
  `(How do I look at things and pick them up?)` on `topic-ai-ward-intake`; the
  talk-to, answer-form, hint, failure and save lessons follow in the same menu,
  and `topic-ai-ward-default` is the area catch-all. The room description ends
  with a guidance block that shows at most two steps for the current state. It
  opens with `talk-to ai` alone; the idle reply gives the ward map and both of
  its responses name the lyrics pair. Once `intake-ward-map-seen` is set it
  shows `examine lyrics sheet`, then `talk-to Nia` with "(Did you find my song,
  Nia?)". Once `nia-observation-recovered` is set it shows only `east`. The block
  refreshes on `look`; the AI's ward map, the lyrics detail and Nia's closing
  line name the next command in their own messages. The level-3 hint carries the
  full chain. Use `look`, `examine lyrics sheet`, `take` the tally
  token, `drop` it, check `inventory`, `score` and `help`. Every ward score
  is 0. No hazard or life-loss trigger exists.
- **C2.2 — Nia recovery.** The OBSERVE source is the folded `lyrics sheet` on
  the counter, headed Never Gonna Give You Up by Rick Astley with only the
  first two chorus lines: "Never gonna give you up" and "Never gonna let you
  down". `talk-to nia` and choose "(Did you find my song, Nia?)" from her
  numbered menu to select `topic-nia-observation`. Nia names the song and the
  singer in her own words and writes the OBSERVE record herself. The topic sets
  `nia-observation-recovered`, applies `actorstate-nia-observant` and prints
  `OBSERVE record signed: Nia found her song.` Her closing line names `east`.
  `topic-nia-default` nudges before recovery and `topic-nia-recovered-default`
  confirms after it. No gate depends on carrying the sheet.
- **C2.2a — Intake interface lessons and guidance.** The Intake menu carries
  the opening explanation and the command tour in C2.1, then five further
  interface topics: `topic-ai-ward-conversation` with "How do I talk to someone
  and pick a line from the menu?", `topic-ai-ward-answers` with "How do I
  answer a quiz question?", `topic-ai-ward-hints` with "What does the hint
  command do?", `topic-ai-ward-failure` with "What happens if I fail?" and
  `topic-ai-ward-save` with "How do I save and load my work?". The conversation
  practice line sends the player to Nia, not Priya. `hint` may be used
  explicitly; one three-level ladder resolves per ward room, names the stalled
  step without giving the answer, has a two-turn cooldown, no score penalty and
  no automatic offer. The Intake ladder's upper rungs are state aware: once
  Nia's record is written they point east, the east doorway leading to the
  Demonstration Ward when you are ready (`assistance-ward/hints.yaml`).
- **C2.3 — East → `room-assistance-demonstration`.** The room has two exits:
  west back to `room-assistance-intake` and north to `room-assistance-records`.
  The bench holds the bolted `practice cabinet` with the chewed red thread and
  the chalk outline, the `practice block` beside the screwed-down
  `practice bell`, the `computer screen` above the `desktop`, and the closet
  where the hatless `closet cat` watches the `striped hat` on its hook. Mateo
  frowns at the screen, Kofi crouches by the desktop and the AI waits with the
  lesson sheet. The room description ends with guidance variants of at most two
  steps each. They progress from `talk-to ai`, through `examine cat` with
  `take hat` and `put hat on cat`, the key
  and unlock pair, the cabinet and block pair, and the show and screen pair, to
  `examine desktop` with the Kofi base line, the screen line, and `north` once
  both records are signed. The variants read
  `demonstration-bench-seen`, `cat-hatted`, `container-unlocked:item-assistance-practice-cabinet`,
  `has-item` on the practice key and block, and the two pupil records. Every
  `look` refreshes the current pair, and the level-3 hint carries the full chain.
  The lesson replies and authored messages name the next command: the hairball
  message names the key pair, the unlock text names the open and put pair, the
  cabinet put message names the take and show pair, and Mateo and Kofi
  name the next step. `topic-ai-ward-demonstration` owns the bench lesson.
  `put hat on cat` matches the cat's `targetedPuts` row: the hat goes on the
  cat, the practice key moves from the closed cabinet to the room, and the hat
  leaves play. Then
  `take practice key` and `unlock practice key with practice cabinet`; the
  cabinet declares the practice key through `unlockedBy`, so a wrong carried
  key refuses in world and changes nothing. The unlock accepts the item-first
  form and the same command with `with`, does not consume the key, and prints
  the cabinet's authored `unlockText`, the AI's faint compliment.
  `open practice cabinet` follows; OPEN, CLOSE, PUT and TAKE give reversible
  practice, and `use practice bell` is harmless. The cabinet's authored put
  message speaks the take and show handover, and closing the cabinet is
  optional. Finish with
  `show Mateo practice block`; `show` displays the item and leaves it in your
  hand. `give Mateo practice block` is optional and moves it to Mateo for good;
  if the block is given away, the cabinet put/take practice is optional and the
  ward still completes through the four records, the audit and the dial. Keep
  the hat until the cat put and the key until the cabinet is open: `show` is
  safe and leaves the key in your hand, and giving either away forfeits only
  the optional cabinet contents.
- **C2.3a — Optional CLIVE collection.** Inside the closed practice cabinet is
  `item-duck-clive`, a tiny yellow resin duckling. It is not visible or nameable
  before the cabinet opens. Examining the cabinet gives the only in-world
  location cue: a sliver of yellow resin at the hinge, with no name or
  explanation attached. `put hat on cat` moves the practice key out to the mat,
  then `take practice key`, `unlock practice key with practice cabinet` and
  `open practice cabinet` produce the engine reveal
  `You open it. Inside: CLIVE.` with `CLIVE` in bold as a handleable thing
  (N10); `take clive` moves the duck into the inventory and records
  `collected:item-duck-clive` on first acquisition. The side panel reads
  `Ducks collected: 1 / 3`. Dropping, giving or putting the duck away never
  lowers the tally, and the game survives save and load with it intact; a
  deliberate Restart begins a new game with a fresh tally by contract;
  autosave uses the live save after each turn, so a command after Save replaces
  it and Load restores the latest world state. No ward route, score, quiz,
  hint, life or win condition depends on this beat; skipping it cannot strand
  the player.
- **C2.4 — Mateo and Kofi recoveries.** Mateo's READ source is the
  `computer screen`: examine it to read the error message and its two replies,
  then `talk-to mateo` and choose "(Refresh the page, Mateo.)"
  (`topic-mateo-refresh`) or "(Delete System32, Mateo.)" (`topic-mateo-delete`).
  Either signs READ and prints the record message. Mateo's reply names
  `examine desktop`, then `talk-to Kofi`, and the delete reply ends
  `Base first.` The delete also sets
  `mateo-system32-deleted`, blacks the screen and makes the AI's
  `topic-ai-sadistic-streak` (`(I broke Mateo's computer.)`, once) active in
  this room. `topic-mateo-default` nudges before,
  `topic-mateo-recovered-default` confirms after a refresh and
  `topic-mateo-deleted-default` after a delete. Kofi's OPERATE source is the
  `desktop`: examine it to see the base button, the screen button and the BASE
  FIRST label, then `talk-to kofi` and choose "(The big button first, Kofi.)"
  (`topic-kofi-desktop-base`) to set `kofi-base-on` and enter sticky
  `node-kofi-desktop`. The screen line "(Now the screen's button, Kofi.)"
  (`topic-kofi-desktop-screen`) is gated on the base; choosing it sets
  `kofi-operation-recovered`, applies `actorstate-kofi-cycling` and prints the
  record message. His base reply names the screen pick and his screen reply names
  `north`. Choosing the screen first (`topic-kofi-desktop-screen-early`)
  answers that nothing happens and signs nothing. `topic-kofi-default` nudges
  before and `topic-kofi-recovered-default` confirms after. The two recoveries
  are order-independent.
- **C2.5 — North → `room-assistance-records`.** The room has two exits: south
  back to `room-assistance-demonstration` and west to `room-network-hub`. It
  holds Priya under `Priya's poster`, the `Gill Sans font` at her elbow, the
  `recovery board` with five record slots and the `calibration dial` in its
  console, five labelled sockets around its rim and one red power light. The AI
  waits by the frosted west door. The room description ends with guidance
  variants of at most two steps each. The first pair is `talk-to Priya` with
  "(Which font should the poster use, Priya?)" and then the good-person line.
  After `priya-choice-taken` the pair is `take gill sans font` with
  `use gill sans font on poster`. Once the four pupil records are signed the
  audit block is one step, `talk-to ai`, which starts the quiz directly with no
  menu pick. While the REASON record is signed and the audit is not passed, the
  early-return variant shows only while another record is blank: it says the
  REASON record is signed and names `south` back to the Demonstration Ward or
  `talk-to ai` to ask which records are still blank. After the quiz it is
  `use calibration dial`, and after the puzzle it is
  `west`. The block refreshes on `look`, and the level-3 hint carries the full
  chain. Priya's choice reply names `take gill sans font` then
  `use gill sans font on poster`; the poster success names `talk-to ai` when the
  other three records are signed; the quiz pass names `use calibration dial`;
  the puzzle message names `west`. The board names the five records and their
  sources, and the dial repeats the five labels.
- **C2.6 — Priya recovery.** `talk-to priya` and choose "(Which font should
  the poster use, Priya?)" (`topic-priya-choice-start`) enters sticky
  `node-priya-choice`. Its menu carries the player's line "(You're a good
  person, Priya. You know what the right answer is.)"; choosing it through
  `topic-priya-choice-made` sets `priya-choice-taken` and Priya chooses Gill
  Sans, stating a checkable reason: even strokes, and a heading that has to
  read from the back of the queue. Her reply names `take gill sans font`, then
  `use gill sans font on poster`. `topic-priya-default` is the node's fallback.
  Then `take gill sans font` and `use gill sans font on poster`: the font's
  `targetedUses` row on the poster (requires `priya-choice-taken`) is the only
  producer of `priya-reasoning-recovered`. The same row sets
  `priya-poster-gill-sans`, applies `actorstate-priya-reasoning`, prints its
  success message, which confirms the straight heading and agreeing margins and
  names `talk-to ai` when the other three records are signed, and turns the
  poster's variant to Gill Sans.
  `topic-priya-recovered-default` repeats the reason afterwards. An idle
  `talk-to priya` reaches the default and grants no recovery.
- **C2.7 — Help practice and hint ladders.** Covered by C2.2a before the player
  leaves the Intake. The `hint` command is available in every ward room. Three
  ladders carry the ward: `hint-assistance-intake` (targets
  `room-assistance-intake` and `tutorial-mechanics`),
  `hint-assistance-demonstration` (targets `room-assistance-demonstration` and
  `tutorial-mechanics`) and `hint-assistance-orientation` (targets
  `room-assistance-records`, `quiz-assistance-orientation`,
  `puzzle-calibrate-assistance` and `tutorial-mechanics`). Each has three
  levels, a two-turn cooldown and no penalty, and each level 3 carries its
  room's exact sequence: the Intake chain through `east`, the Demonstration
  chain through `north`, and the Records chain through the audit,
  `use calibration dial` and `west`.
- **C2.8 — Orientation quiz.** `talk-to AI` in Records and choose a line from
  its numbered menu. Before all four records are signed, "(Can I start the
  orientation audit early?)" reaches `topic-ai-ward-quiz-gate`. It names the
  four records and their sources, sends the player back to each classmate and
  starts no quiz. With all four records signed, `topic-ai-ward-quiz` starts
  `quiz-assistance-orientation` on `talk-to ai` alone: four questions,
  `q-ao-01` to `q-ao-04`, pass 3 of 4, score 0. No menu line is displayed at
  that state, so the Records guidance block names only the `talk-to ai`
  command. The Intake's
  `topic-ai-ward-answers` teaches the answer forms early; the quiz topic
  restates them at the point of use. All three taught answer forms work:
  `answer N`, a bare `N`, and a displayed option copied verbatim. A fail costs
  0 lives, does not move the pupil and permits unlimited retries. Pass sets
  `quiz-passed:quiz-assistance-orientation`, completes `tutorial-mechanics` and
  prints a message ending `use calibration dial`.
- **C2.9 — Final calibration.** The calibration topic
  (`topic-ai-ward-calibration`, asked from the AI's Records menu) names the
  last step, carries the AI's backhanded line that you carried the lot here
  yourself, and prints the five-record checklist. With all five prerequisites
  recorded, including the quiz pass, `use calibration dial` sets
  `assistance-dial-calibrated`, and `assistance dial` is an item alias so both
  resolve. Early use changes nothing and gives the blocked reply,
  which names each record's source and asks for the missing record: it makes no
  claim about lit or dark sockets. The dial's strings come from the card's
  `useText` field.
- **C2.10 — Puzzle solve.** The one composite `all` requirement becomes true.
  `puzzle-calibrate-assistance` sets `tutorial-complete` and prints a message
  ending `west`. The flag drives the `ward complete` sidebar label only. The
  engine derives the `tutorial-mechanics` completion from the puzzle's topic,
  and a code guard emits a completion notice only on the first transition, so
  the quiz pass at C2.8 is the single notice. The AI then answers "Is the ward
  finished?" through `topic-ai-ward-complete` after `talk-to AI`. The topic is
  `in-area` and keeps the prose pointer 'Leave by the usual exits.' It names no
  exit, and the Records block and the puzzle message own `west`. The first
  reply confirms the ward is complete and the east and north routes are live;
  the second adds the stamp.
- **C2.11 — West → `room-network-hub`.** Hub east and north are ungated. The
  tutorial spoke reconverges: `room-assistance-intake` north →
  `room-network-hub`, `room-assistance-records` west → `room-network-hub`. The
  hub's room prose is static, and the optional ward can be skipped entirely.
  Every ward exit is ungated, so no room, record or topic can be locked out.
  The dependency proof: OBSERVE has one producer (`topic-nia-observation`),
  READ two alternatives (`topic-mateo-refresh`, `topic-mateo-delete`), REASON
  one (the poster's `targetedUses` after `topic-priya-choice-made`), OPERATE
  one (`topic-kofi-desktop-screen` after `topic-kofi-desktop-base`),
  ORIENTATION PASS one (`quiz-assistance-orientation` onPass) and calibration
  one (`use calibration dial`). The chain is acyclic and ends at
  `puzzle-calibrate-assistance`, whose `dependsOn` is empty and which gates no
  teaching port. Both conversation nodes are re-enterable: `node-priya-choice`
  resumes at the unfinished step and `node-kofi-desktop` keeps the base flag
  permanent. The quiz has unlimited retries, a wrong carried key refuses
  without consuming anything, the only irreversible handovers are optional
  `give` transfers of props that no record, audit, dial or exit requires, and
  the cat put removes the hat from play after its one job, which strands
  nothing.
- **C2.12 — The hub's live exits.** Hub east opens to `room-1-2-concourse`
  (The Lexicon Dome) and hub north opens to the Rule Machine concourse. The hub
  has four live exits, all to declared rooms, south→ward and west→arrival
  remaining open. Take hub east into the Lexicon Dome, then its ungated east
  exit, to begin the Relay Tower at step 1 below.
- **C2.13 — The Lexicon Dome.** Entering `room-1-2-concourse` resets lives to 3
  under the area change rule and no life is lost here. The room is the word web
  the AI describes as its own way of placing meanings. `***The AI***` waits at the
  densest point. Choosing the numbered menu prompt "What do you think of the
  lower storeys?" selects `topic-ai-lexicon-greeting` with no keyword matching.
  It gives the approved superior line, concedes that the lower storeys still
  form the basis of all computing today and points east. It uses the `once`
  strategy, so later menu picks reach `topic-ai-lexicon-default` in voice. The
  global catch-all `topic-ai-default` is excluded from this area by its
  `isActive` (`entry-interface/npcs.yaml`), so the dome menu offers the greeting
  and this dome-scoped fallback only, and the catch-all's opening-choice line
  is unreachable here (`1-2-concourse/npcs.yaml` authoring, T1). The
  four fixed notes lie in one pile on
  the desk and are examinable
  only: `item-token-note`, `item-neighbour-note`, `item-learned-link-note` and
  `item-follow-note`. They are the AI's annotations about its own representation,
  carry no score, flag, quiz or coverage evidence and cannot be taken. Neither
  dark socket carries an exit, so no unbuilt zone is reachable. There is no duck,
  hazard or gate here. _West_ returns ungated to `room-network-hub` and _east_
  leads ungated to `room-relay-dock` (N6 is not triggered because nothing is
  gated). On the return from the Relay Tower the same two exits run in reverse:
  the loft's gated west port lands in this dome, and its ungated west port then
  returns to the hub.

**Life budget (Relay Tower, steps 1–18):** beats A to C2 cost no life. Entering
the area resets lives to 3. The dock warns of heat before the gallery and the
clock key is waiting there; the hall warns of the dripping lamp and the flaking
labels, with the carry token in the hall and the capacity rule on the mark
racks. A player who takes those countermeasures loses no life in this zone.
The misuse hazards are avoidable and the prologue failure is harmless.
**Whole-game end state:** §8 step 33, with the same live budget as before, since
entering the Boole concourse and then the Boole Study resets lives to 3 and no
Zone B hazard costs a life on the canonical route (§8.2).

1. **`room-relay-dock`.** Enter from the Lexicon Dome's ungated east port. The
   dome is reached from the hub east port (C2.12 and C2.13). The tape carries the heat-haze telegraph `Heat haze off the racks and
faster clicks.` Read it, then take `item-clock-key`. Its brass bow staying
   cool while the racks breathe heat makes it the obvious thing to carry up.
   `west` returns to the Lexicon Dome and `up` leads to the gallery.
2. **Up → `room-switch-gallery` (first entry).** Carrying the clock key prevents
   `hazard-relay-overheat`, whose `when` requires both no `gallery-cooled` and no
   carried key. No life is lost. Talk to `npc-relay-engineer`:
   `topic-engineer-switch-lesson` starts `quiz-relay-prologue`, which passes 2 of
   2, scores 0, costs no life and returns here, with `complete-topic
switch-to-bit`. `topic-engineer-lever-clue` carries the stamped line. The
   training switch is a fixed fixture, not a gate.
3. **USE the clock key on the operating lever here.** The matched `targetedUses`
   row writes `master-set` and `gallery-cooled` in one unscored rehearsal with an
   in-world message. This opens the gallery's `up` arch to the hall.
4. **Up → `room-relay-hall`** (gate `master-set`). Read the floor diagram
   showing five ways out. Take `item-type-legend`, `item-carry-token` and
   `item-boolean-type-tag`. Ask `npc-predecessor` for
   `topic-predecessor-duck-handover`, transferring `item-superposition-duck` as a
   delighted comic beat with no lesson, score or gate. Talk to
   `npc-bin-warden`: `topic-warden-types-lesson` starts `quiz-relay-types` with
   `complete-topic data-types`; `topic-warden-legend-clue` and
   `topic-warden-quest-c1` explain the Boolean link. USE `item-type-legend` on
   `item-bin-rack` → `type-sorted`.
5. **Down → gallery. USE `item-boolean-type-tag` on `item-training-bit-switch`**
   → `boolean-bit-linked`, the C1 quest action in the ancestor room. Solve
   `puzzle-bin-the-values`, which requires both `type-sorted` and
   `boolean-bit-linked`, with `complete-topic data-types` (the quiz pass at
   step 4 already completed the topic and awarded its point there, so the
   puzzle awards its own point without a second completion notice). Return
   `up` to the hall.
6. **North → `room-counting-deck`** (ungated). Carrying the carry token taken in
   the hall prevents `hazard-carry-surge`, whose hall tape telegraph is `A stuck
lamp drips carried ones into a tray.` No life is lost. Talk to
   `npc-carry-surveyor`: `topic-surveyor-conversion-lesson` starts
   `quiz-relay-conversion` with `complete-topic number-conversion`;
   `topic-surveyor-lamp-clue` and `topic-surveyor-quest-c2` explain the integer
   link. Take `item-integer-type-tag`. USE `item-carry-token` on
   `item-carry-lamp` → `counting-done`. The surveyor's C2 quest sends the tag
   back to the hall bins, so the tally sum waits for that link on the way out.
7. **South → hall. East → `room-mark-racks`** (gate `counting-done`). First USE
   `item-integer-type-tag` on `item-bin-rack` in the hall →
   `integer-binary-linked`, which completes `puzzle-tally-the-carries` with
   `complete-topic number-conversion`. Then go east. Take `item-stamp-pad`,
   `item-glyph-tile`, `item-character-code-slip`, `item-colour-code-chip` and the
   capacity rule, which is taken here specifically as the pre-entry
   countermeasure for the vault. Talk to `npc-character-registrar` and
   `npc-mosaic-framer`: their teaching topics start `quiz-relay-characters` and
   `quiz-relay-graphics`, and their clue and quest topics carry the pinned lines.
   USE `item-stamp-pad` on `item-glyph-tile` → `glyphs-verified`; the flag is
   written in the execute phase before the glyph-flake hazard is evaluated, so
   that hazard does not fire. USE `item-glyph-tile` on `item-mosaic-frame` →
   `mosaic-framed`.
8. **West → hall. North → deck.** USE `item-character-code-slip` on
   `item-tally-rod` → C3's `character-code-binary`, and `item-colour-code-chip`
   on `item-tally-rod` → C4's `pixel-colour-binary`, both in the ancestor deck.
   Solve `puzzle-verify-the-glyphs` (`glyphs-verified` plus
   `character-code-binary`) with `complete-topic character-representation`, then
   `puzzle-frame-the-mosaic` (`mosaic-framed` plus `pixel-colour-binary`) with
   `complete-topic graphics-representation` (both topics already completed and
   scored by their quiz passes at step 7, so each puzzle awards its own
   point). If the tile was framed at step 7, the colour
   chip action here completes the frame puzzle and the file-marks puzzle in the
   same turn, awarding the two puzzles' points together.
9. **South → hall. East → racks.** Solve `puzzle-file-the-marks`, which requires
   `glyphs-verified`, `mosaic-framed` and `pixel-colour-binary`, so all three
   mark-racks actions are done, writing `marks-done`. This
   opens the hall's south arch.
10. **South → `room-signal-vault`** (gate `marks-done`). Carrying the capacity
    rule prevents `hazard-bit-rot`, whose hall notice telegraph is `Labels
 flake. Shelf labels must be sealed with the capacity rule.` No life is lost. Take `item-tone-wedge`,
    `item-depth-comparison-card` and `item-capacity-comparison-slip`. Talk to
    `npc-wave-sampler` and `npc-capacity-auditor`: their teaching topics start
    `quiz-relay-sound` and `quiz-relay-capacity`, and their clue topics send the
    two comparison tools back to the ancestor racks. USE `item-tone-wedge` on
    `item-sound-bench` → `wave-sampled`. USE `item-capacity-rule` on
    `item-capacity-ladder` → `capacity-sealed`, the lasting disarm for later
    vault visits.
11. **North → hall. East → racks.** USE `item-depth-comparison-card` on
    `item-glyph-tile` → C5's `bit-depth-sound-image`, and
    `item-capacity-comparison-slip` on `item-mosaic-frame` → C6's
    `storage-units-image`, both in the ancestor racks. With those links set,
    `puzzle-sample-the-wave` (`wave-sampled` plus `bit-depth-sound-image`)
    completes with `complete-topic sound-representation`, and
    `puzzle-climb-the-ladder` (`capacity-sealed` plus `storage-units-image`)
    completes with `complete-topic data-storage-units` (both topics already
    completed and scored by their quiz passes at step 10, so each puzzle
    awards its own point without a second notice). The lift door gate needs
    only `wave-sampled` and
    `capacity-sealed` from step 10, so it can open before these comparison
    actions. The byte-upward multiplier is taught before either is attempted.
    Return west to the hall.
12. **`puzzle-sign-the-signals`** (`wave-sampled` plus `capacity-sealed`) writes
    `signals-done` when a clean sample has been taken and the shelves are
    sealed, and a player who stalls is missing one of those two actions. This
    opens the hall's `in` arch.
13. **In → `room-archive-loft`** (gate `signals-done`). Take `item-bale-cord` and
    `item-ratio-measure`. Talk to `npc-archive-packer`:
    `topic-packer-compression-lesson` starts `quiz-relay-compression` with
    `complete-topic data-compression`, and `topic-packer-press-clue` carries the
    pinned line. USE `item-bale-cord` on `item-bale-press` → `archive-packed`,
    which opens the loft's west port.
14. **Out → hall. South → vault.** USE `item-ratio-measure` on
    `item-capacity-ladder` → C7's `ratio-size-units`, the ratio link to the
    taught capacity chain. Return `north` to the hall and `in` to the loft.
15. **Solve `puzzle-bale-the-archive`** (`archive-packed` plus
    `ratio-size-units`) with `complete-topic data-compression` (the quiz pass at
    step 13 already completed the topic and awarded its point there, so the
    puzzle awards its own point). The west exit itself opened at step 13 when
    the cord was tied.
16. **West → `room-1-2-concourse`** (gate `archive-packed`), then **west →
    `room-network-hub`** (ungated dome exit). Every Relay Tower topic has a
    completion source and the zone can be left cleanly.
17. **All eight Relay Tower `covered` topics are complete.** The whole-game win
    is §8 step 33, once The Boole Study's topic and seven quizzes are also
    complete; continue at §8 step 19.
18. **Life budget.** A player who reads the three pre-entry telegraphs and takes
    the named countermeasures loses zero lives here. `hazard-glyph-flake` and
    `hazard-detention-bell` are fully avoidable misuse traps. A scored quiz
    failure costs one life and returns to `room-relay-hall` with every topic and
    puzzle flag intact, so it is retryable on the spot. The prologue failure is
    harmless.

## 3. Gate conditions and their in-world satisfaction

`room-arrival` east → `room-network-hub`, `room-arrival` south →
`room-assistance-intake`, hub south → `room-assistance-intake` and the hub's
three other exits follow the opening and ward rules recorded in §2.
The east teaching socket leads to the Relay Tower and the north Rule Machine
socket opens the Rule Machine concourse; neither requires `tutorial-complete`.
`tutorial-complete` is a bare world flag stored unprefixed at state level as
`"flags": { "tutorial-complete": true }`, set by `puzzle-calibrate-assistance`
and driving `ward complete`, but gating nothing
([storage-schema.md §3.3](../developer/storage-schema.md#33-invariants)). The hub has
four live exits, all to declared rooms. None of the opening AI
topics sets a gate flag.

| Room exit / gate            | Condition        | Satisfied by               | Two discoverable clues (N6)                |
| --------------------------- | ---------------- | -------------------------- | ------------------------------------------ |
| Arrival south → Intake      | none             | C2.1                       | Arrival prose; `topic-ai-why-here` reply   |
| Hub south → Intake          | none             | C2.1                       | Hub prose; `topic-ai-escape`               |
| Hub east → Lexicon Dome     | none             | C2.12                      | Hub prose; `item-port-label`               |
| Hub north → Concourse       | none             | C2.12                      | Hub prose; THE RULE MACHINE label          |
| Dome `west` → Hub           | none             | C2.13                      | Dome prose; _West_ way-through             |
| Dome `east` → Relay dock    | none             | C2.13                      | Dome prose; slate by the east arch         |
| Gallery `up` → Hall         | `master-set`     | step 3 clock key on lever  | Stamped housing line; engineer lever clue  |
| Hall `east` → Mark racks    | `counting-done`  | step 6 carry token on lamp | Painted route diagram; surveyor lamp line  |
| Hall `south` → Signal vault | `marks-done`     | step 9 sign off            | Painted route diagram; framer file clue    |
| Hall `in` → Archive loft    | `signals-done`   | step 12 sign off           | Painted route diagram; auditor ledger clue |
| Loft `west` → Lexicon Dome  | `archive-packed` | step 13 bale cord on press | Loft press notice; packer press clue       |

The hall's `down` exit and each spoke's single return exit are ungated. The four
Relay Tower gates form an acyclic chain with no cycle and no maze, as recorded
in the Relay Tower rooms and puzzles cards. The three entry hazards are warned
before the threshold and have a pre-entry `has-item` arm as well as their
lasting flag disarm, as recorded in the Relay Tower hazards card.

## 4. Reachability table (opening areas, Assistance Ward and Relay Tower)

This table covers the two opening area cards, the Assistance Ward and the Relay
Tower. Totals are for this slice, not the whole bundle.

| Kind               | Declarations                                                                                                | Reached / triggered at                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------ | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rooms              | 12 in this slice: arrival, network hub, three ward rooms, and the seven Relay Tower rooms from dock to loft | `room-arrival` is the world boot start; hub via its east exit or ward via `room-arrival` south; ward rooms via C2.1 to C2.5; `room-relay-dock` via hub east; gallery via dock `up`; hall via gallery `up` after `master-set`; deck, racks, vault and loft via the four hall arches in §3; each spoke returns to the hall and the loft's gated west port enters the Lexicon Dome (§4.1), whose ungated west port returns to the hub                                                                                                                                                            |
| Exits              | all declared in the four in-scope area cards                                                                | opening and ward gates in §3; the hub's four live exits; dock `west` and `up`; gallery `down` and gated `up`; hall `down` plus four gated arches; each spoke's return; loft `out` and gated `west`                                                                                                                                                                                                                                                                                                                                                                                            |
| Items              | 17 portable and 14 fixed items in the Relay Tower card, plus the opening and ward props                     | each `initialRoom` is on the path. `item-clock-key` is in the dock, `item-carry-token` in the hall and `item-capacity-rule` in the mark racks so each is takeable before its hazard room. The quest tools start with their asking resident and are used in an ancestor room. `item-superposition-duck` starts in the hall and is granted by the predecessor on the duck topic, so the handover and the collection tally agree. `item-paper-tape` is a fixed fixture in the dock so the printed warning can be examined. Fixed fixtures have in-voice refusals and cannot be taken (P-TAKE-01) |
| Collectables       | `item-duck-clive` in the ward and `item-superposition-duck` in the hall                                     | CLIVE is hidden until the practice cabinet opens and counts permanently. The Super(position) Duck is granted by the predecessor as a comedy beat, is collected with `collection: duck`, and carries no course fact, gate, score, quiz or hint target                                                                                                                                                                                                                                                                                                                                          |
| NPC topics         | nine Relay Tower actors with 61 conversation topics                                                         | every teaching resident owns one live quiz handoff and one quest invitation; clue topics reach the byte identical lines; the predecessor owns the duck handover and the comic sans beat; catch-alls carry their actor's room scope and the predecessor's is global (T2, T5). 25 of them are once-only, no-effect, in-room confirmations owned by the relevant actor, selected from the numbered menu after their task is complete and gated only by that task's flag, quiz pass or puzzle solve                                                                                               |
| Quizzes            | eight Relay Tower quizzes plus the ward orientation quiz                                                    | each has a live teaching owner on the path. The prologue is unscored and harmless; the other seven score 1 and return to the hall with progress intact                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Puzzles            | nine Relay Tower puzzles plus the ward root                                                                 | bin, tally, the verify and frame siblings, the file marks sign off, the sample and climb siblings, the sign signals sign off and the bale archive. Every requirement flag has a producing `targetedUses` row or a puzzle onSolve; the graph is acyclic and fully reachable                                                                                                                                                                                                                                                                                                                    |
| Hazard triggers    | five Relay Tower hazards, zero in the ward                                                                  | the three entry traps are prevented on the accepted path by carrying the clock key, carry token and capacity rule. Glyph flake is disarmed in the execute phase before it is evaluated and the cartridge is left unused. Each remains triggerable in an alternate careless state, with one life loss and a return to the hall                                                                                                                                                                                                                                                                 |
| Hint targets       | nine Relay Tower ladders and three ward ladders                                                             | every hint target topic, quiz and puzzle exists on the path. Quest ladders open on `turns-since` or two failed quiz attempts; later rungs use `hints-shown:<sequenceId>` incrementing values; cooldown 2, no penalty                                                                                                                                                                                                                                                                                                                                                                          |
| Conversation nodes | the opening and ward nodes                                                                                  | the Relay Tower uses `actorstate-ready` with no conversation nodes, so no node gates a teaching beat                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

### 4.1 Reachability proof for the Lexicon Dome (`area-1-2-concourse`)

| Kind            | Declarations                                                                                                | Reached / triggered at                                                                                                                                                                                                                                                                                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rooms           | one, `room-1-2-concourse`, the starting room of its own area                                                | entered east from `room-network-hub`, east from it into `room-relay-dock`, and west from `room-archive-loft` after `archive-packed`                                                                                                                                                                                                                                         |
| Exits           | `west → room-network-hub`, `east → room-relay-dock`, both ungated                                           | C2.13 on the outward path; step 16 on the return. Both are open on first entry and on every return, so neither direction can soft-lock. The two dark sockets declare no exit and reach no unbuilt zone                                                                                                                                                                      |
| Items           | four fixed fixtures: `item-token-note`, `item-neighbour-note`, `item-learned-link-note`, `item-follow-note` | all four start in `room-1-2-concourse` on the desk in one pile and are examinable via their ratified aliases. The top sheet is named **token note** in the room prose, giving the player a discoverable noun, since `look` prints no item list. None is portable, none carries a flag, `useText`, `targetedUses`, score or collection, so none can be lost or block a route |
| NPC topics      | one, `topic-ai-lexicon-greeting`, bound to `npc-the-ai`                                                     | selected from the numbered menu by the prompt "What do you think of the lower storeys?" (match kind `ask`, empty `objectIds`, not keyword matching). Active only in `room-1-2-concourse`. `once` stops replay on later transits. Other menu picks reach the dome scoped `topic-ai-lexicon-default`. It owns no quiz, puzzle, flag, gate or teaching beat                    |
| Quizzes         | none                                                                                                        | no question ID or assessment object exists here; the Relay Tower's eight quizzes are unchanged and their failures still return to `room-relay-hall`                                                                                                                                                                                                                         |
| Puzzles         | none                                                                                                        | no PDG node or flag; the Relay Tower's nine puzzle goals and the ward's calibration puzzle keep their IDs, requirements and edges                                                                                                                                                                                                                                           |
| Hazard triggers | none                                                                                                        | no life loss, no hazard and no duck; entering the area resets lives to 3                                                                                                                                                                                                                                                                                                    |
| Hint targets    | none                                                                                                        | no ladder is needed because there is no puzzle or quiz here                                                                                                                                                                                                                                                                                                                 |

The dome adds no completion source, score or `covered` topic. Its twelve IDs and
aliases were ratified under D2. The path through it is neutral: inward is hub to
dome to dock, outward is loft to dome to hub, hub east is ungated, and the loft
west exit is gated by `archive-packed`. No dependency in the area creates a
soft-lock or an unreachable option.

## 5. Per-topic evidence completion

The opening areas add no teaching evidence: `room-arrival` is the opening premise beat,
the opening AI topics are flavour only and the hub is navigation-only with
`topicIds: []`. The Ward supplies real practice only for `tutorial-mechanics`,
which is non-assessed and outside the win set.
Each Relay Tower `covered` topic below has a teaching beat, a retrieval beat and
an application beat, except the awareness prologue.

- `switch-to-bit` — teaching: the engineer's gallery rack and switch lesson;
  retrieval: `quiz-relay-prologue`. Awareness depth only, no scored puzzle.
- `data-types` — teaching: the five bins and bin warden; retrieval:
  `quiz-relay-types`; application: `puzzle-bin-the-values`.
- `number-conversion` — teaching: the carry lamp, tally rod and surveyor;
  retrieval: `quiz-relay-conversion`; application: `puzzle-tally-the-carries`.
- `character-representation` — teaching: the glyph tile and registrar;
  retrieval: `quiz-relay-characters`; application: `puzzle-verify-the-glyphs`
  and the `puzzle-file-the-marks` sign off.
- `graphics-representation` — teaching: the mosaic frame and framer;
  retrieval: `quiz-relay-graphics`; application: `puzzle-frame-the-mosaic`.
- `sound-representation` — teaching: the sound bench and sampler; retrieval:
  `quiz-relay-sound`; application: `puzzle-sample-the-wave` and the
  `puzzle-sign-the-signals` sign off.
- `data-storage-units` — teaching: the capacity ladder and auditor; retrieval:
  `quiz-relay-capacity`; application: `puzzle-climb-the-ladder`.
- `data-compression` — teaching: the bale press and packer; retrieval:
  `quiz-relay-compression`; application: `puzzle-bale-the-archive`.

## 6. Trace invariants

These cross-artefact rules hold across the accepted cards and this trace.

1. Every requirement flag has a producing card. The sign offs are produced by
   their puzzles and the fixture flags by `targetedUses` rows.
2. Each entry hazard carries both a `flag-set` disarm and a `has-item` arm. Its
   telegraph sits before the threshold and its countermeasure starts on the near
   side. The accepted path loses no life.
3. Quest ladders open on an `any` of `turns-since` and two failed quiz attempts.
   Later rungs use `hints-shown` sequence counters that increment by one.
4. Sign off ladders target the same topic IDs as their puzzles and open on
   `turns-since` only.
5. IDs are unique and aliases follow the scoped identity rule
   ([application-and-ui.md §5.2](../developer/application-and-ui.md#52-verb-table-and-handler-signature)).
   The short form `warden` is not used in this area. The bare form `registrar`
   belongs to `npc-character-registrar` here.
6. The capacity mnemonic is a pinned string. The 1024 multiplier is taught only
   from the byte upward.
7. Shift and underflow effects stay qualitative.
8. The hub has five live exits, all to declared rooms.
9. The Lexicon Dome is navigation only. It adds one room, two ungated exits and
   four fixed note fixtures. No score, flag, gate, quiz, puzzle, hazard, duck or
   `covered` topic is introduced, and the two dark sockets have no exits. The
   hub east exit is ungated and the loft west gate `archive-packed` opens into
   the dome.

## 7. Verdict

The accepted set is the six Relay Tower card kinds under
`docs/content/1-2-1-data-representation/`, the network hub card, the two Lexicon
Dome cards under `docs/content/1-2-concourse/`, the three cross-area retarget
edits and this trace. Every declared room, exit, item, NPC topic, quiz, puzzle,
hazard trigger and hint target is reachable or triggerable. The ordered path runs
from the world boot start to `game-won` with no soft-lock or unreachable option,
through the dome in both directions under §4.1. All eight Relay Tower topics have
teaching, retrieval and application evidence and their completion sources on the
path.

**Final whole-game verdict.** The nine `covered` topics have completion
sources on the combined path from `room-arrival` through the ward, the Relay
Tower and The Boole Study to the compound-rows quiz pass at §8 step 33.
No covered topic lacks evidence or a reachable completion, and the win set can be
completed without losing a life on the accepted paths. §8.6 records the Zone B
verdict and the win-point ordering.

## 8. Zone B — The Boole Study (1.6.1 logical operators): the trace extension

Zone B's cards are `docs/content/1-6-concourse/rooms.yaml` and the six cards under
`docs/content/1-6-logical-operators/`, plus the `network-hub` `in` exit amendment.
The pinned design lives in their `authoring:` records. The area's `startRoomId` is
`room-entrance-hall`. The concourse is navigation-only, and `in` from the hub with
`out` back keeps the approach planar (user requirement, 2026-12-05); `up` and
`down` exist only inside the house.

### 8.1 Zone B win-set contribution and completion sources

Zone B contributes one topic, `logical-operators` (1.6.1, L1706–1770: truth
tables for AND, OR, NOT and XOR, Boolean notation, Boolean algebra history,
solving problems). Every Boole puzzle's onSolve and every Boole quiz's onPass
carries `complete-topic logical-operators`, so the topic completes at the first
trial. The win check also requires every covered-topic quiz with questions
passed, so the winning run passes all seven Boole quizzes (24 questions: 3, 3, 3,
3, 3, 4, 5; pass marks 2, 2, 2, 2, 2, 3, 3). The `logical-operators` entry is
declared `covered` with evidence and `maxScore: 19`, matching the 11 puzzle plus
8 quiz points.

**Win point.** The compound-rows quiz is the last win-set quiz on this order: the
prompt press and the confession come first, and `quiz-compound-rows` at step 33
triggers `game-won` with the full 19 points. This keeps every entity reachable
before the end state, because `application-and-ui.md` §12 suppresses commands
after `game-won`. The press puzzle's own 2 points are earned at step 28, so the
score is 18 there and 19 at the win.

The system-prompt beat frames `ai-ethics-and-implications` (in progress,
`maxScore 0`) and is not in the win set.

### 8.2 Ordered path, continued from step 18 (steps 19–33)

Life arithmetic: entering `area-1-6-concourse`, then
`area-1-6-logical-operators`, each resets lives to 3 (area change). No hazard
costs a life on this route: the valve key is carried before the back stairs are
climbed, the kitchen bell is never rung, and the rubbish chute is lashed with the
tea towel before it is looked into, or not looked into at all. **End state: 3 of
3 lives.**

- **19 — Hub hand-off.** From `room-network-hub`, `in` → `room-1-6-concourse`
  (area change; lives reset). The Garden Gate: the walled front garden, wet
  gravel, box hedges clipped into a Venn of circles, four iron operator marks
  on the gate, warm windows and the wrong-beat pendulum heard through the wall.
  `out` is the way back and `north` enters the house. No cast, item, topic or
  score.
- **20 — North → `room-entrance-hall`** (area change into Zone B; lives reset;
  the area's `startRoomId`). The grand hall: the Boole portrait and its plaque,
  the pendulum clock, the Welsh blanket on the settle. Talk to `npc-boole` (his
  default topics). Four exits: south to the Garden Gate, north to the study, up
  to the back stairs, down to the servants' hall. No gate.
- **21 — Down → `room-servants-hall`.** AND and OR. **TAKE the valve key** and
  **the tea towel**. Ask **`topic-and-trial-clue`**, then **USE left bell
  cord**, **USE right bell cord** → `puzzle-and-trial` onSolve
  (`item-sigil-dot`, `and-recruited`, `actorstate-and-recruited`);
  **`topic-and-quiz`** → **`quiz-and`** (3 q) → pass. Ask
  **`topic-or-trial-clue`**; **USE a burner** → `or-burner-lit`;
  **`topic-or-tea-order`** → `or-order-given` → `puzzle-or-trial` onSolve
  (`item-sigil-plus`, `or-recruited`); **`quiz-or`** (3 q) → pass. **PUT AND
  portrait in AND frame**; **PUT OR portrait in OR frame**. Do not ring the
  hand bell: `hazard-pop-quiz` triggers on it.
  **Optional, the rubbish chute:** the chute is set in the servants' hall wall.
  **USE tea towel on chute** → `chute-lashed`, which disarms the fall. Looking
  in without lashing (`look in chute` or `use chute`) → `hazard-rubbish-chute`,
  one life and a return to the entrance hall, once only. Putting any carried
  item in destroys it (`/dev/null`), but items still needed by an unsolved
  puzzle, an unpassed win-gating quiz or an exit whose target room still needs a
  producer are refused. Putting the Comic Sans cartridge from the Relay Hall in
  instead destroys it and grants one life.
- **22 — Up → hall; up → `room-back-stairs`.** Carrying the valve key, so
  `hazard-boiler-overheat` does not fire on entry (its `has-item` arm). Ask
  **`topic-not-trial-clue`** and **`topic-xor-trial-clue`** before their trials.
  **USE valve key on brass valve** → `boiler-cooled`, the lasting disarm.
  **USE the sign** → `not-sign-turned`; **`topic-not-door-closed`** →
  `not-door-asked` → `puzzle-not-trial` onSolve (`item-sigil-negation`,
  `not-recruited`); **`quiz-not`** (3 q) → pass. **TAKE soup** →
  `xor-one-dish`; **`topic-xor-one-course`** → `xor-choice-said` →
  `puzzle-xor-trial` onSolve (`item-sigil-xor`, `xor-recruited`);
  **`quiz-xor`** (3 q) → pass. **PUT XOR portrait in XOR frame**; **PUT NOT
  portrait in NOT frame** → all four hung → `puzzle-operator-portraits`
  onSolve → `portraits-matched`.
- **23 — Down → hall; north → `room-boole-study`.** The truth table is the
  teaching beat: the four tables with `A . B`, `A + B`, `NOT A` and `A ⊕ B`.
  **TAKE the black seal.** **Down to the servants' hall** and **SHOW black seal
  to AND** (the show topic is scoped there, and AND is recruited) →
  `testimony-liar-named` → `puzzle-testimony-table` onSolve → `dinner-settled`.
  Return **up to the hall, north to the study** and talk to Boole (`in-room`
  scope): `topic-boole-testimony-quiz` → **`quiz-testimony`** (3 q) → pass.
- **24 — Candles and dial.** **USE spill on candles 00, 01 and 11** (use the
  snuffer on 10 if it was lit) → `candle-00-lit`, `candle-01-lit`,
  `candle-11-lit`; **USE check dial** → `compound-rows-lit` →
  `puzzle-compound-rows` onSolve → `table-tested`. The compound-rows quiz waits
  until after the press.
- **25 — North → `room-notation-cabinet`** (gate: two sigils, satisfied by the
  four held). **USE each sigil on the notation press** → the four stamps →
  `puzzle-stamp-notation` onSolve → `notation-mastered`.
- **26 — South to the study, south to the hall, down to the servants' hall,
  east → `room-pantry`.** **USE lever A**, leave lever B, **USE check plate** →
  `pantry-row-set` → `puzzle-pantry-row` onSolve → `pantry-open`. A wrong row is
  refused and springs both levers, so the attempt repeats.
- **27 — Back to the hall, north to the study, north to the cabinet, north →
  `room-prompt-press`** (gate: four sigils). Talk to Boole here:
  `topic-boole-final-exam` (the four operator quizzes passed) →
  **`quiz-final-press`** (5 q) → pass → `final-exam-passed`. No win yet:
  `quiz-compound-rows` is still unpassed.
- **28 — The press.** **USE press handle on prompt press** (the six records
  hold: `notation-mastered`, `final-exam-passed`, `dinner-settled`,
  `pantry-open`, `portraits-matched`, `table-tested`; the testimony quiz is
  passed since step 23) → `press-warmed` →
  `puzzle-press-system-prompt` onSolve → `boole-unmasked`, `study-settled`,
  `actorstate-boole-caught`, `item-boole-system-prompt` granted, the prompt
  printed and the system-prompt beat read (score 18).
- **29–31 — Confession.** Talk to `npc-boole` → `topic-boole-confession` (once;
  enters `node-boole-confession`) → `topic-boole-prompt-defined` (the first
  answer still opens "Great question." and sets `actorstate-boole-unmasked`)
  → `topic-boole-who-was-boole` (the exact biography; the slop drops) →
  `topic-boole-what-now` (plain and final; sets `actorstate-boole-gone` and
  exits the node).
- **32 — The household settles.** Travel to the servants' hall for
  `topic-and-settled` and `topic-or-settled`, then to the back stairs for
  `topic-xor-settled` (which repeats the biography in every run) and
  `topic-not-settled`. Each is gated on `study-settled` and the gone state,
  and each shows the household's relief at its determinism.
- **33 — Back stairs. SHOW negation sigil to NOT** → `topic-not-compound-quiz`
  (gated on `actorstate-boole-gone`, so it opens only after the confession) →
  **`quiz-compound-rows`** (4 q) → pass. The quiz's onPass delivers the done
  line and restores `actorstate-not-settled`, so NOT's settled presentation
  survives the quiz reset. All seven win-set quizzes are passed and every
  covered topic is complete → **`game-won`**, final score 19. End state: won,
  3 of 3 lives.

### 8.3 Gate conditions and their in-world satisfaction

| Gate                     | Condition                                                              | Satisfied at                                                    |
| ------------------------ | ---------------------------------------------------------------------- | --------------------------------------------------------------- |
| Hub `in` → concourse     | none                                                                   | step 19                                                         |
| Concourse `north` → hall | none                                                                   | step 20                                                         |
| Hall's four exits        | none                                                                   | steps 21–23                                                     |
| Study `north` → cabinet  | `has-item` for any two of the four sigils                              | step 25 (all four held since 21–22)                             |
| Cabinet `north` → press  | `has-item` for all four sigils                                         | step 27                                                         |
| Seal show                | `in-room: room-servants-hall` (AND recruited)                          | step 23                                                         |
| Testimony solve          | `testimony-liar-named` AND `and-recruited`                             | step 23 (AND recruited at 21)                                   |
| Compound solve           | `compound-rows-lit` AND AND, OR and NOT recruited                      | step 24 (all recruited by 22)                                   |
| Press handle             | the six records AND `quiz-passed:quiz-testimony`                       | step 28 (records by 22–27, quiz at 23)                          |
| Press puzzle             | `press-warmed` AND the six records                                     | step 28                                                         |
| Confession entry         | `boole-unmasked` and `in-room room-prompt-press`                       | step 29                                                         |
| Confession               | `boole-unmasked`, then the node's ordered gates                        | steps 29–31                                                     |
| Settled lines            | `study-settled` AND `actorstate-boole-gone`                            | step 32                                                         |
| Compound quiz            | NOT trial, `table-tested`, the negation sigil, `actorstate-boole-gone` | step 33                                                         |
| Chute fall               | `on-item-used item-rubbish-chute` AND `not chute-lashed`               | avoided at step 21 (not looked in) or disarmed by the tea towel |

The two hazards against the route: `hazard-boiler-overheat` (`on-room-enter`,
unless `boiler-cooled` or carrying the valve key) never fires, because the key is
carried at step 22 and the valve then sets `boiler-cooled`; `hazard-pop-quiz`
(`on-item-used` of the hand bell, unless `pop-quiz-muffled`) never fires,
because the bell is never rung, and the tea towel could muzzle it. The third,
`hazard-rubbish-chute` (`on-item-used` of the chute, unless `chute-lashed`),
never fires on the route, because the chute is not looked into, and the tea
towel disarms it if it is.

### 8.4 Reachability table (Zone B)

Every declared entity is reachable or triggerable before the end state.

| Entity                                                                                                                                                                   | Covered at                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `room-1-6-concourse`                                                                                                                                                     | step 19                                                                                                                     |
| The seven Zone B rooms (`room-entrance-hall` as `startRoomId`, the study, servants' hall, pantry, back stairs, notation cabinet, prompt press)                           | steps 20–33                                                                                                                 |
| 62 items: hall 3, study 13, servants' hall 17, back stairs 15, pantry 5, cabinet 3, press 4 plus the goose inside the ornament box and the prompt sheet inside the press | examined, taken or used at the covering steps; the duck is `item-wooden-goose`, revealed from the ornament box in the study |
| `npc-boole` (14 topics) and `node-boole-confession` (4 topics)                                                                                                           | steps 20, 23, 27, 29–31; the incidental hall and study topics at steps 20–23                                                |
| `npc-and-operator` (6 topics) and `npc-or-operator` (9)                                                                                                                  | steps 21, 23, 32                                                                                                            |
| `npc-xor-operator` (9 topics) and `npc-not-operator` (9)                                                                                                                 | steps 22, 32, 33                                                                                                            |
| Seven quizzes, 24 questions                                                                                                                                              | steps 21, 22, 23, 27, 33                                                                                                    |
| Ten puzzles                                                                                                                                                              | steps 21–28                                                                                                                 |
| Three hazard triggers                                                                                                                                                    | steps 21–22 (all avoided; the chute is optional)                                                                            |
| Ten hint ladders                                                                                                                                                         | every target is step-covered: trial ladders 21–22, stamp 25, testimony 23, pantry 26, portraits 22, compound 24, press 28   |
| All 16 exits in the extension (hub 1, concourse 2, Zone B 13)                                                                                                            | steps 19–33                                                                                                                 |

### 8.5 Per-topic evidence completion (Zone B)

| Spec topic                              | References                                                                                                                   | Evidence on the path                                                                                                                                                                                          |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `logical-operators` (1.6.1; L1706–1770) | truth tables for AND, OR, NOT and XOR (L1712–1760); notation `A . B`, `A + B`, `A ⊕ B`; Boolean algebra history (L1762–1770) | taught in the study's truth table (step 23) and the operators' trial clues; retrieved in seven quizzes (24 questions, steps 21–33); applied in ten puzzles; completed by every puzzle onSolve and quiz onPass |

### 8.6 Zone B verdict

**PASS (2026-12-06).** The thin-card design review and the full prose review were
run by `content-critic` (V4, N2, N6, N7, D3) and `pck-reviewer` (PCK accuracy,
scope, terminology, load, distractors, objectives and teaching) after
`content:validate` passed with zero findings. Every finding was routed to the
owning writer and closed. The first V4 trace review found the win-point ordering
(commands are suppressed after `game-won`) and the ordered-path gaps; this
section is the corrected trace: the compound-rows quiz is the last win-set quiz,
after the press and the confession, so every entity is reachable before the end
state. A second review round found that the quiz's done topic was unselectable
after the win and that the quiz reset NOT's settled state. The done line is now
delivered in the quiz onPass, the topic is removed, the quiz restores
`actorstate-not-settled`, and it is gated on `actorstate-boole-gone`, so it can
only run after the confession. A third round found a soft-lock: the testimony
quiz was gated on `not boole-unmasked`, which the press sets, so solving the
press first made the win unreachable. The testimony topics no longer carry that
gate, the confession entry is scoped to the press, and the node split keeps the
overlap proof clean. The press handle now also requires
`quiz-passed:quiz-testimony`, so the quiz is always taken before the press and
its actor reset cannot undo the unmasked or gone state. The extension names and reaches every room, exit,
item, NPC topic, quiz, puzzle, hazard trigger and hint target. No gate creates a
soft-lock: the sigils are never consumed, the candles are reversible, the levers
reset, and every requirement has a producer. W6 remains: the content-handoff
fixtures expect 27 cards and must be reconciled after the catalogues are
regenerated, and the interaction graph is regenerated.

**Post-acceptance slices (2026-12-06/07).** After this trace was accepted, the
area gained incidental enrichment (coal-fire and waste-paper-basket fixtures,
Boole's clock, fire and ornament-box topics) and the rubbish chute (item,
fall hazard, tea-towel disarm, destructive put, Comic Sans life reward). The
chute's destructive put went through three V4 review rounds, all fixed and
re-reviewed, which hardened the engine's item protection: it now closes over
puzzle requirements, win-gating quizzes and exits into unvisited or still-needed
rooms. The reachability counts above are updated to the current cards. These
slices add no win-set change: the score stays 19 and the win path is unchanged.
