# W7 playtest: Relay Tower

Date: 2026-11-30

Purpose: content playability and effectiveness review

Focus: The Relay Tower, area `area-1-2-1-data-representation`, reached from the Network Hub east port after the ward calibration mark.

Player entry point: New Game, then the shortest ordinary route through the mandatory Assistance Ward onboarding to open the east port.

Tools used: Playwright MCP through Code Mode. The calls used were `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_evaluate`, `browser_take_screenshot`. The app was already listening at `http://localhost:5173/CompSciQuest/` and returned HTTP 200. `opencode mcp list` reported no servers, but the `playwright` browser tools were present in Code Mode and drove the whole session.

Required reading completed before play: `docs/content/difficulty-and-fairness.md`. No other documentation, source, test or scratchpad file was opened.

## Method and route

I played as an ordinary first time player. I used plain directions, the nouns printed in the room prose, and `use <item> on <target>`. I did not follow a command script. The onboarding was treated only as the prerequisite for the east port and is not part of the verdict.

Ward prerequisite, condensed transcript:

- `New Game` -> The Arrival Bay. "The register marks your attention not satisfied. Pass the Assistance Ward orientation and the mark can be cleared."
- `east` -> Network Hub. "The east and north teaching sockets are dark until the ward's calibration mark is on record..."
- `south` -> Intake Bay. The AI said "Begin with look. Then examine the observation card, and ask Nia about the observation card."
- `look`, `examine observation card`, `ask Nia about observation card` -> Nia named the chipped corner. The AI wrote "chip" in the feature space.
- `east` -> Demonstration Ward. `take practice key`, `unlock practice key with practice cabinet`, `open practice cabinet` -> "Inside: CLIVE."
- `north` -> Records Office. `talk-to Priya`, `ask Priya about audit card`, `ask Priya about CHECKED`, `tell Priya I checked the audit card chip and it showed a chipped corner`, `tell Priya I chose checked because the chip matches the card and I saw it myself`, `ask Priya about her reason`.
- `west`, `east` -> "The east socket gives no signal." The mark was still missing.
- `south`, `east`, `north` -> `examine recovery board`: "Four name a classmate: OBSERVE is Nia, READ is Mateo, REASON is Priya, OPERATE is Kofi. The fifth slot is marked ORIENTATION PASS for the audit. All five records are required before the ports open."
- `south`, `examine instruction card`, `ask Mateo about instruction card` -> "UNLOCK. OPEN. PUT. CLOSE." `put practice block in practice cabinet`, `close practice cabinet`, `ask Kofi about crank` -> "Recorded. One complete cycle."
- `north`, `ask AI about orientation pass` -> four question audit. `answer 2`, `answer 3`, `answer 2`, `answer 4`, all correct. "Topic completed: Game orientation."
- `ask AI about calibration` -> "Type use calibration dial, and the teaching ports open." `use calibration dial` -> "Your mandatory Assistance Ward orientation checkpoint is complete."
- `west`, `east` -> The Relay Dock.

Relay Tower transcript in encounter order. Verbatim outputs are quoted where they carry evidence.

