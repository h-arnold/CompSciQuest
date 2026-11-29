# Playtest: Assistance Ward, round 9 re-test

- Purpose: content playability and effectiveness review
- Focus: the Assistance Ward round 8 closure revision
- Date: 29 November 2026
- Build: `http://localhost:5224/CompSciQuest/` (already listening; port 5173 was not used)
- Entry: New Game in three browser tabs. Tab 0 is the primary path, tab 1 an isolated tab with Nia's record written, tab 2 an isolated zero recovery tab used for the gated states.
- Guidance read before play: `docs/content/difficulty-and-fairness.md`
- Screenshots: `playtest-ward-r9-01.png` to `playtest-ward-r9-05.png`, repo root

No cards, source, tests, `e2e/**` or walkthrough were read before or during play. All text below is what the browser showed.

## 1. Build identity check (passed)

New Game opened in The Arrival Bay. `east` reached The Network Hub. `south` reached Intake Bay. The Intake arrival contains the exact string `Nine waiting chairs face the counter, not each other`. It addresses the player in the second person (`You will have noticed the chairs`, `Begin with look`). There is no `The AI taps LOOK, then EXAMINE` marker. The AI says `Every pupil here asked me to do the work for them`, never `the pupil`. Build identity passed, so the re-test continued.

The hub also showed the gate clue verbatim: `The east and north teaching sockets are dark until the ward's calibration mark is on record, and carry traffic once it is; their labels carry the same notice.` Screenshot 01.

## 2. Transcript by accepted step

### C2.1 Intake, mechanics and hints

Commands, in order: `look`, `examine observation card`, `take tally token`, `drop tally token`, `inventory`, `score`, `help`, then three `hint` requests with one `look` between each.

- `examine observation card`: `INTAKE OBSERVATION / Item on the counter: one card. / Note the feature that would identify it in a drawer of otherwise identical cards. / Feature: ______________` and `The card is clipped flat, one corner is chipped, and a pencil question mark sits beside the chip. The feature line is still blank.`
- `take tally token`: `Taken.` `drop tally token`: `Dropped.` `inventory`: `You are carrying nothing.` `score`: `Your score is 0.`
- `help`: grouped sections Reading the room, Movement, Looking and handling, People, Progress and Saves. The legend reads `Bold marks something you can examine or use`, `Bold italic marks someone you can talk to`, `Italic marks a way out`. Footer link: `CompSciQuest on GitHub Pages` pointing at `https://h-arnold.github.io/CompSciQuest/`.
- Hint 1: `If Nia's record is written, the OBSERVE step is complete and the open job is east to the Demonstration Ward. If it is not, the observation card is clipped flat on the counter and Nia asks the AI to describe it first. Examine the card yourself with examine observation card, then ask Nia about the observation card. Looking is your job, and the AI will not do it for her.`
- Hint 2: `The OBSERVE step asks for one feature, the detail that would pick this card out of a drawer of otherwise identical cards. Compare the card in front of you with that question before you speak to Nia.`
- Hint 3: `If Nia's record is written, the OBSERVE step is already finished and the open job is east through the doorway to the Demonstration Ward. The tally token is optional carrying practice, not part of the record. If her record is not written, use examine observation card, then ask Nia about the observation card, and she writes the record when you ask. Looking is your job, and the AI will not do it for her.`
- Immediate repeat `hint` gave the cooldown `Think about it for a moment. Give it 2 turns. One ordinary command and you can ask again.`

Fresh tab 1, after New Game and `ask Nia about observation card`, hint 1 and hint 3 both name `east to the Demonstration Ward`. The wording stays conditional (`If Nia's record is written`), so it points east but asks the player to resolve the condition. I record this as confirmed, with the phrasing noted in the fairness review rather than as a defect.

### C2.2 Nia

`ask Nia about observation card`: `Nia lowers the point and names the chipped corner in her own words. The AI writes on the clipboard. 'Well done, Nia. You looked at the card and said what you saw. I have written it in the space provided, which is not large.' She looks at the small space and writes the word chip in it anyway.` Printed prompt `(You could ask Nia about the observation card.)`. Following it again produced `Nia points to the card's chipped corner without waiting to be told. 'That edge is chipped. I saw it myself.'` and the new prompt `(You could ask Nia what she noticed.)`. Both prompts reached their topics.

### C2.3 Demonstration Ward and command family

`east` printed the exact instruction `take practice key, then unlock practice key with practice cabinet, then open practice cabinet ... ask AI about key or ask AI about block will explain the commands again`.

