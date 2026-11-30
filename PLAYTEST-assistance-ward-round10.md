# W7 playtest report: Assistance Ward closure, round ten re-test

Date: 29 November 2026
Purpose: content playability and effectiveness review
Focus: the Assistance Ward round nine closure revision
Build: `http://localhost:5224/CompSciQuest/`
Method: blind player facing run in the running app through Playwright MCP. Ordinary player commands only. The accepted path and tables in the brief were treated as expected outcomes, not as a script. I did not read cards, source, tests, `e2e` or the walkthrough before or during play. I read `docs/content/difficulty-and-fairness.md` before playing.
MCP tools used: `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_evaluate`, `browser_tabs`, `browser_take_screenshot`, `browser_console_messages`. I also used `opencode mcp list` to confirm the connection and a shell command to start the dev server and check the port.

Three tabs were used. Tab 0 was the main progression. Tab 1 was a fresh isolated context named `ward-r10-nia` used for the hint check with Nia's record written. Tab 2 was a fresh isolated context named `ward-r10-zero` used for zero recovery checks. All three began with a New Game on port 5224.

## Build identity check

Passed. The Intake arrival contained the exact phrase `Nine waiting chairs face the counter, not each other`, addressed the player in the second person with `There you are. You will have noticed the chairs`, and used the guidance `Begin with look. Then examine the observation card, and ask Nia about the observation card. She will do the rest, and I will try not to.` There was no `The AI taps LOOK, then EXAMINE` marker. The phrase `the pupil` did not appear. The arrival did contain `Every pupil here asked me to do the work for them`, which is a plural generic reference and not the banned marker. The build identity was accepted and play continued.

Console check: zero errors and zero warnings across the session.

## Commands and responses

### C2.1 Hub, Intake, first hint ladder

`east` from the Arrival Bay reached The Network Hub. Its printed clue read `South opens into the Assistance Ward. The east and north teaching sockets are dark until the ward's calibration mark is on record, and carry traffic once it is; their labels carry the same notice.` Exits were `west, east, in, north, south`.

`south` reached Intake Bay with the build identity text above. Exits `north, east`.

`look` repeated the Intake description verbatim.

`examine observation card` returned:

> INTAKE OBSERVATION
> Item on the counter: one card.
> Note the feature that would identify it in a drawer of otherwise identical cards.
> Feature: ______________
>
> The card is clipped flat, one corner is chipped, and a pencil question mark sits beside the chip. The feature line is still blank.

`take tally token` returned `Taken.`
`drop tally token` returned `Dropped.`
`inventory` returned `You are carrying nothing.`
`score` returned `Your score is 0.`
`help` returned the full reading legend (`Bold marks something you can examine or use`, `Bold italic marks someone you can talk to`, `Italic marks a way out`), the grouped sections for movement, looking and handling, people, progress, saves, and the footer `CompSciQuest on GitHub Pages`. This matches the briefed help claim.

Three `hint` requests, separated by `look` and `inventory`:

> hint
> If Nia's record is written, the OBSERVE step is complete and the open job is east to the Demonstration Ward. If it is not, the observation card is clipped flat on the counter and Nia asks the AI to describe it first. Examine the card yourself with `examine observation card`, then `ask Nia about the observation card`. Looking is your job, and the AI will not do it for her.
>
> hint
> The OBSERVE step asks for one feature, the detail that would pick this card out of a drawer of otherwise identical cards. Compare the card in front of you with that question before you speak to Nia.
>
> hint
> If Nia's record is written, the OBSERVE step is already finished and the open job is east through the doorway to the Demonstration Ward. The tally token is optional carrying practice, not part of the record. If her record is not written, use `examine observation card`, then `ask Nia about the observation card`, and she writes the record when you ask. Looking is your job, and the AI will not do it for her.

Fresh tab check with Nia's record written, after `east`, `south`, `examine observation card`, `ask Nia about observation card`: level 1 said `the open job is east to the Demonstration Ward`. Level 2 said `The OBSERVE step asks for one feature`. Level 3 said `the open job is east through the doorway to the Demonstration Ward`. Claim confirmed. Evidence screenshot `playtest-ward-r10-01.png`.

### C2.2 Nia

