# W7 playtest report: Assistance Ward depth revision, round 7

Date: 28 November 2026
Purpose: content playability and effectiveness review
Focus: the Assistance Ward depth revision, blind re-test after the round 6b repairs
Build: `http://localhost:5224/CompSciQuest/`
Entry point: title screen, New Game
Difficulty guidance read before play: `docs/content/difficulty-and-fairness.md`
Files not opened before or during play: content cards, `src/**`, `tests/**`, `e2e/**`, `docs/content/walkthrough.md`

MCP tools used for every game interaction: `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_evaluate`, `browser_take_screenshot`, `browser_tabs`. A shell command was used only to start the dev server on port 5224 and to list output files. Port 5173 was not used as evidence. The Switchyard and the Pattern Mill were not investigated. Two minimal crossings were made to confirm the opened gates, and the interface east exit was not crossed.

Screenshots: `playtest-ward-r7-01.png` to `playtest-ward-r7-08.png` at the repo root.

## 1. Build identity check

Command: clicked New Game, then `east`, then `south` to Intake Bay.

Observed Intake entry, verbatim:

> Cold air moves down a school corridor wiped until the lino shines, and reaches your hands. Nine waiting chairs face the counter, not each other, and a radiator ticks under a bench. On the counter, a brass tally token sits in a shallow tray, three scratches across its face and a pale rectangle where its label peeled away. A ticket tray beside it is labelled Nesaf, the school's word for next, and holds no tickets. The observation card lies clipped flat next to the token, one corner chipped, and a pencil question mark has already been added beside the chip. Nia holds the pencil. She keeps its point above the chip and watches the AI. It rests one hand on a clipboard, a fresh form on top and a stamp already inked. The notice reads INDEPENDENCE CLINIC. Beneath it, NO ASSISTANCE BEYOND THIS POINT has been laminated until the last two words bulge.
>
> It does not look up from the form. "There you are. You will have noticed the chairs. Every pupil here asked me to do the work for them, and I did. I looked, I read, I chose, I turned. Now they cannot do any of it without me. The ones I could not save went to /dev/null. It keeps the room tidy." The pointer taps the counter. "So the ward exists to find out whether that can be undone. Begin with look. Then examine the observation card, and ask Nia about the observation card. She will do the rest, and I will try not to." North returns to the Network Hub. An east doorway, propped open with a rubber wedge, leads to the Demonstration Ward.
>
> Exits: north, east

Checks:

| Check | Expected | Observed | Verdict |
| --- | --- | --- | --- |
| Chairs | `Nine waiting chairs` | Present, four occurrences across revisits | Pass |
| Voice | second person | `You will have noticed the chairs`, `whether that can be undone` | Pass |
| Old marker | absent | A DOM text search for `The AI taps LOOK` returned 0 | Pass |
| `the pupil` | absent | A DOM text search returned 0 | Pass |

Build identity passes. Play continued.

## 2. Step-by-step transcript

### C2.0 gates before completion

Commands on arrival at the Network Hub, with verbatim responses:

- `east` → "The east socket gives no signal. Its label names the ward mark that must be recorded before this route carries traffic."
- `north` → "The north socket gives no signal. It carries traffic once the ward's calibration mark is on record."
- `in` → "The Interface" with "A narrow interface glows around you, a single arrow painted east on its rim." and "The east arrow is dark until the Assistance Ward's calibration mark is on record and live once it is; the opening behind you still returns to the hub."
- `east` in the interface → "The east arrow stays dark. The plaque beneath it names the calibration mark it waits for."
- `out` → returned to the Network Hub.

Screenshot: `playtest-ward-r7-01.png`.

The two hub messages are distinct, both in world, and both name the calibration mark. The interface message names the plaque as the source of the condition. Both N6 clue surfaces are present in the hub prose as well as in the port label and the plaque.

### C2.1 Intake, command family and controls

Commands and responses:

