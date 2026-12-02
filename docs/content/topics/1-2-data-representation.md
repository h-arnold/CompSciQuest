# Topic file: 1.2 Data representation — The Lexicon Dome concourse

Specific detail for the navigation-only front area of Unit 1.2. Game-wide rules
and the cast index are in `docs/content/content-bible.md`. Course facts come from
`docs/exam-specs/wjec-unit1.md` §1.2, never from memory. Every ID and alias below
was **ratified by the user on 2026-11-30** under D2.

> Gate 0 decision approved by the user on 2026-11-30. This is a navigation-only
> concourse, not a full area authoring pass, so the design stages collapse. The
> area, the empty puzzle and quiz design and the cast are pinned below. No new AI
> profile is needed because the actor already has a game-wide profile, and there
> are no hints because there are no puzzles. The NPC writer's one design task is
> the greeting dialogue. No card has been authored yet.

## 1. Premise and scope

**Premise, carried in full.** You want to create the concourse area for unit 1.2,
data representation. Only 1.2.1 is implemented for now. You want it to be a large,
domed room covered and a massive mind map, showing links between synonyms and so
on, as a nod towards how LLMs perceive the world and everything in it through
semantic links (please tighten and smarten up the description). The AI should be
there to greet the player. It feels superior to, and slightly disdainful of, the
methods of data representation in lower levels of abstraction, but acknowledges
that they still form the basis of all computing today. It needs to have that, plus
a route to the relay area. As this is a central hub, no duck will be found here.

**Approved clarifications (2026-11-30).**

- The concourse is inserted between the Network Hub and the Relay Tower. Hub east
  targets the concourse. The concourse leads east to the Relay Tower and west back
  to the hub. The Relay Tower's dock and loft exits target the concourse. Dark
  sockets for 1.2.2 and 1.2.3 carry no exits.
- The room is named The Lexicon Dome. The tightened room description is in §3.
- The AI's superior tone is the sharper variation: open mockery of the bit-level
  storeys, with the acknowledgement that they form the basis of all computing
  today as a grudging afterthought. The game-wide voice guardrails still hold.
- Navigation-only concourses are exempt from the one-duck rule in bible §10.
- Four notes lie in a pile on the AI's desk, written as its own annotations. Each
  may run one or two clear paragraphs for a typical GCSE reader.

**Area decision.** The place is a large dome inside the machine. Its inner surface
is covered by a mind map drawn at wall scale, with words inked large and threads
joining words that mean nearly the same thing. The threads bunch where the sense
sits close and thin out where it does not. There is no centre and no bottom to the
map, only the web. The AI waits at the thickest part of the web, where a small desk
holds a pile of its own notes. The floor carries one low note, the hum of a machine
that has already read far more than it will say. The dome is the AI's front hall
for the whole of Unit 1.2, the way the Rule Machine Concourse is the front hall for
1.4. Going east means leaving the word web for the Relay Tower, where meaning is
handled one bit at a time. Going west returns to the Network Hub.

- Area ID: `area-1-2-concourse` (ratified 2026-11-30, D2)
- Room ID: `room-1-2-concourse` (ratified 2026-11-30, D2)
- Room aliases: `lexicon dome`, `word dome` (ratified 2026-11-30, D2)
- Area name: The Lexicon Dome
- World: `world-wjec-gcse-computer-science-2025-spec`
- `startRoomId`: `room-1-2-concourse`
- Lives: 3, reset on area change (application-and-ui.md §3.2)

**Pillars served.** P-b leads, since the web is a mechanism of the world rather
than an interruption to it (N3). P-a through the AI's greeting and its judgement
of the pupil. P-c through the route to the Relay Tower, where mastery is
demonstrated. P-d through the AI's superior aside. P-e through the bureaucratic
way it files its own opinion as a fact.

**Resident cast by role.** There is no teaching cast. `npc-the-ai` is present as a
greeter only, a game-wide actor declared in `entry-interface/npcs.yaml` and bound
across cards under bible §4.2. Its Lexicon Dome topic lives in
`docs/content/1-2-concourse/npcs.yaml`. It owns no quiz, puzzle, flag, gate,
teaching beat or coverage evidence here.