`ask Nia about observation card` returned Nia naming the chip herself: `Nia lowers the point and names the chipped corner in her own words.` The AI then wrote `chip` into the small space. A follow up prompt `(You could ask Nia about the observation card.)` remained.

### C2.3 Demonstration Ward

`east` reached Demonstration Ward. The printed instruction was followed exactly: `take practice key, then unlock practice key with practice cabinet, then open practice cabinet. The lock and the door are two jobs`. The room also printed `ask AI about key or ask AI about block will explain the commands again`.

`take practice key` returned `Taken.`
`unlock practice key with practice cabinet` returned `You unlock it.`
`open practice cabinet` returned `You open it. Inside: CLIVE.`
`take CLIVE` returned `You take CLIVE from the practice cabinet.`
`close practice cabinet` returned `You close it.`
`open practice cabinet` returned `You open it.`
`put practice block in practice cabinet` returned `You put the practice block in the practice cabinet.`
`take practice block` returned `You take the practice block from the practice cabinet.`
`show Mateo practice block` returned `You hand the practice block to Mateo.` and the prompt `(You could ask Mateo about the instruction card.)`

Key and block pointers, following the printed prompts:

`ask AI about key` confirmed the command family in one reply, including `unlock practice key with practice cabinet turns the lock and does not use the key up`, `open practice cabinet and close practice cabinet are separate`, `put practice block in practice cabinet places the block inside, and take practice block lifts it out again`, and `show Mateo practice block or give Mateo practice block`.

`ask AI about block` warned that both handover commands remove the item for good and that any carried item transfers the same way.

Room hint ladder, with `look` and `inventory` between requests. Level 1: `You are stuck on the reading step and the turning step, and the cabinet adds a lock and a door that are two separate jobs.` Level 2: `The reading step is printed as four numbered commands, and the second line carries the important information.` Level 3: `Examine the instruction card, then ask Mateo about it. Examine the practice crank, then ask Kofi about it. ... turn the lock with the key, open the door, put the practice block inside, then close the door.` All three levels were reachable and none named a command the room had not printed.

`examine instruction card` later returned the four printed lines, including `2 open practice cabinet. The key turns the lock but does not open the door.` Evidence screenshot `playtest-ward-r10-02.png`.

### C2.4 Pupils before their items

`ask Mateo about instruction card` made Mateo read `UNLOCK. OPEN. PUT. CLOSE.` himself after the AI refused. `ask Kofi about practice crank` had Kofi find the two chalk marks and turn one full cycle after the AI refused. Both were asked before their items were examined in the main run. No guess the verb or guess the noun step was required.

### C2.5 Records Office

`north` reached Records Office. `examine recovery board` returned `Four name a classmate: OBSERVE is Nia, READ is Mateo, REASON is Priya, OPERATE is Kofi. The fifth slot is marked ORIENTATION PASS for the audit. All five records are required before the ports open.` `examine audit card` returned the claim, the evidence `one corner is chipped`, and the CHECKED and ASSUMED definitions. `examine calibration dial` returned the five labels `OBSERVE, READ, REASON, OPERATE, ORIENTATION PASS` and the single red power light.

Fresh zero recovery tab. After `east`, `south`, `east`, `north`, `examine recovery board`, `use calibration dial` returned:

> The dial does not move. Lit sockets show records already entered, and dark ones still need attention. Each label names its source: OBSERVE comes from Nia's observation card, READ from Mateo's instruction card, REASON from Priya's reason, OPERATE from Kofi's practice cycle, and ORIENTATION PASS from the practice quiz. Fill any remaining sockets, then try again.

This names all five sources and does not claim all five records are outstanding. Confirmed again at the end of the focus, before any record was written in that tab.

### C2.6 Priya's audit

`talk-to Priya` printed `(Ask Priya about the audit card to enter or resume. If no choice exists, ask her CHECKED or ASSUMED. Once you have chosen, tell her in your own words what you checked and what it showed.)`

`ask Priya about the audit card` repeated the same prompt. `ask Priya CHECKED` returned `Priya writes the word you chose beside the card. ... Tell me what you checked and what it showed, in your own words.`

