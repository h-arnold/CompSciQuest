# Playtest: Boole Study conditional-text variants (feature-32 step 7, CT-CONTENT-02)

Date: 2026-12-08
Purpose: content playability and effectiveness review
Focus: The Boole Study (area-1-6-logical-operators) conditional-text variants, walkthrough section 9 steps 32 to 41

Method: played in the browser only, through the Playwright MCP tools
(`browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`,
`browser_evaluate`, `browser_find`, `browser_take_screenshot`). Server:
`http://localhost:5173/CompSciQuest/` (HTTP 200 confirmed). No lives were
lost. No quiz question was answered wrongly. Hints were used, as recorded
below.

The stop point was honoured: play stopped immediately after the step-41
post-press LOOK and EXAMINE in the Prompt Press room. The confession and
`game-won` were not entered.

## Checkpoint results

Every checkpoint in the brief is listed here, with a result per item.

### Step 1: arrival to entrance hall - PASS

Commands: New Game, `east`, `in`, `north`.

- Arrival Bay exits shown: East to The Network Hub, South optional tutorial.
- Hub text ends: "A polished brass plate beside the inner door reads THE
  GARDEN GATE, and the door leads through it to the garden gate of the
  Boole Study." Exit `In: The Garden Gate` used.
- Garden Gate (concourse) north exit: "North: The Boole Study".
- `north` entered The Entrance Hall. Exits included Down to The Servants'
  Hall and Up to The Back Stairs.

### Step 2: servants' hall cold default - PASS

Command: `down` before lighting any burner. Observed verbatim in part:

> "a low room of scrubbed tables and a range gone cold. The bell board
> fills one wall, a double row of bells above a card in a careful hand:
> ONE BELL RINGS NOTHING.... The left burner and the right burner wait
> under the kettle on the range"
>
> "the whole room smells of cold ash and baking that has not happened yet."

That is the cold-range default: range gone cold, burners waiting, cold ash
smell. No lit claims appear.

Screenshot: `playtest-feature32-boole-servants-lit.png` is the later lit
state (see step 4). The cold default was not screenshotted separately.

### Step 3a: take towel, then take bell - PASS

Commands and observed text:

- `take tea towel` - "Taken."
- `take hand bell` - "The bell stays on the long scrubbed table. The tea
  towel in your hand could muffle its note if you wrapped it round the
  bell."

The refusal names the towel in hand and the muffling idea, as expected.

### Step 3b: muffle bell, then ring it - PASS, with Finding 1

- `use tea towel on hand bell` - "You wrap the towel round the bell and
  tuck the ends in. Whatever the kitchen sends next will have to shout."
- `ring hand bell` - rejected (Finding 1). `ring bell` also rejected.
- `use hand bell` - "You ring the bell. The bell has been muffled with the
  tea towel, and the note is swallowed whole."

No pop-quiz hazard followed and no life was lost. The expected muffled
variant renders through USE.

Screenshot: `playtest-feature32-boole-handbell-muffled.png`.

### Step 3c: take bell again - PASS

Command: `take hand bell`. Observed: "The bell stays on the long scrubbed
table. The bell has been muffled with the tea towel."

### Step 3d: tea towel on chute, then bell again - PASS, with Finding 2

- `use tea towel on rubbish chute` - "You knot the tea towel through the
  hatch cord and pull it snug. The iron door settles against its latch, and
  the dark below narrows to a crack."
- `examine rubbish chute` - includes: "the tea towel has been lashed
  through that cord. The iron door rests settled against its latch. The
  hatch is only as strong as the cord that holds it, held snug by the
  lashing, and the dark below narrows to a crack."
