# W7 content playtest: The Relay Tower (closure round)

- Date: 30 November 2026
- Purpose: content playability and effectiveness review
- Focus: The Relay Tower (area-1-2-1-data-representation)
- Entry: started a New Game, then loaded auto slot 1, recorded position `room-relay-dock` at turn 52. This skipped the out of scope Assistance Ward setup. Starting panel showed Score 0 / 24, Lives 3, Rooms visited 1 / 7, Ducks collected 0 / 2.
- Browser tools used: `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_evaluate`, `browser_take_screenshot`, `browser_tabs`, `browser_console_messages`, all through Playwright MCP in Code Mode. No console errors or warnings were present at the end.
- Screenshot note: the transcript and final panel below come from the first blind pass. The numbered screenshots were retaken in a second evidence pass so the on screen log is visible. They therefore show lower intermediate scores because the quizzes were not repeated in that pass. The commands and responses captured in them are the same as in the first pass.

## Method

I played with ordinary player wording taken from the room text. I loaded the dock save only to treat the ward as setup, as the brief directs. I did not open the walkthrough or any content card. I read `docs/content/difficulty-and-fairness.md` in full before playing. The ordered path, gate table and reachability table in the brief were treated as claims to check.

## Transcript, in encounter order

1. `look` in the dock. The room offered bold `Paper tape`, a bold `winding key` and a bold `interface plaque`. The taped key tag read `SET EVERY SWITCH, THEN TAKE THE UP STAIR`.
2. `examine paper tape` then `examine tape`. Both returned `Nothing here answers to that. Have a look around, or type help for the controls.`
3. `examine winding key` gave `A small brass winding key with a bright toothed head and a bow worn smooth by hands. A paper tag tied to it reads SET EVERY SWITCH, THEN TAKE THE UP STAIR.`
4. `examine interface plaque` gave `Raised lettering across its face reads NO SIGNAL UNTIL ASSISTANCE WARD CALIBRATION. THE ROUTE BACK REMAINS OPEN.`
5. `read paper tape`, `examine printed tape`, `read tape`. All three returned the same generic refusal.
6. `take key` returned the generic refusal. `inventory` showed `You are carrying practice key.` so the loaded state already held a ward key.
7. `up` from the dock while carrying that practice key. The gallery description appeared, then `Heat haze rolls off the racks. The clicks run faster and merge into one long whirr. A relay cover pops loose and drops at your feet. The maintenance tape prints a short apology and winds on. You are back in the relay hall... Lives: 2.`
8. `examine key` gave `A red thread hangs from its bow, and its only stamped label reads PRACTICE CABINET.`
9. `ask predecessor about duck` gave `He presses it into your hand. 'It sits here and with you at the same time. The tag says QBIT and it has 0 and 1 on one line. Do not ask me what it means. Nobody who made me collected ducks.'` with the side note `(You could ask about the duck.)`. `inventory` then read `practice key, Super(position) Duck.` The panel changed from Ducks collected 0 / 2 to 1 / 2 without a separate take.
10. `ask bin warden about boolean tag` gave a data types lecture and started a four question quiz. The tag did not appear.
11. I answered the data types quiz with `2`, `3`, `3`, `4`. Every answer received a full explanation. `Topic completed: Data types.` Score became 1. Inventory still had no tag.
12. `ask bin warden about tag` gave `She takes a small tag from her apron. 'Before you sort here, take the boolean type tag down to the training bit switch in the gallery...'` and inventory gained `boolean type tag`. The side note read `(You could ask the bin warden about the Boolean tag.)`
13. `ask bin warden about Boolean` gave `Ask me about the types, or about the legend.` `ask bin warden` returned the generic refusal.
14. `ask bin warden about the Boolean tag`, the exact phrase the game itself suggested, gave `She glances towards the counting deck. 'He means well with his carries. I want my samples typed first. Ask me what goes in each bin.'` No tag came from this wording.
15. `down`, `down`, `take winding key` gave `Taken.` Inventory then held `practice key, Super(position) Duck, boolean type tag, winding key.`
16. `up` into the gallery with the winding key. No hazard fired and Lives stayed at 2.
17. `use winding key on operating lever` gave `The key turns. The lever settles, the tick lands, and the gallery air cools off the racks. The shaft above unlocks.`
18. `up` from the gallery reached the Relay Hall. Gate one confirmed.
19. `examine route diagram` and later `examine diagram` both returned the generic refusal. `examine stamped housing` gave `SET EVERY SWITCH, THEN TAKE THE UP STAIR.`
20. `take carry token` gave `Taken.` `down` returned to the gallery. `use boolean type tag on training bit switch` gave `The tag fits the practice switch. A switch that is on or off belongs in the Boolean bin.`
21. `up`, then `north` entered the Counting Deck. No hazard fired while carrying the token. Lives stayed at 2.
22. `use carry token on lamp` gave `The token slots into the lamp and the spare ones stop dripping. The surveyor marks the last carry.` An unsolicited `Hint 1` about the bin warden appeared in this room.
23. `look`, `take tag` and `examine catch tray` gave no new item and the same stale warden hint. `examine lamp` changed the hint to the surveyor and tally rod.
24. `take integer type tag` gave `Taken.` The tag was clipped to the surveyor sleeve rather than dropped by the lamp.
25. `use integer type tag on tally rod` gave `That does not fit the mechanism here.`
26. `south` to the hall, then `east` opened the Mark Racks. Gate two confirmed despite the rejected tally action.
27. `registrar` and `character registrar` both returned the generic refusal. `talk registrar` reached `Talking with Character Registrar.` `ask registrar about characters` started the characters quiz. No mill paperwork appeared at any point.
28. The characters quiz was answered `3`, `3`, `2`, `4`. `Topic completed: Character representation.` Score 2.
29. `use stamp pad on glyph tile` gave `The stamp covers the chipped corner and the grey dust stays put.` `use glyph tile in mosaic frame` returned the generic refusal.
30. `talk framer`, then `ask framer about graphics`, started the graphics quiz. The framer prose said `Put both results in the two slots. The south arch opens on its own. There is no signing to do.`
31. The graphics quiz was answered `4`, `3`, `3`, `2`. `Topic completed: Graphics representation.` Score 3. A `Hint 1` about the registrar and chipped tile appeared during this quiz.
32. `put glyph tile in mosaic frame` gave `You put it down.` `use glyph tile on mosaic frame` gave `You set the checked tile into the frame. It settles into the first slot and holds. The character result and the image result are both on record... The south arch opens by itself.` Score 4.
33. `take capacity rule`, `west`, `south` entered the Signal Vault. No hazard fired. Gate three confirmed.
34. `take tone wedge`, `take depth comparison card`, `take capacity comparison slip` each gave `Taken.` `use tone wedge on sound bench` gave `You seat the wedge and take a clean sample.` `use capacity rule on ladder` completed `Topic completed: Sound representation.` and filled the ledger. Score 5.
35. `hint` in the vault gave `The sampler sets a wedge on the bench... A loose wedge lets a sample drift.` This repeated an already completed action.
36. `north`, `east`, `use depth comparison card on glyph tile` and `use capacity comparison slip on mosaic frame` completed `Topic completed: Data storage units.` Score 7.
37. `west`, `in` entered the Archive Loft. Gate four confirmed.
38. `take bale cord` and `take ratio measure` gave `Taken.` `ask packer about compression` started a five question quiz. The auditor and framer wording both included `There is no signing to do.`
39. The compression quiz was answered `1`, `4`, `3`, `3`, `2`. `Topic completed: Data compression.` Score 8.
40. `use bale cord on press` gave `The cord tightens and the press accepts the bale.` `use ratio measure on press` gave `That does not fit the mechanism here.`
41. `hint` twice in the loft gave Hint 1 and Hint 2 about lossless, the ratio and `Decide what your file needs before you commit.` No performable action was named.
42. `set lossless`, `tell packer lossless`, `use ratio measure on bale`, `press bale`, `examine bale`, `examine dial`, `use ratio measure on dial`, `use bale cord on ratio measure` and a second `use ratio measure on press` all failed or gave generic refusals. `help` confirmed the verb set contains no set command, only `use <item> on <target>`.
43. `ask packer about press` gave `Bale by a method that keeps the file usable and state the ratio. The press will not guess for you.` A third `hint`, after the two turn wait, gave Hint 3: `The measure in your hand belongs to that link. Work out what it is for before you use the press.`
44. `out`, `south` to the vault, then `use ratio measure on ladder` gave `The measure reads the original against the packed size. The ratio needs both, in the same units. The packer ties the last cord... The way out opens.` Score 9. This solved the archive puzzle.
45. `north` to the hall and `north` to the deck. `ask surveyor about binary` started a quiz. I answered `3`, `2`, `4`, `4`. `Topic completed: Number conversion.` Score 10.
46. `south`, `down` to the gallery. `ask engineer about Boolean` started a two question free check, pass 2 of 2. I answered `2`, `3`. `Topic completed: Switch to bit.` Score stayed at 10, so this is the unscored quiz.
47. `up`, `in`, then `west` from the loft reached `The Network Hub`. Gate five confirmed. Final panel: Score 10 / 24, Lives 2, Rooms visited 7 / 7, Ducks collected 1 / 2, eight topics covered.