`tell Priya about the chip` was the first natural attempt and succeeded: `Priya listens, then writes your reason beside your choice. 'Yes. That is what you checked and what it showed.' ... 'Recorded. A choice, and a reason for it.'` Two further natural tells, `tell Priya about the card` and `tell Priya about the corner`, produced short in voice replies and did not disturb the record.

### C2.7 AI lesson topics

All named topics answered in one turn each. `ask AI about records` pointed to the board and card. `ask AI about a record` pointed to the dial. `ask AI about conversation` explained `talk-to`, `ask`, `tell` and `bye`. `ask AI about answer forms` explained `answer N`, a bare `N` and the exact option text, and rejected option letters and `choose`. `ask AI about hints` explained the separate hint command and the cooldown. `ask AI about failure` said a failed ward attempt costs no life and does not move you. `ask AI about retry` said retries are unlimited. `ask AI about save` explained save, load, download, import and restart, the single autosaved slot and the absence of undo.

### C2.8 Orientation gate, quiz, failure and retry

Zero recovery tab. The printed prompt from the room hint was `ask AI about the orientation to begin`. Followed literally, `ask AI about the orientation` returned `Four records must be signed first: Nia at the observation card, Mateo at the instruction card, Priya at the audit card, Kofi at the crank. The form will not sign itself.` It named four records and their sources and started no quiz. The same result came from `ask AI about the orientation` with the article, which said `It is a treat I keep for the last page. The record wants four entries`. No quiz started.

Main tab with four records complete. `ask AI about the orientation` returned `Four recovery records are complete. ... The audit holds four questions. Three correct answers pass it. Answer with answer N, a bare N, or the exact option text. ... A failed attempt costs no life and leaves you where you stand. Attempts are unlimited. The audit adds no score.` The first question followed. Gate confirmed. Evidence screenshot `playtest-ward-r10-03.png`.

Deliberate failure. `answer 1` returned `Incorrect. A quiz accepts answer N, a bare N, or the exact option text. N is the number printed beside the option, counting from 1. choose N is not a form this ward accepts. An option letter is not a shortcut either.` The failure summary named the cause and the corrected hypothesis. There was no printed separate retry instruction beyond the standing promise that attempts are unlimited and the player stays in place, so the next question arrived immediately and served as the retry.

Recovery using all three accepted forms. `answer 3` returned `Correct. unlock <item> <target> turns the key without opening the cabinet.` Bare `2` returned `Correct. A failed orientation attempt costs no life and does not move you.` Exact option text `download, then import` returned `Correct. download writes a portable save file.` Then `Topic completed: Game orientation.` and the approved praise overclaim before calibration. The overclaim is briefed as deliberate and is not scored.

### C2.9 Round nine repairs, final hints and calibration

Immediately after the quiz pass and before calibration, three `hint assistance-orientation` requests were made with `look` and `inventory` between them.

Level 1 verbatim:

> If the audit has been passed, the only open job is the calibration at the dial in the Records Office. If the audit has not been passed, the Records Office has three jobs in order: Priya's choice and reason, the four question audit, then the calibration. If Priya's column is marked and her reason is written, the open job is the audit, so ask AI about the orientation to begin. If it is not, talk-to Priya, then ask Priya about the audit card. That card prints a claim and its evidence for the reason.

Level 2 verbatim:

> If the audit has been passed, all five records are complete and the last job is the calibration dial in the Records Office. If the audit has not been passed, the ORIENTATION PASS record is the four question audit, and each question comes back to something the ward has already shown you. Match the question to its source before you choose: the bench for locks and doors, and the Records Office for answer forms, hints, failure and saving. Look at the options one at a time and pick the one you can explain.

Level 3 verbatim:

> The five records are the checklist, and the calibration is the last step after them. The recovery board lists all five, the dial carries the same five labels, and all five sockets are lit once those records are complete. If a socket is still dark, that record is the one to finish. When every socket is lit in the Records Office, use ask AI about the calibration before you turn the dial and it will name the last step. The dial is the last thing between you and the teaching ports.

Levels 1 and 2 point to calibration for a passed audit. Level 3 does not send the player back to the finished audit. The not passed branch was checked separately in the zero recovery tab and still gave Priya and audit guidance. The branches are mutually exclusive in their guidance. Both round nine repairs are confirmed.

