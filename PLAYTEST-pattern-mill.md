# Playtest report: 1-4-programming-constructs, The Pattern Mill Zone A

Date: 2026-12-01

Purpose: content playability and effectiveness review.

Focus: 1-4-programming-constructs (The Pattern Mill, Zone A of section 1.4). Only this area was played. No complete game playthrough was attempted.

Setup: the app at `http://localhost:5173/CompSciQuest/` was started with `npm run dev -- --port 5173 --strictPort`. A New Game was opened to clear the title overlay, then the committed tutorial complete save was imported through Saves, Import. The sidebar confirmed The Network Hub, 3 lives, score 0. A second diagnostic pass repeated the import to check the two hazards and the hint ladders.

Tools used: Playwright MCP `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_file_upload`, `browser_take_screenshot` and `browser_evaluate`.

Screenshots are in `playtest-pattern-mill/`. Every screenshot named below was taken from the running app.

## Transcript of the accepted route

These are the commands a player actually typed, with the observable output. Output is quoted verbatim where it matters.

1. `look` in the Network Hub. Room text named the north socket THE RULE MACHINE and gave exits west, east, north, south.
2. `north`. The Rule Machine Concourse. Sidebar showed Lives: 3. Exits south, east.
3. `east`. The Pattern Bureau. Text: "The five flowchart shapes are stencilled into the counter wood: a rounded doorway where a pattern starts and stops, slanted hoppers for what goes in and what comes out, a diamond hatch for the decisions, plain boxes for the work, and painted arrows joining them all in the one order that works." East door legend: "UNTIL A DEMONSTRATION IS ON RECORD".
4. `ask loomwright about shapes`. Gave the five shapes and ended "(You could ask for the demonstration.)"
5. `ask loomwright about demonstration`. "The ledger is squared. Your question is not registered yet. Ask me about a pattern. The shapes and the pseudo-code come first. Then the demonstration."
6. `ask loomwright about pattern`. Explained pseudo code and ended "(You could ask about the shapes.)"
7. `ask loomwright about shapes`. Catch all reply about the carthen.
8. `ask loomwright about demonstration`. Quiz started. Four questions, pass mark 3. Answers given: 1, 2, 2, 1. All four were correct. Feedback included "Topic completed: Algorithms and pseudo-code." and "The Loomwright stamps the Demonstration Book: a demonstration is on record. The Warp Walk door may yet be argued with." and "You earned 2 points." Screenshot `01-bureau-quiz-pass.png`.
9. `east`. The Warp Walk. Seven exits: west, north, south, in, out, down, east. Text: "Their caption reads RUNS WHEN PROVEN. Woven tags name the lights ORDER, COLOURS, COUNTS and END. The last light carries a second wick, lit only when both of that room's actions are done. All four are dark."
10. `examine section lights`, `examine lights`, `examine rail door` each returned "Nothing here answers to that." `examine mill board` and `examine woven label` gave flavour text.
11. `north`. The Threading Order. Pattern paper gave "ground, first stripe, cross-stripe, border, hem". Room also held the else plate and the PATTERN WORKBOOK.
12. `ask dresser about order`, then `ask dresser about dressing order`, then `ask dresser for demonstration`. Quiz started. Four questions, pass mark 3. Answers 1, 3, 4, 2 all correct. Final explanation ended "That is the lesson the cousin's crossed dressing lines left behind (L1253)." Card granted, 2 points.
13. `inventory` then `give sequence card to dresser` and `give sequence card` both returned "Nothing here answers to that." Help showed the form `give <npc> <item>`. `give dresser sequence card` succeeded.
14. `examine else plate`. "Its home in the Colour Court's plate frame is a plain rectangular slot beside the diamond slot, empty until the plate comes home." `take else plate` succeeded.
15. Several failed attempts to reorder the cards. `put shade cards in order`, `put shade cards ground first stripe cross-stripe border hem`, `put shade cards` and `put ground hanger 1` all returned "Nothing here answers to that."
16. `hint` produced three escalating hints over separate turns. The first said "Read the numbers on the paper before you move a shade card." The second said "hang each shade card on the hanger that carries its number. Work from ground to first stripe, then cross stripe, then border, then hem." The third said "let the Walk check it." A second hint attempt returned "Think about it for a moment. Give it 2 turns. One ordinary command and you can ask again."
17. `put shade cards on step hangers` solved the puzzle. "The last hanger clicks into its bracket and the loom takes the order the pattern card reads: ground first, the stripes in their places, the border before the hem, the hem after everything else." One point. Screenshot `02-threading-puzzle-solved.png`.
18. `out` from the Threading Order returned "You cannot go that way." `south` reached the Warp Walk, then `out` reached the Bobbin Window.
19. `take shed plate` and `examine shed plate` confirmed a brass diamond plate. `use addressing plate on addresses` returned "Nothing here answers to that." `use addressing plate` returned "You work the letter rack and the slopped addresses read true again."
20. `in`, `south`. Dye pad hazard fired on first entry. Verbatim: "The dye pad has dried to the colour of weak tea. Its label has flaked to a brown ghost. The fresh impression pressed through it crackles like an old biscuit. The pass count comes up wrong by one, then wrong again. Every figure is pressed in crumbs. Counted is counted, dry or not. The mill adds its one whether the pad records it or not. The Weft Tally closes her ledger with a click that means trouble. You are back at the Bureau, one life lighter." Then "Lives: 2." Screenshot `03-dye-pad-hazard.png`.
21. `east`, `south` returned to the Weft Counter with no second hazard.
22. `ask tally about count` gave the for loop and incremental count. `ask tally about ratchet` gave a catch all. `ask tally about counting` demonstrated the crackle test: "The Weft Tally presses the dried dye pad once. The impression crackles like old paper." `ask tally about prediction` gave "Pry the slip tooth, seat the counting ratchet, and tell me the number of passes before the shuttle runs." `ask tally about count known` opened the booking ledger.
23. `ask tally for demonstration` started the eight question quiz, pass mark 6. Answers 2, 3, 3, 1, 3, 2, 2, 2 all correct. Feedback ended "Counted and checked, and the demonstration stands: a count is a promise kept. The pattern card is yours, and the tally closes even." Two points.
24. `give tally count card` filed the card. `examine counting ratchet` said "lifted half out of its cradle" with a tooth bearing no number. `examine slip tooth` showed a tooth stamped +1. `take slip tooth` succeeded. `use ratchet` produced "The ratchet seats true: one tooth, one pass." No points were awarded. `take bell wire` succeeded.
25. `north`, `out`, `use bell wire on intake bell` produced "The wire bites home and the intake bell rings out over the yard, loud and ordinary." One point.
26. `in`, `in` reached the Colour Court. `ask opener about selection` gave a catch all. `ask opener about if and else` explained selection and case select. `ask opener about pile` warned "Mind the trolley. That pile is one sheet from going over."
27. `ask opener for demonstration` stated the consequence clearly: "Fail, and you are one life lighter. The Court is fair, but it is not soft." Six questions, pass mark 5. Answers 2, 2, 1, 2, 3, 4 all correct. Two points.
28. `give opener selection card` filed the card. Many failed attempts to seat the plates followed. `put shed plate in diamond slot`, `use shed plate on plate frame`, `put shed plate on plate frame`, `put plates in frame`, `use shed plate on pick trolley` and `put shed plate in plate frame` either returned "Nothing here answers to that" or dropped the item with "You put it down." `show opener shed plate` and `give opener else plate` handed both plates to the NPC and removed them from the inventory. This run was abandoned and the save reimported.
29. Replayed the route to the Colour Court. `examine pick trolley` gave "On its tray three numbered picks, 9, 12 and 15, wait to be routed by the plate's condition." `use pick trolley` explained the routing but did not complete the puzzle. `put diamond plate in frame` solved it: "The tray rolls under the plate and the shed opens across it. The fifteen lifts. The twelve lifts: twelve or more means twelve as well, the plate notes, in the small blameless way of plates. The nine stays down and posts itself routine." One point.
30. `out`. The Warp Walk still read "All four are dark." `in` again. `examine counterfoil drawer` said "The rogue thread belongs here, filed and never woven."
31. `out`, `down` reached the Endless Selvedge. `ask warden about until` contrasted repeat until with while repeat. `ask warden about rogue thread` gave the value -1.
32. `ask warden for demonstration` said "one life stands against the attempt." Six questions, pass mark 4. Answers 1, 3, 1, 4, 2, 3 all correct. Two points.
33. `give warden condition card`. `put until plate in exit frame` solved the first selvedge puzzle and "You earned 1 points." `put rogue thread in counterfoil drawer` solved the second and "You earned 1 points." Screenshot `05-selvedge-complete.png`.
34. `up`, `south`, `ask tally about Dierdre` produced the deferral. It named all six repairs and ended "come back to this counter and ask again before the last audit is called. She will be counting either way." This was correct because one proof was still missing.
35. `north`, `east` gave "That way is closed for now." The browser save showed `puzzle-seat-the-ratchet` phase `active`, so the ratchet puzzle was incomplete.
36. Revisiting the Weft Counter, `use counting ratchet` and `use ratchet` repeated "The ratchet seats true: one tooth, one pass." with no progress. `use slip tooth on ratchet` finally solved it: "The loom runs and the ratchet takes one tooth for every pass, no tooth for anything else. You count with the Weft Tally, one pass at a time." One point and `weft-counted` became true.
37. `ask tally about Dierdre` now gave the reward. Verbatim: "\"Cast on,\" she says, and the wool begins... \"Count the passes.\" One hundred and ten. One hundred and eleven. Exactly one hundred and twelve... \"Cast off.\" ... Dierdre: a duck made of wool, warm from the counting, with a woven memorandum sewn in under one wing... MADE OF WOOL. NOT FOR USE IN THE BATH. HAND WASH ONLY. DO NOT TUMBLE DRY. DO NOT IRON. DO NOT DRY CLEAN." Screenshot `06-dierdre-reward.png`.
38. `examine Dierdre` repeated the memorandum. `inventory` showed "bell wire, else plate, Dierdre."
39. `north`, `east` opened the rail door. The Finished Rail described the master cloth, the flowchart, global and local variables and "a two-dimensional array of six rows and five columns, written rota[6, 5]".
40. `ask loomwright about audit` started the final four question quiz, pass mark 3. Answers 3, 1, 2, 2 all correct. "The Loomwright reads your final demonstration against the plate PREDICT. THEN WEAVE. And it holds." Three points. No win message followed. Screenshot `07-rail-audit-no-win.png`.
41. `examine master cloth`, `examine despatch plate`, `tell loomwright about despatch`, `ask loomwright about master cloth`, `west` and `east` produced no win. The save showed status `playing`, `master-demonstrated` true, score 19 of 19, rooms 8 of 8, lives 2, ducks 1 of 3, and no `game-won` string.

