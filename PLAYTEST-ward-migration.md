# Assistance Ward W7 blind content playtest

Date: 1 December 2026

Purpose: content playability and effectiveness review. No `Focus:` line was supplied, so the whole Assistance Ward was treated as the scope and played as a complete natural run from a New Game. Relay Tower and Zone A were deliberately not entered.

Setup: `npm run dev`, app at `http://localhost:5173/CompSciQuest/`. Tools used through Playwright MCP in Code Mode: `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_evaluate`, `browser_take_screenshot`, `browser_console_messages`. No game behaviour was inferred from code, tests or design documents. The permitted exception, `docs/content/difficulty-and-fairness.md`, was read before play.

Environment note: at step 15 Vite reloaded the page after generated content files changed on disk (`page reload src/content/authored/rooms.ts` and related files in the dev server log). The game returned to its title screen. I resumed with **Continue**, which restored the Intake Bay at score 0 with lives 3. This was an HMR interruption, not a game defect. No browser console errors were recorded during the whole session.

## Playthrough transcript in encounter order

Commands are quoted as typed. Output is quoted verbatim from the on-screen log or side panel. Step numbers match the evidence references below.

1. Clicked **New Game**. Arrival text began: "Hello! You are exactly the pupil I hoped for." Room: **The Arrival Bay**. Paragraph: "The register lies open, a mark beside your name. The AI reads the mark aloud in a flat voice. It has read that mark many times before. The verdict is attention not satisfied." Exits: east. Side panel: Score 0, Lives 3.
2. `east`. Room: **The Network Hub**. "South opens into the Assistance Ward. The east and north teaching sockets are dark until the ward's calibration mark is on record, and carry traffic once it is. Their labels carry the same notice. A port label clings to the east socket. east leads to the Lexicon Dome, and on to the Relay Tower. A patch-bay legend is clipped to the frame above the sockets. A fresh paper label on the north socket reads THE RULE MACHINE." Exits: west, east, north, south.
3. `east`. "The east socket gives no signal. Its label names the ward mark that must be recorded before this route carries traffic."
4. `north`. "The north socket gives no signal. It carries traffic once the ward's calibration mark is on record." A second `north` gave the same line.
5. `south`. Room: **Intake Bay**. "Cold air moves down a school corridor wiped until the lino shines." The brass tally token, the clipped observation card with a chipped corner, Nia with her pencil and the AI with its clipboard were all present. The AI said: "Begin with look. Then examine the observation card, talk-to Nia and pick the line about the observation card from her menu. She will do the rest, and I will try not to." Exits: north, east.
6. `look`. The same Intake Bay description repeated.
7. `examine observation card`. "INTAKE OBSERVATION / Item on the counter: one card. / Note the feature that would identify it in a drawer of otherwise identical cards. / Feature: ______________" then "The card is clipped flat, one corner is chipped, and a pencil question mark sits beside the chip. The feature line is still blank."
8. `take tally token`. "Taken."
9. `inventory`. "You are carrying tally token."
10. `drop tally token`. "Dropped."
11. `inventory`. "You are carrying nothing."
12. `score`. "Your score is 0."
13. `help`. Showed the reading legend "Bold marks something you can examine or use." and "Italic marks a way out.", grouped sections for Movement, Looking and handling, People, Progress and Saves, and the footer link "CompSciQuest on GitHub Pages".
14. `talk-to AI`. "The AI's pointer sinks onto the clipboard. 'There you are. I had hoped you would find us, and you have, which is rather more than the chairs managed.' When you show or give a carried item to someone here, it leaves your hand for good, even if the answer is a general one." Conversation menu: 1. Can I ask you something else? 2. How do I look at things and pick them up?
15. Clicking the menu line did nothing, so I typed `2`. This was just before the HMR reload. After resuming with Continue and retyping `talk-to AI`, `2` produced: "The AI indicates the room with a limp flourish. 'look takes in the room. examine names one thing for a closer description. take the tally token to carry it, drop to set it down, and inventory to check what you carry. A direction on its own, or go followed by one, moves between rooms. score is zero throughout this ward, and help lists the available controls.'"
16. `talk-to nia`. "Nia keeps the pencil point above the chip. 'Inspector, may I ask something? Should I read the label first, or look at the card? I would not like to look at the wrong detail.'" Menu: 1. What would you like to ask me, Nia? 2. What does the observation card show?
17. `2`. "Nia lowers the point and names the chipped corner in her own words. The AI writes on the clipboard. 'Well done, Nia. You looked at the card and said what you saw. I have written it in the space provided, which is not large.'" End of turn: "Topic completed: Game orientation."
18. `take observation card`. "You can examine the observation card, but its counter clip holds it fast."
19. `east`. Room: **Demonstration Ward**. The AI printed the working first move: "take practice key, then unlock practice key with practice cabinet, then open practice cabinet. The lock and the door are two jobs." Exits: west, north.
20. `examine instruction card`. "PRACTICE BENCH / 1 unlock practice key with practice cabinet / 2 open practice cabinet. The key turns the lock but does not open the door. / 3 put practice block in practice cabinet / 4 close practice cabinet"
21. `examine practice crank`. "The practice crank's handle is worn smooth where hands have worked it. Two chalk marks face each other across the housing, and one full turn brings them together."
22. `examine practice cabinet`. "You find a single lock and a hinged door on the practice cabinet. Bench bolts hold it down, a chalk outline inside the door shows where the practice block belongs, and a sliver of yellow resin catches the light at the hinge. Turning the lock does not open the door."
23. `examine practice block`. "The practice block fits in your palm. One face bears a chalk cross, and the opposite face is blank. It can sit inside the practice cabinet, where the chalk outline waits."
24. `take practice key`. "Taken."
25. `unlock practice key with practice cabinet`. "You unlock it."
26. `inventory`. "You are carrying practice key."
27. `open practice cabinet`. "You open it. Inside: CLIVE." CLIVE was bold in the log, marking it as handleable.
28. `take clive`. "You take CLIVE from the practice cabinet."
29. `inventory`. "You are carrying practice key, CLIVE."
30. `examine clive`. "The duckling is no bigger than a walnut, yellow resin with a crooked wing from an uneven mould. CLIVE is inked on its underside in block capitals, with nothing on the bench to say why."
31. `drop clive`. "Dropped." Side panel: "Ducks collected: 1 / 3".
32. `close practice cabinet`. "You close it."
33. `unlock practice key practice cabinet`. "You unlock it."
34. `open practice cabinet`. "You open it."
35. `put practice block in practice cabinet`. "You put the practice block in the practice cabinet."
36. `take practice block`. "You take the practice block from the practice cabinet."
37. `inventory`. "You are carrying practice key, practice block."
38. `use practice bell`. "You find the practice bell screwed to the bench, with a dark felt striker beside it. Its label reads HARMLESS PRACTICE." Score and lives unchanged.
39. `talk-to AI`, then `2`. "use <thing> applies an action that the thing supports. The use that matters is the calibration dial in the Records Office, and I will give you that command when the records are complete. Take the practice key from its thread first, because unlock reads the key from your hand. unlock practice key with practice cabinet turns the lock and does not use the key up." The topic also named both handover verbs: "show Mateo practice block or give Mateo practice block."
40. `take clive`. "Taken."
41. `give Mateo clive`. "You hand CLIVE to Mateo." Tally stayed at 1 / 3.
42. `inventory`. "You are carrying practice key, practice block."
43. `show Mateo practice block`. "You hand the practice block to Mateo."
44. `inventory`. "You are carrying practice key."
45. `2` from Mateo's menu. "Mateo lowers the card, moves his thumb off the last two words and reads at his own pace. 'UNLOCK. OPEN. PUT. CLOSE.' The AI writes without looking up. 'Recorded. Four commands, read aloud.'"
46. `talk-to kofi`, then `2`. "Kofi sets his palm on the handle, finds the start mark and turns one cycle until the two chalk marks meet. The AI writes without looking up. 'Recorded. One complete cycle.'"
47. `north`. Room: **Records Office**. The recovery board had five slots, the dial five sockets and the audit card two columns. Exits: south, west.
48. `examine audit card`. "RECORDS AUDIT / Claim: the observation card has been damaged. / Evidence: one corner is chipped. / CHECKED means you saw the evidence yourself. / ASSUMED means it was only reported to you. / Mark the claim CHECKED or ASSUMED, then give the reason."
49. `examine recovery board`. "Four name a classmate: OBSERVE is Nia, READ is Mateo, REASON is Priya, OPERATE is Kofi. The fifth slot is marked ORIENTATION PASS for the audit. All five records are required before the ports open."
50. `examine calibration dial`. "Its labels read OBSERVE, READ, REASON, OPERATE, ORIENTATION PASS. One small red light means the console has power, and the sockets light as records arrive."
51. `use calibration dial` with four records signed. "The dial does not move. Lit sockets show records already entered, and dark ones still need attention. Each label names its source: OBSERVE comes from Nia's observation card, READ from Mateo's instruction card, REASON from Priya's reason, OPERATE from Kofi's practice cycle, and ORIENTATION PASS from the practice quiz. Fill any remaining sockets, then try again."
52. `talk-to priya` idle. "Priya taps the audit card, then glances at the AI. 'It would choose in a second. It always chooses faster than I do.'" Her only menu line was "What should I mark on the audit card, Priya?" No recovery was granted.
53. `1`. "Priya taps the glass over the two columns. 'You mark CHECKED or ASSUMED. Then you tell me what you checked and what it showed. I write it down, and the reason stays yours.'" The menu gained "I looked at the card, Priya. Is it CHECKED or ASSUMED?"
54. `1`. "Priya writes the word you chose beside the card. 'Done. No, done is not a reason.'"
55. `examine audit card`. Both printed columns were still present: "The sealed card shows two columns headed CHECKED and ASSUMED."
56. `1` from "Let me tell you why I chose that column, Priya." "Priya listens, then writes your reason beside your choice. 'Yes. That is what you checked and what it showed. I have written it in my own words.' ... 'Recorded. A choice, and a reason for it.'" Priya's node exited, showing the default line "What did you write down, Priya?"
57. `talk-to AI`. Menu: 1. Can I ask you something else? 2. What is kept in the records office? 3. How do I talk to someone and pick a line from the menu? 4. How do I answer a quiz question? 5. What does the hint command do? 6. What happens if I fail? 7. How do I save and load my work? 8. How do I start the orientation audit now?
58. `2`. "Records Office. The recovery board lists the five entries and the audit card is on the desk under the glass."
59. `3`. "'talk-to opens a conversation,' the AI says without looking up. 'The numbered menu shows the lines you can say. Type the number beside the line you want and I shall answer it. bye ends the conversation.'"
60. `4`. "Each option in the audit is numbered from 1. Type answer 2 for the second option. A bare 2 does the same job. The whole option text works too, typed as printed. An option letter is not accepted. choose is not a word this ward knows."
61. `5`. "'Use the hint command for help from the ward's hint system. It is separate from the conversation menu,' the AI says. 'It nudges without naming the answer, costs no score and has a short cooldown between prompts.'"
62. `6`. "'A failed ward attempt costs no life and does not move you. Retries are unlimited,' the AI says. 'Ward scores remain zero.'"
63. `7`. "'save writes to the browser's own storage and load brings it back. download makes a portable file you can carry away, and import restores one later.' ... 'There is one save, written after every turn. There is no undo, and there is no second save to fall back on.'" See finding 2.
64. `hint` level 1: "If the audit has not been passed, the Records Office has three jobs in order: Priya's choice and reason, the four question audit, then the calibration. ... If Priya's column is marked and her reason is written, the open job is the audit, so select the orientation topic from the AI's menu to begin."
65. `hint` again: "Think about it for a moment. Give it 2 turns. One ordinary command and you can ask again." No score change.
66. `examine recovery board`, `look`, then `hint` level 2: "If the audit has not been passed, the ORIENTATION PASS record is the four question audit ... Match the question to its source before you choose: the bench for locks and doors, and the Records Office for answer forms, hints, failure and saving."
67. `examine audit card`, `look`, then `hint` level 3: "When every socket is lit in the Records Office, select the calibration topic from the AI's menu before you turn the dial and it will name the last step." A further `hint` returned only the cooldown line.
68. `talk-to AI`, then `8`. "Four recovery records are complete. ... The audit holds four questions. Three correct answers pass it. Answer with answer N, a bare N, or the exact option text. ... A failed attempt costs no life and leaves you where you stand. Attempts are unlimited." Question 1 asked which set contains all three accepted answer forms.
69. `1` deliberately wrong. "Incorrect. A quiz accepts answer N, a bare N, or the exact option text. ... choose N is not a form this ward accepts." Lives stayed 3 and the player stayed in Records. Next question asked for the unlock command form.
70. `answer 3`. "Correct. unlock <item> <target> turns the key without opening the cabinet. The same form works with the preposition added, unlock practice key with practice cabinet." Next question asked about failure and hints.
71. `No life is lost, you are not moved, and hints nudge without giving the answer.` verbatim. "Correct. A failed orientation attempt costs no life and does not move you. ... hint nudges the next step without giving the correct option." Next question asked for the portable save pair.
72. `4`. "Correct. download writes a portable save file. import restores a game from that file later. ... Congratulations! You have successfully completed all the tasks, demonstrating that you can still function as a human being. The mark column stays empty, because the ward awards no score for orientation. Final calibration is the last step before the teaching ports open, and the dial in the Records Office is waiting for it." Screenshot `playtest-ward-migration-01.png`.
73. `examine calibration dial` repeated the five labels and the lighting rule.
74. `talk-to AI`, then `8`. "The dial carries the same five labels on its rim. All five sockets are lit, because every record has reached them. One mark is still missing, the calibration itself. Type use calibration dial, and the teaching ports open."
75. `examine assistance dial`. Resolved to the same calibration dial description, confirming the item alias.
76. `use calibration dial`. "The dial gives a small, reluctant click. All five sockets are lit. The teaching ports have stopped pretending to be decoration. / The teaching-zone ports brighten. Your mandatory Assistance Ward orientation checkpoint is complete." Side panel: "Game orientation — ward complete". Score 0, Lives 3. Screenshot `playtest-ward-migration-02.png`.
77. `talk-to AI`, then `8` from "Is the ward finished?". "The AI stamps the ward record with a sigh that lasts slightly too long. 'Calibration recorded. The teaching ports are open.'"
78. `west`. Room: **The Network Hub**. Room prose still read "The east and north teaching sockets are dark until the ward's calibration mark is on record, and carry traffic once it is." Exits: west, east, north, south. Screenshot `playtest-ward-migration-03.png`.
79. `examine port label`. "LIVE is stamped across it in block capitals ... a newer line reads TEACHING PORTS: LIVE AFTER ASSISTANCE WARD CALIBRATION."
80. `examine patch-bay legend`. Readable aligned table with rows "west ARRIVAL dark", "east LIVE bright", "north THE RULE MACHINE bright". Screenshot `playtest-ward-migration-04.png`. I did not travel through either gate.
81. `look` in the hub repeated the same prose and four exits.
82. `use assistance dial` and `use calibration dial` in the hub both gave "Nothing here answers to that. Have a look around, or type help for the controls." This is expected because the dial is not in the hub.
83. `ask AI about the ward` and `tell AI the ward is finished` both gave the standard unknown reply: "Nothing here answers to that. Have a look around, or type help for the controls."
84. `restart` returned to The Arrival Bay. This began a short second run to check the one expected claim the first run had passed by.
85. Second run: `east`, `south`, `hint` in Intake. "If Nia's record is written, the OBSERVE step is complete and the open job is east to the Demonstration Ward. If it is not, the observation card is clipped flat on the counter and Nia asks the AI to describe it first. Examine the card yourself with examine observation card, then talk-to Nia and select the observation card topic from her menu."
86. Second run: `east`, `hint` in Demonstration. "You are stuck on the reading step and the turning step, and the cabinet adds a lock and a door that are two separate jobs. The instruction card is in Mateo's grip, with his thumb over the last two words, and the practice crank has two chalk marks facing each other."
87. Second run: `north`, `talk-to AI`, `8`. The before-completion menu offered "Can I start the orientation audit early?" Choosing it produced: "'You are keen to begin, and I do admire that,' the AI says, keeping the pointer on the open form. 'Four records must be signed first: Nia at the observation card, Mateo at the instruction card, Priya at the audit card, Kofi at the crank. The form will not sign itself.' ... 'Talk to each classmate at the source in front of them and select the relevant topic from their menu. Bring me the signed records, and the audit is yours.'" No quiz question followed and the side panel remained "Game orientation — in progress".
88. Opened the **Saves** tab. It showed "Manual slot 1: valid", "Manual slot 2: empty" through "Manual slot 5: empty", and "Auto slot 1: valid" with further auto slots below. Screenshot `playtest-ward-migration-05.png`.
89. Returned to the **Game** tab and typed `use assistance dial` in Records in the second run. It produced the same blocked feedback as step 51, confirming the alias resolves to the dial before completion as well.

