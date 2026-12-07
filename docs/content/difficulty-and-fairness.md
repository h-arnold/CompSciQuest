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
- **Hint levels, unlocks and score penalty** are owned by
  [hints.md](../developer/hints.md).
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
- Use the existing hint system and in-world teaching beats; do not assume a new
  tutorial system.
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

- Use the key-node spine and reconverging clusters to control geography (N2).
  Treat the room count as a planning heuristic, not a hard limit.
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

Combat readability means the player sees danger coming and knows what a
setback means. Advance warning, consistent signals for consistent threats, a
clear explanation of every outcome and more than one viable response belong to
that standard. Difficulty should never come from withholding them.

A concise example of readable threat framing:

> The compiler locks onto your position. It will unleash a corrupting burst next
> turn unless its connection is interrupted. Your severing tool is ready.

This supports an informed decision in a way that "The enemy attacks; you lose 12
integrity" does not. Turn-based encounters should favour clarity, determinism
and planning over one arbitrary roll.

**CompSciQuest application:**

Quiz combat is the combat system; do not add real-time attacks, health, armour,
status effects or weakness mechanics. Readability means:

- establish who is challenging the player, the topic under assessment and the
  consequences before the quiz begins;
- frame each question unambiguously with numbered options, plausible distractors
  from genuine misconceptions and an explanation after every answer (P4);
- where a quiz has an authored hint ladder, unlock its hints on genuine
  wrong-answer evidence without implying that every quiz needs a new sequence;
- keep failure proportionate to the authored quiz contract and use the existing
  lives, quiz progress and messages rather than adding combat statistics.

### 2.7 Make failure informative and inexpensive

Failure should help the player form a better hypothesis: what changed, what
caused it and what to try next. Keep retry costs proportionate, avoid repeating
lengthy exploration, never remove essential resources after a routine defeat,
and preserve progress and learning between attempts. Where these recommendations
conflict with a fixed contract, the contract wins.

**CompSciQuest application:**

- Use the existing manual-save, life and level-start contracts
  ([application-and-ui.md §4](../developer/application-and-ui.md#4-game-façade-and-meta-actions),
  [storage-schema.md §§10–11](../developer/storage-schema.md#10-api-contracts)).
  The live save is not a snapshot, and there is no undo or checkpoint to promise.
- Before a consequential quiz or hazard, provide the teaching, framing or
  telegraph and a reachable response; the level-start return is the recovery
  point.
- Follow the authored failure effects; [hazards.md §4](../developer/hazards.md#4-failure-consequences)
  and [combat.md §3](../developer/combat.md#3-flow) own what each may change,
  and learning survives every attempt.
- Make failure text identify the cause, the consequence and a useful next
  hypothesis (N5, P4), and tell the player in voice whether the attempt succeeded
  or failed. After a completed task, the confirmation mechanism in
  [npcs.md §4](../developer/npcs.md#4-conversation-flow) delivers the beat.
- Keep recovery short: compact loops, reconverging gates, clues before danger
  and essential resources that remain obtainable.
- When lives reach zero, the existing `game-over` and title-screen restart path
  applies.

## 3. Practical difficulty model for CompSciQuest

Separate fairness guarantees from optional challenge.

**Always provide on the baseline path:** the rules in §1–§2 — stated goals,
visible obstacles, clear outcome feedback, two discoverable clues per gate (N6),
recap through existing surfaces, graduated hints, readable quiz framing and
explanations, telegraphed hazards, and recovery through the contracted saves,
lives, level-start returns and retries. No essential solution may depend on one
exact verb phrase or obscure prior knowledge.

**Increase difficulty through:** combinations of already-taught mechanics,
scarcer but recoverable use of lives and items, more consequential reasoning and
tactical choices, multiple simultaneous objectives only where the PDG and V4
trace prove no soft-lock, and deeper AO2 and AO3 application rather than denser
wording or hidden clues. Optional time pressure comes only from separately
approved content such as a telegraphed scheduled hazard; quizzes remain untimed.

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
([content-toolchain.md §4](../developer/content-toolchain.md#4-validation), `content-editor.md` Gates 2–3).

A W7 brief beginning `Purpose: content playability and effectiveness review`
assesses runtime behaviour, difficulty and fairness using this document. The
tester uses ordinary commands and treats the accepted trace as the expected
outcome, not as a command script. The report format, severity and evidence rules
are in `play-tester.md`; its three-question verdict asks whether the game works
as the player sees it, whether the content played is fair for a 12-year-old with
basic inference skills against this document and the
[narrative-principles](narrative-principles.md) prime directive, and whether the
player would want to play on, judged for arc clarity and puzzle satisfaction
against [world-design.md](world-design.md). A focused run answers the third
question for the traversed segment only; the whole-game verdict needs a
full-playthrough brief with no `Focus:` line.

A brief marked `Purpose: functional verification only` verifies only the named
functionality. It must not assess enjoyment, fairness, clue sufficiency or
challenge.

A useful acceptance test is: **after failure or a hint, can the player explain
what to try next and then do it?** If not, improve the feedback, clue placement,
question framing or recovery loop before increasing difficulty.