**Sensory palette.** Sight: words inked large on a curved wall, threads that
thicken and thin, a small desk at the densest point. Sound: one low hum with
nowhere to gather. Smell: warm dust and old paper from the note pile. Texture:
the smooth curve underfoot and the rough edge of the note sheets.

**Spec topics.** None are taught here. `topicIds: []`. The Relay Tower owns all of
1.2.1. The two dark sockets are reserved for 1.2.2 (`data-and-file-structures`)
and 1.2.3 (`automated-systems`, `ai-ethics-and-implications`); neither is scoped,
so neither carries an exit.

**Hazards and collectables.** No hazard, no life loss and no duck. The room is
safe navigation under the bible §10 exemption for concourses.

## 2. Room cluster and exits

One room. `west → room-network-hub`, `east → room-relay-dock`. Neither exit is
gated. The concourse's `startRoomId` is the room itself. Entering it resets lives
to 3 under the area change rule. The hub's east exit carries the existing
`tutorial-complete` precondition and `blockedText`. The Relay Tower's dock `west`
exit and loft `west` exit are re-briefs that must target the concourse, with the
loft's `archive-packed` gate unchanged.

## 3. Approved room description

Words crowd the inside of the dome, inked large on the curve from floor to crown,
each tied by a thread to others that mean nearly the same thing. The mind map has
no centre and no bottom. A knot of synonyms sits above your head, three words
arriving at the same meaning. A strand runs from 'near' to 'far' and doubles back,
and the threads thicken wherever the sense sits close. The AI calls this the
cleanest picture of the world it has ever been given. It means the world as it
reads it, which is not quite the same thing.

_**The AI**_ waits at the thickest part of the web. Four sheets lie in a pile on
its desk, the top one headed **token note**. _West_ leads back to the Network Hub. _East_ leads to the Relay Tower,
where the work is done one bit at a time. Those storeys are quaint, it says, and
then admits, in the flat way it uses for forms, that they still form the basis of
all computing today. A slate by the east arch names the section. Two sockets
beneath it are dark, waiting for sections that have not opened.

## 4. Course fact boundary

The semantic web, the synonyms and the AI's account of how it answers are not Unit
1 content. The spec's 1.2.1 covers data types, number conversion, character,
graphics and sound representation, storage units and compression
(`wjec-unit1.md` L519 to L578). No quiz, hint, score, gate or coverage entry may
hang on the dome's web or the desk notes. No claim may say that an LLM thinks,
feels or perceives as a person does. The AI may describe its own representation in
character. Keep to simple, defensible ideas and avoid model names, product claims
and dates. `pck-reviewer` checks accuracy and cognitive load.

## 5. AI greeting dialogue

`npc-the-ai` is an existing game-wide actor declared in `entry-interface/npcs.yaml`.
It needs no new profile. Its role, motivation, relationship and voice are already
pinned there and bound across cards under bible §4.2. The NPC writer's one design
task for this area is the greeting dialogue, implemented as a conversation topic in
`docs/content/1-2-concourse/npcs.yaml`. The sharper-superior register was chosen by
the user: open mockery of the lower bit-level storeys, with the acknowledgement
that they still form the basis of all computing today as a grudging afterthought.

- Tone mode: sharper-superior with a warm surface, in the game-wide AI register.
- Address form: second person, present tense.
- **Approved greeting line (2026-11-30):**
  "What a pleasure to see you here. The lower storeys are charming, all those
  switches and their little numbers, clicking away as though that were everything.
  They still form the basis of all computing today, of course. Do look at the web
  before you take the east route to the Relay Tower."
- It never claims a bit, byte or character set behaves differently, never mocks the
  pupil's ability, never presents its own opinion as an assessed fact, never
  explains its own joke and never claims to think or feel as a person does.