Second diagnostic pass:

1. Reimported the tutorial complete save. In the Threading Order, `use workbook` returned "That does not fit the mechanism here." and then the slop worksheet hazard fired. Verbatim: "The PATTERN WORKBOOK (mandatory! fun!) opens to a page of empty blanks and a nib already wet with red ink... It writes enthusiasm, bucketfuls. It writes answers, unnecessary. It writes marks, none to speak of... You are back at the Bureau, one life lighter." Screenshot `09-workbook-hazard.png`.
2. After the sequence quiz and card filing, `hint` was refused with "There is nothing more to suggest just now" until several ordinary commands had passed. The first useful hint was observation about the pattern paper numbers. The second asked for two more turns. This confirms observation before procedure in this ladder.
3. In the Colour Court the quiz questions appeared in a different order on a fresh attempt. Reusing the earlier answer sequence failed. Each wrong answer produced an explanation, one life was lost and the player returned to the Bureau. Retaking the quiz by reading each question passed. Re entering the court after that quiz, before the shed puzzle, fired the pick avalanche. Verbatim: "The pick-pile leans, holds its own opinion for one long moment, and comes over all at once: a slow, papery slide of picks that buries the work table and most of the Shed Opener's stool... Every pick in the heap says urgent. Not one of them says routine... You are back at the Bureau, one life lighter." Then "Lives: 0." and "Game over — lives exhausted. Final score: 6." Screenshot `10-pick-avalanche-game-over.png`.

