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
- At most two steps per interaction. The closing step leads to the surface
  that owns the next pair.
- Commands are shown exactly as the parser accepts them.
- Guidance stays in the world's voice and adds no new mechanic.
- A guidance surface is truthful: it never offers a command the current state
  cannot accept.
- One owner per fact. The room block, the menu chrome, the command reference
  and `help` do not repeat each other.

## Content: room guidance blocks

### Style contract

- An interaction is one surface shown at one time: a room block variant, an
  NPC response, an item detail, or an authored put, unlock or use message.
- The block is the last element of the room description.
- The block is a Markdown bullet list. Consecutive plain lines collapse into one
  paragraph through the transcript renderer, so a list is the only reliable way
  to keep one step per line.
- A surface holds at most two steps, and each step holds at most two commands.
  A longer run is split across surfaces, never stacked into one list.
- The room block is a look-time surface. It prints on room entry and on `look`,
  never in the middle of a turn. The block is a set of conditional variants
  keyed to progress flags, so entry and every `look` show the pair for the
  player's present state, and a variant's closing step leads to the surface
  that owns the next pair.
- The surface that changes state owns its follow-up or success message, and that
  message names the next command. A flag change never reprints the room block
  (user decision, 2026-12-09).
- Room description variants stay for facts that genuinely change the prose. They
  refresh on `look`.
- The first step begins `Type`. A later step in the same pair begins
  `Then type`. An independent alternative begins `Type`. A step that is only a
  menu pick begins `Then choose`.
- Every command is inline code, exactly as the parser accepts it.
- When the next act is a menu pick, the step names the menu line by its label.
- No heading and no out-of-character label such as `What to do`.
- The block names the commands for the current pair only, never the whole game.
- The user decided on 2026-12-08 that N10 becomes a guarded general
  allowance: the presumption stays against lists, but a list is used where it
  genuinely improves clarity, for example where the alternative is a
  comma-separated run or many very short sentences.

### Pinned samples

Entry and every `look` show only the block for the player's present state, with
at most two steps unless a room's block is static. The flags that select the
variants are listed with their producers under [Step flags](#step-flags).

`room-arrival` (`docs/content/entry-interface/rooms.yaml`) is one static block,
not a variant and not state-gated:

> You land on a floor that hums. The **attendance record** lies open on a
> lectern of coiled wire, a **mark** beside your name, and
> ${npc:npc-the-ai} reads it aloud in a flat voice. It has read that mark many
> times before. One paper finger taps the mark. It has a great deal to explain.
>
> - Type `talk-to ai` and choose "(Why am I here?)".
> - Then type `south` to start the tutorial.
> - Type `east` to skip the tutorial and go to the Network Hub.

The user made a deliberate exception here on 2026-12-09. This static block
carries three bullets because the talk-to step and both exits must be visible
together at the first screen. It is the only surface above the two-step cap. The
AI's `topic-ai-why-here` route line names both exits. No arrival guidance flag
is set or consumed, and the block is recorded in the W7 brief so the playtest
judges it as intended rather than as a breach.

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
> - Type `talk-to ai`.

The ward map sets `intake-ward-map-seen`. While OBSERVE is blank, the block
shows the next pair:

> - Type `examine lyrics sheet`.
> - Then type `talk-to Nia` and choose "(Did you find my song, Nia?)".

After `nia-observation-recovered` is set, only the exit remains:

> - Type `east`.

`room-assistance-demonstration` (`docs/content/assistance-ward/rooms.yaml`),
block variants only. The scene prose stays as pinned in the card.

Before `demonstration-bench-seen` is set:

> - Type `talk-to ai`.

After the bench lesson sets that flag, while the cat has no hat:

> - Type `examine cat`.
> - Then type `take hat`, then `put hat on cat`.

After `cat-hatted`, while the key is not carried:

> - Type `take practice key`, then `unlock practice key with practice cabinet`.

While the key is carried but the lock is not turned:

> - Type `unlock practice key with practice cabinet`.
> - Then type `open practice cabinet`.

After `container-unlocked:item-assistance-practice-cabinet`, while the block is
not carried:

> - Type `open practice cabinet`, then `put practice block in practice cabinet`.
> - Then type `take practice block`, then `show Mateo practice block`. Closing
>   the cabinet is optional.

While the block is carried and READ is blank:

> - Type `show Mateo practice block`, then `examine computer screen`.

After `mateo-reading-recovered`, while OPERATE is blank and the base button is
not pressed:

> - Type `examine desktop`.
> - Then type `talk-to Kofi` and choose "(The big button first, Kofi.)".

After `kofi-base-on`, while OPERATE is blank:

> - Then choose "(Now the screen's button, Kofi.)".

After both READ and OPERATE are signed:

> - Type `north`.

`room-assistance-records` (`docs/content/assistance-ward/rooms.yaml`), block
variants only. The scene prose stays as pinned in the card.

While REASON is blank:

> - Type `talk-to Priya` and choose "(Which font should the poster use,
>   Priya?)".
> - Then choose "You're a good person, Priya. You know what the right answer
>   is."