- `ask Nia about observation card` asked before examining the card → "Nia keeps the pencil point above the chip and turns to the AI. 'Look at the card and tell me what is on it. You are quicker.' The AI does not lean in. 'No. Looking is the thing I cannot do for you.' The AI turns to you, the card open on the counter. Nia lowers the point and names the chipped corner in her own words. The AI writes on the clipboard. 'Well done, Nia. You looked at the card and said what you saw. I have written it in the space provided, which is not large.' She looks at the small space and writes the word chip in it anyway. 'I stopped describing what I saw. It described it first, and better.'"
- Printed prompt `(You could ask Nia about the observation card.)` followed literally → `ask Nia about observation card` → "Nia points to the card's chipped corner without waiting to be told. 'That edge is chipped. I saw it myself.'" Then "(You could ask Nia what she noticed.)"
- Printed prompt followed → `ask Nia what she noticed` → "'I do not need the AI to name the detail first. I can look, then say what I noticed.'"
- `look` → full Intake Bay description repeated.
- `examine observation card` → "INTAKE OBSERVATIONItem on the counter: one card.Note the feature that would identify it in a drawer of otherwise identical cards.Feature: ______________" then "The card is clipped flat, one corner is chipped, and a pencil question mark sits beside the chip. The feature line is still blank."
- `take tally token` → "Taken."
- `drop` → "Nothing here answers to that. Have a look around, or type help for the controls."
- `drop tally token` → "Dropped."
- `inventory` → "You are carrying tally token."
- `score` → "Your score is 0."
- `help` → reading legend, grouped sections, controls, `answer N`, `hint [target]`, save controls and the GitHub Pages footer link.
- `ask the AI about look` → "Nothing here answers to that. Have a look around, or type help for the controls." See finding 1.
- `ask AI about look` → "'The observation card is the first object here,' the AI adds. 'examine observation card, then ask Nia about the observation card. She will do the rest. The tally token is only for carrying practice, and no ward progress depends on keeping it. You may look or examine again at any time.'" with "(You could ask the AI about look, examine, take or inventory.)"
- `ask AI about examine` → "The AI indicates the room with a limp flourish. 'look takes in the room. examine names one thing for a closer description. take the tally token to carry it, drop to set it down, and inventory to check what you carry. A direction on its own, or go followed by one, moves between rooms. score is zero throughout this ward, and help lists the available controls.'"
- `hint` → "You are stuck on the OBSERVE step. The observation card is clipped flat on the counter, and Nia asks the AI to describe it first. Examine the card yourself with examine observation card, then ask Nia about the observation card. Looking is your job, and the AI will not do it for her." See finding 2.
- `hint` immediately → "Think about it for a moment. Give it 2 turns. One ordinary command and you can ask again."
- `hint` after one other command → "The OBSERVE step asks for one feature, the detail that would pick this card out of a drawer of otherwise identical cards. Compare the card in front of you with that question before you speak to Nia."
- `hint` after the drop → "The OBSERVE step is finished in two actions. Examine the observation card first so you can see the feature, then ask Nia about the observation card, and she writes the record when you ask. The tally token is there for carrying practice if you want it, and the east doorway leads to the Demonstration Ward when you are ready."

The first recovery was written even though I asked Nia before examining. Neither her reply nor the AI reply claimed that I had examined the card. Screenshot: `playtest-ward-r7-02.png`.

### C2.2 Nia

`ask Nia about observation card` is the recovery exchange quoted above. She names the chip herself. The follow up prompts reach their topics. Pass.

### C2.3 Demonstration Ward

Commands and responses:

- `east` → Demonstration Ward. The room names the practice cabinet, the practice key on a red thread, the practice block, the practice bell, the practice crank, the drawer labelled Offer, Mateo with the instruction card and Kofi beside the crank. The AI prints "take practice key from its thread, then unlock practice key with practice cabinet, then open practice cabinet. The lock and the door are two jobs, and you found this room without help, so I will assume both are within reach."
- `take practice key` → "Taken."
- `take practice key from its thread` → "Nothing here answers to that. Have a look around, or type help for the controls." See finding 4.
- `inventory` → "You are carrying practice key."
- `unlock practice key with practice cabinet` → "You unlock it."
- `open practice cabinet` → "You open it. Inside: CLIVE."
- `take CLIVE` → "You take CLIVE from the practice cabinet."
- `close practice cabinet` → "You close it."
- `open practice cabinet` → "You open it."
- `put practice block in practice cabinet` → "You put the practice block in the practice cabinet."
- `take practice block` → "You take the practice block from the practice cabinet."
- `inventory` → "You are carrying practice key, CLIVE, practice block."
- `ask AI about practice key` → generic stamped form reply. See finding 3.
- `ask AI about key` → "The AI points at the practice cabinet. 'use <thing> applies an action that the thing supports. The use that matters is the calibration dial in the Records Office, and I will give you that command when the records are complete. Take the practice key from its thread first, because unlock reads the key from your hand. unlock practice key with practice cabinet turns the lock and does not use the key up. The lock and the door are two jobs, so open practice cabinet and close practice cabinet are separate. put practice block in practice cabinet places the block inside, and take practice block lifts it out again. The block is the item to practise the handover with: show Mateo practice block or give Mateo practice block.'" with "(You could ask the AI about the key or the block.)"
- `ask AI about practice block` → generic greeting reply. See finding 3.
- `ask AI about block` → "'Both commands move the item out of your hand for good, so hand it over last, and losing the block strands nothing. Keep the key until the cabinet is unlocked. When you speak to someone here, either command hands the item over even if the answer is a general reply. Any carried item transfers the same way, including the practice key and the tally token, and nothing brings it back.'"
- `ask AI about the key` and `ask AI about the block` → the same handover reply. See finding 3.
- `ask the AI about key` → generic fallback. See finding 1.
- `show Mateo practice block` → "Mateo leaves a deliberate pause before the last command. 'One line at a time.'" then "(You could ask Mateo what he read.)" then "You hand the practice block to Mateo."
- `inventory` → "You are carrying practice key, CLIVE."

Screenshot: `playtest-ward-r7-03.png`. CLIVE was collected and the sidebar later showed "Ducks collected: 1 / 1".

### C2.4 Mateo and Kofi

Both asked before examining their items.