- `take practice key`: `Taken.`
- `unlock practice key with practice cabinet`: `You unlock it.`
- `open practice cabinet`: `You open it. Inside: CLIVE.`
- `ask AI about key` and `ask AI about block` both answered. Together they teach `unlock <item> <target>`, `open`, `close`, `put`, `take`, `show` and `give`, and warn `Both commands move the item out of your hand for good, so hand it over last ... nothing brings it back.` Prompt `(You could ask AI about the key or the block.)` reached its topic on repeat.
- `take CLIVE`: `You take CLIVE from the practice cabinet.` Sidebar changed to `Ducks collected: 1 / 1`.
- `close practice cabinet`: `You close it.` `open practice cabinet`: `You open it.` Both reversible.
- `take practice block`: `Taken.` `put practice block in practice cabinet`: `You put the practice block in the practice cabinet.` `take practice block`: `You take the practice block from the practice cabinet.`
- `show Mateo practice block`: `You hand the practice block to Mateo.`

### C2.4 Mateo and Kofi

- `ask Mateo about instruction card`: `Mateo lowers the card, moves his thumb off the last two words and reads at his own pace. 'UNLOCK. OPEN. PUT. CLOSE.' The AI writes without looking up. 'Recorded. Four commands, read aloud.'`
- `ask Kofi about practice crank`: `Kofi sets his palm on the handle, finds the start mark and turns one cycle until the two chalk marks meet. The AI writes without looking up. 'Recorded. One complete cycle.'`

Both prompts on the record themes repeated to meaningful replies.

Additional ladder check in the same room: plain `hint` there is a third, room specific ladder. Level 1: `You are stuck on the reading step and the turning step, and the cabinet adds a lock and a door that are two separate jobs. The instruction card is in Mateo's grip, with his thumb over the last two words, and the practice crank has two chalk marks facing each other. Look at each source before you act.` An immediate repeat gave the same cooldown `Think about it for a moment. Give it 2 turns. One ordinary command and you can ask again.` Level 2: `The reading step is printed as four numbered commands, and the second line carries the important information. It separates turning the lock from opening the door. The turning step has two chalk marks that meet after one full turn, so the cycle has a clear start and a clear finish.` Level 3: `Examine the instruction card, then ask Mateo about it. Examine the practice crank, then ask Kofi about it. Take the practice key from its thread, then work the cabinet in the order the card prints: turn the lock with the key, open the door, put the practice block inside, then close the door. ... The key is not used up, so it stays in your hand after the lock turns.`

### C2.5 Records Office

`north` reached Records Office. The arrival says `The recovery board hangs beside the door with five record slots, four names inked in and one marked ORIENTATION PASS` and instructs `talk-to Priya, then ask Priya about the audit card`.

- `examine recovery board`: `Four name a classmate: OBSERVE is Nia, READ is Mateo, REASON is Priya, OPERATE is Kofi. The fifth slot is marked ORIENTATION PASS for the audit. All five records are required before the ports open.`
- `examine audit card`: `RECORDS AUDIT / Claim: the observation card has been damaged. / Evidence: one corner is chipped. / CHECKED means you saw the evidence yourself. / ASSUMED means it was only reported to you. / Mark the claim CHECKED or ASSUMED, then give the reason.`
- `examine calibration dial`: `ringed by five sockets. Its labels read OBSERVE, READ, REASON, OPERATE, ORIENTATION PASS.`

Fresh zero recovery tab 2: `examine recovery board` gave the same five slot list. `use calibration dial` gave `The dial does not move. Lit sockets show records already entered, and dark ones still need attention. Each label names its source: OBSERVE comes from Nia's observation card, READ from Mateo's instruction card, REASON from Priya's reason, OPERATE from Kofi's practice cycle, and ORIENTATION PASS from the practice quiz. Fill any remaining sockets, then try again.` Screenshot 02.

### C2.6 Priya audit

`talk-to Priya`, `ask Priya about the audit card`, `ask Priya about CHECKED`, `tell Priya about observation card`. The printed chain was followed exactly: `(Ask Priya about the audit card to enter or resume. If no choice exists, ask her CHECKED or ASSUMED. Once you have chosen, tell her in your own words what you checked and what it showed.)`, then `(Tell Priya in your own words what you checked and what it showed.)`.

