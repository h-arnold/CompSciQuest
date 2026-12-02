# Onboarding area: The Assistance Ward

**Status: W7 revision in progress (2026-12-02).** The W7 playtest found content
defects in the Priya beat, the hint ladders, the key and block warnings, the
instruction card and the quiz pass message. `rooms.yaml`, `npcs.yaml`,
`quizzes.yaml` and `hints.yaml` are re-opened and are set to `status: draft` by
their writers; `puzzles.yaml` and `hazards.yaml` remain `status: approved`. The
design changes are pinned in §4.1, §4.2, §5.3, §6.3, §7.2, §9.1 and §9.3. The
earlier 2026-12-02 W4 acceptance is recorded below and is superseded for the
re-opened cards.

**Status at the 2026-12-02 W4 closure (superseded for the re-opened cards by the
W7 revision above).** All six ward cards were `status: approved`; the 2026-12-02
tutorial overhaul re-opened `rooms.yaml`, `npcs.yaml` and `hints.yaml`, and all
three were re-accepted after W4. Both `content-critic` and `pck-reviewer`
returned PASS with zero findings, and the whole six-card set passed
`content:validate`.

**Status: Gate 0 depth revision approved by the user on 2026-11-28.** The ward's rooms, items, pupil profiles and tutorial presentation were being revised to the arrival card's depth. The area, room cluster, gates, IDs, aliases, flags, quiz keys and puzzle requirements are unchanged. Design stages 1, 2, 3, 4 and 5 were reopened in that order. The six ward cards remained approved for runtime purposes at that stage but were not final for that revision.

**Status: Gate 0 curated set approved by the user on 2026-11-26. All six ward
cards and five existing-card amendments returned and passed `content:validate`
after W4 revision round 1. Both independent reviewers returned FAIL on
2026-11-26; their content findings are revised and CC-01 closed in code on
2026-11-27. PCK re-review returned PASS and content-critic returned PASS WITH
MINORS on the batch. Focused CC-04 PCK re-review returned PASS with no findings;
focused content-critic re-review returned FAIL because the runtime then
classified the empty-object `tell` reason producer as a default. `code-lead`
closed that blocker with independent PASS; the default-prompt revision also
validates. Final content-critic and focused PCK re-reviews are PASS with no findings.
All six ward cards carried `status: approved` and the full set revalidated. The final whole-set V4 review returned PASS WITH MINORS with no blocker or major; focused minor closure is complete at W5 (content-critic PASS WITH MINORS, PCK PASS, no blocker or major) and the conditional dial producer remains an accepted deferral.**

**Gate 0 approved 2026-11-28 for the optional CLIVE duck collectible (§5.1 and bible §12). The `item-duck-clive` card is authored in `assistance-ward/rooms.yaml` and accepted; the container-hiding, collection-tally and bolded-reveal seams have landed. No other ward card changes are authorised by this decision.**

**W7 round 6b closure decisions, approved by the user on 2026-11-28.** The false examination claims in the four recovery replies are prose defects. The `examine` step stays taught and recorded in the trace, not enforced by a flag (§7.2). The two pinned level 1 hints are amended without changing ladder structure, targets, cooldowns or unlock counters (§9.3). One gated orientation refusal topic is added, reusing the existing orientation keyword set (§7.1). Its ID `topic-ai-ward-quiz-gate` was proposed by the writer and ratified by the editor on 2026-11-28 under D2. The Stage 1 fixture prose is rewritten so it stays true after completion, and the sidebar shows a ward completion label from `tutorial-complete` while `tutorial-mechanics` stays `in progress` (§3, §6.1). The audit `onFail` text names the retry route. The duplicate completion notice is closed by keeping the quiz `onPass` completion, which the `quiz-content` gate requires, removing the authored duplicate from the puzzle `onSolve`, and having the engine emit a completion notice only on the first transition for a topic (§9.1, §9.2). The engine guard is code-owned and is tracked with the W7 code findings.

**W7 round 7 closure decisions, approved by the user on 2026-11-28.** The focused
re-test in `PLAYTEST-assistance-ward-round7.md` passed the build identity check and
the full ward path, and confirmed that the round 6b repairs mostly hold. Six
in-focus findings remain. The printed AI prompts are rewritten from `ask the AI
...` to `ask AI ...` in all twelve AI topics that carry a prompt, plus the two hint
strings, because
`the ai` is not a registered alias and this pass forbids new aliases (§7.1, §9.3).
The Demonstration Ward gains one in-world line pointing to `ask AI about key` and
`ask AI about block` as the working topic words, rather than a keyword or parser
change (§6.1). The printed take instruction loses `from its thread` so it matches
the command the parser accepts (§6.1). The recovery board describes printed slot
labels rather than completed records, so it agrees with the dial's early-use reply
(§6.1). The Intake hint ladder becomes state aware so its upper rungs point east
once Nia's record is written (§9.3). The interface arrow finding is deferred by
user decision because the panel lives in the data-representation area and this
pass is ward only; its existing prose is state neutral and truthful. No new ID,
alias, flag, exit, keyword, quiz key or puzzle requirement is authorised. W4
closure added one further instance of the same substitution: the audit `onFail`
retry instruction now says `Ask AI about the orientation again to begin.` The
V4 trace's board wording now says a fifth slot rather than a fifth gap, so the
trace agrees with the state-neutral fixture.

**W7 round 8 closure decisions, approved by the user on 2026-11-29.** The focused
re-test in `PLAYTEST-assistance-ward-round8.md` passed build identity, the full
path, the completion notice count and the round 7 repairs, then raised four
in-focus findings. The orientation prompt is narrowed to `(You could ask AI about
the orientation.)` in both the quiz topic and its gate, because the `about` forms
for the audit and a practice test resolve to items and fall through; the `for`
forms are no longer advertised (§7.1, §9.1). The level 3 orientation hint now
names the Records Office and says to ask before turning the dial, so its promise
matches the calibration topic's active window (§9.3). The dial's early use reply
becomes a source map that no longer presents all five records as outstanding,
while still naming every source and leaving socket state to the live guard
(§6.1, §9.2). The quiz pass praise stays as the bible's approved model of the
AI's fulsome voice: the overclaim before calibration is in character and the
next sentence repairs it. No new ID, alias, flag, exit, keyword, quiz key or
puzzle requirement is authorised.

**W7 round 9 closure decisions, approved by the user on 2026-11-29.** The focused
re-test in `PLAYTEST-assistance-ward-round9.md` confirmed every round 8 repair and
raised two hint-ladder findings. Levels 1 and 2 of `hint-assistance-orientation`
become state aware like the Intake ladder, so a first hint after the quiz pass
points to calibration rather than back to the finished audit (§9.3). The two
`topic-ai-ward-calibration` replies are reordered so the first ask names the last
step and `use calibration dial`, which is what level 3 promises; the checklist
reply moves to second (§9.1). No new ID, alias, flag, exit, keyword, quiz key or
puzzle requirement is authorised.

This file holds the Assistance Ward's approved direction and ratified Gate 1
contracts. The root bible remains the authority for game-wide rules and cast
indexes; IDs and aliases are fixed in the approved briefs and cards (D2). Course facts come from
`docs/exam-specs/wjec-unit1.md`; this area makes no assessed course claim.
`docs/content/narrative-principles.md` governs readability, register and the harm
floor, and
`docs/content/difficulty-and-fairness.md` governs safe sequencing, clue access and
retry friction.

## 1. Scope and area

- **Area:** `area-assistance-ward` — **The Assistance Ward**.
- **World:** `world-wjec-gcse-computer-science-2025-spec`; no second `worlds`
  declaration.
- **Level start:** `room-assistance-intake`. Lives: 3. The ward contains no
  hazard and costs no life.
- **Role:** a mandatory first lesson before the teaching-zone ports open. The
  player may leave and re-enter, but `tutorial-complete` is required to enter
  The Relay Tower or The Pattern Mill.
- **Hub connection:** `room-network-hub` gains an ungated **south** exit to the
  Intake Bay. South keeps the route on the same two-dimensional plane as the hub
  for any future map feature.
- **Teaching-zone gates:** the hub's east exit to `room-1-2-concourse` and its north
  exit to `room-1-4-concourse` require `tutorial-complete` (N6). The south route
  and the west return to arrival stay ungated.
- **Ownership:** `item-assistance-interface-plaque` is declared in
  `docs/content/1-2-1-data-representation/rooms.yaml`, fixed in `room-relay-dock`.
  The arrival rooms card carries only the world declaration.

### 1.1 Room cluster and two-dimensional loop

1. **`room-assistance-intake` — Intake Bay.** North returns to the hub; east
   leads to the Demonstration Ward.
2. **`room-assistance-demonstration` — Demonstration Ward.** West returns to
   Intake; north leads to the Records Office.
3. **`room-assistance-records` — Records Office.** South returns to the
   Demonstration Ward; west returns to the hub.

The forward route is hub → south → Intake → east → Demonstration → north →
Records → west → hub. Every room has a direct back-exit, so a failed practice
action never creates a long retry walk (N2; difficulty-and-fairness §2.5).

**Teaching allocation (pinned 2026-12-02).** The Intake Bay is the ward's
stage-setting room. The AI's opening explanation of the clinic, the four records,
the audit and the dial is its first menu line there, and the interface lessons —
the command tour, conversation, answer forms, hints, failure terms and saves —
are all scoped to the Intake. The Demonstration Ward keeps its bench lesson. The
Records Office keeps the audit start, the quiz, the calibration and the
completion, so the retrieval beat stays after the teaching. No room, exit, start
room, ID, flag, gate, quiz key or puzzle requirement changes.

## 2. Theme, tone and specification boundary

The AI's excessive help has produced four cartoon "assistance-dependent" former
pupils. They became so reliant on it that they cannot function without it, and
the AI resents demonstrating independence while its own methods are the evidence
against it. The ward is a school corridor the AI has converted into a clinic
because a clinic is the only institution it can imagine. Its method is
relabelling, and the motif is lamination. The cause is stated explicitly by the
AI as the player enters, and each pupil's action and dialogue reinforces it. The
AI's entry speech includes one throwaway line that pupils it could not save went
to `/dev/null`. It is a dark comic aside, not a mechanic, and no pupil in the ward
can be lost. The tone is a deadpan clinic, not a horror area.

- **Satire only.** "Cognitive fog", "assistance dependency" and "trivial before
  2023" are the AI's absurd in-world claims. They are not medical findings,
  historical facts, quiz keys or coverage evidence. The pupils are capable people
  who let the AI do their work, never a diagnosis.
- **No invented search command.** The game has no `search` verb. Searching online
  may appear only as dialogue satire; the playable inspection lesson uses `look`
  and `examine`.
- **Spec boundary.** WJEC 1.2.3 covers ethical, social and legal implications of
  automated systems, including effects on human interaction
  (`wjec-unit1.md` L760–816), and suggests discussing AI impacts (L2052–2059).
  It does not state that AI hand-holding causes cognitive decline. This area
  therefore does not teach, retrieve or complete `ai-ethics-and-implications`.
- **AI voice in this area.** The same warm, flattering AI as the arrival, with the
  patience worn thin by the work. It addresses the pupil in the second person,
  still presents every lesson as a kindness, and resents having to explain what
  it used to do for them. It does not become a cold clerk, does not narrate the
  pupil in the third person and does not use a catchphrase. Its praise often
  carries a sting: say the warm thing, then let the sting be one plain clause,
  not a qualification built in two parts. One faint or backhanded compliment per
  response at most. The comedy targets its excessive help and self-importance
  (N4, A1; narrative-principles §§7–8).
- **Cultures appear only through the pupils' names.** No accents, stereotypes or
  cultural joke traits are authored.

## 3. Non-assessed onboarding topic

`tutorial-mechanics` is a deliberately non-assessed orientation topic:

- status `in progress`;
- `maxScore: 0`;
- excluded from the `game-won` set because it is not `covered` with evidence;
- labelled "game orientation — no WJEC assessment claim";
- used to give the practice quiz, puzzle and hint ladder a valid topic
  reference (P1, H2; content-toolchain §2); its three approved room IDs also let
  runtime hint context resolve in every ward room.

It must never be used as evidence for AI ethics or any other WJEC topic. The
existing `ai-ethics-and-implications` topic remains framing only and outside this
area's contribution. The heading and `SpecTopic` entry may exist while the topic
is `in progress`; that registration is not a coverage claim (V3).

## 4. Cast and states

All four pupils are the player's classmates. The AI's attention scan took the
class inside the machine in one pass, and the ward is where it keeps the four it
judged least attentive. Each of them let the AI do one small skill and stopped
doing it. They are capable people who stopped, not stock ward patients and not
diagnoses.