- `ask Mateo about instruction card` → "Mateo holds the instruction card at arm's length and turns to the AI. 'Read the four commands. You do the last two.' The AI stays where it is. 'No. I am not the source.' The AI turns to you, the card held out with four lines printed on it. Mateo lowers the card, moves his thumb off the last two words and reads at his own pace. 'UNLOCK. OPEN. PUT. CLOSE.' The AI writes without looking up. 'Recorded. Four commands, read aloud.' Mateo keeps his thumb off the page. 'I asked it for the answer. The card was already in my hand.'"
- `ask Kofi about practice crank` → "Kofi's hand opens above the handle and he turns to the AI. 'Turn it for me. One full turn and I will watch where it stops.' The AI does not reach for it. 'No. The marks are on the housing, where you can see them.' The AI turns to you, the marks plain on the housing. Kofi sets his palm on the handle, finds the start mark and turns one cycle until the two chalk marks meet. The AI writes without looking up. 'Recorded. One complete cycle.' Kofi wipes his palm on his trousers. 'I let it turn things for me. The handle was right there.'"
- Printed prompt `(You could ask Mateo about the instruction card.)` followed → "Mateo reads the card at his own pace. 'UNLOCK. OPEN. PUT. CLOSE. I kept my place that time.'"
- Printed prompt `(You could ask Kofi about the practice crank.)` followed → "Kofi checks the two chalk marks, then follows one full turn. 'Start here, finish here. I can repeat that.'"
- Printed prompt `(You could ask Mateo what he read.)` followed → "He taps each printed command once. 'The instruction didn't need finishing. It needed space.'"
- Printed prompt `(You could ask Kofi about the cycle.)` followed → "He lets the wheel settle. 'One complete cycle. Nothing rushed.'"

Neither recovery reply claimed that I examined the card or the crank. All printed prompts reached their topics.

### C2.5 Records Office

`north` reached the Records Office. The room names the recovery board with five slots, the audit card under glass, the calibration dial with five sockets, Priya and the two pencils. The AI prints "talk-to Priya, then ask Priya about the audit card."

- `examine recovery board` → "You find five record slots on the recovery board. Four carry names inked in. OBSERVE is Nia, READ is Mateo, REASON is Priya, OPERATE is Kofi. The fifth slot is marked ORIENTATION PASS for the audit. All five records are required before the ports open."
- `examine audit card` → "RECORDS AUDITClaim: the observation card has been damaged.Evidence: one corner is chipped.CHECKED means you saw the evidence yourself.ASSUMED means it was only reported to you.Mark the claim CHECKED or ASSUMED, then give the reason.Through the desk glass, the sealed card shows two columns headed CHECKED and ASSUMED. Priya has written a word in each as a draft, and the glass is smudged where her hand has rested."
- `examine calibration dial` → "You find the calibration dial set into the records console, ringed by five sockets. Its labels read OBSERVE, READ, REASON, OPERATE, ORIENTATION PASS. One small red light means the console has power, and the sockets light as records arrive."

### C2.6 Priya

- `talk-to Priya` → "Priya taps the audit card, then glances at the AI. 'It would choose in a second. It always chooses faster than I do.' She looks back at you. 'Ask me about the audit card. You mark the column first, then give me the reason.'" with "(Ask Priya about the audit card to enter or resume. If no choice exists, ask her CHECKED or ASSUMED. Once you have chosen, tell her in your own words what you checked and what it showed.)"
- `ask Priya about the audit card` → "Priya taps the glass over the fixed audit card and turns to the AI. 'Which column is right? Say the word and I will write it.' The AI does not look at the card. 'No. I will not choose for you. The card gives a claim and its evidence, and a column is not right without a reason.' The AI turns to you. Priya taps the glass over the two columns. 'You mark CHECKED or ASSUMED. Then you tell me what you checked and what it showed. I write it down, and the reason stays yours.'" with the same instruction prompt.
- `ask Priya CHECKED` → "Priya writes the word you chose beside the card. 'Done. No, done is not a reason.' She looks up. 'Tell me what you checked and what it showed, in your own words.'" with "(Tell Priya in your own words what you checked and what it showed.)"
- `tell Priya about the observation card` → "Priya listens, then writes your reason beside your choice. 'Yes. That is what you checked and what it showed. I have written it in my own words.' She points at the printed evidence, then underlines her sentence. The AI writes in the margin. 'Recorded. A choice, and a reason for it.' Priya looks up. 'I read it all. I still wanted it to tell me I was right.'" with "(Tell Priya why you chose that column.)"
- `tell Priya about the chipped corner` → "Priya keeps one finger beside the chosen word. 'The column is marked, and I can say the reason back without guessing.'" with "(You could ask Priya about her reason.)"
- Printed prompt `(Tell Priya why you chose that column.)` followed → "'Wait, I can test that reason again.' She smiles. 'That is better than being fast.'"
- Printed prompt `(You could ask Priya about her reason.)` followed → "Priya turns the card towards you. 'I wrote the reason in my own words. The AI did not supply it.'"

The `tell` prompt after the reason reaches its topic. Pass.

### C2.7 AI topics and hints in Records

All asked with the working NPC form `ask AI about ...`.

