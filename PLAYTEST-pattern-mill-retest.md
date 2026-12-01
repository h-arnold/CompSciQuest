# Playtest retest: 1-4-programming-constructs, The Pattern Mill Zone A

Date: 2026-12-01

Purpose: content playability and effectiveness review.

Focus: 1-4-programming-constructs (The Pattern Mill, Zone A of section 1.4). This is a focused retest of findings closed since `PLAYTEST-pattern-mill.md`. Only this area was played. No complete playthrough was attempted.

Setup: the app at `http://localhost:5173/CompSciQuest/` was already serving with HTTP 200. A New Game was opened to clear the title overlay, then the committed tutorial complete save was imported through Saves, Import. The sidebar confirmed The Network Hub, 3 lives, score 0. The route then followed ordinary exploration from the hub north through the concourse into the mill. Quiz questions were read and answered from the teaching in the rooms. No walkthrough was used as a command script.

Tools used: Playwright MCP `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_press_key`, `browser_file_upload`, `browser_evaluate` and `browser_take_screenshot`. Browser state was read only to confirm flag and hint state that the game itself persists.

Screenshots are in `playtest-pattern-mill-retest/`. Every screenshot named below was taken from the running app.

## Transcript of the retest

Commands a player actually typed are listed with the observable output where it matters. Quiz answers are given as the numbers typed, with the question recalled from the log.