## Expected outcomes check

| Claim | Result | Evidence |
| --- | --- | --- |
| C2.1 Hub south is ungated, lives 3, look, card, tally token take and drop, inventory, score 0, help, AI intake topic 2 | Confirmed | steps 2 to 15 |
| C2.2 Nia observation topic, chipped corner, card cannot be lost | Confirmed | steps 16 to 18 |
| C2.3 Demonstration card and crank clues, printed first move, both unlock forms, reversible practice, AI demonstration topic, bell reuse, show and give transfer | Confirmed | steps 19 to 45 |
| C2.3a CLIVE hidden until cabinet opens, styled as handleable, first take records the duck, tally never falls | Confirmed except tally denominator | steps 22, 27 to 31, 40 to 44, finding 1 |
| C2.4 Mateo reading and Kofi operation recoveries | Confirmed | steps 45 and 46 |
| C2.5 Records card, board labels and dial socket rule | Confirmed | steps 47 to 50 |
| C2.6 Priya sticky choice, both columns open, reason recovery, idle talk grants nothing | Confirmed | steps 52 to 56 |
| C2.7 Six Records AI topics and explicit three-level hint ladder with two-turn cooldown and no penalty | Confirmed | steps 58 to 67, 85 to 86 |
| C2.8 Early quiz gate names four records and sources and starts no quiz; completed menu starts quiz; all three answer forms work; 3 of 4 passes; fail costs 0 lives, no move, unlimited retries | Confirmed | steps 68 to 72, 87 |
| C2.9 Early dial use blocked with lit and dark socket feedback; all five prerequisites allow use; `assistance dial` alias resolves | Confirmed | steps 51, 75, 76, 89 |
| C2.10 Puzzle solve sets ward complete and ports brighten; first completion notice appears at quiz pass; AI "Is the ward finished?" topic after solve | Confirmed for player-visible notices | steps 72, 76, 77 |
| C2.11 West returns to hub; gates open; pre-completion attempts give in-world blocked text; post-completion prose stays true | Confirmed | steps 3, 4, 78 to 81 |
| C2.12 Four live hub exits; east and north labels and legend show bright after completion | Confirmed player-facing; destinations named in prose but deliberately not entered | steps 2, 78 to 81 |
| Gate table: south ungated, east and north gated on ward completion, two clues each | Confirmed | steps 2 to 4, 79, 80 |
| Reachability table: rooms, items, topics, quiz 3 of 4, puzzle, zero hazards, three hint ladders | Confirmed | steps 5, 19, 47, 68 to 76, 85, 86 |
| Zero ward hazards and life-loss triggers | Confirmed, lives 3 throughout | side panel at every step |
| Zero retired `special` matches | Not observable from the browser | no retired token appeared on any screen |
| All six ward completions emit `topic-completed` | One player-visible "Topic completed: Game orientation." appeared at step 17; the internal event itself is not observable in the browser | steps 17, 45, 46, 56, 72, 76 |
| Typed `ask` and `tell` fall to the standard unknown reply | Confirmed | step 83 |