- `ask AI about records` → "The AI gestures towards the shelves without lifting its pointer. 'Records Office. The recovery board lists the five entries and the audit card is on the desk under the glass. Ask about the conversation controls, the answer forms, hints, failure or saving and each will be explained in its own turn.'" with "(You could ask the AI about records, a record or the paperwork.)"
- `ask AI about record` → "'The calibration dial sits at her elbow with five sockets around its rim, one for each label on the board,' it adds. 'The sockets light as the records arrive, and I do like a form that fills itself. One subject at a time is how I keep the forms legible, and I shall answer whichever one you name.'"
- `ask AI about conversation` → "'talk-to opens a conversation. ask and tell address a subject. bye ends it,' the AI says without looking up. 'A simple arrangement, and it needs no further commentary from me. For practice, talk-to Priya, then ask Priya about the audit card.'" with "(You could ask the AI how to talk, ask, tell or say bye.)"
- `ask AI about answer forms` → "The AI does not look up from the form. 'Each option in the audit is numbered from 1. Type answer 2 for the second option. A bare 2 does the same job. The whole option text works too, typed as printed. An option letter is not accepted. choose is not a word this ward knows. Use whichever form is least effort.'"
- Printed prompt `(You could ask the AI about the paperwork.)` followed → the records explanation. Printed prompt `(You could ask the AI how to talk)` followed → the conversation explanation. Printed prompt `(You could ask the AI how to answer a quiz question.)` followed → "The pointer taps the form's four boxes. 'The boxes are numbered from 1. Type the number, or the option text exactly as printed. I shall not be supplying the answer itself.'"
- `ask AI about hints` → "'Use the hint command for help from the ward's hint system. It is separate from asking or telling the AI,' the AI says. 'It nudges without naming the answer, costs no score and has a short cooldown between prompts.'"
- `ask AI about failure` → "'A failed ward attempt costs no life and does not move you. Retries are unlimited,' the AI says. 'Ward scores remain zero. The paperwork is remarkably forgiving.'"
- `ask AI about retry` → "'Start again as often as needed,' it adds. 'The record notes another attempt. Nothing is lost except time.'"
- `ask AI about save` → "'You would like your work kept, and it is,' the AI says, smoothing a crease in the form. 'save writes to the browser's own storage and load brings it back. download makes a portable file you can carry away, and import restores one later. restart begins again, which is no help to you here.' It touches the single line on the form. 'There is one save, written after every turn. There is no undo, and there is no second save to fall back on. Nothing in the ward depends on a destructive control or on opening a file picker, so the paperwork need never trouble you.'"
- Printed prompts `(You could ask the AI what a hint does.)`, `(You could ask the AI about failure, lives or retry.)` and `(You could ask the AI about save, load or restart.)` were each followed. Each reached its named topic.

Hints in Records:

- `hint` → "The Records Office has three jobs in order: Priya's choice and reason, the four question audit, then the calibration. If Priya's column is marked and her reason is written, the open job is the audit, so ask the AI about the orientation to begin. If it is not, talk-to Priya, then ask Priya about the audit card. That card prints a claim and its evidence for the reason."
- `hint` immediately → "Think about it for a moment. Give it 2 turns. One ordinary command and you can ask again."
- `hint` after one other command → "The ORIENTATION PASS record is the four question audit, and each question comes back to something the ward has already shown you. Match the question to its source before you choose: the bench for locks and doors, and the Records Office for answer forms, hints, failure and saving. Look at the options one at a time and pick the one you can explain."

The Records level 1 hint names the open job. The cooldown refusal names what clears it. Pass.

### C2.8 Gated orientation and quiz

The early gate was exercised in a separate isolated tab with a fresh New Game and no recoveries. Commands `east`, `south`, `east`, `north` reached the Records Office. Then:

- `ask AI about orientation` → "'You are keen to begin, and I do admire that,' the AI says, keeping the pointer on the open form. 'Four records must be signed first: Nia at the observation card, Mateo at the instruction card, Priya at the audit card, Kofi at the crank. The form will not sign itself.' It turns a page. 'Ask each classmate at the source in front of them. Bring me the signed records, and the audit is yours.'" with "(You could ask the AI for the orientation, the audit or a practice test.)" No quiz started.
- `ask AI for the audit` → "'I'd love to hand you the audit now,' the AI says, smoothing the second form. 'It is a treat I keep for the last page. The record wants four entries: Nia's observation card, Mateo's instruction card, Priya's audit card and Kofi's crank, each one open at its own classmate.' It sets the form down. 'Ask each of them where they are, and come back when the four are in. I'll be here with the pen.'"
- `ask AI for a practice test` → the gated orientation refusal above. No quiz started.
- `use calibration dial` → "The dial does not move. Lit sockets show records already entered. Dark ones still need attention. OBSERVE needs Nia's observation card, READ needs Mateo's instruction card, REASON needs Priya's reason, OPERATE needs Kofi's practice cycle, and ORIENTATION PASS needs the practice quiz. Fill any remaining sockets, then try again."

In the main run, with all four recoveries complete, `ask AI about orientation` started the quiz:

> The AI draws a form with four boxes and underlines three of them. "Four recovery records are complete. The ward has not seen a full set in some time. That says more about the ward than about you. The audit holds four questions. Three correct answers pass it. Answer with answer N, a bare N, or the exact option text. N is the number beside the option, counting from 1. A failed attempt costs no life and leaves you where you stand. Attempts are unlimited. The audit adds no score. The first question follows."

First attempt, deliberately failed to test failure handling:

- `answer 1` on the answer forms question → "Incorrect. A quiz accepts answer N, a bare N, or the exact option text. N is the number printed beside the option, counting from 1. choose N is not a form this ward accepts. An option letter is not a shortcut either. Every other set contains one of those, so the audit would refuse it."
- `1` on the unlock question → "Incorrect. unlock <item> <target> turns the key without opening the cabinet. The same form works with the preposition added, unlock practice key with practice cabinet. Both forms turn the lock while the key is in your hand. open <target> is for a container that is already unlocked, so it never turns a key. use <item> on <target> is the general interaction, but the lock does not answer to it, so use practice key on practice cabinet is refused. examine <target> describes the cabinet and leaves the lock alone."
- Exact option text on the failure question → "Correct. A failed orientation attempt costs no life and does not move you. You stay in the room you were in. There is no attempt limit, so you may begin again as often as you like. hint nudges the next step without giving the correct option. Each other statement adds a life cost, a forced move, a hint cost or an attempt limit. None of those exists here."
- `answer 4` on the save question → "Correct. download writes a portable save file. import restores a game from that file later. save writes to browser storage and load restores that browser save. Neither one makes a portable file. restart begins again instead of restoring an earlier game."
- Failure summary → "Lives: 3. The audit stays open. Nothing moves. No life is spent. There is no limit on attempts, and the explanations stay under every answer. hint will point at the next step without giving you the option. Read the answer you missed. Ask the AI about the orientation again to begin."
- `answer 2` after the fail → "That attempt is closed. Ask the AI about the orientation to begin again." A second answer produced the same readable line.

Screenshot: `playtest-ward-r7-04.png` shows a quiz question, `playtest-ward-r7-05.png` shows the post-fail answer line.

Second attempt, passed:

- `ask AI about orientation` restarted the quiz with the same framing and no life cost.
- `answer 2`, `4`, exact option text `unlock <item> <target>`, `answer 2` produced four correct explanations and then "Topic completed: Game orientation. Congratulations! You have successfully completed all the tasks, demonstrating that you can still function as a human being. The mark column stays empty, because the ward awards no score for orientation. Final calibration is the last step before the teaching ports open, and the dial in the Records Office is waiting for it."

All three answer forms were accepted. Question order changed between attempts, as expected for a seeded shuffle. Every wrong and right answer carried an explanation.

### C2.9 Calibration

- `use calibration dial` → "The dial gives a small, reluctant click. All five sockets are lit. The teaching ports have stopped pretending to be decoration." then "The teaching-zone ports brighten. Your mandatory Assistance Ward orientation checkpoint is complete."
- Completion notice count in the log by DOM text search: 1 occurrence of `orientation checkpoint is complete`, and 1 occurrence of `ports brighten`. A later check after save and load still returned 1.

### C2.10 Completion topics and sidebar

- `ask AI about finished` → "The AI stamps the ward record with a sigh that lasts slightly too long. 'Calibration recorded. The teaching ports are open.'" with "(You could ask the AI whether the ward is finished.)"
- Printed prompt followed → `ask AI whether the ward is finished` → "The pointer circles the completed form. 'The ward is complete. The east and north teaching routes are live. You may leave by the usual exits.'"
- `ask AI about complete`, `ask AI about the ward`, `ask AI about calibration`, `ask AI about dial` and `ask AI about the dial` gave generic fallback replies rather than a completion or calibration topic. The named completion topic is `finished`, which works and matches the printed prompt.
- Sidebar after completion → "Score: 0\nLives: 3\nThe Machine — The Assistance Ward\nScore: 0 / 0\nRooms visited: 3 / 3\nGame orientation — ward complete\nDucks collected: 1 / 1\nSave\nLoad\nDownload\nImport\nRestart". The completion label is present while the underlying score stays 0 / 0.

Screenshot: `playtest-ward-r7-06.png`.

Post completion, `examine recovery board` and `examine calibration dial` and `look` in Records were repeated. The board still read "Four carry names inked in" and "All five records are required before the ports open", the dial still read "the sockets light as records arrive", and the room entry still read "four names inked in and one marked ORIENTATION PASS". None described missing records or dark sockets.

### C2.11 Hub gates after completion

- From Records, `west` → Network Hub.
- `east` → "The Switch Floor" was reached, so the gate opened. The room contains a hazard that fired on entry and moved me to the Binary Hall with one life lost. This is recorded once under incidental findings and was not investigated.
- `down`, `west` returned to the hub without further exploration.
- `north` → "The Rule Machine Concourse" was reached, so the gate opened. I returned with `south` at once. The Pattern Mill door was seen but not entered.

Screenshot: `playtest-ward-r7-07.png` was taken just after entering the Switch Floor.

### C2.12 Older interface after completion

