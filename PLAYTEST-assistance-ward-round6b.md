# Playtest: Assistance Ward depth revision (round 6b)

- Date: 28 November 2026
- Purpose: content playability and effectiveness review
- Focus: the Assistance Ward depth revision. The three ward rooms, the four pupil recoveries, the AI command teaching and save controls, the four question orientation audit, the final calibration, the optional CLIVE collection and the three teaching zone gates.
- Build: `http://localhost:5224/CompSciQuest/` (regenerated worktree)
- Browser: Playwright MCP, Chromium
- Screenshots: `playtest-ward-r6b-01` to `playtest-ward-r6b-26` at the repo root
- Difficulty guidance used: `docs/content/difficulty-and-fairness.md`

The earlier `PLAYTEST-assistance-ward-round6.md` was played against a different
checkout and is not evidence for this review. It has not been edited.

## 1. Build identity check

The first Intake entry printed:

> Cold air moves down a school corridor wiped until the lino shines, and reaches your hands. Nine waiting chairs face the counter, not each other, and a radiator ticks under a bench.

The room addresses the player in the second person throughout ("reaches your hands", "you will have noticed the chairs"). The phrase `Nine waiting chairs` is present. The wrong-checkout marker `The AI taps LOOK, then EXAMINE` with `the pupil` did not appear. This is the correct build.

## 2. Method

I started a New Game from the title screen, typed ordinary player commands for
each step of the brief's ordered path, and followed the parenthetical prompts the
game itself printed wherever one appeared. I did not read the walkthrough, the
content cards, the source or the tests. I attempted no complete playthrough and I
did not explore the Switchyard, apart from one unavoidable crossing described in
the incidental section.

After the ward was complete I used the sidebar Restart control to make a short
second pass. That pass checked the blocked text on the three teaching zone gates,
the early calibration feedback and the duck's invisibility before the cabinet
opens. I did not play a second full path.

## 3. What happened

### C2.1 Intake Bay

Commands and responses:

```
> look
Intake Bay
Cold air moves down a school corridor wiped until the lino shines, and reaches
your hands. Nine waiting chairs face the counter, not each other ...
Nia holds the pencil. She keeps its point above the chip and watches the AI ...
'The ones I could not save went to /dev/null. It keeps the room tidy.'
... Begin with look. Then examine the observation card, and ask Nia about the
observation card. She will do the rest, and I will try not to.'
```

```
> examine observation card
INTAKE OBSERVATION
Item on the counter: one card.
Note the feature that would identify it in a drawer of otherwise identical cards.
Feature: ______________
The card is clipped flat, one corner is chipped, and a pencil question mark sits
beside the chip. The feature line is still blank.
```

```
> take tally token
Taken.
> inventory
You are carrying tally token.
> drop tally token
Dropped.
> score
Your score is 0.
```

`help` printed the grouped legend (Reading the room, Movement, Looking and
handling, People, Progress, Saves) and the footer link
`CompSciQuest on GitHub Pages`. Screenshot `-02-help.png`.

```
> ask ai about look
The AI indicates the room with a limp flourish. 'look takes in the room. examine
names one thing for a closer description. take the tally token to carry it, drop
to set it down, and inventory to check what you carry. A direction on its own, or
go followed by one, moves between rooms. score is zero throughout this ward, and
help lists the available controls.'
(You could ask the AI about look, examine, take or inventory.)
```

The intake entry explains the ward's cause in one turn and gives the first three
commands in the AI's own speech. The command family for `look` arrived on the
first ask.

### C2.2 Nia

```
> ask Nia about the observation card
Nia keeps the pencil point above the chip and turns to the AI. 'Look at the card
and tell me what is on it. You are quicker.' The AI does not lean in. 'No.
Looking is the thing I cannot do for you.' The AI turns to you, because you have
already examined the card. Nia lowers the point and names the chipped corner in
her own words. The AI writes on the clipboard. 'Well done, Nia. You looked at the
card and said what you saw. I have written it in the space provided, which is not
large.' She looks at the small space and writes the word chip in it anyway. 'I
stopped describing what I saw. It described it first, and better.'
(You could ask Nia about the observation card.)
```

Second ask gave the shorter recovered line:

```
> ask Nia about the observation card
Nia points to the card's chipped corner without waiting to be told. 'That edge is
chipped. I saw it myself.'
(You could ask Nia what she noticed.)
```

Screenshot `-03-nia-recovery.png`. The recovery is set.

In the second pass I asked Nia before examining the card. The same long recovery
narrative printed, including `The AI writes on the clipboard` and the word `chip`
being written, and the flag was set. The sentence `because you have already
examined the card` was false at that point. See finding 3.

### C2.3 and C2.3a Demonstration Ward

```
> east
Demonstration Ward
... A practice cabinet sits at the end of the bench, bolted down, with a chalk
outline on the inside of its door and a practice key hanging from the handle on a
red thread ...
The AI does not offer to read anything. 'I used to hold the key for pupils. That
is why this ward has chairs.' It taps the key. 'take practice key from its
thread, then unlock practice key with practice cabinet, then open practice
cabinet. The lock and the door are two jobs, and you found this room without help,
so I will assume both are within reach.'
```

In the rendered page the three commands are code spans, so the exact command is
`take practice key`, with `from its thread` as prose around it. A player who
types the whole sentence gets the result in finding 1.

