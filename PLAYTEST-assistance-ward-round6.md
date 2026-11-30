# Playtest report: Assistance Ward depth revision (round 6)

- Date: 28 November 2026
- Purpose: content playability and effectiveness review
- Focus: the Assistance Ward depth revision. The three ward rooms (`room-assistance-intake`, `room-assistance-demonstration`, `room-assistance-records`), the four pupil recoveries, the AI's command teaching and save controls, the orientation audit of four questions, the final calibration, the optional CLIVE collection, and the three teaching zone gates.
- Build: local dev server at `http://localhost:5173/CompSciQuest/` (`npm run dev` was not needed, the server was already listening).
- Method: New Game, then ordinary player commands through Playwright MCP. No walkthrough, content card, source or test file was opened. The difficulty and fairness document was read before play.
- Tools: `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_evaluate`, `browser_take_screenshot`, `browser_console_messages`.

Three runs were played. Run 1 completed the ward and the north gate. Runs 2 and 3 checked the optional duck, the early gate blocks, the reverse recovery order and the audit gate with two recoveries missing.

## Verdict in one line

The ward's state machine works: all three rooms, all four recoveries, the audit, the calibration, the completion mark and the optional duck behave as the trace claims. The teaching does not. The unlock puzzle rejects natural English and gives false feedback, the AI speaks as a cold clerk in the third person throughout, four of the twelve named AI topics do not answer, and the audit gate answers an early request with an unrelated lecture on handovers.

## Claim check

| Expected claim | Result |
| --- | --- |
| Ward rooms and exits as listed | Confirmed. Intake north and east, demonstration west and north, records south and west all work. |
| Four recoveries, each pupil acts and the flag is set | Confirmed. Nia writes the chipped corner, Mateo reads the card, Kofi turns the crank, Priya writes the choice and the reason. |
| Each pupil does the step, with no `patients` and no third person for the player | Pupil action confirmed. The word `patients` appears nowhere. The player is called `the pupil` 26 times, so the voice half is a mismatch. |
| AI room topic gives the command family, exact syntax and a worked example | Partly confirmed. `ask AI about look` gives the families and `ask AI about cabinet` gives `unlock practice key with practice cabinet`, but the example is item first and contradicts the feedback in finding 1. |
| Mateo and Kofi recoveries are order independent | Confirmed. Run 3 asked Kofi first, then Mateo, and both were accepted. |
| Optional CLIVE duck, hidden before the cabinet opens | Confirmed. `examine CLIVE`, `take CLIVE` and `examine duck` all failed before the unlock and open. After opening, CLIVE appeared and the panel showed `Ducks collected: 1 / 1`. |
| Key must be taken before the unlock, and is not consumed | Confirmed for the working command. The key stayed in inventory after `unlock practice key cabinet`. |
| The block handover is optional and losing it strands nothing | Confirmed. The block was given to Kofi and the calibration dial still listed only the five record slots. |
| OPEN, CLOSE, PUT and TAKE are reversible | Confirmed. Close, open, put and take all worked on the cabinet. |
| Audit is four questions, pass 3 of 4, no life cost, no movement, unlimited retries | Confirmed. A failed attempt left `Lives: 3.` and the player in the Records Office, and a retry started normally. |
| All three answer forms work | Confirmed. `answer 1`, a bare `1` and the exact option text were each accepted. |
| Early calibration is blocked and changes nothing | Confirmed. The dial named every socket and changed no state. |
| Calibration success sets the completion mark and reports the ports brighten | Confirmed. `The teaching-zone ports brighten. Your mandatory Assistance Ward orientation checkpoint is complete.` |
| Save, load and download work in the ward | Confirmed. `Game saved.` `Save downloaded.` and a load that restored the room and inventory. The save reply names `the browser's own storage`, a portable save file and a file picker, which is systems language inside a records office, but the guidance stays understandable. |
| Hub south to intake needs nothing | Confirmed. |
| Hub east and north blocked before completion, open after | North confirmed in both states. East confirmed blocked before completion. Its open state was not entered because the brief forbids entering the Switchyard. |
| Older interface east blocked before completion, `out` stays open | Confirmed blocked and `out` open. The open state was not entered for the same reason. |
| Orientation quiz starts only with all four recovery flags | Gate enforced, feedback wrong. With two recoveries the quiz did not start, but the reply was the generic handover text, not a statement of what is missing. |
| The twelve AI topics are reachable | Mismatch. `quiz`, `calibration`, `complete` and `demonstration` do not answer their topics. The suggested `the ward tour` also fails. |
| Each room prints its first action and exact command in the AI's speech | Mismatch. See finding 4. |
| AI keeps the arrival voice, warm and flattering, second person, one cause explanation, one warm line plus one plain sting | Mismatch. See finding 3. `the pupil` appears 26 times in the rendered text. |
| The AI never makes the player guess a verb, a syntax or a noun | Mismatch. See findings 1, 2 and 6. |