## Difficulty and fairness assessment

**Goal, obstacle and tools.** The title and the AI's opening line set the goal plainly: "Demonstrate the whole of Unit 1 and I will consider letting you out." Inside the ward, the recovery board and the dial give the immediate goal as five named records. The obstacle is readable: the AI repeatedly refuses to look, read, choose or turn for anyone, and the two teaching sockets stay dark until the ward mark is recorded. The tools are advertised in `help` and staged one at a time: look and examine, take and drop, unlock then open, put and take, talk-to with numbered options, answer forms, hint, save controls.

**Clue access.** The gate has two discoverable clues before completion, the hub prose naming the ward mark and the port label with its newer "TEACHING PORTS: LIVE AFTER ASSISTANCE WARD CALIBRATION" line. After completion the legend table gives a third, with east and north bright. Inside the ward the printed instruction card, the chalk outline, the sliver of yellow resin at the cabinet hinge and the classmate labels all put the next step on a surface the player can see. No essential action depended on one exact phrase once the menu numbers and the printed command lines were read.

**Time and repeated actions.** First meaningful insight came within roughly one to two minutes of New Game: the AI would not perform the jobs and the five records named the jobs to recover. Full ward completion took roughly six minutes of browser time, including a deliberate wrong quiz answer, three hints with cooldowns and the HMR interruption. Repeated `look` and repeated `examine calibration dial` produced identical text, but those were deliberate checks. Natural progression never required a repeated walk. The blocked dial feedback gave new, specific information on every source still needed.

