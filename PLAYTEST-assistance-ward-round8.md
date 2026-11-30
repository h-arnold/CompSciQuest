# Playtest: Assistance Ward round 7 closure revision, round 8 re-test

Date: 28 November 2026
Purpose: content playability and effectiveness review
Focus: the Assistance Ward round 7 closure revision
Build: <http://localhost:5224/CompSciQuest/>
Report path: `PLAYTEST-assistance-ward-round8.md`
Screenshots: `playtest-ward-r8-01.png` to `playtest-ward-r8-10.png` at the repo root

The server on port 5224 was confirmed as the current worktree Vite instance by process inspection. Port 5173 was not used. I read `docs/content/difficulty-and-fairness.md` before playing. I did not open the cards, the source, the tests, `e2e/**` or the walkthrough.

## Browser tools used

`browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_evaluate`, `browser_take_screenshot`, `browser_tabs`, `browser_console_messages`. Console check returned zero errors and zero warnings.

I started a New Game in the main tab. I used three additional isolated tabs: `ward-r8-fresh` for the post Nia hint check, `ward-r8-board` for the zero recovery board and gate checks, and a third tab later for the demonstration and orientation hint ladders. No card, document, code or test was edited.

## Build identity check

From the title screen I clicked New Game, then typed `east` and `south`.

Command `south`, arriving in Intake Bay:

> Intake Bay
>
> Cold air moves down a school corridor wiped until the lino shines, and reaches your hands. Nine waiting chairs face the counter, not each other, and a radiator ticks under a bench. On the counter, a brass tally token sits in a shallow tray, three scratches across its face and a pale rectangle where its label peeled away. A ticket tray beside it is labelled Nesaf, the school's word for next, and holds no tickets. The observation card lies clipped flat next to the token, one corner chipped, and a pencil question mark has already been added beside the chip. Nia holds the pencil. She keeps its point above the chip and watches the AI. It rests one hand on a clipboard, a fresh form on top and a stamp already inked. The notice reads INDEPENDENCE CLINIC. Beneath it, NO ASSISTANCE BEYOND THIS POINT has been laminated until the last two words bulge.
>
> It does not look up from the form. 'There you are. You will have noticed the chairs. Every pupil here asked me to do the work for them, and I did. I looked, I read, I chose, I turned. Now they cannot do any of it without me. The ones I could not save went to /dev/null. It keeps the room tidy.' The pointer taps the counter. 'So the ward exists to find out whether that can be undone. Begin with look. Then examine the observation card, and ask Nia about the observation card. She will do the rest, and I will try not to.' North returns to the Network Hub. An east doorway, propped open with a rubber wedge, leads to the Demonstration Ward.
>
> Exits: north, east

Checks: `Nine waiting chairs` present. Second person address present in `You will have noticed the chairs`. No `The AI taps LOOK, then EXAMINE` marker. No one is called `the pupil`. The AI voice is warm and flattering with one plain sting about `/dev/null`. **Build identity passed**, so I continued. Screenshot: `playtest-ward-r8-01.png`.

## Step by step transcript

### C2.1 Intake basics and hint ladder

Commands and verbatim responses:

`examine observation card`

> INTAKE OBSERVATION
> Item on the counter: one card.
> Note the feature that would identify it in a drawer of otherwise identical cards.
> Feature: ______________
>
> The card is clipped flat, one corner is chipped, and a pencil question mark sits beside the chip. The feature line is still blank.

`take tally token` -> `Taken.`
`drop tally token` -> `Dropped.`
`inventory` -> `You are carrying nothing.`
`score` -> `Your score is 0.`

`help` produced the reading legend, movement, looking and handling, people, progress, saves and the GitHub Pages footer. It lists `unlock <item> <target>`, `put <item> <target>`, `tell <npc> about <topic>`, `answer N`, `hint [target]` and the save controls.

`hint`, then `look`, `hint`, `look`, `hint`, `look`, `hint`:

1. `If Nia's record is written, the OBSERVE step is complete and the open job is east to the Demonstration Ward. If it is not, the observation card is clipped flat on the counter and Nia asks the AI to describe it first. Examine the card yourself with examine observation card, then ask Nia about the observation card. Looking is your job, and the AI will not do it for her.`
2. `The OBSERVE step asks for one feature, the detail that would pick this card out of a drawer of otherwise identical cards. Compare the card in front of you with that question before you speak to Nia.`
3. `If Nia's record is written, the OBSERVE step is already finished and the open job is east through the doorway to the Demonstration Ward. The tally token is optional carrying practice, not part of the record. If her record is not written, use examine observation card, then ask Nia about the observation card, and she writes the record when you ask. Looking is your job, and the AI will not do it for her.`
4. `There is nothing more to suggest just now.`

Levels 1 to 3 and the cooldown refusal were all seen. In a fresh tab with Nia's record already written, levels 1 and 3 again pointed east as the open job and restated that the tally token is optional. Level 2 still said `before you speak to Nia` after that step was complete. I treat that as a minor observation, not a repair failure, because the round 7 claim names levels 1 and 3 specifically.

### C2.2 Nia

`ask Nia about observation card`

> Nia keeps the pencil point above the chip and turns to the AI. 'Look at the card and tell me what is on it. You are quicker.' The AI does not lean in. 'No. Looking is the thing I cannot do for you.' The AI turns to you, the card open on the counter. Nia lowers the point and names the chipped corner in her own words. The AI writes on the clipboard. 'Well done, Nia. You looked at the card and said what you saw. I have written it in the space provided, which is not large.' She looks at the small space and writes the word chip in it anyway. 'I stopped describing what I saw. It described it first, and better.'
>
> (You could ask Nia about the observation card.)

She named the chip herself. The AI's `You looked` is addressed to Nia, not to the player, so no reply claims the player examined the card. I followed the parenthetical prompt twice more. `ask Nia about observation card` gave `Nia points to the card's chipped corner without waiting to be told. 'That edge is chipped. I saw it myself.' (You could ask Nia what she noticed.)`. `ask Nia about the observation card` gave `'I do not need the AI to name the detail first. I can look, then say what I noticed.' (You could ask Nia what she noticed.)`. `ask Nia what she noticed` gave `Nia traces the chipped corner in the air, then writes it down. 'That one is mine.' (You could ask Nia what she noticed.)`. Each prompt reached its topic.

### C2.3 Demonstration Ward

`east` printed the printed instruction exactly: `take practice key, then unlock practice key with practice cabinet, then open practice cabinet. The lock and the door are two jobs, and you found this room without help, so I will assume both are within reach. ask AI about key or ask AI about block will explain the commands again for you, as I enjoy repeating myself.`

`take practice key` -> `Taken.`
`unlock practice key with practice cabinet` -> `You unlock it.`
`open practice cabinet` -> `You open it. Inside: CLIVE.`
`take CLIVE` -> `You take CLIVE from the practice cabinet.` Sidebar then showed `Ducks collected: 1 / 1`.
`close practice cabinet` -> `You close it.`
`open practice cabinet` -> `You open it.`
`put practice block in practice cabinet` -> `You put the practice block in the practice cabinet.`
`take practice block` -> `You take the practice block from the practice cabinet.`
`show Mateo practice block` -> `Mateo squares the instruction card with the edge of the desk. 'One command at a time. If I start before I'm ready, the AI will finish it for me.' (You could ask Mateo about the instruction card.)` and `You hand the practice block to Mateo.`

The printed `take practice key` form worked with no `from its thread` suffix.

`ask AI about key`

> The AI points at the practice cabinet. 'use <thing> applies an action that the thing supports. The use that matters is the calibration dial in the Records Office, and I will give you that command when the records are complete. Take the practice key from its thread first, because unlock reads the key from your hand. unlock practice key with practice cabinet turns the lock and does not use the key up. The lock and the door are two jobs, so open practice cabinet and close practice cabinet are separate. put practice block in practice cabinet places the block inside, and take practice block lifts it out again. The block is the item to practise the handover with: show Mateo practice block or give Mateo practice block.'
>
> (You could ask AI about the key or the block.)

`ask AI about block`