1. `look` in the Network Hub. The north socket read THE RULE MACHINE.
2. `north`. The Rule Machine Concourse. Lives 3.
3. `east`. The Pattern Bureau. East door legend UNTIL A DEMONSTRATION IS ON RECORD.
4. `ask loomwright about shapes`. Gave the five flowchart shapes. Ended "(You could ask for the demonstration.)"
5. `ask loomwright about pattern`. Explained pseudo code and ended "(You could ask about the shapes.)"
6. `ask loomwright for demonstration`. Four question quiz. Answers 1, 2, 2, 1 all correct. Explanation after answer 1: "Correct. Pseudo-code is an informal way of writing an algorithm: plain words that record the steps, with no strict programming-language syntax to satisfy. It is a draft to be read and corrected by people, never code for the loom to run." Pass: "Topic completed: Algorithms and pseudo-code." and "You earned 2 points."
7. `east`. The Warp Walk. Four glass section lights named ORDER, COLOURS, COUNTS and END, all four dark.
8. `north`. The Threading Order. Pattern paper gave ground, first stripe, cross-stripe, border, hem.
9. `ask dresser about order` gave a catch all. `ask dresser for demonstration` gave the teaching and asked for the order first.
10. `ask dresser about dressing order`, then `ask dresser for demonstration`. Four question quiz. Answers 1, 3, 4, 2 all correct. Final explanation: "Correct. Sequence keeps the steps one after another, each carried out in the order the card writes them. Change the order and the cloth changes with it, even though every step is still on the card. That is the lesson the cousin's crossed dressing lines teach: keep the written order and the cloth comes out as the card says." No line code followed. Pass and 2 points.
11. `give sequence card to dresser`. Item first word order worked: "You hand the sequence card to the Warp Dresser." Screenshot `01-one-point-grammar.png` was taken shortly after.
12. `put shade cards on step hangers`. Puzzle solved, ending "You earned 1 point." Singular grammar confirmed.
13. `take else plate`. `south`. `out` to the Bobbin Window. `take shed plate`. `use addressing plate` returned "You work the letter rack and the slopped addresses read true again."
14. `in`. `south` to the Weft Counter. `hazard-dye-pad` fired on first entry, one life lost, return to the Bureau. Lives 2. This is the scripted loss the expected path predicts.
15. `east`. `south` back to the Weft Counter with no second hazard.
16. `ask tally about count`. Gave for i = 1 to 10, next i and count = count + 1.
17. `ask tally about pad`. Crackle test performed.
18. `ask tally about count known`. Verbatim: "Count-controlled, again. Good, because the cousin pressed an extra tooth into the ratchet and stamped +1 on its back, so the count comes out nine, or eleven, or never stops at all. A count with a tooth too many cannot promise anything. Pry that extra tooth out of the ratchet, then seat the ratchet back in its cradle. It takes one tooth for every pass, so the count grows by one each pass. Book your figure with me before the shuttle runs, and I will hold you to it." Screenshot `02-corrected-ratchet-wording.png`.
19. `ask tally about prediction`. Ledger opened for a figure booked before the run.
20. `ask tally for demonstration`. Eight question quiz. Answers 2, 3, 3, 1, 3, 2, 2, 2 all correct. Question 1 asked how many passes for i = 1 to 10. Its explanation included "Reading the to as leaving the end value out gives 9. That is the very slip the cousin's extra tooth made look true: a for loop takes the end value as well as the first." This is the extra tooth wording the brief associates with q-pc-13. Every explanation read in this quiz was free of specification line codes. Pass and 2 points.
21. `give tally count card`. "You hand the count card to the Weft Tally."
22. `examine counting ratchet`. "lifted half out of its cradle" with numbers running past ten to a tooth bearing no number. `examine slip tooth`. Stamped +1 on its back.
23. `use ratchet`. Bare use now refuses: "Your cousin's extra +1 tooth is still in the ratchet. Pry that tooth out with the slip tooth, then set the ratchet back in its cradle so one tooth serves one pass." No false success. Screenshot `03-bare-use-ratchet-refuses.png`.
24. `hint` at this gate returned a Bobbin Window hint about the intake bell and despatch plate, not the ratchet. `hint ratchet` returned "No hints available here." `hint puzzle-seat-the-ratchet` returned the next Bobbin Window hint. `hint count` returned the third Bobbin Window hint. The persisted save showed only `hint-bobbin-window` with `levelsShown` of 1, 2 and 3, and `turns-since:puzzle-seat-the-ratchet` at 24. See finding 1.
25. `take bell wire`. `north`. `out`. `use bell wire on intake bell`. Bell repaired, "You earned 1 point."
26. `in`. `south` back to the Weft Counter. `hint` now returned the Weft Tally ladder: "The Weft Tally counts everything, including her own passes and Tuesdays. A bound of ten means ten to the pattern, no more and no fewer. Ask her to count aloud again before you run the loom. Let the chalk on the bailing bench show what the bound divides."
27. `hint` immediately after returned "Think about it for a moment. Give it 2 turns. One ordinary command and you can ask again." `look` supplied the ordinary command.
28. `hint` returned level 2: "Iteration with a set count keeps its promise through an incremental count. Each pass adds one, as in count = count + 1, and the bound stops the asking. The slip tooth is the cousin's addition. It has been telling the ratchet otherwise, so the loom cannot hold ten." Screenshot `04-ratchet-hint-l2.png`.
29. `hint` after a cooldown, `examine counting ratchet`, `hint` returned level 3: "Look again at the slip tooth and the counting ratchet. The tooth is the cousin's addition, stamped +1 on its back. The ratchet sits half lifted from its cradle. Pry the extra tooth out, then set the ratchet back in its cradle so one tooth serves one pass. Setting it back alone leaves that extra tooth in the count, still lying to it. Make your prediction to the Weft Tally before the loom runs." Screenshot `05-ratchet-hint-l3-correct-mechanic.png`.
30. `take slip tooth`. `use slip tooth on ratchet`. "The slip tooth comes out of the ratchet. The chalk line reads count = count + 1." `use counting ratchet`. "The ratchet seats true: one tooth, one pass." followed by the completion text "The loom runs and the ratchet takes one tooth for every pass, no tooth for anything else. You count with the Weft Tally, one pass at a time." and "You earned 1 point." The persisted save showed `weft-counted` true and `puzzle-seat-the-ratchet` phase `solved`. Screenshot `06-ratchet-puzzle-solved.png`.
31. `north`. `in` to the Colour Court. `ask opener about if and else` taught selection and case select.
32. `ask opener for demonstration`. Six question quiz. Answers 2, 2, 1, 2, 3, 4 all correct. Pass and 2 points. Explanations were free of line codes.
33. `inventory` showed else plate, shed plate, bell wire, slip tooth, selection card. `give opener selection card` filed the card and the handover worked.
34. `show opener shed plate` returned "That is still needed for something unfinished here." `give opener else plate` returned the same. `inventory` still showed both plates. Screenshot `07-plates-not-consumed.png`.
35. `put shed plate in diamond slot` worked: "The shed plate seats into the diamond slot it was cut for." `put else plate in plain rectangular slot` and `put else plate in rectangular slot` both returned "Nothing here answers to that. Have a look around, or type help for the controls." `put else plate in frame` worked: "The else plate finds its plain rectangular slot beside the diamond." See finding 3.
36. `use pick trolley`. Shed puzzle solved, including "The twelve lifts: twelve or more means twelve as well, the plate notes, in the small blameless way of plates." and "You earned 1 point." `colours-lifted` true and `puzzle-lift-the-shed` phase `solved`. Screenshot `08-plates-seated-shed-solved.png`.
37. `out`. `down` to the Endless Selvedge. `ask warden about until` taught repeat until and while repeat.
38. `ask warden for demonstration`. Six question quiz. Answers 1, 3, 1, 4, 2, 3 all correct. Pass and 2 points. Explanations were free of line codes.
39. `give warden condition card` filed the card. `put until plate in exit frame` and `put rogue thread in counterfoil drawer` each solved their puzzle and each awarded "You earned 1 point."
40. The persisted save then showed all six fix flags true: `bell-mended`, `threading-ordered`, `colours-lifted`, `weft-counted`, `condition-plate-set` and `rogue-thread-filed`.
41. `up` to the Warp Walk. `examine section lights` returned "ORDER burns steady, COLOURS burns steady, COUNTS burns steady, END burns with both wicks, the first wick and the second wick." There was no dangling dark fragment in that response. `look` in the same state still read "All four are dark." See finding 2 and screenshot `09-section-lights-live-state.png`.
42. `south` to the Weft Counter. `ask tally about Dierdre` gave the reward verbatim: "\"Cast on,\" she says, and the wool begins: the pigeonholes fill row by row, the mill's arrays in one line of slots, the first stitch at position zero. \"Count the passes.\" One hundred and ten. One hundred and eleven. Exactly one hundred and twelve. The count lands exact, and the wool ends where the cloth ends. \"Cast off.\" The last stitch takes its neighbour's loop, the work holds, and there in her hands, counted stitch by stitch, is Dierdre: a duck made of wool, warm from the counting, with a woven memorandum sewn in under one wing in her short, final hand. She hands Dierdre over.\n\nMADE OF WOOL. NOT FOR USE IN THE BATH. HAND WASH ONLY. DO NOT TUMBLE DRY. DO NOT IRON. DO NOT DRY CLEAN." Screenshot `10-dierdre-reward.png`.
43. `inventory` showed bell wire, slip tooth, Dierdre. `examine Dierdre` repeated the exact care instructions and "counted stitch by stitch to exactly one hundred and twelve." The sidebar showed Ducks collected: 1 / 3.
44. `north`. `east`. The rail door opened on the five proofs. The Finished Rail text described global and local variables and the six by five rota array. `ask loomwright about audit`. Four question quiz. Answers 3, 1, 2, 2 all correct. Pass, "You earned 3 points." and `master-demonstrated` true. Screenshot `11-rail-audit-master-demonstrated.png`.