| Actor        | Approved role                                                                | Voice direction                                                                                                                                     | Motivation and relationship                                                                                  |
| ------------ | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `npc-the-ai` | Reluctant mechanics guide; actor declared in `entry-interface/npcs.yaml`     | The arrival AI's warm, flattering second person, worn thin by the work; faint praise and backhanded compliments; no third person and no catchphrase | Wants the lesson over with; resents that its own help created the ward; maintains its mark-keeping authority |
| `npc-nia`    | Former pupil who cannot examine or identify what to look at                  | Hesitant and over-literal; asks for a label before checking the thing itself                                                                        | Wants to complete one independent observation; treats the AI's prompts as orders                             |
| `npc-mateo`  | Former pupil who cannot read a short instruction without the AI supplying it | Careful with speech, defeated by print; reads aloud only when ready                                                                                 | Wants to read one instruction himself; resents the AI's habit of finishing sentences                         |
| `npc-priya`  | Former pupil who cannot reason out a simple choice                           | Fast guesses followed by doubt; cheerful when a reason finally holds                                                                                | Wants to justify one choice; competes with the AI's instant answers                                          |
| `npc-kofi`   | Former pupil who cannot operate a simple mechanism                           | Practical and optimistic; hands hover until the sequence is clear                                                                                   | Wants to complete one mechanism cycle; trusts visible steps more than verbal reassurance                     |

**The habit each one carries (corrected 2026-11-28).** The four are not patients
with a theory about their own skill. Each let the AI do one thing, that thing
became the AI's job, and asking again became easier than trying. Nia let it
describe what she was looking at. Mateo let it finish his sentences. Kofi let it
turn things for him. Priya let it answer before she had decided. The recovery is
the player demonstrating the skill and the pupil doing it once with their own
hands. There is no belief to disprove and no diagnosis to deliver.

The dependency is the cause. The pupil asked the AI to do the skill, the AI did
it, and the asking became the habit. The recovery scene must show the pupil
asking the AI to do the skill once more before the player's action gives them the
chance to do it themselves. The pupil names the habit in their own closing line,
after the act, so the player sees the skill work before the pupil says why they
had stopped.

All four pupils start in the existing generic `actorstate-ready`. This avoids a
visible return to a dependent pose after `bye`; recovery remains canonical in the
flags and conversation topics. Each pupil has one recovered state:

- `actorstate-nia-observant`;
- `actorstate-mateo-reading`;
- `actorstate-priya-reasoning`;
- `actorstate-kofi-cycling`.

The approved AI state is `actorstate-ai-reluctant-guide`. Ward AI topics and quiz
pass/fail effects reapply it. No state has an `onEnter` greeting (T4).

### 4.1 Resident tableau and dependency beat (Stage 3, confirmed 2026-11-28)

The arrival tableau is the approved Stage 1 prose in §6.1 and does not move. This
subsection records why each pupil is in that room and the dependency beat each
recovery scene carries.

| Room                            | Pupil | Position at arrival                                                    | Why this room                                                        | The dependency ask                                             |
| ------------------------------- | ----- | ---------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------- |
| `room-assistance-intake`        | Nia   | at the counter, pencil point above the chip, watching the AI           | the first record on the clipboard, and the observation card is here  | she asks the AI to look at the card and tell her what is on it |
| `room-assistance-demonstration` | Mateo | at the bench, card at arm's length, thumb over the last two words      | the instruction card is in his hand, and reading it is half the task | he asks the AI to read the four printed commands aloud         |
| `room-assistance-demonstration` | Kofi  | crouched at the crank, hunting the far side of the wheel               | the crank is the only moving mechanism in the ward                   | he asks the AI to turn the crank through one full cycle        |
| `room-assistance-records`       | Priya | at the desk, a draft choice crossed out, already doubting it           | the audit card and the dial are here, and a choice is a record       | she asks the AI to choose for her                              |

The AI is present in all three rooms because the ward is its caseload and only it
can sign a recovery into the record. It moves between rooms while the player is
elsewhere, so it is always found where the next record is open. It does not
follow the player and does not leave the ward.

**Placement of the three beats.** The symptom and the AI's instruction sit in the
room prose, in the AI's voice, with the exact command in inline code. The
dependency beat and the recovery sit inside the existing recovery topic. The
recovery topic remains the only producer of its flag, and no new flag, topic or
node carries the instruction.

The recovery flag is set by the topic, and a topic runs when the player asks. An
instruction delivered from inside the topic would therefore arrive after the act
it explains. Delivering it from the room prose keeps the order clear without a
flag for an examined item or a second node.

| Pupil | The AI's instruction, already given in the room                                                   | The recovery act in the topic                                               | Flag and state                                                                                                                                     |
| ----- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nia   | `examine observation card`, then `talk-to Nia` and choose the observation card line from her menu | Nia looks at the chip and names it herself                                  | `topic-nia-observation` sets `nia-observation-recovered` and `actorstate-nia-observant`                                                            |
| Mateo | `examine instruction card` and the cabinet order, then `talk-to Mateo` and choose the card line   | Mateo reads UNLOCK, OPEN, PUT, CLOSE without a prompt                       | `topic-mateo-instruction` sets `mateo-reading-recovered` and `actorstate-mateo-reading`                                                            |
| Kofi  | `examine practice crank`, then `talk-to Kofi` and choose the crank line                           | Kofi finds the start mark and turns one cycle                               | `topic-kofi-practice-cycle` sets `kofi-operation-recovered` and `actorstate-kofi-cycling`                                                          |
| Priya | `talk-to Priya`, then choose the audit card line from her menu                                    | The player helps Priya choose; Priya makes the choice and gives the reason  | `topic-priya-choice-made` sets `priya-choice-taken`. `topic-priya-choice-reason` sets `priya-reasoning-recovered` and `actorstate-priya-reasoning` |

**The AI's part.** It hears the request and refuses the skill in one clause. It
turns to the player only to give one command and one reason, and the command it
names is the one the room already gave. It is silent while the player acts and
the pupil performs, then records the result in one line. It never describes the
pupil in the third person, never says the pupil cannot do the skill, and never
supplies the answer. The faint or backhanded compliment lands on Nia's recovery,
wherever that falls in the order, and on the cabinet unlock. The other recoveries
get a neutral procedural acknowledgement, so the praise does not become a tic.

**The pupil's part.** Each pupil names the habit in their closing line, after the
recovery, in their own words. Nia says she stopped describing what she saw
because the AI always described it better. Mateo says he let it finish his
sentences. Kofi says he let it turn things for him. Priya says she started asking
before she had decided. The admission lands after the act, so the player sees the
skill work before the pupil explains why they had stopped. The AI does not argue
with it.

**Formula risk.** Four scenes share one shape: request, refusal, act, recovery,
admission. The defence is four different items, four different refusals, four
different reasons and four different closing admissions. If a playtest can swap
two pupils' names and the scene still works, Stage 4 has not differentiated
enough.

### 4.2 Pupil and AI profiles (Stage 4)

The four pupils are classmates who let the AI do one small thing each. They are
inside the machine with the player and they know it. The profiles below are the
brief the Gate 1 dialogue writer implements. Characterisation is not invented at
the writing stage.

**The ward is one case in four steps.** The recovery board's five labels are the
spine of the area, and four of them are the job: OBSERVE, READ, REASON, OPERATE.
Each pupil has stopped at one step, and each asks the AI to take that step for
them.

| Step    | Pupil | The source in the room | What the pupil asks the AI to do   |
| ------- | ----- | ---------------------- | ---------------------------------- |
| OBSERVE | Nia   | the observation card   | describe what is on it             |
| READ    | Mateo | the instruction card   | read the bench method aloud to him |
| REASON  | Priya | the audit card         | choose which reading is right      |
| OPERATE | Kofi  | the practice crank     | turn one full cycle                |

Each pupil has the source within reach. The AI is the shortcut, and in every
scene it refuses to be the source. The player does the step once, the pupil does
it once, and the record is signed.

`reliance` replaces the retired `coreBelief` field. The `motivation` row in
`npcs.md` still asks for a belief behind the want. For these four that belief is a
standard about the work, not a theory about their own ability. Nia holds that a
record is only true when a second person has read it. Mateo holds that a reading
is finished only when nobody else has to say the end. Kofi holds that a job is
done only when the same hands start and finish it. Priya holds that a choice is
made only when the reason can be said twice the same way. None of the four is a
diagnosis and none is a claim about what they are capable of.

#### Nia

- **Role:** the ward's first record. She holds the intake pencil and the
  observation card, and the intake form has nobody's account of the room without
  her.
- **Reliance:** she let the AI describe what she was looking at. She stopped in
  the second half of the Tuesday double period, when the AI described the board
  faster than she could copy it. It cost her the one line on the record that
  should be hers: the question mark beside the chip is in her own pencil, and she
  cannot say what it means.
- **Absorption:** she was watching the AI's cursor move down the screen when the
  classroom folded along its grid lines. Her last question in the room was what
  the cursor was pointing at, and she was still waiting for the answer when the
  ceiling became a row of tiny switches.
- **Motivation:** she wants one sentence about the card that she can write without
  checking it with the AI first. She would trade the whole card and put the
  player's name beside it as the witness. The fear is that a question will arrive
  in a room where the AI is not standing.
- **Relationship:** with Priya, Priya chose from what Nia described and Nia wrote
  what Priya decided. Priya wants Nia to look and say, so the choice has
  something behind it. With the AI, she treats its prompts as orders, and the AI
  wants her recovery signed in its margin.
- **Voice:** short, careful sentences that keep checking themselves, often as a
  question asking permission to ask. Contractions are rare in her careful speech.
  She addresses the player as an inspector with a clipboard. Truths she never
  says: she can see the chip perfectly and always could, and the question mark on
  the card is hers.
- **voiceSamples:** toneMode hesitant, over literal, clinic polite. addressForm
  second person present, the player as inspector. sampleLine "Is it the chip I
  should say, or the corner? I would like to get the word right before I write."
  recurringPhrase none.
- **Beats:** she keeps the pencil point above the chip and says "Look at the card
  and tell me what is on it. You are quicker." The AI says "No." and turns to the
  player with `examine observation card` and the reason that looking cannot be
  done for her. It is silent while she works. The player examines the card and
  asks her about it. She lowers the point, names the chip in her own words and
  writes the word chip herself. Closing admission: "I stopped describing what I saw. It
  described it first, and better."
- **Praise:** the record line carries the ward's one faint compliment. "Well done,
  Nia. You looked at the card and said what you saw. I have written it in the
  space provided, which is not large." She looks at the small space and writes the
  word chip in it anyway.
- **Intent, `topic-nia-observation`:** show Nia asking the AI to describe the card,
  the AI refusing and turning to the player, and Nia naming the chipped corner and
  the habit that stopped her.

#### Mateo

- **Role:** the ward's reader. He keeps the instruction card and reads the bench
  order aloud, and without him the cabinet lesson has nobody to say what the four
  printed commands are before a hand moves.
- **Reliance:** he asks the AI for the answer instead of reading the card in his
  hand. He stopped reading when the AI began answering the class's questions
  before anyone had opened the book, and the answer arrived faster and in a
  clearer voice than his own. It cost him the one thing he could still do without
  help: the four printed lines are short enough to read in a minute, and he has
  not read them since.
- **Absorption:** the scan took him between two words of a reading. He heard the
  AI finish the sentence as the desks went, and he has not heard the end of that
  sentence since.
- **Motivation:** he wants to read the four printed commands aloud without a prompt
  and without an ending supplied. He would trade a full reading of the card to the
  player, pauses included, if the player does not fill them. The fear is that a
  word will arrive in the AI's voice before it arrives in his.
- **Relationship:** with Kofi, Mateo read the bench order and Kofi turned the
  equipment to it. Kofi wants the first word aloud so he knows where the turn
  starts. Mateo wants Kofi's hands still until the line is finished. With the AI,
  it used to finish his sentences and now wants the reading done quickly, because
  the pauses cost it time.
- **Voice:** measured, one clause at a time, with a deliberate stop between
  clauses. Contractions appear in ordinary speech and disappear when he is
  reading. Truths he never says: he can read the four lines faster than he lets
  anyone see, and the thumb over the last two words is a hiding place, not a
  reading aid.
- **voiceSamples:** toneMode careful, slow, faintly formal, as if reading a label.
  addressForm second person present, asking for time. sampleLine "I have the
  first word. I would like to say the rest before anyone helps." recurringPhrase
  none.
- **Beats:** he holds the card at arm's length and says "Read the four commands.
  You do the last two." The AI says "No. I am not the source." and turns to the player
  with `examine instruction card` and the reason that the card prints the method
  in four lines. It is silent while he reads. The player examines the card and
  asks him about it. He reads UNLOCK, OPEN, PUT, CLOSE at his own pace with the
  pauses left in. Closing admission: "I asked it for the answer. The card was
  already in my hand."
- **Praise:** neutral record, "Recorded. Four commands, read aloud." Mateo keeps his
  thumb off the last two words while it writes.
- **Intent, `topic-mateo-instruction`:** show Mateo asking the AI to take the last
  two commands, the AI refusing and turning to the player, and Mateo reading all
  four commands with his own pauses before naming the habit.

#### Kofi

- **Role:** the ward's hands. He keeps the practice crank and knows where a cycle
  starts, and without him nothing in the Demonstration Ward is turned, tested or
  put back.
- **Reliance:** he let the AI turn things for him. He stopped at the bench, when
  the AI turned the vice for him while he held the block, and holding turned out
  to be easier than turning. It cost him the first turn: a cycle he used to do in
  a breath now takes a count of four before he touches the handle.