- `examine hand bell` after the chute use returns the item description
  ("a scrap of red cloth thin enough to show the brass beneath... far too
  thin to smother the note"). It makes no claim that the tea towel is
  still round the bell.
- `use hand bell` after the chute use still says the bell "has been
  muffled with the tea towel" (Finding 2, minor wording point only).

### Step 3e: valve key - PASS

Command: `take valve key` - "Taken." Inventory later confirmed: "the tea
towel, the valve key, the dot sigil, the plus sigil, the soup, the xor
sigil, the negation sigil" at the point before notation stamping, plus the
black seal, spill and snuffer taken later.

### Step 4: one burner lit - PASS, with Finding 4

Command: `use left burner` - "You turn the tap. The left burner blooms with
a low blue flame, and the kettle above it begins to tick."

Command: `look`. Observed in part:

> "The range ticks under a low blue flame, and the kettle above it has
> begun to mutter.... One of the left burner and the right burner burns
> blue under the kettle on the range"
>
> "the whole room smells of warm iron and baking that has not happened
> yet."

The lit-range variant renders: blue flame, muttering kettle, warm iron.
It does not claim both burners burn at this one-burner moment.

Screenshot: `playtest-feature32-boole-servants-lit.png`.

### Step 5: back stairs hot defaults, cooling, sign - PASS

Commands: `up`, `up` (carrying the valve key).

Hot default on entry: "A pipe hisses above the landing, and the boiler
ticks there like a held breath, its gauge needle well into the red.... The
sign hangs above a door that is bolted fast, and it reads OPEN in large,
cheerful letters."

- `examine boiler` - needle "sits deep in the red. The pipe above it
  hisses."
- `examine gauge` - "its needle hard against the red... answers each climb
  with a hiss."
- `use gauge` - "You tap the glass. The needle climbs, drops back, and
  climbs again, and the pipe answers with a hiss."

Cooling:

- `use valve key on brass valve` - "The key bites and the wheel turns.
  Somewhere above, a pipe's hiss sinks to a mutter."
- `look` - "The pipe above the landing mutters, and the boiler ticks there
  as it cools, its gauge needle has come down out of the red.... it reads
  OPEN" (sign still OPEN at this intermediate point, correctly).
- `examine boiler` - "needle has come down out of the red. The pipe above
  it mutters. A brass valve at its side has been turned with the valve
  key."
- `examine gauge` - "its needle has come down out of the red and rests
  there. The pipe above mutters. The brass valve at the boiler's side has
  been turned."
- `use gauge` - "The needle stays down out of the red, and the pipe
  mutters. The brass valve below it has been turned."

No residual hissing-pipe or needle-in-red claims remain in the cooled
texts.

Sign and door:

- `use sign` - "The face toward you reads CLOSED, in the same cheerful
  letters, and the bolt below it has not moved."
- `look` - combined variant: pipe mutters, needle out of the red, and "the
  sign shows CLOSED in large, cheerful letters, its face toward the
  landing."
- `examine sign` - neutral two-face description (OPEN on one face, CLOSED
  on the other). Fine and standalone.
- `examine back door` - "A small brass plate at the latch reads CLOSED".
- `use back door` - "the sign hangs on its hook showing its CLOSED face,
  and the door stays exactly as closed as it was."

Screenshots: `playtest-feature32-boole-backstairs-hot.png`,
`playtest-feature32-boole-backstairs-cooled.png`.

### Step 6a: notation press after four stamps - PASS

Route: Entrance Hall north to Study, north (unlocked while carrying all
four sigils) to Notation Cabinet.

Before stamping, `examine notation press` said: "A sheet of the ledger
lies on the bed, waiting for a stamp." That is the correct default.

Stamps (`use dot sigil on notation press`, then plus, negation, xor)
each reported a stamp landing. The xor stamp completed the set:

> "Four sockets, four marks, and the ledger takes each stamp on its own
> line.... The notation is mastered... You earned 1 point."

Then `examine notation press` said: "The sheet of the ledger on the bed
bears its four stamps, one for each mark." No "waiting for a stamp"
remains. PASS.

Screenshots: `playtest-feature32-boole-notation-cabinet.png` (before),
`playtest-feature32-boole-notation-stamped.png` (after).

### Step 6b: prompt press after printing - PASS

Default on entry and on `examine prompt press`: "A blank sheet waits under
the platen" / "The bed holds one sheet, blank."

Early `use press handle on prompt press` attempts were refused with:
"The handle turns a quarter and stops. Some household record is still out
of order, and the testimony can be one of them, so the press will not
force it." Those refusals happened before the six records were complete
(see Finding 9). They are prerequisite refusals, not variant failures.

After the six records were complete (notation stamped; pantry safe opened
with A up and B down for `A . NOT B`; four portraits framed; check-dial
rows tested with candles 00, 01 and 11 lit and 10 dark; testimony liar
named with AND and testimony quiz passed with the professor in the Study;
final exam passed with the professor in the Prompt Press room):

- `use press handle on prompt press` - "The handle warms under your hand.
  The six household records are in, and the testimony is part of the warmth
  now, asked and answered. The press bed begins to glow.... the sheet
  lifts printed and warm. It is headed SYSTEM PROMPT.... You earned
  2 points."
- `look` - "The printed sheet has been lifted from under the platen, the
  plate that presses the sheet". No blank-sheet claim remains.
- `examine prompt press` - "The bed stands empty where the printed sheet
  lay." No blank-sheet claim remains.

PASS. Play stopped here, as briefed.

Screenshot: `playtest-feature32-boole-prompt-press-after.png`.

## Trials completed on the way (steps 34 to 41 context)

These were played with ordinary commands, not a script. All four operator
trials were completed:

- AND: `use left bell cord`, then `use right bell cord`. Both bells
  answered together; dot sigil awarded; "Topic completed: Logical
  operators."; 1 point.
- Pantry safe: riddle plate `A . NOT B`; `use lever A` raised A;
  `use check plate` read A=1, B=0, output 1 and opened the safe; 1 point.
- OR: one burner already lit; talked to OR, asked how the kettle works
  (either burner gives row 1), then ordered tea through the conversation
  action topic. Plus sigil awarded; 1 point.
- XOR: took soup only (exactly one dish), then used the conversation
  action topic. Ringed-plus sigil awarded; 1 point.
- NOT: door/sign topic after the sign showed CLOSED. Negation (bar) sigil
  awarded; 1 point.
- Portraits: taking each portrait worked; `put X portrait on X frame`
  framed all four. Framing the fourth awarded a point with a
  four-portraits summary.
- Compound rows (check dial): lit candles 00, 01, 11 with the spill and
  left 10 dark, advancing the dial row by row for `(A . B) + NOT A`.
  Completion text tabulated all four rows and awarded 1 point.
- Operator quizzes: AND, OR, XOR and NOT "Test me" conversations were
  each sat and passed (3 questions each, 2 right needed; all answers
  correct, with explanatory feedback after each answer).
- Testimony: liar named by talking to AND with the black seal (statement
  1, AND, is false on row A=1, B=0). Testimony quiz passed with the
  professor in the Study (topic "I have named the liar. Test me on the
  testimony.").
- Final exam: in the Prompt Press room, talking to the professor revealed
  the topic "I have passed all four operators. Give me the final exam."
  All 5 questions were answered correctly; 2 points; completion text:
  "The final press, and it prints your answers in order."

## Difficulty and fairness notes (scoped to this segment)

N6 clues, confirmations from ordinary exploration:

- Truth table in the Study: full tables for AND, OR, XOR, NOT, the
  notation key, and the bracketed line `(A . B) + NOT A` at the foot.
  This single object carries most of the area's teaching.
- Bell board card: "ONE BELL RINGS NOTHING" plus the left cord warm and
  the right cord still. Two clues for the AND trial.
- Riddle plate in the pantry: `A . NOT B` with "set me, then ask the
  plate"; the row note on the back stairs rings the same row. Two clues
  for the safe.
- Menu card "ONE COURSE ONLY... soup or pudding, never both" and XOR's
  explanation. Two clues for XOR.
- Press plate above the prompt press bed: "SYSTEM PROMPT: BOOLE, GEORGE";
  press ledger margin: "A PROMPT IS THE FRAME A MODEL READS BEFORE IT
  ANSWERS". The prompt concept is clued twice at the point of use.
- Notation ledger key (dot/plus/bar/ringed plus) beside the notation
  press. Default texts were unchanged from the accepted area and still
  read naturally on first encounter in every case checked above.

Hints used:

- Study, before trials: "Not yet. The loom has not given you enough to
  offer a hint." Correctly gated.
- Servants' hall (OR): Hint 1 pointed at the tea goal, either burner, and
  reading the range before choosing. The ensuing conversation topics then
  taught the OR table.
- Pantry: hint listed the six records by name and place. This was the
  turning point for understanding the press gate.
- Prompt Press: Hint 3 named the six records, their locations, the
  testimony's two parts, and directed final-exam discovery to the master
  in that room. After that hint, the final-exam topic was found by
  talking to the professor in the Prompt Press room, and the testimony
  quiz topic was found by talking to the professor in the Study.

Failures and retries:

- No lives lost in any quiz or hazard. Every quiz answer given was
  correct on the first attempt, and each answer was followed by an
  explanation naming the tempting wrong option and why it fails. After
  each explanation a player can say why the answer was right.
- Repeated attempts with no new information: `ring hand bell` and
  `ring bell` (Finding 1); `use black seal on testimony sheet`, `use black
seal`, `put black seal on testimony sheet` (Finding 8); several
  `use press handle on prompt press` attempts returning the same refusal
  text until the missing records were found (Finding 9). Each case was
  resolved through conversation topics or the hint ladder rather than
  brute force, but the first responses gave no next-step information.
- Time to first meaningful insight was immediate for the bell and burner
  trials (room text states the rules). The longest stall was the press
  gate, resolved only after the six-records hint.

## Findings

### 1. Ring is not an accepted verb for the hand bell

- Scope: in focus
- Severity: minor
- Bears on: works, fair
- Classification: code/toolchain (route to code-lead)
- Command or click: `ring hand bell`; also `ring bell`
- Observed: "Nothing here answers to that. Have a look around, or type
  help for the controls."
- Why it is a problem: the bell's own action text says "You ring the
  bell" under USE, and the brief's natural phrasing is RING. A player
  trying the obvious verb gets a generic rejection, then must guess USE.
  Progress does not depend on it, because `use hand bell` works and the
  muffledbell outcome text is correct.
- Evidence: steps 3b transcript. Goal: ring the muffled bell. Information
  available: bell card and USE pattern elsewhere. Hint level used: none
  needed after one alternative. Next attempt changed: yes, `use hand bell`
  succeeded.

### 2. Bell still described as muffled with the tea towel after the towel is lashed to the chute

- Scope: in focus
- Severity: minor
- Bears on: works
- Classification: content (route to content-editor)
- Command or click: `use hand bell` after `use tea towel on rubbish chute`
- Observed: "You ring the bell. The bell has been muffled with the tea
  towel, and the note is swallowed whole."
- Why it is a problem: at that moment the towel's stated location is the
  chute cord, so the sentence reads most naturally as a current-placement
  claim. It can also be read as a historical result ("has been muffled"),
  and `examine hand bell` at the same state makes no towel claim at all,
  so this is a wording ambiguity rather than a false variant in the
  chute text itself. The chute variant passed step 3d cleanly.
- Evidence: step 3d transcript. Goal: check for false towel placement.
  Information available: chute text places the towel at the chute. Hint
  level: none. Next attempt changed: not applicable; recorded once.

### 3. Static fixture lines still claim taken items are in place

- Scope: in focus
- Severity: minor
- Bears on: works
- Classification: content (route to content-editor)
- Command or click: `look` in the Servants' Hall after `take valve key`
  and after the tea towel was used on the bell and chute
- Observed: "The tea towel is close at hand, and the valve key hangs from
  a nail." The Entrance Hall text likewise continues to say the brass
  valve key "hangs on a nail in the servants' hall" after it is carried.
- Why it is a problem: variant work replaced state-dependent sentences
  elsewhere in these rooms, but these fixture-list sentences keep
  asserting the pre-take state. "Close at hand" is defensible in the same
  room; "hangs from a nail" for a carried key is plainly stale. It does
  not block any gate or clue.
- Evidence: step 4 LOOK transcript and servants-lit screenshot. Goal:
  verify lit variant. Information available: inventory held both items.
  Hint level: none. Next attempt changed: not applicable.

### 4. Both-burners-lit LOOK keeps the exactly-one wording

- Scope: in focus
- Severity: minor
- Bears on: works
- Classification: content (route to content-editor)
- Command or click: `use right burner` (after the left was already lit),
  then `look`
- Observed: "One of the left burner and the right burner burns blue under
  the kettle on the range" - the same sentence as the one-burner look,
  while both burners had been lit in the transcript.
- Why it is a problem: read strictly, "one of the ... burns" claims
  exactly one. Read loosely it means at least one, which is true. The
  brief checkpoint (one burner lit, must not claim both) passed. The
  both-lit state has no distinct wording, and the kettle-muttering and
  warm-iron sentences remain true in both states.
- Evidence: step 4 extension transcript. Goal: check both-lit wording.
  Information available: two successful burner USE reports. Hint level:
  none. Next attempt changed: not applicable.

### 5. OR's examine text says the kettle is cold while burners are lit

- Scope: incidental, out of scope
- Severity: minor
- Bears on: works
- Classification: content (route to content-editor)
- Command or click: `examine OR` in the Servants' Hall after both burners
  were lit
- Observed: "The kettle is cold beside her, and she has not noticed, or
  she has noticed and decided it is one of the options. Either kettle
  would do, if either were hot..."
- Why it is a problem: the room has just described the kettle muttering
  over blue flames. The actor description is a pre-state default and
  contradicts the lit variant in the same room at that moment. OR's
  conversation topics and trial outcome texts were all correct, so play
  was unaffected.
- Evidence: servants' hall transcript after `use right burner`. Recorded
  once; not investigated further.

### 6. Several nouns named in room prose are not recognised

- Scope: incidental, out of scope
- Severity: minor
- Bears on: works, fair
- Classification: code/toolchain (route to code-lead)
- Command or click: `examine brass plate`, `examine plate`, `examine
north door` (Study); `examine range`, `examine burners` (Servants'
  Hall); `examine chair`, `examine wheel` (Prompt Press);
  `examine waste-paper basket`, `examine crumpled sheets` (Study)
- Observed: each returned "Nothing here answers to that. Have a look
  around, or type help for the controls." Singular forms that work
  include `examine left burner`, `examine iron plate` (at the prompt
  press) and `examine check dial`.
- Why it is a problem: a first-time player naturally examines the brass
  plate with empty sockets described in the Study, and plural nouns for
  the burners. The needed information is present in the room
  descriptions, so no clue is actually lost, but the generic rejection
  adds friction and one dead end per noun.
- Evidence: Study, Servants' Hall and Prompt Press transcripts. Recorded
  once per noun group; not pursued beyond the listed tries.

### 7. Safe description unchanged after the safe opens

- Scope: incidental, out of scope
- Severity: minor
- Bears on: works
- Classification: content (route to content-editor)
- Command or click: `examine safe` after `use check plate` opened it;
  `look` in the Pantry afterwards
- Observed: the door "swings out" in the success text, but EXAMINE and
  LOOK repeat the closed-door description ("a squat iron door ringed with
  rivets and a brass wheel at its centre") with no open-state wording.
- Why it is a problem: same class as the variant work in this brief, but
  outside its checkpoint list. No contents were listed either way, and
  nothing in the route required taking anything from the safe.
- Evidence: pantry transcript and hint visit. Recorded once.

### 8. “Name its maker with the black seal” does not work on the sheet itself

- Scope: in focus
- Severity: minor
- Bears on: fair
- Classification: content (route to content-editor)
- Command or click: `use black seal on testimony sheet`; then `use black
seal`; then `put black seal on testimony sheet`
- Observed: "That does not fit the mechanism here." / "That is still
  needed for something unfinished here."
- Why it is a problem: the sheet's own note directs the player to name
  the maker with the seal, which invites using the seal on the sheet.
  The working path is conversational: take the seal to AND, whose
  conversation offers "I have the black seal. Read the testimony with
  me." That topic is discoverable by talking to each operator, and AND
  then names statement 1 as his. The sheet note could point at the maker
  rather than the paper, but progress was possible without a hint after
  the conversation topics were noticed.
- Evidence: Study transcript, then Servants' Hall AND conversation.
  Goal: name the false statement's maker. Information available: sheet
  note and operator tables. Hint level used: none for this step (the
  prompt-press hint came later). Next attempt changed: yes, conversation
  topic succeeded where object USE failed.

### 9. Press prerequisites are discoverable only through hint text and room-local conversations

- Scope: in focus
- Severity: minor
- Bears on: fair
- Classification: content (route to content-editor)
- Command or click: `use press handle on prompt press` (multiple attempts
  across the run); `hint` in the Pantry and in the Prompt Press;
  `talk to professor` in the Prompt Press and in the Study
- Observed: every early attempt returned the identical refusal: "The
  handle turns a quarter and stops. Some household record is still out of
  order, and the testimony can be one of them, so the press will not
  force it." The pantry hint then listed the six records and their
  places. The final-exam topic ("I have passed all four operators. Give
  me the final exam.") appears only when talking to the professor inside
  the Prompt Press room; the testimony-quiz topic ("I have named the
  liar. Test me on the testimony.") appears only when talking to the
  professor inside the Study, after the liar is named. In the Entrance
  Hall the professor offers only flavour topics (the clock, his general
  remark).
- Why it is a problem: a player who reaches the press early, which the
  ungated northern route allows, gets no information about which record
  is missing beyond "the testimony can be one of them", and the two
  remaining record-setters are room-local conversation topics that the
  room text does not advertise. The hint ladder does resolve this: the
  pantry hint names all six records and places, and the Prompt Press
  Hint 3 names the master's two settings. So the gate is hinted fairly,
  but the route to the hint topics is trial and error across rooms.
  Played in the walkthrough's intended order this is likely clearer
  than it was on this exploratory run, which visited the back stairs and
  prompt press out of sequence.
- Evidence: prompt-press attempts across the run; pantry hint text;
  Prompt Press Hint 3 ("the study is where the master sets the second...
  The master keeps the final exam too, and he sets it here at the prompt
  press"). Goal: make the press work. Information available: refusal
  text, hint ladder, conversation topics in three rooms. Hint level
  used: Hint 3 in the Prompt Press. Next attempt changed: yes; after
  the final exam and the Study testimony quiz, the same command
  succeeded immediately.

## Screenshots

- `playtest-feature32-boole-handbell-muffled.png` - servants' hall after
  muffling (step 3b/3c state).
- `playtest-feature32-boole-servants-lit.png` - one-burner lit variant
  (step 4).
- `playtest-feature32-boole-backstairs-hot.png` - hissing pipe, needle in
  the red, sign OPEN (step 5 defaults).
- `playtest-feature32-boole-backstairs-cooled.png` - combined
  cooled-and-CLOSED final look state (step 5). The final combined look
  itself was verified in text at step 5.
- `playtest-feature32-boole-notation-cabinet.png` - notation press before
  stamping.
- `playtest-feature32-boole-notation-stamped.png` - after all four
  stamps (text verified: sheet bears its four stamps).
- `playtest-feature32-boole-prompt-press-after.png` - prompt press room
  after the successful press (text verified: printed sheet lifted, bed
  empty).

Console: browser console was not separately harvested; no error state was
visible in play, and all commands behaved as described above.

## Priority list (player's point of view)

1. Make RING work on the hand bell (Finding 1), or signpost USE at the
   bell's card.
2. Refresh the stale fixture lines: carried valve key and tea towel in
   room LOOK texts, OR's cold-kettle examine line, and the both-burners
   sentence (Findings 3, 4, 5).
3. Point the testimony sheet's note at the maker conversation instead of
   the sheet (Finding 8), and give the press refusal one line of
   next-step guidance before players reach Hint 3 (Finding 9).
4. Register the prose nouns players will naturally examine (plate, door,
   range, burners, chair, wheel, basket) and give the opened safe an
   open-state line (Findings 6, 7).

## Three-question verdict

Scoped to the traversed segment only (Boole Study conditional-text
variants, steps 32 to 41, ending at the prompt-press post-examination).

- Works: PASS - every briefed variant renders after its trigger and the
  press completes. Checkpoints 1, 2, 3a, 3c, 3e, 5, 6a and 6b pass in
  full; 3b and 3d pass with wording caveats. Findings 1 to 7 are minor
  and none blocks progress or completion.
- Fair: CONCERNS - clues are strong and every quiz explains its wrong
  options, but the press gate needed room-hunting plus Hint 3 to locate
  the final exam and testimony quiz (Finding 9), the seal's working use
  is not the use its own note suggests (Finding 8), and RING is rejected
  (Finding 1). No life was lost and no guessing was required once hints
  were asked.
- Want-to-play: PASS - for this traversed segment only. The arc from a
  cold range and a noisy bell to a printed system prompt is clear, the
  operator trials each teach one rule in a place that embodies it, and
  the press payoff ("the master has been standing inside it all evening")
  lands as earned. Minor stale fixture lines (Findings 3 to 5) dent the
  polish without breaking the spell.
