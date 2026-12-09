# First-steps guidance and command reference

A pupil arriving for the first time has to infer what to do from a story
paragraph, a generated exit line and a numbered menu. Children observed playing
the game did not know which command to type first, or that the menu was the way
to talk to anyone. The tutorial explains the game after the pupil has already
found it.

The goal is that every step of the first interactions, and of the Assistance
Ward, is spelled out on screen without the pupil having to enter a command to
discover it. Narrative depth gives way to that where the two compete.

## Principles

- The player sees the next step before needing it.
- One step per line.
- Commands are shown exactly as the parser accepts them.
- Guidance stays in the world's voice and adds no new mechanic.
- A guidance surface is truthful: it never offers a command the current state
  cannot accept.
- One owner per fact. The room block, the menu chrome, the command reference
  and `help` do not repeat each other.

## Content: room guidance blocks

### Style contract

- The block is the last element of the room description.
- The block is a Markdown bullet list. Consecutive plain lines collapse into one
  paragraph through the transcript renderer, so a list is the only reliable way
  to keep one step per line.
- Each bullet is one step, and one step is at most two commands. A longer run
  is split across bullets.
- The first step begins `Type`. A later step in the same sequence begins
  `Then type`. An independent alternative begins `Type`.
- Every command is inline code, exactly as the parser accepts it.
- When the next act is a menu pick, the bullet names the menu line by its label.
- No heading and no out-of-character label such as `What to do`.
- The block names the commands for the current round only, never the whole game.
- The user decided on 2026-12-08 that N10 becomes a guarded general
  allowance: the presumption stays against lists, but a list is used where it
  genuinely improves clarity, for example where the alternative is a
  comma-separated run or many very short sentences.

### Pinned samples

`room-arrival` (`docs/content/entry-interface/rooms.yaml`):

> You land on a floor that hums. The **attendance record** lies open on a
> lectern of coiled wire, a **mark** beside your name, and
> ${npc:npc-the-ai} reads it aloud in a flat voice. It has read that mark many
> times before. One paper finger taps the mark. It has a great deal to explain.
>
> - Type `talk-to ai` to meet the AI.
> - Then type `south` to start the tutorial.
> - Type `east` to skip the tutorial and go to the Network Hub.

`room-assistance-intake` (`docs/content/assistance-ward/rooms.yaml`):

> ${npc:npc-the-ai} holds a clipboard, a stamp already inked. ${npc:npc-nia}
> kneels by the waiting chairs, humming, one hand feeling under the seats. A
> folded ${item:item-assistance-lyrics-sheet} sits on the counter beside a brass
> ${item:item-assistance-tally-token}, and nine chairs face the notice. The
> radiator ticks. The notice reads INDEPENDENCE CLINIC. NO ASSISTANCE BEYOND
> THIS POINT.
>
> 'There you are,' says the AI. 'Four pupils asked me to do their work, and now
> they cannot do it without me. The ones I could not save went to `/dev/null`,
> the machine's bin. The ward exists to find out whether that can be undone.'
>
> - Type `talk-to ai` and choose "(What is this place and why am I here?)".
> - Then type `look`.
> - Then type `examine lyrics sheet` if the OBSERVE record is still blank.
> - Then type `talk-to Nia` and choose "(Did you find my song, Nia?)" if the
>   OBSERVE record is still blank.
> - Then type `east` once the OBSERVE record is signed.

`room-assistance-demonstration` (`docs/content/assistance-ward/rooms.yaml`),
block only:

> - Type `talk-to ai` and choose "(What is the bench lesson?)".
> - Then type `examine computer screen`.
> - Then type `talk-to Mateo` and choose "(Refresh the page, Mateo.)" or
>   "(Delete System32, Mateo.)" if the READ record is still blank.
> - Then type `examine desktop`.
> - Then type `talk-to Kofi` and choose "(The big button first, Kofi.)" if the
>   OPERATE record is still blank.
> - Then type `north` once the READ and OPERATE records are signed.

`room-assistance-records` (`docs/content/assistance-ward/rooms.yaml`), block
only:

> - Type `talk-to Priya` and choose "(Which font should the poster use,
>   Priya?)" if the REASON record is still blank.
> - Then type `take gill sans font` if you have not taken it.
> - Then type `use gill sans font on poster` once Priya has chosen and the
>   poster is still Calibri.
> - Then type `talk-to ai` and choose "(How do I start the orientation audit
>   now?)" once the four pupil records are signed and the audit has not been
>   passed.
> - Then type `west` once the ward is complete.

### Prose trim

| Room                            | Target                                                                 | Keeps                                                           |
| ------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------- |
| `room-arrival`                  | One scene paragraph of about 60 words, then the block                  | The attendance record, the mark and the AI's presence           |
| `room-assistance-intake`        | One scene paragraph and one AI speech, about 110 words, then the block | The cause, the `/dev/null` aside and every first-mention marker |
| `room-assistance-demonstration` | About 100 words, then the block                                        | Mateo, Kofi, the AI and the practice fixtures                   |
| `room-assistance-records`       | About 100 words, then the block                                        | Priya, the poster, the recovery board and the dial              |

Every trimmed room is below N8's 150–200 word range, so each card's
`authoring:` note records why a shorter passage serves the scene, as N8
requires. The intake also loses the `Nesaf` gloss and the wider speech.

### What must survive the trim

- The N11 signpost: what is wrong in the place and why it matters.
- A first-mention marker for every interactable, in a physical clause.
- The ward's tutorial cue.
- The `/dev/null` aside, stated once.
- The AI's own voice.

### Dialogue

- A lesson response ends on the next exact command. Where there are several
  steps, the commands are a bullet list at the end of the response.
