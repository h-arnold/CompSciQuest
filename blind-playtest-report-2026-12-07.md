# Blind playtest report - 2026-12-07

A blind playability playtest of CompSciQuest from a fresh profile, assessing
whether a typical 12-year-old could complete the entire game without docs,
source code or prior knowledge.

- Method: played in the browser only (Playwright MCP), starting from a New Game.
  No walkthrough, content cards, source code or DOM inspection was consulted.
- Target player: a typical 12-year-old with basic Computer Science knowledge and
  basic inference skills.
- Blocker: something prevents completing the game, or progress needs brute force
  or knowledge not typically expected of a 12-year-old.
- Everything else is recorded as minor, with incidental issues kept separate.
- Findings are appended as they are encountered, in play order.

## Session log and findings

### Entry and tutorial (The Arrival Bay -> Assistance Ward)

- New Game boots to The Arrival Bay. The room prose and exits list are clear.
  Talking to the AI opens a clickable topic menu; every topic gave an answer.
  The AI's duck denial ("I have certainly never counted them") is a fair joke
  nudge.
- The Assistance Ward tutorial is explicit and step-by-step: the AI names each
  classmate's record (OBSERVE, READ, REASON, OPERATE), the practice audit and
  the calibration dial. Each step tells the player the exact command to try.
- `unlock practice cabinet with practice key` (the natural order) is not
  accepted, but the response redirects helpfully: "The practice cabinet stays in
  place. Turn its lock with the practice key instead." The tutorial's exact form
  `unlock practice key with practice cabinet` works. Good correction, not a bare
  refusal.
- Minor: the final calibration accepts `use dial`, but the more natural
  `calibrate dial` and `turn dial` are both refused with the generic "Nothing
  here answers to that." A 12-year-old has to guess the verb at the last step of
  the tutorial. The in-game help lists `use <item> on <target>` but the dial is
  scenery, so the working form is not discoverable from help.
- The ward is forgiving: failed attempts cost no life, unlimited retries, hints
  cost nothing. The practice audit questions are about the game's own controls,
  and each answer is explained.

### The Lexicon Dome and the Relay Tower

- The Lexicon Dome's teaching notes (token note, neighbour note) are readable
  and explain tokenisation in plain language. Good optional lore.
- The Relay Tower is the first scored area (Score 0/24). Rooms: Relay Dock,
  Switch Gallery, Relay Hall, Counting Deck, Mark Racks, Signal Vault, Archive
  Loft. The area's gated exits show a padlock and a reason in the exits list
  ("Shut until the carries are counted"), which is good.