## Findings

### 1. Bold paper tape cannot be examined

- Scope: in focus
- Command or click: `examine paper tape`, `examine tape`, `read paper tape`, `examine printed tape`, `read tape`
- Observed: `Nothing here answers to that. Have a look around, or type help for the controls.` for all five. The room says `Paper tape threads the wall in a loose loop, its newest strip headed CROESO` and `The paper tape says the tower is strict about proofs. It does not say what happens if you ignore it.` The help legend says `Bold marks something you can examine or use.`
- Why it is a problem: the tape is presented as an affordance and holds the printed warning named by the closure item, but the player can read it once in the arrival prose and never again. Neither of the two obvious noun forms works.
- Evidence: steps 1 to 5, screenshots `playtest-relay-closure-01.png` and `playtest-relay-closure-02.png`.
- Player goal and information: learn the tower rule before risking a life. The warning was available in the arrival text, so progress was not blocked, but recall was not possible.

### 2. Wrong key costs a life without identifying the cause

- Scope: in focus
- Command or click: `take key`, then `up` from the dock while carrying the ward practice key
- Observed: `take key` gave the generic refusal. `inventory` gave `You are carrying practice key.` `examine key` gave `its only stamped label reads PRACTICE CABINET.` `up` gave `A relay cover pops loose and drops at your feet... You are back in the relay hall... Lives: 2.`
- Why it is a problem: there are two keys with similar names. The hazard text names neither the missing item nor the countermeasure, so the player cannot say why they failed or what to try next. This was my own mistake, but the feedback did not repair it.
- Evidence: steps 6 to 8, screenshot `playtest-relay-closure-03.png`.
- Failure and retry: the return was short, score and duck were preserved, so friction was low. The explanation was absent.