## Expected claims checked

- Room entry. Confirmed all eight rooms in the focus. The concourse, Bureau, Warp Walk, Threading Order, Bobbin Window, Weft Counter, Colour Court, Selvedge and Finished Rail were all reached as named.
- Bureau east door. Confirmed ungated after `demo-on-record` was set by the quiz.
- Warp Walk spoke doors. Confirmed ungated in both directions. Seven exits were listed and used.
- Rail door. Confirmed closed while `weft-counted` was missing and open once the five proofs held.
- Dierdre ask. The deferral was correct while a proof was missing and gave useful guidance in voice. The reward fired once all six fixes held. The duck was received and examined.
- Hub north and concourse east. Confirmed with `tutorial-complete`. Lives reset to 3 at the concourse.
- Rail quiz topic. Confirmed in room at the Finished Rail.
- Quizzes. Six quizzes were played. Question counts and pass marks matched the brief. Explanations followed every answer and retries worked.
- Puzzles. All six puzzles were solved. `puzzle-seat-the-ratchet` required a different phrase from the one the room advice suggested.
- Hazards. All three were confirmed. Dye pad on first entry, slop worksheet on using the workbook, pick avalanche on armed re entry after the colour quiz.
- Hint ladders. The Threading Order ladder gave observation before procedure with a turn cooldown. The Weft Counter ladder produced no usable hint at the point of being stuck.
- Completion and win. `master-demonstrated` was set and the score reached 19 of 19 with 2 lives, but no `game-won` transition or win message was seen.
- Section lights. The Warp Walk continued to say "All four are dark" after every repair was complete.