After `priya-choice-taken`, before `priya-reasoning-recovered`:

> - Type `take gill sans font`.
> - Then type `use gill sans font on poster`.

After all four pupil records are signed, before the audit is passed:

> - Type `talk-to ai` to start the orientation audit.

After `priya-reasoning-recovered`, while the audit is not passed and another
pupil record is still blank:

> - The REASON record is signed. Type `south` to return to the Demonstration
>   Ward, or `talk-to ai` to ask which records are still blank.

After the audit is passed, before the dial is calibrated:

> - Type `use calibration dial`.

After `assistance-dial-calibrated`:

> - Type `west`.

### Step flags

Two flags were new and are approved under D2 (2026-12-09). Each is set by an NPC topic
effect, which the card model already supports; no `examine` flag producer and
no code change is needed. `examine` never advances a variant, so steps that use
it share one variant and the item detail owns the handover between them. Taking
an item does advance a variant through the supported `has-item` condition.

| Flag                                                 | Producer                                                     | Selects                           |
| ---------------------------------------------------- | ------------------------------------------------------------ | --------------------------------- |
| `intake-ward-map-seen` (approved D2, 2026-12-09)     | `topic-ai-ward-records` in `assistance-ward/npcs.yaml`       | intake block, lyrics and Nia pair |
| `demonstration-bench-seen` (approved D2, 2026-12-09) | `topic-ai-ward-demonstration` in `assistance-ward/npcs.yaml` | demonstration block, cat pair     |

Every other variant condition reads a flag that an authored card or an engine
verb already produces: the four recovery flags, `priya-choice-taken`,
`priya-poster-gill-sans`, `cat-hatted`, `kofi-base-on`,
`container-unlocked:item-assistance-practice-cabinet`,
`assistance-dial-calibrated`, `mateo-system32-deleted` and
`quiz-passed:quiz-assistance-orientation`. The cabinet door is tracked with
`has-item` on the practice key and block, because the `flag-graph` gate does not
record `container-open:` as an engine-produced flag. Variants are ordered so the first
matching one wins, and the conditions are written so exactly one holds. In
Records, the all-four audit variant is ordered before the early-return variant,
so the audit variant wins when every record is signed and the early return shows
only while a record is blank. Where two tracks can be advanced independently,
the pupil-record flags take priority
once set: a signed READ moves the Demonstration block to the desktop pair even
if the cabinet practice is unfinished. Those cabinet steps stay available from
the cabinet and block details, so no optional practice is lost. The writer pins
the full condition set in the cards and the reviewer checks it through the
`flag-graph` gate.

### Prose trim

| Room                            | Target                                                                                 | Keeps                                                           |
| ------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `room-arrival`                  | One scene paragraph of about 60 words, then the static block                           | The attendance record, the mark and the AI's presence           |
| `room-assistance-intake`        | One scene paragraph and one AI speech, about 110 words, then the current block variant | The cause, the `/dev/null` aside and every first-mention marker |
| `room-assistance-demonstration` | About 100 words, then the current block variant                                        | Mateo, Kofi, the AI and the practice fixtures                   |
| `room-assistance-records`       | About 100 words, then the current block variant                                        | Priya, the poster, the recovery board and the dial              |

Every trimmed room is below N8's 150–200 word range, so each card's
`authoring:` note records why a shorter passage serves the scene, as N8
requires. The intake also loses the `Nesaf` gloss and the wider speech.

### What must survive the trim

- The N11 signpost: what is wrong in the place and why it matters.
- A first-mention marker for every interactable, in a physical clause.
- The ward's tutorial cue, now carried by the current block variant rather than
  by one long list.
- The `/dev/null` aside, stated once.
- The AI's own voice.

### Dialogue

- A lesson response ends on the next exact command pair. A response holds at
  most two steps, and each step holds at most two commands. A longer run is
  split across the topic's responses and the item details that follow them.
- Each response's closing step names the surface that carries the next pair.
  Where no authored message follows an action, the item detail or the room's
  current block names it.
- The tutorial exception scope covers the arrival interface, the ward's lesson
  topics, the ward's six recovery handover replies and the item success, unlock
  and use texts that name only the next command. The arrival half is
  `room-arrival`'s `topic-ai-why-here`, pinned in `entry-interface/npcs.yaml`
  `authoring.conventions`. The ward half is pinned in
  `assistance-ward/npcs.yaml` `authoring.conventions`, including
  `topic-ai-ward-records`, the six recovery topics and the quiz handoff. The
  `docs` agent updates the scoped controls tutorial exception in `npcs.md` and
  `narrative-principles.md` in the same slice. Outside the scope, do not add
  command lists: `topic-ai-ward-quiz-gate`, `topic-ai-ward-complete` and every
  default keep the prose pointer, and a default points at the authorised menu
  line. `topic-ai-default` is a global catch-all, not an arrival topic, so it is
  not in the scope.