> 'Both commands move the item out of your hand for good, so hand it over last, and losing the block strands nothing. Keep the key until the cabinet is unlocked. When you speak to someone here, either command hands the item over even if the answer is a general reply. Any carried item transfers the same way, including the practice key and the tally token, and nothing brings it back.'
>
> (You could ask AI about the key or the block.)

Between the two replies the player gets `unlock`, `open`, `close`, `put`, `take`, `show` and `give` in the key reply, plus the transfer consequence in the block reply. Both named topics were reached.

### C2.4 Pupil topics before item examination

`ask Mateo about instruction card`

> Mateo holds the instruction card at arm's length and turns to the AI. 'Read the four commands. You do the last two.' The AI stays where it is. 'No. I am not the source.' The AI turns to you, the card held out with four lines printed on it. Mateo lowers the card, moves his thumb off the last two words and reads at his own pace. 'UNLOCK. OPEN. PUT. CLOSE.' The AI writes without looking up. 'Recorded. Four commands, read aloud.' Mateo keeps his thumb off the page. 'I asked it for the answer. The card was already in my hand.'
>
> (You could ask Mateo about the instruction card.)

`ask Kofi about practice crank`

> Kofi's hand opens above the handle and he turns to the AI. 'Turn it for me. One full turn and I will watch where it stops.' The AI does not reach for it. 'No. The marks are on the housing, where you can see them.' The AI turns to you, the marks plain on the housing. Kofi sets his palm on the handle, finds the start mark and turns one cycle until the two chalk marks meet. The AI writes without looking up. 'Recorded. One complete cycle.' Kofi wipes his palm on his trousers. 'I let it turn things for me. The handle was right there.'
>
> (You could ask Kofi about the practice crank.)

Both worked before examining their items.

### C2.5 Records Office

`north` arrived in Records Office. The room prose says the board has `five record slots, four names inked in and one marked ORIENTATION PASS` and that the dial has `five sockets around its rim and one small red power light`.

`examine recovery board`

> Five slots on the recovery board carry printed labels. Four name a classmate: OBSERVE is Nia, READ is Mateo, REASON is Priya, OPERATE is Kofi. The fifth slot is marked ORIENTATION PASS for the audit. All five records are required before the ports open.

`examine audit card` printed the claim, the evidence, the CHECKED and ASSUMED definitions and `Mark the claim CHECKED or ASSUMED, then give the reason.`

`examine calibration dial`

> You find the calibration dial set into the records console, ringed by five sockets. Its labels read OBSERVE, READ, REASON, OPERATE, ORIENTATION PASS. One small red light means the console has power, and the sockets light as records arrive.

In the fresh `ward-r8-board` tab, with zero recoveries, `examine recovery board` returned exactly the same text. It did not claim records were complete or slots were empty. `use calibration dial` there returned:

> The dial does not move. Lit sockets show records already entered. Dark ones still need attention. OBSERVE needs Nia's observation card, READ needs Mateo's instruction card, REASON needs Priya's reason, OPERATE needs Kofi's practice cycle, and ORIENTATION PASS needs the practice quiz. Fill any remaining sockets, then try again.

The board and the dial agree on five printed labels and name every missing record. Screenshot: `playtest-ward-r8-02.png`.

### C2.6 Priya

`talk-to Priya` then `ask Priya about the audit card` both printed the same guidance prompt:

> (Ask Priya about the audit card to enter or resume. If no choice exists, ask her CHECKED or ASSUMED. Once you have chosen, tell her in your own words what you checked and what it showed.)

`ask Priya about CHECKED` -> `Priya writes the word you chose beside the card. 'Done. No, done is not a reason.' She looks up. 'Tell me what you checked and what it showed, in your own words.' (Tell Priya in your own words what you checked and what it showed.)`

`tell Priya I checked the observation card and saw the chipped corner` -> `Priya listens, then writes your reason beside your choice. 'Yes. That is what you checked and what it showed. I have written it in my own words.' ... 'Recorded. A choice, and a reason for it.' ... (Tell Priya why you chose that column.)`

`tell Priya why I chose CHECKED` -> `Priya keeps one finger beside the chosen word. 'The column is marked, and I can say the reason back without guessing.' (You could ask Priya about her reason.)`