## Retest claims checked

1. Ratchet wording and completion. Confirmed. `ask tally about count known` asked the player to pry the extra tooth out and seat the ratchet back in its cradle. Bare `use ratchet` refused with the same instruction and no false success. `use slip tooth on ratchet` then `use counting ratchet` completed the puzzle, awarded one point and set `weft-counted`. Steps 18, 23 and 30.
2. Ratchet hint. Confirmed with one qualification. Once served, the ladder gave observation first at level 1, a two turn cooldown, a level 2 connection naming the slip tooth as the cousin's addition, and a level 3 instruction to pry the extra tooth out and seat the ratchet. It also warned that seating alone leaves the extra tooth in the count. At the gate itself the hint resolver served the Bobbin Window ladder first. See finding 1. Steps 24 to 29.
3. Plate seating, show and give, card handover. Confirmed. `put shed plate in diamond slot` and `put else plate in frame` both seated plates. `show opener shed plate` and `give opener else plate` were refused with "That is still needed for something unfinished here." and neither plate left the inventory. `give opener selection card` handed the card over. One natural phrasing still failed. See finding 3. Steps 33 to 36.
4. Section lights. Confirmed for the examine response. `examine section lights` reported every light lit and both END wicks, with no dangling dark fragment. The room description still said all four were dark. See finding 2. Step 41.
5. Quiz explanations. Confirmed. More than three explanations were read after answering, from the Bureau, Threading Order, Weft Tally, Colour Court, Selvedge and Rail quizzes. None showed a specification line code such as (L1253). The Weft Tally question on a for loop to ten explained the result with "the cousin's extra tooth", and no explanation described a missing tooth. Steps 6, 10, 20, 32, 38 and 44.
6. One point grammar and item first give. Confirmed. Point awards read "You earned 1 point." on the shade cards, bell wire, ratchet, both plates and both selvedge actions. `give sequence card to dresser` was accepted. Steps 11 and 12.
7. Dierdre. Confirmed. The reward ask fired once all six fixes held. The count was "One hundred and ten. One hundred and eleven. Exactly one hundred and twelve." The care instructions matched the directive word for word and were repeated by `examine Dierdre`. Ducks collected read 1 / 3. Steps 42 and 43.
8. Win scope. `master-demonstrated` was set at the rail with score 19 of 19 and 2 lives, while status stayed `playing` and no `game-won` flag was present. This is expected from the tutorial complete shortcut save and is not recorded as a defect. Step 44.