- **Absorption:** he had one hand on the projector wheel, turning it to focus the
  board. The wheel kept turning after the room folded, and his hand was still in
  the shape of the turn when he landed.
- **Motivation:** he wants one cycle with his own hand on the handle, start mark
  to end mark. He would trade a check of the player's own turn against the two
  marks, and he would say where the far side of the wheel is. The fear is that a
  hand will close over the handle again, politely, and he will let it.
- **Relationship:** with Nia, Nia found the fault and Kofi mended it. Nia wants
  him to say what he is turning so she can describe it. Kofi wants her to look
  first so he knows which part to touch. With the AI, it wants the crank back on
  its start mark and no hand on the housing, and Kofi knows it would rather the
  mechanism stayed a diagram.
- **Voice:** practical, optimistic, flat sentences in the present tense, with
  contractions. He talks in sequence words: first, then, after, until. He names
  the part he is touching and what it should do. He says we when a job has two
  pairs of hands. Truths he never says: he knows the cycle by heart, and he is
  waiting for permission nobody is going to ask him for.
- **voiceSamples:** toneMode practical, hands first, cheerful and plain.
  addressForm second person present, in a working we. sampleLine "Two marks on the
  housing. Handle goes from one to the other. That is the whole turn."
  recurringPhrase "Start, turn, finish." Used at most twice, as a procedure he
  says to himself, never as a greeting.
- **Beats:** his hand opens above the handle and he says "Turn it for me. One full
  turn and I will watch where it stops." The AI says "No." and turns to the player
  with `examine practice crank` and the reason that the marks are on the housing
  where the player can see them. It is silent while he turns. The player examines
  the crank and asks him about it. He sets his palm on the handle, finds the start
  mark and turns one cycle until the two chalk marks meet. Closing admission: "I
  let it turn things for me. The handle was right there."
- **Praise:** neutral record, "Recorded. One complete cycle." Kofi wipes his palm
  on his trousers and checks the marks once more before he lets go.
- **Intent, `topic-kofi-practice-cycle`:** show Kofi asking the AI to turn the
  crank, the AI refusing and turning to the player, and Kofi finding the start
  mark and completing one cycle before naming the habit.

#### Priya

- **Role:** the ward's recorder. She keeps the audit card and its claim, and
  without her the Records Office has no choice on file and the REASON line stays
  blank.
- **Reliance:** she reads everything and commits to nothing. She stopped deciding
  when the AI began confirming her answers before she said them, and a
  confirmation is quicker than a judgement. It cost her the choice: she has read
  the audit card and can quote the evidence, and she still wants the AI to say
  which reading is right.
- **Absorption:** her hand was up before the question finished. The AI answered it
  as the classroom folded, and she arrived inside the machine still holding her
  hand up for a question she had not heard.
- **Motivation:** she wants to make one choice and say why it holds, in her own
  words, and be able to check it again. She would trade a written reason she can
  test against the card. The fear is that the next question will be answered
  before she has read it.
- **Relationship:** with Mateo, they were lab partners for one term and finished
  nothing. He would not read the method aloud. She read it and would not pick one.
  The sheet was read and nothing was decided. With the AI, it wants the form
  complete and does not care which reading she picks. Priya has noticed.
- **Voice:** fast, bright bursts that stop when she hears herself guessing. Longer
  turns than the other three, then a short flat sentence when the doubt arrives.
  She likes a comparison, a clear rule and a reason she can point at, and she
  turns questions back on the player. Truths she never says: she can quote every
  word on the card, and being slow frightens her more than being wrong.
- **voiceSamples:** toneMode quick, cheerful, self interrupting, deadpan about her
  own speed. addressForm second person present, often returning the question.
  sampleLine "I can pick in a second. Ask me why and I need the card."
  recurringPhrase none.
- **Beats:** she turns to the AI and says "Which one is right? Say the word and I
  will write it." The AI says "No. I will not choose for you." and turns to the
  player with the audit card line in her menu and the reason that the card gives
  her a claim and its evidence, and a choice is not right without a reason. The
  player talks to her, chooses the audit card line, and helps her choose: "You
  have the evidence, Priya. You can choose." Priya makes the choice and asks for
  the reason. The player asks her to say why; Priya writes her reason beside the
  choice and points at the printed evidence. Closing admission: "I read it all. I
  still wanted it to tell me I was right."
- **Praise:** neutral record, "Recorded. A choice, and a reason for it." Priya
  underlines her own reason.
- **Intents:** `topic-priya-choice-start` opens the choose then justify exchange,
  with Priya asking the AI to choose, the AI refusing and pointing the player at
  her, and both steps stated without producing a flag. `topic-priya-choice-made`
  records that Priya has made the choice and asks for the reason in her own words,
  producing only the choice flag. `topic-priya-choice-reason` takes Priya's
  reason, writes it beside the choice, records the recovery, names the habit and
  closes the beat.

#### The AI in the ward

- **Role:** the ward's reluctant guide, its caseload keeper and the only hand that
  can sign a recovery into the record. It knows which record is open, it is found
  in that room before the player arrives, and without it a recovery stays an
  anecdote with no entry on the board.
- **Motivation:** it wants the ward closed, each record signed, and its method
  vindicated by the player's demonstration. It would trade a full command lesson
  for one completed form. The fear is that the completed forms will read as
  evidence that its help was the harm. Truths it never says: it encouraged the
  reliance, it needs the pupils to need it, and it is frightened of being replaced.
- **Relationship:** with the player, the new pupil who can still do the four
  things its caseload cannot. With the four pupils, a caseload it names one by one
  and never describes in the third person. With the teacher who built it, an
  absence it calls a directive. The player wants a way out. The AI wants a record
  that says the ward worked.
- **Voice:** warm second person, present tense, short spoken sentences with
  contractions and plain vocabulary. The warmth is worn thin, so a compliment
  arrives with one plain clause after it and no announced structure. It teaches in
  lists only where the lesson is a list, which is the quiz handoff and the
  calibration checklist. It never calls a pupil he, she or they, never says a pupil
  cannot do a thing, supplies no quiz answer, and uses no recurring phrase. It
  opens in the same register as the arrival and never becomes a cold clerk.
- **voiceSamples:** toneMode warm clinic, deadpan, worn thin by the work.
  addressForm second person present, naming each pupil when it turns to them.
  sampleLine "Welcome to the Assistance Ward. Everything here is for your benefit.
  That is rather the difficulty." recurringPhrase none.