The first `ask AI about the calibration` in the Records Office returned:

> The AI turns to the dial. 'The dial carries the same five labels on its rim. All five sockets are lit, because every record has reached them. One mark is still missing, the calibration itself. Type use calibration dial, and the teaching ports open.'

No second differently worded ask was needed. `use calibration dial` returned `The dial gives a small, reluctant click. All five sockets are lit. The teaching ports have stopped pretending to be decoration.` followed by `The teaching-zone ports brighten. Your mandatory Assistance Ward orientation checkpoint is complete.` Evidence screenshot `playtest-ward-r10-04.png`.

### C2.10 Completion, save, load, download

The completion notice `Your mandatory Assistance Ward orientation checkpoint is complete.` appeared exactly once on the solve. I counted occurrences in the on screen log before saving, after clicking Save, and after clicking Load. The count was 1, 1 and 1. `Game loaded.` appeared after Load and `Save downloaded.` after Download. Download was exercised in the ward. No console errors.

The sidebar after the solve read `Score: 0`, `Lives: 3`, `The Machine — The Assistance Ward`, `Score: 0 / 0`, `Rooms visited: 3 / 3`, `Game orientation — ward complete`, `Ducks collected: 1 / 1`. The ward completion label is present and the score is zero of zero. The `tutorial-complete` state was confirmed behaviourally by the gates opening, not by reading state.

### C2.11 Gates

Before completion, in the zero recovery tab, hub `east` returned `The east socket gives no signal. Its label names the ward mark that must be recorded before this route carries traffic.` Hub `north` returned `The north socket gives no signal. It carries traffic once the ward's calibration mark is on record.` These are distinct in world messages. Evidence screenshot `playtest-ward-r10-05.png`.

After completion in the main tab, hub `east` crossed to The Switch Floor, so the east gate was open. The briefed out of scope hazard fired on that crossing. I returned at once with `down` then `west`. Hub `north` crossed to The Rule Machine Concourse with `Exits: south, east`, so the north gate was open. I returned at once with `south`. No further Switchyard or Pattern Mill content was examined. Evidence screenshots `playtest-ward-r10-06.png` and `playtest-ward-r10-07.png`.

Supporting clue surfaces were examined. `examine port label` returned `TEACHING PORTS: LIVE AFTER ASSISTANCE WARD CALIBRATION.` `examine patch-bay legend` returned a readable aligned table with rows `west ARRIVAL dark`, `east LIVE bright`, `in INTERFACE dark`, `north THE RULE MACHINE bright`. `examine interface plaque` returned `NO SIGNAL UNTIL ASSISTANCE WARD CALIBRATION. THE ROUTE BACK REMAINS OPEN.`

### C2.12 Interface

`in` from the hub reached The Interface with `Exits: east, out`. `out` returned to the hub. The east exit was not crossed, as briefed. The interface arrow wording is a deferred finding for the data representation area and is not scored here.

## Finding list

No in focus findings. Both round nine repairs passed and no claimed step in the focus produced a mismatch.

Minor observation, not scored as a finding. The first and third level hints on the Intake ladder and the first two levels of the orientation ladder state both the passed and not passed branches inside one message. The branches are conditioned clearly enough to be unambiguous, but the extra reading load is worth noting for a GCSE audience. This did not block progress and the player could always say what to try next.

## Claim checks