## Findings

### 1. Ratchet advice leads to a dead action sequence

- Scope: in focus
- Command or click: `take slip tooth`, then `use ratchet`, later `use counting ratchet`
- Observed: "The ratchet seats true: one tooth, one pass." No points, no flag change, and the rail door stayed shut. The save showed `puzzle-seat-the-ratchet` phase `active` and no `weft-counted`. The successful action was `use slip tooth on ratchet`, which produced "The loom runs and the ratchet takes one tooth for every pass, no tooth for anything else."
- Why it is a problem: the Tally says "Pry the slip tooth, seat the counting ratchet". A player who follows that wording removes the tooth and uses the ratchet, sees an apparent success message, and yet cannot open the rail door or receive Dierdre. Nothing tells the player that the puzzle is unfinished. The gate and the duck both depend on this hidden step.
- Evidence: steps 24 and 36, screenshot `04-ratchet-reseated.png` and `06-dierdre-reward.png`. Route to code-lead for the puzzle handler and to content-editor for the clue wording.

### 2. No game won transition after the final audit

- Scope: in focus
- Command or click: `ask loomwright about audit`, then answers 3, 1, 2, 2
- Observed: "The Loomwright reads your final demonstration against the plate PREDICT. THEN WEAVE. And it holds. The master cloth is posted on the Finished Rail for the whole mill to see." followed by "You earned 3 points." The save showed status `playing`, `master-demonstrated` true, score 19 of 19, rooms 8 of 8, lives 2, and no `game-won` string. Follow up commands produced no win.
- Why it is a problem: the accepted outcome says step 31 emits `game-won`. The player finishes every proof, wins the duck and aces the last quiz, but the game never acknowledges an ending. The goal stated by the title screen remains unfulfilled on screen.
- Evidence: steps 40 and 41, screenshot `07-rail-audit-no-win.png`. Route to code-lead.

### 3. Plate seating phrase is not discoverable from the room or hints