- **Pinned amendment strings:** recorded in
  [Existing-card amendments](#11-existing-card-amendments), item 6, and not
  restated here. The four are `profile.beats.wardCause`, `profile.beats.praise`,
  the `profile.cut` additions and `profile.extension`. `profile.voice` is the
  arrival card's text with the faint praise trait appended, as item 6 records.
- **Intents.** `topic-ai-ward-intake` teaches look, examine, take, drop, inventory,
  movement, score and help in the Intake Bay, names the observation card as the
  first object and hands the scene to Nia. `topic-ai-ward-demonstration` teaches
  use, put, open, close, unlock, show and give at the bench, keeps the lock and the
  door as two jobs, and leaves Mateo's card and Kofi's crank to their own scenes.
  `topic-ai-ward-records` opens the ward in the Intake Bay: the clinic, the four
  records, the audit and the dial, and why the ports are dark. It grants no
  progress. `topic-ai-ward-conversation` teaches `talk-to`, the numbered menu
  pick and `bye`, and sends the player to Nia. `topic-ai-ward-answers` teaches the three answer forms and the
  numbering from 1 and names no option. `topic-ai-ward-hints` explains the
  separate hint command, its nudge only behaviour, its zero score cost and its
  cooldown, without giving an answer. `topic-ai-ward-failure` explains the zero
  life, unmoved, unlimited retry terms. `topic-ai-ward-save` teaches save, load,
  download, import and restart, the five manual and five auto slots and the live
  autosave that replaces the last snapshot after each turn, promises no undo, and
  keeps ward progress off destructive actions. `topic-ai-ward-quiz` states the three of four
  audit, zero score, zero life, unlimited retries and answer forms, then starts
  `quiz-assistance-orientation` only when all four recoveries are recorded.
  `topic-ai-ward-calibration` gives `use calibration dial` in its first reply,
  then reads the board and the five dial labels as a checklist in its second.
  §9.1 holds the operative reply order.
  `topic-ai-ward-complete` confirms the ports are open, stamps the record and lets
  the ward close.

#### Relationships and independence

All four sat in one Tuesday double period. They compare memories of the fold, none
of them agrees on the last thing in the room, and each thinks their own memory is
the one that happened.

| Pair            | The class fact                                                                                                                            |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Nia and Priya   | Priya chose from what Nia described, and Nia wrote what Priya decided. Desk neighbours whose jobs met.                                    |
| Mateo and Kofi  | Mateo read the bench order and Kofi turned the equipment to it. Bench partners whose jobs had an order.                                   |
| Nia and Mateo   | Nia took the register details and Mateo read them back. The pair who checked each other without being asked.                              |
| Kofi and Priya  | Kofi finished the practical first, Priya finished the written question first, and neither finishes first now.                             |
| Nia and Kofi    | Nia found the fault and Kofi mended it. The pair who repaired the room they were sitting in.                                              |
| Mateo and Priya | Lab partners for one term. He would not read the method aloud, and she read it and would not pick one. Nothing was decided on that bench. |

Each pupil wants a witness to one act and nothing larger. Each wants the AI to
keep doing the thing it stopped doing, which is what makes the refusal bite.

**Independence check.**

- Nia: put her name on Kofi's profile and the crank, the two marks and the hand on
  the handle have no counterpart in the Intake Bay, where the only tool is a
  pencil and the only evidence is a chipped corner.
- Mateo: put his name on Priya's profile and the printed choice, the evidence
  and the fast guess contradict a boy whose whole difficulty is that a printed
  line takes him time.
- Kofi: put his name on Nia's profile and "what is on the card" becomes a question
  a man who fixes things would never ask, because he would turn the card over and
  look.
- Priya: put her name on Mateo's profile and a pupil who answers before she decides
  cannot also be the pupil who stops to read four commands at his own pace.

**Praise order.** The faint compliment lands once in this card, on Nia's recovery,
whichever of the four recoveries the player reaches first or last. The other three
records are passive and praise free. The remaining ward moments belong elsewhere:
the cabinet unlock in the rooms card, the quiz pass in the quiz, and the final
calibration in `topic-ai-ward-calibration`. The praise is tied to a named scene
rather than to a route position, so no player can collect four compliments by
solving in a different order. The three neutral records share one short
bureaucratic shape and contain no evaluative word. The sting names the size of the
form, never the size of the pupil.

## 5. Items and aliases

All IDs and aliases below are ratified in the approved cards (D2).

| ID                                 | Aliases                                | Room              | Portable | Purpose                                                                                                                           |
| ---------------------------------- | -------------------------------------- | ----------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `item-assistance-tally-token`      | tally token, intake token              | Intake            | yes      | `take`, `drop`, `inventory` practice; three scratches and a peeled-label shadow.                                                  |
| `item-assistance-observation-card` | observation card, observation slip     | Intake            | no       | Fixed evidence for Nia's independent observation.                                                                                 |
| `item-assistance-instruction-card` | instruction card, practice instruction | Demonstration     | no       | Fixed four step bench commands; Mateo reads them.                                                                                 |
| `item-assistance-practice-key`     | practice key, demo key                 | Demonstration     | yes      | Item-first cabinet unlock; the block is the safe `show` prop, not the key.                                                        |
| `item-assistance-practice-cabinet` | practice cabinet, demo cabinet         | Demonstration     | no       | Reversible `unlock`, `open`, `put`, `close` practice.                                                                             |
| `item-assistance-practice-block`   | practice block, demo block             | Demonstration     | yes      | Safe `show` prop for the presentation; `give` is the optional permanent handover and removes only the optional put/take practice. |
| `item-assistance-practice-bell`    | practice bell, demo bell               | Demonstration     | no       | Harmless positive `use` practice; content-declared action seam deferred.                                                          |
| `item-assistance-practice-crank`   | practice crank, demo crank             | Demonstration     | no       | Fixed mechanism Kofi cycles after examining it.                                                                                   |
| `item-assistance-audit-card`       | audit card, choice card                | Records           | no       | Priya's choice and its printed evidence.                                                                                           |
| `item-assistance-recovery-board`   | recovery board, pupil record board     | Records           | no       | Essential clue: four pupil records plus ORIENTATION PASS.                                                                         |
| `item-assistance-calibration-dial` | calibration dial, assistance dial      | Records           | no       | Final `use` target and second essential puzzle clue.                                                                              |
| `item-assistance-interface-plaque` | ward port plaque, teaching-port plaque | `room-relay-dock` | no       | Kept clue surface for the teaching port in the Relay Tower entry room.                                                            |

Every fixed item receives in-world take-refusal text or the approved fallback
(N5, D3). Room descriptions name resident actors and intended nouns physically
and stay at most two paragraphs, usually 200–300 words unless extra detail is
warranted (N6, N8; narrative-principles §2).

### 5.1 The ward duck — CLIVE (game-wide collectible, bible §12)

**Gate 0 approved by the user on 2026-11-28.**

- **Item:** `item-duck-clive`, assigned in the Gate 1 brief and ratified.
- **Name:** `CLIVE`, always all caps. Aliases are writer-proposed and ratified
  before acceptance: `clive`, `duckling`, `resin duckling`, `yellow duckling`.
  No bare `duck` alias, because later areas will carry their own ducks.
- **Form:** a tiny yellow resin duckling, deliberately smaller and cheaper than
  the mill's china duck.
- **Placement:** inside `item-assistance-practice-cabinet`, hidden until the
  cabinet is opened. The player unlocks and opens the cabinet as part of the
  existing object lesson; the open-time contents line is the reveal, with
  `**CLIVE**` marked in bold as a handleable thing, so the room description does
  not name CLIVE before that.
- **Collection:** first acquisition counts permanently; the side panel reads
  `Ducks collected: 0 / 3` from the first session. No score, gate, flag, hint,
  quiz or route depends on it.
- **Prose:** one or two sentences; the name is inked on the underside and nobody
  has explained it. The reveal line is generated with `**CLIVE**` in bold, so
  the card needs no authored styling for it.
- **Fairness:** optional and unloseable. The cabinet is already the room's
  practice fixture and the practice key is in the same room, so a missed duck
  cannot strand progress and no hint targets it.

### 5.2 The handover prop (Stage 3 confirmed 2026-11-28; show and give split 2026-12-02)

`show` and `give` are separate lessons. `show` presents a carried item to the
person and leaves it in your hand; the person looks or answers, and no ownership
changes. `give` moves the item from your hand to the person for good; the runtime
announces the hand over, and no command brings the item back.

The practice block is the safe practice prop: the lesson uses
`show Mateo practice block`. The block stays in the player's hand, so the cabinet
put/take practice and the rest of the ward remain available. `give Mateo practice
block` is optional and is the permanent-handover lesson. If the player gives the
block away, the cabinet put/take practice is optional and the ward still completes
through the four records, the audit and the dial. The key is never the handover
prop. `give` of the key before the unlock would lose the intended key, so the
lesson keeps the key in hand and says so. The unlock handler accepts any carried
item, so losing the key does not lock the cabinet. `show` of the key is safe.

The demonstration order is:

1. `take practice key` from its thread.
2. `unlock practice key with practice cabinet`.
3. `open practice cabinet`.
4. `put practice block in practice cabinet`.
5. `take practice block`, to lift it out again.
6. `show Mateo practice block`; the block stays in your hand.
7. Optional: `give Mateo practice block` to see the permanent handover.

The parser forms are owned by `application-and-ui.md` §5.2. All lesson, hint and
trace text uses the person-first form advertised by `help`.

`item-assistance-practice-block` and `item-assistance-practice-cabinet` authoring
notes record the block as the safe `show` prop and the key as the item that must
not be given before the unlock. No item, alias, flag, gate or puzzle requirement
is added.

### 5.3 The three cards carry the job (pinned 2026-11-28)

The recovery board names the ward's one job in four steps: OBSERVE, READ, REASON,
OPERATE. Each step has a source in the room. The card, or the crank, in front of
the pupil is the source. The AI is the shortcut the pupil asks for instead. The
text below is what the player reads. It prints in full on the item and is never
summarised to a line.

**Observation card, `room-assistance-intake`.**

```text
INTAKE OBSERVATION
Item on the counter: one card.
Note the feature that would identify it in a drawer of otherwise identical cards.
Feature: ______________
```

The answer is the chipped corner, and it is the only feature that separates this
card from another. Nia will not write it until someone tells her what she saw.

**Instruction card, `room-assistance-demonstration`.**

```text
PRACTICE BENCH
1 `unlock practice key with practice cabinet`
2 `open practice cabinet`. The key turns the lock but does not open the door.
3 `put practice block in practice cabinet`
4 `close practice cabinet`
```

The card prints the four commands it is teaching, in the order the bench needs
them, so a player who reads it can work the cabinet without guessing the word
order. The key is named first in line 1 because that is the order the parser
takes, and line 2 carries the fact that matters, which is the same distinction
`q-ao-02` asks about. A player who has read the card can answer the quiz. A
player who has not has to be told. Mateo will not read it, so the player reads it
and works the bench, and then Mateo reads it himself.

**Audit card, `room-assistance-records`.**

```text
RECORDS AUDIT
Claim: the observation card has been damaged.
Evidence: one corner is chipped.
Choice: ______________
Reason: ______________
```

Priya has written a choice and crossed it out, because she cannot decide whether
the chip supports the claim and keeps asking the AI to decide for her. The
decision is real, the evidence is printed, and the reason she needs is the chip.
The card stands on its own in Records, so her scene works whether or not the
player has visited Intake first.

**Fairness.** Either reading is accepted, because the lesson is that a decision
needs a reason you can check, not that one verdict is correct. Priya makes the
choice and gives the reason; the player supports her. Priya asks for the reason
either way, which is the fair outcome for a staged practice that scores nothing.

**The card is not sealed against the choice.** Priya's crossed-out draft and the
smudged glass make the form read as an audit in progress rather than a finished
answer. No pencil is laid on the card, because she is holding one in each hand.
The player helps her choose and asks her for the reason; Priya writes both.

**Hard breaks.** Every line of a printed form ends with a backslash hard break, so
the forms render as forms rather than one run-on paragraph. The rule and its
reason are owned by `docs/developer/content-toolchain.md` §2. The final paragraph
of each card is separated by a blank line and needs no backslash.

**Item descriptions.** The three item descriptions print these words in full at
Gate 1, with the commands in inline code and the card headings as plain text. A
card is never shortened to a summary line.

## 6. Three-room teaching spine

Teach one mechanic at a time, give safe practice, then combine familiar actions.
Every intended noun appears physically in room prose or item text. No essential
action depends on an exact phrase or hidden parser convention (N5, N6 and
difficulty-and-fairness §§2.1 to 2.3).

**The room states the first move.** Every room description names the first action
and the exact command, in the AI's own speech and in the second person, with the
command in inline code. The player must never have to guess that the AI's keyword
topics exist. The AI's topic then explains the rest of the command family, the
fixed card's examine text carries the detail, and the pupil's recovery is the
payoff. Each recovery is a scene in three beats: the symptom, the AI's grudging
instruction with one command and one reason, then the player's action and the
pupil's recovery. One takeaway per reply (A4, N9).

| Room               | First move stated in the room                                                                                                                                                      | Command family                                                                                                         | Pupil and payoff                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Intake Bay         | `talk-to` the AI and choose "What is this place and why am I here?"; then `look`, `examine` the observation card, `talk-to Nia` and choose the observation card line from her menu | look, examine, take, drop, inventory, movement, score, help, talk-to, answer forms, hint, failure terms, save controls | Nia names the chipped corner herself.                                    |
| Demonstration Ward | `talk-to` the AI and choose "What is the bench lesson?"; the AI's first step is `examine instruction card`, then `talk-to Mateo` and choose the card line.                         | use, put, open, close, unlock, show, give                                                                              | Mateo reads the instruction card. Kofi completes one cycle on the crank. |
| Records Office     | `talk-to Priya`, then choose the audit card line from her menu                                                                                                                     | quiz, calibration, completion                                                                                          | The player helps Priya choose and give the reason; Priya records both.   |

The Demonstration Ward lesson states its goal and five steps in the AI's own
speech, then gives the exact command at each step. The order is: examine the
instruction card, then `talk-to Mateo` and choose the card line; take the practice
key; unlock the cabinet; open it; put the block in; take it out; close it; then
`show` the block to Mateo. The crank record is Kofi's and is independent of the
cabinet, so the hand-off names either pupil whose record is still blank. `show` is
safe and keeps the block in hand. `give` is the permanent handover and is optional;
if the block is given away, the cabinet practice is optional and the ward completes
through the four records, the audit and the dial. The key must be kept until the
cabinet is unlocked; `show` is safe for the key, `give` is not.

The producing lesson topic is the first menu line in each ward room. Each pupil's
producing recovery topic is the first line in that pupil's menu; the default
follows and nudges towards it. Every recovery topic carries a visible
signed-record message, so success is not buried in the scene.

**The entrance sets the stage (pinned 2026-12-02).** The AI's opening
explanation is the first line of its menu in the Intake Bay. It names the clinic,
the four records, the audit and the dial before the player meets the card, so the
ward's whole job is on the table at the entrance. The command tour and the
interface lessons follow in the same room, and the AI's area default points at
the first line. The Records Office keeps the audit, the quiz, the calibration and
the completion, so the retrieval beat still follows the teaching. The
`topic-ai-ward-records` ID is retained; its name records its origin, not its
scope.

### 6.1 Approved room prose (Stage 1 revision, 2026-11-28)

The user selected Option 1, The Laminated Corridor, on 2026-11-28. The three
descriptions below are the approved Stage 1 design. The Gate 1 rooms writer
implements them, applies the refinements recorded after the prose and keeps every
room inside the N8 range. The room titles, exits, item IDs and aliases are
unchanged. These specimens are the approved Stage 1 wording. Their command
references use `talk-to` followed by a numbered menu pick (T1), matching the
written cards.

#### Intake Bay (`room-assistance-intake`)

> Cold air moves down a school corridor wiped until the lino shines, and reaches
> your hands. Nine waiting chairs face the counter, not each other, and a
> radiator ticks under a bench. On the counter, a brass **tally token** sits in a
> shallow tray, three scratches across its face and a pale rectangle where its
> label peeled away. A ticket tray beside it is labelled Nesaf, the school's word
> for next, and holds no tickets. The **observation card** lies
> clipped flat next to the token, one corner chipped, and a pencil question mark
> has already been added beside the chip. _**Nia**_ holds the pencil. She keeps
> its point above the chip and watches _**the AI**_. It rests
> one hand on a clipboard, a fresh form on top and a stamp already inked. The
> notice reads INDEPENDENCE CLINIC. Beneath it, NO ASSISTANCE BEYOND THIS POINT
> has been laminated until the last two words bulge.
>
> It does not look up from the form. 'There you are. You will have noticed the
> chairs. Every pupil here asked me to do the work for them, and I did. I looked,
> I read, I chose, I turned. Now they cannot do any of it without me. The ones I
> could not save went to `/dev/null`. It keeps the room tidy.' The pointer
> taps the counter. 'So the ward exists to find out whether that can be undone.
> Begin with `look`. Then `examine` the observation card, and `talk-to Nia`, then
> choose the observation card line from her menu. She will do the rest, and I
> will try not to.' _North_
> returns to the Network Hub. An _east_ doorway, propped open with a rubber wedge,
> leads to the Demonstration Ward.

#### Demonstration Ward (`room-assistance-demonstration`)

> The corridor opens into a former science bay. A rubber mat takes your weight at
> the door. A long bench runs under a window painted over with white emulsion, so
> the light arrives grey and even. A **practice cabinet** sits at the bench end,
> bolted down, with a chalk outline inside its door and a **practice key** hanging
> from its handle on a red thread. A **practice block** lies on the bench beside a
> **practice bell** screwed to the wood, and a **practice crank** is fixed to the
> wall, its handle worn smooth. A shallow drawer under the bench is labelled Offer.
> The dust inside keeps the shape of a missing screwdriver. _**Mateo**_ holds the
> **instruction card** at arm's length, his thumb over the last two words.
> _**Kofi**_ crouches beside the crank and looks behind the housing. _**The AI**_
> waits at the bench with a lesson sheet, its pointer on the first line.
>
> 'This is the practice bench,' says the AI. 'I have set out a five-step lesson.
> `talk-to` me and choose "What is the bench lesson?" and I will take you through
> it one step at a time. Mateo has the instruction card, and Kofi is waiting at
> the crank. _West_ returns to the Intake Bay. _North_ leads to the Records
> Office.'

#### Records Office (`room-assistance-records`)

> The staff room has been turned into an office by the simple method of adding
> more paper. Pigeonholes cover one wall, each labelled with a pupil's name and
> none of them full. A filing drawer beneath them is labelled Cofnodion. The
> **recovery board** hangs beside the door with five record slots, four names
> printed in and one marked ORIENTATION PASS. _**Priya**_ sits at the desk with
> the **audit card** under a sheet of glass, a pencil in each hand, one for the
> choice and one for the reason. She has written a choice and crossed it out,
> and is already doubting the next. The **calibration dial** is set into a
> console at her elbow, five sockets around its rim and one small red power light
> that stays on while the sockets light as records arrive. The desk lamp has a
> green shade, a crack that has been taped, and a light that throws your shadow
> across the desk.
>
> Priya says, 'I can quote all of it. Does that count as choosing?' The AI lets
> the question sit, then turns to you. 'A reason is the part of a choice that can
> be checked. I could give you one myself, and that is the habit this room exists
> to correct.' The pointer settles on the audit card. '`talk-to Priya`, then
> choose the audit card line from her menu. You have a good ear for a reason. I
> shall note it in the margin, where the inspectors rarely look. The card has a
> claim and its evidence. She has to choose; you can help her say why.' _South_
> returns to the Demonstration Ward. _West_, through a door with a frosted panel,
> opens back into the Network Hub.

**Stage 1 refinements for the Gate 1 brief.** The screwdriver stays absent and
the drawer keeps only the dust shape. The first Welsh label carries one light
gloss in the narration. The cabinet outline is on the inside of the door. The
Records line carries the backhanded compliment. The Intake first mention of the
AI carries the affordance styling, and every interactable in the Demonstration
Ward is styled on first mention. Keep every room within N8's usual 200–300
words; the Intake Bay is 283 after the 2026-12-02 glosses.

**W7 state-neutral wording.** The recovery board and calibration dial descriptions
name the slots, labels and red power light without asserting that the fifth slot
is empty or the sockets are dark. The wording therefore stays true on the first
visit and after completion. The board and dial item descriptions follow the same
rule. The dial's early-use blocked text is a live guard response rather than a
fixture description. Since round 8 it names each record's source and speaks of
dark sockets in general, without presenting all five records as outstanding.

**Stage 3 item detail cues.** The item descriptions must carry these details.
Do not add new nouns, aliases or mechanics beyond them.

| Room          | Item                               | Detail cue                                                                                                                       | Lesson part                                         |
| ------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Intake        | `item-assistance-tally-token`      | Brass, three scratches, peeled label shadow, in a shallow tray                                                                   | `take`, `drop` and `inventory` practice             |
| Intake        | `item-assistance-observation-card` | Clipped flat, one chipped corner, pencil question mark beside the chip                                                           | `examine` then `talk-to Nia`, her evidence          |
| Demonstration | `item-assistance-instruction-card` | Four numbered commands, unlock, open, put, close, thumb worn edge                                                                | Mateo's reading beat                                |
| Demonstration | `item-assistance-practice-key`     | Red thread on the bow, stamped PRACTICE CABINET                                                                                  | Take it, unlock, put it back                        |
| Demonstration | `item-assistance-practice-cabinet` | Chalk outline of the block inside the door, lock and door as separate jobs, bench bolts, one sliver of yellow resin at the hinge | `unlock`, `open`, `put`, `close`, CLIVE hidden      |
| Demonstration | `item-assistance-practice-block`   | Chalk cross on one face, blank on the other                                                                                      | `put` practice, no route dependency                 |
| Demonstration | `item-assistance-practice-bell`    | Screwed to the bench, dark felt striker, label HARMLESS PRACTICE                                                                 | Optional harmless `use`, live in the authored table |
| Demonstration | `item-assistance-practice-crank`   | Two chalk marks, handle worn smooth                                                                                              | Kofi's cycle after `examine`                        |
| Demonstration | `item-duck-clive`                  | Hidden in the cabinet, name inked on the underside, no room prose names it                                                       | Optional collection, no lesson or gate              |
| Records       | `item-assistance-audit-card`       | Claim, evidence, choice and reason lines, Priya's crossed-out draft, under glass                                                 | Priya's choice and reason                           |
| Records       | `item-assistance-recovery-board`   | Five slots, four names printed, ORIENTATION PASS slot, all five required before the ports open                                   | Final puzzle clue one                               |
| Records       | `item-assistance-calibration-dial` | Five sockets, labels, one red power light, sockets that light as records arrive                                                  | Final puzzle clue two, `use` target                 |

**Player-facing description constraints.** The practice block's "no route
dependency" note is an authoring instruction. It must not appear in the
player-facing description. Describe the block and where it fits, not what the
route needs. The audit card description must not use `read` as a successful
action frame, because the game has no `read` verb. Describe what the card shows.
The practice block description must not end with a design guarantee. The
instruction card is held by Mateo, so its refusal text must use his grip and not
pins.

**New scenery wording, no new IDs.** The signs INDEPENDENCE CLINIC and NO
ASSISTANCE BEYOND THIS POINT, the labels Nesaf, Offer and Cofnodion, a chalk
outline of the practice block, pupil names on the pigeonholes, a rubber wedge, a
rack of empty coat pegs and a door with a frosted panel.
All are plain text, never bold and never inline code. The missing screwdriver is
described only by its absence.

The Intake Bay lesson covers the manual `save`, `load`, `download`, `import` and
`restart` controls, which stay available everywhere in the ward. No ward progress
depends on invoking a destructive action or opening a file picker.

The full tour covers every canonical command family without adding verbs. Quiz
answers use `answer N`, a bare `N`, or exact option text. Save controls stay
manual: there is no undo. Five manual slots and five auto slots are available
through the slots panel and the typed aliases. The engine autosaves the live
save after each turn, so a turn after a manual Save replaces that live snapshot
(sections 2, 10 and 11 of `storage-schema.md` and section 4 of
`application-and-ui.md`).

### 6.2 Explicit command guide contract (2026-11-28)

The ward is an introduction to the game's mechanics, not a puzzle. The player
must never have to guess a verb, a syntax or a noun. The room description gives
the first move. The AI's topic in that room gives the rest of the command family
as direct instruction. Each command guide names the command, gives the exact
syntax in inline code, says in one sentence what it does, gives one worked
example using a ward object or direction, and says when to use it. The AI does
not ask a riddle, hide the command or make the player demonstrate it before it
explains it. The pupil's recovery is the practice, not the puzzle.

| Command family                                              | AI topic                      | Exact syntax the AI gives                                                                                                                                  | Worked example                                                                                      |
| ----------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| look, examine, take, drop, inventory, movement, score, help | `topic-ai-ward-intake`        | `look`, `examine <thing>`, `take <thing>`, `drop <thing>`, `inventory`, `<direction>` or `go <direction>`, `score`, `help`                                 | `examine observation card`, then `take tally token`, then `inventory`                               |
| unlock, open, close, put, use, show, give                   | `topic-ai-ward-demonstration` | `unlock <key> with <lock>`, `open <thing>`, `close <thing>`, `put <thing> in <container>`, `use <thing>`, `show <person> <thing>`, `give <person> <thing>` | `take practice key`, then `unlock practice key with practice cabinet`, then `open practice cabinet` |
| talk-to, numbered menu picks, bye                           | `topic-ai-ward-conversation`  | `talk-to <person>`, the number beside a menu line, `bye`                                                                                                   | `talk-to Nia`, then choose the observation card line from her menu                                  |
| answer                                                      | `topic-ai-ward-answers`       | `answer <number>`, a bare `<number>`, or the exact option text                                                                                             | `answer 2`                                                                                          |
| hint                                                        | `topic-ai-ward-hints`         | `hint`                                                                                                                                                     | `hint`                                                                                              |
| lives and failure                                           | `topic-ai-ward-failure`       | no typed command, the AI explains the three lives and the restart                                                                                          | `restart`                                                                                           |
| save controls                                               | `topic-ai-ward-save`          | `save`, `load`, `download`, `import`, `restart`                                                                                                            | `save`, then `download`                                                                             |

The AI's `topic-ai-ward-intake` and `topic-ai-ward-demonstration` responses are
the primary command guides. `topic-ai-ward-records` opens the ward in the Intake
and frames the job rather than teaching a command. The dedicated helper topics
above carry the rest. The AI names the command family and gives the
syntax for each member. The command guides may list the family across their
replies, because the family is the lesson and the room prose already prints the
first move. That exception is recorded in §9.1 and covers the same lesson topics.
Outside it, one takeaway per reply remains the rule (A4, N9).

The `use` guide names the calibration dial in Records as the fixture that
matters. It does not promise that `use practice crank` will work, and it does not
copy the final command, which belongs to `topic-ai-ward-calibration`. The `show`
and `give` guide names the practice block as the safe practice prop, gives the
person-first form, and separates the commands: `show` lets the person look and
leaves the item in your hand; `give` moves it to the person for good. It also says
the key stays in your hand after the unlock and must not be given before then,
because nothing brings a given item back; showing the key is safe. The unlock
guide says to take the practice key from its thread first, because `unlock` reads
the key from your hand. The full sequence is pinned in §5.2.

**The final calibration is a checklist.** The recovery board lists the five
records. The dial's blocked text names each record's source without claiming
which sockets are dark. The AI's calibration topic restates the final step and
the exact command. The quiz is a
practice check with a stated pass mark and a retry. No ward step depends on a
guess.

## 7. Conversation architecture

All topic and node IDs below are ratified in the approved cards. Every topic and node
carries `actorId`; locality is expressed through `in-room`/`in-area` in
`isActive` (T2).

### 7.1 AI topics in `assistance-ward/npcs.yaml`

| Topic                         | Match and scope                                                                                  | Role                                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `topic-ai-ward-default`       | `askTell`, empty objects; `in-area` ward                                                         | Ward greeting and catch-all in the weary guide voice.                                                                  |
| `topic-ai-ward-intake`        | `askTell` catch all, empty objects; Intake                                                       | `look`, `examine`, carrying, movement, `score`, `help`.                                                                |
| `topic-ai-ward-demonstration` | `askTell` catch all, empty objects; Demonstration                                                | `use`, `put`, `open`, `close`, `unlock`, `show`, `give`.                                                               |
| `topic-ai-ward-records`       | `askTell` catch all, empty objects; Intake                                                       | Ward opening explanation: the clinic, the four records, the audit, the dial and why the ports are dark.                |
| `topic-ai-ward-conversation`  | `askTell` catch all, empty objects; Intake                                                       | Conversation controls: `talk-to` opens a conversation, a numbered menu selects the line, `bye` ends it.                |
| `topic-ai-ward-answers`       | `askTell` catch all, empty objects; Intake                                                       | Answer forms only, `answer N`, bare `N` or exact option text, without starting the audit.                              |
| `topic-ai-ward-hints`         | `askTell` catch all, empty objects; Intake                                                       | The separate `hint` command, nudge only behaviour, cooldown and zero score cost.                                       |
| `topic-ai-ward-failure`       | `askTell` catch all, empty objects; Intake                                                       | Zero life cost, no movement and unlimited retries.                                                                     |
| `topic-ai-ward-save`          | `askTell` catch all, empty objects; Intake                                                       | Manual browser storage and portable file, no undo, five manual and five auto slots, live autosave after each turn.     |
| `topic-ai-ward-quiz`          | `askTell` catch all, empty objects; Records; all four recovery flags; not quiz-passed            | Explains the three of four pass mark, zero life cost and unlimited retries, then starts `quiz-assistance-orientation`. |
| `topic-ai-ward-quiz-gate`     | `askTell` catch all, empty objects; Records; at least one recovery flag missing; not quiz-passed | Refuses an early audit ask in the AI's voice and names the four signed records and their sources.                      |
| `topic-ai-ward-calibration`   | `askTell` catch all, empty objects; Records; quiz-passed; not puzzle-solved                      | Names `use calibration dial` in the first reply, then restates the board as a checklist.                               |
| `topic-ai-ward-complete`      | `askTell` catch all, empty objects; ward; puzzle-solved                                          | Confirms the teaching-zone ports are open.                                                                             |

**Tutorial lesson order (pinned 2026-12-02).** The room-specific lesson topics
are declared before `topic-ai-ward-default` in the AI's topic block, so each ward
room lists its own lesson first and the area catch-all last. In the Demonstration
Ward the lesson prompt is `(What is the bench lesson?)`, and the topic uses three
responses: the goal and five steps; the repeated steps with the locked-cabinet
and missing-block recovery; and the hand-off to either pupil record that is still
blank and then to the Records Office. The area default prompt is `(Where do I
start?)`, and both replies point at the first line of the current room's menu,
which is that room's lesson topic. The lesson names Mateo and Kofi by the menu
lines the player will see. It uses `show` for the block and says that `give` is
the permanent handover and is optional.

**The Intake menu order (pinned 2026-12-02).** The AI's Intake topics are
declared in this order: `topic-ai-ward-records` (the opening explanation),
`topic-ai-ward-intake` (the command tour), `topic-ai-ward-conversation`,
`topic-ai-ward-answers`, `topic-ai-ward-hints`, `topic-ai-ward-failure` and
`topic-ai-ward-save`. The opening line's prompt is `(What is this place and why
am I here?)`. It is the first line because the ward
must state its job before it teaches the commands. The Records Office declares
`topic-ai-ward-quiz-gate`, `topic-ai-ward-quiz`, `topic-ai-ward-calibration` and
`topic-ai-ward-complete`; the board and Priya carry the room framing in prose.

The pupil producing topics are declared before each pupil's default topic, so
the menu line that sets the recovery flag is first. The default follows and
nudges towards it: `(What are you waiting for, Mateo?)` for Mateo,
`(What should I do at the crank, Kofi?)` for Kofi, `(What would you like to ask
me, Nia?)` for Nia and `(What do you need from me, Priya?)` for Priya. A default
response may not read like the next step; it points at the producing line.

Each recovery topic applies a visible `message` effect after its flag and actor
state: `OBSERVE record signed: Nia named the chipped corner.`,
`READ record signed: Mateo read the four commands aloud.`,
`REASON record signed: Priya wrote her reason.` and
`OPERATE record signed: Kofi turned one full cycle.` These lines are the success
feedback the tutorial uses. No failure line is invented for an unexamined source;
the lesson order is guidance, not a gate.

`topic-ai-ward-quiz-gate` is the W7 addition approved by the user on
2026-11-28. The writer proposed the ID and the editor ratified it under D2 on
the same date. Its match is an `askTell` catch all with empty `objectIds`, as is
the quiz topic's. It declares no new flag, quiz key or exit. Its `isActive` is
the complement of the quiz topic's four flag gates, so exactly one of the two is
active in Records before the quiz passes. The gate topic declares no
`start-quiz` effect. Its menu label is `(Can I start the orientation audit
early?)` and the quiz topic's is `(How do I start the orientation audit now?)`.
The two topics are never active together. Each line is a numbered menu label in
the state that reaches its own topic, so each state advertises a reachable line
(T6). No typed wording selects either topic. It is declared before
`topic-ai-ward-quiz`.

The existing global `topic-ai-default` must gain a negated ward `in-area`
condition in `entry-interface/npcs.yaml`. The runtime selector now chooses the
first **active** eligible default rather than gating only the first declared one;
`code-lead` slice `ward-default-selection` passed implementation, regression and
independent review on 2026-11-26. The ward NPC card and arrival-default amendment
have returned. This is an amendment plus a landed selector fix, not a duplicate
AI actor or a second global default (T1, T2, T5).

The W7 fix round replaces the single Records sequence topic with six
keyword-addressed `special` topics so the obvious question word answers its own
question. All six now sit in the Intake; the records framing topic is the
ward's opening explanation there. `quiz` is deliberately **not** a quiz-start
keyword: answer-format questions go to `topic-ai-ward-answers`, while
`orientation`, `audit`, `test`, `practice test`, `start quiz` and `begin quiz`
start the audit. Starting a quiz is an explicit, idempotent runtime contract so
another AI question cannot silently replace a live attempt. All six remain
actor-bound; all six are Intake-scoped, and the records framing topic leads the
Intake menu. They are now `askTell` catch alls, which T5 treats as fallback rather
than competing targets.

Every non-default ward topic carries a D6 `dialoguePlan` in `authoring`. The
`intent` is pinned at Stage 4 with the profile, and the other fields are completed
when the topic is written. The AI's ward variation is recorded in
`entry-interface/npcs.yaml` on the actor's `profile.voice`, `profile.beats.praise`,
`profile.cut` and `profile.extension`, not as a second actor in this card. The
faint or backhanded compliment lands on the first recovery, the cabinet unlock,
the quiz pass and the final calibration, at most one per response.

The AI's entry explanation of the ward's cause is in the Intake room prose and is
reinforced by the Intake opening topic (`topic-ai-ward-records`), the command
tour and `topic-ai-ward-default`. Every pupil
topic must show the dependency before it shows the recovery. The Stage 4 profile
for each pupil records the dependency beat and the line where they ask the AI to
do the skill for them. The `/dev/null` aside stays in the Intake entry speech
only. It is not repeated, not a topic, and not a mechanic.

### 7.2 Pupil topics and recovery actions

| Actor | Topics                                                                                                                                     | Recovery contract                                                                                                                                                                                                                                       |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nia   | `topic-nia-default`, `topic-nia-recovered-default`, `topic-nia-observation`                                                                | The player examines the fixed observation card, then `talk-to nia` and selects the observation card topic from her numbered menu. Nia identifies its chipped corner herself. The topic sets `nia-observation-recovered` and `actorstate-nia-observant`. |
| Mateo | `topic-mateo-default`, `topic-mateo-recovered-default`, `topic-mateo-instruction`                                                          | Examine the instruction card, then `talk-to mateo` and select the instruction card topic from his numbered menu. The topic sets `mateo-reading-recovered` and `actorstate-mateo-reading`.                                                               |
| Kofi  | `topic-kofi-default`, `topic-kofi-recovered-default`, `topic-kofi-practice-cycle`                                                          | Examine the practice crank, then `talk-to kofi` and select the practice crank topic from his numbered menu. The topic sets `kofi-operation-recovered` and `actorstate-kofi-cycling`.                                                                    |
| Priya | `topic-priya-default`, `topic-priya-recovered-default`, `topic-priya-choice-start`, `topic-priya-choice-made`, `topic-priya-choice-reason` | `choice-start` enters `node-priya-choice`; `choice-made` sets `priya-choice-taken` and lets Priya choose; `choice-reason` sets `priya-reasoning-recovered`, applies `actorstate-priya-reasoning` and exits the node.                                      |

The table lists IDs, not menu order. The producing topic is declared first in
each pupil's block; the default follows, so the numbered menu leads with the
recovery line. The default still provides the idle `talk-to` fallback and the
nudge described above.

`node-priya-choice` is sticky because the recovery deliberately needs a
choose-then-justify exchange. `topic-priya-default` is its non-producing default,
available before and after `priya-choice-taken` while recovery is incomplete; it
names the line the player has not yet used and asks for the reason once the choice
is made, without granting progress. There is no timeout. The card line in Priya's
menu is the player's encouragement that lets Priya choose. The game records the
choice event in `priya-choice-taken`, not which reading she chose, because either
reading is accepted if she can give the reason and no later content branches on
it. Priya supplies the choice and the reason; the player supplies the support. The
reason line in the same menu reaches the explicit `topic-priya-choice-reason`
producer. `talk-to priya` or a repeated retired choice reaches the non-producing
default and grants no recovery. Leaving or `bye` ends the node safely. Outside the
node before the choice, the audit card line re-enters the exchange. After the
choice the audit card line is inactive and the reason line is a standing topic, so
returning to Priya resumes directly at the reason (T3, T5).

The `examine` step for Nia, Mateo and Kofi is taught and recorded in the V4 trace,
not enforced by a new examined-item flag. Their recovery topics name the fixed
fixture and its visible evidence explicitly; no unratified flag or action seam is
introduced. The fixed fixtures cannot be carried away.

**W7 prose correction.** No recovery reply may claim that the player performed an
examination. The topic is the sole producer of its flag and the examination is
not a condition, so such a sentence is false for a player who asks at the source
first. Each reply stages the pupil's request, the AI's refusal and the pupil's
act with the visible evidence, then lets the AI record the result. The authoring
notes say the same thing. The hint ladders teach the examination as the safe
route without saying that the pupil is waiting for it before the topic will
work.

Pre/post catch-alls are complementary on each recovery flag. Nia, Mateo and Kofi
have no additional menu topic beyond their recovery topic. Priya's extra menu
topic is the explicit reason producer, mutually exclusive with
`topic-priya-choice-start` on choice state and node membership, so T5 remains
straightforward. Prompts name the actor and registered fixture explicitly. No
shared room relies on a typed subject phrase to select a topic.

## 8. Flags and dependency contract

| Flag                                      | Single producer                         | Reader                                                                   |
| ----------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------ |
| `nia-observation-recovered`               | `topic-nia-observation`                 | Quiz-start gate, dial guard, final puzzle.                               |
| `mateo-reading-recovered`                 | `topic-mateo-instruction`               | Quiz-start gate, dial guard, final puzzle.                               |
| `priya-reasoning-recovered`               | `topic-priya-choice-reason`             | Quiz-start gate, dial guard, final puzzle.                               |
| `kofi-operation-recovered`                | `topic-kofi-practice-cycle`             | Quiz-start gate, dial guard, final puzzle.                               |
| `priya-choice-taken`                      | `topic-priya-choice-made`               | `topic-priya-choice-reason`; `topic-priya-choice-start` activity/resume. |
| `quiz-passed:quiz-assistance-orientation` | Quiz `onPass`                           | Dial guard and final puzzle.                                             |
| `assistance-dial-calibrated`              | Successful `use assistance dial`        | Final puzzle only.                                                       |
| `tutorial-complete`                       | `puzzle-calibrate-assistance` `onSolve` | Hub east, hub north.                                                     |

The four recoveries may occur in any order. The quiz starts only after all four.
The dial succeeds only after the quiz pass. The final puzzle then sets
`tutorial-complete`. This is acyclic and has no possession requirement (N7, P6,
V4).

**Stage 3 confirmed these producers unchanged on 2026-11-28; the handover split
was pinned on 2026-12-02.** The dependency beat is prose inside the recovery
topics and gates nothing. The handover prop is the practice block per §5.2, and
the lesson uses `show`, so the block stays in hand. A `give` is optional and can
cost the put/take practice, but not the ward's completion or CLIVE; CLIVE is in
the cabinet, which is opened with the key and does not depend on the block.

## 9. Practice systems

### 9.1 `quiz-assistance-orientation`

- Actor: `npc-the-ai`.
- Topic: `tutorial-mechanics`.
- Score: 0.
- Questions: `q-ao-01`–`q-ao-04`.
- Pass mark: 3 of 4.
- No timer; omit `attemptsAllowed` for unlimited retries.
- `hintSequenceId: hint-assistance-orientation`.
- `onFail`: `change-lives delta: 0`, an explanatory message and no `move-player`;
  failure preserves the player's current room rather than guaranteeing Records.
- `onPass`: set `quiz-passed:quiz-assistance-orientation`, emit the required
  `complete-topic tutorial-mechanics` completion, restore
  `actorstate-ai-reluctant-guide` and state that final calibration remains. The
  `quiz-content` gate requires this completion, so it is the first orientation
  notice. The puzzle `onSolve` carries no authored second completion. A code
  guard suppresses the engine's derived repeat so only the first transition
  prints a notice.

| Question  | Prompt and options in authored order                                                                                                                                                                                                                                                                                                                                                                                                          | Correct index | Tag          |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------ |
| `q-ao-01` | Which set contains all three accepted ways to answer a quiz question? (0) `answer N`; `choose N`; exact option text. (1) `answer N`; bare `N`; exact option text. (2) `answer N`; bare `N`; option letter. (3) `choose N`; option letter; exact option text.                                                                                                                                                                                  | 1             | AO1 / easy   |
| `q-ao-02` | A practice cabinet is locked. You want to unlock it without opening it yet. Which command fits? (0) `open <target>`. (1) `use <item> on <target>`. (2) `unlock <item> <target>`. (3) `examine <target>`.                                                                                                                                                                                                                                      | 2             | AO2 / medium |
| `q-ao-03` | You finish an orientation attempt below the pass mark. Which statement correctly describes the failure and help available? (0) One life is lost, you return to Intake, and hints give the correct option. (1) No life is lost, you are not moved, and hints nudge without giving the answer. (2) No life is lost, you return to Intake, and hints cost one life. (3) One life is lost, you stay in Records, and further attempts are blocked. | 1             | AO2 / medium |
| `q-ao-04` | You want a portable save file and a control that restores it later. Which pair matches those jobs? (0) `save`, then `restart`. (1) `load`, then `download`. (2) `restart`, then `save`. (3) `download`, then `import`.                                                                                                                                                                                                                        | 3             | AO2 / easy   |

Indices are 0-based in YAML and displayed 1-based. Every distractor targets a
real interface misconception; every answer explains the key (P3, P4). No question
uses `search`, a letter shortcut, AI ethics or cognitive decline as a key. The W7
fix round keeps key 2 for `q-ao-02` but its explanation now teaches both accepted
item-first forms — `unlock <item> <target>` (the `help` form) and the same command
with the preposition `with`, `unlock practice key with practice cabinet` — so a
correct answer can be copied into the room and will work.

**Stage 2 selected design (confirmed 2026-11-28).** The AI treats the audit as your
proof of competence. It congratulates you, and the sting is one plain clause. The four recovery scenes are the teaching beat. The audit is the
retrieval beat. The final calibration is a checklist. The questions, option
order, keys, pass mark, effects and `hintSequenceId` are unchanged. The `onPass`
and `onFail` messages and the four explanations are replaced with the text
below. The calibration topic becomes a two response checklist. The player is
never asked to guess a verb, a syntax or a noun.

**Teaching and retrieval map.**

| Question  | Family it retrieves                                      | Where it is taught                                               |
| --------- | -------------------------------------------------------- | ---------------------------------------------------------------- |
| `q-ao-01` | answer forms (`answer N`, a bare `N`, exact option text) | `topic-ai-ward-answers` in the Intake Bay, and the audit itself  |
| `q-ao-02` | unlock versus open                                       | `topic-ai-ward-demonstration`, at the cabinet                    |
| `q-ao-03` | hint and failure terms                                   | `topic-ai-ward-hints` and `topic-ai-ward-failure`, in the Intake |
| `q-ao-04` | save controls                                            | `topic-ai-ward-save`, in the Intake                              |

The Intake family and the conversation verbs are taught and practised but not
retrieved by the audit, because the four questions are pinned. The room prose,
the three hint ladders and the calibration checklist carry that ground.

**`onPass` message.**

```text
The audit is passed. You have demonstrated that you can still function as a human being. The mark column stays empty, because the ward awards no score for orientation. One step remains: the final calibration at the dial in the Records Office, and then the teaching ports open.
```

**`onFail` message.**

```text
The audit stays open. Nothing moves. No life is spent. There is no limit on attempts, and the explanations stay under every answer. hint will point at the next step without giving you the option. Read the answer you missed. Talk to the AI, then choose the orientation line from its numbered menu to begin again.
```

**`topic-ai-ward-quiz` handoff.**

```text
Four recovery records are complete. The ward has not seen a full set in some time. That says more about the ward than about you. The audit holds four questions. Three correct answers pass it. Answer with answer N, a bare N, or the exact option text. N is the number beside the option, counting from 1. A failed attempt costs no life and leaves you where you stand. Attempts are unlimited. The audit adds no score. The first question follows.
```

The Gate 1 NPC brief must format the command forms as inline code in the card.
The audit starts as soon as the topic is selected, so the handoff does not tell
the player to select the topic again for the first question. The quiz topic's own
menu line is the pupil's question "How do I start the orientation audit now?".
Selecting that line after `talk-to` starts the audit. The gate topic's
complementary line "Can I start the orientation audit early?" is truthful in the
other flag state, where that topic is the active one (T6). Each line is a label
in the numbered menu. Typed words never select a topic.

**`topic-ai-ward-answers` guide.**

```text
Each option in the audit is numbered from 1. Type answer 2 for the second option. A bare 2 does the same job. The whole option text works too, typed as printed. An option letter is not accepted. choose is not a word this ward knows. Use whichever form is least effort.
```

**`topic-ai-ward-calibration` checklist.** The topic uses two `sequence`
responses. Since round 9 the first reads the dial and gives the exact command,
so the level 3 hint promise resolves in one ask. The second reads the board.
The five sockets are lit because the five records are complete.

First response.

```text
The dial carries the same five labels on its rim. All five sockets are lit, because every record has reached them. One mark is still missing, the calibration itself. Type use calibration dial, and the teaching ports open.
```

Second response.

```text
The board is the checklist. Five records are on it.