## Findings

### 1. The ratchet hint ladder is not served while the bell puzzle is still active

- Scope: in focus
- Command or click: `hint` in the Weft Counter while `puzzle-seat-the-ratchet` was active and `turns-since:puzzle-seat-the-ratchet` stood at 24
- Observed: "The window's trade runs both ways, bobbins in and cloth out, and just now neither way says the right thing. What comes in should be announced by the intake bell, and the bell has hung silent since the cousin wrote his note about focus. What goes out should be addressed by the despatch plate, and its addresses have stopped reading as places. Stand at each end of the window. Ask what each instrument is for and what it would take to do its work again." `hint ratchet` gave "No hints available here." `hint puzzle-seat-the-ratchet` and `hint count` gave the second and third Bobbin Window hints. The save held only `hint-bobbin-window` with `levelsShown` of 1, 2 and 3. After `use bell wire on intake bell` solved the bell puzzle, a plain `hint` in the same room returned the Weft Tally ladder and escalated through the three correct levels.
- Why it is a problem: the accepted route mends the ratchet before the bell, so a player stuck at the mill's hardest gate is directed to a different room. The ladder itself is fixed and does give observation before procedure, a two turn cooldown and the correct extra tooth mechanic, but the player only reaches it after completing an unrelated repair. The player's goal was to seat the ratchet, the information available was a long sequence of failed commands and a persisted stuck counter, and the next step stayed unclear until the bell was solved. After that the next attempt changed and succeeded.
- Evidence: steps 24 to 30, screenshots `04-ratchet-hint-l2.png` and `05-ratchet-hint-l3-correct-mechanic.png`. Route to code-lead for ladder selection and to content-editor for hint placement.

### 2. Warp Walk room description still says the lights are dark after every repair

- Scope: in focus
- Command or click: `look` in the Warp Walk after all six fix flags were true, immediately after `examine section lights`
- Observed: "Woven tags name the lights ORDER, COLOURS, COUNTS and END. The last light carries a second wick, lit only when both of that room's actions are done. All four are dark." The examine response in the same state was "ORDER burns steady, COLOURS burns steady, COUNTS burns steady, END burns with both wicks, the first wick and the second wick."
- Why it is a problem: the examine fix is correct and has no dangling fragment, but the room text a player rereads on every visit still contradicts it. The Dierdre deferral told the player to read the lights, so a player can believe the mill is unfinished at the exact point when every repair is done.
- Evidence: step 41, screenshot `09-section-lights-live-state.png`. Route to content-editor and code-lead.

### 3. One natural else plate phrasing is still refused

- Scope: in focus
- Command or click: `put else plate in plain rectangular slot`, then `put else plate in rectangular slot`
- Observed: "Nothing here answers to that. Have a look around, or type help for the controls." In contrast `put shed plate in diamond slot` returned "The shed plate seats into the diamond slot it was cut for." and `put else plate in frame` returned "The else plate finds its plain rectangular slot beside the diamond."
- Why it is a problem: the room and the plate's own description name the target a plain rectangular slot, so the refused phrasing is one a player would naturally copy. Two working phrasings were found and the puzzle was completed, so this is residual accidental difficulty rather than a blocker.
- Evidence: step 35, screenshot `08-plates-seated-shed-solved.png`. Low priority. Route to code-lead.