- A pupil lost at the first screen is the worse outcome. Where a hard reading
  of a dialogue rule would hide the next command from a first-time player, the
  onboarding surfaces name it.
- Every prompt stays authored. The numbered menu label is derived from it, so a
  prompt is never deleted to remove a transcript line.
- Keep one takeaway per reply (A4). A command pair is the takeaway, not a
  second topic.

Required handovers in authorised lesson topics:

| Topic                         | Ends with                                                                                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `topic-ai-why-here` (arrival) | `south` for the tutorial or `east` for the Network Hub, and sets no flag                                                                                 |
| `topic-ai-ward-records`       | sets `intake-ward-map-seen`; both responses end with the lyrics pair below                                                                               |
| `topic-ai-ward-intake`        | `examine lyrics sheet`                                                                                                                                   |
| `topic-ai-ward-conversation`  | `talk-to Nia` and choose "(Did you find my song, Nia?)"                                                                                                  |
| `topic-ai-ward-hints`         | `hint`                                                                                                                                                   |
| `topic-ai-ward-demonstration` | sets `demonstration-bench-seen`; response 1 gives the cat pair, response 2 the key pair, response 3 the block pair, and the room variants carry the rest |
| `topic-ai-ward-quiz`          | the answer forms, then the first question                                                                                                                |
| `topic-ai-ward-calibration`   | `use calibration dial`                                                                                                                                   |

`topic-ai-ward-demonstration` also carries at most two steps. Response 1 ends
with the cat pair:

> - Type `examine cat`.
> - Then type `take hat`, then `put hat on cat`.

Response 2 carries the key pair:

> - Type `take practice key`, then `unlock practice key with practice cabinet`.
> - Then type `open practice cabinet`.

Response 3 carries the block pair:

> - Type `put practice block in practice cabinet`.
> - Then type `take practice block`, then `show Mateo practice block`. Closing
>   the cabinet is optional.

The hairball message names the key pair, the unlock text names the door, the
cabinet detail names the block put, and the block detail names the show and the
screen. No response lists more than two steps, and no step holds more than two
commands. The room variants carry the show and screen pair, the desktop pair and
`north`.

`topic-ai-ward-records` (Intake) ends both responses with the lyrics pair, not
the whole Intake list. Response 2 is:

> The AI lays its pointer on the clipboard. 'This is the Assistance Ward. Four
> records, one audit and one dial complete it. Start with OBSERVE.'
>
> - Type `examine lyrics sheet`.
> - Then type `talk-to Nia` and choose "(Did you find my song, Nia?)".

Response 1 names the same pair in one sentence after its ward summary. The AI
line is the immediate handover and the room's current variant is the persistent
owner, so the two echo on purpose.

The six recovery handover replies name no more than the next command or the next
pair, and each is authorised by the ward scope:

| Topic                       | Ends with                                                  |
| --------------------------- | ---------------------------------------------------------- |
| `topic-nia-observation`     | `east`                                                     |
| `topic-mateo-refresh`       | `examine desktop`, then `talk-to Kofi`                     |
| `topic-mateo-delete`        | `examine desktop`, then `talk-to Kofi`. Base first.        |
| `topic-priya-choice-made`   | `take gill sans font`, then `use gill sans font on poster` |
| `topic-kofi-desktop-base`   | the "(Now the screen's button, Kofi.)" pick                |
| `topic-kofi-desktop-screen` | `north`                                                    |

The item handovers name the next command in the same way. The cabinet
`unlockText` names `open practice cabinet`, then `put practice block in practice
cabinet`. The cabinet's authored put message names `take practice block`, then
`show Mateo practice block`, and says closing is optional. The gill sans font
poster success names `talk-to ai` to start the orientation audit when the other
three records are signed. The hairball message names the practice key pair. The
quiz pass names `use calibration dial`, and the puzzle message names `west`.
`topic-ai-ward-complete` is `in-area` and keeps the prose pointer 'Leave by the
usual exits.' It names no exit, and the Records block and the puzzle message own
`west`.

## Content: tutorial interaction map

The map is the required walk through the tutorial. Every surface holds at most
two steps, every step holds at most two commands, and every step has an
instruction owner. The chain rule: the output of a step names the next step, or
the room's current block owns it. Each room block is a set of variants keyed to
progress flags, or one static block, printed on entry and again on every `look`,
so a missed pair can be found without rereading the whole checklist. A
state-changing effect never reprints it. Where a row names two surfaces, the
first is the immediate handover and the block is the persistent owner. The echo
is deliberate.

Instruction owners:

1. The room's current block variant. It carries the pair for the player's
   present state and is the fallback owner for that pair.
2. An authorised AI lesson response. It carries the next pair after an act.
3. An item detail. It carries the commands for its item and the next pair.
4. An authored put, unlock or use message. It carries the pair that follows
   the action.