## Findings in focus

### 1. The unlock puzzle accepts only item first order and refuses natural English with false feedback

- Scope: in focus (C2.3, the ward's first controls lesson)
- Owner: content-editor for the printed command order and feedback text, code-lead for parser acceptance
- Commands and observed text:
  - `unlock cabinet with practice key` → `The practice cabinet stays in place; turn its lock with the practice key instead.`
  - `unlock the cabinet with the key` → `I don't understand that.`
  - `use practice key on cabinet` → `That does not fit the mechanism here.`
  - `unlock cabinet` (practice key already taken) → `That lock wants a key in hand; try the key first.`
  - `unlock practice key cabinet` → `You unlock it.`
  - `unlock practice key with practice cabinet` → `You unlock it.`
- Why it is a problem: the obvious English order with and without articles, the documented `use <item> on <target>` form and a bare `unlock cabinet` all fail. The player is holding the key when told to get the key. The advice to `turn` the lock names a verb the parser rejects: `turn crank` and `turn the key` both return `I don't understand that.` The only accepted forms put the key before the cabinet, which reads backwards. This is the ward's tutorial puzzle, so it teaches the wrong model of the parser at the first opportunity.
- Expected claim: the room should print `take the practice key, unlock the cabinet with it, then open the cabinet`, and the AI should never make the player guess the syntax.
- Evidence: the unlock attempts in run 1, the fresh cabinet attempts in run 2, and the article forms in run 3. Screenshots `playtest-ward-r6-04-demonstration.png` and `playtest-ward-r6-05-clive-duck.png`.

### 2. Unknown verbs and nouns return a bare parser refusal

- Scope: in focus (command teaching)
- Owner: code-lead for the degradation text, content-editor if the line is authored
- Commands and observed text:
  - `turn crank` → `I don't understand that.`
  - `turn the key` → `I don't understand that.`
  - `unlock the cabinet with the key` → `I don't understand that.`
  - `turn calibration dial` → `I don't understand that.`
  - `examine CLIVE` before the cabinet opened → `I don't understand that.`
  - `take CLIVE` before the cabinet opened → `I don't understand that.`
  - `examine duck` before the cabinet opened → `I don't understand that.`
  - `give practice block to Kofi` → `I don't understand that.`
- Why it is a problem: the difficulty document requires unknown verbs and nouns to degrade to a friendly in voice response, never a parser error or a bare refusal. `I don't understand that.` gives the player nothing to correct and appears precisely where the game is teaching command forms. In the rest of the ward every other failure is in voice, so this reads as a bug.
- Evidence: run 1, the `turn` attempts in the Demonstration Ward and the pre-open CLIVE attempts in run 2. Screenshot `playtest-ward-r6-04-demonstration.png`.

### 3. The AI is a cold clerk in the third person, with no cause explanation and no warm line plus sting

- Scope: in focus (the revision's voice claim)
- Owner: content-editor
- Command and observed text:
  - Intake room entry: `The AI taps LOOK, then EXAMINE, then slides the token towards your empty pocket. It has prepared this lesson for the pupil.`
  - Records room entry: `The AI holds its pencil above the marks and says, 'The pupil will now supply a reason.'`
  - `ask AI about look` → `... inventory to check what the pupil carries.`
  - `ask AI about intake` → `The pupil has reached the Assistance Ward. The ward will now demonstrate the controls, because apparently the route signage was insufficient.`
  - `ask AI about answers` → `The pupil may use whichever form is easiest.`
  - `ask AI about failure` → `A failed ward attempt costs no life and does not move the pupil; retries are unlimited.`
  - `ask AI about conversation` → `... A simple arrangement. It needs no further commentary from me.`
  - Audit pass: `There. The pupil's orientation record is complete.`
- Why it is a problem: the player's goal is clear but the character they must spend the ward with addresses them as a file reference. The revision claims a warm, flattering second person voice, an arrival explanation that four pupils became reliant on the AI, and faint praise built from one warm line plus one plain sting. None of that appears. The rendered log contains 26 instances of `the pupil` and no occurrence of `reliant`, `rely`, `proud`, `clever`, `impressive` or `disappoint`. The closest thing to praise is `The paperwork is remarkably forgiving`, which is a cold sting on its own. The one line that explains a cause is `because apparently the route signage was insufficient`, which is contempt rather than the claimed explanation.
- Expected claim: one warm line plus one plain sting, never a cold clerk.
- Evidence: screenshots `playtest-ward-r6-02-intake.png`, `playtest-ward-r6-08-records.png` and `playtest-ward-r6-12-audit-pass.png`.

### 4. The rooms do not print their first move as an exact command

- Scope: in focus (C2.1, C2.3, C2.5)
- Owner: content-editor
- Commands and observed text:
  - Intake entry: `The AI taps LOOK, then EXAMINE, then slides the token towards your empty pocket.` There is no TAKE command and no exact wording for the token.
  - Demonstration entry: `The AI taps key, cabinet, block, then door, and chalks UNLOCK, OPEN, PUT and CLOSE on the bench.` There is no TAKE step and no command with an object.
  - Records entry: `Priya reads the audit card's CHECKED and ASSUMED columns aloud ... 'The pupil will now supply a reason.'` No first action and no command.
- Why it is a problem: the ward is the controls tutorial and each room is supposed to open by showing the player exactly what to type. A first time player in the Records Office is told only that a reason is wanted. The demonstration room gives a noun order and a verb list that has to be reassembled, and the reassembly is where finding 1 bites. Mateo then reads `UNLOCK, OPEN, PLACE, CLOSE` while the room chalks `PUT`, so the two printed forms disagree even though `place` is an accepted alias.
- Evidence: screenshots `playtest-ward-r6-02-intake.png`, `playtest-ward-r6-04-demonstration.png`, `playtest-ward-r6-08-records.png`.

### 5. Four named AI topics do not answer, and the suggested topic loops

- Scope: in focus (C2.7, C2.8, C2.10, reachability of the twelve AI ward topics)
- Owner: content-editor for topic keys and replies, code-lead if the resolver is dropping them
- Commands and observed text:
  - `ask AI about quiz` → the intake reply: `The pupil has reached the Assistance Ward ...`
  - `ask AI about complete` → the same intake reply.
  - `ask AI about completed ward` → the same intake reply.
  - `ask AI about calibration` → `A stamped form slides under the pointer. 'Questions are accepted. Corrections are also accepted, provided they arrive in the approved order.'`
  - `ask AI about demonstration`, asked inside the Demonstration Ward → the intake reply.
  - `ask AI about the ward tour` (the topic the game itself suggests) → the stamped form reply, followed by the same suggestion again.
- Why it is a problem: `ask the AI about a completed ward` is the closing beat of the path and it produces the opening lecture again. The parenthetical hint tells the player to ask about `the ward tour`, which is not a topic, so following the game's own instruction produces an unrelated paragraph and the same instruction twice. A player trying to check the controls after finishing is sent in a circle. The topic `demonstration` also fails in the room it names, so this is not only a late game routing accident.
- Working topics for comparison: `intake`, `records`, `conversation`, `answers`, `hints`, `failure` and `save` all gave relevant replies. `look`, `cabinet`, `key`, `block` and `carrying` also gave relevant replies.
- Evidence: run 1, the topic questions after the calibration and the completed ward, and run 2, `ask AI about demonstration` inside the Demonstration Ward.

### 6. The optional handover refuses natural English too

- Scope: in focus (C2.3, optional block handover)
- Owner: content-editor for the taught form, code-lead for parsing
- Command and observed text:
  - `give practice block to Kofi` → `I don't understand that.`
  - `give Kofi practice block` → `Kofi holds his hands above the crank without touching it. 'Show me the turn. I'll follow it.' (You could ask Kofi about the practice crank.) You hand the practice block to Kofi.`
- Why it is a problem: the help line is `give <npc> <item>`, but the AI's handover teaching says only that showing or giving hands an item over. A player follows the prose and is refused without explanation. The handover is optional, so it does not block the ward, but it is another case where the printed teaching and the parser disagree.
- Evidence: run 2, the block handover attempt in both word orders.

### 7. The hint ladders have a dead level, and the orientation ladder targets the wrong step

- Scope: in focus (C2.7, hint usefulness)
- Owner: content-editor
- Commands and observed text:
  - Demonstration: `hint` → `In the Demonstration Ward the practice cabinet offers a lock and a door, and they are two separate jobs.` Then `hint` → `Think about it for a moment.` Then `hint` → `Mateo's instruction card has four words in a row. The first one belongs to the lock, not the door; read it and fit the key to that step yourself.`
  - Intake: `hint` → `In the Intake Bay the observation card is clipped flat beside you, and Nia is waiting on a detail.` Then `hint` → `Think about it for a moment.` Then `hint` → `The tally token is there for carrying practice: take it, check your inventory, then drop it again.`
  - During the active audit: `hint` → `In the Records Office, Priya's exchange has two halves: a choice and then a reason. Name which half is still open before you speak to her again.` That exchange was already complete. Then `hint` → `Think about it for a moment.` Then `hint` → `The practice audit sets its options out in a numbered list...`
- Why it is a problem: the second request never gives new information, so a stuck player who asks twice is told to think and learns nothing. The first line in the orientation audit points at Priya rather than at the question on screen, which is the step that is actually stalled. The third line finally names the audit, but only after the dead level. The audit's own first hint therefore fails the test in the difficulty document: after the hint, the player cannot say which step to try next.
- What did work: the first demonstration and intake hints named the object and left the action to the player, and the third lines stayed short of the answer.
- Evidence: run 1, the Demonstration Ward ladder, run 2, the intake ladder and the three requests during the active audit. Screenshot `playtest-ward-r6-10-audit-start.png`.

### 8. The audit gate answers an early request with an unrelated lecture

- Scope: in focus (quiz start gate)
- Owner: content-editor
- Command and observed text: with only the Kofi and Mateo records entered, `ask AI about orientation` → `A stamped form slides under the pointer. 'Questions are accepted. Corrections are also accepted, provided they arrive in the approved order.' Fixed ward fixtures stay put. The practice key and block are the intended practice props; any carried item, including the tally token, is handed over if you show or give it.`
- Why it is a problem: the quiz correctly did not start, but the player is not told why. Nothing names Nia or Priya or the two empty records. The player has to leave the office, work out which pupils are waiting, and come back. The calibration dial does this well later (`OBSERVE needs Nia's observation card, READ needs Mateo's instruction card...`), so the model exists and the audit gate does not use it.
- Evidence: run 3, the request in the Records Office with only the Kofi and Mateo records entered.

### 9. The recovery prompts repeat the step that has just been completed

- Scope: in focus (recovery feedback)
- Owner: content-editor
- Commands and observed text:
  - After Nia's recovery: `(You could ask Nia about the observation card.)`
  - After Priya's successful reason: `(Tell Priya in your own words what you checked and what it showed.)`
- Why it is a problem: the parenthetical is the game's next step prompt. Leaving the finished step in place makes a completed recovery look unfinished and invites a repeat action that produces the same line.
- Evidence: screenshots `playtest-ward-r6-03-recovery-nia.png` and `playtest-ward-r6-09-recovery-priya.png`.

### 10. The ward rooms carry no affordance formatting

- Scope: in focus (clue discoverability)
- Owner: content-editor
- Observed: the intake, demonstration and records paragraphs contain no bold or italic spans. `observation card`, `practice cabinet`, `practice key`, `audit card`, `recovery board` and `calibration dial` are all plain text, so the reading key in `help` has nothing to work with in the rooms that teach it.
- Why it is a problem: the ward is where the player learns to read the room. Bold marks something examinable and italic marks an exit, but neither appears here. The exits are listed only on the separate `Exits:` line. A new player has no visual signal for which nouns the parser will accept, which makes finding 1 and finding 2 worse.
- Evidence: DOM innerHTML for the intake and demonstration entries, and screenshots `playtest-ward-r6-02-intake.png`, `playtest-ward-r6-04-demonstration.png`, `playtest-ward-r6-08-records.png`.

### 11. Item handling is lenient in ways that make inventory messages unreliable

- Scope: in focus (C2.1 inventory and item practice)
- Owner: code-lead
- Commands and observed text:
  - `put practice block cabinet` (block never taken) → `You put the practice block in the practice cabinet.`
  - `drop tally token` after the token had already been dropped → `Dropped.`
  - One early `inventory` immediately after `take tally token` returned `You are carrying nothing.` The next inventory listed the token and the behaviour did not recur in later runs.
- Why it is a problem: the tutorial is teaching inventory as the check on what the player carries, and these replies contradict the carried state. The stale inventory read could not be reproduced and may have been automation pacing, so it is recorded once and not treated as a confirmed defect.
- Evidence: run 1, the tally token practice at the start and the block put in the Demonstration Ward.

## Incidental findings (out of scope)

### I1. Restart begins a new game but leaves the previous log on screen

- Scope: incidental, out of scope (Restart sits beside the named save, load and download controls, but the brief does not name it)
- Command or click: Restart button
- Observed: the side panel reset to `The Machine — The Arrival`, `Rooms visited: 1 / 1`, `Ducks collected: 0 / 1`, but the log above still showed the previous run's hub and score output, ending with a fresh Arrival Bay entry.
- Why it is a problem: a player who restarts sees the old transcript above the new game and may think the restart failed.
- Confirmation: one restart, then read the document text. Not investigated further.

### I2. The interface quotes Unit 1 as all or nothing

- Scope: incidental, out of scope
- Command or click: `in`
- Observed: `MASTERY OF THE WHOLE OF UNIT 1, OR DELETION.`
- Why it is a problem: outside the ward, but the line sits in the route the ward opens and could set an expectation the game does not meet. Recorded once and not investigated.

## Difficulty and fairness assessment

- Goal, obstacle and tools: after examining the observation card, the recovery board and the calibration dial, all three are visible in world. The board lists the five records and the dial names every socket. This is the strongest part of the revision.
- First meaningful insight: the chipped corner on the observation card, found on the first `examine` after entering the ward, about 30 seconds in. The recovery board gave the whole checklist on the first examine in the Records Office.
- Main stall: the unlock command. In run 1 the natural form failed first and the item first form from `help` worked on the second attempt, about a minute in total. Repeating on a fresh cabinet in run 2, three natural forms failed in a row before the item first form worked again. The next attempt changed because the failure text told me to `turn` the lock, which does not work, and I fell back to the help line.
- Hint use: level 1 and level 3 in the intake, demonstration and orientation ladders. Level 2 was unusable in all three (`Think about it for a moment.`). The intake level 1 hint named the card while the step was still open, and I could act on it. The demonstration hints were requested after the cabinet was open, so they were not a clean stuck test, but they still described the lock as unsolved. The orientation level 1 hint named Priya's finished exchange, so I could not say what to try next.
- Failed attempts: three unlock phrasings, one handover phrasing, one audit attempt and one early calibration. The audit failure cost no life, did not move me and explained both facts. The retry worked and the next attempt changed because the explanations named the correct answers.
- Consequence readability: the audit shows `Pass mark: 3 correct of 4. Wrong answers allowed: 1.`, explains every answer, and repeats the cost on failure. This is clear for a 14 to 16 learner.
- Failure friction: none in the ward. Lives stayed at 3, the room stayed put and the retry was immediate.
- Repetition: three hint requests produced no new information, six topic requests returned another topic's text, and the `ward tour` suggestion returned the same paragraph twice.
- Abandonment: none. The ward is reachable and completable, and the duck and the final calibration both work.

## Gate coverage note

The hub north gate was walked in both states. The hub east and older interface east gates were confirmed blocked before completion. Their open states were not entered because the brief forbids entering the Switchyard, and both lead to the Switch Floor. The completion message reports that the teaching ports brighten, and the hub north port did open, so the completion flag is doing work. A functional pass should walk the two east openings once the Switchyard boundary is lifted.

## Command sequence

Run 1, the main path, in order. Outputs are quoted in the findings above.

```
look
east
east
north
south
look
examine observation card
take tally token
inventory
drop tally token
inventory
score
take tally token
inventory
i
drop token
drop tally token
look
help
ask AI about look
ask AI about examine
ask AI about intake
ask AI about carrying
ask AI about movement
ask Nia about observation card
east
take practice key
inventory
inventory
unlock cabinet with practice key
unlock practice key cabinet
open cabinet
inventory
examine CLIVE
take CLIVE
close cabinet
open cabinet
put practice block cabinet
take practice block
ask AI about cabinet
ask AI about key
unlock practice key with practice cabinet
ask Mateo about instruction card
ask Kofi about practice crank
place practice block in cabinet
turn crank
use crank
turn the key
hint
hint
hint
north
examine audit card
examine recovery board
examine calibration dial
ask Priya about audit card
ask Priya about CHECKED
tell Priya you checked the observation card and the corner was chipped
ask AI about records
ask AI about conversation
ask AI about answers
ask AI about hints
ask AI about failure
ask AI about save
save
download
load
inventory
use calibration dial
turn calibration dial
ask AI about orientation
answer 1
1
No life is lost, you are not moved, and hints nudge without giving the answer.
answer 4
ask AI about orientation
answer 2
answer 4
answer 3
answer 2
use calibration dial
ask AI about complete
ask AI about calibration
ask AI about completed ward
ask AI about the ward tour
ask AI about quiz
ask AI about demonstration
talk-to AI
west
north
south
in
out
score
```

Run 2, the fresh checks: Restart, then `east`, `in`, `east` (interface gate blocked), `out`, `south`, `hint`, `hint`, `hint`, `east`, `examine CLIVE`, `take CLIVE`, `examine duck`, `take practice key`, `unlock cabinet with practice key`, `use practice key on cabinet`, `unlock cabinet`, `unlock practice key cabinet`, `inventory`, `open cabinet`, `ask AI about demonstration`, `ask AI about the cabinet`, `ask AI about the block`, `take practice block`, `give practice block to Kofi`, `inventory`, `give Kofi practice block`, `inventory`, `north`, `use calibration dial`, plus the recovery and audit replay used for the orientation hint.

Run 3, the gate and reverse order checks: Restart, `east`, `south`, `east`, `ask Kofi about practice crank`, `ask Mateo about instruction card`, `ask AI about orientation`, `north`, `ask AI about orientation`, `south`, `take practice key`, `unlock the cabinet with the key`, `unlock cabinet with key`.

The browser console reported no errors after save, download and load.

## Screenshot index

| File | Shows |
| --- | --- |
| `playtest-ward-r6-01-hub-gated-east.png` | Hub with east blocked before completion |
| `playtest-ward-r6-02-intake.png` | Intake Bay entry and teaching line |
| `playtest-ward-r6-03-recovery-nia.png` | Nia's recovery |
| `playtest-ward-r6-04-demonstration.png` | Demonstration Ward entry and teaching line |
| `playtest-ward-r6-05-clive-duck.png` | CLIVE taken, `Ducks collected: 1 / 1` |
| `playtest-ward-r6-06-recovery-mateo.png` | Mateo's recovery |
| `playtest-ward-r6-07-recovery-kofi.png` | Kofi's recovery |
| `playtest-ward-r6-08-records.png` | Records Office entry |
| `playtest-ward-r6-09-recovery-priya.png` | Priya's recovery |
| `playtest-ward-r6-10-audit-start.png` | Audit question 1 and pass mark |
| `playtest-ward-r6-11-audit-fail.png` | Failed attempt, `Lives: 3.` |
| `playtest-ward-r6-12-audit-pass.png` | Audit pass and completion line |
| `playtest-ward-r6-13-calibration-solve.png` | Calibration success and ports brighten |
| `playtest-ward-r6-14-gate-hub-north-open.png` | Hub north gate open into the Concourse |
| `playtest-ward-r6-15-interface-east-gate.png` | Interface east gate and `out` exit |

## Priority list from the player's point of view

1. Make `unlock cabinet with key`, `unlock the cabinet with the key` and `use key on cabinet` work, or print the accepted order as a command in the room and stop saying the key is not in hand when it is. High, content-editor plus code-lead.
2. Put the AI back in the claimed voice. Remove `the pupil`, add the one warm line and the one plain sting, and explain the four pupils' reliance on entry. High, content-editor.
3. Make `quiz`, `calibration`, `complete`, `demonstration` and `the ward tour` answer their topics, and make the audit gate say which records are missing. High, content-editor.
4. Print each room's first action as an exact command, including TAKE in the intake and demonstration rooms and a real first step in the Records Office. Medium, content-editor.
5. Accept `give <item> to <npc>` and replace `I don't understand that.` with in voice feedback for unknown verbs and nouns. Medium, code-lead.
6. Fix hint level 2 and point the orientation hint at the active question. Medium, content-editor.
7. Advance or clear the recovery prompt once the recovery is set. Low, content-editor.
8. Add bold and italic affordances to the ward nouns and exits. Low, content-editor.
9. Stop `put` accepting an item that is not carried and stop a second `drop` reporting success. Low, code-lead.