Record written: `Priya listens, then writes your reason beside your choice. 'Yes. That is what you checked and what it showed. I have written it in my own words.' ... 'Recorded. A choice, and a reason for it.'` The follow up prompts `(Tell Priya why you chose that column.)` and `(You could ask Priya about her reason.)` also reached meaningful replies.

### C2.7 AI lesson topics

Asked about `records`, `a record`, `conversation`, `answer forms`, `hints`, `failure`, `retry`, `save`. Every one answered. Key lines: `talk-to opens a conversation. ask and tell address a subject. bye ends it`; `Type answer 2 for the second option. A bare 2 does the same job. The whole option text works too, typed as printed. An option letter is not accepted. choose is not a word this ward knows`; `Use the hint command ... It nudges without naming the answer, costs no score and has a short cooldown`; `A failed ward attempt costs no life and does not move you. Retries are unlimited`; `save writes to the browser's own storage ... download makes a portable file ... There is one save, written after every turn. There is no undo`. Prompt variants `ask AI how to talk`, `ask AI how to answer a quiz question`, `ask AI what a hint does` and `ask AI about lives` all reached the named topics.

### C2.8 Orientation gate, failure and retry (zero recovery tab 2)

With zero records, `ask AI about the orientation` replied: `'Four records must be signed first: Nia at the observation card, Mateo at the instruction card, Priya at the audit card, Kofi at the crank. The form will not sign itself.' ... 'Bring me the signed records, and the audit is yours.'` Prompt: `(You could ask AI about the orientation.)` only. No quiz started.

After writing the four records through ordinary room travel and NPC questions, `ask AI about the orientation` started the quiz: `Four recovery records are complete. ... The audit holds four questions. Three correct answers pass it. Answer with answer N, a bare N, or the exact option text. ... A failed attempt costs no life and leaves you where you stand. Attempts are unlimited. The audit adds no score.` Four numbered options printed.

Deliberate failure used `answer 1` four times. Every wrong answer explained the correct form, for example `Incorrect. unlock <item> <target> turns the key without opening the cabinet ... open <target> is for a container that is already unlocked, so it never turns a key.` Failure summary: `Lives: 3. The audit stays open. Nothing moves. No life is spent. There is no limit on attempts, and the explanations stay under every answer. hint will point at the next step without giving you the option. Read the answer you missed. Ask AI about the orientation again to begin.`

Its exact retry instruction was followed literally: `ask AI about the orientation`. Pass used `answer 2`, bare `4`, exact option text `unlock <item> <target>`, then `answer 2`. Output: `Topic completed: Game orientation.` and the praise `Congratulations! You have successfully completed all the tasks ... Final calibration is the last step before the teaching ports open, and the dial in the Records Office is waiting for it.` The sidebar showed `Game orientation — in progress`. The overclaim is the approved voice choice and is not reported.

### C2.9 Hints and calibration

In the post quiz window, `hint assistance-orientation` was exercised three times with one `look` between requests.

- Level 1: `The Records Office has three jobs in order: Priya's choice and reason, the four question audit, then the calibration. If Priya's column is marked and her reason is written, the open job is the audit, so ask AI about the orientation to begin. ...`
- Level 2: `The ORIENTATION PASS record is the four question audit, and each question comes back to something the ward has already shown you. ...`
- Level 3: `The five records are the checklist, and the calibration is the last step after them. The recovery board lists all five, the dial carries the same five labels ... When every socket is lit in the Records Office, use ask AI about the calibration before you turn the dial and it will name the last step. The dial is the last thing between you and the teaching ports.`

Following level 3 literally in Records: `ask AI about the calibration` gave the five line checklist ending `ORIENTATION PASS, from the audit you have just passed.` and prompt `(You could ask AI about calibration.)`. Following that prompt with `ask AI about calibration` gave `The dial carries the same five labels on its rim. All five sockets are lit, because every record has reached them. One mark is still missing, the calibration itself. Type use calibration dial, and the teaching ports open.`

`use calibration dial`: `The dial gives a small, reluctant click. All five sockets are lit. The teaching ports have stopped pretending to be decoration.` and `The teaching-zone ports brighten. Your mandatory Assistance Ward orientation checkpoint is complete.` Screenshot 03.

Zero recovery tab 2 after four records but before the quiz: `use calibration dial` again gave the five sources and `Lit sockets show records already entered, and dark ones still need attention ... Fill any remaining sockets, then try again.` It did not claim all five records were outstanding and did not send the player back to the four completed sources.

### C2.10 Completion, save, load, download