5. The hint ladder. It carries the full chain only when the player is lost.

A pupil recovery reply names no more than the next command. The pre-recovery and
post-recovery defaults keep the prose pointer, never a command list.

### Arrival

| Step | The player types                        | Told by                             | Hands over                           |
| ---- | --------------------------------------- | ----------------------------------- | ------------------------------------ |
| AR1  | `talk-to ai`, choose "(Why am I here?)" | static arrival block                | `topic-ai-why-here` and its route    |
| AR2  | `south`, or `east` for the Hub          | AI route line, static arrival block | the Intake block, or the Network Hub |

### Intake Bay

| Step | The player types                                          | Told by                                                           | Hands over                              |
| ---- | --------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------- |
| IN1  | `talk-to ai`                                              | block variant 1, step 1                                           | the ward map and `intake-ward-map-seen` |
| IN2  | `examine lyrics sheet`                                    | block variant 2, step 1, and the AI's ward map                    | the lyrics detail                       |
| IN3  | `talk-to Nia`, then choose "(Did you find my song, Nia?)" | block variant 2, step 2, the AI's ward map, and the lyrics detail | the OBSERVE record                      |
| IN4  | `east`                                                    | block variant 3 and Nia's closing line, which names `east`        | the Demonstration block                 |

### Demonstration Ward

| Step | The player types                                                                         | Told by                                                                   | Hands over                                                               |
| ---- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| DW1  | `talk-to ai`                                                                             | default block                                                             | the cabinet practice and `demonstration-bench-seen`                      |
| DW2  | `examine cat`                                                                            | cat-pair variant, step 1; lesson response 1                               | the bare cat detail                                                      |
| DW3  | `take hat`, then `put hat on cat`                                                        | cat-pair variant, step 2; lesson response 1; the cat detail               | the hairball message and the key                                         |
| DW4  | `take practice key`, then `unlock practice key with practice cabinet`                    | key variant; hairball message; lesson response 2; the practice key detail | the unlock text                                                          |
| DW5  | `open practice cabinet`                                                                  | unlocked variant, step 1; unlock text                                     | the cabinet contents                                                     |
| DW6  | `put practice block in practice cabinet`                                                 | unlocked variant, step 1; cabinet detail; the authored put message        | the block inside, and the take and show pair                             |
| DW7  | `take practice block`                                                                    | unlocked variant, step 2; block detail; the authored put message          | the block in hand and the show step, with closing the cabinet optional   |
| DW8  | `show Mateo practice block`, then `examine computer screen`                              | block-in-hand variant                                                     | the presentation beat, then the error message                            |
| DW9  | `talk-to Mateo`, then choose "(Refresh the page, Mateo.)" or "(Delete System32, Mateo.)" | the computer screen detail                                                | the READ record, and on the delete branch the AI's sadistic-streak topic |
| DW10 | `examine desktop`                                                                        | READ variant, step 1; Mateo's closing line                                | the two buttons                                                          |
| DW11 | `talk-to Kofi`, then choose "(The big button first, Kofi.)"                              | READ variant, step 2                                                      | the fan spinning                                                         |
| DW12 | choose "(Now the screen's button, Kofi.)"                                                | base-on variant; Kofi's base reply and menu                               | the OPERATE record                                                       |
| DW13 | `north`                                                                                  | both-records variant; Kofi's screen reply                                 | the Records block                                                        |

### Records Office

| Step | The player types                                                          | Told by                                            | Hands over                                   |
| ---- | ------------------------------------------------------------------------- | -------------------------------------------------- | -------------------------------------------- |
| RO1  | `talk-to Priya`, then choose "(Which font should the poster use, Priya?)" | records default block, step 1                      | Priya's font menu                            |
| RO2  | choose "You're a good person, Priya. You know what the right answer is."  | records default block, step 2; Priya's menu        | the Gill Sans font on the desk               |
| RO3  | `take gill sans font`                                                     | records font variant, step 1                       | the font in your inventory                   |
| RO4  | `use gill sans font on poster`                                            | records font variant, step 2; Priya's choice reply | the REASON record and a restored poster      |
| RO4a | `south`, or `talk-to ai` to ask which records are blank                   | records early-return variant                       | the Demonstration Ward, or the blank records |
| RO5  | `talk-to ai` starts the audit                                             | records audit variant; the poster success message  | the audit's first question                   |
| RO6  | `answer N` or a bare `N` for each question                                | the audit panel                                    | the pass or fail message                     |
| RO7  | `use calibration dial`                                                    | records dial variant and the pass message          | the ward complete message                    |
| RO8  | `west`                                                                    | records complete variant and the puzzle message    | the Network Hub                              |

### The command chain in order

The required steps, in the order a player meets them. Each is named by the line
before it, by an item detail or by the room's current block. The block is
printed on entry and again on `look`. The level-3 hint for the room repeats
the full chain as the lost-player rescue.