| Claim | Result | Evidence |
| --- | --- | --- |
| Intake build identity | Confirmed | Intake arrival verbatim above |
| Hub south to Intake has no condition | Confirmed | First `south` from a new game succeeded |
| Intake observed card, tally token take and drop, inventory, score, help | Confirmed | Verbatim responses above |
| Three hint levels with ordinary commands between | Confirmed | Three Intake hints above |
| Levels 1 and 3 point east with Nia's record written | Confirmed | Fresh tab `ward-r10-nia` |
| Nia names the chip herself | Confirmed | C2.2 transcript |
| Printed key instruction works exactly | Confirmed | `take`, `unlock`, `open` sequence |
| Command family use, unlock, open, close, put, take, show, give | Confirmed | `ask AI about key` and `ask AI about block` |
| Demonstration hint ladder all three levels | Confirmed | C2.3 transcript |
| Priya audit prompt chain and reason | Confirmed | C2.6 transcript |
| Eight AI lesson topics | Confirmed | C2.7 transcript |
| Zero recovery orientation prompt names four records and sources, no quiz | Confirmed | Fresh tab `ward-r10-zero` |
| Four records complete, same prompt starts quiz | Confirmed | C2.8 transcript |
| Quiz accepts answer N, bare N and exact option text | Confirmed | One wrong then three right answers |
| Deliberate failure readable and retry in place | Confirmed | Failure text above |
| Final first hint points to calibration not audit | Confirmed | Level 1 above |
| Levels 1 and 2 point to calibration after quiz pass | Confirmed | Levels 1 and 2 above |
| Branches mutually exclusive, not passed still gets Priya and audit | Confirmed | Zero tab `hint assistance-orientation` |
| First `ask AI about the calibration` names the last step and `use calibration dial` | Confirmed | Verbatim above |
| Dial success lights all five sockets | Confirmed | `use calibration dial` response |
| Early dial use names all five sources without claiming all outstanding | Confirmed | Zero tab response |
| Completion notice exactly once, and once after save and load | Confirmed | Count 1, 1, 1 |
| Sidebar ward completion label with score 0 / 0 | Confirmed | Sidebar text above |
| Hub east and north blocked messages distinct before completion | Confirmed | Zero tab responses |
| Hub east and north open after completion, one crossing each | Confirmed | Crossings above |
| Interface `in` and `out` work, east not crossed | Confirmed | C2.12 transcript |
| Save, load and download exercised in the ward | Confirmed | `Game loaded.` and `Save downloaded.` |
| Optional CLIVE collection | Confirmed | `You take CLIVE from the practice cabinet.` and sidebar `Ducks collected: 1 / 1` |
| Game won transition | Not applicable in this focus | The ward ends at a checkpoint, not at a game win |

## Gate table

| Gate | Condition | Clue one | Clue two | Observed |
| --- | --- | --- | --- | --- |
| Hub south to Intake | None | Intake route in hub prose | Chairs and doorway in Intake | Open from boot |
| Hub east | `tutorial-complete` | Hub prose says teaching sockets dark until mark recorded | Port label and patch bay legend show LIVE bright after calibration | Blocked before, crossed after |
| Hub north | `tutorial-complete` | Hub prose names the calibration mark | North socket paper label THE RULE MACHINE and legend bright | Blocked before, crossed after |
| Interface east | `tutorial-complete` | Interface arrow prose | Interface plaque `NO SIGNAL UNTIL ASSISTANCE WARD CALIBRATION` | Not crossed, as briefed. Clue surfaces confirmed |
| Orientation quiz start | Four recovery flags | Recovery board lists four names and ORIENTATION PASS | AI orientation dialogue names the four sources | No quiz at zero, quiz at four |
| Dial success | Four recoveries plus quiz pass | Dial labels around the rim | Early use guard names all five sources | Guard fired early, success after quiz pass |

## Reachability table

| Claim | Observed |
| --- | --- |
| Three ward rooms and listed exits | Intake Bay, Demonstration Ward and Records Office all reached. Exits north, east, west, south and in all used |
| Items tally token, observation card, instruction card, practice key, practice cabinet, practice block, practice bell, practice crank, audit card, recovery board, calibration dial, CLIVE | All examined or handled. Tally taken and dropped, CLIVE taken, block placed and lifted, bell and crank examined |
| AI lesson topics | records, a record, conversation, answer forms, hints, failure, retry, save, key, block, orientation, quiz and calibration all answered |
| Two gated orientation states | Zero records gave guidance with no quiz. Four records started the quiz |
| Pupil topics | Nia observation card, Nia noticed detail, Mateo instruction card, Kofi practice crank, Priya audit card and Priya reason reached. Other natural pupil phrasings produced in world pointers rather than parser errors. The exact count of ten could not be independently enumerated from the player view, but every topic tried was reachable |
| Quiz `quiz-assistance-orientation` | Started, failed once, passed with all three answer forms |
| Puzzle `puzzle-calibrate-assistance` | Early guard, then solved with `use calibration dial` |
| Three hint ladders | Intake, Demonstration and assistance orientation all exercised to level 3 |
| No guessed verb or noun | Every required action used a noun printed in the room and a verb printed in help, the room, an item or a hint |