**Hints.** Level 1 in Records named the three jobs, level 2 identified the audit and its sources, level 3 identified the calibration topic and the dial. The Intake and Demonstration ladders gave the same style of nudge. No level supplied an answer. The two-turn cooldown was explicit and no score or life changed. After level 2 I could say what to try next, namely open the audit from the AI menu, and I did it.

**Quiz readability and failure.** The quiz framed the topic, the four questions, the pass mark of three, the answer forms, zero life cost, no move and unlimited retries before question 1. Each explanation named why an option worked or failed, including why `choose N` and option letters are refused. One deliberate wrong answer changed the next attempt from `1` to `answer 3`, which succeeded. The verbatim option form also worked. No lives were lost and no repeated traversal was needed.

**Failure and retry friction.** The ward's only failure surfaces were the wrong quiz answer and the blocked dial. Both preserved learning and gave a concrete next step. Giving away CLIVE and the practice block did not damage any route, score or tally, so experimenting with the handover verbs was safe.

**GCSE suitability.** The challenge sits in interpreting evidence, mapping a label to a source, distinguishing CHECKED from ASSUMED, reading four printed commands and choosing between plausible quiz distractors. That is appropriate for a GCSE audience and matches the stated aim of removing parser and language friction while keeping subject reasoning. The save help topic is the one place where the teaching is misleading rather than demanding. See finding 2.