1. Entered `room-relay-dock`. Status read "Score: 0 / 24", "Lives: 3", "Rooms visited: 1 / 7". Room prose: "Heat haze off the racks and faster clicks." A taped tag read "SET EVERY SWITCH, THEN TAKE THE UP STAIR."
2. `examine paper tape`, `examine tape`, `examine heat tape`, `examine notice` all returned "Nothing here answers to that. Have a look around, or type help for the controls." The heat haze line is in the room prose only.
3. `examine winding key` -> "The brass bow stays cool in your hand while the racks breathe heat." `take winding key` -> "Taken."
4. `up` -> Switch Gallery. No life lost. `Lives: 3`. The overheat telegraph "Heat haze off the racks and faster clicks." was present on entry.
5. `talk-to engineer`, `ask engineer about lever`, `ask engineer about bit`. The last topic opened the prologue quiz. `answer 2`, `answer 3`, both correct. "Topic completed: Switch to bit." No score and no life change.
6. `up` -> "The shaft stays dark. The lever has not been rehearsed, and the tower logs nothing that was not ticked." `use winding key on operating lever` -> "The key turns. The lever settles, the tick lands, and the gallery air cools off the racks. The shaft above unlocks." A repeated `use winding key on lever` printed the same output again.
7. `up` -> Relay Hall. Took `type legend` and `carry token`. `examine route diagram` and `examine diagram` gave the generic refusal.
8. `talk-to bin warden`, `ask bin warden about types` opened `quiz-relay-types`. Answers `2`, `3`, `4`, `3`, all correct. "Topic completed: Data types. You earned 1 points."
9. `ask bin warden about legend` restated "A switch is a Boolean, a whole number is an integer."
10. `talk-to predecessor`, `ask predecessor about duck` -> "He presses it into your hand." `inventory` then showed "practice key, winding key, type legend, carry token" and "Ducks collected: 0 / 2". `take duck` -> "Taken." `examine duck` -> "A paper tag on it reads QBIT, with 0 and 1 written on the same line." "Ducks collected: 1 / 2". No lesson, score or gate was attached.
11. `examine bins`, `ask bin warden about Boolean` -> "She takes a small tag from her apron. 'Before you sort here, take the boolean type tag down to the training bit switch in the gallery.'" `inventory` did not show the tag. `take boolean type tag` -> "Taken."
12. `use type legend on bins` -> "You hold the legend to the five labels and each sample finds its kind. The bin warden nods."
13. `down`, `use boolean type tag on training bit switch` -> "The warden checks each lid in turn and ticks the last sample into place... The way on opens. You earned 1 points." `up` to hall.
14. `north` -> Counting Deck. No life lost, `Lives: 3`. Hall tape before entry: "A stuck lamp drips spare ones into a tray." Deck telegraph: "A stuck lamp drips spare ones into a tray."
15. `talk-to surveyor`, `ask surveyor about carry`, `ask surveyor about numbering` opened `quiz-relay-conversion`. Answers `2`, `4`, `4`, `3`, all correct. "Topic completed: Number conversion. You earned 1 points."
16. `take integer type tag`, `use carry token on carry lamp` -> "The token slots into the lamp and the spare ones stop dripping. The surveyor marks the last carry."
17. `south`, `east` -> Mark Racks. Took `stamp pad`, `glyph tile`, `character code slip`, `colour code chip`, `capacity rule`. Hall notice before entry: "Flaking labels and a dry smell." Rack note: "A glyph corner missing and grey dust."
18. `west` to hall, `use integer type tag on bins` -> "The lamp gives one last click and settles... the sum now balances. The tower advances. You earned 1 points."
19. `east` back to racks. `talk-to registrar`, `ask registrar about characters`, then several topic attempts. `talk-to character registrar`, `ask character registrar about tiles` opened `quiz-relay-characters`. Answers `2`, `3`, `4`, `3`, all correct. "Topic completed: Character representation. You earned 1 points."
20. `ask framer about frame`, `ask framer about sets` opened `quiz-relay-graphics`. Answers `3`, `2`, `3`, `4`, all correct. "Topic completed: Graphics representation. You earned 1 points."
21. `use stamp pad on glyph tile` -> "The stamp covers the chipped corner and the grey dust stays put." `use glyph tile on mosaic frame` -> "The framer smooths the form and files both sheets... the storey is signed. You earned 1 points." Score 7, Lives 3.
22. `west`, `north`, `use character code slip on tally rod` -> "A binary pattern can stand for one character... The rack is ready. You earned 1 points." `use colour code chip on tally rod` -> "Those same binary patterns set a pixel's colour... The frame accepts the setting. You earned 1 points."
23. `south`, `east` -> racks. `sign mark file`, `sign file`, `file marks`, `sign`, `put mark file` all returned the generic refusal.
24. `west`, `south` -> Signal Vault. No life lost, `Lives: 3`. Took `tone wedge`, `depth comparison card`, `capacity comparison slip`.
25. `talk-to sampler`, `ask sampler about rate` opened `quiz-relay-sound`. Answers `4`, `3`, `4`, `2`, all correct. "Topic completed: Sound representation. You earned 1 points."
26. `talk-to auditor`, `ask auditor about ledger`, `ask auditor about capacity` opened `quiz-relay-capacity`. Answers `4`, `2`, `1`, `3`, all correct. "Topic completed: Data storage units. You earned 1 points."
27. `use tone wedge on sound bench` -> "You seat the wedge and take a clean sample." `use capacity rule on capacity ladder` -> "Every step is 1024 of the one below, and the shelves are sealed... the vault is signed off. You earned 1 points." Score 12, Lives 3.
28. `north`, `east`, `use depth comparison card on glyph tile` -> "More bits, more detail, in either storey... The bench is satisfied. You earned 1 points." `use capacity comparison slip on mosaic frame` -> "An image's storage climbs the same base two chain as the ladder... Nothing can flake in now. You earned 1 points." Score 14.
29. `west`, `in` -> Archive Loft. Took `bale cord` and `ratio measure`. `talk-to packer`, `ask packer about ratio` opened `quiz-relay-compression`. Answers `3`, `2`, `1`, `4`, `3`, all correct. "Topic completed: Data compression. You earned 1 points." `use bale cord on bale press` -> "The cord tightens and the press accepts the bale."
30. `out`, `south`, `use ratio measure on capacity ladder` -> "The packer ties the last cord... the press accepts the archive. The way out opens. You earned 1 points." Score 16, Lives 3.
31. `north`, `in`, `west` -> Network Hub. "The loft-to-hub exit worked." Final status: "Score: 16 / 24", "Lives: 3".

