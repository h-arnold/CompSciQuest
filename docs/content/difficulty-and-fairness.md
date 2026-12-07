# Difficulty and fairness

This document owns cross-content difficulty, fairness and playability guidance for
CompSciQuest. It does not define data shapes or runtime behaviour: the owning
documents remain authoritative —
[narrative principles](narrative-principles.md), the kind contracts for
[puzzles](../developer/puzzles.md), [hints](../developer/hints.md),
[quiz combat](../developer/combat.md) and
[hazards](../developer/hazards.md), and the shared contracts in
[content-toolchain.md](../developer/content-toolchain.md),
[application-and-ui.md](../developer/application-and-ui.md) and
[storage-schema.md](../developer/storage-schema.md). Where this document and a
contract differ, the contract wins.

## 1. Ground rules

The consistent message is to make the game easy to understand and demanding to
master. Difficulty should come from interpretation, planning and resource
management, not from hidden information, ambiguous commands or apparently random
punishment. This document applies that message across rooms, items, NPCs, puzzles,
quizzes, hazards and hints. It creates no mechanic, global difficulty setting or
save feature.

Use the owning contracts as boundaries; this document adds the fairness
standard, never a mechanic:

- **Lives, saves and recovery** are owned by
  [application-and-ui.md §4](../developer/application-and-ui.md#4-game-façade-and-meta-actions)
  and [storage-schema.md §§10–11](../developer/storage-schema.md#10-api-contracts).
  Guidance here works with the manual slots, the per-turn live autosave and the
  absence of undo; it never promises a checkpoint.
- **Quiz failure, retries and `attemptsAllowed`** are owned by
  [combat.md §3](../developer/combat.md#3-flow).
- **Hazard harm and recovery** are owned by
  [hazards.md §4](../developer/hazards.md#4-failure-consequences).
- **Hint levels, unlocks and score penalty** are owned by [hints.md](hints.md).
- **The verb list, aliases and answer forms** are owned by
  [application-and-ui.md §5](../developer/application-and-ui.md#5-canonical-command-union-and-verbs)
  and [combat.md §4](../developer/combat.md#4-commands-and-events).
- Optional difficulty settings, reduced-hint variants and extra challenge modes
  are future options only. They are not current promises and require a
  separately approved design before use.

## 2. Playability principles

### 2.1 Balance challenge against the player's developing skill

Enjoyment comes from a balance between challenge and ability, supported by clear
goals, immediate feedback and a sense of control. Too little challenge produces
disengagement; too much produces anxiety. Different players need different levels
of support, so one static difficulty curve will not suit everyone.

**Practical implication:** teach one rule at a time, let players practise it
safely, then combine familiar rules in more demanding situations. Increase the
complexity of decisions rather than simply increasing damage or health.

**CompSciQuest application:**

- Sequence teaching, retrieval and application so prerequisites arrive before
  they are needed (P2, `PCK-LOAD`). Give the player a low-stakes opportunity to
  learn a rule before a gated or hazardous use.
- Increase demand through clearer application questions, more consequential
  choices and combinations of already-taught mechanics. Do not substitute larger
  life penalties, denser prose or more arbitrary punishment for intellectual
  demand.
- Use explanations and the existing graduated hint ladders to support different
  learners.

### 2.2 Make puzzles logically fair before making them hard

A fair puzzle is built on the game world's internal rules, not on guessing the
author's private logic. The player must always be able to answer three questions:

- What is my goal?
- What is stopping me?
- What do I have to work with?

Everything needed for a required solution should exist somewhere in the game. If
players cannot answer one of these questions, the answer is usually clearer
feedback, better clue placement or a redesigned puzzle, not merely a harder
puzzle.

**CompSciQuest application:**

- Give every locked exit or puzzle an in-fiction justification and at least two
  discoverable clues (N6), with the goal, obstacle and available resources
  visible through room, item and NPC text.
- Work within registered nouns and the fixed verb list; never require a
  guess-the-verb or guess-the-noun step (N6).
- Keep the Puzzle Dependency Graph acyclic and reachable, and reference only
  ancestor plot points in puzzle prose (N7,
  [puzzles.md §4](../developer/puzzles.md#4-puzzle-dependency-graph)).
- When a player cannot answer one of the three questions, revise the clue,
  feedback or puzzle structure. Do not make the solution more obscure.

### 2.3 Remove accidental interface difficulty

A "guess the verb" problem is a false puzzle: the player has the right idea but
the interface rejects a reasonable alternative. A good implementation accepts
variations such as "open box with key", "use key on box" and "unlock box", and
for newer players offers either a small, clearly advertised verb set or a more
fully supported interface. Useful techniques include:

- keeping available commands visible;
- highlighting important nouns;
- accepting common alternative phrasings;
- responding meaningfully to every supported command;
- providing tutorials and dynamic hints where appropriate.

A player should never lose progress because they did not know the exact wording
the author expected.

**CompSciQuest application:**

- Work within the canonical command union and the aliases in the brief and
  approved cards; the examples above do not permit new verbs or aliases.
- Make important nouns physically present in room prose, item descriptions and
  NPC prompts.
- Give every submitted command meaningful in-voice feedback; unknown verbs and
  nouns degrade to a friendly response (N5, A5).
- An essential puzzle action must not depend on one exact phrase.
- Formatting must not cue an answer or promise an action the game will not
  honour. Emphasis, ID markers and exit state follow the N10 affordance rule in
  [application-and-ui.md §6.2](../developer/application-and-ui.md#62-authored-markdown-affordances-n10).

### 2.4 Treat hints as part of the game's design

A graduated hint ladder keeps players moving without giving answers away: it
responds to the current situation rather than dumping a walkthrough.

**CompSciQuest application:**

- Keep ladders at 2–4 levels that escalate from nudge to structure to procedure,
  with the final level still leaving the answer or solution to the player (H2).
- Link each ladder through `targets` to its puzzle, quiz or spec topic and let
  the existing context resolution choose it
  ([hints.md §3](../developer/hints.md#3-commands-and-delivery)).
- Unlock levels only on genuine stuck evidence: a wrong quiz answer or the
  configured number of active-puzzle turns (H3).
- Keep hints state-aware and incremental, so they help form the next hypothesis
  rather than reproduce the walkthrough.

### 2.5 Pace information and reward partial progress

- Give every puzzle some reward.
- Reward intermediate steps in long puzzles.
- Teach a consistent world model so later puzzles apply familiar rules.
- Avoid demanding excessive memorisation or note-taking.
- Avoid opening too much geography at once: a workable rule of thumb is roughly
  six or seven new rooms, fewer when they contain dense interactions.
- Make timed challenges replayable rather than allowing one mistake to ruin the
  game.

**CompSciQuest application:**

- Use the key-node spine and reconverging clusters to control geography (N2),
  with six or seven new rooms as a planning heuristic rather than a hard limit.
- Reward intermediate steps through clear activation feedback, useful state
  changes, access, items or authored messages. Any score follows the
  content-declared scoring contract (P6).
- Pair a world term with its formal Computer Science term on first use, then
  reuse both consistently.
- Recap goals and essential clues through existing room descriptions, item text,
  NPC topics, quiz explanations and hints. No clue journal, objectives panel,
  conversation recap or map command exists; any such interface needs approval.
- Keep essential clues and resources obtainable after ordinary failure, with
  short recovery loops and no one-use geography.
- Do not add a quiz timer. Time pressure comes only from an approved, telegraphed
  scheduled hazard, which follows the hazard contract.

### 2.6 Make combat readable, not trivial

Combat readability means players receive advance warning of danger and consistent
expectations about what follows. Difficulty should never be increased by
obscuring this information. In a text adventure, this translates into:

- describing enemy intent before an attack;
- using consistent phrases for consistent threats;
- displaying both sides' health, armour, status effects and remaining resources;
- explaining why an attack failed or succeeded;
- ensuring dangerous-looking attacks have appropriately serious consequences;
- providing several viable responses: evade, defend, exploit a weakness, use an
  item or retreat.

A concise example of readable threat framing:

> The compiler locks onto your position. It will unleash a corrupting burst next
> turn unless its connection is interrupted. Your severing tool is ready.

This is more interesting than "The enemy attacks; you lose 12 integrity", because
the player can make an informed decision.

Turn-based systems should favour clarity, determinism and tactical tools that let
good planning overcome bad luck. Randomness can add tension, but a critical
encounter should not be decided by one arbitrary roll.

**CompSciQuest application:**

Quiz combat is the combat system; do not introduce real-time enemy attacks,
health, armour, status-effect or weakness mechanics. Readability means:

- establish who is challenging the player, the topic under assessment and the
  consequences before the quiz begins;
- frame each question unambiguously and show its numbered options clearly;
- use plausible distractors drawn from genuine misconceptions, never nonsense
  options (P4);
- explain every answer, right or wrong, so the player understands why it worked
  or failed (P4);
- where a quiz has an assigned hint ladder, use its relevant authored hints and
  unlock them through genuine wrong-answer evidence; do not imply that every quiz
  needs a new hint sequence;
- keep failure proportionate to the authored quiz contract, with unlimited
  retries unless an attempt limit is explicitly assigned;
- use existing lives, quiz progress and message output for readability rather
  than adding combat statistics.

A project-shaped version of the example above is:

> The compiler's audit begins. Its next question asks you to choose the operation
> that interrupts the corrupting burst. The numbered options follow; your hint
> ladder is available, and every answer will be explained.

Question order may be shuffled by the seeded random system, but it stays fixed
within an attempt. The pass mark is a count, not a percentage, and no quiz timer
exists. Planning, explanations and retries should overcome initial mistakes; do
not add dice, critical hits or another arbitrary roll to a required encounter
([combat.md §§2–4](../developer/combat.md#2-model)).

### 2.7 Make failure informative and inexpensive

Failure should help the player form a better hypothesis. They should understand
what changed, what caused it and what they can try next.

Keep retry costs proportionate to the challenge:

- checkpoint immediately before important encounters;
- provide quick retry or undo;
- avoid forcing players to repeat lengthy exploration;
- do not permanently remove essential resources after a routine defeat;
- preserve progress and learning between attempts.

A hard encounter plus a slow, expensive retry loop is much more frustrating than a
hard encounter with a rapid recovery loop. Where these general recommendations
conflict with the fixed contracts below, the contracts are the CompSciQuest rule.

**CompSciQuest application:**

- Use the existing manual-save, three-life and level-start contracts. The live
  save autosaves after each turn, so do not treat it as a snapshot or make
  success depend on saving at one exact moment. Five manual slots offer stable
  snapshots and the auto bank keeps the last five area arrivals. Do not promise
  undo or new checkpoints.
- Before a consequential quiz or hazard, provide the necessary teaching, question
  framing or telegraph and a reachable response. The level-start return is the
  existing recovery point, not a proposed checkpoint system.
- Follow the authored failure effects. The standard quiz or hazard shape loses a
  life and returns to the declared level start; approved exceptions stay as
  authored.
- Preserve learning between attempts. Quiz failure does not reset topic or puzzle
  progress; solved puzzles stay solved. A hazard may reset level-local flags but
  never puzzle phase.
- Keep quiz retries unlimited unless the editor explicitly assigns
  `attemptsAllowed`. Do not add a timer or a separate retry cost.
- Make failure text identify the cause, the consequence and a useful next
  hypothesis. Quiz explanations and hazard messages should tell the player what
  to reconsider, not merely announce punishment (N5, P4).
- Tell the player in voice and in world whether every task and meaningful
  attempt succeeded or failed, so they know whether to retry or move on. After
  a completed task, the confirmation mechanism in
  [npcs.md §4](../developer/npcs.md#4-conversation-flow) delivers the
  confirming beat.
- Reduce repeated progress through compact loops, reconverging gates, clues
  placed before danger and essential resources that remain obtainable. Never
  permanently remove an essential resource after a routine defeat.
- When lives reach zero, the existing `game-over` and title-screen restart path
  applies. Do not add a new recovery system around it.

## 3. Practical difficulty model for CompSciQuest

Separate fairness guarantees from optional challenge. The overall model applies
general game-difficulty guidance without creating a second set of runtime rules.

### Always provide on the baseline path

- Clearly stated goals and visible obstacles.
- Clear outcome feedback for every task and meaningful attempt, so the player
  knows whether to retry or move on
  ([§2.7](#27-make-failure-informative-and-inexpensive); the confirmation
  mechanism in [npcs.md §4](../developer/npcs.md#4-conversation-flow)).
- All essential clues obtainable through ordinary exploration, with at least two
  discoverable clues for every gate or puzzle (N6).
- A clue and objective recap through existing content surfaces, without assuming
  a new panel or command.
- Contextual, graduated hints that never reveal the answer.
- Readable quiz combat: clear framing, plausible distractors, explanations after
  every answer, relevant hints and proportionate failure consequences.
- Telegraphed hazards with a reachable response and the existing life-loss and
  level-start consequences (H1).
- Recovery that uses manual saves, three starting lives, level-start returns and
  unlimited quiz retries unless explicitly limited otherwise; no new save or
  retry feature.
- No essential solution dependent on one exact verb phrase or obscure prior
  knowledge.

### Increase difficulty through

- Combining already-taught mechanics.
- Requiring scarcer use of existing lives or items without making essential
  resources unrecoverable.
- More consequential reasoning and tactical choices within puzzles and quizzes.
- Multiple simultaneous objectives, only when the PDG and V4 trace prove there
  is no soft-lock.
- Deeper AO2 and AO3 application rather than denser wording or hidden clues.
- Optional time pressure only through separately approved content such as a
  telegraphed scheduled hazard; quizzes remain untimed.
- Fewer hints or an explicit challenge mode only as future, separately approved
  content. The current baseline keeps contextual hints available.

Because CompSciQuest is educational, keep the subject challenge but remove
accidental language and interface challenge. A pupil should not lose a life
because they missed a clue in dense prose or did not know a parser convention.

## 4. Validation guidance

No completion percentage is universally correct. Use playtesting to find where
the intended audience actually stalls. Test with both beginners and experienced
players, record solving time, stuck points and hint use, supply the in-game hint
system during full-game tests, and use transcripts from a mixture of players who
play naturally and testers who deliberately probe the system.

For each puzzle or quiz encounter, record:

- time to first meaningful insight;
- commands or actions repeated without new information;
- hint level required;
- failed attempts and whether the next attempt changed;
- abandonment or quit points;
- whether players could explain why they succeeded or failed.

For CompSciQuest, also record:

- which clue, question wording or explanation the player used;
- whether the player found both N6 clues through ordinary exploration;
- life losses, level-start returns and repeated traversal after failure;
- whether a wrong answer or failed attempt produced a changed hypothesis;
- whether every essential action remained available through the fixed command
  set and registered aliases;
- whether the accepted V4 path and its reachability claims matched the observed
  play;
- whether, after the start room or first cluster and any key NPC met there,
  the player could state the area's problem and why it matters (the N11 hook
  test, [world-design.md](world-design.md#area-narrative-arcs-n11)), and whether
  that problem sparked curiosity rather than only a gate.

Structural validation does not measure balance. `content:validate` must pass
before independent review, but a clean validator result cannot prove that a
puzzle is understandable or that difficulty is proportionate. Use the W4 content
and PCK reviews for authored fairness and cognitive load, the V4 walkthrough for
reachability, and a W7 content playability and effectiveness review for runtime
behaviour, difficulty and fairness against this document
([content-toolchain.md §4](../developer/content-toolchain.md#4-validation), `content-editor.md` Gates 2–3 and `play-tester.md`).

A brief beginning `Purpose: content playability and effectiveness review`
assesses runtime behaviour, difficulty and fairness using this document. The
tester uses ordinary commands and treats the accepted trace as the expected
outcome, not as a command script. Record transcripts, stuck points, hint use and
failure explanations so findings can return to the owning writer, the owning
record (the card's `authoring:` block or `world-design.md`) or the code owner.
Every such report ends with the three-question verdict defined in
`play-tester.md`: whether the game works as the player sees it, whether the
content played is fair for a 12-year-old with only basic inference skills
against this document and the prime directive in
[narrative-principles.md](narrative-principles.md), and whether the player
would want to play on, judged for arc clarity and puzzle satisfaction against
[world-design.md](world-design.md). A focused run answers the third question
for the traversed segment only; the whole-game verdict comes from a
full-playthrough brief with no `Focus:` line.

A brief marked `Purpose: functional verification only` verifies only the named
functionality. It must not assess enjoyment, fairness, clue sufficiency or
challenge.

A useful acceptance test is: **after failure or a hint, can the player explain
what to try next and then do it?** If not, improve the feedback, clue placement,
question framing or recovery loop before increasing difficulty.