## Findings in encounter order

### 1. Duck tally denominator differs from the expected ward claim

- Scope: in focus, C2.3a
- Command or click: `take clive`, then read the side panel; later `drop clive`, `give Mateo clive` and a fresh New Game
- Observed: after the first take the side panel read "Ducks collected: 1 / 3". In the fresh run it read "Ducks collected: 0 / 3". Dropping and giving CLIVE left the count at 1 / 3.
- Why it is a problem: the expected outcome claims the side panel reads "Ducks collected: 1 / 2" after first acquisition. A pupil playing the optional collection beat sees a different total, so the claim about this beat is not met. The permanent count itself behaves correctly.
- Player goal: collect the hidden duckling found via the yellow resin clue and see the collection reward.
- Information available: the cabinet description names the resin sliver, the open reveals CLIVE in bold, and the side panel reports the tally.
- Hint level used: none. The cabinet clue was enough.
- Why the next step was unclear: it was not. The mismatch is in the reported total, not in discoverability.
- Did the next attempt change: yes. Dropping and giving CLIVE were checked and the count stayed the same, so only the denominator is disputed.
- Evidence: steps 28 to 31, 41, 85, screenshots `playtest-ward-migration-02.png` and `playtest-ward-migration-04.png`.
- Route to: `content-editor`. If 3 is the intended global duck total, the expected claim should be corrected; if 2 is intended for this beat, the authored tally should be corrected.