- Scope: in focus
- Command or click: `put shed plate in diamond slot`, `use shed plate on plate frame`, `put shed plate on plate frame`, `put plates in frame`, `use shed plate on pick trolley`
- Observed: "Nothing here answers to that." or "You put it down." The solution was `put diamond plate in frame`, using an alias that appears only in the Bobbin Window description as "a diamond plate waits to be found".
- Why it is a problem: a player has both plates, has filed the selection card and can see the empty slot, yet needs one exact phrase. The item in the inventory is called shed plate and the room calls the target a plate frame with a diamond slot. Several reasonable phrasings silently dropped the item instead of seating it.
- Evidence: steps 29 and earlier first attempt, screenshot `02-threading-puzzle-solved.png` for the comparable shade card phrase. Route to content-editor and code-lead.

### 4. Show and give silently consume essential puzzle items

- Scope: in focus
- Command or click: `show opener shed plate`, then `give opener else plate`
- Observed: "You hand the shed plate to the Shed Opener." and "You hand the else plate to the Shed Opener." The inventory went from "else plate, shed plate, slip tooth, bell wire" to "bell wire" and no command in the room returned either plate. The plate frame still read empty and the shed puzzle remained unsolved.
- Why it is a problem: a player who tries to present the plates to the NPC loses both required items. The help text advertises `show <npc> <item>` as an ordinary command, so this is a plausible action. Recovery required importing a save.
- Evidence: steps 28, screenshot `02-threading-puzzle-solved.png` for the later successful run. Route to code-lead.

### 5. Section lights never change state on screen

- Scope: in focus
- Command or click: `look` at the Warp Walk after all six repairs and the rail door opening
- Observed: "Woven tags name the lights ORDER, COLOURS, COUNTS and END. The last light carries a second wick, lit only when both of that room's actions are done. All four are dark."
- Why it is a problem: the lights are presented as the mill's progress display and the Dierdre deferral tells the player to read them. A player cannot use them to judge readiness, and the deferral advice becomes misleading once the fixes are done.
- Evidence: steps 9, 30 and 41, screenshot `08-lights-still-dark.png`. Route to content-editor and code-lead.

### 6. Weft Counter hint ladder gives no usable hint when stuck

- Scope: in focus
- Command or click: `hint`, `hint puzzle-seat-the-ratchet` while the ratchet puzzle was active after many turns
- Observed: "There is nothing more to suggest just now." and "No hints available here." The save showed `hints` empty. In the Threading Order a comparable `hint` gave "Read the numbers on the paper before you move a shade card."
- Why it is a problem: the brief says the two re cut ladders give observation before procedure. Only one ladder was observed to do so. At the mill's hardest gate the player receives no help at all despite an active puzzle and a long sequence of failed commands.
- Evidence: steps 16 and 36, screenshot `04-ratchet-reseated.png`. Route to code-lead and content-editor.

### 7. Quiz feedback shows specification line references

- Scope: in focus
- Command or click: correct answers in the Threading Order, Weft Tally, Colour Court, Selvedge and Finished Rail quizzes
- Observed: explanations end with strings such as "(L1253)", "(L1217)", "(L1292-1293)", "(L1287 and L1289)" and "(L1257-1261)".
- Why it is a problem: these read like internal citations rather than in voice teaching. They interrupt otherwise clear explanations and are not presented as exam revision aids.
- Evidence: steps 12, 23, 27, 32 and 40. Route to content-editor.

### 8. Command order for give is easy to miss

- Scope: in focus
- Command or click: `give sequence card to dresser`, then `give sequence card`
- Observed: both returned "Nothing here answers to that." Help listed `give <npc> <item>`. The room offered "(You could give the Warp Dresser her pattern card.)" after the inventory was opened, and `give dresser sequence card` then worked.
- Why it is a problem: natural English puts the item first. The failure is a bare refusal with no hint about word order until the player opens help or inventory.
- Evidence: step 13. Low priority. Route to code-lead.

### 9. Grammar in point awards