Final score 16 matches seven scored quizzes plus nine puzzle completions. Eight topics showed as covered in the status panel: Switch to bit, Data types, Number conversion, Graphics representation, Character representation, Sound representation, Data storage units, Data compression.

## Expected outcomes checked

| Claim | Observed | Verdict |
| --- | --- | --- |
| Area entry resets lives to 3 | Status read "Lives: 3" on entry. No life was lost anywhere in the area, so a reset from a lower value was not directly observed. | Confirmed as displayed state. The reset itself was not exercised. |
| Seven rooms reachable | Dock, gallery, hall, deck, racks, vault, loft all entered. "Rooms visited: 1 / 7" rose as each was reached. | Confirmed |
| Five gate chain | Gallery up after lever rehearsal. Hall east after carry token on lamp. Hall south after the two rack results. Hall in after the two vault results. Loft west after the ratio result. Each return spoke was ungated. | Confirmed |
| Three entry hazards prevented | Gallery, deck and vault each showed their telegraph and cost no life. Status stayed "Lives: 3". | Confirmed |
| Glyph flake disarmed by stamp | `use stamp pad on glyph tile` preceded lifting the tile. No life lost. | Confirmed |
| Duck handover | Topic gave a comedy beat about a duck that "has never settled on a single pond" and sits in two places at once. No lesson, score or gate. | Confirmed, with the inventory friction recorded below. |
| Eight quizzes | Prologue unscored and harmless, orientation audit unscored, plus the seven scored lessons. All answered correctly on the first attempt. | Confirmed |
| Nine puzzles | Every puzzle action in the trace produced its flag and gate or completion text. | Confirmed |
| Completion sources | All eight topics showed as covered. Each scored quiz and puzzle gave "You earned 1 points." | Confirmed |
| Hint target in hall | `hint` -> "Bore da. The warden smooths a paper tag with her thumb and sets it beside the bins. The legend in her hand and her own remark at the rack both describe what each bin will keep. Read the two surfaces together before you decide where a sample goes." | Confirmed as a nudge, not an answer |
| Detention bell on revisit misuse | Bounded probes with `listen`, `examine bell`, `ring bell`, `take spare tile`, `use spare tile on mosaic frame` and a repeat `use bale cord on bale press` produced only generic refusals or the normal repeat text. No bell fired. | Not reached. Recorded as unverified, not as a defect |
| Whole-game win | Not attempted, as instructed. | Out of scope |

## Difficulty and fairness assessment

Goal, obstacle and tools. The hall made the goal plain. Its prose named each shut arch with the condition that opens it, for example "East stays shut until the carries are counted, south until the marks are filed, and in until the vault is signed off." The route diagram was described as showing five arches, though it could not be examined. Tools were introduced with in-world clues before their use. The winding key's "brass bow stays cool in your hand while the racks breathe heat" identified it as the countermeasure, the carry token was stamped with a one and an arrow, and the capacity rule had notches in steps of 1024.

Clue access. Every puzzle I solved had two readable surfaces. The gallery up arch had the housing line and the engineer's lever remark. The hall east arch had the hall tape and the surveyor's lamp line. The south arch had the painted diagram and the framer's file clue. The in arch had the diagram and the auditor's ledger clue. The loft west port had the press plate and the packer's press clue. I did not need external notes, although the number of cross room tool returns means a player must remember which tool belongs in which ancestor room.

Reasonable commands. The core verb `use <item> on <target>` worked with the nouns printed in the prose. Several examine targets failed, notably the tape and the route diagram, but no essential action depended on one exact phrase. The two sign off verbs I tried did nothing. The main source of extra commands was the ambiguous registrar actor described in Finding 2.