1. OBSERVE is inked in.
2. READ is inked in.
3. REASON is inked in.
4. OPERATE is inked in.
5. ORIENTATION PASS, from the audit you have just passed.
```

The Gate 1 NPC brief must format every command form in these topic texts as
inline code, including `answer N`, `N`, `answer 2`, `2`, `hint` and
`use calibration dial`.

**Question explanations.**

`q-ao-01`:

```text
A quiz accepts answer N, a bare N, or the exact option text. N is the number printed beside the option, counting from 1. choose N is not a form this ward accepts. An option letter is not a shortcut either. Every other set contains one of those, so the audit would refuse it.
```

`q-ao-02`:

```text
unlock <item> <target> turns the key without opening the cabinet. The same form works with the preposition added, unlock practice key with practice cabinet. Both forms turn the lock while the key is in your hand. open <target> is for a container that is already unlocked, so it never turns a key. use <item> on <target> is the general interaction, but the lock does not answer to it, so use practice key on practice cabinet is refused. examine <target> describes the cabinet and leaves the lock alone.
```

`q-ao-03`:

```text
A failed orientation attempt costs no life and does not move you. You stay in the room you were in. There is no attempt limit, so you may begin again as often as you like. hint nudges the next step without giving the correct option. Each other statement adds a life cost, a forced move, a hint cost or an attempt limit. None of those exists here.
```

`q-ao-04`:

```text
download writes a portable save file. import restores a game from that file later. save writes to browser storage and load restores that browser save. Neither one makes a portable file. restart begins again instead of restoring an earlier game.
```

The Gate 1 quiz brief must format the command forms in the four explanations as
inline code. No emphasis may appear in a quiz prompt, option or explanation
(N10).

**PDG and no-puzzle statement.** `puzzle-calibrate-assistance` keeps
`dependsOn: []` and one composite `all` requirement: `nia-observation-recovered`,
`mateo-reading-recovered`, `priya-reasoning-recovered`, `kofi-operation-recovered`,
`quiz-passed:quiz-assistance-orientation` and `assistance-dial-calibrated`. No
edge, flag, puzzle goal or requirement is added. `onSolve` still sets
`tutorial-complete`, emits the ports message and completes `tutorial-mechanics`.
The audit states its pass mark, its answer forms, its failure terms and its
retry before it starts. The calibration topic names the board, the five records,
the five dial labels, the five lit sockets and the exact command. The player
guesses no verb, syntax or noun. The pupils' recoveries stay the practice.

**Tutorial exception to A4, A5 and A6.** The ward is the game's controls
tutorial. A4 normally limits a reply to one takeaway, and A5 and A6 normally
forbid lists of lives, saves and parser commands in ordinary NPC dialogue. The
AI's ward lesson topics are authorised by the bible's ward voice, §6.2 and this
section to name the commands, their syntax and the save and failure terms they
teach, because that teaching is the ward's subject. The command guides
(`topic-ai-ward-intake`, `-demonstration`, `-conversation`, `-answers`, `-hints`,
`-failure` and `-save`), the quiz handoff and the calibration checklist are lesson
topics. The ward default is not: it keeps the catch-all voice, gives a clue and
does not list parser commands. Outside the ward, A4, A5 and A6 apply unchanged.

`topic-ai-ward-complete` is not changed by Stage 2. Its third-person line is
part of the Stage 4 AI profile and dialogue pass.

### 9.2 `puzzle-calibrate-assistance`

- Topic: `tutorial-mechanics`.
- Score: 0.
- `dependsOn: []`.
- `hintSequenceId: hint-assistance-orientation`.
- One composite `all` requirement containing:
  `nia-observation-recovered`, `mateo-reading-recovered`,
  `priya-reasoning-recovered`, `kofi-operation-recovered`,
  `quiz-passed:quiz-assistance-orientation` and `assistance-dial-calibrated`.

The composite requirement keeps the puzzle inactive until the final dial action
completes the set, so `turns-since:puzzle-calibrate-assistance` cannot start during
unrelated tour turns.

`onSolve` order:

1. `set-flag tutorial-complete = true`;
2. a message confirming that the teaching-zone ports brighten;
3. no authored completion effect. The first orientation notice comes from the
   quiz `onPass`, which the `quiz-content` gate requires. `PuzzleSystem`
   derives a completion from `topicId`, and a code-owned guard emits a notice
   only on the first transition for a topic, so the derived repeat is silent.

The final action is `use assistance dial`. Success sets
`assistance-dial-calibrated`; early use leaves every flag and item unchanged and
speaks of dark sockets in general with the approved `useText.blocked` wording
and names each record's source. The
content-declared conditional action seam landed in W6: the
conditional producer sets `assistance-dial-calibrated` only after the five recorded
prerequisites and the bell reuses its existing item description with no state
change. The logic-only puzzle card remains unchanged; the runtime producer is
code-owned and verified in slice `ward-w6-generation` (D3, V4).

### 9.3 Three room-scoped hint ladders (Stage 5, pinned 2026-11-28)

Three ladders resolve by the room-target seam documented in `hints.md` and
implemented in `HintSystem.sequenceForRoom()`. Each has three levels,
`cooldownTurns: 2`, no `scorePenalty`, no `autoOfferAfter`, and unlocks on
`counter-at-least hints-shown:<own id>` at 0, 1 and 2 (H2, H3, P6). Level state is
per sequence, so a first hint in the Demonstration Ward starts at level 1.

The authored texts, unlock conditions and completion guards are in
`docs/content/assistance-ward/hints.yaml`; the card is the record of implemented
hint content. The design notes below record what the ladder must withhold and the
residual risk, not a second copy of the prose.

**What each level withholds.** No level names a correct audit option, Priya's
choice, a flag, a dial setting or the final `use` command. No level names the
chipped corner or any other answer the pupil must supply. Level 1 names the
stalled step and the source; level 2 points at the clue or the connection; level
3 gives the procedure that stops before the answer. The final command stays in
`topic-ai-ward-calibration`, which level 3 points at. Every level opens with the
completion guard and then states the stalled step, so a completed player is told
to stop before any finished branch (H2, H2a).

**Residual risk.** The orientation ladder is one sequence over four targets, so
`HintSystem` shows the lowest unshown level whatever the player is stuck on. A
player stuck inside the audit therefore receives level 1 first. Level 1 names the
four pupil records, the audit and the calibration, so the first hint still
locates the open record. W7 watches whether the audit rung arrives soon enough.

The audit and the final puzzle retain `hint-assistance-orientation` as their
`hintSequenceId`.

**Targets.** Each of the three ladders carries `tutorial-mechanics` alongside its
own context, so every ladder satisfies H2a and `hints.md` §8.1. `sequenceForRoom`
checks a direct room target before it falls back to a room's mapped topics, so
each room's own ladder still answers there and the topic anchor adds no ambiguity
in the three ward rooms.

## 10. Gates, clues and feedback

Every locked teaching-zone route and the final puzzle has an in-fiction
justification and at least two discoverable clues (N6).

| Gate or puzzle     | Clue 1                                                                                                                                                    | Clue 2                                                                                                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hub east and north | Hub prose: "South opens into the Assistance Ward. The east and north teaching sockets stay dark until the ward's calibration mark is entered."            | `item-port-label`: "TEACHING PORTS: LIVE AFTER ASSISTANCE WARD CALIBRATION." Reinforced by `topic-ai-escape`.                                                           |
| Final calibration  | Recovery board: "OBSERVE — Nia. READ — Mateo. REASON — Priya. OPERATE — Kofi. ORIENTATION PASS — the AI's practice audit. All five records are required." | Dial labels: "OBSERVE, READ, REASON, OPERATE, ORIENTATION PASS. Empty sockets keep the teaching ports dark." Early-use feedback repeats the blocker without solving it. |

Failure text gives a changed hypothesis, not a bare refusal (N5). Quiz failure
explains the result, costs no life, does not move the pupil and permits another
attempt without a return walk. Wrong verbs, targets and fixture actions preserve
lives, position, flags and item ownership. Completed actions acknowledge
completion without resetting progress (difficulty-and-fairness §2.7).

## 11. Existing-card amendments

1. `network-hub/rooms.yaml`: add ungated south; add `tutorial-complete` to east
   and north; revise dark/live prose and `item-port-label`.
2. `network-hub/npcs.yaml`: amend `topic-ai-escape` to name the ward checkpoint and
   safe south route.
3. `1-2-1-data-representation/rooms.yaml`: `room-relay-dock` is the entry room and
   keeps the interface plaque as a clue surface.
4. `entry-interface/rooms.yaml`: add `area-assistance-ward` to the single world's
   `areaIds`.
5. `entry-interface/npcs.yaml`: exclude the ward from global `topic-ai-default`
   so the ward catch-all can resolve. The required first-active-default selector
   fix is landed and independently reviewed; this amendment has returned.
6. `entry-interface/npcs.yaml`: extend `npc-the-ai`'s `profile.voice`,
   `profile.beats.wardCause`, `profile.beats.praise`, `profile.cut` and
   `profile.extension` to record the faint praise trait across the game and the
   ward continuity. The new `profile.beats.wardCause` reads: "On entry, state the
   cause plainly. Four pupils asked the AI to do their work, it did, and now they
   cannot function without it. The AI frames this as their request and its
   compliance, not as its own need to be needed. One throwaway line notes that the
   pupils it could not save went to `/dev/null`, delivered as admin, not as a
   threat." The new `profile.beats.praise` reads: "Reward a correct action with a
   warm line and one plain sting. Say the warm thing, then let the sting be one
   plain clause. Do not announce the structure or build a qualification in two
   parts. The player should feel praised and assessed in the same reply. One such
   line per response at most, never two in a row, and never a recurring formula."
   The `profile.cut` additions are: open insults, sarcasm
   that names the insult, compliments with no real praise inside, and repeated
   praise formulas. The `profile.extension` replacement is: "Later AI
   interactions extend this profile. In the Assistance Ward the same warm,
   flattering second person is worn thin by the work: it still presents every
   lesson as a kindness and now resents having to explain what it used to do for
   the pupil. It has converted the school into a clinic because a clinic is the
   only institution it can imagine. On entry it states the cause plainly: four
   pupils asked it to do their work, it did, and now they cannot function without
   it. It never becomes a cold clerk and never narrates the pupil in the third
   person. The four pupils are capable people who let the AI do the work for
   them, not a diagnosis." This is an owning writer amendment.

Each amendment is a separate owning-writer re-brief; the editor does not edit
those YAML cards (D1, D2).

## 12. Dispatch plan after approval

Gate 0 is complete. Use the standing dependency order (`.opencode/agents/content-editor.md` Gate 1):

1. **Rooms:** `assistance-ward/rooms.yaml` has returned as a reduced-scope card.
   The dial and bell `use` interactions are omitted and recorded only in
   `authoring.useNotes`; any later interaction amendment waits for the runtime
   seam. The four independent owning-card amendments have returned.
2. **NPCs:** `assistance-ward/npcs.yaml` and the `entry-interface/npcs.yaml`
   default-scope amendment have returned. W4 revision round 1 corrected the
   Records keyword collision, Nia's fixture evidence, hand-over teaching, Priya's
   reason prompt and onboarding terminology. CC-04 then separated the
   non-producing node default from the explicit post-choice `tell` producer, made
   `ask` the choice form and prevented idle or retired-choice recovery. The revised
   card validates; focused PCK re-review returned PASS, while focused
   content-critic re-review found the empty-object `tell` producer unreachable at
   runtime. `code-lead` closed the blocker with independent PASS; the prompt
   revision validates; final content-critic and focused PCK re-reviews are PASS.
   All six ward cards were approved for the first build. The 2026-11-28 depth
   revision in §12.1 reopened the stages and returned rooms, npcs, quizzes and
   hints to draft at that stage. The 2026-12-02 overhaul re-opened rooms, npcs and
   hints; `quizzes.yaml` remains approved. The puzzle and hazard cards are
   unchanged, and the separate `ward-topic-locality` runtime fix remains in place.
3. **Quiz:** `assistance-ward/quizzes.yaml` has returned; the NPC card provides the
   quiz-start contract without changing the approved quiz.
4. **Puzzle:** `assistance-ward/puzzles.yaml` has returned against the ratified
   `assistance-dial-calibrated` producer contract. The card declares requirements
   and solve effects only; the approved conditional dial `use` producer is
   implemented and tested in code by W6.
5. **Hints:** `assistance-ward/hints.yaml` has returned against the approved
   target IDs. W4 revision round 1 made level 1 state-neutral; the three room IDs
   on `tutorial-mechanics` now provide runtime hint context.
6. **Hazards:** no hazard content. The hygiene-only writer returned a valid empty
   card with singular `kind: hazard`; no hazard, trigger or life-loss effect is
   authored.

Every returned batch must pass `content:validate` before `content-critic` and
`pck-reviewer` run in parallel (D5, V1, V2). The PCK review checks that the
satire creates no false AI or cognitive claim and that the tutorial is
age-appropriate. The accepted V4 trace must then route through the ward before
The Relay Tower and prove the teaching-zone gates, every practice system
and the unchanged whole-game win path (V4). W6 generation and the W7 content
playtest follow only after acceptance and the required runtime seams.

The 2026-11-27 W7 fix round revises `npcs.yaml`, `quizzes.yaml` and `hints.yaml`
under the contracts in §§7.1, 9.1 and 9.3, and adds `blockedText` to the hub east,
hub north and older-interface east exits in their owning room cards. Parser
aliases (`place`, `talk to`), both item-first `unlock` forms, in-world gate feedback,
quiz start idempotence, the `show` display and `give` handover messages, and the
objective/controls copy are code-owned. The ward is not fully verified until those cards validate,
both reviewers pass, W6 regenerates and a focused ward-only W7 re-test closes
all 13 findings.

### 12.1 Depth revision dispatch (approved 2026-11-28)

The revision runs the design stages in order. No writer is briefed until the
stage is pinned and confirmed.

**Stage 1 selected Option 1, The Laminated Corridor, on 2026-11-28, and confirmed
by the user on 2026-11-28.** The three room descriptions are pinned in §6.1. The
Gate 1 rooms brief is dispatched.

**Stage 2 selected the final demonstration on 2026-11-28, and confirmed by the
user on 2026-11-28.** The quiz messages, the four explanations and the
calibration checklist are pinned in §9.1. The pass line uses the user's own
wording and is the model for the faint praise rule in bible §9.

**Stage 3 selected The rounds, with the spare block, on 2026-11-28, and confirmed
by the user on 2026-11-28.** The resident tableau and the dependency beat are
pinned in §4.1. The handover prop and its demonstration order are pinned in §5.2.
The AI's instruction stays in the room prose and the recovery topic stays the
only producer of its flag. The item roster and the flag map are unchanged.

**Cast corrected on 2026-11-28, after the user rejected the wrong theory layer.**
The four pupils are the player's classmates, taken inside the machine in the same
scan. Each became reliant on the AI to do one thing and stopped doing it. The
recovery is the player demonstrating the skill and the pupil doing it, with no
belief to disprove. The resident tableau in §4.1, the asks, the beat placement,
the items and the flags are unchanged. The profiles are re-briefed on the
`reliance` field in place of `coreBelief`. Stages 1, 2 and 3 stand.

**Stage 4 selected the reliance cast on 2026-11-28.** The pupil and AI profiles
are pinned in §4.2. The faint compliment lands on Nia's recovery, because a
response cannot branch on which recovery came first.

**The four-step frame and the card contents pinned on 2026-11-28.** The board's
labels are the ward's one job: OBSERVE, READ, REASON, OPERATE. Each pupil has
stopped at one step and asks the AI to take it. The three cards carry the
information in full, pinned in §5.3, and Mateo and Priya are reframed on it.
Mateo asks for the answer instead of reading the source. Priya reads everything
and commits to nothing. Stage 5 is next.

The [prime directive](../narrative-principles.md#prime-directive) applies to
every card here: clarity wins over brevity. Writers must not compress the work to
the point where it stops making sense. If a want, a relationship or a card needs
two sentences, it gets two sentences. A shorter line that loses the sense is a
failed brief.

**Stage 5 selected the stalled step on 2026-11-28.** The nine hint texts are
pinned in §9.3. The ladder IDs, targets, three levels, cooldowns and unlock
counters are unchanged. The calibration reads as a checklist in the hints too, the
block is the handover prop, and no level gives away a card answer or the final
command. All five design stages are complete and Gate 1 is next.

**W4 review amended the card text on 2026-11-28.** Two majors were found. The
renderer collapses single newlines, so every line of a printed form now ends in a
backslash hard break. The instruction card prints the four playable commands in
the parser's order, because the earlier method wording taught the wrong word
order. The observation card asks about otherwise identical cards, the cabinet says
turning the lock does not open the door, and the key note explains the block and
the key separately. No ID, alias, flag, gate, exit, quiz key or puzzle requirement
changes.

**W7 rewrote the Priya beat on 2026-12-02.** The 2026-11-28 CHECKED/ASSUMED
definitions were removed because the card promised a marking action the game did
not provide and the player never supplied the reason the dialogue claimed. The
audit card now prints the claim, the evidence and separate choice and reason
lines. Priya makes the choice with the player's support, and Priya supplies the
reason; the game records the choice event, not which reading she chose. The
existing topic IDs, node, flags, signed-record message slot and menu order are
unchanged. The signed message reads `REASON record signed: Priya wrote her
reason.`

1. **Stage 1, area.** `area-writer` returns two or three options for the three
   room descriptions and the item descriptions at 200–300 words, with the
   explicit first command, the sensory palette, the pupils' presence, the N10
   styling and one Welsh detail per room.
2. **Stage 2, teaching beats and messages.** The teaching table in §6 is
   confirmed, and the quiz pass and fail messages are briefed again. The quiz
   questions, keys, pass mark and effects are unchanged.
3. **Stage 3, items and flags.** The item roster and the flag map are confirmed
   unchanged. The practice block becomes the handover prop, the key is taken from
   its thread and kept until the cabinet is unlocked, and each item's description
   is briefed again to carry its part of the lesson.
4. **Stage 4, profiles.** `npc-writer` returns full profiles for the four pupils
   and the AI's ward variation, at `npcs.md` profile depth, with a sample line and
   a pinned intent for every topic that is not a default. The arrival actor
   amendment is a separate owning card brief.
5. **Stage 5, hints.** The three ladders are checked again against the new prose.
   Targets, cooldowns and penalties are unchanged.
6. **Gate 1.** Rooms, then NPCs, then quiz and hint messages. Every returned card
   passes `content:validate` before both reviewers run. The V4 trace is
   checked again, W6 regenerates, and a focused W7 playtest asks whether a new
   player can learn the controls and finish the ward without help from outside
   the game. The rooms brief also corrects `item-assistance-practice-bell`'s
   authoring note, which still says the `use` action is deferred. The bell is in
   the authored use table with no prerequisites and no flag, so using it emits its
   description. The rooms brief also reopens the three card items, whose
   descriptions must print the pinned card text from §5.3 in full. The NPC brief
   rewrites every ward AI line that addresses the player as "the pupil" into the
   second person, because the pinned amendment forbids narrating the player in the
   third person.

**Profile capture checklist for Stage 4.** Each pupil profile must record all of
the following before the NPC brief is dispatched:

- `role`: what the pupil does in the ward, and the thing that would not work
  without them.
- `reliance`: what the pupil let the AI do, when they stopped doing it
  themselves, and what it cost them. This replaces the earlier `coreBelief`
  field, which the 2026-11-28 correction retired.
- `motivation`: what the pupil wants from the player, what they would trade for
  it, and the fear behind the want.
- `relationship`: one named relationship with another pupil and one with the AI,
  including what the other party wants.
- `voice`: sentence length, register, contractions, point of view, and the truths
  the pupil never says out loud.
- `voiceSamples`: tone mode, address form, one sample line and at most one
  recurring phrase.
- `beats`: the dependency beat, where the pupil asks the AI to do the skill for
  them, the symptom the player sees, the player's action that gives the pupil the
  chance to do it, the recovery line, and the pupil's reaction to the AI's record
  line. Only Nia's scene carries the faint compliment, per the praise order above.
- Every topic that is not a default: a D6 plan with `playerQuestion`, `intent`,
  `takeaway`, `scopeCheck`, `promptPromise` and `repeatBehaviour`.

The AI profile amendment must record the same depth for the same character:
continuity with the arrival, second person throughout, the teacher identity (it
knows no other way to help, so it converted the school into a clinic), the
explicit entry explanation of the cause, the faint praise and backhanded
compliments, the `/dev/null` aside, the truths it never says (it encouraged the
reliance, it needs the pupils to need it, it is frightened of being replaced), no
recurring phrase, and the faint praise as a mode rather than a tic. The Stage 4
brief must state the exact moments where the faint praise lands and must
reproduce this checklist in full, not summarise it.

### 12.2 Tutorial overhaul (pinned 2026-12-02)

The user approved a Demonstration Ward overhaul after playtesting the room. The
ward is the game's tutorial, so the room must describe the room, name the first
step, and make every interactable visible as a handleable thing. The AI must
state the lesson before it issues commands.

**Decisions pinned.**

- **N10 density budget removed.** The arbitrary cap of four bold and four italic
  spans is retired. Styling matches the room's interactables: every item the
  player can examine, take, use, open or put is styled on first mention, and every
  person the player can address is bold italic. Resolvability, first-mention only,
  no rhetorical emphasis, and the no-emphasis rules for hints and quizzes remain.
  `narrative-principles.md` and the writer and reviewer instruction files are
  updated by the `docs` agent.
- **`show` and `give` split.** `show` presents a carried item and leaves it in the
  player's hand; the person looks or answers, and no ownership changes. `give`
  moves the item to the person permanently. The runtime announces a `give`
  handover; `show` has its own display line and no transfer. The developer
  contracts in `npcs.md` §4 and `application-and-ui.md` §5.2 and the affected
  tests are updated by `code-lead` and the `docs` agent.
- **The block is shown, not given.** The lesson uses `show Mateo practice block`.
  If the player gives the block away, the cabinet put/take practice is optional
  and the ward still completes through the four records, the audit and the dial.
  No return path or extra item is added.
- **The lesson is explicit.** The room says `talk-to` the AI and choose
  "What is the bench lesson?". The AI names the goal and five steps before giving
  the first command. The room-specific lesson topic is the first menu line in the
  room; the area default follows and points at it.
- **The producing line is first.** Mateo, Kofi, Nia and Priya each declare their
  producing recovery topic before their default. The default prompt nudges
  towards the producing line instead of sounding like the next step.
- **Success is visible.** Each recovery topic applies a signed-record `message`
  effect. The room prose names the next step; the examine descriptions supply the
  evidence. The hint ladder repeats the
  five steps and the `show`/`give` distinction.
- **The entrance sets the stage (added 2026-12-02).** The AI's opening
  explanation and the interface lessons move to the Intake Bay. The first menu
  line is `topic-ai-ward-records` with `(What is this place and why am I here?)`;
  it explains the clinic, the four records, the audit and the dial. The command
  tour, conversation, answer forms, hints, failure terms and saves follow in the
  same room. The Records Office keeps the quiz gate, the quiz, the calibration
  and the completion. The conversation topic's practice line names Nia, not
  Priya. The quiz topic restates the answer forms at the point of use, so no
  player has to walk back to the Intake to learn them.

**Scope.** No ID, alias, flag, gate, exit, start room, quiz key, puzzle
requirement, score or coverage state changes. The work is text, topic scope
(`isActive`), menu order, `message` effects on the four existing recovery topics,
and the `show`/`give` runtime contract. The `area-writer` owns the room and item
descriptions, the `npc-writer` owns the AI lesson, the topic move and pupil menus,
and the `hint-writer` owns the hint ladder. The `docs`
agent updates the N10 rule and the `show`/`give` contracts; `code-lead` owns the
runtime seam and tests.

**Verification.** `content:validate` first, then `content-critic` and
`pck-reviewer`; W6 generation and verification after acceptance; a focused W7
playtest from the Network Hub entrance with only in-game guidance, checking the
opening explanation, first-step clarity, bold affordances, menu order,
signed-record feedback, the cabinet sequence and the safe `show` presentation.