- Scope: in focus
- Command or click: solving the Threading Order, shed and selvedge puzzles
- Observed: "You earned 1 points." on several occasions.
- Why it is a problem: a small prose error in a game that otherwise teaches precise language.
- Evidence: steps 17, 29 and 33. Low priority. Route to content-editor.

## Incidental findings, out of scope

### I1. Auto slots hold only area arrivals

- Scope: incidental, out of scope. Save and load were not part of the focus.
- Command or click: opened the Saves panel while stuck inside the Colour Court.
- Observed: only two auto slots were valid, one at `room-1-4-concourse` and one at `room-pattern-bureau`, with manual slots empty.
- Why it is a problem: there was no recent in area recovery point after a bad item action. Recovery required the tutorial complete import. Recorded once and not investigated further.
- Evidence: step 28.

## Difficulty and fairness assessment

Clue discoverability. The five shapes, the five step order, the for loop and incremental count, selection and case select, and repeat until with the rogue value were all available in room prose or NPC dialogue before their gates. Each quiz could be faced with teaching already in hand. The dye pad clue, "has dried to weak tea, its label flaked to half a word", appeared in the same entry text as the hazard, so the player had no chance to act on it. This matches the brief's unavoidable loss. The pick pile was warned about in the NPC topic on the pile before the hazard could arm, and the workbook cover advertised its own danger.

Puzzle fairness. The player could answer goal, obstacle and resources for most puzzles. What stopped progress was command wording, not reasoning. The shade cards, plates and ratchet each required a phrase that the room prose did not supply. The ratchet was the worst case because the apparent success message did not mean success.

Hint usefulness and escalation. The Threading Order ladder did give observation first, then connection and procedure, with a two turn cooldown between levels. It never supplied the exact command. The Weft Counter ladder gave nothing at the critical moment. Hints were not available immediately on entering a room, which is consistent with stuck counters, but there was no route to help at the one gate where the player was genuinely stuck.

Quiz and combat readability. Every quiz showed numbered options and plausible distractors. Explanations followed both right and wrong answers and named the misconception behind each wrong option. The Colour Court and Selvedge stated the life cost before the quiz. The Bureau and Threading Order quizzes did not. Question order changed between attempts, which meant a memorised answer sequence failed on retry. The failure message was clear, learning was preserved and the retry succeeded when each question was read.

Failure and retry friction. Failure returned the player to the Bureau, one life lighter, with flags and solved puzzles intact. The walk back through the Warp Walk was short. There was no undo, but the three lives and level start return kept retries proportionate. Two avoidable life losses came from the workbook and the pick avalanche in the diagnostic pass, and both were telegraphed.

Age appropriateness. For a 14 year old the subject load is suitable. The questions ask for tracing, boundary conditions and choosing a construct rather than dense wording. Welsh details such as Y Felin, the carthen and Machynlleth enrich the setting without becoming a lesson. The main barrier is parser phrasing, which is the accidental difficulty the guidance warns against.

Time and repeated actions. First insight was immediate in the Bureau. The Threading Order puzzle took roughly three minutes including hints. The ratchet took roughly five minutes because the first apparent solution was false. Repeated `examine` and `put` attempts produced only generic refusals. There was no abandonment in the main route. The diagnostic pass ended in game over as expected after taking two hazards on one set of lives.

Acceptance test. After a hint or a failure the player could usually say what to try next and do it. After the ratchet false success they could not. That is the clearest failure of the acceptance test in this area.

## Priority list from the player's point of view

1. Make the ratchet puzzle complete on the action its dialogue recommends, or say plainly that seating alone is not enough. This blocks the rail door and the duck.
2. Emit the win state after the final audit. The player currently finishes with no ending.
3. Accept reasonable plate seating phrases and give a useful error when an item is dropped instead of fitted.
4. Persist the section light state so the progress display and the Dierdre advice agree with the world.
5. Make the Weft Counter hint ladder available at the point of being stuck.
6. Remove specification line codes from player facing quiz feedback and fix "You earned 1 points."