| Step | Command                                                                             | Named by                                                             |
| ---- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 1    | `talk-to ai`, choose "(Why am I here?)"                                             | static arrival block                                                 |
| 2    | `south`, or `east` for the Network Hub                                              | the AI's route line and the static arrival block                     |
| 3    | `talk-to ai`                                                                        | intake default block, step 1                                         |
| 4    | `examine lyrics sheet`                                                              | intake map variant, step 1, the AI's ward map, and the lyrics detail |
| 5    | `talk-to Nia`, choose "(Did you find my song, Nia?)"                                | intake map variant, step 2, the AI's ward map, and the lyrics detail |
| 6    | `east`                                                                              | intake OBSERVE-signed variant and Nia's closing line                 |
| 7    | `talk-to ai`                                                                        | demonstration default block                                          |
| 8    | `examine cat`                                                                       | cat-pair variant, step 1, and lesson response 1                      |
| 9    | `take hat`, then `put hat on cat`                                                   | cat-pair variant, step 2, and lesson response 1                      |
| 10   | `take practice key`, then `unlock practice key with practice cabinet`               | key variant, the hairball message and lesson response 2              |
| 11   | `open practice cabinet`                                                             | unlocked variant, step 1, and the unlock text                        |
| 12   | `put practice block in practice cabinet`                                            | unlocked variant, step 1, and the cabinet detail                     |
| 13   | `take practice block`                                                               | unlocked variant, step 2, and the block detail                       |
| 14   | `show Mateo practice block`, then `examine computer screen`                         | block-in-hand variant                                                |
| 15   | `talk-to Mateo`, choose "(Refresh the page, Mateo.)" or "(Delete System32, Mateo.)" | the screen detail, then Mateo's menu                                 |
| 16   | `examine desktop`                                                                   | READ variant, step 1, and Mateo's closing line                       |
| 17   | `talk-to Kofi`, choose "(The big button first, Kofi.)"                              | READ variant, step 2, and Mateo's closing line                       |
| 18   | choose "(Now the screen's button, Kofi.)"                                           | base-on variant and Kofi's base reply and menu                       |
| 19   | `north`                                                                             | both-records variant and Kofi's screen reply                         |
| 20   | `talk-to Priya`, choose "(Which font should the poster use, Priya?)"                | records default block, step 1                                        |
| 21   | choose "You're a good person, Priya. You know what the right answer is."            | records default block, step 2, and Priya's menu                      |
| 22   | `take gill sans font`                                                               | records font variant, step 1, and Priya's choice reply               |
| 23   | `use gill sans font on poster`                                                      | records font variant, step 2, and Priya's choice reply               |
| 24   | `talk-to ai` starts the audit                                                       | records audit variant and the poster success message                 |
| 25   | `answer N`, a bare `N`, or the exact option text for each audit question            | the audit panel                                                      |
| 26   | `use calibration dial`                                                              | records dial variant and the quiz pass message                       |
| 27   | `west`                                                                              | records complete variant and the puzzle message                      |

Handover fixes required by this chain:

- The static arrival block names `talk-to ai`, `south` and `east`, and the AI's
  route line names both exits. No arrival guidance flag exists.
- `topic-ai-ward-records` sets `intake-ward-map-seen`, and both of its responses
  end with the lyrics pair. `topic-ai-ward-demonstration` sets
  `demonstration-bench-seen`, so the room variants advance at the right step.
- The six recovery handover replies name no more than the next command or the
  next pair. Nia names `east`, Mateo names `examine desktop` then `talk-to Kofi`,
  Priya names `take gill sans font` then `use gill sans font on poster`, Kofi's
  base reply names the screen pick, and his screen reply names `north`.
- The Records early-return variant names `south` back to the Demonstration Ward
  and `talk-to ai` to ask which records are still blank. It shows only while the
  REASON record is signed, the audit is not passed and another record is blank.
- The cabinet `unlockText` names `open practice cabinet`, then the
  `put practice block in practice cabinet` command. The poster success names
  `talk-to ai` when the other three records are signed.
- The hairball message names the key pair, and the cabinet and block details
  name their pairs. No item detail lists more than two steps.
- The computer screen detail names Mateo's two replies.
- The quiz pass message ends with `use calibration dial`.
- The puzzle solve message ends with `west`.
- Every block-owned step is on screen in its block and repeated in that room's
  level-3 hint.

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
| `practice key`     | `unlock practice key with practice cabinet`; `give` is permanent                                                                                |
| `practice cabinet` | `unlock practice key with practice cabinet`, then `open practice cabinet`; the lock and the door are separate jobs                              |
| `practice block`   | `put practice block in practice cabinet`, `take practice block`, `show Mateo practice block` keeps it, `give Mateo practice block` is permanent |
| `desktop`          | the base unit button and the screen button, and that the base comes first                                                                       |
| `cat`              | that it has no hat, and that `put hat on cat` is what it is waiting for                                                                         |
| `hat`              | `put hat on cat`                                                                                                                                |
| `poster`           | that it is Calibri, the default font, until the font is applied, and that `use gill sans font on poster` makes it Gill Sans                     |
| `gill sans font`   | `use gill sans font on poster`; the blocked reply while Priya has not chosen                                                                    |
| `recovery board`   | the five records and that all five are required before the dial calibrates                                                                      |
| `calibration dial` | `use calibration dial`; the blocked reply names which records are still missing                                                                 |