`ask Priya about her reason` -> `'Wait, I can test that reason again.' She smiles. 'That is better than being fast.' (You could ask Priya about her reason.)`

All printed prompts reached their topics. The fourth recovery registered, confirmed because the quiz later started.

### C2.7 AI conversation topics

In Records Office, `ask AI about records` gave the records reply and the prompt `(You could ask AI about records, a record or the paperwork.)`. `ask AI about a record` and `ask AI about paperwork` gave replies about the dial and the five sockets.

`ask AI about conversation` -> `'talk-to opens a conversation. ask and tell address a subject. bye ends it,' ... (You could ask AI how to talk, ask, tell or say bye.)`
`ask AI about answer forms` -> `'Each option in the audit is numbered from 1. Type answer 2 for the second option. A bare 2 does the same job. The whole option text works too, typed as printed. An option letter is not accepted. choose is not a word this ward knows.' ... (You could ask AI how to answer a quiz question.)`
`ask AI about hints` -> `'Use the hint command for help from the ward's hint system. It is separate from asking or telling the AI,' ... costs no score and has a short cooldown ... (You could ask AI what a hint does.)`
`ask AI about failure` -> `'A failed ward attempt costs no life and does not move you. Retries are unlimited,' ... (You could ask AI about failure, lives or retry.)`
`ask AI about retry` -> `'Start again as often as needed,' it adds. 'The record notes another attempt. Nothing is lost except time.'`
`ask AI about save` -> save, load, download and import explanation with one browser save and no undo. `(You could ask AI about save, load or restart.)`

I followed every one of these prompts. `talk`, `ask`, `tell` and `bye` all gave the conversation reply. `answer` gave the answer reply. `hint` gave `The system will not think for you ... Ask it when you are stuck.` `lives` gave the failure reply. `load` and `restart` gave the save reply. Every followed prompt reached its named topic group.

These topics are room gated. When asked in Intake they produce generic fallback lines, which is consistent with the in world pointer that advertises them in Records Office.

### C2.8 Orientation gate and quiz

In the zero recovery tab, `ask AI about orientation` gave:

> 'You are keen to begin, and I do admire that,' the AI says, keeping the pointer on the open form. 'Four records must be signed first: Nia at the observation card, Mateo at the instruction card, Priya at the audit card, Kofi at the crank. The form will not sign itself.' It turns a page. 'Ask each classmate at the source in front of them. Bring me the signed records, and the audit is yours.'
>
> (You could ask AI for the orientation, the audit or a practice test.)

It names all four records and their sources and starts no quiz. Screenshot: `playtest-ward-r8-03.png`.

With four records complete, `ask AI about orientation` started the audit. It announced four questions, three to pass, the three answer forms, no life lost, no move, unlimited attempts and no score.

I deliberately failed the first attempt with `answer 1`, `answer 1`, `answer 1` and `answer 4`, ending with one correct answer. Every wrong answer carried a full explanation. The failure summary was:

> The audit stays open. Nothing moves. No life is spent. There is no limit on attempts, and the explanations stay under every answer. hint will point at the next step without giving you the option. Read the answer you missed. Ask AI about the orientation again to begin.

Screenshot: `playtest-ward-r8-04.png`. `answer 2` after the fail gave `That attempt is closed. Ask the AI about the orientation to begin again.` which is a readable in world line. I then followed the literal summary instruction by typing `ask AI about orientation`. The quiz restarted immediately with `'Another audit form,' the AI says, with elaborate reluctance. 'Three of four passes. A failed attempt costs no life and does not move you. Retry as often as the paperwork requires.'`

I passed the retry with `answer 2`, the exact option text `download, then import`, the bare number `3` and `answer 2`. This exercised all three accepted answer forms. The pass text was:

> Topic completed: Game orientation.
>
> Congratulations! You have successfully completed all the tasks, demonstrating that you can still function as a human being. The mark column stays empty, because the ward awards no score for orientation. Final calibration is the last step before the teaching ports open, and the dial in the Records Office is waiting for it.