### 2. Save help topic contradicts the visible save slots

- Scope: in focus, C2.7
- Command or click: `talk-to AI`, option `7` ("How do I save and load my work?"), then click the **Saves** tab
- Observed: the AI said "There is one save, written after every turn. There is no undo, and there is no second save to fall back on." The Saves tab showed "Manual slot 1: valid", "Manual slot 2: empty" through "Manual slot 5: empty", and "Auto slot 1: valid" with more auto slots below.
- Why it is a problem: a pupil is told there is no second save to fall back on, while the interface offers five manual slots and an auto bank. The teaching understates the recovery tools available after a mistaken restart and could discourage a player from using a stable snapshot.
- Player goal: learn how to keep work and restore it before or after a failure.
- Information available: the AI topic is the only in-ward teaching surface for saves, and the Saves tab is reachable from the same screen.
- Hint level used: none. The command was on the AI's numbered menu.
- Why the next step was unclear: it was not. The contradiction is between two surfaces, not a missing clue.
- Did the next attempt change: yes. Opening the Saves tab was the natural check after the AI answer and confirmed the mismatch.
- Evidence: steps 63 and 88, screenshot `playtest-ward-migration-05.png`.
- Route to: `content-editor`. Align the AI topic with the slots actually offered by the interface.

## Incidental findings (out of scope)