### 3. The Boolean tag handover phrase points at a dead topic

- Scope: in focus
- Command or click: `ask bin warden about boolean tag`, then `ask bin warden about the Boolean tag`, then `ask bin warden about tag`
- Observed: the first phrase started the data types quiz. The exact suggested phrase gave `She glances towards the counting deck... Ask me what goes in each bin.` The bare phrase gave `She takes a small tag from her apron...` and added `boolean type tag` to inventory. The NPC side note said `(You could ask the bin warden about the Boolean tag.)`
- Why it is a problem: the game recommends a phrasing that does not deliver the tag. The closure item expected the Boolean tag phrasing to hand the item over. I recovered after the quiz, so the tag was obtainable, but the suggestion misdirected.
- Evidence: steps 10 to 14, screenshot `playtest-relay-closure-04.png`.
- Next attempt changed: yes, after dropping the article and adjective the tag arrived.

### 4. Bare `registrar` does not reach the local registrar

- Scope: in focus
- Command or click: `registrar`, `character registrar`, `talk registrar`
- Observed: the first two gave `Nothing here answers to that. Have a look around, or type help for the controls.` `talk registrar` gave `Talking with Character Registrar.` and `ask registrar about characters` opened the characters quiz.
- Why it is a problem: the closure item expected the bare noun to reach the Relay Tower registrar. It does not. The unwanted mill paperwork answer did not appear, which is the positive part of the claim, but the bare noun route failed.
- Evidence: step 27, screenshot `playtest-relay-closure-09.png`.
- Next attempt changed: yes, `talk registrar` worked.