Hints. I was never stuck, so I used no hint to progress. The one `hint` I called in the hall gave a nudge about the warden and legend rather than a command. It did not name a specific stalled step because there was none. Cooldown and penalties were not exercised.

Quiz readability. Every answer, right or wrong, received a specific explanation of why the other options failed. Examples include the transistor answer explaining that a chip holds many transistors, and the capacity answer explaining why 1000 and 24 are wrong. Distractors came from genuine misconceptions. No timer appeared. Framing was clear before each quiz, including the unscored orientation audit which stated that failure costs no life and leaves the player in place.

Failure and learning. I did not lose a life or fail a scored quiz, so the return-to-hall failure path and the life cost were not observed. Completed quizzes did not restart when I asked their topic again, which prevented a deliberate failure probe after completion. Progress was preserved across all my room returns. No repeated walk was needed after a mistake because I made none.

Time to first meaningful insight. The countermeasure insight came after two commands in the dock, from examining the key. The first gate insight came when the lever rehearsal text said the shaft above unlocked. Total focus play ran from roughly turn 52 to turn 100. There was no abandonment point.

Repeated actions with no new information. A second `use winding key on lever` repeated the first output. `examine observation card` repeated its blank feature line in the ward. The failed examine and sign commands added no information.

Challenge level. The questions matched a GCSE learner: transistor versus tube, Boolean and integer types, binary and hexadecimal conversion, overflow, ASCII and Unicode, vector versus raster, pixel storage calculation, sample rate and bit rate, powers of 1024, and compression ratio. Demand came from interpreting which tool fits which room and from combining taught rules. It did not come from hidden information or life penalties. This felt suitable for the intended audience.

## Findings

### 1. Handed over items are not in inventory until a separate take

- Scope: in focus
- Command or click: `ask bin warden about Boolean`, then `inventory`. Also `ask predecessor about duck`, then `inventory`.
- Observed: The warden replied "She takes a small tag from her apron. 'Before you sort here, take the boolean type tag down to the training bit switch in the gallery.'" `inventory` then read "You are carrying practice key, winding key, type legend, carry token." After `ask predecessor about duck` the text said "He presses it into your hand." `inventory` still omitted the duck and the panel read "Ducks collected: 0 / 2". Only `take boolean type tag` and `take duck` added them, each with "Taken."
- Why it is a problem: The prose says the item is already in the player's hand. A player who trusts that wording can walk away without a tool that is required for a gate, then meet a shut arch and have to retrace the route. The duck counter also stays at zero even though the handover text says it was pressed into the hand, which makes the collectable look broken at the moment of the joke.
- Evidence: Steps 10 and 11. Screenshot `playtest-relay-05-duck-handover.png` shows the handover state before the explicit take. Route content to `content-editor`. The inventory behaviour goes to `code-lead`.

### 2. Ambiguous registrar actor in the Mark Racks

- Scope: in focus
- Command or click: `talk-to registrar`, `ask registrar about characters`, `ask registrar about pattern`, `ask registrar about pseudo-code`, `ask registrar about glyph`, `ask registrar about ASCII`, `ask registrar about tile`, then `talk-to character registrar`, `ask character registrar about tiles`.
- Observed: `talk-to registrar` -> "The ledger is squared; your question is not registered yet. Ask me about a pattern — the shapes and the pseudo-code come first, then the demonstration." `ask registrar about pattern` -> "Mill matters are recorded matters. Ask me about a pattern, the shapes, or the licence paperwork, and you will have one clean answer." None of these started a quiz. `talk-to character registrar` -> "Lovely. Ask about the tiles or the sets. I keep the record tidy." and `ask character registrar about tiles` started the characters quiz.
- Why it is a problem: The room prose names only "the character registrar" and "the framer". The obvious noun `registrar` resolves to a different actor whose topics talk about mill paperwork and pseudo-code, which belong to another teaching area. I spent eight commands probing that actor before the characters lesson surfaced. This is accidental noun guessing rather than subject challenge.
- Evidence: Step 19. Screenshot `playtest-relay-08-racks-mosaics-signed.png` shows the room with both residents. Route the actor naming and topic text to `content-editor`.

### 3. No usable sign off command although the prose invites one