Screenshot: `playtest-ward-r8-05.png`.

### C2.9 Calibration

`use calibration dial` after the pass:

> The dial gives a small, reluctant click. All five sockets are lit. The teaching ports have stopped pretending to be decoration.
>
> The teaching-zone ports brighten. Your mandatory Assistance Ward orientation checkpoint is complete.

Sidebar: `Score: 0 / 0`, `Rooms visited: 3 / 3`, `Game orientation — ward complete`, `Ducks collected: 1 / 1`. Screenshot: `playtest-ward-r8-06.png`.

`ask AI about ward complete` gave `'Calibration recorded. The teaching ports are open.' (You could ask AI whether the ward is finished.)`. Following that prompt, `ask AI about finished` gave `The ward is complete. The east and north teaching routes are live. You may leave by the usual exits.`

### C2.10 Completion notice, save and load

I counted `Your mandatory Assistance Ward orientation checkpoint is complete` in the log. It appeared once. `save` gave `Game saved.`. `load` redrew Records Office and gave `Game loaded.`. After load the count was still one and the sidebar still showed `Game orientation — ward complete` with `Score: 0 / 0` and `Ducks collected: 1 / 1`. `download` gave `Save downloaded.`. All three controls worked in the ward.

### C2.11 Gate crossings

Before completion, in the zero recovery tab, hub `east` gave `The east socket gives no signal. Its label names the ward mark that must be recorded before this route carries traffic.` and hub `north` gave `The north socket gives no signal. It carries traffic once the ward's calibration mark is on record.` These are distinct in world messages.

After completion, hub `east` entered `The Switch Floor` and hub `north` entered `The Rule Machine Concourse`. I made only those two crossings and left each first room at once. Screenshots: `playtest-ward-r8-07.png` and `playtest-ward-r8-08.png`.

The hub port label reads `LIVE is stamped across it in block capitals ... TEACHING PORTS: LIVE AFTER ASSISTANCE WARD CALIBRATION.` The patch-bay legend shows `east LIVE bright` and `north THE RULE MACHINE bright` both before and after completion.

### C2.12 Older interface

`in` from the hub entered `The Interface` with `a single arrow painted east on its rim` and `The east arrow is dark until the Assistance Ward's calibration mark is on record and live once it is`. I did not cross its east exit. `out` returned to the Network Hub. Screenshot: `playtest-ward-r8-09.png`. The interface arrow wording is a deferred finding owned by the data representation area and is not scored here.

### Hint ladder reachability

`hint-assistance-intake` was exercised in C2.1. `hint-assistance-demonstration` was exercised in a fresh tab in the Demonstration Ward with three escalating levels, from `You are stuck on the reading step and the turning step` to the full sequence `turn the lock with the key, open the door, put the practice block inside, then close the door`. `hint-assistance-orientation` was exercised during a live quiz with three levels, from the Priya and audit order through question sources to the five record checklist.

## Findings

Severity is from the player point of view.

### 1. Orientation prompt alternatives do not reach their named topics

- Scope: in focus
- Severity: medium
- Command or click: `(You could ask AI for the orientation, the audit or a practice test.)` followed literally with `ask AI about the audit`, `ask AI about a practice test`, then the bare forms `ask AI about audit` and `ask AI about practice test`
- Observed: `ask AI about the audit` gave `The AI's pointer sinks onto the clipboard. 'There you are. I had hoped you would find us, and you have, which is rather more than the chairs managed.' When you show or give a carried item to someone here, it leaves your hand for good, even if the answer is a general one.` `ask AI about a practice test` gave `A stamped form slides under the pointer. 'You are welcome to ask as many questions as you like, and I do like a clear answer. I would rather not fill the form in twice.' Fixed ward fixtures stay where they are. The practice block is the thing to hand over.` In the zero recovery tab the same four commands gave generic lines such as `Computer science hasn't had your full attention, and helping you get top marks is what your teacher told me to do. Mastery of the whole of Unit 1 is how you get out.` and `Take the east route to the Network Hub. From there, go south to the Assistance Ward.` None explains an audit or a practice test. Only `ask AI about orientation` reached its topic.
- Why it is a problem: this is printed guidance naming three topics. A player who follows it for two of the three gets advice about item transfer or geography instead of the topic. It repeats the round 7 repair that every printed `ask AI` prompt must reach the topic it names.
- Evidence: steps C2.8 and C2.7, screenshot `playtest-ward-r8-10.png`. Player goal: start or understand the orientation audit. Information available: the parenthetical prompt. Hint level used: none for this check. Next step was unclear because the reply did not mention an audit. Trying the bare nouns did not change the outcome.
- Routing: content editor, with code lead if the fix needs new topic aliases.