### 5. Hints lag the room and outlive the puzzle

- Scope: in focus
- Command or click: `hint`, plus automatic `Hint 1` lines after ordinary commands
- Observed: the surveyor and tally rod hint followed me into the Mark Racks. The framer and chipped tile hint followed me into the Signal Vault. `hint` in the vault after the sample was complete said `The sampler sets a wedge on the bench... A loose wedge lets a sample drift.` Hint 3 about the packer followed me into the Counting Deck and the Switch Gallery.
- Why it is a problem: the hint names a solved task or a puzzle in another room. It does not identify the stalled step, which weakens the graduated ladder as a support for a stuck player.
- Evidence: steps 22, 23, 31, 35, 36, 43, screenshots `playtest-relay-closure-08.png` and `playtest-relay-closure-10.png`.
- Note: the Hint 3 chain did help me solve the archive puzzle. It pointed at the capacity link without giving the command, which matches the difficulty guidance.

### 6. Accepted trace mismatch: integer tag on tally

- Scope: in focus
- Command or click: `use integer type tag on tally rod`
- Observed: `That does not fit the mechanism here.` The next `east` from the hall opened the Mark Racks, so `counting-done` was already set by the lamp action.
- Expected claim: brief step 6, `return and USE it on tally to set counting-done`.
- Why it is a problem: the named action is dead. Progress still happened, so there is no soft lock, but the trace describes a step a player cannot perform.
- Evidence: steps 25 and 26, screenshot `playtest-relay-closure-08.png`.

### 7. Accepted trace mismatch: glyph tile into frame wording

- Scope: in focus
- Command or click: `use glyph tile in mosaic frame`, then `use glyph tile on mosaic frame`
- Observed: `use glyph tile in mosaic frame` gave the generic refusal. `use glyph tile on mosaic frame` gave `You set the checked tile into the frame... The south arch opens by itself.`
- Expected claim: brief step 7, `USE glyph tile in mosaic frame`.
- Why it is a problem: a small phrasing trap. The supported `use <item> on <target>` form works and the help text advertises it, so the impact is minor.
- Evidence: steps 29 and 32.

### 8. Accepted trace mismatch: ratio measure target

- Scope: in focus
- Command or click: `use ratio measure on press`, then `use ratio measure on ladder` in the Signal Vault
- Observed: the loft command gave `That does not fit the mechanism here.` The vault command gave `The measure reads the original against the packed size... The way out opens.` and earned a point.
- Expected claim: brief step 13, `USE cord on press, then ratio measure on press; solve the archive puzzle`.
- Why it is a problem: the named action is dead. The real solution needs a cross room link that Hint 3 supports, so the game is fair, but the expected outcome does not match the running app.
- Evidence: steps 40, 43 and 44, screenshots `playtest-relay-closure-11.png` and `playtest-relay-closure-12.png`.

### 9. Painted route diagram cannot be re-read

- Scope: in focus
- Command or click: `examine route diagram`, `examine diagram`
- Observed: both gave `Nothing here answers to that. Have a look around, or type help for the controls.`
- Why it is a problem: the hall prose names the diagram as the source of the arch names, so a player may want to look again. The gate conditions are also stated in the room prose, so clue access still holds. This is a minor recall issue.
- Evidence: step 19, screenshot `playtest-relay-closure-06.png`.

## Incidental findings (out of scope)

None recorded. The hub prose mentions a ward calibration socket condition after gate five, but I did not test it because the brief treats the ward as setup.

## Confirmation summary