- Scope: in focus
- Command or click: `sign mark file`, `sign file`, `file marks`, `sign`, `put mark file`.
- Observed: Each returned "Nothing here answers to that. Have a look around, or type help for the controls." The mark file read "Two empty slots wait for two results. The framer points at the second slot each time a result goes in." The flags were set automatically when the two results were filed, and the south arch opened.
- Why it is a problem: The framer says "File both and the storey is signed" and the auditor says "Sign both and the vault is signed off", which reads as a player action. A player who tries to obey that wording gets five dead commands. The effect still happens automatically, so this costs confidence and time rather than progress.
- Evidence: Step 23. Route to `content-editor` for the wording, or to `code-lead` if a sign off command is intended to exist.

### 4. The named heat tape cannot be examined

- Scope: in focus
- Command or click: `examine paper tape`, `examine tape`, `examine heat tape`, `examine notice`, `read tape`.
- Observed: All five returned "Nothing here answers to that. Have a look around, or type help for the controls." The line "Heat haze off the racks and faster clicks." is present in the room prose and in the gallery prose.
- Why it is a problem: Minor. The telegraph is readable, so fairness is intact. A player who tries to study the tape as an object gets no response, which weakens the physical promise of a printed warning.
- Evidence: Step 2. Route to `content-editor`.

## Incidental findings (out of scope)

### I1. Hub description stays stale after the mark is recorded

- Scope: incidental, out of scope
- Command or click: `west` from the Records Office after `use calibration dial`, and again `west` from the Archive Loft at the end of the run.
- Observed: Both times the hub read "The east and north teaching sockets are dark until the ward's calibration mark is on record, and carry traffic once it is." The east port carried traffic both times.
- Why it is a problem: The room text contradicts the live state at the moment the player is using the newly opened port. Minor and confined to the hub.
- Evidence: Ward prerequisite step and step 31. Screenshot `playtest-relay-13-loft-to-hub.png`. Route to `content-editor`. Not investigated further.

### I2. Observation card stays blank after Nia writes on it

- Scope: incidental, out of scope
- Command or click: `ask Nia about observation card`, then `examine observation card`.
- Observed: Nia's scene said "She looks at the small space and writes the word chip in it anyway." `examine observation card` still showed "Feature: ______________" and "The feature line is still blank."
- Why it is a problem: The card and the scene disagree. Minor and confined to the ward prerequisite.
- Evidence: Ward prerequisite step 4. Route to `content-editor`. Not investigated further.

## Screenshots

- `playtest-relay-01-dock.png` area entry, lives 3
- `playtest-relay-02-gallery-hazard-prevented.png` gallery entry with key, lives 3
- `playtest-relay-03-gallery-gate-open.png` gallery up gate satisfied
- `playtest-relay-04-hall.png` hall, level start
- `playtest-relay-05-duck-handover.png` duck topic and handover
- `playtest-relay-06-deck-hazard-prevented.png` deck entry with carry token, lives 3
- `playtest-relay-07-counting-complete.png` carry token on lamp
- `playtest-relay-08-racks-mosaics-signed.png` stamp, frame and file results
- `playtest-relay-09-vault-gate-and-hazard-prevented.png` south gate and capacity rule entry, lives 3
- `playtest-relay-10-vault-complete.png` vault signed off
- `playtest-relay-11-loft-in-gate.png` hall in gate satisfied
- `playtest-relay-12-archive-complete.png` bale archive complete
- `playtest-relay-13-loft-to-hub.png` loft west to hub

## Priority list from the player's point of view

1. Make handover prose match inventory, so the boolean tag and the duck are carried when the NPC says they are. This is the only finding that can leave a player holding the wrong mental model of a required tool.
2. Distinguish the two racks residents, or rename the off-topic actor, so `registrar` reaches the characters lesson without eight probing commands.
3. Either add a working sign off command or remove the wording that invites one.
4. Register the heat tape as an examinable object, or stop describing it as a physical strip.
5. Hub and ward text mismatches are low priority and outside this focus.

## Verdict

The Relay Tower is playable and fair within this focus. A player who reads the room prose takes the three named countermeasures and loses no lives, sees every gate condition stated before the gate matters, and can solve each puzzle with ordinary commands. All five gates, eight topics, nine puzzles and seven rooms were reached in the running app. The two weak spots are interface level rather than puzzle level: items handed over in prose still need an explicit `take`, and one off-topic registrar actor obscures the characters lesson. Neither blocked progress. The score ended at 16 out of 24 with three lives intact, and the loft exit returned to the hub as claimed.