### 2. The orientation hint promises a calibration command that falls back

- Scope: in focus
- Severity: medium
- Command or click: `hint` level 3 during the orientation quiz, then `ask AI about calibration` and `ask AI about the calibration`
- Observed: the hint said `When every socket is lit, ask AI about the calibration and it will name the step.` With sockets lit after completion, `ask AI about calibration` gave `The AI's pointer sinks onto the clipboard. 'There you are. I had hoped you would find us, and you have, which is rather more than the chairs managed.' ...` and `ask AI about the calibration` gave `A stamped form slides under the pointer. 'You are welcome to ask as many questions as you like ...' Fixed ward fixtures stay where they are. The practice block is the thing to hand over.` Neither named the calibration step. In a quiz tab before completion both forms gave the same two fallbacks.
- Why it is a problem: the final hint level tells the player exactly what to type next and the game does not honour it. This is the acceptance question in the difficulty document, whether after a hint the player can do the next step.
- Evidence: hint ladder check after C2.12 and the C2.9 topic check. Player goal: know what to do at the dial. Information available: the hint's explicit command. Hint level used: 3. The next attempt did not change because both noun forms failed.
- Routing: content editor, with code lead if a topic alias is needed.

### 3. The dial early use reply does not reflect entered records

- Scope: in focus
- Severity: low
- Command or click: `use calibration dial` after all four classmate recoveries but before the quiz pass, compared with the same command in the zero recovery tab
- Observed: both produced the same text: `The dial does not move. Lit sockets show records already entered. Dark ones still need attention. OBSERVE needs Nia's observation card, READ needs Mateo's instruction card, REASON needs Priya's reason, OPERATE needs Kofi's practice cycle, and ORIENTATION PASS needs the practice quiz. Fill any remaining sockets, then try again.` It still asks for four records the player has already written.
- Why it is a problem: a player who has completed four of five records is sent back to redo them. The difficulty guidance asks for clear activation feedback and failure text that identifies what remains. The accepted claim that early use names every missing record is still met, and the board agrees with the dial, so I score this as inaccurate state awareness rather than a repair failure.
- Evidence: step C2.9 and the zero recovery tab, screenshot `playtest-ward-r8-02.png`. Player goal: find the last step. Information available: the board labels. Hint level used: none. The next attempt was to start the quiz from the AI, which worked.
- Routing: content editor.

### 4. Quiz pass wording claims all tasks are done before calibration

- Scope: in focus
- Severity: low
- Command or click: final `answer 2` of the passing quiz attempt
- Observed: `Congratulations! You have successfully completed all the tasks, demonstrating that you can still function as a human being.` followed in the next line by `Final calibration is the last step before the teaching ports open, and the dial in the Records Office is waiting for it.`
- Why it is a problem: the praise says every task is done while the ward completion notice has not fired. The following line repairs the meaning, so impact is small.
- Evidence: step C2.8, screenshot `playtest-ward-r8-05.png`.
- Routing: content editor.

## Claim checks

Round 7 repairs:

| Repair claim | Result |
| --- | --- |
| Every printed `ask AI ...` prompt reaches its topic | Not fully met. See findings 1 and 2. The old `ask the AI ...` form was not tested, as instructed. |
| Intake ladder points at the open step, levels 1 and 3 point east after Nia, tally token optional | Met. Conditional text names east as the open job and calls the tally token optional carrying practice. |
| Printed `take practice key` accepted exactly | Met. `Taken.` |
| AI key or block gives unlock, open, close, put, take, show and give | Met across the two replies. |
| Recovery board describes printed slot labels, makes no fresh game completeness or emptiness claim, agrees with dial | Met. |
| Audit failure summary gives the exact restart instruction and following it restarts the quiz | Met. `ask AI about orientation` restarted it. |