- Five gates: all confirmed. Gallery up opened after the lever tick. Hall east opened after the carry lamp. Hall south opened after the mosaic result. Hall in opened after the ledger result. Loft west reached the Network Hub after the archive solution.
- Eight topics: all confirmed covered in the final panel. Data types, Character representation, Graphics representation, Sound representation, Data storage units, Data compression, Number conversion, Switch to bit. The last one was unscored and matches the free rehearsal check.
- Nine puzzles: the app does not label its authored puzzle count on screen, so I cannot confirm the exact figure of nine by play alone. I did confirm these successful targeted actions: winding key on operating lever, Boolean tag on training switch, carry token on lamp, stamp pad on glyph tile, glyph tile on mosaic frame, tone wedge on sound bench, capacity rule on ladder, depth card on glyph tile, capacity slip on mosaic frame, bale cord on press, ratio measure on ladder, plus both automatic sign offs when the two results were on record. Three of those differ from the brief wording as recorded in findings 6, 7 and 8.
- Duck handover: confirmed. The predecessor pressed `Super(position) Duck` into my hand with no take command, the counter moved from 0 / 2 to 1 / 2, the name survived, and the `0 and 1` joke survived verbatim.
- Three prevented entry hazards: confirmed. Gallery entry was safe with the winding key, Counting Deck entry was safe with the carry token, and Signal Vault entry was safe with the capacity rule. The one hazard that fired was caused by my carrying the ward key instead, recorded in finding 2.
- Sign off wording: confirmed. Both the framer and the auditor say `There is no signing to do.` No dead signing or filing command was invited by their prose. The marks and signals results took effect when both outputs were on record.
- Paper tape closure item: not confirmed, see finding 1.

## Difficulty and fairness assessment

- Goals and obstacles: clear throughout. Each room names the resident, the stuck mechanism and the exit condition in plain prose.
- Clue access: the stamped housing and engineer lever give two clues for the gallery gate. The route diagram gives the arch list in room prose, though it cannot be re examined. The lamp tape and surveyor remark point to the carry. The framer, auditor and packer each name both required results.
- Puzzle fairness: the puzzles rely on world rules stated nearby. The archive puzzle was the hardest step because the press action in the brief is dead. Hint 3 let me form the correct hypothesis and then act.
- Hints: graduated two to four levels, never gave the command directly. Their weakness is the stale room targeting in finding 5.
- Combat readability: every quiz named the assessor and topic, showed numbered options, stated the pass mark and wrong answer allowance, and explained each answer and each distractor. No timers appeared. Pass marks ranged from two of two to four of five.
- Failure and retry: one life was lost. The level start return was short and preserved score, topics, inventory and duck. No quiz was failed deliberately, so quiz retry friction was not exercised. Hazard feedback was weak as recorded in finding 2.
- Age appropriateness: the questions sit at GCSE standard, use spec vocabulary and offer plausible distractors drawn from real misconceptions. The challenge comes from application and cross room links, not from hidden vocabulary. The main avoidable friction is the parser near misses in findings 1, 3 and 4.
- Time to first insight: the dock tag gave the lever action immediately. First meaningful insight arrived within two commands. The archive puzzle took three hint levels and several failed commands.
- Repeated actions with no new information: the tape examines, the diagram examines, the registrar bare noun attempts and the failed press setting attempts.
- Abandonment point: none. I reached the Network Hub with two lives left.
- After failure or hint I could say what to try next and do it, except at the first hazard where the text gave no reason.

## Player verdict

The Relay Tower closure round is playable end to end and the eight topics, five gates, duck beat and three countermeasures all work in the running app. The teaching is readable and the quizzes explain themselves well. The friction is concentrated in noun and topic phrasing rather than in the Computer Science content. A player who reads the room text and uses the advertised `use item on target` form will finish. The trace handed to testers names three actions that the app rejects, and the NPC hint for the Boolean tag points at a response that does not hand it over. These are worth fixing before the area is treated as settled.

## Priority list from the player point of view

1. Make the Boolean tag handover honour the phrase the warden suggests, or change the suggestion to `tag`.
2. Make bare `registrar` reach the local registrar, or remove the expectation that it will.
3. Make `examine paper tape` show the printed warning, since the tape is bolded as an affordance.
4. Correct the accepted trace for the integer tag, the glyph tile preposition and the ratio measure target so testers are not sent to dead actions.
5. Clear or retarget hints when a room changes or a puzzle completes, so they describe the current stalled step.
6. Improve the gallery hazard message so it names the missing countermeasure and the player can explain the life loss.
7. Allow `examine route diagram` so the painted clue can be recalled.

## Follow-up recheck with the fresh ward export