- Chunk every step to at most two commands. Split a longer run across bullets.
- The tutorial exception scope covers the arrival interface and the ward's
  lesson topics. The arrival half is `room-arrival`'s `topic-ai-why-here`,
  pinned in `entry-interface/npcs.yaml` `authoring.conventions`. The ward half
  is pinned in `assistance-ward/npcs.yaml` `authoring.conventions`, now
  including `topic-ai-ward-records`. The `docs` agent updates the scoped
  controls tutorial exception in `npcs.md` and `narrative-principles.md` in
  the same slice. Outside the scope, do not add command lists:
  `topic-ai-ward-quiz-gate`, `topic-ai-ward-complete`, every pupil recovery
  topic and every default keep the prose pointer, and a default points at the
  authorised menu line. `topic-ai-default` is a global catch-all, not an
  arrival topic, so it is not in the scope.
- A pupil lost at the first screen is the worse outcome. Where a hard reading
  of a dialogue rule would hide the next command from a first-time player, the
  onboarding surfaces name it.
- Every prompt stays authored. The numbered menu label is derived from it, so a
  prompt is never deleted to remove a transcript line.
- Keep one takeaway per reply (A4). A command list is the takeaway, not a
  second topic.

Required handovers in authorised lesson topics:

| Topic                         | Ends with                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------------- |
| `topic-ai-why-here` (arrival) | `south` to start the tutorial, or `east` for the Network Hub                                      |
| `topic-ai-ward-records`       | the Intake bullets below                                                                          |
| `topic-ai-ward-intake`        | `examine lyrics sheet`                                                                            |
| `topic-ai-ward-conversation`  | `talk-to Nia` and choose "(Did you find my song, Nia?)"                                           |
| `topic-ai-ward-hints`         | `hint`                                                                                            |
| `topic-ai-ward-demonstration` | the cabinet bullets below and `examine computer screen` on response 1, then `north` on response 3 |
| `topic-ai-ward-quiz`          | the answer forms, then the first question                                                         |
| `topic-ai-ward-calibration`   | `use calibration dial`                                                                            |

`topic-ai-ward-demonstration` ends its cabinet response with these bullets:

> - Type `examine cat`.
> - Then type `take hat`, then `put hat on cat`.
> - Then type `take practice key`, then `unlock practice key with practice cabinet`.
> - Then type `open practice cabinet`, then `put practice block in practice cabinet`.
> - Then type `take practice block`, then `close practice cabinet`.
> - Then type `show Mateo practice block`.
> - Then type `examine computer screen`.

`topic-ai-ward-records` (Intake) ends with the restored command list:

> The AI lays its pointer on the clipboard. 'This is the Assistance Ward. Four
> records, one audit and one dial complete it. Start with OBSERVE.'
>
> - Type `look`.
> - Then type `examine lyrics sheet`.
> - Then type `talk-to Nia` and choose "(Did you find my song, Nia?)".

The AI line is the immediate handover and the room block is the persistent
checklist, so the two echo on purpose.

## Content: tutorial interaction map

The map is the required walk through the tutorial. Every step is at most two
commands, and every step has an instruction owner. The chain rule: the output
of a step names the next step, or the room block owns it. The block is printed
with the room and again on every `look`, so a missed line can always be found.
Where a row names two surfaces, the AI line is the immediate handover and the
block is the persistent owner. The echo is deliberate.

Instruction owners:

1. The room block in the room description. It carries the room's ordered
   checklist and is the fallback owner for every step in the room.
2. An authorised AI lesson response. It carries the next chunk after an act.
3. An item detail. It carries the commands for that item.
4. The hint ladder. It carries the exact sequence when the player is lost.

A pupil recovery response is outside the exception scope, so it ends with a
prose pointer, never a command list.

### Arrival

| Step | The player types | Told by                                | Hands over                      |
| ---- | ---------------- | -------------------------------------- | ------------------------------- |
| AR1  | `talk-to ai`     | block bullet 1                         | the AI's premise and route line |
| AR2  | `south`          | block bullet 2 and the AI's route line | the Intake block                |

### Intake Bay

| Step | The player types                                                    | Told by                               | Hands over                             |
| ---- | ------------------------------------------------------------------- | ------------------------------------- | -------------------------------------- |
| IN1  | `talk-to ai`, then choose "(What is this place and why am I here?)" | block bullet 1 and the AI's ward map  | the ward map and the counter list      |
| IN2  | `look`                                                              | block bullet 2                        | the room description reprinted         |
| IN3  | `examine lyrics sheet`                                              | block bullet 3                        | the lyrics detail, which points to Nia |
| IN4  | `talk-to Nia`, then choose "(Did you find my song, Nia?)"           | block bullet 4                        | the OBSERVE record                     |
| IN5  | `east`                                                              | block bullet 5 and Nia's closing line | the Demonstration block                |

### Demonstration Ward

| Step | The player types                                                                         | Told by                  | Hands over                                                               |
| ---- | ---------------------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------------ |
| DW1  | `talk-to ai`, then choose "(What is the bench lesson?)"                                  | block bullet 1           | the cabinet practice                                                     |
| DW2  | `examine cat`                                                                            | lesson response 1        | the bare cat                                                             |
| DW3  | `take hat`, then `put hat on cat`                                                        | lesson response 1        | the hatted cat and the key                                               |
| DW4  | `take practice key`, then `unlock practice key with practice cabinet`                    | lesson response 1        | the cabinet unlocked                                                     |
| DW5  | `open practice cabinet`, then `put practice block in practice cabinet`                   | lesson response 1        | the cabinet contents revealed                                            |
| DW6  | `take practice block`, then `close practice cabinet`                                     | lesson response 1        | the block in hand                                                        |
| DW7  | `show Mateo practice block`                                                              | lesson response 1        | the presentation beat                                                    |
| DW8  | `examine computer screen`                                                                | block bullet 2           | the error message                                                        |
| DW9  | `talk-to Mateo`, then choose "(Refresh the page, Mateo.)" or "(Delete System32, Mateo.)" | block bullet 3           | the READ record, and on the delete branch the AI's sadistic-streak topic |
| DW10 | `examine desktop`                                                                        | block bullet 4           | the two buttons                                                          |
| DW11 | `talk-to Kofi`, then choose "(The big button first, Kofi.)"                              | block bullet 5           | the fan spinning                                                         |
| DW12 | choose "(Now the screen's button, Kofi.)"                                                | Kofi's response and menu | the OPERATE record                                                       |
| DW13 | `north`                                                                                  | block bullet 6           | the Records block                                                        |