Count in the rendered log after the puzzle solve: one `checkpoint is complete`, one `Game orientation — ward complete`, one `Score: 0 / 0`. Clicking Save appended `Game saved.`, Load appended `Game loaded.`, Download appended `Save downloaded.` and produced `compsciquest-save-2026-11-29T08-56-20-187Z.json`. After both clicks the count was still one notice, one ward completion label and one `Score: 0 / 0`.

### C2.11 Hub gates

Before completion, in tab 0:

- `east`: `The east socket gives no signal. Its label names the ward mark that must be recorded before this route carries traffic.`
- `north`: `The north socket gives no signal. It carries traffic once the ward's calibration mark is on record.`

Distinct messages. Screenshot 04.

After completion, in tab 2, both opened. `east` reached The Switch Floor then The Binary Hall. `west` returned to the hub at once. `north` reached The Rule Machine Concourse (`Exits: south, east`). `south` returned to the hub at once. Screenshot 05 shows the north crossing. No further Switchyard or Pattern Mill exploration was attempted.

### C2.12 Interface

`in` from the hub: `The Interface ... a single arrow painted east on its rim ... The east arrow is dark until the Assistance Ward's calibration mark is on record and live once it is; the opening behind you still returns to the hub. An interface plaque is bolted beneath the arrow.` Exits `east, out`. `out` returned to the hub. The east exit was not crossed.

### Item reachability spot checks

In tab 0, `examine tally token`, `examine practice bell`, `examine instruction card`, `examine practice key`, `examine practice cabinet`, `examine practice crank` and `examine CLIVE` all returned descriptions. `ask Nia what she noticed` reached its topic. `examine practice block` after the handover returned `Nothing here answers to that. Have a look around, or type help for the controls.` That is the expected consequence of `show Mateo practice block`, which the AI had warned removes the item for good, so it is not a defect. `inventory` showed `You are carrying practice key, CLIVE.`

## 3. Round 8 repair claim checks

| Claim | Result | Evidence |
| --- | --- | --- |
| Printed orientation prompt advertises only `ask AI about the orientation` | Confirmed | Zero record reply carried only `(You could ask AI about the orientation.)`. The `about audit` and `about practice test` forms were not advertised and were not tested as defects. |
| Orientation prompt reaches the gate topic with zero records, names four records and sources, starts no quiz | Confirmed | `Four records must be signed first: Nia at the observation card, Mateo at the instruction card, Priya at the audit card, Kofi at the crank.` No question printed. |
| Same prompt starts the quiz with four records | Confirmed | `The audit holds four questions. Three correct answers pass it.` Four options printed. |
| Orientation hint level 3 names the Records Office and says to ask before turning the dial | Confirmed | `When every socket is lit in the Records Office, use ask AI about the calibration before you turn the dial and it will name the last step.` |
| In that exact state the command reaches the calibration topic and names the last step and final command | Confirmed with a two step topic | `ask AI about the calibration` reached the checklist; its printed prompt led to `ask AI about calibration`, which said `Type use calibration dial, and the teaching ports open.` See finding 2. |
| Early dial reply names all five sources and speaks of dark sockets generally | Confirmed | Both the zero record and four record trials printed all five sources and `Lit sockets show records already entered, and dark ones still need attention.` |
| Early dial does not send a player with four records back to redo them | Confirmed | `Fill any remaining sockets, then try again.` No redo instruction appeared. |
| Quiz pass overclaims completion before calibration | Confirmed as approved voice | `You have successfully completed all the tasks ... Final calibration is the last step`. Not reported as a finding. |

## 4. Findings in focus

### 1. Orientation hints 1 and 2 stay on the audit after the audit is passed

- Scope: in focus
- Command or click: `hint assistance-orientation`, three times, in Records Office after `Topic completed: Game orientation.` and before `use calibration dial`
- Observed: Level 1 said `If Priya's column is marked and her reason is written, the open job is the audit, so ask AI about the orientation to begin.` Level 2 said `The ORIENTATION PASS record is the four question audit ... Match the question to its source before you choose`. Level 3 then said `the calibration is the last step after them ... ask AI about the calibration before you turn the dial`.
- Why it is a problem: at that moment the sidebar reads `Game orientation — in progress`, the audit is passed and calibration is the only open job. A player who asks for help at the final step gets two rungs that point back to finished work. The difficulty guidance asks for state aware, incremental hints that help the player form the next hypothesis. On the acceptance test, after the first two hints the player cannot say what to try next. Only the third rung helps. It costs two hints and two ordinary commands before useful guidance arrives.
- Evidence: step C2.9, screenshots 03 and 05 bracket the state; verbatim ladder quoted above.
- Severity: medium. It does not block progress and level 3 repairs the direction, but it adds avoidable repeated action at the final step.