- Date: 30 November 2026
- Scope: focused recheck only. No new full playthrough and no investigation outside the Relay Tower.
- Setup: a new isolated browser context (`relay-fresh-export`) was created, a New Game was started, and `.opencode/scratchpad/content/global/savegames/ward-complete-save.json` was imported through the Import button. `Game imported.` appeared and the hub east socket carried traffic. I entered `room-relay-dock` with plain `east`. The imported game was fresh: Score 0 / 24, Lives 3, Ducks 0 / 2.
- Caveat: the fixture carried the ward practice key, so I took the dock `winding key` and used it on the operating lever to reach the hall, and I used the Boolean tag on the training switch plus the carry token on the lamp to reach the racks. Those were minimal route actions, not new content tests.
- Screenshots for this recheck: `playtest-relay-closure-14.png` (hall), `playtest-relay-closure-15.png` (Boolean tag), `playtest-relay-closure-16.png` (registrar).

### Result 1. Dock paper tape, now nameable

- `examine paper tape` gave `A strip of paper tape threads the wall in a loose loop, its newest length headed CROESO, a welcome printed for anyone who arrives. Heat haze off the racks and faster clicks. The paper tape says the tower is strict about proofs.`
- `examine tape` gave exactly the same text.
- `read paper tape` gave `Nothing here answers to that. Have a look around, or type help for the controls.` The help list does not include a `read` verb, so this is outside the supported command set.
- Change to finding 1: the defect was a stale save artefact for both supported examine forms. Finding 1 is withdrawn for `examine paper tape` and `examine tape`. The fixture confirms `item-paper-tape` is now nameable and the printed warning is re-readable. The `read` failure is not counted as a defect.

### Result 2. Hall route diagram

- `examine route diagram` gave `Nothing here answers to that. Have a look around, or type help for the controls.`
- `look` gave `A route diagram painted on the floor shows five arches, one for each way out, with the names written beneath them in a careful hand.` and later `East stays shut until the carries are counted, south until the marks are filed, and in until the vault is signed off.` with `Exits: down, north, east, south, in`.
- The diagram is prose only, not an examinable item. The arch conditions remain available from `look`.
- Change to finding 9: withdrawn as a defect. The conditions are not lost and the prose is the intended delivery surface. Screenshot `playtest-relay-closure-14.png`.

### Result 3. Local registrar in the racks

- First attempt with `talk registrar` gave `Talking with Character Registrar.` and `She smooths a form that was already smooth. 'Lovely. Ask about the tiles or the sets. I keep the record tidy.'`
- `ask registrar about characters` gave `She straightens the already straight row. 'Every mark gets a number. I do not care which set you choose, so long as you write it down. Take the check when you are ready.'` followed by the case lid question `Which two standardised character sets does it name?` and `Question 1 of 4`.
- No mill paperwork appeared. The local Relay Tower registrar answers and starts the characters lesson.
- Note: on the first pass the characters quiz did not start because a bin warden quiz from result 4 was still active. I completed that quiz, left the conversation, and repeated the two commands. The clean transcript above is from the second attempt.
- Change to finding 4: none. In this fresh fixture I also typed the bare noun `registrar` from a neutral state and it still gave `Nothing here answers to that.` The bare noun route remains broken.

### Result 4. Boolean tag phrasing

- `ask bin warden about the Boolean tag`, the phrase the warden herself suggests, gave the data types lecture and started `Question 1 of 4`. `inventory` after that command read `You are carrying practice key, winding key.` with no tag.
- `ask bin warden about tag` gave `She takes a small tag from her apron. 'Before you sort here, take the boolean type tag down to the training bit switch in the gallery...'` and `inventory` then read `You are carrying practice key, winding key, boolean type tag.`
- The bare noun `tag` hands over `item-boolean-type-tag`. The suggested phrase does not.
- Change to finding 3: none. The defect reproduces on the regenerated fixture and is not a stale save artefact.

### Recheck summary

- Finding 1: withdrawn for the two examine forms. `read` is out of scope because the verb does not exist.
- Finding 3: unchanged and confirmed on the fresh export.
- Finding 4: unchanged on the fresh export; bare `registrar` still fails while `talk registrar` works.
- Finding 9: withdrawn. The diagram is prose only by design and `look` still exposes all arch conditions.
- Priority list amendment: item 3 and item 7 are removed. Item 1 and item 2 remain, with item 1 now the top player-facing issue.