```
> take practice key
Taken.
> unlock practice key with practice cabinet
You unlock it.
> open practice cabinet
You open it. Inside: CLIVE.
> take CLIVE
You take CLIVE from the practice cabinet.
```

Sidebar after the duck: `Ducks collected: 1 / 1`. Screenshot `-05-clive-duck.png`.

Reversibility checks:

```
> close practice cabinet
You close it.
> open practice cabinet
You open it.
> take practice block
Taken.
> put practice block in practice cabinet
You put the practice block in the practice cabinet.
> take practice block
You take the practice block from the practice cabinet.
```

The unlock did not consume the key (`inventory` still listed `practice key` after
the unlock). OPEN, CLOSE, PUT and TAKE all reversed cleanly.

Gate checks in the second pass, with no key in hand:

```
> unlock practice key with practice cabinet
You need the practice key in hand before it will turn in the practice cabinet.
> open practice cabinet
It is locked.
```

The key must be taken before the unlock, and the refusal is readable.

AI topics in the demonstration room:

```
> ask ai about practice cabinet
The AI checks its clipboard, then lets its pointer sink. 'You have reached the
Assistance Ward. The ward will now demonstrate the controls, because apparently
the route signage was insufficient.' When you speak to someone here, showing or
giving an item hands it over, even if the answer is a general reply. The record
announces a handover the moment it happens.
(You could ask the AI about the ward tour.)
```

```
> ask ai about the ward tour
A stamped form slides under the pointer. 'Questions are accepted. Corrections are
also accepted, provided they arrive in the approved order.' Fixed ward fixtures
stay put. The practice block is the item to hand over. Any carried item, including
the key and the tally token, leaves your hand if you offer it, and nothing brings
it back. Keep the key until the cabinet is unlocked.
(You could ask the AI about the ward tour.)
```

```
> ask ai about the practice key
The AI points at the practice cabinet. 'use <thing> applies an action that the
thing supports... Take the practice key from its thread first, because unlock
reads the key from your hand. unlock practice key with practice cabinet turns the
lock and does not use the key up. The lock and the door are two jobs, so open
practice cabinet and close practice cabinet are separate. put practice block in
practice cabinet places the block inside, and take practice block lifts it out
again. The block is the item to practise the handover with: show Mateo practice
block or give Mateo practice block.'
(You could ask the AI about the practice cabinet, the key or the block.)
```

Only the key topic produced the command family. The cabinet and the tour topics
did not. See finding 5 and finding 6.

### C2.3a optional CLIVE, second pass

Before opening the cabinet, with a fresh game:

```
> examine clive
I don't understand that.
> take clive
I don't understand that.
> inventory
You are carrying nothing.
```

The duck is not visible or nameable before the cabinet opens. Claim confirmed.
Screenshot `-05-clive-duck.png` covers the collected state.

### C2.4 Mateo and Kofi

```
> ask Mateo about the instruction card
Mateo holds the instruction card at arm's length and turns to the AI. 'Read the
four commands. You do the last two.' The AI stays where it is. 'No. I am not the
source.' The AI turns to you, because you have already examined the card. Mateo
lowers the card, moves his thumb off the last two words and reads at his own pace.
'UNLOCK. OPEN. PUT. CLOSE.' The AI writes without looking up. 'Recorded. Four
commands, read aloud.' Mateo keeps his thumb off the page. 'I asked it for the
answer. The card was already in my hand.'
```

```
> ask Kofi about the practice crank
Kofi's hand opens above the handle and he turns to the AI. 'Turn it for me. One
full turn and I will watch where it stops.' The AI does not reach for it. 'No. The
marks are on the housing, where you can see them.' The AI turns to you, because
you have already examined the crank. Kofi sets his palm on the handle, finds the
start mark and turns one cycle until the two chalk marks meet. The AI writes
without looking up. 'Recorded. One complete cycle.' Kofi wipes his palm on his
trousers. 'I let it turn things for me. The handle was right there.'
```

Both recoveries fired and the order did not matter. In the second pass I asked
Kofi first, with nothing examined in the room at all, and the same narrated
success appeared. See findings 3 and 4.

The optional handover:

```
> show Mateo practice block
He taps each printed command once. 'The instruction didn't need finishing. It
needed space.'
(You could ask Mateo what he read.)
You hand the practice block to Mateo.
> inventory
You are carrying practice key, CLIVE.
```

The block left my hand, as the AI warned, and no later step needed it. Losing it
stranded nothing. The promised record announcement did not appear. See finding 7.

### C2.5 Records Office

```
> north
Records Office
... The recovery board hangs beside the door with five record slots, four names
inked in and a gap marked ORIENTATION PASS ...
The pointer settles on the audit card. 'talk-to Priya, then ask Priya about the
audit card. You have a good ear for a reason. I shall note it in the margin, where
the inspectors rarely look. The card has two columns, and it will want both.'
```

```
> examine audit card
RECORDS AUDIT
Claim: the observation card has been damaged.
Evidence: one corner is chipped.
CHECKED means you saw the evidence yourself.
ASSUMED means it was only reported to you.
Mark the claim CHECKED or ASSUMED, then give the reason.
```

