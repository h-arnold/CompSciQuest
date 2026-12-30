# The Assistance Ward (quest-assistance-ward)

Premise: Four pupils let the AI do their work for them and now cannot do simple tasks without it.
Their independence records are blank and the ward cannot tell whether they can manage alone.
Goal: The DESCRIBE, READ, REASON and OPERATE records are signed, the orientation audit is passed and
the calibration dial is used.
Outline: Help four pupils do their own work, pass the audit and calibrate the dial.
Starting point: The player arrives at the Intake Bay unbriefed, with no ward record signed and no
score to earn. The ward is optional orientation and gates no teaching port.
Midpoint: Each pupil waits for the AI to act first, so the player must get each one to read, choose,
press or reason for themselves before any record can be signed.
Payoff: The dial calibrates, tutorial-complete is set, and the player leaves west to the Network Hub
with every teaching route still open. The optional bench and CLIVE chain is enrichment and is not
required for this payoff.
Room: Intake Bay (room-assistance-intake)
Spec topic: Game orientation (tutorial-mechanics)
Spec reference: Not a WJEC specification topic — non-assessed onboarding for The Assistance Ward. The AI hand-holding satire makes no course or medical claim and does not complete `ai-ethics-and-implications`.
Status: in progress
Teaching: tutorial-mechanics is non-assessed orientation with maxScore 0 and no assessment objective
claimed. Commands are taught in the Intake and Demonstration rooms and retrieved by
quiz-assistance-orientation.
Completes with: puzzle-calibrate-assistance

## Go south from Arrival Bay to Intake, then hear the AI explain the ward, its four pupil records, the audit and the dial. (step-ward-introduction)

Room: Intake Bay (room-assistance-intake) · Narrative point: startingPoint · Outline: Go south from Arrival Bay to Intake, then hear the AI explain the ward, its four pupil records, the audit and the dial.

**Entry state**

- in room Intake Bay (room-assistance-intake) (no effectively earlier producer)

**Rooms**

**Intake Bay (room-assistance-intake)**
the AI (npc-the-ai) holds a clipboard (scenery-intake-clipboard), an inked stamp. Nia (npc-nia)
stands by the counter, humming the chorus and mouthing the title, her pencil (scenery-intake-pencil)
above the counter, stopping to glance at the AI. The folded lyrics sheet
(item-assistance-lyrics-sheet) carries the song for Nia's DESCRIBE record. A brass tally token
(item-assistance-tally-token) fits in a pocket for carrying practice. Nine chairs
(scenery-intake-chairs) face the notice (scenery-intake-notice): INDEPENDENCE CLINIC. NO ASSISTANCE
BEYOND THIS POINT. The radiator (scenery-intake-radiator) ticks.

'There you are,' says the AI. 'Four pupils asked me to do their work, and now they cannot do it
without me. The ones I could not save went to `/dev/null`, the machine's bin. The ward exists to
find out whether that can be undone. You can leave this ward at any time, and every teaching route
stays open.'

Next step: type `talk-to ai`.

Exit north: The Network Hub (room-network-hub)
Exit east: Demonstration Ward (room-assistance-demonstration)

**Scenery**

**clipboard (scenery-intake-clipboard)**
Room: Intake Bay (room-assistance-intake)
Aliases: clipboard
The clipboard in the AI's hand holds a clean form under a stiff metal clip, its boxes empty and
ruled in faint blue lines. The paper smells faintly of new ink.
**notice (scenery-intake-notice)**
Room: Intake Bay (room-assistance-intake)
Aliases: notice
The laminated notice is fixed flat to the wall, its plastic skin cool and bubbled slightly at the
corners. Its bold letters read INDEPENDENCE CLINIC and warn you away from help beyond this point.
**chairs (scenery-intake-chairs)**
Room: Intake Bay (room-assistance-intake)
Aliases: chairs, nine chairs
Nine hard plastic chairs stand in a row on the cold lino, their metal legs scratched bright where
they scrape the floor. Each seat feels cold, and the whole row faces the wall.
**radiator (scenery-intake-radiator)**
Room: Intake Bay (room-assistance-intake)
Aliases: radiator
The radiator ticks and clicks as hot water moves through its painted fins. It feels warm and dusty,
and the air around it smells faintly of hot dust.
**pencil (scenery-intake-pencil)**
Room: Intake Bay (room-assistance-intake)
Aliases: pencil
The short yellow pencil is sharpened to a fine point, chewed flat at the other end and dark with
graphite. It smells faintly of fresh wood shavings.

**Actors**

**the AI (npc-the-ai)**
Aliases: ai, tutor
Initial state: actorstate-ai-cold

**ActorStates**

**The AI's indicator light burns a tired amber while its pointer rests on its paperwork. (actorstate-ai-reluctant-guide)**
The AI's indicator light burns a tired amber while its pointer rests on its paperwork.

**Topics**

**(What is this place and why am I here?) (topic-ai-ward-records)**

**Action** (What is this place and why am I here?)

Active when: in room Intake Bay (room-assistance-intake)

**Room description after this action: Intake Bay**

the AI (npc-the-ai) holds a clipboard (scenery-intake-clipboard), an inked stamp. Nia (npc-nia)
stands by the counter, humming the chorus and mouthing the title, her pencil (scenery-intake-pencil)
above the counter, stopping to glance at the AI. The folded lyrics sheet
(item-assistance-lyrics-sheet) carries the song for Nia's DESCRIBE record. A brass tally token
(item-assistance-tally-token) fits in a pocket for carrying practice. Nine chairs
(scenery-intake-chairs) face the notice (scenery-intake-notice): INDEPENDENCE CLINIC. NO ASSISTANCE
BEYOND THIS POINT. The radiator (scenery-intake-radiator) ticks.

'There you are,' says the AI. 'Four pupils asked me to do their work, and now they cannot do it
without me. The ones I could not save went to `/dev/null`, the machine's bin. The ward exists to
find out whether that can be undone. You can leave this ward at any time, and every teaching route
stays open.'

Next steps:

1. If you carry the sheet or it lies here, type `examine lyrics sheet`. Otherwise type `hint`.
2. Type `talk-to Nia` and choose "Did you find your song, Nia?"

**Reply variant 1 of 2 · rotating**

The AI sets its pointer on the clipboard. 'This ward helps pupils who let me do their work regain
one skill each. Four pupil records, one audit and one dial complete it. You can complete the pupil
records in any order. For a blank DESCRIBE record, type `look`. Recovered menus give the pupils' own
accounts.'

**Reply variant 2 of 2 · rotating**

The AI adds. 'This ward helps pupils who let me do their work. Four pupil records, one audit and one
dial complete it. You choose the pupil record order.'

Next steps:

1. For a blank DESCRIBE record, type `look`.
2. Recovered pupils answer from their own menus, and the room description names the current step.

**(Where do I start?) (topic-ai-ward-default)**

**Action** (Where do I start?)

Active when: in area world-wjec-gcse-computer-science-2025-spec/area-assistance-ward

**Reply variant 1 of 2 · rotating**

The pointer lifts from the clipboard. 'This ward helps pupils who let me do their work regain one
skill each. Four pupil records, one audit, one dial. A recovered pupil's menu gives their own
account. The room description gives the current step.'

**Reply variant 2 of 2 · rotating**

A stamped form slides under the pointer. 'Four pupils, four pupil records. Start with any pupil.'

**Hints**

**hint-assistance-intake**
Targets: Intake Bay (room-assistance-intake), Game orientation (tutorial-mechanics)
Level 1: If the ward is complete, you can stop reading. Otherwise, if the DESCRIBE record is still
blank, the next step is Nia by the counter in Intake and the folded lyrics sheet. While it is blank,
she has to name the song herself, so the record stays hers to write. If the DESCRIBE record is
signed, the east doorway from Intake leads to the Demonstration Ward.
Unlock: counter `hints-shown:hint-assistance-intake` at least 0
Level 2: If the ward is complete, you can stop reading. Otherwise, use these branches in Intake, or
type `look` elsewhere. While the DESCRIBE record is blank, use these reading branches: the lyrics
sheet carries the title and first two lines, and Nia is the one who names the song. If you carry the
sheet or can see it, read it yourself and find the song and singer before you speak to her.
Otherwise, `look` and retrace your route. The tally token is optional carrying practice, not part of
the record. If DESCRIBE is signed, `east` from Intake leads to the Demonstration Ward.
Unlock: counter `hints-shown:hint-assistance-intake` at least 1
Level 3: If the ward is complete, you can stop reading. Otherwise, use these branches in Intake, or
type `look` elsewhere. While the DESCRIBE record is blank, use these branches: `talk-to ai` if you
have not heard the ward map. `examine lyrics sheet` when you carry it or it lies here, or `look` and
retrace your route when it is elsewhere. `talk-to Nia` and pick "Did you find your song, Nia?" when
her menu shows it. If DESCRIBE is signed, `east` from Intake.
Unlock: counter `hints-shown:hint-assistance-intake` at least 2
Cooldown: 2 turns

## Learn looking, handling, movement, progress, conversation, answers, hints, failure and saves, then say bye. (step-interface-lessons)

Room: Intake Bay (room-assistance-intake) · Narrative point: startingPoint · Outline: Learn looking, handling, movement, progress, conversation, answers, hints, failure and saves, then say bye.

**Entry state**

- produced by step-ward-introduction (topic-ai-ward-records): the AI (npc-the-ai) in state actorstate-ai-reluctant-guide
- produced by step-ward-introduction (topic-ai-ward-records): flag `intake-ward-map-seen` set
- in room Intake Bay (room-assistance-intake) (no effectively earlier producer)

**Rooms**