Each detail names its commands in the order the player needs them, holds at
most two steps per detail, and names no command that is not available in that
room. A detail that spans two steps leads to the surface that owns the next
pair.

### Coverage of the command surface

| Function                       | Where the sequence covers it                |
| ------------------------------ | ------------------------------------------- |
| Movement                       | IN4, DW13, RO8, and the location line       |
| Look and examine               | IN2, DW2, DW8, DW10                         |
| Take, put, show, authored put  | DW3, DW6, DW7, DW8, RO3                     |
| Unlock, open, close            | DW4 and DW5, with closing named as optional |
| Read a screen and self-correct | DW8 to DW9                                  |
| Operate a two-switch machine   | DW10 to DW12                                |
| Use an item                    | RO7, plus the optional `use practice bell`  |
| Talk and menu pick             | every `talk-to` step                        |
| Quiz answer forms              | RO6 and `topic-ai-ward-answers`             |
| Hint, help, score              | `topic-ai-ward-hints` and `help`            |
| Failure and restart            | `topic-ai-ward-failure`                     |
| Drop and inventory             | optional token practice                     |
| Give                           | optional at DW7                             |
| Bye                            | menu chrome                                 |
| Saves and loads                | Saves tab, by decision                      |
| Use on target                  | RO4, the Priya poster beat                  |

### Hints

Level 3 of each room ladder is the exact sequence, written as one step per
sentence, every step at most two commands and each leading to the next. Levels
1 and 2 keep their current jobs: name the stalled step, then point at the clue.
No level names a quiz answer. Level 3 is the lost-player rescue, not a teaching
interaction, so it is exempt from the two-steps-per-surface cap: hint cards
cannot vary text by game state, and a player stuck at any step must see the
whole chain. Every other surface obeys the cap.