```
> examine recovery board
You find five record slots on the recovery board. Four carry names inked in.
OBSERVE is Nia, READ is Mateo, REASON is Priya, OPERATE is Kofi. The fifth slot
waits as a gap marked ORIENTATION PASS. All five records are required.
```

```
> examine calibration dial
You find the calibration dial set into the records console, ringed by five
sockets. Its labels read OBSERVE, READ, REASON, OPERATE, ORIENTATION PASS. One
small red light means the console has power, and the sockets stay dark until
records are entered.
```

Screenshot `-08-records.png`.

### C2.6 Priya

```
> talk-to Priya
Priya taps the audit card, then glances at the AI. 'It would choose in a second.
It always chooses faster than I do.' She looks back at you. 'Ask me about the
audit card. You mark the column first, then give me the reason.'
(Ask Priya about the audit card to enter or resume. If no choice exists, ask her
CHECKED or ASSUMED. Once you have chosen, tell her in your own words what you
checked and what it showed.)
```

```
> ask Priya about the audit card
... 'You mark CHECKED or ASSUMED. Then you tell me what you checked and what it
showed. I write it down, and the reason stays yours.'
```

```
> ask Priya about CHECKED
Priya writes the word you chose beside the card. 'Done. No, done is not a reason.'
She looks up. 'Tell me what you checked and what it showed, in your own words.'
(Tell Priya in your own words what you checked and what it showed.)
```

```
> tell Priya about the chipped corner
Priya listens, then writes your reason beside your choice. 'Yes. That is what you
checked and what it showed, in my own words.' She points at the printed evidence,
then underlines her sentence. The AI writes in the margin. 'Recorded. A choice,
and a reason for it.' Priya looks up. 'I read it all. I still wanted it to tell me
I was right.'
(Tell Priya in your own words what you checked and what it showed.)
```

The recovery is set, and asking again gave `The column is marked, and I can say
the reason back without guessing.` Screenshot `-09-priya-recovery.png`.

### C2.7 AI topics, hints and strikes

```
> ask ai about records
The AI gestures towards the shelves without lifting its pointer. 'Records Office.
The recovery board lists the five entries and the audit card is on the desk under
the glass. Ask about the conversation controls, the answer forms, hints, failure
or saving and each will be explained in its own turn.'
(You could ask the AI about records, a record or the paperwork.)
```

```
> ask ai about the paperwork
'One subject at a time,' it adds. 'The board and the card are not a single
question. Ask about records, a record or the paperwork, and I shall deal with it.'
(You could ask the AI about records, a record or the paperwork.)
```

`a record` reached the topic. `the paperwork` and `paperwork` did not. See
finding 12.

Conversation, answers, hints, failure, save:

```
> ask ai about conversation
'talk-to opens a conversation. ask and tell address a subject. bye ends it,' the
AI says without looking up. 'A simple arrangement, and it needs no further
commentary from me. For practice, talk-to Priya, then ask Priya about the audit
card.'
(You could ask the AI how to talk, ask, tell or say bye.)

> ask ai how to talk
[same topic text]

> ask ai about the answer forms
The AI does not look up from the form. 'Each option in the audit is numbered from
1. Type answer 2 for the second option. A bare 2 does the same job. The whole
option text works too, typed as printed. An option letter is not accepted. choose
is not a word this ward knows. Use whichever form is least effort.'

> ask ai about hints
'Use the hint command for help from the ward's hint system. It is separate from
asking or telling the AI,' the AI says. 'It nudges without naming the answer,
costs no score and has a short cooldown between prompts.'

> ask ai about failure
'A failed ward attempt costs no life and does not move you. Retries are unlimited,'
the AI says. 'Ward scores remain zero. The paperwork is remarkably forgiving.'

> ask ai about retry
'Start again as often as needed,' it adds. 'The record notes another attempt.
Nothing is lost except time.'

> ask ai about save
'save and load use the browser's own storage. download creates a portable save
file. import restores one. restart replaces the current game,' the AI recites.
'There is one save, written after every turn. There is no undo, and there is no
second save to fall back on. No ward progress depends on using a destructive
control or opening a file picker.'
```

Hint ladder in the Records Office, after Priya's recovery:

```
> hint
The Records Office has three jobs in order: Priya's choice and reason, the four
question audit, then the calibration. Work out which one is open before you act.
Priya's job starts when you talk to her and ask about the audit card. It is
finished when you mark CHECKED or ASSUMED and tell her your reason in your own
words, and that card prints a claim and its evidence for the reason.

> hint
Think about it for a moment.

> look
> hint
The ORIENTATION PASS record is the four question audit, and each question comes
back to something the ward has already shown you. Match the question to its
source before you choose: the bench for locks and doors, and the Records Office
for answer forms, hints, failure and saving. Look at the options one at a time and
pick the one you can explain.
```

Level 1 described the step I had just finished. Level 2 named the open step and
left the answer to me. I used both levels.

### C2.8 Orientation audit

```
> ask ai about the orientation
The AI draws a form with four boxes and underlines three of them. 'Four recovery
records are complete. The ward has not seen a full set in some time. That says
more about the ward than about you. The audit holds four questions. Three correct
answers pass it. Answer with answer N, a bare N, or the exact option text. N is
the number beside the option, counting from 1. A failed attempt costs no life and
leaves you where you stand. Attempts are unlimited. The audit adds no score. The
first question follows.'
(You could ask the AI for the orientation, the audit or a practice test.)

Which set contains all three accepted ways to answer a quiz question?
1. answer N, choose N, the exact option text
2. answer N, a bare N, the exact option text
3. answer N, a bare N, an option letter
4. choose N, an option letter, the exact option text
```