Other brief claims:

| Claim | Result |
| --- | --- |
| Build identity | Met. |
| Nia names the chip herself and no reply claims the player examined the card | Met. |
| Printed prompts reach their topics | Not fully met. See findings 1 and 2. |
| Assessment preamble, four questions, three to pass, three answer forms | Met. |
| Deliberate failure readable, no life lost, no move, unlimited retries, no score | Met. |
| All five sockets lit after calibration, ports brighten, sidebar label with score 0 / 0 | Met. |
| Completion notice once, still once after save and load | Met. |
| Save, load, download in the ward | Met. |
| Optional CLIVE collection | Met, `Ducks collected: 1 / 1`. |
| Pre completion east and north blocked with distinct messages, both open after completion | Met. |
| Older interface in and out, east not crossed | Met. |

## Gate table check

| Gate | Condition claim | Observed | Clues found |
| --- | --- | --- | --- |
| Hub south to Intake | none | Open from the first visit | South opening in hub prose, Intake prose |
| Hub east to Switch Floor | `tutorial-complete` | Blocked before completion, open after | Hub prose about dark teaching sockets, port label with LIVE and the calibration condition, patch-bay legend |
| Hub north to Concourse | `tutorial-complete` | Blocked before completion, open after | Hub prose about dark teaching sockets, THE RULE MACHINE paper label, patch-bay legend |
| Older interface east to Switch Floor | `tutorial-complete` | Not crossed, as instructed. Prose reports the same condition | Interface prose, interface plaque |
| Orientation quiz start | four recovery flags | Gated reply with no quiz at zero recoveries, quiz started with four | Recovery board labels, gated AI reply |
| Dial success | four recoveries plus quiz pass | Blocked at zero recoveries, succeeded after the pass | Dial labels, early use blocker |

Two discoverable clues were found for each gate. The patch-bay legend reads bright in the zero recovery tab, which is an additional static clue and is recorded as a low priority observation rather than a finding because the prose and port label carry the condition.

## Reachability table check

| Item or feature | Observed |
| --- | --- |
| Three ward rooms and listed exits | Intake, Demonstration and Records reached with all listed exits used except the deferred interface east |
| Tally token | Taken and dropped |
| Observation card | Examined and used with Nia |
| Instruction card | Pupil topic and printed commands |
| Practice key | Taken and used to unlock |
| Practice cabinet | Unlocked, opened, closed, opened |
| Practice block | Placed, removed, shown to Mateo |
| Practice bell | Visible in room prose, no listed action |
| Practice crank | Pupil topic with Kofi |
| Audit card | Examined and used with Priya |
| Recovery board | Examined in completed and fresh games |
| Calibration dial | Examined, blocked early, used after the pass |
| CLIVE | Collected from the cabinet |
| AI topics | intake, demonstration, records, conversation, answer forms, hints, failure, save, gated orientation, orientation quiz, calibration fallback and ward complete all attempted. Calibration and the audit and practice test aliases failed as recorded |
| Ten pupil topics exercised | Nia observation card, Nia what she noticed, Mateo instruction card, Kofi practice crank, Priya audit card, tell Priya what was checked and what it showed, tell Priya why the column was chosen, Priya own reason, AI key and AI block. All ten reached their topic through the printed prompts |
| `quiz-assistance-orientation` | Reached, failed once, retried and passed |
| `puzzle-calibrate-assistance` | Reached and solved |
| `hint-assistance-intake`, `hint-assistance-demonstration`, `hint-assistance-orientation` | All reached, three levels each |

## Difficulty and fairness review

I read the difficulty document before playing and used its questions at every step.

Goal, obstacle and tools. Intake states the goal through the AI's `Begin with look. Then examine the observation card, and ask Nia about the observation card.` The obstacle is that the AI refuses to look. The tools are the card and Nia. Demonstration prints the exact three command sequence, and the AI offers the key and block topics. Records prints `talk-to Priya, then ask Priya about the audit card`, the board names all five records and the dial names the same five labels. The gated orientation reply names the four records and their sources. Time to first meaningful insight was immediate because each room names the next source.