### Records Office

| Step | The player types                                                          | Told by                              | Hands over                              |
| ---- | ------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------- |
| RO1  | `talk-to Priya`, then choose "(Which font should the poster use, Priya?)" | block bullet 1                       | Priya's font menu                       |
| RO2  | choose "You're a good person, Priya. You know what the right answer is."  | Priya's response and menu            | the Gill Sans font on the desk          |
| RO3  | `take gill sans font`                                                     | block bullet 2                       | the font in your inventory              |
| RO4  | `use gill sans font on poster`                                            | block bullet 3                       | the REASON record and a restored poster |
| RO5  | `talk-to ai`, then choose "(How do I start the orientation audit now?)"   | block bullet 4                       | the audit's first question              |
| RO6  | `answer N` or a bare `N` for each question                                | the audit panel                      | the pass or fail message                |
| RO7  | `use calibration dial`                                                    | the pass message and the dial detail | the ward complete message               |
| RO8  | `west`                                                                    | block bullet 5                       | the Network Hub                         |

### The command chain in order

The required steps, in the order a player meets them. Each is named by the line
before it, or by the room block, which is printed on entry and again on `look`.
The level-3 hint for the room repeats the full chain.

| Step | Command                                                                             | Named by                                       |
| ---- | ----------------------------------------------------------------------------------- | ---------------------------------------------- |
| 1    | `talk-to ai` (arrival)                                                              | arrival block bullet 1                         |
| 2    | `south`                                                                             | arrival block bullet 2 and the AI's route line |
| 3    | `talk-to ai`, choose "(What is this place and why am I here?)"                      | intake block bullet 1                          |
| 4    | `look`                                                                              | the AI's ward line                             |
| 5    | `examine lyrics sheet`                                                              | the AI's ward line                             |
| 6    | `talk-to Nia`, choose "(Did you find my song, Nia?)"                                | the AI's ward line                             |
| 7    | `east`                                                                              | intake block bullet 5 and Nia's closing line   |
| 8    | `talk-to ai`, choose "(What is the bench lesson?)"                                  | demonstration block bullet 1                   |
| 9    | `examine cat`                                                                       | lesson response 1                              |
| 10   | `take hat`, then `put hat on cat`                                                   | lesson response 1                              |
| 11   | `take practice key`, then `unlock practice key with practice cabinet`               | the cat message, then lesson response 1        |
| 12   | `open practice cabinet`, then `put practice block in practice cabinet`              | lesson response 1                              |
| 13   | `take practice block`, then `close practice cabinet`                                | lesson response 1                              |
| 14   | `show Mateo practice block`                                                         | lesson response 1                              |
| 15   | `examine computer screen`                                                           | lesson response 1                              |
| 16   | `talk-to Mateo`, choose "(Refresh the page, Mateo.)" or "(Delete System32, Mateo.)" | the screen detail, then Mateo's menu           |
| 17   | `examine desktop`                                                                   | demonstration block bullet 4                   |
| 18   | `talk-to Kofi`, choose "(The big button first, Kofi.)"                              | demonstration block bullet 5                   |
| 19   | choose "(Now the screen's button, Kofi.)"                                           | Kofi's response and menu                       |
| 20   | `north`                                                                             | demonstration block bullet 6                   |
| 21   | `talk-to Priya`, choose "(Which font should the poster use, Priya?)"                | records block bullet 1                         |
| 22   | choose "You're a good person, Priya. You know what the right answer is."            | Priya's menu                                   |
| 23   | `take gill sans font`                                                               | records block bullet 2                         |
| 24   | `use gill sans font on poster`                                                      | records block bullet 3                         |
| 25   | `talk-to ai`, choose "(How do I start the orientation audit now?)"                  | records block bullet 4                         |
| 26   | `answer N`, a bare `N`, or the exact option text for each audit question            | the audit panel                                |
| 27   | `use calibration dial`                                                              | the quiz pass message                          |
| 28   | `west`                                                                              | the puzzle message and records block bullet 5  |

Handover fixes required by this chain:

- The computer screen detail names Mateo's two replies.
- The quiz pass message ends with `use calibration dial`.
- The puzzle solve message ends with `west`.
- The remaining block-owned steps (7, 17, 18, 20 to 25 and 28) are on screen
  with the room, and every one is repeated in its room's level-3 hint.

### Optional and reference interactions

- Intake carrying practice: `take tally token`, `inventory`, `drop tally token`.
  The AI's look-and-carry lesson names them. No record depends on the token.
- `bye` ends a conversation in place. Leaving the room for another also ends it
  (`npcs.md` T3), so the map never requires `bye`.
- `hint`, `help`, `score`, `inventory` and `look` work throughout.
- Demonstration extras: `take clive` after the cabinet opens, `use practice
bell` and `give Mateo practice block`. `show` is the required presentation,
  and `give` is permanent and optional.
- Saves, loads, download and import are UI actions on the Saves tab and are not
  in this sequence.

### Item details