Attempt one, deliberately short of the pass mark, to test the failure model:

```
> answer 4
Incorrect. A quiz accepts answer N, a bare N, or the exact option text. ...

> 1
Incorrect. unlock <item> <target> turns the key without opening the cabinet. ...

You finish an orientation attempt below the pass mark. Which statement correctly
describes the failure and the help available?
1. One life is lost, you return to Intake, and hints give the correct option.
2. No life is lost, you are not moved, and hints nudge without giving the answer.
3. No life is lost, you return to Intake, and hints cost one life.
4. One life is lost, you stay in Records, and further attempts are blocked.

> No life is lost, you are not moved, and hints nudge without giving the answer.
Correct. A failed orientation attempt costs no life and does not move you. ...

You want a portable save file and a control that restores it later. Which pair
matches those jobs?
1. save, then restart
2. load, then download
3. restart, then save
4. download, then import

> answer 4
Correct. download writes a portable save file. import restores a game from that
file later. ...

Lives: 3.

The audit stays open. Nothing moves. No life is spent. There is no limit on
attempts, and the explanations stay under every answer. hint will point at the
next step without giving you the option. Read the answer you missed, then begin
again.
```

All three answer forms were accepted on correct and incorrect options (`answer 4`,
bare `1`, bare `2`, bare `3`, and one full option sentence with its full stop).
The sidebar still showed `Lives: 3` and I stayed in the Records Office. Screenshot
`-11-audit-fail.png`.

The fail message does not say how to begin again:

```
> answer 2
Nobody asked you anything.

> ask ai about the orientation
'Another audit form,' the AI says, with elaborate reluctance. 'Three of four
passes. A failed attempt costs no life and does not move you. Retry as often as
the paperwork requires.'
(You could ask the AI for the orientation, the audit or a practice test.)

You finish an orientation attempt below the pass mark. Which statement correctly
describes the failure and the help available?
[question order changed]
```

Attempt two passed 4 of 4. Each question was answered on the printed option text,
a bare number, or `answer N`:

```
Topic completed: Game orientation.

Congratulations! You have successfully completed all the tasks, demonstrating
that you can still function as a human being. The mark column stays empty,
because the ward awards no score for orientation. Final calibration is the last
step before the teaching ports open, and the dial in the Records Office is
waiting for it.
```

Screenshot `-12-audit-pass.png`.

### C2.9 and C2.10 Calibration and completion

```
> use calibration dial
The dial gives a small, reluctant click. All five sockets are lit. The teaching
ports have stopped pretending to be decoration.

The teaching-zone ports brighten. Your mandatory Assistance Ward orientation
checkpoint is complete.

Topic completed: Game orientation.
```

Screenshot `-13-calibration-puzzle-solve.png`. A second use gave only the click
sentence, so the action is idempotent.

The room and item text did not change with completion:

```
> examine calibration dial
You find the calibration dial set into the records console, ringed by five
sockets. Its labels read OBSERVE, READ, REASON, OPERATE, ORIENTATION PASS. One
small red light means the console has power, and the sockets stay dark until
records are entered.

> examine recovery board
The fifth slot waits as a gap marked ORIENTATION PASS. All five records are
required.
```

See finding 16.

Early calibration, second pass, with no recoveries:

```
> use calibration dial
The dial does not move. Lit sockets show records already entered. Dark ones still
need attention. OBSERVE needs Nia's observation card, READ needs Mateo's
instruction card, REASON needs Priya's reason, OPERATE needs Kofi's practice
cycle, and ORIENTATION PASS needs the practice quiz. Fill any remaining sockets,
then try again.
```

Screenshot `-24-dial-early.png`. Lives stayed at 3 and I did not move. Claim
confirmed.

Asking about the finished ward, using the wording the game prints:

```
> ask ai whether the ward is finished
The AI stamps the ward record with a sigh that lasts slightly too long.
'Calibration recorded. The teaching ports are open.'
(You could ask the AI whether the ward is finished.)
```

After a save and load the same question gave the other variant:

```
The pointer circles the completed form. 'The ward is complete. The east and north
teaching routes are live. You may leave by the usual exits.'
```

The prompt and the answer agree for this topic.

### C2.11 Gates

Before completion, in the second pass:

```
> north
The north socket gives no signal. It carries traffic once the ward's calibration
mark is on record.
```

```
> east
The east socket gives no signal. Its label names the ward mark that must be
recorded before this route carries traffic.
```

```
> in
The Interface
... The east arrow is dark until the Assistance Ward's calibration mark is on
record and live once it is; the opening behind you still returns to the hub.

> east
The east arrow stays dark. The plaque beneath it names the calibration mark it
waits for.
```

Screenshots `-21`, `-22`, `-23`. All three blocked messages are in world, distinct
and readable.

After completion: `east` from the hub entered the Switch Floor, and `north`
reached `The Rule Machine Concourse`. `in` reached the interface and `out`
returned to the hub. Screenshots `-15`, `-16`, `-17`, `-18`. The older interface's
east exit was not crossed again because it leads to the same Switch Floor. Its
plaque and description name the same condition, and the gate itself is confirmed
by the blocked text in the second pass.