- `in` → "The Interface" with "The east arrow is dark until the Assistance Ward's calibration mark is on record and live once it is". The prose still states the condition rather than the live state.
- `examine interface plaque` → "A steel interface plaque is bolted beneath the east arrow, its four bolts furred with rust. Raised lettering across its face reads: NO SIGNAL UNTIL ASSISTANCE WARD CALIBRATION. THE ROUTE BACK REMAINS OPEN."
- `examine arrow` → "Nothing here answers to that. Have a look around, or type help for the controls."
- `out` → Network Hub. The interface east exit was not crossed. See finding 5.

Screenshot: `playtest-ward-r7-08.png`.

### Save, load, download and CLIVE

- Sidebar Save button click → "Game saved."
- Sidebar Load button click → "Game loaded." The room, sidebar completion label, score 0 / 0 and "Ducks collected: 1 / 1" were preserved.
- Sidebar Download button click → "Save downloaded." The browser reported "Downloading file compsciquest-save-2026-11-28T21-52-29-709Z.json" and "Downloaded file compsciquest-save-2026-11-28T21-52-29-709Z.json to .playwright-mcp/".
- CLIVE was taken from the practice cabinet in C2.3 and the sidebar later showed "Ducks collected: 1 / 1".

## 3. Findings

### 1. Printed AI prompt uses a form the parser refuses

- Scope: in focus
- Severity: medium
- Command or click: `ask the AI about look`, following the printed prompt "(You could ask the AI about look, examine, take or inventory.)"
- Observed: "Nothing here answers to that. Have a look around, or type help for the controls." The same refusal followed `ask the AI about examine`, `ask the AI about take`, `ask the AI about inventory`, `ask the AI about intake` and `ask the AI about key`. With the article removed, `ask AI about look`, `ask AI about examine` and `ask AI about key` reached their topics.
- Why it is a problem: the on-screen prompt names a command form that does not work. The room prose bolds "the AI" as the NPC name, so the printed form is the obvious one to type. The player has to guess that the article must be dropped. The refusal is friendly but generic and not in the AI's voice, so it gives no clue about the missing article.
- Evidence: C2.1 and C2.3 transcripts. `playtest-ward-r7-02.png` shows the Intake state.

### 2. Intake level 1 hint points at completed actions

- Scope: in focus
- Severity: medium
- Command or click: `hint` in Intake after Nia's record was written and after `drop tally token`
- Observed: "The OBSERVE step is finished in two actions. Examine the observation card first so you can see the feature, then ask Nia about the observation card, and she writes the record when you ask. The tally token is there for carrying practice if you want it, and the east doorway leads to the Demonstration Ward when you are ready." An earlier level 1 hint said "You are stuck on the OBSERVE step."
- Why it is a problem: both instructed actions were already complete and Nia had written the record. The open step was east to the Demonstration Ward. The main instruction points backwards while the useful next step appears only in the final sentence. The Records level 1 hint adapts to its state explicitly, which shows the intended behaviour is achievable.
- Evidence: C2.1 transcript. `playtest-ward-r7-02.png`.

### 3. Asking about the key and block by their printed nouns gives generic replies

- Scope: in focus
- Severity: medium
- Command or click: `ask AI about practice key` and `ask AI about practice block` in the Demonstration Ward. Also `ask AI about the key` following the printed prompt "(You could ask the AI about the key or the block.)"
- Observed: `practice key` → "A stamped form slides under the pointer. 'You are welcome to ask as many questions as you like...'" with handover advice. `practice block` → "The AI's pointer sinks onto the clipboard. 'There you are. I had hoped you would find us...'" with the item transfer warning. `the key` → "'Both commands move the item out of your hand for good...'" with handover advice. Only `ask AI about key` gave the command family covering unlock, open, close, put, take, show and give.
- Why it is a problem: the room prose bolds "practice key" and "practice block" as the visible affordances, so those are the natural topic words. The repair requires asking about the key or the block to give the command family. Asking with either full noun, or with the exact article form the game prints, does not. A player can still find the command family by guessing the short noun, but the visible wording does not get them there.
- Evidence: C2.3 transcript. `playtest-ward-r7-03.png`.

### 4. Printed take instruction is rejected

- Scope: in focus
- Severity: low
- Command or click: `take practice key from its thread`, following the AI's printed "take practice key from its thread"
- Observed: "Nothing here answers to that. Have a look around, or type help for the controls." The short form `take practice key` returned "Taken."
- Why it is a problem: the AI prints a longer phrase as if it were the command. A first time player may copy it. The fallback is friendly but does not say which part to omit.
- Evidence: C2.3 transcript.

### 5. The interface east exit gives no post completion confirmation without crossing

- Scope: in focus
- Severity: low
- Command or click: `in`, `examine interface plaque`, `examine arrow`, `out` after completion
- Observed: the room still says "The east arrow is dark until the Assistance Ward's calibration mark is on record and live once it is". The plaque still reads "NO SIGNAL UNTIL ASSISTANCE WARD CALIBRATION. THE ROUTE BACK REMAINS OPEN." `examine arrow` returned the generic fallback. Before completion, `east` gave "The east arrow stays dark. The plaque beneath it names the calibration mark it waits for."
- Why it is a problem: the brief asks for confirmation of the live arrow after completion. With crossing prohibited, the player sees no changed state in that room. The hub gate does open, so the underlying flag is correct. This is a stale text issue rather than a broken gate.
- Evidence: C2.0 and C2.12 transcripts. `playtest-ward-r7-08.png`.