| Item               | Must name                                                                                                                                       |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `lyrics sheet`     | the song title and artist, and that Nia can sign OBSERVE when asked                                                                             |
| `computer screen`  | "Something went wrong. Please refresh the page to reload." and the two replies, refresh or delete System32                                      |
| `practice key`     | `unlock practice key with practice cabinet`; `show` is safe and keeps the key; `give` is permanent                                              |
| `practice cabinet` | `unlock practice key with practice cabinet`, then `open practice cabinet`; the lock and the door are separate jobs                              |
| `practice block`   | `put practice block in practice cabinet`, `take practice block`, `show Mateo practice block` keeps it, `give Mateo practice block` is permanent |
| `desktop`          | the base unit button and the screen button, and that the base comes first                                                                       |
| `cat`              | that it has no hat, and that `put hat on cat` is what it is waiting for                                                                         |
| `hat`              | `put hat on cat`                                                                                                                                |
| `poster`           | that it is Calibri, the default font, until the font is applied, and that `use gill sans font on poster` makes it Gill Sans                     |
| `gill sans font`   | `use gill sans font on poster`; the blocked reply while Priya has not chosen                                                                    |
| `recovery board`   | the five records and that all five are required before the dial calibrates                                                                      |
| `calibration dial` | `use calibration dial`; the blocked reply names which records are still missing                                                                 |

Each detail names its commands in the order the player needs them, and no
detail names a command that is not available in that room.

### Coverage of the command surface

| Function                       | Where the sequence covers it               |
| ------------------------------ | ------------------------------------------ |
| Movement                       | IN5, DW13, RO8, and the location line      |
| Look and examine               | IN2, IN3, DW2, DW8, DW10                   |
| Take, put, show, authored put  | DW3 to DW7, RO3                            |
| Unlock, open, close            | DW4 to DW6                                 |
| Read a screen and self-correct | DW8 to DW9                                 |
| Operate a two-switch machine   | DW10 to DW12                               |
| Use an item                    | RO7, plus the optional `use practice bell` |
| Talk and menu pick             | every `talk-to` step                       |
| Quiz answer forms              | RO6 and `topic-ai-ward-answers`            |
| Hint, help, score              | `topic-ai-ward-hints` and `help`           |
| Failure and restart            | `topic-ai-ward-failure`                    |
| Drop and inventory             | optional token practice                    |
| Give                           | optional at DW7                            |
| Bye                            | menu chrome                                |
| Saves and loads                | Saves tab, by decision                     |
| Use on target                  | RO4, the Priya poster beat                 |

### Hints

Level 3 of each room ladder is the exact sequence. Levels 1 and 2 keep their
current jobs: name the stalled step, then point at the clue. No level names a
quiz answer.