### C2.12 Saves in the ward

```
> save
Game saved.

> download
Save downloaded.

> load
Intake Bay
[room text]
Game loaded.
```

Screenshot `-19-save-download.png`. The load restored the ward with the cabinet
open, the duck held and three rooms visited. Screenshot `-20-after-load.png`.

## 4. Findings

### 1. A near miss of the printed command gets a bare parser refusal

- Scope: in focus
- Command or click: `take practice key from its thread`
- Observed: `I don't understand that.`
- Why it is a problem: the Demonstration Ward's first move is printed inside one sentence with three commands. The code spans correctly mark `take practice key`, but a first time player who types the sentence, as I did, gets a flat refusal with no in world voice, no hint about the code span and no suggestion of the working form. The same bare refusal appeared for `examine clive` and `take clive` before the cabinet opened. The difficulty document asks for friendly in voice feedback on unknown input, never a bare parser error.
- Evidence: step C2.3, and the second pass CLIVE check. Screenshot `-04-demonstration.png`.

### 2. Nia's recovery narrates an examination the player did not make

- Scope: in focus
- Command or click: `ask Nia about the observation card` (fresh game, nothing examined)
- Observed: `The AI turns to you, because you have already examined the card.` followed by the full recovery narrative and `I have written it in the space provided`.
- Why it is a problem: the second person narration asserts a specific action the player did not take. The recovery is set anyway, so the false sentence is the only account the player has of why the step worked. A player who follows only the AI's spoken line and asks Nia without examining is told they examined. This weakens the ward's core lesson that looking is the player's job.
- Evidence: second pass, after `hint` had already said `Nia is waiting for you to look at it before you ask her to write`. Screenshot `-03-nia-recovery.png` shows the same paragraph from the main pass.

### 3. Mateo's recovery asserts an examination of a different card, or of no card at all

- Scope: in focus
- Command or click: `ask Mateo about the instruction card`
- Observed: `The AI turns to you, because you have already examined the card.`
- Why it is a problem: at that point in the main pass I had examined the observation card in the Intake Bay and had not examined the instruction card. The sentence is either a copy of Nia's beat with the wrong object or an invented action. Either way the player is told they did something they did not do.
- Evidence: step C2.4. Screenshot `-06-mateo-recovery.png`.

### 4. Kofi's recovery asserts an examination of the crank when nothing was examined

- Scope: in focus
- Command or click: `ask Kofi about the practice crank` (fresh game, nothing examined in the room)
- Observed: `The AI turns to you, because you have already examined the crank.` and `Recorded. One complete cycle.`
- Why it is a problem: the crank had not been examined, and nothing else had been examined in that room. The narrated success names a step the player skipped. When I then examined the crank and asked again, a different, shorter recovery line appeared (`Kofi checks the two chalk marks, then follows one full turn.`), so the two states read differently while the first one still claims the examination happened.
- Evidence: second pass. Screenshot `-25-kofi-first-no-examine.png`, and `-07-kofi-recovery.png` for the main pass.

### 5. The Demonstration Ward's own topic does not give the command family

- Scope: in focus
- Command or click: `ask ai about practice cabinet`, then `ask ai about the demonstration`
- Observed: both returned the default ward text or the handover text, not the take, unlock and open family. Only `ask ai about the practice key` produced the family with exact syntax and a worked example.
- Why it is a problem: the brief claims the AI's room topic gives the command family for the cabinet, the key or the block. The room topic is the obvious thing to ask about in the Demonstration Ward, and it does not teach the commands. A player who asks about the cabinet, the block or the room gets handover rules instead, and the printed prompt then points only at `the ward tour`.
- Evidence: steps C2.3 and C2.7. Screenshot `-04-demonstration.png`.

### 6. The ward tour prompt is a closed loop

- Scope: in focus
- Command or click: `ask ai about the ward tour` (twice, and again in the second pass)
- Observed: identical text on every ask, ending with the identical prompt `(You could ask the AI about the ward tour.)`
- Why it is a problem: the only prompt the demonstration and default topics print sends the player back to the topic they just used. There is no route from that prompt to the next topic, so a player who follows prompts as instructed repeats an action that produces no new information. That is the repeated action without new information pattern the difficulty guidance asks testers to record.
- Evidence: step C2.3, second pass.

### 7. The AI promises a handover announcement that never appears

- Scope: in focus
- Command or click: `show Mateo practice block`
- Observed: `He taps each printed command once. ...` then `You hand the practice block to Mateo.` No record line from the AI.
- Why it is a problem: the AI states `The record announces a handover the moment it happens.` The player watches for that announcement and never sees it, so the ward's own explanation of the handover is contradicted by the handover. The item does leave the hand, so the mechanic works and only the promised feedback is missing.
- Evidence: step C2.4. Verbatim output recorded above.

### 8. The first Records Office hint describes a finished step