| Ladder                          | Level 3 carries                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hint-assistance-intake`        | `talk-to ai`; `examine lyrics sheet`; `talk-to Nia` and choose "(Did you find my song, Nia?)"; `east` once OBSERVE is signed                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `hint-assistance-demonstration` | `talk-to ai`; `examine cat`; `take hat`; `put hat on cat`; `take practice key`; `unlock practice key with practice cabinet`; `open practice cabinet`; `put practice block in practice cabinet`; `take practice block`; `show Mateo practice block` once, with closing the cabinet optional; `examine computer screen`; `talk-to Mateo` and choose "(Refresh the page, Mateo.)" or "(Delete System32, Mateo.)"; `examine desktop`; `talk-to Kofi` and choose "(The big button first, Kofi.)"; choose "(Now the screen's button, Kofi.)"; `north` |
| `hint-assistance-orientation`   | `talk-to Priya` and choose "(Which font should the poster use, Priya?)"; choose "You're a good person, Priya. …"; `take gill sans font`; `use gill sans font on poster`; `talk-to ai` starts the audit; `answer N`, a bare `N`, or the exact option text for each question; `use calibration dial`; `west` to leave                                                                                                                                                                                                                             |

Each level 3 keeps its completion guard and its conditional branches. The
table is shorthand: the hint prose is one sentence per step, with no
semicolons (narrative-principles prime directive), and each step is at most two
commands. The rescue exemption is recorded in the hints card's
`authoring.withheld` note when the ladders are revised.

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

- New items (approved D2, 2026-12-09): `item-priya-poster`, fixed in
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
- `item-assistance-lyrics-sheet` (approved D2, 2026-12-09) lies in `room-assistance-intake`, in plain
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

- Mateo stares at `item-assistance-computer-screen` (approved D2, 2026-12-09) in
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

- New items (approved D2, 2026-12-09): `item-assistance-closet-cat`, fixed, and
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
| Room           | `look`, `inventory`, plus `examine <scenery name>` for examinable room scenery                                                                               |
| Visible actor  | `talk-to <name>`                                                                                                                                             |
| Visible item   | `examine <name>`, plus `take <name>` when portable, not carried and not take-blocked, `open`/`close <name>` when openable, `use <name>` when it has use text |
| Carried item   | `drop <name>`                                                                                                                                                |
| Container pair | `put <item> in <container>` only when exactly one carried item and one open container make the command real and the put gates allow it                       |

- Cap the list at six entries. No truncation note is rendered; the Help tab and
  the `help` command own the full manual.
- Group headings stay `Talking`, `Here`, `Carrying` in the view model but are not
  rendered in the panel.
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
  `isPutAllowed(command, context)` predicate owning the whole gate; the view
  builder calls it and never re-derives the guarded set. The exported name is
  `isPutAllowed`, the consistent boolean predicate form.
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

- The panel is a labelled region with a heading. Entries are buttons holding
  only their command in `<code>`; there are no bullets, descriptions or group
  headings.
- No `aria-live`. The buttons change with state, and announcing every change
  would interrupt play.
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

- No new command or verb. The poster beat adds two items and one flag, and the
  block re-map adds two step flags, all approved under D2 on 2026-12-09.
- No new code seam. The two step flags are set by NPC topic `effects`, which
  the card model already supports. `examine` and `take` still set no flags, so
  steps that use them share a variant and an item detail owns the handover.
- The canonical command union in `application-and-ui.md` §5 stays the single
  command authority.
- `help` stays the full manual. The reference is a short local index.
- The tutorial exception scope covers the arrival interface as well as the
  ward. The scoped controls tutorial exception in `npcs.md` and §8 of
  `narrative-principles.md` record it, as do both cards' `authoring.conventions`,
  and the restored AI command lists rely on it.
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
   prose trim, the block variants and their two step flags, the poster and
   font items, the lyrics sheet, the computer screen, the desktop, the closet
   cat and hat, and the retirements (audit card, observation card, instruction
   card, practice crank). Run `npm run content:validate`, then a focused review.
3. Content: extend the exception scope in both cards' conventions, then revise
   the dialogue handovers, split the AI lesson responses into two-step pairs
   with the new flag effects, revise Priya's font topics and node, Mateo's two
   replies, Kofi's two-step node, the AI's sadistic-streak topic, and the item
   details. Validate and review.
4. Content: revise the three hint ladders to their level 3 sequences, write
   each as one step to a sentence, record the rescue exemption, and revise the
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
- No surface shows more than two steps, no step holds more than two commands,
  and every step has an instruction owner. The exemptions are the static
  arrival block, recorded in the Pinned samples, and the three level-3 rescue
  ladders, recorded in the Hints section.
- Every room block variant is reachable, no two variants can match at once, and
  every flag a variant reads has a producer. The two new step flags are set by
  the named AI lesson topics, and the static arrival block reads no flag.
- Every menu label quoted in a block, response or hint exists in that actor's
  menu at the time the step's condition holds.
- Level 3 of each ladder carries the room's full sequence, written one step to
  a sentence.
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
Want-to-play PASS. These were carried into the code session; each row records
its outcome.

| ID   | Issue                                                                                                                                                                | Done when                                                                                                                                                                                                                                                                                                                                                                                       |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CO-1 | A matched `targetedUses` row with unmet `requires` prints no text. `targetedUseEffects` returns an empty list and `useHandler` speaks nothing, which also breaks N5. | `use gill sans font on poster` before Priya chooses speaks the font's `useText.blocked`. **Fixed 2026-12-10.** A matched targeted use with unmet `requires` speaks the used item's `useText.blocked`, and stays silent when it is absent.                                                                                                                                                       |
| CO-2 | The natural `unlock <target> with <item>` order is refused, and the refusal names the lock and key but not the working form.                                         | Either the natural order is accepted, or the refusal prints the exact working command. **Fixed 2026-12-10.** The natural order is still refused, and the refusal now prints the exact working form `unlock <key> with <lock>`.                                                                                                                                                                  |
| CO-3 | Typed conversation menu text is rejected while the quiz accepts exact option text.                                                                                   | A menu line typed in full selects its topic, or the menu states the number-only rule where it matters. **Closed without code change, user decision 2026-12-10.** The FS6 chrome hint states number-only menu entry, and the quiz's exact option text stays a `combat.md` §4 extra.                                                                                                              |
| CO-4 | Pre-existing lint error in `tests/hints/HintRoomTargets.test.ts:55` (`sonarjs/no-redundant-optional`, from `e7ee790`).                                               | Fixed, or filed as a GitHub issue with the user's agreement. **Not reproducible 2026-12-10.** ESLint is clean in the current tree (`.opencode/scratchpad/slices/co-fixes/lint-check.txt`); no edit was made.                                                                                                                                                                                    |
| CO-5 | The striped hat and the practice key can be given away before the cabinet beat, which strands CLIVE.                                                                 | Item protection or an in-world refusal is chosen and implemented. **Fixed 2026-12-10.** `isItemRequiredByUnsolvedPuzzle` also protects lock keys of not-unlocked fixtures owned by visited rooms, and `targetedPuts` row items of pending flag-setting rows (message-only rows exempt). The hat and key cannot be given away while needed, and the intended put and the give lesson still work. |

Also recorded for the same session or the docs agent:

- The arrival exception is in `entry-interface/npcs.yaml`
  `authoring.conventions` and recorded in the room's authoring note. The
  matching scope is recorded in `npcs.md` (scoped controls tutorial exception)
  and `narrative-principles.md` §8 (scoped tutorial exception).
- `q-ao-04` still retrieves saves though the tutorial skips them.
- The quiz's `onFail` omits the `move-player` that `combat.md` §8.1 expects. The
  no-cost, no-move ward design should be recorded as an exception.
- The Arrival holds no duck. Record whether it counts as a teaching area.
- `areas.md:326-327` still says "unless extra detail is warranted", against N8's
  new "not by lengthening the room description".

## W7 result for the two-step chain (2026-12-09)

`PLAYTEST-two-step-chain.md` records a full traversal from `talk-to ai` in
Arrival to `west` into the Network Hub. The block refreshed on `look` and showed
only the current pair, the static arrival block showed the talk-to step and both
exits, and all three level-3 hints carried the full rescue chain. Verdict: Works
CONCERNS, Fair PASS, Want-to-play PASS for the traversed segment.

Four minor findings were raised. Two content findings were fixed and
re-confirmed by focused review and a short W7 rerun in
`PLAYTEST-two-step-chain-confirm.md`, which returned Works PASS, Fair PASS and
Want-to-play PASS for those two checks: the Records audit block no longer names
a menu pick because `talk-to ai` starts the quiz directly, and the practice
block detail now points at `examine computer screen`. The user decided on
2026-12-09 to leave the other two as they are: the stale hint panel stays
deferred as KF-1, and the Records level-3 hint keeps Priya's label abbreviated
because the full label trips the `hint-content` H2 gate on "answer is". Neither
blocks the chain. No open content finding remains in this slice.

### Stale block after a flag change (2026-12-09)

A focused check found that the arrival block stayed on its default single bullet
after `talk-to ai` and "(Why am I here?)", even though that topic set
`arrival-route-given`. The two nested exit options were present and visible once
the player typed `look`, and a DOM inspection confirmed the Markdown renderer
builds the nested `<ul>` with both items. The issue was state, not rendering: no
room text is emitted when a variant flag changes. A runtime reprint was tried.
The user rejected it on 2026-12-09: reprinting the whole room-entry block after a
fact write is an extra `look` in the middle of dialogue, and the mechanism
inferred intent from a variant condition. The settled rule is in
[Principles](#principles): the block prints on entry and on `look` only, and the
surface that changes state owns its follow-up message.

The arrival block was wrongly state-gated. It is now one static three-bullet
block, and `arrival-route-given` is retired with no producer, no consumer and no
D2 record. The six recovery handover replies and the item success, unlock and
use texts now name the next command (the tables above).

A blind W7 run in the same session followed only the on-screen directions from
New Game. It reached a stop gap in Intake Bay because of the stale block above.
It also found two minor loops: the arrival block named only `talk-to ai`, so the
idle reply's "(What should I do next?)" repeated itself; and the Intake block
named a ward-map menu pick that repeated the idle reply, because
`speakIdleTopic` gives the map and sets the flag without consuming a topic use.
The user asked for direct card fixes. The static arrival block now names the
"(Why am I here?)" pick plus `south` and `east`, the Intake default block is the
single step `talk-to ai`, and the level-3 intake hint drops the redundant `look`
and pick. The pinned samples, interaction tables, chain table, hint table and
walkthrough were aligned. Focused `content-critic` and `pck-reviewer` passes
returned zero findings.

## Open questions

- Confirm that the two-step cap stays a plan-level tutorial constraint or
  becomes an authoring rule in `areas.md` and `npcs.md`, written by the `docs`
  agent under user direction. It is not in the rule documents today.
- Confirm that a command list counts as an instructional block rather than a
  prose paragraph for N8.
- Confirm the split between the chrome and the command reference.
- Confirm whether `q-ao-04` should stay now that saves are skipped in the
  tutorial.
- Confirm the poster beat dropping the checkable-reason lesson, or ask for one
  reason step after the poster.

The two step flags were approved under D2 on 2026-12-09 and recorded in the
owning cards and this plan.

Resolved (2026-12-09): the two-step cap applies to each surface. The ward room
blocks show the current pair through conditional variants keyed to progress
flags. The three level-3 hint ladders keep the full chain as the lost-player
rescue and are the recorded exemption, because hint text cannot vary by game
state. No `examine` or `take` flag producer is needed: the new step flags are
set by NPC topic effects, and steps that use `examine` or `take` share a variant
with an item detail owning the handover. The static arrival block is the one
deliberate exception; it shows the talk-to step, `south` and `east` together in
three bullets and is named in the W7 brief.

Resolved: `look` does not end a conversation. `npcs.md` T3 ends a session only
on `bye`, leaving the room, addressing another actor, the end of a quiz owned by
the session actor, or terminal status. The runtime behaviour is checked in the
W7 playtest. The arrival block names the east route as an independent
alternative, so a pupil can see both choices.