| Ladder                          | Level 3 carries                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hint-assistance-intake`        | `talk-to ai` and choose "(What is this place and why am I here?)"; `look`; `examine lyrics sheet`; `talk-to Nia` and choose "(Did you find my song, Nia?)"; `east` once OBSERVE is signed                                                                                                                                                                                                                                                                                                                                                                                  |
| `hint-assistance-demonstration` | `talk-to ai` and choose "(What is the bench lesson?)"; `examine cat`; `take hat`; `put hat on cat`; `take practice key`; `unlock practice key with practice cabinet`; `open practice cabinet`; `put practice block in practice cabinet`; `take practice block`; `close practice cabinet`; `show Mateo practice block`; `examine computer screen`; `talk-to Mateo` and choose "(Refresh the page, Mateo.)" or "(Delete System32, Mateo.)"; `examine desktop`; `talk-to Kofi` and choose "(The big button first, Kofi.)"; choose "(Now the screen's button, Kofi.)"; `north` |
| `hint-assistance-orientation`   | `talk-to Priya` and choose "(Which font should the poster use, Priya?)"; choose "You're a good person, Priya. You know what the right answer is."; `take gill sans font`; `use gill sans font on poster`; `talk-to ai` and choose "(How do I start the orientation audit now?)"; `answer N`, a bare `N`, or the exact option text for each question; `use calibration dial`; `west` to leave                                                                                                                                                                               |

Each level 3 keeps its completion guard and its conditional branches. The
table is shorthand: the hint prose is one sentence per step, with no
semicolons (narrative-principles prime directive), and each step is at most two
commands.

### Decided: saves are not taught

The Saves tab exposes save, load, slot, download and import controls, so no
tutorial step depends on them. `topic-ai-ward-save` stays available as a
reference topic and `q-ao-04` still retrieves it. Retiring either is a separate
card decision.

### Designed: the Priya poster beat for `use <item> on <target>`

This replaces the audit-card exchange. Priya is stuck between Comic Sans and
Gill Sans and would normally ask the AI, which refuses. The player picks the
flattery line, Priya chooses Gill Sans and offers the font, and the player
applies it to the poster.

- New items (proposed, D2): `item-priya-poster`, fixed in
  `room-assistance-records`, and `item-assistance-gill-sans-font`, portable,
  starting on the records desk. The poster's description is conditional on
  `priya-poster-gill-sans`.
- The poster's default text says it is set in Calibri, the default font, the
  one every form in the building wears. The flag text is the confirmatory
  prompt: the poster now looks excellent, just like Priya's font choice.
- `topic-priya-choice-start`, prompt "(Which font should the poster use,
  Priya?)", enters the sticky `node-priya-choice`.
- `topic-priya-choice-made`, prompt "You're a good person, Priya. You know what
  the right answer is.", answers with the pinned reply, sets
  `priya-choice-taken` and exits the node.
- The font carries the targeted row:
  `targetId: item-priya-poster`, `roomId: room-assistance-records`,
  `requires: [priya-choice-taken]`, effects: set `priya-poster-gill-sans`, set
  `priya-reasoning-recovered`, set Priya's reasoning state, and print the
  success message. The seam is `targetedUses` on the item card
  (`application-and-ui.md` §5.1, `areas.md` §7).
- A use before Priya has chosen must answer with the font's `useText.blocked`.
  The current seam returns no text when `requires` is unmet, which also breaks
  N5, so code-lead must make the blocked text speak or the row must gate
  another way. The plan does not claim the seam is sufficient.

Pinned poster text:

> Before: "A poster hangs above the desk. Its heading is set in Calibri, the
> default font, the one every form in the building wears. It is perfectly
> legible and has no opinions."
>
> After: "The poster is set in Gill Sans now. The heading sits straight, the
> margins agree, and the wall looks excellent, just like Priya's font choice."

Decided: the poster starts in Calibri, and Gill Sans is the only allowed
choice. Comic Sans is never on the poster.

The audit card retires. Its references move: the Records room prose, Priya's
profile and beats, `topic-ai-ward-quiz-gate`, the recovery board, the dial's
blocked text, all three hint ladders, the `puzzles.yaml` authoring note and the
walkthrough's C2 beat.

Pinned exchange:

> Priya: "I have been staring at that poster for an hour. Comic Sans or Gill
> Sans. The AI would pick in a second, and it will not."
>
> Player line: "You're a good person, Priya. You know what the right answer
> is."
>
> Priya: "You're right. Good people never use Comic Sans. I choose Gill Sans.
> Gill Sans keeps its strokes even, and this heading has to read from the back
> of the queue." She slides the font across the desk. "Use it on the poster,
> before I change my mind."

The player line is kept verbatim from the brief, with the vocative comma and
stage business left to the writer. The design review found that a REASON record
signed by an item use with no spoken reason fails PCK-TEACH. Priya therefore
states one checkable reason after the choice, tied to the poster, and the
poster use confirms it. The recovered default repeats the reason.

### Designed: the pupil task refresh

The sequence and the four skills stay. Priya's poster beat is unchanged. Each
task keeps its recovery flag. New item, flag and topic IDs are proposed (D2).

#### Nia, OBSERVE: the missing lyrics

- Nia wants the lyrics of her favourite song and would ask the AI to find
  them. The AI refuses.
- `item-assistance-lyrics-sheet` (proposed, D2) lies in `room-assistance-intake`, in plain
  sight on the counter. The player examines it and finds the lyrics of "Never
  Gonna Give You Up" by Rick Astley.
- The sheet identifies the song and carries the first two chorus lines only:
  "Never gonna give you up" and "Never gonna let you down". The rest is
  copyrighted and is not reproduced.
- Nia's recovery topic, prompt "(Did you find my song, Nia?)", is active while
  `nia-observation-recovered` is false. It sets the flag and signs OBSERVE.
  The examine is the guided route, not a gate.
- `item-assistance-observation-card` retires.

#### Mateo, READ: the computer screen

- Mateo stares at `item-assistance-computer-screen` (proposed, D2) in
  `room-assistance-demonstration` and would ask the AI. The AI refuses to look
  for him.
- `examine computer screen` shows: "Something went wrong. Please refresh the
  page to reload."
- Mateo's menu offers two lines:
  - "(Refresh the page, Mateo.)" He refreshes it, the screen clears, he is
    happy, and a success message prints.
  - "(Delete System32, Mateo.)" He deletes it, the screen goes black, and he
    is upset. This sets `mateo-system32-deleted`.
- Either line sets `mateo-reading-recovered`, so either wins. The System32 flag
  also unlocks `topic-ai-sadistic-streak` on the AI, prompt "(I broke Mateo's
  computer.)", response: "I see you have a sadistic streak. I like you
  already."
- The screen's description is conditional on `mateo-system32-deleted`.
- The practice cabinet stays as the AI's container practice. The instruction
  card retires and the AI lesson carries its steps.

#### Kofi, OPERATE: the desktop

- Kofi has only used tablets and laptops. `item-assistance-desktop` (proposed,
  D2) in the
  Demonstration Ward has a button on the base unit and a button on the screen.
- `examine desktop` names both buttons and says the screen is dark.
- Kofi's node offers "(The big button first, Kofi.)" then "(Now the screen's
  button, Kofi.)". The first spins the fan and leaves the screen dark. The
  second lights it and signs OPERATE.
- `node-kofi-desktop` is sticky, with the two-step reason in `authoring.note`
  (T3). The base line sets `kofi-base-on`, and the screen line is active only
  then. Picking the screen first answers that it is dark and signs nothing.
  The screen line sets `kofi-desktop-on` and signs OPERATE.
- `item-assistance-practice-crank` retires. The crank's two chalk marks become
  the fan and the screen light.

#### The closet cat, `targetedPut`: hat, hairball, key

The Demonstration Ward's closet holds a cat with no hat. This is the ward's
authored `put <item> into <target>` lesson, so players meet the form before the
rubbish-chute in `1-6-logical-operators`, whose card-owned `targetedPuts` row
destroys the Comic Sans cartridge.

- New items (proposed, D2): `item-assistance-closet-cat`, fixed, and
  `item-assistance-striped-hat`, portable.
- `examine cat` shows a cat with no hat. The hat hangs in the closet.
- `put hat on cat` matches the cat's `targetedPuts` row: `itemId:
item-assistance-striped-hat`, `roomId: room-assistance-demonstration`,
  effects: set `cat-hatted`, remove the hat from play, and print the
  message. `on` is a put preposition (`src/application/commandResolution.ts`).
- The message: the cat coughs up a hairball with the practice key in it. The
  practice key is takeable only after that.
- `cat-hatted` is permanent. The cat is never openable, and it must not own
  the key as a fixture: a fixture that owns an item is openable, which would
  reveal the key early.
- The cat's description is conditional on `cat-hatted`: bare before, wearing
  the hat and unbearably pleased after.
- The practice key keeps its cabinet job. The cabinet, the block practice,
  CLIVE inside it and the quiz's unlock/open question are unchanged.
- The command reference should offer the authored pair when the cat row is
  live, not only a container pair.
- The mechanism that hides the key until the put is the writer's proposal, and
  it must meet the constraints above. It is reviewed with the card.

#### References that move

The retired objects are the audit card, the observation card, the instruction
card and the practice crank. Their references move in the same batch:

- The Records room prose, the four pupil actor states
  (`actorstate-nia-observant`, `actorstate-mateo-reading`,
  `actorstate-priya-reasoning`, `actorstate-kofi-cycling`) and their
  recovered-default prompts and responses.
- Priya's default choice and reason lines, and `topic-priya-choice-reason`.
  The reason topic retires, so `priya-reasoning-recovered` has one producer,
  the poster use.
- `topic-ai-ward-quiz-gate`, the recovery board, the dial's blocked text, all
  three hint ladders, the `puzzles.yaml` authoring note and the walkthrough C2
  beats.
- The `tutorial-mechanics` evidence is rewritten for the refreshed scenes.

## UI: menu chrome

`ConversationPanel` (`src/ui/ConversationPanel.ts`) gains one hint paragraph
after the numbered options, inside the panel and outside the list.

When the command reference panel ships, the chrome carries one line and the
panel carries the rest:

```text
Type a number and press Enter, or click a line.
```

Until the panel ships, the chrome carries all three:

```text
Type a number and press Enter, or click a line.
Type `bye` to end the conversation.
Type `look` to see the room again.
```

Rules:

- Hidden when no conversation is open. The panel itself is hidden then.
- Hidden while a quiz is active, because the menu is suppressed and a bare
  number is then an answer.
- Plain UI text, not game prose. `bye` and `look` are `<code>` elements built by
  the UI, not Markdown from content.
- No live region. The hint does not announce on every menu change.

## UI: bracketed prompt

`topic-suggested` is emitted when a topic is selected, carrying that topic's
prompt. `OutputLog` currently renders it as the parenthesised line directly
above the menu. The menu label is derived separately from `activeTopicsFor`, so
the transcript line is not needed for the menu to work.

Decision: stop rendering `topic-suggested` in the transcript.

- `src/ui/formatEvent.ts` returns no line for the event.
- `src/application/Game.ts` keeps observing it for `conversationPrompt`
  bookkeeping.
- `ConversationView.prompt` stays in the view data for metadata.
- The prompt stays authored and required (T6).
- Update the tests that pin the line.
- Documentation changes: `application-and-ui.md` §6.1 and §7.2, and `npcs.md`
  T6 and §4, where the prompt is described as the transcript suggestion as well
  as the menu label. That is a rule change owned by the user and written by the
  `docs` agent.

Consequence to record: the transcript no longer shows the question an answer
belongs to. The accepted trade is a cleaner screen for a first-time player. A
later option, if re-reading proves hard, is to render the selected prompt before
the response as the player's line rather than as a suggestion above the menu.

## UI: command reference

### Placement

- A new `CommandReferencePanel` (`src/ui/CommandReferencePanel.ts`) sits in the
  `aside` below `ScorePanel` on the Game tab (`application-and-ui.md` §7.1).
- Hidden on the Help tab, which hides the whole aside.
- Hidden on the Saves tab, which shows the save controls instead. The TabBar
  callback toggles the panel `hidden` exactly as it does `ScorePanel`.
- On a narrow viewport the workspace stacks and the aside falls below the game.
  The reference must stay visible without scrolling past the transcript. Pinned
  mechanism: a `matchMedia('(max-width: 48rem)')` listener in `GameWindow` moves
  the single mounted panel between the `aside` (wide) and `main`, after the
  terminal (narrow). Moving the mounted node keeps the create-once rule
  (`application-and-ui.md` §7.1); CSS owns the rest.

### Data

The panel reads a new optional `commandReference` field on `GameViewData`,
built by `Game.getViewData()` from current state, never from the event stream.
It never computes entries, resolves names or submits a command itself; phase-two
buttons only fill the terminal input.

```ts
export interface CommandReferenceEntry {
  readonly command: string;
  readonly description: string;
}