### 2. The exact command named by hint 3 needs a second differently worded ask before it gives the final command

- Scope: in focus
- Command or click: `ask AI about the calibration`, then the prompted `ask AI about calibration`
- Observed: the first reply listed `OBSERVE is inked in. READ is inked in. REASON is inked in. OPERATE is inked in. ORIENTATION PASS, from the audit you have just passed.` and closed with `(You could ask AI about calibration.)`. Only the second reply said `One mark is still missing, the calibration itself. Type use calibration dial, and the teaching ports open.`
- Why it is a problem: hint 3 promises that `ask AI about the calibration` will name the last step. On the first use it names only the checklist. A player following the hint literally must ask again before seeing `use calibration dial`. The printed prompt rescues the flow, so this is a small delay rather than a stall.
- Evidence: step C2.9, verbatim above.
- Severity: low.

## 5. Claim and reachability tables

### Gate table

| Gate | Condition | Observed before | Observed after |
| --- | --- | --- | --- |
| Hub south to Intake | none | Open on first New Game | Open throughout |
| Hub east | `tutorial-complete` | `The east socket gives no signal. Its label names the ward mark that must be recorded before this route carries traffic.` | Crossed to The Switch Floor, returned at once |
| Hub north | `tutorial-complete` | `The north socket gives no signal. It carries traffic once the ward's calibration mark is on record.` | Crossed to The Rule Machine Concourse, returned at once |
| Interface east | `tutorial-complete` | Not crossed, as instructed. Prose states the arrow is dark until the mark is on record | Not crossed, as instructed |
| Quiz start | four recovery flags | Zero records gave gate prose and no question | Four records gave four numbered questions |
| Dial success | four recoveries plus quiz pass | Zero and four record trials both refused with the five source guard | `All five sockets are lit` and the checkpoint notice |

Two clues were discoverable for each ward gate: hub prose plus the east port label and north paper label, Records board plus the dial rim labels, interface prose plus the plaque, and the recovery board plus early dial use for the quiz and dial gates.

### Reachability table

| Claim | Result |
| --- | --- |
| Three ward rooms and listed exits | Confirmed. Intake north and east, Demonstration west and north, Records south and west. |
| Items: tally token, observation card, instruction card, practice key, practice cabinet, practice block, practice bell, practice crank, audit card, recovery board, calibration dial, CLIVE | Confirmed present and usable or examinable. Practice block was examined and used before the handover. CLIVE was collected. |
| All AI lesson topics | Confirmed for records, a record, conversation, answer forms, hints, failure, retry and save, plus the prompted variants. |
| Two gated orientation states | Confirmed. Zero records gave gate prose with no quiz; four records started the quiz. |
| Ten pupil topics | Confirmed for the topics reached by printed prompts: Nia observation card and what she noticed, Mateo instruction card, Kofi practice crank, Priya audit card, CHECKED, why that column and her reason. |
| Quiz `quiz-assistance-orientation` | Confirmed. Gate, four questions, explanations, unlimited retry, pass mark 3 of 4. |
| Puzzle `puzzle-calibrate-assistance` | Confirmed. Early guard, five sockets lit on success, `tutorial-complete` behaviour at the two gates. |
| All three hint ladders | Confirmed. Intake observation ladder levels 1 to 3 with cooldown, Demonstration Ward room ladder levels 1 to 3 with cooldown, and assistance orientation levels 1 to 3. |
| No guessed verb or noun needed | Confirmed. Every step used a noun printed in the room or a command taught by an on screen prompt. |

## 6. Difficulty and fairness review