## Incidental findings, out of scope

### I1. Auto slots held saves from earlier sessions

- Scope: incidental, out of scope. Save and load were not part of this retest.
- Command or click: opened the Saves tab after the New Game overlay.
- Observed: five auto slots were valid, positioned at `room-pattern-bureau` and `room-1-4-concourse` with timestamps from the same morning.
- Why it is a problem: this is the documented auto bank behaviour and was already recorded in the first report. It was noted once and not investigated further.
- Evidence: setup before step 1. No screenshot.

## Difficulty and fairness assessment

Clue discoverability. Every gate in this retest was approached with teaching already in hand. The five shapes and pseudo code came before the Bureau quiz, the five step order before the Threading quiz, the for loop and incremental count before the Weft quiz, selection and case select before the Colour quiz, and repeat until with the rogue value before the Selvedge quiz. The corrected count known topic made the ratchet goal, obstacle and resource explicit by naming the extra tooth and both actions. The slip tooth and ratchet both described the +1 tooth when examined. The plates and their slots were visible in the room and in the inventory. The dye pad clue appeared in the same entry text as the hazard, matching the expected unavoidable loss. The pick pile was warned about in the Shed Opener's topic before the hazard could arm, and the workbook advertised its own danger.

Puzzle fairness. The ratchet now passes the acceptability test. A player who tries the recommended wording gets an in world refusal that names the missing step, and the level 3 hint warns that seating alone leaves the extra tooth in the count. Plate seating still has one natural phrasing that fails, although two reasonable ones work. The hint ladder selection at the ratchet gate is the main fairness gap, because the player at the hardest gate is sent to another room before receiving help on the stalled step.

Hint usefulness and escalation. When the Weft Tally ladder was served it gave observation first, then connection, then a level 3 instruction that still left the final action to the player. The two turn cooldown was visible verbatim. Hints never supplied the exact command. The earlier misdirection to the Bobbin Window ladder is the qualification on this claim.

Quiz and combat readability. All six quizzes showed numbered options and plausible distractors. Explanations followed every answer and named the misconception behind wrong options, including the strict versus inclusive boundary on >= and <=, DIV versus MOD, the difference between while and repeat, and the role of a rogue value. The Colour Court and Selvedge stated the life cost before the quiz. Explanations were free of specification line codes, which makes them read as teaching rather than internal notes. This retest produced no wrong quiz answer, so failure framing was assessed from the pre quiz statements and the hazard rather than from a fresh quiz retry. The first report covered quiz failure in detail.

Failure and retry friction. The only failure in this retest was the scripted dye pad loss. It named the cause, lost one life, returned the player to the Bureau and preserved all flags and solved puzzles. The walk back through the Warp Walk was short. There was no undo, and the three life and level start contract kept the recovery proportionate.

Age appropriateness. For a 14 year old the subject load is suitable. Questions ask for tracing, boundary values, DIV and MOD, choosing a construct and reading a rogue value, not for dense prose or hidden facts. Welsh details such as Y Felin, llan, Machynlleth and the carthen enrich the setting without becoming a lesson. The remaining barrier is accidental command wording, which is exactly what the difficulty guidance warns against.

Time and repeated actions. First insight was immediate in the Bureau. The Threading Order puzzle took a few minutes. The ratchet gate consumed the longest stretch because the hint resolver served the wrong ladder first. Once the correct mechanic was named, the two actions succeeded in two turns. There was no abandonment. Repeated examine commands at the ratchet gave the same text and no new information until the hint named the extra tooth.

Acceptance test. After the corrected refusal and the level 3 hint the player could say what to try next and did it. Before the bell was mended the player could not get that help from `hint`, which is finding 1.

## Priority list from the player's point of view

1. Make `hint` at the ratchet gate serve the Weft Tally ladder while the bell puzzle is still active, so the stuck step gets the correct mechanic on the accepted route.
2. Make the Warp Walk room text agree with the live section lights once the repairs are done.
3. Accept "put else plate in plain rectangular slot" as a seating phrase, since the room names that slot.