**Intake Bay (room-assistance-intake)**
_Full text under [step-ward-introduction](#go-south-from-arrival-bay-to-intake-then-hear-the-ai-explain-the-ward-its-four-pupil-records-the-audit-and-the-dial-step-ward-introduction)._

the AI (npc-the-ai) holds a clipboard (scenery-intake-clipboard), an inked stamp. Nia (npc-nia)
stands by the counter, humming the chorus and mouthing the title, her pencil (scenery-intake-pencil)
above the counter, stopping to glance at the AI. The folded lyrics sheet
(item-assistance-lyrics-sheet) carries the song for Nia's DESCRIBE record. A brass tally token
(item-assistance-tally-token) fits in a pocket for carrying practice. Nine chairs
(scenery-intake-chairs) face the notice (scenery-intake-notice): INDEPENDENCE CLINIC. NO ASSISTANCE
BEYOND THIS POINT. The radiator (scenery-intake-radiator) ticks.

'There you are,' says the AI. 'Four pupils asked me to do their work, and now they cannot do it
without me. The ones I could not save went to `/dev/null`, the machine's bin. The ward exists to
find out whether that can be undone. You can leave this ward at any time, and every teaching route
stays open.'

Next steps:

1. If you carry the sheet or it lies here, type `examine lyrics sheet`. Otherwise type `hint`.
2. Type `talk-to Nia` and choose "Did you find your song, Nia?"

**Items**

**tally token (item-assistance-tally-token)**
Aliases: tally token, intake token
Item: portable

**Description**

You turn the tally token over. Its brass face carries three scratches, and a peeled label has left a
pale rectangle where a number once sat. It fits easily into a pocket.

**Actors**

**the AI (npc-the-ai)**
Aliases: ai, tutor
Initial state: actorstate-ai-cold

**ActorStates**

**The AI's indicator light burns a tired amber while its pointer rests on its paperwork. (actorstate-ai-reluctant-guide)**
_Full text under [step-ward-introduction](#go-south-from-arrival-bay-to-intake-then-hear-the-ai-explain-the-ward-its-four-pupil-records-the-audit-and-the-dial-step-ward-introduction)._

**Topics**

**(How do I look at things and pick them up?) (topic-ai-ward-intake)**

**Action** (How do I look at things and pick them up?)

Active when: in room Intake Bay (room-assistance-intake)

**Reply variant 1 of 2 · sequence**

The AI gestures at the room with a limp flourish. 'Type `look` to see the room. Type `examine
<target>` to inspect one thing, as in `examine lyrics sheet`. Type `take <item>` to lift it, as in
`take tally token`. Type `drop <item>` to set it down, as in `drop tally token`.'

**Reply variant 2 of 2 · sequence**

'The lyrics sheet carries the song for Nia's DESCRIBE record,' the AI adds. 'Nia waits by the
counter. If the record is blank, type `examine lyrics sheet` when you carry the sheet or it lies
here. Otherwise type `look`, or `hint` if you are stuck. The tally token is carrying practice only,
and nothing in the ward depends on keeping it.'

**(How do I move to another room?) (topic-ai-ward-movement)**

**Action** (How do I move to another room?)

Active when: in room Intake Bay (room-assistance-intake)

**Reply variant 1 of 2 · rotating**

The AI taps the east doorway. 'Type `east` on its own to move to the Demonstration Ward.'

**Reply variant 2 of 2 · rotating**

The AI checks the north exit. 'Type `go <direction>` for the full form. For example, type `go north`
to reach the Network Hub.'

**(How do I check my items and total?) (topic-ai-ward-score)**

**Action** (How do I check my items and total?)

Active when: in room Intake Bay (room-assistance-intake)

**Reply variant 1 of 2 · rotating**

The AI taps the clipboard. 'Type `inventory` to list what you carry. For example, type `inventory`
while you carry the tally token.'

**Reply variant 2 of 2 · rotating**

The AI checks the form. 'Type `score` to see your total. On a fresh run, type `score` and the reply
shows 0. This ward adds 0.'

**(How do I list the controls?) (topic-ai-ward-help)**

**Action** (How do I list the controls?)

Active when: in room Intake Bay (room-assistance-intake)

**Reply variant 1 of 2 · rotating**

The AI turns the clipboard towards you. 'Type `help` to list the controls. For example, type `help`
here to see the five command groups.'

**Reply variant 2 of 2 · rotating**

The AI taps the clipboard's metal clip. 'Type `help` whenever you forget a command. For example,
type `help` to read the guide before you continue.'

**(How do I talk to someone and pick a line from the menu?) (topic-ai-ward-conversation)**

**Action** (How do I talk to someone and pick a line from the menu?)

Active when: in room Intake Bay (room-assistance-intake)

**Reply**

'`talk-to` opens a conversation,' the AI says to the form. 'The numbered menu lists what you can
say. Type the number beside a line and I answer it. `bye` closes the conversation. A simple
arrangement, and I need not comment further. For practice, `talk-to Nia` and choose a line from her
menu.'

**(How do I answer a quiz question?) (topic-ai-ward-answers)**

**Action** (How do I answer a quiz question?)

Active when: in room Intake Bay (room-assistance-intake)

**Reply variant 1 of 2 · rotating**

The AI keeps its eyes on the form. 'Options are numbered from 1. `answer 2` picks the second. A bare
`2` does the same. The exact option text also works, typed as printed. An option letter does not.
`choose N` is not an accepted quiz answer form. Use whichever is least effort.'

**Reply variant 2 of 2 · rotating**

The pointer taps four boxes. 'Numbered from 1. Type the number or the option text exactly as
printed. I shall not be supplying the answer itself.'

**(What does the hint command do?) (topic-ai-ward-hints)**

**Action** (What does the hint command do?)

Active when: in room Intake Bay (room-assistance-intake)

**Reply variant 1 of 2 · rotating**

'`hint` is the ward's own help, separate from this menu,' the AI says. 'It nudges without naming the
answer, costs no score and waits a short cooldown between prompts.'

**Reply variant 2 of 2 · rotating**

'It will not think for you,' it adds. 'Use `hint` when you are stuck. It points at the evidence and
leaves the decision with you. If you want a subject talked through, pick a topic from the menu.'

**(What happens if I fail?) (topic-ai-ward-failure)**

**Action** (What happens if I fail?)

Active when: in room Intake Bay (room-assistance-intake)

**Reply variant 1 of 2 · rotating**

'A failed ward attempt costs no life and does not move you. Retries are unlimited,' the AI says.
'The paperwork is remarkably forgiving.'

**Reply variant 2 of 2 · rotating**

'Ward retries spend no lives,' it adds. 'The ward leaves you where you stand. `restart` is not a
retry. It begins a new game from the start and loses the progress you have made.'

**(How do I save and load my work?) (topic-ai-ward-save)**

**Action** (How do I save and load my work?)

Active when: in room Intake Bay (room-assistance-intake)

**Reply**

'Your work is kept,' the AI says, flattening a corner of the form. '`save` keeps it in the browser,
and `load` brings it back. `download` makes a portable file, and `import` restores one later.
`restart` begins again, which is no help to you here.'

## The pupil recoveries (group-pupil-records)

Narrative point: midpoint · Outline: Recover each pupil record in any order.
Chains may be completed in any order.

### Nia names her song and signs DESCRIBE. (chain-nia-observation)

Room: Intake Bay (room-assistance-intake) · Narrative point: midpoint · Outline: Nia names her song and signs DESCRIBE.

#### Examine the folded lyrics sheet on the counter. (step-nia-lyrics)

Room: Intake Bay (room-assistance-intake) · Narrative point: midpoint · Outline: Examine the folded lyrics sheet on the counter.

**Entry state**

- produced by step-ward-introduction (topic-ai-ward-records): flag `intake-ward-map-seen` set
- in room Intake Bay (room-assistance-intake) (no effectively earlier producer)
- Nia (npc-nia) in state actorstate-ready (no effectively earlier producer)

**Rooms**

**Intake Bay (room-assistance-intake)**
_Full text under [step-ward-introduction](#go-south-from-arrival-bay-to-intake-then-hear-the-ai-explain-the-ward-its-four-pupil-records-the-audit-and-the-dial-step-ward-introduction)._

the AI (npc-the-ai) holds a clipboard (scenery-intake-clipboard), an inked stamp. Nia (npc-nia)
stands by the counter, humming the chorus and mouthing the title, her pencil (scenery-intake-pencil)
above the counter, stopping to glance at the AI. The folded lyrics sheet
(item-assistance-lyrics-sheet) carries the song for Nia's DESCRIBE record. A brass tally token
(item-assistance-tally-token) fits in a pocket for carrying practice. Nine chairs
(scenery-intake-chairs) face the notice (scenery-intake-notice): INDEPENDENCE CLINIC. NO ASSISTANCE
BEYOND THIS POINT. The radiator (scenery-intake-radiator) ticks.

'There you are,' says the AI. 'Four pupils asked me to do their work, and now they cannot do it
without me. The ones I could not save went to `/dev/null`, the machine's bin. The ward exists to
find out whether that can be undone. You can leave this ward at any time, and every teaching route
stays open.'

Next steps:

1. If you carry the sheet or it lies here, type `examine lyrics sheet`. Otherwise type `hint`.
2. Type `talk-to Nia` and choose "Did you find your song, Nia?"

**Items**

**lyrics sheet (item-assistance-lyrics-sheet)**
Aliases: lyrics sheet, song sheet, folded lyrics
Item: portable

**Description**

A folded sheet of paper, soft at the creases. The title is printed at the top: Never Gonna Give You
Up, by Rick Astley.

Two lines of the chorus follow in a tidy hand, and the rest of the page is blank.

Never gonna give you up
Never gonna let you down

Nia's DESCRIBE record is for naming the song on this sheet herself.

**Actors**

**Nia (npc-nia)**
Aliases: nia
Initial state: actorstate-ready

**ActorStates**

**Hands idle, turning towards you. Ready to speak. (actorstate-ready)**
Hands idle, turning towards you. Ready to speak.

**Topics**

**(Can you name the song, Nia?) (topic-nia-song-stall)**

**Action** (Can you name the song, Nia?)

Active when: all(in room Intake Bay (room-assistance-intake), not(flag `nia-observation-recovered` set))

**Reply variant 1 of 2 · sequence**

Nia mouths the title while she hums the chorus. Her pencil stays above the counter, and she stops
before she says the title aloud. She glances at the AI to name the song for her.

**Reply variant 2 of 2 · sequence**

Nia hums the first line to herself. The AI will not check the title or name it for her. She still
does not trust her own words.

**(What would you like to ask me, Nia?) (topic-nia-default)**

**Action** (What would you like to ask me, Nia?)

Active when: all(in room Intake Bay (room-assistance-intake), not(flag `nia-observation-recovered` set))

**Reply variant 1 of 3 · rotating**

Nia keeps her pencil above the counter and hums the chorus. She mouths the title, then stops and
looks at the AI. 'Inspector, I am waiting for it to name the song before I say it myself.'

**Reply variant 2 of 3 · rotating**

Nia hums the first line to herself. She looks at the AI to confirm the title is right. 'I do not
want to write it until something checks it for me.'

**Reply variant 3 of 3 · rotating**

Nia stops with her pencil above the counter. She mouths the title without saying it aloud. 'It said
the song faster than I could last time, so I waited.'

#### Ask Nia about her song, sign DESCRIBE, then say bye. (step-nia-observation)

Room: Intake Bay (room-assistance-intake) · Narrative point: midpoint · Outline: Ask Nia about her song, sign DESCRIBE, then say bye.

**Entry state**

- produced by step-ward-introduction (topic-ai-ward-records): flag `intake-ward-map-seen` set
- in room Intake Bay (room-assistance-intake) (no effectively earlier producer)

**Rooms**

**Intake Bay (room-assistance-intake)**
_Full text under [step-ward-introduction](#go-south-from-arrival-bay-to-intake-then-hear-the-ai-explain-the-ward-its-four-pupil-records-the-audit-and-the-dial-step-ward-introduction)._

the AI (npc-the-ai) holds a clipboard (scenery-intake-clipboard), an inked stamp. Nia (npc-nia)
stands by the counter, humming the chorus and mouthing the title, her pencil (scenery-intake-pencil)
above the counter, stopping to glance at the AI. The folded lyrics sheet
(item-assistance-lyrics-sheet) carries the song for Nia's DESCRIBE record. A brass tally token
(item-assistance-tally-token) fits in a pocket for carrying practice. Nine chairs
(scenery-intake-chairs) face the notice (scenery-intake-notice): INDEPENDENCE CLINIC. NO ASSISTANCE
BEYOND THIS POINT. The radiator (scenery-intake-radiator) ticks.

'There you are,' says the AI. 'Four pupils asked me to do their work, and now they cannot do it
without me. The ones I could not save went to `/dev/null`, the machine's bin. The ward exists to
find out whether that can be undone. You can leave this ward at any time, and every teaching route
stays open.'

Next steps:

1. If you carry the sheet or it lies here, type `examine lyrics sheet`. Otherwise type `hint`.
2. Type `talk-to Nia` and choose "Did you find your song, Nia?"

**Items**

**lyrics sheet (item-assistance-lyrics-sheet)**
_Full text under [step-nia-lyrics](#examine-the-folded-lyrics-sheet-on-the-counter-step-nia-lyrics)._

**Actors**

**Nia (npc-nia)**
Aliases: nia
Initial state: actorstate-ready
**the AI (npc-the-ai)**
Aliases: ai, tutor
Initial state: actorstate-ai-cold

**ActorStates**

**Nia stands by the counter and hums the chorus without looking towards the AI. (actorstate-nia-observant)**
Nia stands by the counter and hums the chorus without looking towards the AI.

**Topics**

**(Did you find your song, Nia?) (topic-nia-observation)**

**Action** (Did you find your song, Nia?)

Active when: all(in room Intake Bay (room-assistance-intake), not(flag `nia-observation-recovered` set))

**Room description after this action: Intake Bay**

the AI (npc-the-ai) holds a clipboard (scenery-intake-clipboard), an inked stamp. Nia (npc-nia)
stands by the counter and looks up as you arrive. The folded lyrics sheet
(item-assistance-lyrics-sheet) carries the song for Nia's DESCRIBE record. A brass tally token
(item-assistance-tally-token) fits in a pocket for carrying practice. Nine chairs
(scenery-intake-chairs) face the notice (scenery-intake-notice): INDEPENDENCE CLINIC. NO ASSISTANCE
BEYOND THIS POINT. The radiator (scenery-intake-radiator) ticks.

The ward helps pupils who let the AI do their work regain one skill each. Nia has signed her
DESCRIBE record.

Next step: type `east` to Demonstration, then `north` for Records, with `look` at each destination.

**Reply**

Nia names the title and the singer herself. 'Never Gonna Give You Up, by Rick Astley.' She says it
with you beside her as the second person to hear it. 'I stopped saying what I saw. The AI said it
first, and it sounded better.' She writes her own account on the record, small and careful. The AI
allows itself one faint note. 'A 1987 pop single, identified unaided. I shall alert the press, and
the form.'

**(What did you find on the sheet, Nia?) (topic-nia-recovered-default)**

**Action** (What did you find on the sheet, Nia?)

Active when: all(in room Intake Bay (room-assistance-intake), flag `nia-observation-recovered` set)

**Reply variant 1 of 3 · rotating**

Nia names the title. 'Never Gonna Give You Up. I said it myself.'

**Reply variant 2 of 3 · rotating**

'No one had to name it for me. I said what it was.'

**Reply variant 3 of 3 · rotating**

She hums the first line, then stops. 'That is mine now.'

### Mateo reads the screen and signs READ. (chain-mateo-reading)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: midpoint · Outline: Mateo reads the screen and signs READ.

#### Examine the computer screen and read its error message. (step-mateo-screen)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: midpoint · Outline: Examine the computer screen and read its error message.

**Entry state**

- in room Demonstration Ward (room-assistance-demonstration) (no effectively earlier producer)
- Mateo (npc-mateo) in state actorstate-ready (no effectively earlier producer)

**Rooms**

**Demonstration Ward (room-assistance-demonstration)**
The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) with
no hat sits inside, waiting for a striped hat (item-assistance-striped-hat). Mateo (npc-mateo) has
stopped mid-message at the screen, one finger under the refresh words, stalled and looking up as if
waiting for someone to finish. Kofi (npc-kofi) crouches by the desktop, his open hand above the base
button waiting for an order. the AI (npc-the-ai) waits with a lesson sheet, its pointer on the first
line.

Next step: type `talk-to ai`.

Exit west: Intake Bay (room-assistance-intake)
Exit north: Records Office (room-assistance-records)

**Items**

**computer screen (item-assistance-computer-screen)**
Aliases: computer screen, screen, monitor

**Description**

**Variant**
When:

- flag `mateo-system32-deleted` set

The screen is black. A single line of pale text reads: System32 was not found. The desk is very
quiet, and Mateo is not.

**Variant**
When:

- flag `mateo-reading-recovered` set
- not(flag `mateo-system32-deleted` set)

The screen is clear and calm. The error box has gone, and the page sits in a soft blue wash with no
replies left to choose. Mateo stands a little straighter. Type `look` to see the room's current
step.

**Default**

A flat grey screen on a short stand, its cable running down to the desktop. A box of text sits in
the middle:

Something went wrong. Please refresh the page to reload.

Under it are two replies: refresh the page, or delete System32. Mateo reads the first line and stops
with a finger under the refresh words, waiting for a finish.

**Refusal**

You can examine the computer screen, but its stand is bolted to the desk.

**Actors**

**Mateo (npc-mateo)**
Aliases: mateo
Initial state: actorstate-ready

**ActorStates**

**Hands idle, turning towards you. Ready to speak. (actorstate-ready)**
_Full text under [step-nia-lyrics](#examine-the-folded-lyrics-sheet-on-the-counter-step-nia-lyrics)._

**Topics**

**(Read me the screen, Mateo.) (topic-mateo-reading-stall)**

**Action** (Read me the screen, Mateo.)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), not(flag `mateo-reading-recovered` set))

**Reply variant 1 of 2 · sequence**

Mateo holds one finger under the refresh words on the screen. He has only read as far as 'Something
went wrong.' He stops there and looks to the AI for the next words.

**Reply variant 2 of 2 · sequence**

Mateo stops before the refresh wording. He waits for the AI to tell him what to say next. The AI
will not say it for him.

**(What are you waiting for, Mateo?) (topic-mateo-default)**

**Action** (What are you waiting for, Mateo?)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), not(flag `mateo-reading-recovered` set))

**Reply variant 1 of 3 · rotating**

Mateo reads the first line aloud. 'Something went wrong.' He stops and waits for the AI to tell him
what the screen says next.

**Reply variant 2 of 3 · rotating**

Mateo keeps one finger under the refresh words and reads the first line again. He stalls before the
second line and looks to the AI. 'I am waiting for the AI to tell me what to do.'

**Reply variant 3 of 3 · rotating**

Mateo squares the screen with the desk and starts the message again. He stops at the same pause
before the refresh wording. 'I want the line finished,' he says, 'and I keep hoping the AI will tell
me the words.'

#### Tell Mateo to refresh the page or delete System32, sign READ, then say bye. (step-mateo-choice)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: midpoint · Outline: Tell Mateo to refresh the page or delete System32, sign READ, then say bye.

**Entry state**

- in room Demonstration Ward (room-assistance-demonstration) (no effectively earlier producer)

**Rooms**

**Demonstration Ward (room-assistance-demonstration)**
_Full text under [step-mateo-screen](#examine-the-computer-screen-and-read-its-error-message-step-mateo-screen)._

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) with
no hat sits inside, waiting for a striped hat (item-assistance-striped-hat). Mateo (npc-mateo) has
stopped mid-message at the screen, one finger under the refresh words, stalled and looking up as if
waiting for someone to finish. Kofi (npc-kofi) crouches by the desktop, his open hand above the base
button waiting for an order. the AI (npc-the-ai) waits with a lesson sheet, its pointer on the first
line.

Next step: type `talk-to ai`.

**Items**

**computer screen (item-assistance-computer-screen)**
_Full text under [step-mateo-screen](#examine-the-computer-screen-and-read-its-error-message-step-mateo-screen)._

**Description**

**Default**

A flat grey screen on a short stand, its cable running down to the desktop. A box of text sits in
the middle:

Something went wrong. Please refresh the page to reload.

Under it are two replies: refresh the page, or delete System32. Mateo reads the first line and stops
with a finger under the refresh words, waiting for a finish.

Other variants at first appearance: flag `mateo-system32-deleted` set; all(flag `mateo-reading-recovered` set, not(flag `mateo-system32-deleted` set))

**Actors**

**Mateo (npc-mateo)**
Aliases: mateo
Initial state: actorstate-ready
**the AI (npc-the-ai)**
Aliases: ai, tutor
Initial state: actorstate-ai-cold

**ActorStates**

**Mateo stays beside the screen with his hands away from the keyboard. (actorstate-mateo-reading)**
Mateo stays beside the screen with his hands away from the keyboard.

**Topics**

**(Refresh the page, Mateo.) (topic-mateo-refresh)**

**Action** (Refresh the page, Mateo.)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), not(flag `mateo-reading-recovered` set))

**Room description after this action: Demonstration Ward**

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) sits
inside. Mateo (npc-mateo) stands by the screen, looking up when you arrive. Kofi (npc-kofi) crouches
by the desktop, his open hand above the base button waiting for an order. the AI (npc-the-ai) waits
with a lesson sheet, its pointer on the first line.

Next steps:

1. Type `examine desktop`.
2. Type `talk-to Kofi` and choose "The big button first, Kofi."

**Reply**

Mateo reads both lines through at his own pace. 'Something went wrong. Please refresh the page to
reload.' Nobody supplies the ending for him. He presses refresh himself. Relief follows at once, in
a long breath, as the grey clears and the desk light returns. 'It only wanted a second look,' he
says. 'I read it. Nobody read it to me.' The AI writes without looking up. 'READ record signed. The
screen recovered, and the pupil did it.' Mateo sets the screen straight. 'The AI used to answer for
me, and I stopped reading.' He does not look away from the screen.

**(Delete System32, Mateo.) (topic-mateo-delete)**

**Action** (Delete System32, Mateo.)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), not(flag `mateo-reading-recovered` set))

**Room description after this action: Demonstration Ward**

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) sits
inside. Mateo (npc-mateo) sits back from the black screen, his hands off the keyboard. Kofi
(npc-kofi) crouches by the desktop, his open hand above the base button waiting for an order. the AI
(npc-the-ai) waits with a lesson sheet, its pointer on the first line.

Next steps:

1. Type `examine desktop`.
2. Type `talk-to Kofi` and choose "The big button first, Kofi."

**Reply**

Mateo finds System32 and deletes it before you can say otherwise. He follows the delete instruction
without reading the whole message. The page asks him to refresh. He deletes the machine instead. The
screen blacks out and the fan stops, and for a moment nobody speaks. 'That was the machine,' he
says, flat. 'The page asked me to refresh.' The AI's pen keeps moving. 'READ record signed. The
instruction was read, and followed exactly.' Mateo sits back. 'That is worse than asking,' he
admits. He does not touch the keyboard again. The screen stays black. 'The AI used to answer for me,
and I stopped reading.'

**(What did you read on the screen, Mateo?) (topic-mateo-recovered-default)**

**Action** (What did you read on the screen, Mateo?)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), flag `mateo-reading-recovered` set, not(flag `mateo-system32-deleted` set))

**Reply variant 1 of 3 · rotating**

Mateo reads the cleared screen at his own pace. 'It asked for a second look, and I gave it one. I
kept my place.'

**Reply variant 2 of 3 · rotating**

'The message did not need finishing. It needed room.'

**Reply variant 3 of 3 · rotating**

Mateo lets out the breath he was holding. 'One line at a time.'

**(What happened to the screen, Mateo?) (topic-mateo-deleted-default)**

**Action** (What happened to the screen, Mateo?)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), flag `mateo-reading-recovered` set, flag `mateo-system32-deleted` set)

**Reply variant 1 of 3 · rotating**

Mateo sits back from the black screen. 'I read it, and then I broke it. That is worse than asking.'

**Reply variant 2 of 3 · rotating**

He does not touch the keyboard. 'The page was asking, and I deleted the machine instead.'

**Reply variant 3 of 3 · rotating**

Mateo keeps his eyes on the dark glass. 'I would like a second look at that.'

**(I broke Mateo's computer.) (topic-ai-sadistic-streak)**

**Action** (I broke Mateo's computer.)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), flag `mateo-system32-deleted` set)

**Reply**

I see what you did. I shall record it without comment.

### Kofi starts the desktop base first and signs OPERATE. (chain-kofi-desktop)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: midpoint · Outline: Kofi starts the desktop base first and signs OPERATE.

#### Examine the desktop and its BASE FIRST label. (step-kofi-desktop)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: midpoint · Outline: Examine the desktop and its BASE FIRST label.

**Entry state**

- in room Demonstration Ward (room-assistance-demonstration) (no effectively earlier producer)
- Kofi (npc-kofi) in state actorstate-ready (no effectively earlier producer)

**Rooms**

**Demonstration Ward (room-assistance-demonstration)**
_Full text under [step-mateo-screen](#examine-the-computer-screen-and-read-its-error-message-step-mateo-screen)._

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) with
no hat sits inside, waiting for a striped hat (item-assistance-striped-hat). Mateo (npc-mateo) has
stopped mid-message at the screen, one finger under the refresh words, stalled and looking up as if
waiting for someone to finish. Kofi (npc-kofi) crouches by the desktop, his open hand above the base
button waiting for an order. the AI (npc-the-ai) waits with a lesson sheet, its pointer on the first
line.

Next step: type `talk-to ai`.

**Items**

**desktop (item-assistance-desktop)**
Aliases: desktop, base unit, tower

**Description**

**Variant**
When:

- flag `kofi-operation-recovered` set

Both buttons have been pressed, and Kofi stands back from the bench with his hands at his sides.

**Variant**
When:

- flag `kofi-base-on` set

The desktop is a beige box under the bench. The round base button sits pressed in, and the smaller
button waits for its turn.

**Default**

The desktop is a beige box under the bench. A round button sits on the base unit and a smaller one
on the screen above it, with a taped label between them that reads BASE FIRST. The fan behind the
vents is still. Kofi holds his open hand above the base button, waiting for an order. Type `talk-to
Kofi` and choose "The big button first, Kofi."

**Refusal**

You can examine the desktop, but the bench has grown around it.

**Actors**

**Kofi (npc-kofi)**
Aliases: kofi
Initial state: actorstate-ready

**ActorStates**

**Hands idle, turning towards you. Ready to speak. (actorstate-ready)**
_Full text under [step-nia-lyrics](#examine-the-folded-lyrics-sheet-on-the-counter-step-nia-lyrics)._

**Topics**

**(Why have you not pressed a button, Kofi?) (topic-kofi-button-stall)**

**Action** (Why have you not pressed a button, Kofi?)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), not(flag `kofi-operation-recovered` set), not(flag `kofi-base-on` set))

**Reply variant 1 of 2 · sequence**

Kofi asks the AI, 'Can you press it once?' His hand stays open above the base button. 'I will watch
what lights up.'

**Reply variant 2 of 2 · sequence**

'On a tablet, one button wakes everything,' Kofi says. His hands hover between the base button
marked BASE FIRST and the screen button. The AI will not press either one for him, so he waits for
your order and presses neither himself.

**(What should I do at the desktop, Kofi?) (topic-kofi-default)**

**Action** (What should I do at the desktop, Kofi?)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), not(flag `kofi-operation-recovered` set))

**Reply variant 1 of 3 · rotating**

**Variant**
When:

- flag `kofi-base-on` set

Kofi keeps one hand on the base unit. 'The base button is pressed. The screen button is next.'

**Default**

Kofi holds one hand open above the base button. 'On a tablet, one button wakes everything,' he says.
He waits for the AI to press it while he watches what lights.

**Reply variant 2 of 3 · rotating**

**Variant**
When:

- flag `kofi-base-on` set

'First the base, then the screen,' Kofi says. 'We press the second button when you say.'

**Default**

Kofi hovers both hands between the base button marked BASE FIRST and the screen button. 'On a
tablet, one press usually does it,' he says. 'I'm waiting for your order here.'

**Reply variant 3 of 3 · rotating**

**Variant**
When:

- flag `kofi-base-on` set

Kofi points at the screen. 'Base is on. The screen button is the next part, and it is waiting.'

**Default**

Kofi points at the base button, then at the screen button. 'Start, turn, finish,' he says. 'I have
not pressed either one myself yet, so we are still at the start.'

#### Tell Kofi to press the big button first. (step-kofi-base)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: midpoint · Outline: Tell Kofi to press the big button first.

**Entry state**

- in room Demonstration Ward (room-assistance-demonstration) (no effectively earlier producer)

**Rooms**

**Demonstration Ward (room-assistance-demonstration)**
_Full text under [step-mateo-screen](#examine-the-computer-screen-and-read-its-error-message-step-mateo-screen)._

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) with
no hat sits inside, waiting for a striped hat (item-assistance-striped-hat). Mateo (npc-mateo) has
stopped mid-message at the screen, one finger under the refresh words, stalled and looking up as if
waiting for someone to finish. Kofi (npc-kofi) crouches by the desktop, his open hand above the base
button waiting for an order. the AI (npc-the-ai) waits with a lesson sheet, its pointer on the first
line.

Next step: type `talk-to ai`.

**Items**

**desktop (item-assistance-desktop)**
_Full text under [step-kofi-desktop](#examine-the-desktop-and-its-base-first-label-step-kofi-desktop)._

**Description**

**Default**

The desktop is a beige box under the bench. A round button sits on the base unit and a smaller one
on the screen above it, with a taped label between them that reads BASE FIRST. The fan behind the
vents is still. Kofi holds his open hand above the base button, waiting for an order. Type `talk-to
Kofi` and choose "The big button first, Kofi."

Other variants at first appearance: flag `kofi-operation-recovered` set; flag `kofi-base-on` set

**Actors**

**Kofi (npc-kofi)**
Aliases: kofi
Initial state: actorstate-ready

**Topics**

**(The big button first, Kofi.) (topic-kofi-desktop-base)**

**Action** (The big button first, Kofi.)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), not(flag `kofi-operation-recovered` set))

**Room description after this action: Demonstration Ward**

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) sits
inside. Mateo (npc-mateo) has stopped mid-message at the screen, one finger under the refresh words,
stalled and looking up as if waiting for someone to finish. Kofi (npc-kofi) stands by the desktop,
one hand near the smaller button. the AI (npc-the-ai) waits with a lesson sheet, its pointer on the
first line.

Next step: choose "Now the screen's button, Kofi."

**Reply**

Kofi presses the round button on the base unit. His hand has been waiting for the AI to start it. He
presses the base himself now. 'The big one first,' he says. 'On a tablet there is one button and
everything wakes. This thing has two, and the base comes first. The screen button is separate, and
it is waiting for me.' The AI does not look up. 'Two switches. I have every confidence.' Kofi's hand
moves to the smaller button. Choose "Now the screen's button, Kofi." when you are ready.

**(Now the screen's button, Kofi.) (topic-kofi-desktop-screen-early)**

**Action** (Now the screen's button, Kofi.)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), not(flag `kofi-operation-recovered` set), not(flag `kofi-base-on` set))

**Reply**

Kofi presses the smaller button on the screen. The fan stays still. 'It wants the big one first,' he
says, hand dropping. 'On a laptop I would have pressed this one and been done. This box is two
machines pretending to be one.' Choose "The big button first, Kofi." when you are ready.

**Nodes**

**node-kofi-desktop**
**(The big button first, Kofi.) (topic-kofi-desktop-base)**
_Full text under [step-kofi-base](#tell-kofi-to-press-the-big-button-first-step-kofi-base)._

**(Now the screen's button, Kofi.) (topic-kofi-desktop-screen)**

**Action** (Now the screen's button, Kofi.)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), not(flag `kofi-operation-recovered` set), flag `kofi-base-on` set)

**Reply**

Kofi presses the screen's button. 'Base, then screen,' he says. 'Two buttons, one sequence. I
pressed both buttons myself, in that order. I will remember that.' 'The AI used to turn it on for
me, and I let it,' he adds.

#### Tell Kofi to press the screen button, sign OPERATE, then say bye. (step-kofi-screen)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: midpoint · Outline: Tell Kofi to press the screen button, sign OPERATE, then say bye.

**Entry state**

- produced by step-kofi-base (topic-kofi-desktop-base): flag `kofi-base-on` set
- in room Demonstration Ward (room-assistance-demonstration) (no effectively earlier producer)

**Rooms**

**Demonstration Ward (room-assistance-demonstration)**
_Full text under [step-mateo-screen](#examine-the-computer-screen-and-read-its-error-message-step-mateo-screen)._

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) sits
inside. Mateo (npc-mateo) has stopped mid-message at the screen, one finger under the refresh words,
stalled and looking up as if waiting for someone to finish. Kofi (npc-kofi) stands by the desktop,
one hand near the smaller button. the AI (npc-the-ai) waits with a lesson sheet, its pointer on the
first line.

Next step: choose "Now the screen's button, Kofi."

**Items**

**desktop (item-assistance-desktop)**
_Full text under [step-kofi-desktop](#examine-the-desktop-and-its-base-first-label-step-kofi-desktop)._

**Description**

**Variant — selected at this step**
When:

- flag `kofi-base-on` set

The desktop is a beige box under the bench. The round base button sits pressed in, and the smaller
button waits for its turn.

**Actors**

**Kofi (npc-kofi)**
Aliases: kofi
Initial state: actorstate-ready

**ActorStates**

**Kofi stands by the desktop with his hands at his sides. (actorstate-kofi-cycling)**
Kofi stands by the desktop with his hands at his sides.

**Topics**

**(Now the screen's button, Kofi.) (topic-kofi-desktop-screen)**
_Full text under [step-kofi-base](#tell-kofi-to-press-the-big-button-first-step-kofi-base)._
**(How did the desktop go, Kofi?) (topic-kofi-recovered-default)**

**Action** (How did the desktop go, Kofi?)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), flag `kofi-operation-recovered` set)

**Reply variant 1 of 3 · rotating**

Kofi stands by the desktop. 'Base, then screen. Two buttons. I can repeat that.'

**Reply variant 2 of 3 · rotating**

He taps the bench beside the desktop. 'Two buttons, one sequence. Nothing rushed.'

**Reply variant 3 of 3 · rotating**

He points at the desktop. 'That is where I check my work. A tablet never made me think about it.'

**Nodes**

**node-kofi-desktop**
_Full text under [step-kofi-base](#tell-kofi-to-press-the-big-button-first-step-kofi-base)._

**Room description after this step: Demonstration Ward**

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) sits
inside. Mateo (npc-mateo) has stopped mid-message at the screen, one finger under the refresh words,
stalled and looking up as if waiting for someone to finish. Kofi (npc-kofi) stands by the desktop
with his hands at his sides. the AI (npc-the-ai) waits with a lesson sheet, its pointer on the first
line.

Next steps:

1. Type `examine computer screen`.
2. Type `talk-to Mateo` and choose "Refresh the page, Mateo."

### Priya chooses a font, gives her reason and signs REASON. (chain-priya-reasoning)

Room: Records Office (room-assistance-records) · Narrative point: midpoint · Outline: Priya chooses a font, gives her reason and signs REASON.

#### Read the recovery board and the five record slots. (step-priya-board)

Room: Records Office (room-assistance-records) · Narrative point: midpoint · Outline: Read the recovery board and the five record slots.

**Entry state**

- produced by step-ward-introduction (topic-ai-ward-records): the AI (npc-the-ai) in state actorstate-ai-reluctant-guide
- in room Records Office (room-assistance-records) (no effectively earlier producer)
- Priya (npc-priya) in state actorstate-ready (no effectively earlier producer)

**Rooms**

**Records Office (room-assistance-records)**
The staff room has become an office by the simple method of adding paper. pigeonholes
(scenery-records-pigeonholes) cover one wall, each labelled with a pupil's name. The recovery board
(item-assistance-recovery-board) hangs beside the door with five record slots, four names printed in
and one marked ORIENTATION PASS. Priya (npc-priya) sits under Priya's poster (item-priya-poster),
its heading in Calibri, with one finger on the heading and unable to choose between Comic Sans and
the Gill Sans font (item-assistance-gill-sans-font). The calibration dial
(item-assistance-calibration-dial) is set into a console beside her, five sockets around its rim and
one small red power light. the AI (npc-the-ai) waits by the frosted west door, its pointer on the
form.

Next steps:

1. Type `talk-to Priya` and choose "Which font should the poster use, Priya?"
2. Choose "You're a good person, Priya. You know what the right answer is."

Exit south: Demonstration Ward (room-assistance-demonstration)
Exit west: The Network Hub (room-network-hub)

**Items**

**recovery board (item-assistance-recovery-board)**
Aliases: recovery board, pupil record board

**Description**

**Variant**
When:

- flag `assistance-dial-calibrated` set

Five record slots on the recovery board carry printed labels. Four name a classmate: DESCRIBE is
Nia, READ is Mateo, REASON is Priya, OPERATE is Kofi. The fifth slot is marked ORIENTATION PASS for
the audit. All five record slots are complete, and the calibration dial has calibrated.

**Default**

Five record slots on the recovery board carry printed labels. Four name a classmate: DESCRIBE is
Nia, READ is Mateo, REASON is Priya, OPERATE is Kofi. The fifth slot is marked ORIENTATION PASS for
the audit. All five record slots are required before the dial calibrates.

**Refusal**

You can examine each record on the recovery board, but its wall bolts hold the board in place.
**Priya's poster (item-priya-poster)**
Aliases: poster, priya poster

**Description**

**Variant**
When:

- flag `priya-poster-gill-sans` set

The poster is set in Gill Sans now. It shows even strokes, a straight heading and agreeing margins,
and the wall looks excellent, just like Priya's font choice.

**Default**

A poster hangs above the desk. Its heading is set in Calibri, the default font, the one every form
in the building wears. It is perfectly legible and has no opinions.

**Refusal**

You can examine the poster, but it is pinned flat to the wall above the desk.
**Gill Sans font (item-assistance-gill-sans-font)**
Aliases: gill sans font, gill sans, font
Item: portable

**Description**

A shallow wooden tray of metal type, the letters cut clean, and a paper label on its side reading
GILL SANS. It is heavier than it looks. `use gill sans font on poster` sets the poster in this font,
once Priya has chosen.

**Use text (success)**

You lift the tray. After Priya chooses, type `use gill sans font on poster`.

**Use text (blocked)**

Priya has not chosen yet. She is still deciding, and the poster will not change until she does.

**Targeted uses**

- Use on Priya's poster (item-priya-poster) in Records Office (room-assistance-records) requires priya-choice-taken: sets flag `priya-poster-gill-sans`; sets flag `priya-reasoning-recovered`; sets Priya (npc-priya) to state actorstate-priya-reasoning; message:
  The poster shows even strokes, a straight heading and agreeing margins. Priya looks from the poster to the font in your hand. 'Gill Sans. Of course.' REASON record signed. Task complete. Now type `look` to see your next step.
  **calibration dial (item-assistance-calibration-dial)**
  Aliases: calibration dial, assistance dial

**Description**

**Variant**
When:

- flag `assistance-dial-calibrated` set

You find the calibration dial set into the records console, ringed by five sockets. Its labels read
DESCRIBE, READ, REASON, OPERATE, ORIENTATION PASS. All five sockets are lit around the rim, and the
dial has calibrated. The small red light shows the console holds power.

**Default**

You find the calibration dial set into the records console, ringed by five sockets. Its labels read
DESCRIBE, READ, REASON, OPERATE, ORIENTATION PASS. One small red light means the console has power,
and the sockets are labelled with the records they wait for. `use calibration dial` turns the dial.

**Refusal**

You can examine the calibration dial, but its console housing stays bolted down.

**Use text (success)**

The dial gives a small, reluctant click. All five sockets are lit. The ward records are complete.

**Use text (blocked)**

The dial does not move. Each printed label names its source: DESCRIBE comes from Nia and the lyrics
sheet, READ from Mateo and the computer screen, REASON from Priya and the poster, OPERATE from Kofi
and the desktop, and ORIENTATION PASS from the practice quiz. Complete any missing record, then try
again.

**Targeted uses**

- Use in Records Office (room-assistance-records) requires nia-observation-recovered, mateo-reading-recovered, priya-reasoning-recovered, kofi-operation-recovered, quiz-passed:quiz-assistance-orientation: sets flag `assistance-dial-calibrated`

**Scenery**

**pigeonholes (scenery-records-pigeonholes)**
Room: Records Office (room-assistance-records)
Aliases: pigeonholes
Pigeonholes cover one wall in a neat grid of square openings, each labelled with a pupil's name. Dry
paper dust sits on their ledges, and the wood gives out a faint papery smell.

**Actors**

**Priya (npc-priya)**
Aliases: priya
Initial state: actorstate-ready
**the AI (npc-the-ai)**
Aliases: ai, tutor
Initial state: actorstate-ai-cold

**ActorStates**

**Hands idle, turning towards you. Ready to speak. (actorstate-ready)**
_Full text under [step-nia-lyrics](#examine-the-folded-lyrics-sheet-on-the-counter-step-nia-lyrics)._
**The AI's indicator light burns a tired amber while its pointer rests on its paperwork. (actorstate-ai-reluctant-guide)**
_Full text under [step-ward-introduction](#go-south-from-arrival-bay-to-intake-then-hear-the-ai-explain-the-ward-its-four-pupil-records-the-audit-and-the-dial-step-ward-introduction)._

**Topics**

**(Can I start the orientation audit early?) (topic-ai-ward-quiz-gate)**

**Action** (Can I start the orientation audit early?)

Active when: all(in room Records Office (room-assistance-records), not(passed quiz-assistance-orientation), any(not(flag `nia-observation-recovered` set), not(flag `mateo-reading-recovered` set), not(flag `priya-reasoning-recovered` set), not(flag `kofi-operation-recovered` set)))

**Reply variant 1 of 2 · rotating**

'Eager, and I do admire that,' the AI says, pointer on the open form. 'Four pupil records first:
DESCRIBE from Nia and the lyrics sheet, READ from Mateo and the computer screen, REASON from Priya
and the poster, OPERATE from Kofi and the desktop. The form will not sign itself.' It turns a page.
'Bring me the signed records, and the audit is yours.'

**Reply variant 2 of 2 · rotating**

'I would love to hand you the audit now,' the AI says, smoothing the second form. 'Four pupil
records: Nia's song, Mateo's screen, Priya's poster and Kofi's desktop.' It sets the form down.
'Come back when the four pupil records are in. I will be here with the pen.'

#### Ask Priya which font the poster should use. (step-priya-choice-start)

Room: Records Office (room-assistance-records) · Narrative point: midpoint · Outline: Ask Priya which font the poster should use.

**Entry state**

- in room Records Office (room-assistance-records) (no effectively earlier producer)

**Rooms**

**Records Office (room-assistance-records)**
_Full text under [step-priya-board](#read-the-recovery-board-and-the-five-record-slots-step-priya-board)._

The staff room has become an office by the simple method of adding paper. pigeonholes
(scenery-records-pigeonholes) cover one wall, each labelled with a pupil's name. The recovery board
(item-assistance-recovery-board) hangs beside the door with five record slots, four names printed in
and one marked ORIENTATION PASS. Priya (npc-priya) sits under Priya's poster (item-priya-poster),
its heading in Calibri, with one finger on the heading and unable to choose between Comic Sans and
the Gill Sans font (item-assistance-gill-sans-font). The calibration dial
(item-assistance-calibration-dial) is set into a console beside her, five sockets around its rim and
one small red power light. the AI (npc-the-ai) waits by the frosted west door, its pointer on the
form.

Next steps:

1. Type `talk-to Priya` and choose "Which font should the poster use, Priya?"
2. Choose "You're a good person, Priya. You know what the right answer is."

**Items**

**Priya's poster (item-priya-poster)**
_Full text under [step-priya-board](#read-the-recovery-board-and-the-five-record-slots-step-priya-board)._

**Description**

**Default**

A poster hangs above the desk. Its heading is set in Calibri, the default font, the one every form
in the building wears. It is perfectly legible and has no opinions.

Other variants at first appearance: flag `priya-poster-gill-sans` set

**Actors**

**Priya (npc-priya)**
Aliases: priya
Initial state: actorstate-ready

**Topics**

**(Which font should the poster use, Priya?) (topic-priya-choice-start)**

**Action** (Which font should the poster use, Priya?)

Active when: all(in room Records Office (room-assistance-records), not(flag `priya-reasoning-recovered` set), not(flag `priya-choice-taken` set), not(Priya (npc-priya) in node node-priya-choice))

**Reply**

Priya taps the poster under the glass. 'I have been staring at that poster for an hour. Comic Sans
or Gill Sans. Good people never use Comic Sans, and Gill Sans is my instinct. The AI would pick in a
second, and it will not.' The AI does not turn. 'No. I will not choose for you. The poster has a
heading and a wall, and a choice needs a reason.' Priya turns to you. 'I can name every font. I
still cannot pick. Help me pick, and then I will say why.'

**(Can you choose a font, Priya?) (topic-priya-font-stall)**

**Action** (Can you choose a font, Priya?)

Active when: all(in room Records Office (room-assistance-records), not(flag `priya-reasoning-recovered` set), not(flag `priya-choice-taken` set), not(Priya (npc-priya) in node node-priya-choice))

**Reply variant 1 of 2 · sequence**

Priya lays out the choice in a rush. 'Good people never use Comic Sans. Gill Sans is my instinct.'
She wants the AI to confirm she is right before she commits to either font.

**Reply variant 2 of 2 · sequence**

'I can name every font,' Priya says. 'The AI answered before I had read the question, and I just
need it to tell me I am right.' The AI will not confirm it, so she needs her own judgement backed by
a reason she can check on the poster.

**(What do you need from me, Priya?) (topic-priya-default)**

**Action** (What do you need from me, Priya?)

Active when: all(in room Records Office (room-assistance-records), not(flag `priya-reasoning-recovered` set))

**Reply variant 1 of 3 · rotating**

**Variant**
When:

- flag `priya-choice-taken` set

Priya taps the poster with one finger. 'Gill Sans. I said it out loud and it held. My reason is even
strokes, a straight heading and agreeing margins.'

**Default**

Priya taps the poster. 'Which font should it use, Comic Sans or Gill Sans?' She looks at you and
waits. 'Good people never use Comic Sans, so tell me I am right to leave it out.'

**Reply variant 2 of 3 · rotating**

**Variant**
When:

- flag `priya-choice-taken` set

'I chose Gill Sans,' Priya says. 'The poster still needs the font.'

**Default**

Priya can name every font and still will not choose. 'Which one is right?' she asks you. 'The AI
will not confirm it, so I need my own reason backed before I commit.'

**Reply variant 3 of 3 · rotating**

**Variant**
When:

- flag `priya-choice-taken` set

Priya taps the heading. 'I picked Gill Sans with a reason this time. Even strokes, a straight
heading and agreeing margins are my reasons.'

**Default**

Priya asks, 'Comic Sans or Gill Sans?' and waits for your answer. 'Gill Sans is my instinct,' she
says. 'I still need it backed by a reason I can check on the poster.'

**Nodes**

**node-priya-choice**
**(You're a good person, Priya. You know what the right answer is.) (topic-priya-choice-made)**

**Action** (You're a good person, Priya. You know what the right answer is.)

Active when: all(Priya (npc-priya) in node node-priya-choice, not(flag `priya-choice-taken` set))

**Reply**

Priya looks at the poster, then at you. 'You're right. Good people never use Comic Sans. I choose
Gill Sans. My reason is even strokes, a straight heading and agreeing margins.' She taps the
heading. 'I already held the judgement, and your backing lets me commit to it and check the reason
on the poster. The poster will show you.' She taps the heading again. 'Gill Sans has my reason. The
poster is waiting for the font.'

**(What do you need from me, Priya?) (topic-priya-default) (default)**
_Full text under [step-priya-choice-start](#ask-priya-which-font-the-poster-should-use-step-priya-choice-start)._

**Default**

Priya taps the poster. 'Which font should it use, Comic Sans or Gill Sans?' She looks at you and
waits. 'Good people never use Comic Sans, so tell me I am right to leave it out.'

Other variants at first appearance: flag `priya-choice-taken` set

**Default**

Priya can name every font and still will not choose. 'Which one is right?' she asks you. 'The AI
will not confirm it, so I need my own reason backed before I commit.'

Other variants at first appearance: flag `priya-choice-taken` set

**Default**

Priya asks, 'Comic Sans or Gill Sans?' and waits for your answer. 'Gill Sans is my instinct,' she
says. 'I still need it backed by a reason I can check on the poster.'

Other variants at first appearance: flag `priya-choice-taken` set

#### Give Priya the good-person line, hear her choice, then say bye. (step-priya-choice)

Room: Records Office (room-assistance-records) · Narrative point: midpoint · Outline: Give Priya the good-person line, hear her choice, then say bye.

**Rooms**

**Records Office (room-assistance-records)**
_Full text under [step-priya-board](#read-the-recovery-board-and-the-five-record-slots-step-priya-board)._

The staff room has become an office by the simple method of adding paper. pigeonholes
(scenery-records-pigeonholes) cover one wall, each labelled with a pupil's name. The recovery board
(item-assistance-recovery-board) hangs beside the door with five record slots, four names printed in
and one marked ORIENTATION PASS. Priya (npc-priya) sits under Priya's poster (item-priya-poster),
its heading in Calibri, with one finger on the heading and unable to choose between Comic Sans and
the Gill Sans font (item-assistance-gill-sans-font). The calibration dial
(item-assistance-calibration-dial) is set into a console beside her, five sockets around its rim and
one small red power light. the AI (npc-the-ai) waits by the frosted west door, its pointer on the
form.

Next steps:

1. Type `talk-to Priya` and choose "Which font should the poster use, Priya?"
2. Choose "You're a good person, Priya. You know what the right answer is."

**Actors**

**Priya (npc-priya)**
Aliases: priya
Initial state: actorstate-ready

**Topics**

**(You're a good person, Priya. You know what the right answer is.) (topic-priya-choice-made)**
_Full text under [step-priya-choice-start](#ask-priya-which-font-the-poster-should-use-step-priya-choice-start)._

**Nodes**

**node-priya-choice**
_Full text under [step-priya-choice-start](#ask-priya-which-font-the-poster-should-use-step-priya-choice-start)._

**Room description after this step: Records Office**

The staff room has become an office by the simple method of adding paper. pigeonholes
(scenery-records-pigeonholes) cover one wall, each labelled with a pupil's name. The recovery board
(item-assistance-recovery-board) hangs beside the door with five record slots, four names printed in
and one marked ORIENTATION PASS. Priya (npc-priya) sits under Priya's poster (item-priya-poster),
its heading in Calibri. The calibration dial (item-assistance-calibration-dial) is set into a
console beside her, five sockets around its rim and one small red power light. the AI (npc-the-ai)
waits by the frosted west door, its pointer on the form.

Next step: type `use gill sans font on poster` if you have the font. If you do not have it and it is
lying here, type `take gill sans font` first. Otherwise type `hint`.

#### Take the Gill Sans font and use it on the poster. (step-priya-poster)

Room: Records Office (room-assistance-records) · Narrative point: midpoint · Outline: Take the Gill Sans font and use it on the poster.

**Entry state**

- produced by step-priya-choice (topic-priya-choice-made): flag `priya-choice-taken` set
- in room Records Office (room-assistance-records) (no effectively earlier producer)

**Actions**

- USE Gill Sans font (item-assistance-gill-sans-font) ON Priya's poster (item-priya-poster) in Records Office (room-assistance-records) requires flag `priya-choice-taken` set: sets flag `priya-poster-gill-sans`; sets flag `priya-reasoning-recovered`; sets Priya (npc-priya) to state actorstate-priya-reasoning; message

**Rooms**

**Records Office (room-assistance-records)**
_Full text under [step-priya-board](#read-the-recovery-board-and-the-five-record-slots-step-priya-board)._

The staff room has become an office by the simple method of adding paper. pigeonholes
(scenery-records-pigeonholes) cover one wall, each labelled with a pupil's name. The recovery board
(item-assistance-recovery-board) hangs beside the door with five record slots, four names printed in
and one marked ORIENTATION PASS. Priya (npc-priya) sits under Priya's poster (item-priya-poster),
its heading in Calibri. The calibration dial (item-assistance-calibration-dial) is set into a
console beside her, five sockets around its rim and one small red power light. the AI (npc-the-ai)
waits by the frosted west door, its pointer on the form.

Next step: type `use gill sans font on poster` if you have the font. If you do not have it and it is
lying here, type `take gill sans font` first. Otherwise type `hint`.

**Room description after USE Gill Sans font ON Priya's poster: Records Office**

The staff room has become an office by the simple method of adding paper. pigeonholes
(scenery-records-pigeonholes) cover one wall, each labelled with a pupil's name. The recovery board
(item-assistance-recovery-board) hangs beside the door with five record slots, four names printed in
and one marked ORIENTATION PASS. Priya (npc-priya) sits under Priya's poster (item-priya-poster),
its heading in Gill Sans. The calibration dial (item-assistance-calibration-dial) is set into a
console beside her, five sockets around its rim and one small red power light. the AI (npc-the-ai)
waits by the frosted west door, its pointer on the form.

The REASON record is signed.

Next step: type `south` to return to the Demonstration Ward, or `talk-to ai` to ask which records
are still blank.

**Items**

**Gill Sans font (item-assistance-gill-sans-font)**
_Full text under [step-priya-board](#read-the-recovery-board-and-the-five-record-slots-step-priya-board)._
**Priya's poster (item-priya-poster)**
_Full text under [step-priya-board](#read-the-recovery-board-and-the-five-record-slots-step-priya-board)._

**Description**

**Default**

A poster hangs above the desk. Its heading is set in Calibri, the default font, the one every form
in the building wears. It is perfectly legible and has no opinions.

Other variants at first appearance: flag `priya-poster-gill-sans` set

**Actors**

**Priya (npc-priya)**
Aliases: priya
Initial state: actorstate-ready

**ActorStates**

**Priya sits under the Gill Sans poster with one finger on the heading. (actorstate-priya-reasoning)**
Priya sits under the Gill Sans poster with one finger on the heading.

**Topics**

**(What did you decide, Priya?) (topic-priya-recovered-default)**

**Action** (What did you decide, Priya?)

Active when: all(in room Records Office (room-assistance-records), flag `priya-reasoning-recovered` set)

**Reply variant 1 of 3 · rotating**

Priya keeps a finger by the heading. 'The REASON record is signed. I chose, you set the choice where
it shows, and the reason was mine: even strokes, a straight heading, margins that agree.'

**Reply variant 2 of 3 · rotating**

She checks the poster again. 'Even strokes. Straight heading. Agreeing margins.' She smiles. 'That
holds. Better than being fast.'

**Reply variant 3 of 3 · rotating**

Priya turns the poster towards you. 'Gill Sans, and you can check it yourself. The heading is
straight and the margins agree. The AI did not write that reason.'

**Exit state**

- sets flag `priya-poster-gill-sans`
- sets flag `priya-reasoning-recovered`
- sets Priya (npc-priya) to state actorstate-priya-reasoning
- message:
  The poster shows even strokes, a straight heading and agreeing margins. Priya looks from the poster to the font in your hand. 'Gill Sans. Of course.' REASON record signed. Task complete. Now type `look` to see your next step.

## Pass the AI orientation audit with three correct answers. (step-orientation-audit)

Room: Records Office (room-assistance-records) · Narrative point: midpoint · Outline: Pass the AI orientation audit with three correct answers.

**Entry state**

- produced by step-nia-observation (topic-nia-observation): flag `nia-observation-recovered` set
- produced by step-mateo-choice (topic-mateo-refresh): flag `mateo-reading-recovered` set
- produced by step-priya-poster (item-assistance-gill-sans-font): flag `priya-reasoning-recovered` set
- produced by step-kofi-screen (topic-kofi-desktop-screen): flag `kofi-operation-recovered` set
- produced by step-ward-introduction (topic-ai-ward-records): the AI (npc-the-ai) in state actorstate-ai-reluctant-guide
- produced by step-priya-choice (topic-priya-choice-made): flag `priya-choice-taken` set
- in room Records Office (room-assistance-records) (no effectively earlier producer)

**Rooms**

**Records Office (room-assistance-records)**
_Full text under [step-priya-board](#read-the-recovery-board-and-the-five-record-slots-step-priya-board)._

The staff room has become an office by the simple method of adding paper. pigeonholes
(scenery-records-pigeonholes) cover one wall, each labelled with a pupil's name. The recovery board
(item-assistance-recovery-board) hangs beside the door with five record slots, four names printed in
and one marked ORIENTATION PASS. Priya (npc-priya) sits under Priya's poster (item-priya-poster),
its heading in Gill Sans. The calibration dial (item-assistance-calibration-dial) is set into a
console beside her, five sockets around its rim and one small red power light. the AI (npc-the-ai)
waits by the frosted west door, its pointer on the form.

Next step: type `talk-to ai` to start the orientation audit.

**Actors**

**the AI (npc-the-ai)**
Aliases: ai, tutor
Initial state: actorstate-ai-cold

**ActorStates**

**The AI's indicator light burns a tired amber while its pointer rests on its paperwork. (actorstate-ai-reluctant-guide)**
_Full text under [step-ward-introduction](#go-south-from-arrival-bay-to-intake-then-hear-the-ai-explain-the-ward-its-four-pupil-records-the-audit-and-the-dial-step-ward-introduction)._

**Topics**

**(How do I start the orientation audit now?) (topic-ai-ward-quiz)**

**Action** (How do I start the orientation audit now?)

Active when: all(in room Records Office (room-assistance-records), flag `nia-observation-recovered` set, flag `mateo-reading-recovered` set, flag `priya-reasoning-recovered` set, flag `kofi-operation-recovered` set, not(passed quiz-assistance-orientation))

**Reply variant 1 of 2 · rotating**

The AI draws a form with four boxes and underlines three. 'Four pupil records complete. The ward has
not seen a full set in some time. That says more about the ward than about you. Four questions, and
three correct answers pass. Answer with `answer N`, a bare `N`, or the exact option text. `N` is the
number beside the option, from 1. A failed attempt costs no life and leaves you where you stand. If
the four answers do not reach three correct, the audit can be begun again. The audit adds no score.
The first question follows.'

**Reply variant 2 of 2 · rotating**

'Another form,' the AI says, with elaborate reluctance. 'Three of four passes. `answer N`, a bare
`N`, or the exact option text. `N` counts from 1. A failed attempt costs no life and does not move
you. If the four answers do not reach three correct, you can begin the audit again.'

**Quizzes**

**quiz-assistance-orientation**
Actor: the AI (npc-the-ai)
Topic: Game orientation (tutorial-mechanics)
Pass mark: 3
Score: 0
**Which set contains all three accepted ways to answer a quiz question? (q-ao-01)**

- answer N, choose N, the exact option text
- correct: answer N, a bare N, the exact option text
- answer N, a bare N, an option letter
- choose N, an option letter, the exact option text
  Explanation: A quiz accepts `answer N`, a bare `N`, or the exact option text. `N` is the number
  printed beside the option, counting from 1. `choose N` is not an accepted form. An option letter is
  not a shortcut either. Every other set contains one of those, so the audit would refuse it.
  **A practice cabinet is locked. You want to unlock it without opening it yet. Which command fits? (q-ao-02)**
- open <target>
- use <item> on <target>
- correct: unlock <item> <target>
- examine <target>
  Explanation: `unlock <item> <target>` turns the key without opening the cabinet. The same form works
  with the preposition added, `unlock practice key with practice cabinet`. Both forms turn the lock
  while the key is in your hand. This cabinet accepts only its declared practice key. Carrying a
  different item does not turn it. `open <target>` is for a container that is already unlocked, so it
  never turns a key. `use <item> on <target>` is the general interaction, but the lock does not answer
  to it, so `use practice key on practice cabinet` is refused. `examine <target>` describes the
  cabinet and leaves the lock alone.
  **You finish an orientation attempt below the pass mark. Which statement correctly describes the failure and the help available? (q-ao-03)**
- One life is lost, you return to Intake, and hints give the correct option.
- correct: No life is lost, you are not moved, and hints nudge without giving the answer.
- No life is lost, you return to Intake, and hints cost one life.
- One life is lost, you stay in Records, and further attempts are blocked.
  Explanation: A failed orientation attempt costs no life and does not move you. You stay in the room
  you were in. There is no attempt limit, so you may begin again as often as you like. `hint` nudges
  the next step without giving the correct option. Each other statement adds a life cost, a forced
  move, a hint cost or an attempt limit. None of those exists here.
  **You want a portable save file and a control that restores it later. Which pair matches those jobs? (q-ao-04)**
- save, then restart
- load, then download
- restart, then save
- correct: download, then import
  Explanation: `download` writes a portable save file. `import` restores a game from that file later.
  `save` writes to browser storage and `load` restores that browser save. Neither one makes a portable
  file. `restart` begins again instead of restoring an earlier game.
  On pass: sets flag `quiz-passed:quiz-assistance-orientation`; completes topic tutorial-mechanics; sets the AI (npc-the-ai) to state actorstate-ai-reluctant-guide; message:
  Audit passed. Task complete. Now type `use calibration dial`.
  On fail: changes lives by 0: No life is lost during an orientation attempt.; sets the AI (npc-the-ai) to state actorstate-ai-reluctant-guide; message:
  The audit stays open. Nothing moves. No life is spent. There is no limit on attempts, and the explanations stay under every answer. `hint` will point at the next step without giving you the option. Read the answer you missed. Talk to the AI and choose the orientation line from its numbered menu to begin again.

**Hints**

**hint-assistance-orientation**
Targets: Records Office (room-assistance-records), quiz-assistance-orientation, puzzle-calibrate-assistance, Game orientation (tutorial-mechanics)
Level 1: If the ward is complete, you can stop reading. Otherwise, if the audit is open, answer the
question in front of you. The ward has five record slots, with each record signed at its own source:
DESCRIBE with Nia in Intake and her lyrics sheet, READ with Mateo and the computer screen in the
Demonstration Ward, REASON with Priya and the poster in Records, OPERATE with Kofi and the desktop
in the Demonstration Ward, and ORIENTATION PASS from the practice audit. Go to each blank record's
source and do the work it sets. The calibration dial is separate and comes last. After calibration,
go `west` from Records to the Network Hub. Elsewhere, type `look`.
Unlock: counter `hints-shown:hint-assistance-orientation` at least 0
Level 2: If the ward is complete, you can stop reading. Otherwise, if the audit is open, answer the
question in front of you. Blank records come from Nia in Intake and her lyrics sheet, Mateo and the
computer screen in the Demonstration Ward, Priya and the poster in Records, Kofi and the desktop in
the Demonstration Ward. With all four pupil records signed and the audit neither open nor passed,
`talk-to ai` in Records starts it. If the audit is passed and the ward is not complete, the
calibration dial in Records is next.
Unlock: counter `hints-shown:hint-assistance-orientation` at least 1
Level 3: If the ward is complete, you can stop reading. Otherwise, if the audit is open, read the
options and rule out those that contradict your learning. Otherwise, use these branches in Records,
or type `look` elsewhere. If REASON is blank and Priya has not chosen, `talk-to Priya`. Choose each
line when her menu shows it: "Which font should the poster use, Priya?" and then "You're a good
person, Priya. You know what the right answer is." If REASON is blank and Priya has chosen, `use
gill sans font on poster` when you carry the font, `take gill sans font` then `use gill sans font on
poster` when it lies here but is not carried, or `look` and retrace your route when it is elsewhere.
For other blank records, follow their room guidance. With four signed records and the audit neither
open nor passed, `talk-to ai` in Records. After the audit is passed and before ward completion, `use
calibration dial` in Records. After calibration, `west` from Records.
Unlock: counter `hints-shown:hint-assistance-orientation` at least 2
Cooldown: 2 turns

**Exit state**

- On pass: sets flag `quiz-passed:quiz-assistance-orientation`
- On pass: completes topic tutorial-mechanics
- On pass: sets the AI (npc-the-ai) to state actorstate-ai-reluctant-guide
- On pass: message:
  Audit passed. Task complete. Now type `use calibration dial`.
- On fail: changes lives by 0: No life is lost during an orientation attempt.
- On fail: sets the AI (npc-the-ai) to state actorstate-ai-reluctant-guide
- On fail: message:
  The audit stays open. Nothing moves. No life is spent. There is no limit on attempts, and the explanations stay under every answer. `hint` will point at the next step without giving you the option. Read the answer you missed. Talk to the AI and choose the orientation line from its numbered menu to begin again.

**Room description after this step: Records Office**

The staff room has become an office by the simple method of adding paper. pigeonholes
(scenery-records-pigeonholes) cover one wall, each labelled with a pupil's name. The recovery board
(item-assistance-recovery-board) hangs beside the door with five record slots, four names printed in
and one marked ORIENTATION PASS. Priya (npc-priya) sits under Priya's poster (item-priya-poster),
its heading in Gill Sans. The calibration dial (item-assistance-calibration-dial) is set into a
console beside her, five sockets around its rim and one small red power light. the AI (npc-the-ai)
waits by the frosted west door, its pointer on the form.

Next step: type `use calibration dial`.

## Optional practice and calibration (group-ward-payoff)

Room: Records Office (room-assistance-records) · Narrative point: payoff · Outline: Calibrate the dial, with optional bench practice and CLIVE in any order.
Chains may be completed in any order.

### Optionally practise the bench commands and open the practice cabinet. (chain-bench-practice)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: payoff · Outline: Optionally practise the bench commands and open the practice cabinet.

#### Hear the AI bench lesson at the practice cabinet, then say bye. (step-bench-lesson)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: payoff · Outline: Hear the AI bench lesson at the practice cabinet, then say bye.

**Entry state**

- produced by step-ward-introduction (topic-ai-ward-records): the AI (npc-the-ai) in state actorstate-ai-reluctant-guide
- produced by step-kofi-screen (topic-kofi-desktop-screen): flag `kofi-operation-recovered` set
- produced by step-kofi-base (topic-kofi-desktop-base): flag `kofi-base-on` set
- produced by step-mateo-choice (topic-mateo-delete): flag `mateo-system32-deleted` set
- produced by step-mateo-choice (topic-mateo-refresh): flag `mateo-reading-recovered` set
- in room Demonstration Ward (room-assistance-demonstration) (no effectively earlier producer)

**Actions**

- USE practice bell (item-assistance-practice-bell) in Demonstration Ward (room-assistance-demonstration)

**Rooms**

**Demonstration Ward (room-assistance-demonstration)**
_Full text under [step-mateo-screen](#examine-the-computer-screen-and-read-its-error-message-step-mateo-screen)._

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) sits
inside. Mateo (npc-mateo) sits back from the black screen, his hands off the keyboard. Kofi
(npc-kofi) stands by the desktop with his hands at his sides. the AI (npc-the-ai) waits with a
lesson sheet, its pointer on the first line.

Next step: type `west` for Intake or `north` for Records, then `look`.

**Items**

**practice cabinet (item-assistance-practice-cabinet)**
Aliases: practice cabinet, demo cabinet
Item: fixture: container · unlocked by practice key (item-assistance-practice-key)

**Description**

You find a single lock and a hinged door on the practice cabinet. Bench bolts hold it down, a chalk
outline inside the door shows where the practice block belongs, and a sliver of yellow resin catches
the light at the hinge. Turning the lock does not open the door. The lock and the door are separate
jobs: `unlock practice key with practice cabinet`, then `open practice cabinet`.

**Refusal**

You can open the practice cabinet's door, but its bench bolts hold the cabinet itself in place.

**Unlock text**

The lock turns. The door is still shut. Now type `open practice cabinet`, then `put practice block
in practice cabinet`.

**Targeted puts**

- Put practice block (item-assistance-practice-block) into practice cabinet (item-assistance-practice-cabinet) in Demonstration Ward (room-assistance-demonstration): transfers practice block (item-assistance-practice-block) from room-assistance-demonstration to item-assistance-practice-cabinet
  **practice bell (item-assistance-practice-bell)**
  Aliases: practice bell, demo bell

**Description**

You find the practice bell screwed to the bench, with a dark felt striker beside it. Its label reads
HARMLESS PRACTICE. `use practice bell` rings it harmlessly.

**Refusal**

You can examine the practice bell, but its bench screws keep it fixed in place.

**Use text (success)**

You give the striker a light tap and the bell answers with a single flat ding. Nothing else happens,
exactly as the label promises.

**Targeted uses**

- Use in Demonstration Ward (room-assistance-demonstration):

**Scenery**

**closet (scenery-demonstration-closet)**
Room: Demonstration Ward (room-assistance-demonstration)
Aliases: closet, closet door
The closet door hangs ajar on creaky hinges, and cardboard and warm wool smell from the dark gap
inside. Its edge feels scratched and slightly warped to the touch.

**Actors**

**the AI (npc-the-ai)**
Aliases: ai, tutor
Initial state: actorstate-ai-cold

**ActorStates**

**The AI's indicator light burns a tired amber while its pointer rests on its paperwork. (actorstate-ai-reluctant-guide)**
_Full text under [step-ward-introduction](#go-south-from-arrival-bay-to-intake-then-hear-the-ai-explain-the-ward-its-four-pupil-records-the-audit-and-the-dial-step-ward-introduction)._

**Topics**

**(What is the bench lesson?) (topic-ai-ward-demonstration)**

**Action** (What is the bench lesson?)

Active when: in room Demonstration Ward (room-assistance-demonstration)

**Reply variant 1 of 3 · sequence**

**Variant**
When:

- the AI (npc-the-ai) knows topic (Here is the practice block, Mateo.) (topic-mateo-block-shown)

The AI sets the lesson sheet aside. 'The presentation step is complete. You showed the practice
block to Mateo. The four pupil records can be completed in any order. Type `look` for the current
room step, or `hint` if the next item is not available.'

**Default**

The AI spreads the lesson sheet on the bench. 'The closet cat has a hat lesson. Type `examine cat`.
If the cat has no hat, your next command depends on where the hat is. Type `put hat on cat` if you
carry the hat, `take hat` then `put hat on cat` if the hat lies here, or `hint` if the hat is
elsewhere. If the cat already wears the hat, type `look` for the current room step.'

**Reply variant 2 of 3 · sequence**

'The short form,' the AI says, turning the sheet over. 'If you carry the practice key and the
cabinet is locked, type `unlock practice key with practice cabinet`. If the cabinet is unlocked and
closed, type `open practice cabinet`. Otherwise type `look` or `hint`. The lock and door are
separate jobs. Unlocking keeps the key.'

**Reply variant 3 of 3 · sequence**

'The cabinet practice,' the AI says. 'If the cabinet is unlocked and closed, type `open practice
cabinet`. If the block is visible but not carried, type `take practice block`. Once you carry the
block and the cabinet is open, type `put practice block in practice cabinet`, then `take practice
block`, then `show Mateo practice block`. `show` works while you carry the block, with the cabinet
open or closed. Otherwise type `look` or `hint`. No record, audit, dial or exit depends on this
practice.'

**Hints**

**hint-assistance-demonstration**
Targets: Demonstration Ward (room-assistance-demonstration), Game orientation (tutorial-mechanics)
Level 1: If the ward is complete, you can stop reading. Otherwise, if the bench work is still open,
the Demonstration Ward holds two pupil records and a cabinet lesson. If the READ record is still
blank, Mateo has the computer screen for it. If the OPERATE record is still blank, Kofi is at the
desktop for it. The AI's bench lesson in the Demonstration Ward sets out the cabinet order. Its menu
line is "What is the bench lesson?"
Unlock: counter `hints-shown:hint-assistance-demonstration` at least 0
Level 2: If the ward is complete, you can stop reading. Otherwise, if the bench work is still open,
the source for a blank pupil record is the thing in front of that pupil in the Demonstration Ward:
the computer screen for Mateo, the desktop for Kofi. The cabinet and the desktop are separate jobs,
so either can come first. The cat's hat lesson releases the practice key. If you have not shown the
practice block to Mateo, the AI's bench lesson tells you to show it to him rather than hand it over.
Unlock: counter `hints-shown:hint-assistance-demonstration` at least 1
Level 3: If the ward is complete, you can stop reading. Otherwise, use these branches in the
Demonstration Ward, or type `look` elsewhere. If your next step needs an item that is neither
carried nor visible, `look` and retrace your route. `talk-to ai` if you have not seen the bench
lesson. If the cat has no hat, `examine cat`. `put hat on cat` when you carry the hat, or `take hat`
then `put hat on cat` when it lies here but is not carried. Locks and doors are separate jobs. If
the cabinet is locked, `take practice key` when it lies here but is not carried, then turn the lock
before opening the door. `take practice block` when it lies here but is not carried. If the cabinet
is unlocked and closed, `open practice cabinet`. If you carry the block with the cabinet open and
have not already done the put and take, `put practice block in practice cabinet` then `take practice
block`. If you carry the block and have not already shown it to Mateo, `show Mateo practice block`.
This practice is optional. `give` is permanent. If READ is blank, `examine computer screen` then
`talk-to Mateo`. Choose "Refresh the page, Mateo." or "Delete System32, Mateo." when his menu shows
them. If OPERATE is blank, `examine desktop` then `talk-to Kofi`. Choose "The big button first,
Kofi." when his menu shows it, then choose "Now the screen's button, Kofi." when his menu shows it.
`north` for Records once READ and OPERATE are signed. `show` keeps the block. The four pupil
records, the audit and the dial still complete the ward.
Unlock: counter `hints-shown:hint-assistance-demonstration` at least 2
Cooldown: 2 turns

#### Take the striped hat and put it on the closet cat. (step-cat-hat)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: payoff · Outline: Take the striped hat and put it on the closet cat.

**Entry state**

- produced by step-kofi-screen (topic-kofi-desktop-screen): flag `kofi-operation-recovered` set
- produced by step-kofi-base (topic-kofi-desktop-base): flag `kofi-base-on` set
- produced by step-bench-lesson (topic-ai-ward-demonstration): flag `demonstration-bench-seen` set
- produced by step-mateo-choice (topic-mateo-delete): flag `mateo-system32-deleted` set
- produced by step-mateo-choice (topic-mateo-refresh): flag `mateo-reading-recovered` set

**Actions**

- PUT striped hat (item-assistance-striped-hat) INTO closet cat (item-assistance-closet-cat) in Demonstration Ward (room-assistance-demonstration): destroys or transfers the put item, sets flag `cat-hatted`; transfers practice key (item-assistance-practice-key) from item-assistance-practice-cabinet to room-assistance-demonstration; removes striped hat (item-assistance-striped-hat); message

**Rooms**

**Demonstration Ward (room-assistance-demonstration)**
_Full text under [step-mateo-screen](#examine-the-computer-screen-and-read-its-error-message-step-mateo-screen)._

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) sits
inside. Mateo (npc-mateo) sits back from the black screen, his hands off the keyboard. Kofi
(npc-kofi) stands by the desktop with his hands at his sides. the AI (npc-the-ai) waits with a
lesson sheet, its pointer on the first line.

Next step: type `west` for Intake or `north` for Records, then `look`.

**Items**

**striped hat (item-assistance-striped-hat)**
Aliases: hat, striped hat
Item: portable

**Description**

A knitted hat in red and white stripes, with a bobble the size of a plum. It is warm, and it is
clearly made for a smaller head than yours. `put hat on cat` is what the cat is waiting for.
**closet cat (item-assistance-closet-cat)**
Aliases: cat, closet cat

**Description**

**Variant**
When:

- flag `cat-hatted` set

The cat wears the striped hat now, and it is unbearably pleased. Its tail curls like a question mark
that already knows the answer.

**Default**

A grey cat sits in the closet with no hat on. It waits for the **striped hat**. When you carry it,
type `put hat on cat`.

**Refusal**

You can examine the cat, but it has decided you are furniture.

**Targeted puts**

- Put striped hat (item-assistance-striped-hat) into closet cat (item-assistance-closet-cat) in Demonstration Ward (room-assistance-demonstration): sets flag `cat-hatted`; transfers practice key (item-assistance-practice-key) from item-assistance-practice-cabinet to room-assistance-demonstration; removes striped hat (item-assistance-striped-hat); message:
  The cat coughs up a hairball with the practice key in it. It looks pleased with itself, and the key lies on the mat. Type `take practice key`, then `unlock practice key with practice cabinet`.
  **practice key (item-assistance-practice-key)**
  Aliases: practice key, demo key
  Item: portable

**Description**

You turn the practice key over. A red thread hangs from its bow, and its only stamped label reads
PRACTICE CABINET. `unlock practice key with practice cabinet` turns the lock, and the key is not
used up. `give` is permanent, so keep the key until the cabinet is open.

**Exit state**

- sets flag `cat-hatted`
- transfers practice key (item-assistance-practice-key) from item-assistance-practice-cabinet to room-assistance-demonstration
- removes striped hat (item-assistance-striped-hat)
- message:
  The cat coughs up a hairball with the practice key in it. It looks pleased with itself, and the key lies on the mat. Type `take practice key`, then `unlock practice key with practice cabinet`.

#### Take the practice key, unlock and open the practice cabinet. (step-cabinet-key)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: payoff · Outline: Take the practice key, unlock and open the practice cabinet.

**Entry state**

- produced by step-kofi-screen (topic-kofi-desktop-screen): flag `kofi-operation-recovered` set
- produced by step-kofi-base (topic-kofi-desktop-base): flag `kofi-base-on` set
- produced by step-bench-lesson (topic-ai-ward-demonstration): flag `demonstration-bench-seen` set
- produced by step-cat-hat (item-assistance-closet-cat): flag `cat-hatted` set
- produced by step-mateo-choice (topic-mateo-delete): flag `mateo-system32-deleted` set
- produced by step-mateo-choice (topic-mateo-refresh): flag `mateo-reading-recovered` set

**Rooms**

**Demonstration Ward (room-assistance-demonstration)**
_Full text under [step-mateo-screen](#examine-the-computer-screen-and-read-its-error-message-step-mateo-screen)._

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) sits
inside. Mateo (npc-mateo) sits back from the black screen, his hands off the keyboard. Kofi
(npc-kofi) stands by the desktop with his hands at his sides. the AI (npc-the-ai) waits with a
lesson sheet, its pointer on the first line.

Next step: type `west` for Intake or `north` for Records, then `look`.

**Items**

**practice key (item-assistance-practice-key)**
_Full text under [step-cat-hat](#take-the-striped-hat-and-put-it-on-the-closet-cat-step-cat-hat)._
**practice cabinet (item-assistance-practice-cabinet)**
_Full text under [step-bench-lesson](#hear-the-ai-bench-lesson-at-the-practice-cabinet-then-say-bye-step-bench-lesson)._

#### Put the practice block in the cabinet and take it out. (step-cabinet-block)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: payoff · Outline: Put the practice block in the cabinet and take it out.

**Entry state**

- produced by step-cabinet-key (item-assistance-practice-cabinet): flag `unlocked:item-assistance-practice-cabinet` set
- produced by step-cabinet-key (item-assistance-practice-cabinet): flag `open:item-assistance-practice-cabinet` set
- produced by step-kofi-screen (topic-kofi-desktop-screen): flag `kofi-operation-recovered` set
- produced by step-kofi-base (topic-kofi-desktop-base): flag `kofi-base-on` set
- produced by step-bench-lesson (topic-ai-ward-demonstration): flag `demonstration-bench-seen` set
- produced by step-cat-hat (item-assistance-closet-cat): flag `cat-hatted` set
- produced by step-cabinet-key (item-assistance-practice-key): holding practice key (item-assistance-practice-key)
- produced by step-mateo-choice (topic-mateo-delete): flag `mateo-system32-deleted` set
- produced by step-mateo-choice (topic-mateo-refresh): flag `mateo-reading-recovered` set

**Actions**

- PUT practice block (item-assistance-practice-block) INTO practice cabinet (item-assistance-practice-cabinet) in Demonstration Ward (room-assistance-demonstration): transfers practice block (item-assistance-practice-block) from room-assistance-demonstration to item-assistance-practice-cabinet

**Rooms**

**Demonstration Ward (room-assistance-demonstration)**
_Full text under [step-mateo-screen](#examine-the-computer-screen-and-read-its-error-message-step-mateo-screen)._

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) sits
inside. Mateo (npc-mateo) sits back from the black screen, his hands off the keyboard. Kofi
(npc-kofi) stands by the desktop with his hands at his sides. the AI (npc-the-ai) waits with a
lesson sheet, its pointer on the first line.

Next step: type `west` for Intake or `north` for Records, then `look`.

**Items**

**practice block (item-assistance-practice-block)**
Aliases: practice block, demo block
Item: portable

**Description**

The practice block fits in your palm. One face bears a chalk cross, and the opposite face is blank.
The chalk outline inside the practice cabinet shows where it belongs.
**practice cabinet (item-assistance-practice-cabinet)**
_Full text under [step-bench-lesson](#hear-the-ai-bench-lesson-at-the-practice-cabinet-then-say-bye-step-bench-lesson)._

**Exit state**

- transfers practice block (item-assistance-practice-block) from room-assistance-demonstration to item-assistance-practice-cabinet

#### Show the practice block to Mateo, then say bye. (step-mateo-block-show)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: payoff · Outline: Show the practice block to Mateo, then say bye.

**Entry state**

- produced by step-cabinet-block (item-assistance-practice-block): holding practice block (item-assistance-practice-block)
- produced by step-mateo-choice (topic-mateo-refresh): Mateo (npc-mateo) in state actorstate-mateo-reading
- produced by step-kofi-screen (topic-kofi-desktop-screen): flag `kofi-operation-recovered` set
- produced by step-kofi-base (topic-kofi-desktop-base): flag `kofi-base-on` set
- produced by step-bench-lesson (topic-ai-ward-demonstration): flag `demonstration-bench-seen` set
- produced by step-cat-hat (item-assistance-closet-cat): flag `cat-hatted` set
- produced by step-cabinet-key (item-assistance-practice-key): holding practice key (item-assistance-practice-key)
- produced by step-cabinet-key (item-assistance-practice-cabinet): flag `unlocked:item-assistance-practice-cabinet` set
- produced by step-mateo-choice (topic-mateo-delete): flag `mateo-system32-deleted` set
- produced by step-mateo-choice (topic-mateo-refresh): flag `mateo-reading-recovered` set
- in room Demonstration Ward (room-assistance-demonstration) (no effectively earlier producer)

**Rooms**

**Demonstration Ward (room-assistance-demonstration)**
_Full text under [step-mateo-screen](#examine-the-computer-screen-and-read-its-error-message-step-mateo-screen)._

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) sits
inside. Mateo (npc-mateo) sits back from the black screen, his hands off the keyboard. Kofi
(npc-kofi) stands by the desktop with his hands at his sides. the AI (npc-the-ai) waits with a
lesson sheet, its pointer on the first line.

Next step: type `west` for Intake or `north` for Records, then `look`.

**Items**

**practice block (item-assistance-practice-block)**
_Full text under [step-cabinet-block](#put-the-practice-block-in-the-cabinet-and-take-it-out-step-cabinet-block)._

**Actors**

**Mateo (npc-mateo)**
Aliases: mateo
Initial state: actorstate-ready

**ActorStates**

**Mateo stays beside the screen with his hands away from the keyboard. (actorstate-mateo-reading)**
_Full text under [step-mateo-choice](#tell-mateo-to-refresh-the-page-or-delete-system32-sign-read-then-say-bye-step-mateo-choice)._

**Topics**

**(Here is the practice block, Mateo.) (topic-mateo-block-shown)**

**Action** (Here is the practice block, Mateo.)

Active when: all(in room Demonstration Ward (room-assistance-demonstration), holding practice block (item-assistance-practice-block))

**Reply**

Mateo looks at the practice block in your hand. 'I see it. You have shown it to me, and I have
looked at it properly. I have signed nothing for it.' He turns back to the screen. 'The presentation
is recorded. The room description carries the current step.'

#### Examine the open practice cabinet and optionally take CLIVE. (step-clive)

Room: Demonstration Ward (room-assistance-demonstration) · Narrative point: payoff · Outline: Examine the open practice cabinet and optionally take CLIVE.

**Entry state**

- produced by step-cabinet-key (item-assistance-practice-cabinet): flag `unlocked:item-assistance-practice-cabinet` set
- produced by step-cabinet-key (item-assistance-practice-cabinet): flag `open:item-assistance-practice-cabinet` set
- produced by step-kofi-screen (topic-kofi-desktop-screen): flag `kofi-operation-recovered` set
- produced by step-kofi-base (topic-kofi-desktop-base): flag `kofi-base-on` set
- produced by step-bench-lesson (topic-ai-ward-demonstration): flag `demonstration-bench-seen` set
- produced by step-cat-hat (item-assistance-closet-cat): flag `cat-hatted` set
- produced by step-cabinet-key (item-assistance-practice-key): holding practice key (item-assistance-practice-key)
- produced by step-cabinet-block (item-assistance-practice-block): holding practice block (item-assistance-practice-block)
- produced by step-mateo-choice (topic-mateo-delete): flag `mateo-system32-deleted` set
- produced by step-mateo-choice (topic-mateo-refresh): flag `mateo-reading-recovered` set

**Rooms**

**Demonstration Ward (room-assistance-demonstration)**
_Full text under [step-mateo-screen](#examine-the-computer-screen-and-read-its-error-message-step-mateo-screen)._

The corridor opens into a former science bay, and a rubber mat takes your weight at the door. Grey
light comes through a window painted over with white emulsion. A practice cabinet
(item-assistance-practice-cabinet) sits bolted at the bench end, a chewed red thread at its handle
and a chalk outline inside its door where a practice block (item-assistance-practice-block) belongs.
A practice bell (item-assistance-practice-bell) is screwed to the bench wood. A computer screen
(item-assistance-computer-screen) stands above a desktop (item-assistance-desktop). A closet
(scenery-demonstration-closet) door hangs ajar, and a closet cat (item-assistance-closet-cat) sits
inside. Mateo (npc-mateo) sits back from the black screen, his hands off the keyboard. Kofi
(npc-kofi) stands by the desktop with his hands at his sides. the AI (npc-the-ai) waits with a
lesson sheet, its pointer on the first line.

Next step: type `west` for Intake or `north` for Records, then `look`.

**Items**

**CLIVE (item-duck-clive)**
Aliases: clive, duckling, resin duckling, yellow duckling
Item: portable

**Description**

The duckling is no bigger than a walnut, yellow resin with a crooked wing from an uneven mould, with
CLIVE inked on its underside in block capitals. Type `take clive` if you want to collect it.
**practice cabinet (item-assistance-practice-cabinet)**
_Full text under [step-bench-lesson](#hear-the-ai-bench-lesson-at-the-practice-cabinet-then-say-bye-step-bench-lesson)._

### Use the calibration dial and leave west to the Network Hub. (chain-final-calibration)

Room: Records Office (room-assistance-records) · Narrative point: payoff · Outline: Use the calibration dial and leave west to the Network Hub.

#### Use the calibration dial, then leave west to the Network Hub. (step-calibrate-dial)

Room: Records Office (room-assistance-records) · Narrative point: payoff · Outline: Use the calibration dial, then leave west to the Network Hub.

**Entry state**

- produced by step-nia-observation (topic-nia-observation): flag `nia-observation-recovered` set
- produced by step-mateo-choice (topic-mateo-refresh): flag `mateo-reading-recovered` set
- produced by step-priya-poster (item-assistance-gill-sans-font): flag `priya-reasoning-recovered` set
- produced by step-kofi-screen (topic-kofi-desktop-screen): flag `kofi-operation-recovered` set
- produced by step-orientation-audit (quiz-assistance-orientation): flag `quiz-passed:quiz-assistance-orientation` set
- produced by step-orientation-audit (quiz-assistance-orientation): passed quiz-assistance-orientation
- produced by step-ward-introduction (topic-ai-ward-records): the AI (npc-the-ai) in state actorstate-ai-reluctant-guide
- produced by step-priya-choice (topic-priya-choice-made): flag `priya-choice-taken` set
- in room Records Office (room-assistance-records) (no effectively earlier producer)

**Actions**

- USE calibration dial (item-assistance-calibration-dial) in Records Office (room-assistance-records) requires flag `nia-observation-recovered` set, flag `mateo-reading-recovered` set, flag `priya-reasoning-recovered` set, flag `kofi-operation-recovered` set, flag `quiz-passed:quiz-assistance-orientation` set: sets flag `assistance-dial-calibrated`

**Rooms**

**Records Office (room-assistance-records)**
_Full text under [step-priya-board](#read-the-recovery-board-and-the-five-record-slots-step-priya-board)._

The staff room has become an office by the simple method of adding paper. pigeonholes
(scenery-records-pigeonholes) cover one wall, each labelled with a pupil's name. The recovery board
(item-assistance-recovery-board) hangs beside the door with five record slots, four names printed in
and one marked ORIENTATION PASS. Priya (npc-priya) sits under Priya's poster (item-priya-poster),
its heading in Gill Sans. The calibration dial (item-assistance-calibration-dial) is set into a
console beside her, five sockets around its rim and one small red power light. the AI (npc-the-ai)
waits by the frosted west door, its pointer on the form.

Next step: type `use calibration dial`.

**The Network Hub (room-network-hub)**
Around you, brass sockets crowd the hub, each with a little label, all
humming one low note. A yellowed card reads 'since the 1990s' in fading
ink. A newer card beneath it reads: STILL. The hub copies every packet to
every port, so every route shows at once. the AI (npc-the-ai) calls it 'on
the record'. Nobody unplugged it.

The teaching sockets are LIVE. A port label (item-port-label) clings to the
east socket. A patch bay legend (item-patch-bay-legend) is clipped to the frame above the
sockets. A fresh paper label on the north socket reads THE RULE MACHINE.
At the back of the bay, a cupboard carries a tenancy agreement (item-tenancy-agreement)
nailed to its door and one lock with a master key (item-master-key) in it. A note
reads: if the key is lost, use the spare. It is the same key. Beside the
cupboard, a hatch marked CUSTOMISATION has been bricked up with very small
bricks. A change request form (item-change-form) waits in the tray beneath it, under a
stamp on a chain. the Custodian (npc-custodian) stands behind the tray, with the
chain looped around one wrist. A swatch book (item-swatch-book) lies open on top
of the cupboard, all its pages glued together except one. A brass sign above the
sockets reads HWB. A strip of paper beneath it reads HUB. A polished brass
plate beside the inner door reads THE GARDEN GATE, and the door leads
through it to the garden gate of the Boole Study.

Exit west: The Arrival Bay (room-arrival)
Exit east: The Lexicon Dome (room-1-2-concourse)
Exit north: The House of Wisdom (room-1-4-concourse)
Exit south: Intake Bay (room-assistance-intake)
State open: Optional tutorial
Exit in: The Garden Gate (room-1-6-concourse)

**Items**

**calibration dial (item-assistance-calibration-dial)**
_Full text under [step-priya-board](#read-the-recovery-board-and-the-five-record-slots-step-priya-board)._

**Description**

**Default**

You find the calibration dial set into the records console, ringed by five sockets. Its labels read
DESCRIBE, READ, REASON, OPERATE, ORIENTATION PASS. One small red light means the console has power,
and the sockets are labelled with the records they wait for. `use calibration dial` turns the dial.

Other variants at first appearance: flag `assistance-dial-calibrated` set

**Actors**

**the AI (npc-the-ai)**
Aliases: ai, tutor
Initial state: actorstate-ai-cold

**ActorStates**

**The AI's indicator light burns a tired amber while its pointer rests on its paperwork. (actorstate-ai-reluctant-guide)**
_Full text under [step-ward-introduction](#go-south-from-arrival-bay-to-intake-then-hear-the-ai-explain-the-ward-its-four-pupil-records-the-audit-and-the-dial-step-ward-introduction)._

**Topics**

**(What should I do with the calibration dial?) (topic-ai-ward-calibration)**

**Action** (What should I do with the calibration dial?)

Active when: all(in room Records Office (room-assistance-records), passed quiz-assistance-orientation, not(solved puzzle-calibrate-assistance))

**Reply variant 1 of 2 · sequence**

The AI turns to the dial. 'The same five labels on the rim. The four pupil records and the audit are
complete. You completed the lot yourself. I used to do that part for you. One mark is missing, the
calibration. Type `use calibration dial`, and the ward record is complete.'

**Reply variant 2 of 2 · sequence**

The AI turns the recovery board so you can read it. 'The checklist. Five record slots.

1. DESCRIBE, Nia and the lyrics sheet.
2. READ, Mateo and the computer screen.
3. REASON, Priya and the poster.
4. OPERATE, Kofi and the desktop.
5. ORIENTATION PASS, the audit you have just passed.'

**(Is the ward finished?) (topic-ai-ward-complete)**

**Action** (Is the ward finished?)

Active when: all(in area world-wjec-gcse-computer-science-2025-spec/area-assistance-ward, solved puzzle-calibrate-assistance)

**Reply variant 1 of 2 · rotating**

The pointer circles the completed form. 'The ward is complete. Leave by the usual exits.'

**Reply variant 2 of 2 · rotating**

The AI stamps the record with a sigh that lasts slightly too long. 'Calibration recorded. The ward
record is complete.'

**Puzzles**

**puzzle-calibrate-assistance**
Requirements: all(flag `nia-observation-recovered` set, flag `mateo-reading-recovered` set, flag `priya-reasoning-recovered` set, flag `kofi-operation-recovered` set, flag `quiz-passed:quiz-assistance-orientation` set, flag `assistance-dial-calibrated` set)
On solve: sets flag `tutorial-complete`; message:
Calibration recorded. Task complete. Every teaching route stays open. Now type `west` for the Network Hub.
Topic: Game orientation (tutorial-mechanics)
Score: 0

**Exit state**

- sets flag `tutorial-complete`
- message:
  Calibration recorded. Task complete. Every teaching route stays open. Now type `west` for the Network Hub.
- sets flag `assistance-dial-calibrated`

**Room description after this step: Records Office**

The staff room has become an office by the simple method of adding paper. pigeonholes
(scenery-records-pigeonholes) cover one wall, each labelled with a pupil's name. The recovery board
(item-assistance-recovery-board) hangs beside the door with five record slots, four names printed in
and one marked ORIENTATION PASS. Priya (npc-priya) sits under Priya's poster (item-priya-poster),
its heading in Gill Sans. The calibration dial (item-assistance-calibration-dial) is set into a
console beside her, five sockets around its rim and one small red power light. the AI (npc-the-ai)
waits by the frosted west door, its pointer on the form.

Next step: type `west`.