- Goal, blocker and tools: the Intake arrival states the goal plainly (`whether that can be undone`) and prints `look`, `examine observation card` and `ask Nia about the observation card`. The hub and dial prose state the blocker, the ward mark, and the tools are the physically present board, cards, dial, key, cabinet and block. Bycer's three questions were answerable throughout.
- Time to first meaningful insight: immediate. The Intake card names the chipped corner and the AI names the ward as an independence clinic. The first real insight, that the pupil must do the looking and Nia must say it in her own words, arrived on the first `ask Nia about observation card`.
- Clue discoverability: strong. Every gate had two in world clues. The audit card explains CHECKED and ASSUMED before Priya asks for a choice. The instruction card lists the four commands. The dial rim repeats the board labels. No note taking was needed.
- Command fairness: no guess the verb step occurred. The printed pointers `ask AI about key`, `ask AI about block`, `talk-to Priya, then ask Priya about the audit card` and `ask AI about the orientation` all reached what they named. `unlock practice key with practice cabinet` uses the preposition form the room printed. The answer forms taught in C2.7 matched what the quiz accepted, including rejection of option letters and `choose`.
- Hint usefulness: the Intake ladder and the Demonstration Ward room ladder both escalate cleanly from reminder to observation to connection and stop short of the answer. The cooldown message is clear on both. The assistance orientation ladder is the weak point, recorded as finding 1, because its first two rungs do not track the post quiz state.
- Combat readability: the quiz establishes the challenger, the pass mark, the consequences and the answer forms before question 1. Numbered options are visible. Every answer, right or wrong, explains why. Plausible distractors come from genuine errors such as `choose N` and option letters. Failure is readable and proportionate.
- Failure and retry friction: a deliberate full failure cost no life, caused no move and preserved all four records and every explanation. The summary named the cause and the exact next command. The changed next attempt used all three answer forms and passed. Time lost was short, about six commands, and there was no repeated travel.
- Repeated actions with no new information: two, both from stale orientation hints after the quiz pass. The repeated Nia and Priya prompts each returned new in world replies, so they were not repetitive.
- Hint level used: level 3 was needed to redirect to calibration, because levels 1 and 2 were stale.
- Abandonment point: none.
- Could the outcome be explained: yes. Each wrong quiz answer named the accepted form, so the next attempt changed deliberately from `answer 1` to the three taught forms. The dial succeeded because the board, the sockets and the AI topic agreed that all five records were in.
- Age appropriateness for GCSE: appropriate. The subject challenge sits in command forms, evidence and record keeping. The prose is short and the vocabulary is supported by the help legend and the AI's in world teaching. No player should lose progress for missing a parser convention in this ward.

## 7. Incidental findings, out of scope

These were confirmed only to the minimum needed to record them and were not investigated further.

### I1. Switchyard entry hazard costs a life on the first open crossing

- Scope: incidental, out of scope
- Command or click: `east` from the Network Hub after completion
- Observed: `Heat haze curls off the belt and the clicks run together into one shrill whine. The foreman claps a hand over his ears and mutters about paperwork as the switches cook; you are back in the hall, one life lighter.` followed by `Lives: 2.` and the Binary Hall arrival.
- Why it is a problem: the ward gate opens into an area where a hazard fires on the confirming crossing. Not scored against the ward because the brief limits Switchyard work to one crossing and immediate exit.
- Evidence: step C2.11. No separate screenshot was taken because the crossing itself was the limit of the test.

### I2. Interface arrow wording, deferred

- Scope: incidental, out of scope and deferred to the data representation area
- Command or click: `in` from the Network Hub
- Observed: `A narrow interface glows around you, a single arrow painted east on its rim ... The east arrow is dark until the Assistance Ward's calibration mark is on record and live once it is`
- Why it is a problem: the brief states this wording is already a deferred finding owned by the data representation area, so it is recorded here for continuity and not scored as an in focus ward finding.

## 8. Overall verdict

The round 8 repairs hold in the running app. The orientation prompt advertises only the form that works, the level 3 hint names the Records Office and the ask before the dial, the calibration topic reaches the final command, and the early dial guard names all five sources without sending a four record player backwards. The quiz gate, failure, retry, completion notice, save and load behaviour and both teaching port gates all behaved as the accepted path claims. The ward remains a fair, readable mechanics introduction with no score and no life cost.

Two in focus findings remain. Finding 1 is the one that matters for the player: the first two orientation hint rungs do not notice that the audit has been passed. Finding 2 is a small wording delay in the calibration topic. Neither blocks the ward.

### Priority list from the player's point of view

1. Make orientation hints 1 and 2 notice a passed audit and point straight to calibration, so the first hint at the final step is useful.
2. Have the first `ask AI about the calibration` name the last step and `use calibration dial`, so hint 3 delivers on its promise in one ask.
3. Leave the deferred interface arrow wording with the data representation owner. No ward action needed.

## 9. Tools used

Playwright MCP through Code Mode: `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_evaluate`, `browser_take_screenshot`, `browser_tabs`. Shell was used only to read the difficulty document, check the listening ports and list the output files. No code, card, test, walkthrough or source file was opened for the playtest.