## Final recheck of findings 2 and 3

- Date: 30 November 2026
- Purpose: content playability and effectiveness review
- Focus: The Relay Tower (area-1-2-1-data-representation)
- Setup: a fresh isolated browser context named `relay-final-recheck` was created, a New Game was started, and `.opencode/scratchpad/content/global/savegames/ward-complete-save.json` was imported through the Import button. `Game imported.` appeared. The panel showed Lives 3 and `You are carrying practice key.` No winding key was taken. The hazard was exercised first so it ran against the untouched fixture state. No other content area was opened.
- Screenshots: `playtest-relay-closure-17.png` (dock prompt before `up`), `playtest-relay-closure-18.png` (hazard feedback and hall return), `playtest-relay-closure-19.png` (warden side note and tag handover), `playtest-relay-closure-20.png` (inventory with the tag). The browser console reported no errors or warnings.

### Result A. Finding 3, the Boolean tag prompt, now closed

- Commands in the hall, in order: `talk bin warden`, `ask bin warden about legend`, `ask bin warden about bins`, `ask bin warden about tag`, `inventory`. No other tag phrasing was tested. The legend and bins asks were used only to surface the side note format before the tag ask.
- Observed side note after `ask bin warden about legend`: `(You could ask the bin warden about the legend.)` This established the side note surface.
- Observed after `ask bin warden about tag`: `She takes a small tag from her apron. 'Before you sort here, take the boolean type tag down to the training bit switch in the gallery. A transistor switch becomes the Boolean bin once you have linked them. It is a short hop and it gives the bins a proper standard.'`
- Observed side note on the same response: `(You could ask the bin warden about tag.)` The word `tag` appears without an article, matching the corrected C1 prompt.
- Observed after `inventory`: `You are carrying practice key, boolean type tag.` No `take` command was issued between the handover and the inventory check.
- Player goal and next step: the advertised wording now grants `item-boolean-type-tag` directly, so a player can act on the side note without guessing a different phrase. In the earlier round the game suggested a phrase that did not hand over the item. The corrected prompt supplies the workable wording inside the game.
- Change to finding 3: closed. The side note advertises bare `tag`, the response is the handover, and the item arrives without a separate take. Note that the bare tag side note is rendered with the handover response, while the side note visible before the ask advertised `legend`.
- Evidence: screenshot `playtest-relay-closure-19.png` shows both the bare tag side note and the handover. Screenshot `playtest-relay-closure-20.png` shows the inventory line.

### Result B. Finding 2, the gallery hazard feedback, now closed

- Commands: `inventory` in the hub gave `You are carrying practice key.` `east` reached `The Relay Dock`. `up` was entered without taking the `winding key` on the bench.
- Observed after `up`: `Heat haze rolls off the racks and the clicks merge into one long whirr. A relay cover pops loose and drops at your feet. A practice key will not cool a rack that runs hot. The winding key on the dock bench is the one you need. Take it before you come up, and use it on the operating lever to keep the racks cool for good. The maintenance tape prints a short apology and winds on. You are back in the relay hall, and the racks keep clicking as if nothing happened.`
- Observed state change: the panel moved from Lives 3 to Lives 2, and the game returned to `The Relay Hall` with `Exits: down, north, east, south, in`.
- Cause and countermeasure: the text names the cause as the practice key failing to cool a hot rack and names the winding key on the dock bench plus the operating lever as the countermeasure. It does not claim that a key is held.
- Player goal and next step: a player can now explain the life loss and act on it by going down, taking the winding key and returning to use it on the operating lever. In the earlier round the text gave no reason for the loss.
- Change to finding 2: closed.
- Evidence: screenshot `playtest-relay-closure-17.png` shows the dock prompt with the winding key still on the bench. Screenshot `playtest-relay-closure-18.png` shows the full failure text and `Lives: 2`.

### Closure summary

- Finding 2: closed.
- Finding 3: closed.
- Priority list amendment: priority item 1, the Boolean tag phrasing, and priority item 6, the gallery hazard message, are resolved and can be removed. Priority item 2, the bare `registrar` noun, was not retested in this focused round and remains open from the earlier round.
- No new findings were recorded. No card or code was edited.