- Scope: in focus
- Command or click: `hint` (after Priya's recovery)
- Observed: `The Records Office has three jobs in order: Priya's choice and reason, the four question audit, then the calibration ... Priya's job starts when you talk to her and ask about the audit card. It is finished when you mark CHECKED or ASSUMED and tell her your reason in your own words ...`
- Why it is a problem: the hint spends its whole explanation on the one step already complete. The open step, the audit, is only named in the first sentence. A player using the hint after Priya recovers learns nothing new about what to do next. The level 2 hint, reached after one intervening turn, did name the audit and left the answers to me, so the ladder recovers at level 2.
- Evidence: step C2.7.

### 9. The stale prompt after Priya's reason

- Scope: in focus
- Command or click: `tell Priya about the chipped corner`
- Observed: the recovery completed, then `(Tell Priya in your own words what you checked and what it showed.)` printed again under the completed step.
- Why it is a problem: the prompt tells the player to repeat the action that just succeeded. Asking Priya again then refreshes the prompt to `(You could ask Priya about her reason.)`, so the right prompt exists one command later.
- Evidence: step C2.6. Screenshot `-09-priya-recovery.png`.

### 10. Priya's confirmation sentence is garbled

- Scope: in focus
- Command or click: `tell Priya about the chipped corner`
- Observed: `'Yes. That is what you checked and what it showed, in my own words.'`
- Why it is a problem: `in my own words` describes Priya's writing, but the sentence as printed attaches it to `what you checked`, so the confirmation reads as a contradiction of the task, which was to give the reason in the player's own words. A 14 to 16 learner reading for the first time can misread this as the game rejecting their wording.
- Evidence: step C2.6.

### 11. The hint cooldown gives a bare refusal

- Scope: in focus
- Command or click: `hint` twice in a row
- Observed: `Think about it for a moment.`
- Why it is a problem: nothing says how long the wait is, what counts as a turn, or that a single other command clears it. The AI had already mentioned a `short cooldown`, so the fact is taught, but the refusal itself does not remind the player.
- Evidence: step C2.7.

### 12. The printed prompt names a topic form that is refused

- Scope: in focus
- Command or click: `ask ai about the paperwork`, then `ask ai about paperwork`
- Observed: both returned `'One subject at a time,' it adds. ... Ask about records, a record or the paperwork, and I shall deal with it.` and the same prompt listing `the paperwork` again.
- Why it is a problem: the game itself prints `the paperwork` as an accepted form next to `records` and `a record`. It is not accepted, so the prompt promises a route the parser refuses and then repeats the promise. `a record` did reach the records topic.
- Evidence: step C2.7.

### 13. The quiz prompt names two forms that do not reach the quiz

- Scope: in focus
- Command or click: `ask ai about the audit` and `ask ai for a practice test`
- Observed: `the audit` returned the handover and tour text. `a practice test` returned the default ward text. Neither reached the audit topic with the gate closed.
- Why it is a problem: the prompt after the audit starts prints `(You could ask the AI for the orientation, the audit or a practice test.)`. Two of the three named forms lead somewhere else. With the gate open `the orientation` did start the audit, so only one of three works.
- Evidence: step C2.8 and the second pass gate check.

### 14. A gated quiz start falls back to the ward greeting with no explanation

- Scope: in focus
- Command or click: `ask ai about the orientation` with one recovery record
- Observed: `The AI checks its clipboard, then lets its pointer sink. 'You have reached the Assistance Ward. The ward will now demonstrate the controls, because apparently the route signage was insufficient.' ... (You could ask the AI about the ward tour.)`
- Why it is a problem: the audit needs all four recovery flags. A player who tries it early is told they have reached the ward and pointed at the tour loop. Nothing says that records are missing or which ones. The calibration dial, by contrast, lists every missing record in plain words, so the quiz gate is the one gate in the ward whose refusal is not readable.
- Evidence: second pass, after Kofi's recovery only. Screenshot `-26-quiz-gate-blocked.png`.

### 15. Answering after a failure gets `Nobody asked you anything.`

- Scope: in focus
- Command or click: `answer 2` after the fail summary
- Observed: `Nobody asked you anything.`
- Why it is a problem: the fail summary says `The audit stays open ... begin again` but does not say how. The obvious next command, answering again, produces a bare refusal in no voice and with no signpost. I only found the retry route by re asking the AI about the orientation, which the fail summary does not name. This is the one place in the ward where the retry loop is not readable.
- Evidence: step C2.8. Screenshot `-11-audit-fail.png`.

### 16. Progress surfaces do not change when the ward completes

- Scope: in focus
- Command or click: `examine recovery board`, `examine calibration dial`, `look` (after completion)
- Observed: the board still says `The fifth slot waits as a gap marked ORIENTATION PASS. All five records are required.` The dial still says `the sockets stay dark until records are entered` after `All five sockets are lit`. The Records Office entry text still instructs `talk-to Priya, then ask Priya about the audit card` and still says `all dark except a small red one`.
- Why it is a problem: the ward's stated goal is to build five records, and its only tracker still reports the fifth record missing after the completion message. A player checking progress is told the opposite of what just happened. The completion message and the surfaces that measure it disagree.
- Evidence: steps C2.9 and C2.10. Screenshots `-13` and `-14-records-complete.png`.

### 17. The sidebar reports the orientation as in progress after it is complete

- Scope: in focus
- Command or click: any command after `Topic completed: Game orientation.` and after `load`
- Observed: sidebar line `Game orientation — in progress` beside `Rooms visited: 3 / 3` and `Ducks collected: 1 / 1`, while the log says `Topic completed: Game orientation` and the AI says `The ward is complete.`
- Why it is a problem: the side panel is the persistent summary of progress. It contradicts both the completion message and the AI's own answer, and it persists across a save and load, so a returning player is told they have not finished a ward they have finished.
- Evidence: screenshot `-13-calibration-puzzle-solve.png` shows the contradiction at the moment of completion, and `-20-after-load.png` after the load.

### 18. The intake topic cannot be reached by name

- Scope: in focus
- Command or click: `ask ai about the intake`, then `ask ai about the intake bay`
- Observed: both returned the default ward text. `ask ai about look` returned the intake command family.
- Why it is a problem: the ward's reachability claim lists an intake AI topic. The room's own subject does not open it, so a player who asks about the room they are standing in gets the ward greeting instead. The topic is reachable only through the verb names it teaches.
- Evidence: step C2.1 and the second pass.

### 19. The save topic's wording leaves the fiction

- Scope: in focus
- Command or click: `ask ai about save`
- Observed: `save and load use the browser's own storage. download creates a portable save file. import restores one. restart replaces the current game ... No ward progress depends on using a destructive control or opening a file picker.`
- Why it is a problem: the brief claims the ward teaches save, load and download without breaking the fiction. The instructions are accurate and reassuring about risk, but the wording is a plain technical manual, including `browser storage` and `file picker`, in a ward whose voice is otherwise in character. Content judgement for the owner.
- Evidence: step C2.7.

### 20. The completion topic is announced twice

- Scope: in focus
- Command or click: `use calibration dial` after passing the audit
- Observed: `Topic completed: Game orientation.` printed after the audit pass, then again after the dial.
- Why it is a problem: a completion notice repeated for a second, different milestone reads as a duplicate and blurs which step completed.
- Evidence: screenshot `-13-calibration-puzzle-solve.png`.

## 5. Claim checks

### Revision claims

| Claim | Result |
| --- | --- |
| Each room prints its first action and exact command in the AI's own speech | Confirmed. Intake prints `look`, `examine` and `ask Nia about the observation card`. Demonstration prints the three commands as code spans with narrative around them. Records prints `talk-to Priya` and `ask Priya about the audit card`. |
| The AI's room topic gives the command family with exact syntax and a worked example | Partly. The key topic gives the full family with worked examples. The cabinet, block and demonstration topics do not (finding 5). |
| It never makes the player guess a verb, a syntax or a noun | Mostly. The room text and key topic teach the forms, and the audit teaches all three answer forms. The ward tour loop and the refused `paperwork` prompt still send the player to a dead end (findings 6, 12). |
| Four pupils are classmates who ask the AI and then act | Confirmed. Nia, Mateo, Priya and Kofi each refuse on the AI's behalf and then act themselves. No line calls them patients. |
| The AI keeps the arrival voice, one cause explanation on entry | Confirmed. `Every pupil here asked me to do the work for them, and I did ... Now they cannot do any of it without me.` Second person throughout. |
| Faint praise is one warm line plus one plain sting, never a cold clerk | Mixed. Records gives `You have a good ear for a reason. I shall note it in the margin, where the inspectors rarely look.` and the audit pass gives `demonstrating that you can still function as a human being`. The default topic gives `You have reached the Assistance Ward. The ward will now demonstrate the controls, because apparently the route signage was insufficient.` That is a sting with no warm line and reads as a cold clerk (finding 14 context). |
| Audit is four questions, three to pass, no life cost, no movement, unlimited retries | Confirmed. Two wrong answers ended the attempt below the pass mark, `Lives: 3`, I stayed in Records, and the retry ran with a fresh question order. |
| Calibration is a checklist and ends with the dial | Confirmed. The dial names all five records when blocked and completes when they are present. |
| The key must be taken before the unlock | Confirmed. Without the key: `You need the practice key in hand before it will turn in the practice cabinet.` |
| The block is the handover prop, losing it strands nothing | Confirmed. The block left my hand on `show` and no later step needed it. |
| No required step depends on a handover | Confirmed. The ward completed after the block was given away. |
| The ward teaches save, load and download without breaking the fiction | Save, load and download all worked and the guidance is safe. The wording is technical rather than in world (finding 19). |

### Gates

| Gate | Observed |
| --- | --- |
| Hub south to Intake | Passed on the first move, no condition |
| Hub east to Switch Floor | Blocked before completion with the east socket message, open after completion |
| Hub north to Concourse | Blocked before completion with the north socket message, open after completion |
| Older interface east to Switch Floor | Blocked before completion with the arrow message. Open state confirmed only by the interface description, since crossing leads to the same Switch Floor |
| Orientation quiz start needs all four recoveries | Not readable when one recovery is present. The topic falls back to the ward greeting (finding 14) |
| Calibration dial success needs four recoveries and quiz pass | Confirmed. Blocked feedback listed every missing record and changed nothing. Succeeded after the audit |
| Final ward puzzle needs all six flags including calibration | Reached by `use calibration dial`, which reported the ports brighten and the checkpoint complete |

### Reachability

All three rooms, all listed exits in the ward, all listed items, the duck, the
quiz, the puzzle and the three hint ladders were reached. The AI topics are
reachable as follows: `look` (intake family), `the practice key` (demonstration
family), `records` and `a record`, `conversation`, `how to talk`, `the answer
forms`, `hints`, `failure`, `retry`, `save`, `load`, `the orientation` (with the
gate open), and `whether the ward is finished`. Not reachable by their obvious
names: `the intake`, `the intake bay`, `the paperwork`, `a practice test`. `the
audit` lands on the handover topic. `the ward tour` lands
on the handover topic and loops.

Pupil topics all worked: Nia observation, Mateo instruction, Kofi practice cycle,
Priya choice start, Priya choice made, Priya choice reason.

## 6. Difficulty, fairness and challenge

- Time to first meaningful insight: immediate. The intake prints the first three
  commands in the room text and the AI repeats them. No exploration was needed to
  learn how to look, examine, take or move.
- Clue discoverability: strong for the mechanical steps. Goal, obstacle and tools
  are on screen in every room, and the audit card prints its claim and evidence.
  Weak for the gated quiz start, which gives no reason when it refuses, and for
  the handover announcement that never arrives.
- Puzzle fairness: every required action had a working natural command. The
  printed `unlock practice key with practice cabinet` follows the documented
  `unlock <item> <target>` order, and the audit explanation confirms that the
  preposition form and the bare form both turn the lock. PUT accepted `put
  practice block in practice cabinet` while `put practice block on the bench` was
  refused with the bare parser message. No required step depended on one exact
  phrase.
- Hint usefulness: level 1 in the Records Office pointed at a finished step. Level
  2 named the open step and left the answer to me, and I could act on it. The
  intake hint named the OBSERVE step but said `Nia is waiting for you to look at
  it before you ask her to write`, which the runtime contradicts, since the
  recovery sets without the examination. The demonstration hint named both the
  reading and the turning step on every ask, including after each recovery, so
  its ladder does not track recovery state.
- Consequence readability: the quiz is the strongest part of the ward. Pass mark,
  answer forms, fail cost, retry count and expected consequences are all stated
  before the first question, every answer is explained, and the failure summary
  repeated the cost. The gap is the retry command, which the summary does not
  name.
- Failure and retry friction: no life was lost and no movement occurred in the
  ward at any point. The audit failure left `Lives: 3` and the room unchanged, and
  the retry reran the questions in a new order.
- Age appropriate challenge: yes. The reasoning demand comes from matching each
  audit question to the ward step that taught it, and the explanations support a
  better second attempt. The only avoidable difficulty is the topic routing and
  the stale progress text, which are interface problems rather than reasoning
  problems.
- Could I explain why each attempt succeeded or failed: yes for the audit, the
  unlock, the key gate, the block handover and the dial gate. Not from the game
  alone for the quiz gate refusal or the missing handover announcement.
- Abandonment point: none. I did not get stuck in the ward.

## 7. Incidental findings (out of scope)

### A. The Switch Floor hazard fires on the entry turn

- Scope: incidental, out of scope
- Command or click: `east` from the Network Hub after completion (a single crossing made only to confirm the gate opens)
- Observed: the room described itself, then in the same turn: `Heat haze curls off the belt and the clicks run together into one shrill whine ... you are back in the hall, one life lighter. Lives: 2.` and I was moved to `The Binary Hall`.
- Why it is a problem: if confirmed elsewhere, the player has no turn in which to read the room before the harm lands. I did not investigate further and did not re-enter to retest.
- Evidence: step C2.11.

### B. Entering a new area resets lives

- Scope: incidental, out of scope
- Command or click: `north` from the hub to the Concourse
- Observed: `Lives: 3.` after entering, where the sidebar had shown `Lives: 2` on the Switch Floor.
- Why it is a problem: possibly intended area start behaviour. Recorded once and not investigated.
- Evidence: step C2.11.

### C. Taking an item already carried prints a success message

- Scope: incidental, out of scope
- Command or click: `take practice block` twice, with a failed `put` in between
- Observed: `Taken.` both times, while `inventory` listed one block.
- Why it is a problem: a duplicate success message can hide a failed drop. Confirmed once, not investigated.
- Evidence: step C2.3.

### D. Repeated room rendering appends the exit line to the prose paragraph

- Scope: incidental, out of scope
- Command or click: `look` in the Intake Bay
- Observed: the second rendering ends `... leads to the Demonstration Ward. Exits: north, east` in the same paragraph.
- Why it is a problem: cosmetic difference between the first entry and later looks.
- Evidence: snapshot of the Intake Bay after `look`.

## 8. Priority list, from the player's point of view

1. Fix the false `because you have already examined ...` narration in all four recoveries, and decide whether the examination is required at all. When it is required, the game must not narrate success before it happens (findings 2, 3, 4).
2. Make the progress surfaces tell the truth after completion: the recovery board, the dial description, the room entry prose and the sidebar line (findings 16, 17).
3. Make the printed prompts reach the topics they name, and break the `ward tour` loop (findings 6, 12, 13).
4. Give the quiz gate an in world refusal that names the missing records (finding 14).
5. Say how to begin the audit again after a fail, and replace `Nobody asked you anything.` with an in world line (finding 15).
6. Make the hint ladders track completed recoveries (finding 8) and explain the cooldown in the refusal (finding 11).
7. Add the promised handover announcement (finding 7).
8. Replace the bare `I don't understand that.` with an in voice near miss response (finding 1).
9. Fix the stale Priya prompt and the garbled confirmation sentence (findings 9, 10).
10. Review the save topic wording for fiction and the duplicate completion notice (findings 19, 20).