export interface CommandReferenceGroup {
  readonly heading: string;
  readonly entries: readonly CommandReferenceEntry[];
}
```

Entries are target-specific. A bare verb is never offered.

| Context        | Entries                                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Conversation   | `1-<n>` select a line, `bye` end the conversation, `look` see the room                                                                                       |
| Quiz           | a bare `1-<n>` or `answer <n>` answers the current question; the topic menu is suppressed then                                                               |
| Room           | `look`, `inventory`, `help`                                                                                                                                  |
| Visible actor  | `talk-to <name>`                                                                                                                                             |
| Visible item   | `examine <name>`, plus `take <name>` when portable, not carried and not take-blocked, `open`/`close <name>` when openable, `use <name>` when it has use text |
| Carried item   | `drop <name>`                                                                                                                                                |
| Container pair | `put <item> in <container>` only when exactly one carried item and one open container make the command real and the put gates allow it                       |

- Cap the list at six entries, then `Type help for more.`
- Group headings are short: `Talking`, `Here`, `Carrying`.
- Visibility and ownership come from the same single-owner core predicates the
  parser and handlers use, never re-derived from definition fields in the view
  layer: `itemVisibility.visibleInRoom(state, bundle)` and
  `itemVisibility.ownerOf(state, itemId)` for items
  (`src/core/commands/ItemVisibility.ts`, the seam `NameResolver.ts` uses),
  `state.npcs[actor.id]` for actors, `state.player.inventory` for carried
  items. `visibleInRoom` includes the inventory, so the `take <name>` entry is
  offered only for a visible item whose `ownerOf` is not `player` (`takeGate`
  refuses an already-carried item). Take eligibility also passes
  `takeInteraction({ kind: 'take', itemId }, context)`
  (`src/core/commands/InteractionRules.ts`): when it returns `blocked` — a
  claimed group flag, for example the second dish of the one-course group —
  the entry is not offered, because `takeGate` refuses through that block.
- Open/close eligibility is `isOpenable` / `isUnlocked` / `flagPrefix`
  (`src/core/commands/verbs/shared.ts`), the same predicates the open/close
  handlers call, with the current `container-open:` / `door-open:` flag
  deciding which of `open`/`close` is offered. `isOpenable` accepts doors by
  name, containers with flag keys and non-portable fixtures holding contents,
  so a flag-only check would under-offer. Those predicates take a `TurnContext`;
  the view builder supplies a read-only one (or code-lead refactors them to
  `(state, bundle)` signatures — that is an implementation choice; single-owner
  reuse is the contract). `use <name>` is offered when the item's `useText`
  resolves.
- The container-pair `put` row is offered only when the exported single-owner
  put gates allow it: `putInteraction({ kind: 'put', itemId, targetId },
context)` (`src/core/commands/InteractionRules.ts`) plus
  `isItemRequiredByUnsolvedPuzzle(context, id)`
  (`src/core/commands/PuzzleItemProtection.ts`) false for every item the put
  would remove — the same guarded set `putRefusal` computes in
  `src/core/commands/verbs/itemHandlers.ts`. code-lead may instead export one
  `putAllowed(command, context)` predicate owning the whole gate; the view
  builder calls it and never re-derives the guarded set.
- Actor entries use `displayNameOf` (`application-and-ui.md` §5.3); item
  entries use the authored `name` verbatim (the §5.3 article rule
  `withArticle` is for generated prose, not for command strings). The command
  string is the bare resolver-matched name (`item.name` or an actor alias),
  which the parser accepts as typed. The panel therefore cannot promise a
  command the current state cannot accept.
- While a quiz is active a bare number is an answer, not a topic pick
  (`application-and-ui.md` §5.2 precedence), so the panel shows answer forms and
  never duplicates the quiz panel.
- No entry is derived from the last examined object. That is transcript
  history, not state, and it would drift.

### Accessibility

- The panel is a labelled region with a heading, rendered as a `<ul>` of
  `<li>` entries.
- Commands are `<code>` elements and descriptions are plain text.
- No `aria-live`. The list changes with state, and announcing every change would
  interrupt play.
- Phase one renders text only.
- Phase two makes each entry a `<button type="button">` that inserts its command
  into the terminal input through a new `Terminal.setText(command)` API and
  focuses the input; the player then submits with the Enter key or the
  command-bar Enter button. Decision (user-approved): click-to-fill, not
  click-to-run. The conversation menu keeps its existing direct-submit
  buttons, because a menu number is not a command the player is meant to learn
  to type.

## UI: command bar Enter button

`Terminal` (`src/ui/Terminal.ts`) owns only input and history. Its Enter branch
(read value, clear, push history, cap at 50, reset cursor, call `onCommand`)
moves into a public `submit()`; the Enter key and the new button both call it.

- `GameWindow` appends `<button type="button" class="terminal-enter">` with the
  visible label `Enter` inside `.terminal`, after the input, wired `click` to
  `terminal.submit()`.
- CSS makes `.terminal` a flex row with the input at `flex: 1`; the button
  takes the standard chrome-button treatment in both themes.
- The button goes through the same `onCommand` to `GameWindow.handleCommand`
  seam as a typed Enter, so the echo, turn anchor and meta interception are
  identical.
- An `input` listener sets `button.disabled` while the input is empty or
  whitespace, so the button never burns a turn on an empty submit. Typed empty
  Enter keeps its current behaviour.
- No double submit: with focus in the input, Enter reaches only the input's
  keydown; with focus on the button, Enter/Space activate the button natively.

## What does not change

- No new command or verb. The poster beat adds two items and one flag, all
  proposed for D2 approval.
- The canonical command union in `application-and-ui.md` §5 stays the single
  command authority.
- `help` stays the full manual. The reference is a short local index.
- The tutorial exception scope now covers the arrival interface as well as the
  ward (user decision, 2026-12-08). `npcs.md` §3 and the two cards' conventions
  lists record it, and the restored AI command lists rely on it.
- No score or coverage change. `tutorial-mechanics` stays non-assessed with
  `maxScore 0`.

## Ownership

| Work                                                                                                              | Owner                              |
| ----------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Room prose and dialogue command lists                                                                             | `content-editor` via `writer`      |
| `Terminal`, `GameWindow`, `ConversationPanel`, `formatEvent`, `CommandReferencePanel`, view data, CSS, unit tests | `code-lead`                        |
| `application-and-ui.md`, `npcs.md`, `narrative-principles.md`                                                     | `docs` agent, under user direction |
| Browser QA and E2E for the UI surfaces                                                                            | `code-lead` via `browser-tester`   |
| W7 playtest of the tutorial flow                                                                                  | `content-editor` via `play-tester` |

## Sequence

1. Pin the content style, the interaction map and the UI split in this plan,
   with user approval.
2. Content: revise `room-arrival` and the three ward rooms, including the
   prose trim, the poster and font items, the lyrics sheet, the computer
   screen, the desktop, the closet cat and hat, and the retirements (audit
   card, observation card, instruction card, practice crank). Run
   `npm run content:validate`, then a focused review.
3. Content: extend the exception scope in both cards' conventions, then revise
   the dialogue handovers, Priya's font topics and node, Mateo's two replies,
   Kofi's two-step node, the AI's sadistic-streak topic, and the item details.
   Validate and review.
4. Content: revise the three hint ladders to their level 3 sequences and the
   puzzle authoring note. Validate and review.
5. Code: suppress the `topic-suggested` transcript line and update its tests.
   Gated: this changes a user-owned rule (`application-and-ui.md` §6.1/§7.2,
   `npcs.md` T6), so it lands only after the user approves that rule change and
   the docs update ships in the same slice (AGENTS.md same-change documentation
   obligation).
6. Code: add the menu chrome.
7. Code: add the command-bar Enter button (`Terminal.submit`).
8. Code: add the command reference panel, its view data and the click-to-fill
   entries (`Terminal.setText`).
9. Docs: reconcile the owning sections.
10. W7 playtest with a first-time-player focus, then author E2E from the
    confirmed behaviour.

The content half (steps 1 to 4) and the W7 playtest (step 10) run first. The
code half (steps 5 to 9) is deferred to a later session (user decision,
2026-12-08).

## Verification

- `npm run content:validate` passes after each content batch.
- `content-critic` and `pck-reviewer` pass the changed cards with no open
  findings.
- The interaction map has no step with more than two commands and no step
  without an instruction owner.
- Every menu label quoted in a block or hint exists in that actor's menu at the
  time the bullet's condition holds.
- Level 3 of each ladder carries the room's full sequence.
- The poster switches between its two states: Calibri before the targeted use,
  Gill Sans after `use gill sans font on poster`, and the REASON record is
  signed by that use.
- A targeted use before Priya chooses is refused with the font's blocked reply.
- Mateo's two replies both set READ: refresh clears the screen, and the
  System32 branch blacks it and unlocks the AI's sadistic-streak topic.
- Kofi's desktop needs both buttons, and the second signs OPERATE.
- `put hat on cat` matches the cat's `targetedPuts` row, the hat leaves the
  inventory, and the practice key is takeable only after it.
- The lyrics sheet carries the Rick Astley title and only the first two chorus
  lines.
- Unit coverage: the prompt suppression, hint visibility with and without a
  conversation and during a quiz, and the reference builder for a conversation,
  a quiz (answer forms, not topic picks), an empty room, a portable item, an
  openable item, a usable item, an actor, a carried item (`drop <name>` offered
  and `take <name>` not offered for it), a visible portable item whose
  `takeInteraction` group flag is already claimed (`take <name>` not offered),
  the container-pair `put <item> in <container>` row, including the negative
  case (one carried puzzle-protected item and one open container: no `put`
  entry), the panel hidden on the Help and Saves tabs, the matchMedia
  narrow-viewport relocation, and the six-entry cap. The
  terminal seam: `submit()` via the button click and via the Enter key, the
  disabled-when-empty guard, and click-to-fill setting the input value and
  focus without submitting. E2E: clicking the Enter button submits the typed
  command; clicking a reference entry fills the input and does not submit.
- Browser QA: arrival, intake, an open conversation, a quiz with the menu
  suppressed, and a narrow viewport, with screenshots.
- Accessibility: tab order, focus treatment and no live-region noise.
- W7: a player who has not seen the game can state the first command without
  help, and the ward path completes.

## Open issues for the deferred code session

The content half is complete. W7 returned Works PASS, Fair CONCERNS and
Want-to-play PASS. These stay open for the code session.

| ID   | Issue                                                                                                                                                                | Done when                                                                                              |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| CO-1 | A matched `targetedUses` row with unmet `requires` prints no text. `targetedUseEffects` returns an empty list and `useHandler` speaks nothing, which also breaks N5. | `use gill sans font on poster` before Priya chooses speaks the font's `useText.blocked`.               |
| CO-2 | The natural `unlock <target> with <item>` order is refused, and the refusal names the lock and key but not the working form.                                         | Either the natural order is accepted, or the refusal prints the exact working command.                 |
| CO-3 | Typed conversation menu text is rejected while the quiz accepts exact option text.                                                                                   | A menu line typed in full selects its topic, or the menu states the number-only rule where it matters. |
| CO-4 | Pre-existing lint error in `tests/hints/HintRoomTargets.test.ts:55` (`sonarjs/no-redundant-optional`, from `e7ee790`).                                               | Fixed, or filed as a GitHub issue with the user's agreement.                                           |
| CO-5 | The striped hat and the practice key can be given away before the cabinet beat, which strands CLIVE.                                                                 | Item protection or an in-world refusal is chosen and implemented.                                      |

Also recorded for the same session or the docs agent:

- The arrival exception is not in the two arrival cards' conventions, and
  `npcs.md` and `narrative-principles.md` still scope the exception to the ward.
- `q-ao-04` still retrieves saves though the tutorial skips them.
- The quiz's `onFail` omits the `move-player` that `combat.md` §8.1 expects. The
  no-cost, no-move ward design should be recorded as an exception.
- The Arrival holds no duck. Record whether it counts as a teaching area.
- `areas.md:326-327` still says "unless extra detail is warranted", against N8's
  new "not by lengthening the room description".

## Open questions

- Confirm that a command list counts as an instructional block rather than a
  prose paragraph for N8.
- Confirm the split between the chrome and the command reference.
- Confirm whether `q-ao-04` should stay now that saves are skipped in the
  tutorial.
- Confirm the poster beat dropping the checkable-reason lesson, or ask for one
  reason step after the poster.

Resolved: `look` does not end a conversation. `npcs.md` T3 ends a session only
on `bye`, leaving the room, addressing another actor, the end of a quiz owned by
the session actor, or terminal status. The runtime behaviour is checked in the
W7 playtest. The arrival block names the east route as an independent
alternative, so a pupil can see both choices.