### 6. Recovery board claims four names inked before any recovery

- Scope: in focus
- Severity: low
- Command or click: `examine recovery board` in a fresh game with no recoveries
- Observed: "You find five record slots on the recovery board. Four carry names inked in." In the same state, `use calibration dial` said "Dark ones still need attention" and named all five missing records.
- Why it is a problem: the two clue surfaces disagree about progress. A player who trusts the board may ask for the orientation early and receive the gated refusal, which recovers the situation but adds a needless wrong turn.
- Evidence: C2.8 early state transcript, separate isolated tab.

## 4. Claim checks from the repaired items

| Claim from round 6b repair | Check | Verdict |
| --- | --- | --- |
| No recovery reply claims the player examined a card or crank | Asked Nia, Mateo and Kofi before examining. Their replies attribute looking and reading to themselves or to the AI, not to the player. | Pass |
| AI voice warm and second person in default and save explanation | Default: "There you are. I had hoped you would find us, and you have". Save: "You would like your work kept, and it is". | Pass |
| No promised ward tour or record announcement | DOM text search for `ward tour` returned 0 and for `announce` returned 0 across the whole main log. | Pass |
| Asking about key or block gives the command family | `key` gives the full command family. `practice key`, `practice block`, `the key` and `the block` do not. | Partial. Finding 3 |
| Early orientation gives an in world refusal, not the ward greeting | Fresh game reply names Nia, Mateo, Priya and Kofi with their sources and starts no quiz. | Pass |
| Printed prompts reach the topics they name, including Priya's tell prompt | Priya's tell prompt, her reason prompt, Nia's prompts, Mateo's and Kofi's prompts, and the Records AI prompts all reached their topics. The Intake AI prompt with "the AI" did not. | Partial. Finding 1 |
| Board, dial and Records entry do not describe missing records or dark sockets after completion | Re-examined after completion. No missing record or dark socket language. | Pass |
| Failure summary says how to restart the audit | "Ask the AI about the orientation again to begin." Answering after a fail gave "That attempt is closed. Ask the AI about the orientation to begin again." | Pass |
| Level 1 hints in Intake and Records point at the open step | Records names the audit as the open job. Intake still points at completed actions. Cooldown says "Give it 2 turns. One ordinary command and you can ask again." | Partial. Finding 2 |
| Sidebar shows a ward completion label while the topic stays non assessed | "Game orientation — ward complete" with "Score: 0 / 0". | Pass |
| Completion notice appears once | One occurrence of `orientation checkpoint is complete` in the log, checked again after save and load. | Pass |
| Near misses of printed commands get friendly in voice feedback | Fallbacks were friendly but generic and not in voice. `take practice key from its thread` and the "the AI" forms are the clearest cases. | Partial. Findings 1 and 4 |

## 5. Gate and reachability tables

### Gate table

| Gate | Condition | Clues observed | Before completion | After completion |
| --- | --- | --- | --- | --- |
| Hub south to Intake | none | hub prose `South opens into the Assistance Ward` | open | open |
| Hub east to Switch Floor | `tutorial-complete` | hub prose, east port label, interface prose and plaque | blocked with socket message | opened, first room entered and left |
| Hub north to Concourse | `tutorial-complete` | hub prose, north label `THE RULE MACHINE` | blocked with distinct socket message | opened, first room entered and left |
| Interface east to Switch Floor | `tutorial-complete` | interface prose, interface plaque | blocked with arrow and plaque message | gate flag set, but no changed text seen without crossing |
| Orientation quiz start | four recovery flags | recovery board, AI gated reply, dial labels | gated reply names four records, no quiz | quiz started and passed |
| Dial success | four recoveries plus quiz pass | dial labels, early use blocker | early use named all five missing records | all five sockets lit |

### Reachability table

| Item or feature | Required claim | Observed |
| --- | --- | --- |
| Ward rooms | Intake, Demonstration, Records | All entered on the path |
| Ward exits | south, east, north, west, in, out | All exercised within scope |
| Items | tally token, observation card, instruction card, practice key, practice cabinet, practice block, practice bell, practice crank, audit card, recovery board, calibration dial, CLIVE | All named in room prose or item text. tally token taken and dropped. observation card examined. instruction card present. key and cabinet used. block moved and handed over. bell and crank present. audit card and board examined. dial used. CLIVE collected |
| AI topics | intake, demonstration, records, record, conversation, answer forms, hints, failure, save, gated orientation, orientation quiz, calibration, complete | Reached. The calibrated answer came from `finished`, while `calibration` alone gave a generic fallback. `complete` alone gave a generic fallback |
| Pupil topics | Nia chip, Mateo instruction card, Kofi crank, Priya choice and reason | All reached and all recoveries written |
| Quiz | `quiz-assistance-orientation` | Started, failed once, retried, passed with three answer forms |
| Puzzle | `puzzle-calibrate-assistance` | Early blocker read, then solved after the quiz pass |
| Hint ladders | `hint-assistance-intake`, `hint-assistance-demonstration`, `hint-assistance-orientation` | Intake and Records ladders reached. Demonstration ladder not separately triggered because no stall occurred there. The ward ran without a stuck point in that room |