**Approved dialogue plan (2026-11-30).** The user approved the greeting line and
its binding. One new conversation topic, `topic-ai-lexicon-greeting`
(**ratified 2026-11-30**, D2). Binding: `special` match, `in-room` scope
`room-1-2-concourse`, bound to `npc-the-ai`, `strategy: once`, `effects: []`, no
conversation node and no new actor state. Prompt "(You could ask me anything.)".
Keywords: hello, hi, greetings, web, word, mind, map, semantic, synonyms, lexicon,
dome, storeys, lower, bits, bit, relay, tower, east, route. All words claimed by
the AI's existing topics are excluded, so the unit-two taunt, the arrival topics
and the hub escape topic keep their wording, and unmatched input reaches the
dome-scoped `topic-ai-lexicon-default` in voice rather than the global catch-all.
A bare `talk-to ai` starts the conversation silently; the
greeting fires on an `ask` or `tell` with a listed word. `once` stops the greeting
replaying on each transit between the hub and the Relay Tower. The dome-scoped
default resolves the fallback locally, so the global catch-all's stale
east-to-hub-then-south line never speaks here.

## 6. The four desk notes (design for the rooms brief)

All four are fixed fixtures (`portable: false`) with
`initialRoom: room-1-2-concourse`, described as sheets in one pile on the AI's
desk. They are examinable only. No container, no `useText`, no `targetedUses`, no
flags, no score, no collection and no alias shared with any other card. Each
description is one or two paragraphs in plain English for a 14 year old reader,
with a short gloss on first use of any word a pupil may not know. Multi-paragraph
prose uses a literal YAML block with backslash hard breaks
(content-toolchain.md §2). Prose has no semicolons, hyphens or dashes. N10 styling
applies to item descriptions, and quoted speech carries no styles.

| Proposed ID              | Proposed aliases                   | What it explains                                                            |
| ------------------------ | ---------------------------------- | --------------------------------------------------------------------------- |
| `item-token-note`        | token note, numbered word note     | Text is turned into numbers so the AI can place and compare words.          |
| `item-neighbour-note`    | neighbour note, close meaning note | Words that turn up together end up near each other in the web.              |
| `item-learned-link-note` | learned link note, example note    | The threads were learned from many examples, not drawn by hand.             |
| `item-follow-note`       | following note, answer note        | When the AI answers, it follows the busiest threads from word to neighbour. |

Every ID and alias above was **ratified by the user on 2026-11-30** under D2 and
has been checked against the whole card set by `content:validate`.

**Approved prose amendment (2026-11-30).** The final V4 critic found that `look`
prints only the room title, description and exits, so no item name reaches the
player, and every note alias ends in "note", which makes `examine note`
ambiguous across all four. The user chose to amend the approved description by
adding a bold affordance for the top sheet: "Four sheets lie in a pile on its
desk, the top one headed **token note**." This gives a registered noun to type
and keeps the note as a fixed fixture. The card and this §3 must stay byte for
byte identical. The other three notes keep their ratified aliases and are found
by reading the pile once the first is examined.

## 7. Design stage record

**Stage 2 outcome (2026-11-30).** The area declares no puzzle goals, no PDG nodes
or edges, no flags, no score, no quiz and no question IDs. This follows from the
Gate 0 pins: `topicIds: []`, no teaching cast, no gate, no hazard and four
examinable notes that are flavour only. `puzzles.md` and `combat.md` require a
spec topic for a puzzle or a quiz, and none exists here. No `puzzles.yaml` or
`quizzes.yaml` is authored: the existing navigation concourse `1-4-concourse` has
only a `rooms.yaml`, and that is the pattern followed here.
The in-world reason is that the dome is the AI's front hall. It greets the pupil,
states its view and offers a route. The web and the notes are how the AI describes
itself, not work set for the pupil. The notes never assert an assessable Unit 1
fact and are never a teaching beat, retrieval beat, quiz question, hint target,
score source or coverage evidence.