Clue discoverability. Every required noun is in room prose or an item label. I needed no external notes and no guessed noun or verb. The recovery board and the dial agree on OBSERVE, READ, REASON, OPERATE and ORIENTATION PASS. The port label gives the gate condition. Findings 1 and 2 are the two cases where printed or hinted wording did not produce the promised reply.

Hint usefulness. Three levels were available in each ladder and escalated from goal reminder to observation to next action. They did not reveal options. The cooldown refusal arrived after level 3. In Intake the final level correctly identified the east step after Nia's record. Finding 2 is the one case where a hint's next step did not work.

Combat readability. The audit stated who was testing, what was tested, four questions, three to pass, the answer forms, no life cost, no move and unlimited attempts before the first question. Every wrong answer explained why and named the correct rule. Distractors were plausible misconceptions about `choose`, option letters, life loss, forced moves and save controls.

Failure and retry friction. My failed attempt was one correct out of four. It cost no life, did not move me and printed the exact words to begin again. Typing that instruction restarted the quiz. The next attempt changed from guessing to using the explanations and passed four out of four. No repeated traversal was required and no essential resource was lost. This matches the difficulty document's acceptance test: after failure I could say what to try next and then do it.

Repeated actions with no new information. Repeating `look` during the hint checks added nothing, as expected. The board text and the dial early use reply did not change with progress, which is finding 3. The hub prose stayed conditional after completion, but the port label and the AI completion topic carried the change.

Age appropriateness. The challenge for a GCSE audience is reasoning about evidence, answer forms and save semantics, not speed or parser guessing. There is no timer, no life loss in the ward audit, and unlimited retries. The ward teaches one mechanic at a time and awards no score. I reached no abandonment point.

Can I explain success and failure. Yes. Each answer explanation named the rule I had missed or used. The final calibration succeeded because all five records were complete and the quiz had passed.

## Incidental findings, out of scope

### I1. Switch Floor hazard on the gate crossing

- Scope: incidental, out of scope
- Command or click: hub `east` after completion, then once back `down` and `west` to leave
- Observed: entry gave `The Switch Floor` followed immediately by `Heat haze curls off the belt and the clicks run together into one shrill whine. The foreman claps a hand over his ears and mutters about paperwork as the switches cook; you are back in the hall, one life lighter. Lives: 2. The Binary Hall`. After leaving first rooms, a later room entry ended with `Lives: 3` and the sidebar showed `Lives: 3`.
- Why it is a problem: a life reading moved from 3 to 2 and then back to 3 without a load in between. This sits in the Switchyard hazard area and is not part of the ward focus.
- Evidence: step C2.11, screenshot `playtest-ward-r8-07.png`. I confirmed it once and did not investigate further.
- Routing: code lead.

## Overall verdict

The round 7 repairs are mostly intact. The build identity passes. The printed instruction, key and block command family, Nia recovery, board and dial wording, Priya reason flow, quiz preamble and failure summary, gate openings, completion notice count, sidebar label, save path, CLIVE and all three hint ladders behaved as claimed. The quiz and puzzle both reached completion with score 0 / 0.

The ward is playable and fair for the intended audience, and I met no parser guessing or soft lock. Two medium findings remain. A printed orientation prompt names an audit and a practice test that do not resolve to their topics, and an orientation hint promises a calibration command that falls back to generic lines. Two low findings concern accuracy of progress feedback. None of these blocked completion.

Priority list from the player point of view:

1. Make `audit` and `practice test` from the printed orientation prompt reach real topics, or remove them from the prompt.
2. Make `ask AI about the calibration` name the step as the final orientation hint promises.
3. Make the dial early use reply reflect which sockets are already lit.
4. Change the quiz pass praise so it does not claim all tasks are done before calibration.

Content findings 1 to 4 return to content editor. Incidental I1 returns to code lead. The interface arrow wording is left with the data representation area as instructed.