## 6. Difficulty and fairness review

Goals, obstacles and tools were readable throughout. The Arrival Bay and Intake told me the mark was unsatisfied and that the ward was the way to clear it. The AI in Intake printed the first three commands. The board and the dial named all five records. The hub and interface both named the calibration mark as the thing blocking the teaching ports.

Time to first meaningful insight was immediate. The Intake entry names the observation card, the chipped corner and Nia, and the AI prints the exact opening actions. My first recovery succeeded on the first natural command. Repeated actions that produced no new information were limited. I asked Nia twice because the game printed a prompt to do so, and the second reply added detail. I hit the hint cooldown twice, and each refusal named the two turn wait.

Hint use stayed at level 1 and level 2 in Intake and Records. No hint gave an answer. The Records level 1 hint correctly identified the audit as the open job. The Intake hint did not adapt after Nia's record was written.

The quiz was readable and fair. Before it began, the AI named the four questions, the pass mark of three, the three answer forms, the absence of life cost and the absence of an attempt limit. Options were numbered and plausible, drawn from the ward's own teaching. Every answer, right and wrong, explained the reasoning. My deliberate fail changed my next attempt because the explanations and the failure summary named the restart path. I passed on the retry with four correct answers. No life was lost and I did not move.

Failure elsewhere was proportionate. `drop` without an object and `examine arrow` gave friendly generic lines. The early dial use named every missing record rather than punishing me. The early orientation request refused in voice and offered no quiz. No abandonment point occurred.

The challenge is appropriate for the intended GCSE audience. It teaches one mechanic at a time, keeps score at zero, uses plain commands and offers unlimited retries. Welsh references such as Nesaf, Cofnodion and Y Felin are small and accurate. The main fairness risk is interface wording, not intellectual demand. Findings 1, 3 and 4 are places where the words on screen do not match the words the parser accepts, which is accidental difficulty of the kind the difficulty document warns against.

## 7. Incidental findings, out of scope

### I1. Switch Floor hazard fired on first entry

- Scope: incidental, out of scope
- Command or click: `east` from the Network Hub after completion, to confirm the gate opens
- Observed: "Heat haze curls off the belt and the clicks run together into one shrill whine. The foreman claps a hand over his ears and mutters about paperwork as the switches cook; you are back in the hall, one life lighter. Lives: 2. The Binary Hall" with "Exits: down, west, north, east, south, up, in, out"
- Why it is a problem: a single confirming crossing cost a life and moved the player out of the area. This is outside the assigned focus and may be intended hazard behaviour. Recorded once and not investigated.
- Evidence: C2.11 transcript, `playtest-ward-r7-07.png`.

### I2. Lives showed 3 after entering the Concourse

- Scope: incidental, out of scope
- Command or click: `north` from the Network Hub after the life loss above
- Observed: the Concourse entry ended with "Lives: 3."
- Why it is a problem: the displayed life count changed on entering a new area. The cause is outside the assigned focus and was not investigated.
- Evidence: C2.11 transcript.

## 8. Overall verdict

The Assistance Ward depth revision is playable end to end within the focus. All four recoveries, Priya's choice and reason exchange, the gated orientation reply, the quiz fail and retry path, the calibration puzzle, the completion notice, the sidebar label, both opened hub gates, the save controls and CLIVE were reached in the running app. The build identity check passes. The completion notice appears exactly once. No score was awarded in the ward.

The round 6b repairs mostly hold. The early refusal, the failure summary, the save voice, the post completion descriptions, the sidebar label and the cooldown wording are all correct. Three repairs are only partial. The printed "the AI" command form fails, the level 1 Intake hint still points at completed actions, and the key and block topics reached by their printed nouns do not give the command family. Two further low severity text mismatches concern the printed take instruction and the interface plaque after completion.

Routing: findings 2, 5 and 6 are content wording issues for `content-editor`. Finding 3 spans content wording and topic registration, so it should be looked at jointly by `content-editor` and `code-lead`. Findings 1 and 4 concern parser acceptance of printed command forms and should go to `code-lead`. The incidental findings are outside this focus and are recorded for the owning area only.

Priority list from the player's point of view:

1. Make the exact printed `ask the AI about ...` form work, or change the printed prompts to the form the game accepts. The NPC is named "the AI" on screen.
2. Make the level 1 Intake hint point at the east doorway once Nia's record is written, as the Records hint does.
3. Make `practice key` and `practice block` and the printed `the key` and `the block` topics give the command family.
4. Accept the printed `take practice key from its thread`, or print the short command the parser accepts.
5. Update the interface prose and plaque after completion so the live arrow can be seen without crossing it.
6. Make the recovery board report actual progress before recovery, so it agrees with the dial.