None. Relay Tower and Zone A were not entered. The only unexpected event was the Vite HMR page reload noted in Setup, which is an environment effect and not a game finding.

## Player-priority list

1. Correct the AI save help topic so it describes the five manual slots and the auto bank instead of claiming there is only one save.
2. Reconcile the CLIVE tally denominator with the expected "1 / 2" claim, or update the claim if "1 / 3" is the intended global total.
3. Optional polish: the hub prose says the teaching sockets "are dark until" the mark is on record even after they are bright. The legend and AI make the open state clear, but a player reading only the room prose could pause there.

Report compiled from browser play only. Route findings 1 and 2 to `content-editor`. No code defect was found in the reviewed scope and nothing here changes a branch matrix row or a coverage record.

## Addendum: narrow second check of `topic-ai-ward-save`

Date: 1 December 2026

Purpose: content playability and effectiveness review. Focus: `topic-ai-ward-save`, the AI's "How do I save and load my work?" topic in the Records Office, checked against the real Saves panel. This was a narrow second check after the content correction, not a second full playthrough. The rest of the Assistance Ward was not replayed. Relay Tower and Zone A were not entered. No card or code file was opened or edited.

Setup: `npm run dev`, app at `http://localhost:5173/CompSciQuest/`. Playwright MCP tools used: `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_find`, `browser_file_upload`, `browser_take_screenshot`, `browser_console_messages`. Every observation below came from the running app. The permitted document `docs/content/difficulty-and-fairness.md` was read before play.

Environment note: at 20:49 the page reloaded to the title screen while screenshot 06 was being saved. The Vite log listed `page reload src/content/authored/rooms.ts` and the other thirteen generated content files. I resumed with Continue, which restored the Records Office at score 0 and lives 3. This was an HMR interruption and not a game defect. The browser console reported 0 errors and 0 warnings.

### Focus transcript in encounter order

1. Clicked **New Game** to clear the title overlay, which blocked the tab strip. Opened the **Saves** tab and found the **Import** button. Clicked Import, then used `browser_file_upload` with `tests/fixtures/saves/tutorial-complete.json`. Log: "Game imported." Side panel: "The Machine — The Network Hub", Score 0, Lives 3.
2. `look`. Heading "The Network Hub" and the line "South opens into the Assistance Ward. The east and north teaching sockets are dark until the ward's calibration mark is on record, and carry traffic once it is." Exits: west, east, north, south.
3. `south`. Heading "Intake Bay". Exits: north, east.
4. `east`. Heading "Demonstration Ward". Exits: west, north.
5. `north`. Heading "Records Office". Exits: south, west. Side panel now read "Rooms visited: 3 / 3", Score 0, Lives 3.
6. `talk-to AI`. Log: "The AI's pointer sinks onto the clipboard. 'There you are. I had hoped you would find us, and you have, which is rather more than the chairs managed.'" The Conversation region listed eight lines, with line 7 "How do I save and load my work?".
7. `7`. Verbatim reply: "'You would like your work kept, and it is,' the AI says, smoothing a crease in the form. 'save writes to the browser's own storage and load brings it back. download makes a portable file you can carry away, and import restores one later. restart begins again, which is no help to you here.' It taps a column of small labels. 'The Saves panel keeps five manual slots and five auto slots. The auto bank holds the last five area arrivals, so there is an earlier snapshot to fall back on. The live save is written after each turn and a later turn replaces it, so keep a manual slot when you want one to stay. There is no undo. Nothing in the ward depends on a destructive control or on opening a file picker, so the paperwork need never trouble you.'" The five command words were styled as code. The log then printed "(How do I save and load my work?)". Screenshot `playtest-ward-migration-06.png`.
8. After the HMR reload and Continue, clicked the **Saves** tab. The panel showed the five controls "Save", "Load", "Download", "Import", "Restart". "Manual slot 1: valid" with "Saved at: 2026-12-01T19:13:56.428Z", "Position: world-wjec-gcse-computer-science-2025-spec / area-network-hub / room-network-hub", "Turn: 8" and buttons "Save slot 1" and "Load slot 1". "Manual slot 2: empty" through "Manual slot 5: empty" each showed a Save button and a Load button. "Auto slot 1: valid" through "Auto slot 5: valid" each showed only a "Load auto slot N" button. Auto slot 4 read "Saved at: 2026-12-01T20:49:22.078Z", "Position: world-wjec-gcse-computer-science-2025-spec / area-assistance-ward / room-assistance-intake", "Turn: 2", matching my south arrival from the hub minutes earlier. Screenshot `playtest-ward-migration-07.png`.
9. Clicked "Load auto slot 4" and returned to the **Game** tab. Log: "Game loaded from slot 4." Heading "Intake Bay". Side panel: "Rooms visited: 1 / 3", Score 0, Lives 3. The earlier snapshot was therefore both listed and usable.