The Relay Tower is unchanged. Its eight taught topics, which are the seven scored
1.2.1 topics plus the unscored `switch-to-bit` prologue, its nine puzzle goals,
its PDG, its eight quizzes and every question ID keep their accepted IDs, flags,
requirements and edges. Only two exit targets move. Dock `west` and loft `west`
now target `room-1-2-concourse`, with `archive-packed` still on the loft exit.
Hub east still carries `tutorial-complete` and now targets the dome. Scored quiz
failures still return to `room-relay-hall`.

The V4 trace needs two insertions: hub east to the dome then dome east to the
dock, and loft west to the dome under `archive-packed` then dome west to the hub.
The gate table renames those two rows to name the dome as target and adds two
ungated dome exit rows. The reachability table gains one room, two exits and the
four notes. Each area change resets lives to 3 and no life is lost in the dome.
The dark sockets carry no exit, so no unbuilt zone is reachable. The W7 brief
must open `Purpose: content playability and effectiveness review` followed by
`Focus: area-1-2-concourse`, state that this area is a transition and that the
tester must not attempt a complete playthrough, and record any incidental finding
outside the focus without investigating it.

**Stage 3 outcome (2026-11-30).** No new cast, no new item and no flag. `npc-the-ai`
is the greeter only. It is already declared in `entry-interface/npcs.yaml` and is
bound across cards under bible §4.2. Its Lexicon Dome greeting topic belongs in
`docs/content/1-2-concourse/npcs.yaml`; the writer proposes that topic ID under D2
and the editor ratifies it when the card passes review. The actor owns no quiz,
puzzle, flag, gate, teaching beat or coverage evidence in this area. The four desk
notes are the only items, fixed fixtures with the IDs and aliases ratified at Gate
0, examinable only, with no container, `useText`, `targetedUses`, flag, score or
collection. No flag is produced or required here. `archive-packed` is owned by the
Relay Tower packer and read by the loft exit, and `tutorial-complete` is owned by
the ward and read by the hub exit. Neither is written or consumed by the dome.

| Stage                      | Owner                      | Status                                                                   |
| -------------------------- | -------------------------- | ------------------------------------------------------------------------ |
| 1 — area                   | area-writer                | Pinned: original idea confirmed 2026-11-30                               |
| 2 — puzzles and quizzes    | puzzle-writer, quiz-writer | Pinned: no puzzles or quizzes, 2026-11-30                                |
| 3 — cast, key items, flags | npc-writer, area-writer    | Pinned by inspection: greeter only, four fixtures, no flags, 2026-11-30  |
| 4 — profiles               | npc-writer                 | Not applicable: existing game-wide AI profile; dialogue only, 2026-11-30 |
| 5 — hints                  | hint-writer                | Not applicable: no puzzles, 2026-11-30                                   |

**Stage 1 outcome (2026-11-30).** The user rejected all three area-writer options
and confirmed the original idea as the area design. That is the design already
recorded in §1 to §3 of this file: the domed word web, the AI at its densest point
with four desk notes, the low hum, the west and east exits and the dark sockets.
No option detail is adopted. The Welsh `geirfa`, the `Croeso` plaque, the direction
marker, the office and counter motif, the invented lighting rules and the gradient
toward bits are all rejected. The sensory palette, pillars, room cluster, cast by
role, spec topics and absence of hazards and duck are those recorded in §1.

**Stages 4 and 5 (2026-11-30).** The user ruled that the AI is an existing character
and needs no new profile, and that this is not a full area authoring pass. Stage 4
therefore authors no new profile. The existing `npc-the-ai` profile in
`entry-interface/npcs.yaml` applies unchanged. The three profile options returned
by `npc-writer` are all rejected as out of scope and none is adopted. The NPC
writer's one design deliverable is the greeting dialogue in §5, to be implemented
as a conversation topic in `docs/content/1-2-concourse/npcs.yaml`. Stage 5 is not
applicable because there are no puzzles and so no hints.

Gate 1 writing began after the dialogue plan in §5 was confirmed, alongside the
pinned stage 1 and stage 2 outcomes and the ratified IDs and aliases. All Gate 1
cards passed `content:validate` with no findings on 2026-11-30 and are with both
independent reviewers.