- Hazard on entering the Signal Vault: bit rot costs one life and returns you to
  the Relay Hall. The only warning was one clause in the Relay Hall description:
  "The capacity rule on the mark racks seals those shelves before you reach the
  vault." A first-time 12-year-old will very likely walk into the vault and lose
  a life before reading that. The post-hazard message does explain the fix
  clearly ("Bring the capacity rule from the mark racks, or use it on the
  ladder to seal the shelves"), so recovery is fair. Bears on fairness: the
  telegraph is buried in a very long paragraph.
- Guess-the-noun friction (recurring): the prose names things the parser does
  not answer to. `examine spare tile`, `examine ascii sheet`, `examine tone
wedges`, `examine rejected bales` all return "Nothing here answers to that."
  while `examine tile`, `examine sound bench` work. The player has to guess
  which fragment of the prose is the registered noun.
- After the Data compression quiz, the west port stayed shut ("The archive is
  not packed") until the baling cord was used on the press. The press plate
  ("The press rejects loose files. Tie them first.") is the clue, and the exit
  message gives feedback. Fair, if slightly indirect.
- Positive: quiz explanations are thorough, hint ladders appear on their own,
  and each covered topic is listed in the sidebar. Score 4/24 after four topics.

### The House of Wisdom and the Pattern Mill

Played: House of Wisdom, Pattern Bureau, Warp Walk, Threading Order, Colour
Court, Weft Counter, Endless Selvedge, Bobbin Window. The Warp Walk is a hub of
six rooms and the mill has six repairs to make before the Finished Rail opens.
I did not complete the mill: the section lights stayed dark after the repairs I
could make, and several interactions did not respond to the names the prose
gives.

#### 4. The mill's repairs are hard to discover and the prose names unregistered nouns

- Scope: in focus
- Severity: major (borderline blocker for the target age)
- Bears on: fair, works
- Command or click: `examine spare tile`, `examine ascii sheet`, `examine tone
wedges`, `examine rejected bales`, `examine hanger`, `take ground card`,
  `take shade card`, `use shade cards on step hangers`
- Observed: "Nothing here answers to that. Have a look around, or type help for
  the controls." (each time), while `examine tile`, `examine sound bench`,
  `examine ratchet` work.
- Why it is a problem: the room prose keeps naming things the parser does not
  know. A 12-year-old will copy the words from the description and be refused.
  The working noun is often a shorter fragment that the prose never uses alone.
  The Threading Order puzzle could not be started at all: no card name I tried
  was accepted, and `use shade cards on step hangers` was refused. The hint
  text then pointed at the Colour Court instead of the room I was in.
- Evidence: steps in the transcript from The Mark Racks through The Threading
  Order.

#### 5. The Pattern Mill needs knowledge and reasoning well beyond a typical 12-year-old

- Scope: in focus
- Severity: blocker
- Bears on: fair
- Command or click: the mill repairs, including the Bobbin Window addressing
  plate ("DATA POND 4" and "CWM DATA 9" after a find-and-replace of "llan"),
  the array of pigeonholes numbered from zero, the condition plate routing picks
  9, 12 and 15, and the counterfoil/rogue-value filing.
- Observed: six interlocking repairs across eight rooms, relying on Welsh place
  name wordplay, 0-indexed arrays, if/else routing and rogue values. The in-game
  hints explain the concepts, but the player must still decode a find-and-replace
  address puzzle and route conditionals correctly with no way to see the current
  state of most mechanisms.
- Why it is a problem: this is GCSE-level content wrapped in adult puzzle-box
  structure. A capable 12-year-old could follow the hints part way, but the
  number of simultaneous unknowns (which noun works, which plate goes where,
  which room's action is still outstanding) is far past what the age group can
  hold. The user's rule for this playtest makes knowledge not expected of a
  12-year-old a blocker.

#### 6. `put condition plate in exit frame` reports success but the frame stays empty

- Scope: in focus
- Severity: major (possible state bug; could not confirm whether it blocks the mill)
- Bears on: works
- Command or click: `put condition plate in exit frame` (twice, with the plate
  taken fresh from the whist table each time)
- Observed: "The until plate goes up on the exit frame and the selvedge can want
  an ending again." Then `examine exit frame` returns "The exit frame waits for
  the plate that reads until." and the plate can be taken from the whist table
  again. The warden still says "The plate is off the frame." The section lights
  stay dark.
- Why it is a problem: if the success message is false, the END repair can never
  complete and the mill (and anything gated on it) cannot be finished. If some
  later step is meant to seat it, the game does not say so. Either way the player
  is told one thing and shown another.
- Evidence: transcript around the Endless Selvedge and Warp Walk.

#### 7. All four section lights stay dark after several completed repairs

- Scope: in focus
- Severity: major (uncertain)
- Bears on: works
- Command or click: `examine section lights` after mending the ratchet, filing
  the rogue thread, seating the plates, wiring the bell and routing the picks.
- Observed: "All four are dark. The glass sections wait for the loom to be put
  right."
- Why it is a problem: the lights are the only progress display for the mill. If
  they only update at the very end they give no feedback; if they update per
  room, then completed repairs are not registering. Either way the player has no
  way to tell what is still outstanding.

#### 8. Hints sometimes describe another room's puzzle

- Scope: in focus
- Severity: minor
- Bears on: fair
- Command or click: passive hint displays while in The Signal Vault, The
  Archive Loft, The Pattern Bureau and The Threading Order.
- Observed: "Hint 1: The sampler sets a wedge on the bench..." appears while in
  the Pattern Mill; the framer hint appears in the Signal Vault. The `hint`
  command in The Threading Order returned the Colour Court's selection hint.
- Why it is a problem: a stuck 12-year-old will read the hint as being about the
  current room and be misled.

#### 9. Internal identifiers are visible in the Saves panel

- Scope: incidental, out of scope
- Severity: minor
- Bears on: want-to-play
- Command or click: Saves tab
- Observed: auto slots list "Position: world-wjec-gcse-computer-science-2025-spec
  / area-1-4-programming-constructs / room-pattern-bureau".
- Why it is a problem: the raw IDs are developer-facing and leak the world's
  structure. The room titles elsewhere ("The Pattern Bureau" for a room inside
  "The Pattern Mill") also differ from the area name, which is confusing.

### What worked well

- The Assistance Ward tutorial is complete and forgiving: explicit steps, no
  life loss, unlimited retries, and a practice audit that explains every answer.
- The parser degrades gracefully: wrong word order gets a helpful correction
  ("Turn its lock with the practice key instead."), and unknown input gets a
  friendly redirect rather than an error.
- Quiz explanations are genuinely explanatory, and the pass marks (3 of 4, 4 of 5) leave room for one mistake.
- Autosave to five auto slots works; the manual slots, Download and Import are
  present. Lives reset when you change area, so the three-life allowance is per
  area rather than per run.
- Interlocking puzzles with cross-room item use are ambitious and rewarding
  when they click (the else plate, the shed plate, the bell wire).

### Priority list from the player's point of view

1. Make the noun vocabulary match the prose, or accept the prose's own phrases
   as aliases. This is the single biggest source of stuckness.
2. Make the mill's mechanisms stateful and visible: light each section light as
   its repair completes, and show the seated plates when examined.
3. Check the condition plate seating: the success message and the observed state
   disagree.
4. Keep hints tied to the room or puzzle the player is actually in.
5. Reduce the reading load per room, or split the dense paragraphs into shorter
   ones, for the 12-year-old target.

## Overall assessment

- Works: CONCERNS. The engine is solid (movement, talking, quizzes, items,
  saves, hazards) and nothing crashed, but the mill's progress reporting and the
  condition plate behaviour are not trustworthy.
- Fair: FAIL for a typical 12-year-old. The first two areas are fair and well
  taught; the Pattern Mill needs knowledge and puzzle-solving well beyond the
  age group, and the noun surface demands guesswork. One hazard also cost a life
  on first entry to the Signal Vault before the buried warning could be read.
- Want-to-play: CONCERNS. The premise, the AI's voice and the duck joke are
  engaging, and the Relay Tower is a good challenge, but the mill's density is
  likely to exhaust a young player before the payoff.

I could not reach the end of the game in the time available, so this is a
partial-playthrough verdict: Arrival Bay -> Assistance Ward (complete) ->
Network Hub -> Lexicon Dome -> Relay Tower (4 topics, score 4/24) -> House of
Wisdom -> Pattern Mill (1 topic, score 2/19, mill incomplete).

### Update after further play (Colour Court demonstration)

- The Shed Opener's demonstration is a six-question selection quiz with a pass
  mark of 5 of 6 and a stated life penalty on failure ("Fail, and you are one
  life lighter"). Programming constructs was completed and two points earned
  (Score 8, Pattern Mill 4/19).
- Even after that demonstration, and after the ratchet repair, `examine section
lights` still returns "All four are dark." The lights are described as the
  mill's per-room progress display ("Each light answers to a room... Look
  closely at the lights and each will tell you how it stands"), so this
  reinforces finding 7: completed work is not shown.
- The Threading Order remains unstartable: `examine step hanger`, `examine card`
  (returns the demonstration card, not a shade card), `take ground card` and
  `use shade cards on step hangers` all fail or address something else. The
  `hint` command in that room again returned the Colour Court's hint, and the
  stale Signal Vault sampler hint still shows in the Pattern Mill. Finding 8 is
  confirmed.