### Expected outcome check

| Claim | Result | Evidence |
| --- | --- | --- |
| In Records, `talk-to AI` and menu line "How do I save and load my work?" opens the topic, with actor, label and room unchanged | Confirmed at player level | steps 5 to 7 |
| `save` writes to browser storage and `load` brings it back | Confirmed in the reply | step 7 |
| `download` makes a portable file and `import` restores one later | Confirmed in the reply | step 7 |
| `restart` begins again | Confirmed in the reply | step 7 |
| Saves panel keeps five manual slots and five auto slots | Confirmed in both reply and panel | steps 7 and 8 |
| Auto bank holds the last five area arrivals, with an earlier snapshot to fall back on | Confirmed in reply, panel and a working slot load | steps 7, 8 and 9 |
| Live save is written after each turn and a later turn replaces it, so keep a manual slot | Confirmed as teaching wording. The storage engine was not audited | step 7 |
| There is no undo | Confirmed in the reply | step 7 |
| Nothing in the ward depends on a destructive control or a file picker | Confirmed as teaching wording. No such control or picker was needed in the steps exercised here | steps 6 to 9 |
| The former claim about one save with no second save to fall back on has been removed | Confirmed absent from the reply | step 7 |
| Topic ID unchanged | Not directly observable in the browser. The actor, menu label and Records Office scope were observable and unchanged | step 7 |

### Difficulty and fairness inside the focus

Goal, obstacle and controls are clear. The reply names all five controls in plain sentences and the Saves panel prints the same words as buttons, so a player can connect the teaching to the interface without notes. The wording is short and the command words are visibly styled as code. A reasonable command worked first time: `talk-to AI` followed by `7` matched the numbered menu label exactly, with no guess the verb or guess the phrase step. No hint was needed because the topic was the teaching surface. After reading the reply I could say what to try next, namely open the Saves panel and load an earlier auto slot, and I did it at step 9. There were no failed attempts and no abandonment point in this focus. The time from leaving the hub to the first meaningful insight was under two browser minutes. The correction resolves the contradiction recorded as finding 2 in the main report, and it keeps the earlier snapshot advice that the difficulty guidance asks for.

### Findings

None in focus. Every checkable claim above matched the running app and there was no mismatch to route to `content-editor` or `code-lead`.

### Incidental findings (out of scope)

None. The HMR reload is recorded in the environment note as an effect of the dev server, not a game finding. The CLIVE tally from finding 1 in the main report was not retested because it lies outside this focus.

### Player-priority list

1. No player facing action remains. The save topic now agrees with the Saves panel and the fallback it describes works when tried.
2. Optional note for the parent only: the internal topic ID cannot be checked from the browser, so that part of the claim rests on the unchanged actor, menu label and room.