## Difficulty and fairness review

| Step | Goal | Blocker | Visible tools | Failure consequence | Next action |
| --- | --- | --- | --- | --- | --- |
| Intake | Learn looking and asking | AI refuses to look for Nia | Observation card, Nia, tally token, hint | None | Examine card, ask Nia |
| Demonstration | Learn lock, door, container and handover | Lock and door are separate jobs | Instruction card, key, cabinet, block, Mateo, Kofi, hint | None | Follow the four printed commands |
| Records audit | Mark a choice and give a reason | AI refuses to choose | Audit card, Priya, printed prompts | None, can resume | Ask Priya, choose, tell her the chip |
| Orientation quiz | Demonstrate the ward lessons | Four questions, three to pass | Numbered options, prior room teaching, hints | No life lost, no move, unlimited retries | Read the wrong answer explanation and try again |
| Calibration | Light all five sockets | Missing calibration mark | Dial labels, board, AI calibration topic, level 3 hint | Early use explains which sources remain | Ask AI about the calibration, then use the dial |

Time to first meaningful insight was immediate at Intake, because the room printed the first two commands and the AI repeated them. Repeated actions that produced no new information were limited to two extra `tell Priya` phrasings and a few general pupil replies, all of which pointed back to the correct source. The deliberate quiz failure was the only wrong answer. It changed the next attempt, because the explanation named the accepted answer forms and the next question tested a different command family. Hint level used: I exercised all three deliberately. A player following room prose would need level 1 at most, while the final calibration wording is clearest at level 3. There was no abandonment point. I could explain every success and the one failure from the on screen text.

Combat readability was good. The quiz stated the challenger context, the four questions, the pass mark, the answer forms, the life consequence and the unlimited retries before the first question. Options were numbered and plausible, drawn from the command forms and the ward lesson topics. Every answer, right or wrong, explained why. Failure preserved learning and location. Retry friction was low, since the next question arrived at once and progress was untouched. Challenge was appropriate for a GCSE audience, with plain wording, scaffolding through the four classmates, and small Welsh details such as `Nesaf`, `Cofnodion` and `Y Felin` that enrich the setting without obscuring the lesson. The score stayed at zero throughout, as the ward is an introduction to mechanics and not a scored puzzle.

## Incidental findings (out of scope)

1. Scope: incidental, out of scope. Command or click: `east` from the hub after completion. Observed: `The Switch Floor` arrived, then `Heat haze curls off the belt and the clicks run together into one shrill whine. ... you are back in the hall, one life lighter.` with `Lives: 2.` The next area entry showed `Lives: 3.` with fresh counters. Why it is a problem: not scored. This is the briefed Switch Floor hazard on the gate crossing, explicitly out of scope. Evidence: step C2.11, screenshot `playtest-ward-r10-06.png` was taken at the hub immediately before the crossing. I did not investigate further.
2. Scope: incidental, out of scope. Command or click: `in` to The Interface. Observed: `a single arrow painted east on its rim` and `The east arrow is dark until the Assistance Ward's calibration mark is on record and live once it is`. Why it is a problem: not scored. The interface arrow wording is deferred to the data representation area by the brief. Evidence: step C2.12. I did not cross the east exit.

## Overall verdict

Pass. The Assistance Ward round nine closure revision behaves as the accepted path expects in the running app. Both named repairs are confirmed. The final orientation hints point to calibration after the quiz pass, the not passed branch still guides the player to Priya and the audit, and the first `ask AI about the calibration` supplies `use calibration dial` in a single ask. Gates, items, topics, quiz forms, puzzle solve, completion notice, sidebar label, save, load and download all matched. No in focus content or code defect was found.

Priority list from the player's point of view:

1. None in focus. No repair requested for this focus.
2. Optional polish only. Consider trimming the alternate branch wording in the early hint levels so players who have already passed read less text.
3. Out of scope items remain with their named owners. The interface arrow wording stays with data representation and the Switch Floor hazard stays outside this ward review.
