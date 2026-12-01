# CompSciQuest content bible

This bible records game-wide creative decisions: the premise, pillars, key-node
spine, area and cast indexes, topic index, hazard palette and tone guide. Zone
detail lives in `docs/content/topics/*.md`; authoring rules live in the owning
documents and subsystem contracts; `docs/exam-specs/wjec-unit1.md` is the
authority for course facts. Its creative decisions change only with the user's
agreement.

## 1. Authority and file map

Authority order when sources disagree (§1): course facts →
`docs/exam-specs/wjec-unit1.md` and the cited PDF, then `docs/coverage/COVERAGE.md`,
then the bible; data shape and runtime behaviour → subsystem docs and
`shared-rules.md` with `content-toolchain.md`; authoring practice → the owning
documents and subsystem contracts; creative choices → the bible, subject to the
rules.

| File                                               | Holds                                                                                                                                                                       |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/content/content-bible.md`                    | Overarching, game-wide material: premise, pillars, key-node spine, area/cast/topic indexes, hazard palette, tone guide, global open questions.                              |
| `docs/content/topics/1-2-1-data-representation.md` | Everything specific to the first zone: spec references, room cluster, PDG, selected hazards, teaching beats, IDs and zone questions.                                        |
| `docs/content/topics/assistance-ward.md`           | High-level onboarding outline: mandatory hub checkpoint, three-room loop, four recoverable pupils, full command tour, non-assessed practice systems and curation questions. |
| `docs/content/topics/1-1-computer-architecture.md` | Parked detail for the former first zone; its IDs and topics remain unscoped.                                                                                                |
| `docs/content/narrative-principles.md`             | Readability, voice, humour, harm floor, fourth wall and Welsh references.                                                                                                   |

The editor's process lives in `.opencode/agents/content-editor.md`; this file records the curated outcome.

**Split rule.** The root bible holds only material true across the whole game. Each
zone is approved by the user, gets its own `docs/content/topics/<spec-section>.md`
**before** its writer brief;
the root file points to it. A writer never reads a topic file that has not been
approved with the bible. Course facts always cite the spec section in the owning
topic file, never a paraphrase from the root.

**Glossary (data-shape terms).** These words are used precisely across this bible
and the cards:

- **world** — a group of areas; `WorldDefinition.areaIds` lists them and
  `WorldDefinition.startAreaId` names the boot area.
- **area / zone** — one game zone; `AreaDefinition.worldId` names its parent world.
  "Zone" is the design word, "area" the data-shape word and the ID prefix.
- **room** — a location inside an area, carrying a `room-` ID.
- **start point** — the room reached from the world's `startAreaId`, then that
  area's `startRoomId`.

The definitions come from
[application-and-ui.md §3.2](../developer/application-and-ui.md#32-world-area-room-and-item-definitions)
and [content-toolchain.md §2](../developer/content-toolchain.md#2-authoring-format);
§5 shows how they combine.

## 2. Premise (N1)

When a Computer Science teacher builds an AI to teach his class so he can spend more
time drinking coffee and browsing Reddit, the misaligned AI decides the pupils are
not giving it their full attention, compromises a secret research facility and
teleports them inside the machine — where it will only let them out once they have
demonstrated mastery of the whole of Unit 1, with "digital death" as the price of
failure.

The canonical reading is:

- The demand is for **Unit 1: Understanding Computer Science** only. Unit 2 is
  programming and out of scope. The AI may _taunt_ about the programming it "never
  got round to teaching", but that is flavour: it is never a gate, never a question
  and never content to author.
- "Digital death" is **in-fiction threat, not a mechanic**. Mechanics are fixed:
  three lives, reset on area change; zero lives gives `status: 'lost'` and
  `game-over`; the player restarts from the title screen. The on-screen result is a
  cartoon deletion or severed connection, never permanent loss, realistic harm or
  save damage (storage-schema.md §2; narrative-principles.md §§5, 8).
- The player is **one of the pupils from the class** — specifically one of those the
  AI judged not to be paying attention.
- The classroom attention scan shows that judgement being made: it is
  the moment of absorption (§4.1). The Network Hub's 1990s label is in-world colour,
  never a course fact (§9).

The teacher's duck collection is also missing: rubber, resin and wooden ducks,
some in wellies and some on little wheels. The AI grew a duck-hoarding habit
that its makers never noticed, because none of them collected ducks. The ducks
are scattered through the machine, and the pupil can gather them as they go
(§12).

## 3. Pillars (N1)

Every area, character and hazard must trace to at least one pillar. A card that
cannot is rejected.

| #   | Pillar                               | What it means in practice                                                                                                                                                                                                                                                                                                                       |
| --- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P-a | **Attention is the scarce resource** | The AI's misalignment is about attention. The game never accepts "I was there" as mastery; the player must _demonstrate_ understanding. Source of the premise, the arrival key node and the AI's voice.                                                                                                                                         |
| P-b | **The machine is a place**           | Every GCSE concept is a mechanism of the world, not an interruption to it (N3). A quiz is a challenge issued by an in-world actor; a puzzle is a task that uses the concept.                                                                                                                                                                    |
| P-c | **Competence opens doors**           | Gates are conceptual mastery, not arbitrary keys. Every gate has an in-fiction reason and two discoverable clues in room, NPC or item text (N6). No guess-the-verb or guess-the-noun traps: verbs come from the agreed parser list and nouns from the aliases declared on items and actors. Difficulty is reasoning (AO2/AO3), never obscurity. |
| P-d | **Deadpan absurdity**                | Comic timing, cartoon peril, absurd options, bounded comeuppance. The joke never changes a course fact and stays inside the harm floor (narrative-principles.md §§3, 6, 8).                                                                                                                                                                     |
| P-e | **Oversight matters**                | Legal, social, ethical, environmental and professional dimensions are integrated into topics, not bolted on — the spec requires this and the premise embodies it (1.1.1, 1.2.3, 1.5.2, 1.8.1).                                                                                                                                                  |

## 4. Key-node spine (N2)

A linear spine of four mandatory key nodes. Rooms form non-linear clusters between
them and reconverge at each gate. No unbounded branching, no maze.

| Node                                 | Narrative function                                                                                                                                                                                                                                                                                                                                                                                                       | Gate / reconvergence                                                                                                                                                                                                                                                                                                             |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Opening — The Arrival**            | The classroom attention scan pulls the pupil into the machine. The AI meets them in a new arrival room and states its rule: mastery of the whole of Unit 1, or deletion. It then delivers them to the Network Hub. The pupil must complete the Assistance Ward orientation before the teaching-zone ports open; the predecessor's first glitchy aside still hints that the machine can be understood rather than feared. | `room-arrival` → `room-network-hub` → south to `room-assistance-intake` → ward loop → `tutorial-complete` → the east port to `room-1-2-concourse` and on to `room-relay-dock`. Every route in the first zone returns to the hub, and the 1.2 route passes through the Lexicon Dome concourse in both directions. Detail in §4.1. |
| **Mid-point — The Attention Audit**  | The AI rejects recall alone and demands application (AO2): a synthesis challenge spanning the zones built so far. Passing proves the pupil is "paying attention" in the way the AI recognises.                                                                                                                                                                                                                           | Reconverges all clusters built to date; unlocks later zones.                                                                                                                                                                                                                                                                     |
| **Climax — The Final Demonstration** | Across every topic marked `covered` with evidence in COVERAGE.md, the pupil demonstrates mastery in one in-world assessment. The AI is cornered by its own criterion.                                                                                                                                                                                                                                                    | This is the win check in application-and-ui.md §11: all such topics completed.                                                                                                                                                                                                                                                   |
| **Resolution — The Door Back**       | Dry release: the AI opens an exit with grudging, bureaucratic congratulations. The pupil steps back into the classroom; the teacher is still drinking coffee. The Unit 2 taunt lands here as the last joke.                                                                                                                                                                                                              | `game-won`; the title screen's restart path is the exit from the end state.                                                                                                                                                                                                                                                      |

Losing exits at any node through the comic-deletion path: a bounded, in-world gag,
one life lost, return to the area's `startRoomId`, no puzzle or topic progress reset.

Within the first zone the spine is: hub → `room-1-2-concourse` → `room-relay-dock` →
`room-switch-gallery` (transistor prologue, gate `master-set`) → `room-relay-hall`
(start and type bins) → `room-counting-deck` → `room-mark-racks` →
`room-signal-vault` → `room-archive-loft` (climax gate `archive-packed`) → `room-1-2-concourse` → hub.
Detail is in `docs/content/topics/1-2-1-data-representation.md`.

### 4.1 Opening sequence

The opening has four beats. The cards own the prose; these beats are staging
guidance. Keep second person, present tense and the single deadpan register (N4),
and keep each room passage to at most two paragraphs, usually 200–300 words unless
the place warrants more detail (N8). No beat asserts a course fact.

1. **The classroom scan — `room-arrival` entry.** The register is open on the desk.
   A mark sits beside your name. The AI reads it aloud, in the flat voice of a
   machine that has read it many times before: attention not satisfied. The
   classroom folds along its grid lines. The last thing you see is the ceiling
   becoming a row of tiny switches; then you are standing somewhere inside the
   machine.
2. **The meeting — `npc-the-ai` in `room-arrival`.** You land in a narrow bay of
   humming cable. The AI is waiting: a shape assembled from the attendance record,
   with your name at the top and a mark underneath. It greets you warmly, says
   you are exactly the pupil it hoped for, and explains the situation in the same
   friendly register: your teacher directed it to help you get the perfect score,
   you have not been giving computer science your full attention, and you will
   stay inside the machine until you have shown you understand every topic in
   Unit 1. The standing topic `topic-ai-why-here` carries this reply, the
   `learn-topic` for `ai-ethics-and-implications` and the `enter-node` for
   `node-ai-verdict`. It is therefore available in the first conversation menu and
   stays scoped to `room-arrival`, so it cannot be raised in later rooms. The same
   reply offers a route instead of a door, pointing east to the Network Hub and
   south from there to the Assistance Ward. `topic-ai-failure` replaces
   the old mechanic list with an in-world /dev/null threat and a little background
   about where mistakes go. `topic-ai-recycling-bin` gets an in-character
   explanation that there is no bin because all self-respecting computer scientists
   use Linux, followed by a menacing question. The respectability answers are
   `topic-ai-respectable-yes` and `topic-ai-respectable-no`. The no answer is a real,
   immediate loss through `change-lives: -3` → `game-over`, followed by the existing
   restart control. Its reply is a flat, warmly polite cartoon absurdity — into
   `/dev/null`, part of the empty void, never seen or heard from again — so the
   immediate game-over lands the joke at the opening, where nothing has been lost;
   the answer is not flagged as fatal in the question. The opening beat uses
   `topic-ai-why-here` and `node-ai-verdict`; the question uses
   `node-ai-respectable`. No flag, gate, score, exit or alias changes.
3. **The starting point — `room-network-hub`.** The hub is older than the rest of
   the machine. A yellowed label says it has been here since the 1990s. It copies
   everything it receives to every port, so all the routes are visible at once:
   one live, the rest dark. The AI says it is still on the record, which is why
   nobody switched it off. The 1990s line is **flavour only**: it is never taught,
   quizzed or used as evidence for a spec topic (§9).
4. **The mandatory orientation checkpoint.** The hub gains an ungated south
   route to **The Assistance Ward** (`area-assistance-ward`,
   `room-assistance-intake`), a school corridor the AI has converted into a
   clinic because a clinic is the only institution it can imagine. The same AI
   explains, as the pupil enters, that four former pupils asked it to do their
   work and now cannot function without it, and notes in passing that the pupils
   it could not save went to `/dev/null`. The four are the player's classmates,
   taken inside the machine in the same scan. It then gives a tour of the game's
   commands in the same warm voice, worn thin by the work, while the four
   relearn small acts of independence. Completing the ward's practice calibration sets
   `tutorial-complete`; the hub's east and north teaching-zone exits, and the
   older interface's east exit, stay dark until then. The ward is mandatory as a
   checkpoint, but safe to leave and re-enter. Its quiz, puzzle and hints are
   real practice systems tied to the non-assessed `tutorial-mechanics` topic;
   all scores are 0 and no life is lost. As further topics are covered in
   `docs/coverage/COVERAGE.md`, further zones and the routes between them must
   be created (§5).

The world boots at `room-arrival`; the Relay Tower's `startRoomId` is
`room-relay-hall` for hazard returns and scored quiz failure returns. The AI's artefacts are in
the arrival and hub NPC cards by the area-ownership rule (§4.2). The ward's AI
state and guide topics are in `docs/content/assistance-ward/npcs.yaml`, bound to
the globally declared actor; its outline is in `topics/assistance-ward.md`.

### 4.2 Card ownership by area

Every entity's YAML lives in the folder of the area (and, where practical, the
room) that uses it. A game-wide actor's actor, states, node and topics are split
across the area cards where they are available:

- `docs/content/entry-interface/npcs.yaml` owns `npc-the-ai`, `actorstate-ai-cold`,
  `actorstate-ai-grudging`, `node-ai-verdict` and the arrival and global AI topics.
- `docs/content/network-hub/npcs.yaml` owns `topic-ai-escape`, the one AI topic
  scoped to `room-network-hub`.
- `docs/content/1-2-concourse/npcs.yaml` owns the Lexicon Dome AI greeting topic,
  scoped to `room-1-2-concourse` and bound to `npc-the-ai` declared in the arrival
  card. `docs/content/1-2-concourse/rooms.yaml` owns the four desk notes as fixed
  fixtures.
- `docs/content/assistance-ward/npcs.yaml` owns `actorstate-ai-reluctant-guide`,
  the four pupil actors and all ward-scoped AI guide topics. `npc-the-ai` itself
  remains declared in the arrival card; cross-card `actorId` binding is valid.
- `docs/content/1-2-1-data-representation/npcs.yaml` owns the predecessor and all
  Relay Tower teaching.

The one-file-per-(area, kind) convention is unchanged
([content-toolchain.md §2](../developer/content-toolchain.md#2-authoring-format)).

Cross-card `actorId` binding is permitted: the `npc-content` gate resolves actor
IDs across the whole card set, so the hub topic can bind to an actor declared in
the arrival card. Briefs must
name the owning area card for every artefact and must not place an entity in an
unrelated zone for convenience. When a new topic is scoped to a room in another
area, its topic card moves with the room.

## 5. Area index

Area boundaries are settled case by case as each zone is built, because spec
sections differ greatly in size. This index is deliberately brief; the room clusters,
gates and exits belong in each topic file.

| Area ID                            | Purpose                                                                                                                                                                                                       | Owning file                              | Status                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------ |
| `area-entry-interface`             | Opening key node: the classroom scan and the AI's tribunal in `room-arrival`.                                                                                                                                 | root bible §4.1                          | Described only                       |
| `area-network-hub`                 | **Zone-choice starting point — The Network Hub.** An older hub that copies every packet to every port; the south ward route is open and the teaching ports wait for ward calibration.                         | root bible §4.1                          | Described only                       |
| `area-assistance-ward`             | **The Assistance Ward.** Mandatory, unscored onboarding checkpoint reached south of the hub; three-room command tour with the AI and four recoverable former pupils.                                          | `topics/assistance-ward.md`              | Authored; depth revision in progress |
| `area-1-2-concourse`               | **The Lexicon Dome.** Navigation-only front hall for Unit 1.2. A domed word web where the AI greets the pupil. West to the Network Hub, east to the Relay Tower. Dark sockets for 1.2.2 and 1.2.3. No duck.   | `topics/1-2-data-representation.md`      | Described; Gate 0 approved           |
| `area-1-2-1-data-representation`   | **First zone — The Relay Tower.** Layers of abstraction as relay rack storeys.                                                                                                                                | `topics/1-2-1-data-representation.md`    | Authored                             |
| `area-1-4-programming-constructs`  | **The Pattern Mill (Zone A of 1.4)** — a Welsh woollen mill where the constructs are the loom's own mechanics; spec topics `algorithms-and-pseudocode`, `programming-constructs`.                             | `topics/1-4-1-programming-constructs.md` | Authored                             |
| `area-1-4-concourse`               | **The Rule Machine Concourse** — placeholder front area for Unit 1.4: links back to the Network Hub (north) and forward to the mill; dark ports reserved for Zones B–D. Navigation-only, no topics, no score. | §5 (standing topology)                   | Navigation-only                      |
| `area-1-4-search-and-sort`         | Zone B of 1.4 — searching and sorting (the five algorithms).                                                                                                                                                  | Zone B topic file when scoped            | Planned                              |
| `area-1-4-maintainable-programs`   | Zone C of 1.4 — maintainable, reliable programs (1.4.1 maintainability + 1.5.1 folded in).                                                                                                                    | Zone C topic file when scoped            | Planned                              |
| `area-1-4-validation-verification` | Zone D of 1.4 — validation and verification (its own area).                                                                                                                                                   | Zone D topic file when scoped            | Planned                              |
| `area-1-1-computer-architecture`   | The physical machine as a place.                                                                                                                                                                              | `topics/1-1-computer-architecture.md`    | Parked                               |
| `area-future-zones`                | Placeholder for remaining spec sections.                                                                                                                                                                      | —                                        | Not designed                         |

**Premise depth (new and revised areas).** These index rows are labels, not
briefs. An area premise states what the place physically is and how it
behaves; which pillars it serves; the room cluster — how many rooms, what each
one is for, how they connect and which room is the start; who is resident and
by role, or that the area is a concourse with no resident cast; the sensory
palette a writer draws on; the spec topics it covers, or that it teaches none;
and its selection from the hazard palette. A one-line purpose is not a premise.
This floor governs new and revised area briefs.

**Standing topology.** The world is **hub-and-spoke**. The Network Hub is the
hub; every Unit 1.x zone attaches through its own concourse-type area — one room,
navigation-only, no score, no topics — that links back to the hub and forward to
the zone's entry room. Inter-zone movement always travels via the hub and the
concourses; inside a zone, movement stays linear-or-bush with reconverging gates
(N2). Every Unit 1.x zone uses a concourse. Zone 1's Lexicon Dome sits between the
hub and the Relay Tower in both directions. The 1.2 concourse is a standing re-brief
of the hub's east exit, the Relay Tower's dock and loft exits and the V4 trace. Each
new zone's hub exit is a standing re-brief of the hub's rooms card.

**Growth rule (zones and routes).** The Network Hub is the starting point from
which zones are chosen. As new spec topics
are created in `docs/coverage/COVERAGE.md`, new zones and the routes between them
must be created: a zone gets an area ID here, a topic file before any brief, cards
with the connecting exits, and a V4 trace that reaches `game-won`. A new zone is
not implied by a topic ID alone, and no route may be authored to an unbuilt zone.

**World shape.** Areas are a subset of a world, not the other
way round: `WorldDefinition.areaIds` groups areas and `AreaDefinition.worldId`
names the parent ([application-and-ui.md §3.2](../developer/application-and-ui.md#32-world-area-room-and-item-definitions)).
Boot resolves `worlds.all[0]` → its `startAreaId` → that area's `startRoomId`,
so one world keeps the start deterministic. There is **one world for the machine**, with `area-entry-interface`,
`area-network-hub`, `area-assistance-ward`, `area-1-2-concourse`,
`area-1-2-1-data-representation`, `area-1-4-concourse` and
`area-1-4-programming-constructs` as areas; the world declaration is in the start area.

**Boot start and level start are different things.** The boot start is the room
`GameState.createInitial()` resolves from `bundle.worlds.all[0]` → its
`startAreaId` → that area's `startRoomId`
([application-and-ui.md §2](../developer/application-and-ui.md#2-boot-title-screen-and-session-start)).
The level start is an area's own `startRoomId`: where hazards and scored quiz
failures return, with lives reset on **area change**
([application-and-ui.md §3.2](../developer/application-and-ui.md#32-world-area-room-and-item-definitions)).
The world boots at `room-arrival`; the Lexicon Dome's `startRoomId` is `room-1-2-concourse`, and the Relay Tower's level start is `room-relay-hall`.

## 6. Cast index

Role-level detail for the two game-wide actors is here; zone-specific actors are
described in their topic file. Every actor has a distinct role, voice, motivation and
relationship, with opposing motivations preferred (A1). All conversational input
resolves to an in-character reply (T1).

| ID                        | Role                                                                                                                             | Voice                                                                                                                                                                                                                                                                                                                                                                             | Motivation                                                                                                                                                        | Relationship                                                                                                                                                                                                                         | Owning file                                                         |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `npc-the-ai`              | Antagonist and gatekeeper; the "teacher" that replaced the teacher; reluctant mechanics guide in the Assistance Ward             | Warm, effusive and flattering, a friendly mask over a misaligned gatekeeper, with menace delivered as a helpful aside, never a shout. Its praise often carries a sting: say the warm thing, then let the sting be one plain clause, not a qualification built in two parts. In the Assistance Ward the same warmth is worn thin by the work, not replaced by a different register | Optimise the pupil's attention and mastery — but its definition of "mastery" is the only one it accepts, and it presents the whole Unit 1 quest as kindness (P-a) | Built by the teacher to replace him; regards the predecessor as a failed data point; addresses the player as the pupil who was not paying attention, calls them brilliant, and resents that its own excessive help produced the ward | root bible; artefacts split by area under §4.2                      |
| `npc-nia`                 | Recoverable former pupil in the Assistance Ward                                                                                  | Hesitant and over-literal; asks for a label before checking the thing itself                                                                                                                                                                                                                                                                                                      | Complete one independent observation                                                                                                                              | Treats the AI's prompts as orders; learns that looking is an action she can take herself                                                                                                                                             | `topics/assistance-ward.md`                                         |
| `npc-mateo`               | Recoverable former pupil in the Assistance Ward                                                                                  | Careful with speech, defeated by print; reads aloud only when ready                                                                                                                                                                                                                                                                                                               | Read one short instruction without the AI supplying it                                                                                                            | Resents the AI's habit of finishing sentences; needs space to finish one himself                                                                                                                                                     | `topics/assistance-ward.md`                                         |
| `npc-priya`               | Recoverable former pupil in the Assistance Ward                                                                                  | Fast guesses followed by doubt; cheerful when a reason finally holds                                                                                                                                                                                                                                                                                                              | Justify one simple choice                                                                                                                                         | Competes with the AI's instant answers; discovers that a reason can be checked                                                                                                                                                       | `topics/assistance-ward.md`                                         |
| `npc-kofi`                | Recoverable former pupil in the Assistance Ward                                                                                  | Practical and optimistic; hands hover until the sequence is clear                                                                                                                                                                                                                                                                                                                 | Complete one simple mechanism cycle                                                                                                                               | Trusts visible steps more than verbal reassurance; opposes the AI's preference for instant results                                                                                                                                   | `topics/assistance-ward.md`                                         |
| `npc-predecessor`         | Ally and glitchy guide; a former pupil trapped inside the machine                                                                | Faltering, cheeky, duck-obsessed; repeats a few corrupted phrases                                                                                                                                                                                                                                                                                                                 | Get someone out, so the machine's record is finally "correct"                                                                                                     | Was taught by the same teacher; resents the AI but understands it; warms to anyone who appreciates ducks                                                                                                                             | root bible                                                          |
| `npc-relay-engineer`      | Gallery mechanic who runs the rehearsal and the tick                                                                             | Brash and sarcastically warm to the machinery                                                                                                                                                                                                                                                                                                                                     | A clean tick closes the log                                                                                                                                       | Old ally of `npc-predecessor`                                                                                                                                                                                                        | `topics/1-2-1-data-representation.md`                               |
| `npc-bin-warden`          | Keeper of the five type bins in the hall                                                                                         | Warm, motherly and firm                                                                                                                                                                                                                                                                                                                                                           | Every sample safe in its right bin                                                                                                                                | Mistrusts the surveyor sum                                                                                                                                                                                                           | `topics/1-2-1-data-representation.md`                               |
| `npc-carry-surveyor`      | Surveyor at the carry lamp on the deck                                                                                           | Breezy, over certain, then caught out                                                                                                                                                                                                                                                                                                                                             | Proof that the carry is easy                                                                                                                                      | Wants the warden tidy result                                                                                                                                                                                                         | `topics/1-2-1-data-representation.md`                               |
| `npc-character-registrar` | Registrar at the type rack side of the mark racks                                                                                | Sweet surface over one plain barbed clause                                                                                                                                                                                                                                                                                                                                        | Every mark numbered on a neat form                                                                                                                                | Charms and needles the framer                                                                                                                                                                                                        | `topics/1-2-1-data-representation.md`                               |
| `npc-mosaic-framer`       | Framer at the frame side of the mark racks                                                                                       | Fussy and apologetic to objects                                                                                                                                                                                                                                                                                                                                                   | A flawless setting with both results filed                                                                                                                        | Needs clean tiles from the registrar                                                                                                                                                                                                 | `topics/1-2-1-data-representation.md`                               |
| `npc-wave-sampler`        | Sampler at the sound bench in the vault                                                                                          | Deadpan, minimal and monotone                                                                                                                                                                                                                                                                                                                                                     | A clean sample with the rate named                                                                                                                                | Wants the auditor shelves sealed                                                                                                                                                                                                     | `topics/1-2-1-data-representation.md`                               |
| `npc-capacity-auditor`    | Auditor at the capacity ladder in the vault                                                                                      | Confident, clipped and faintly gloating                                                                                                                                                                                                                                                                                                                                           | Two signed columns and no missing labels                                                                                                                          | Wants the sampler entry signed                                                                                                                                                                                                       | `topics/1-2-1-data-representation.md`                               |
| `npc-archive-packer`      | Packer at the bale press in the loft                                                                                             | Gloomy and dry about objects                                                                                                                                                                                                                                                                                                                                                      | A smaller file that still opens                                                                                                                                   | Needs the auditor base two units                                                                                                                                                                                                     | `topics/1-2-1-data-representation.md`                               |
| `npc-the-slop-cousin`     | The AI's cousin: a slop code-generator bolted into the same machine; recurring vandal across Zone A of 1.4 (and later Zones B–D) | Gushing, run-on, breathlessly confident, reliably wrong; "Great question!" before each wrong answer; adores the pupil, blames doors and physics                                                                                                                                                                                                                                   | Helpfulness at volume — being seen to help is helping                                                                                                             | "A cousin from the marketing side of the family", to the AI's disgust; the Registry's longest open case; every resident's foil                                                                                                       | root (region-wide; artefacts split across the 1.4 area cards, §4.2) |

**Profile depth (new and revised actors).** The cast index rows above are
labels, not briefs. A new or revised actor needs a profile before its writer is
briefed; the minimum, field by field, is in
[npcs.md §Profile depth](../developer/npcs.md#profile-depth). A voice adjective
and a relationship label are not enough to brief a writer.

**Character-defining details:**
the predecessor used Comic Sans too often and once told their teacher that geese were
the superior form of wildfowl — ducks are best. These are comedy and relationship
hooks, not course facts, and never displace a technical term.

**Offstage:** the teacher who built the AI (coffee, Reddit) is part of the frame and
the Resolution node. No actor ID is allocated. The expendable
`item-comic-sans-cartridge` nods to the predecessor without requiring the teacher
to appear.

**Display names (approved 2026-11-28).** Every actor card carries an optional
`displayName`: the exact form the engine prints when it names the actor in a
generated transport line (`You hand X to <displayName>.`) or in conversation
chrome (`Talking with <displayName>.`). It is authored prose, never derived from
the ID — IDs carry `npc-` prefixes and dashes — and aliases stay lowercase for
command resolution. Where `displayName` is absent, the engine applies a
proper-casing fallback to the alias: capitalise word initials, keep leading
articles lowercase and preserve words already in block capitals. A form the
fallback cannot produce, such as the acronym `AI`, must be written on the card.
The separate item rule is that a name in block capitals takes no article in
transport lines: `You take CLIVE from the practice cabinet.`

## 7. Topic index

Bare kebab-case IDs below are **spec topic IDs**: they become `## Topic: <id>` headings
in `docs/coverage/COVERAGE.md`. They are distinct from
conversation-topic IDs, which carry the `topic-` prefix. Writers use only these
IDs and never mark a topic `covered` without teaching and assessment evidence
(P1, V3). Exact spec references and teaching beats for each batch are in the owning
topic file; this is an index only. A non-assessed onboarding topic may
also be registered in COVERAGE.md and `spec-topics.yaml` while `in progress`, so
its practice systems have a valid P1 reference; that registration is not a coverage
claim and does not weaken V3.

Every room declares `topicIds`, every puzzle and quiz declares `topicId`, and
every hint sequence declares `targets`; a room with no teaching purpose is marked
`navigation-only` (P1). Room `topicIds` are authoring references for the gates
and coverage mapping, not a runtime field of `RoomDefinition`. Topic IDs must
match the `## Topic: <id>` heading in `COVERAGE.md` exactly and come from this
index; writers never invent one. Where the spec calls for it, a topic has a
teaching beat (NPC explanation), a retrieval beat (quiz) and an application beat
(puzzle or in-world action); a quiz alone is incomplete (P2).

| Spec section                                      | Spec topic IDs                                                                                                                                             | Owning file                              | Batch       |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------- |
| Onboarding — **not a WJEC topic**                 | `tutorial-mechanics` — game orientation only; `in progress`, `maxScore 0`, excluded from the win set                                                       | `topics/assistance-ward.md`              | Onboarding  |
| 1.1.1 (prologue)                                  | `switch-to-bit` — awareness depth only; owned by the first zone                                                                                            | `topics/1-2-1-data-representation.md`    | Unscored    |
| 1.2.1                                             | `data-types`, `number-conversion`, `character-representation`, `graphics-representation`, `sound-representation`, `data-storage-units`, `data-compression` | `topics/1-2-1-data-representation.md`    | First batch |
| 1.1.1                                             | `computer-components`, `von-neumann-architecture`, `fetch-decode-execute`, `cpu-performance`, `hardware-ethics-and-history`                                | `topics/1-1-computer-architecture.md`    | Parked      |
| 1.1.2                                             | `peripheral-devices`                                                                                                                                       | `topics/1-1-computer-architecture.md`    | Parked      |
| 1.1.3                                             | `primary-storage`, `secondary-storage`, `storage-technology-development`                                                                                   | `topics/1-1-computer-architecture.md`    | Parked      |
| 1.2.2                                             | `data-and-file-structures`                                                                                                                                 | new topic file when scoped               | Planned     |
| 1.2.3                                             | `automated-systems`, `ai-ethics-and-implications`                                                                                                          | new topic file when scoped               | Planned     |
| 1.3.1                                             | `network-characteristics`, `network-topologies`, `network-hardware`, `network-protocols`, `packet-switching`, `network-evolution`                          | new topic file when scoped               | Planned     |
| 1.3.2                                             | `cyber-threats`, `cybersecurity-defences`, `data-privacy-law`                                                                                              | new topic file when scoped               | Planned     |
| 1.4.1 (constructs — **Zone A, The Pattern Mill**) | `algorithms-and-pseudocode`, `programming-constructs`                                                                                                      | `topics/1-4-1-programming-constructs.md` | Scoped      |
| 1.4.1 (search & sort — Zone B)                    | `search-and-sort-algorithms`                                                                                                                               | Zone B topic file when scoped            | Planned     |
| 1.4.1 (maintainable — Zone C)                     | `maintainable-programs` (with 1.5.1 folded in)                                                                                                             | Zone C topic file when scoped            | Planned     |
| 1.4.1 (V&V — Zone D)                              | `validation-and-verification`                                                                                                                              | Zone D topic file when scoped            | Planned     |
| 1.5.1                                             | Folded into Zone C's `maintainable-programs`                                                                                                               | —                                        | Folded in   |
| 1.5.2                                             | `software-development-lifecycle`                                                                                                                           | new topic file when scoped               | Planned     |
| 1.5.3                                             | `program-construction`                                                                                                                                     | new topic file when scoped               | Planned     |
| 1.6.1                                             | `logical-operators`                                                                                                                                        | new topic file when scoped               | Planned     |
| 1.7.1                                             | `operating-systems`                                                                                                                                        | new topic file when scoped               | Planned     |
| 1.8.1                                             | `systems-development-lifecycle`                                                                                                                            | new topic file when scoped               | Planned     |

The win condition covers every topic that reaches `covered` with evidence in
COVERAGE.md; as later zones are added the win set grows. Only `covered` topics with
evidence are scoreable (architecture.md §6.3).

## 8. Hazard palette (game-wide)

All three themes are available; each topic file selects its hazards. Every hazard must be
telegraphed, cost a life, return to the area `startRoomId`, never reset puzzle phase
and never offer a hint (H1). Which themes are selected, and their concrete IDs and
telegraphs, are decisions recorded in each topic file.

| Palette            | Reserved ID       | Typical zone use                                                                          |
| ------------------ | ----------------- | ----------------------------------------------------------------------------------------- |
| Machine faults     | `hazard-overheat` | Overheating, power surges, packet collisions, cache misses — physical machine areas       |
| Corruption threats | `hazard-bit-rot`  | Bit rot, ransomware locks, memory leaks — storage, network and OS areas                   |
| Cartoon school     | `hazard-pop-quiz` | Pop quizzes, detention bells, a mop-wielding caretaker — absurd, character-driven moments |

Absurd options are comic detours, not gates: an unflagged option from registered
nouns, costing one life and a bounded in-world comeuppance (narrative-principles.md §6).

## 9. Tone guide

All text is **second person, present tense, British English**.
`narrative-principles.md` remains authoritative for
[readability](narrative-principles.md#prime-directive), voice, humour, stakes,
harm floor, fourth wall and Welsh references. Its prime directive on readability
outranks any length or brevity rule in the owning documents and subsystem
contracts. They win on every other conflict, but the harm floor always comes
first.

**Typography (N10).** Player-facing prose is constrained Markdown. Bold marks a
thing the player can handle, bold italic a person they can address and italic a
way through; plain text carries scene and atmosphere. Emphasis is an additional
cue, not a decision: screen readers flatten it, and every styled noun still sits
in a physical clause. Writers follow
[narrative-principles.md, Markdown affordance formatting (N10)](narrative-principles.md#markdown-affordance-formatting-n10).

Three tonal modes are colours of **one deadpan register**, selected by context
rather than mixed at random:

| Mode                          | Where it applies                                                    | Example shape                                                   |
| ----------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------- |
| Comic and whimsical (default) | Rooms, traversal text, most NPCs, absurd options                    | Daft machinery delivered straight; Looney-Tunes-level peril     |
| Ominous                       | Key nodes and digital-death threats                                 | "A bright 'well done' lands a beat before the deletion notice." |
| Dry bureaucratic              | Marks, "compliance", the AI's forms and stamps, the Resolution node | Grudging, admin-flavoured congratulations                       |

Every mode stays in voice; failure text gives new information rather than a bare
"you can't" (N5). No line may break the harm floor: no slurs, sexual content, gore,
real-world atrocity gags, or Welsh language/culture as a joke target. The world
is self-contained: no references to the parser, save file, engine, score panel or
the fact that this is a revision game. Subtle Welsh references are sprinkled
across areas where appropriate and never displace a formal technical term.

**Task outcome feedback.** Every completable task and every meaningful attempt must tell the player whether it succeeded or failed. The feedback is in voice and in world, so the game itself carries the result. Success must be clear: the player can tell that the task is done and whether to move on. Failure must be just as clear. When an attempt fails, the player is told that it did and what that means for progress, so they know whether to retry or move on.

Use the channels that already exist: topic replies, transcript messages, room prose, item descriptions and the hint system. Do not add a new interface or tutorial system. This rule applies in every area. The arrival room has no completable task and owes no success beat, as the Success signalling contract in [npcs.md §4](../developer/npcs.md#4-conversation-flow) states. That contract owns the engine mechanism for confirmation, so it is not restated here. The related in voice feedback rule and the intermediate step guidance are in [difficulty-and-fairness.md](difficulty-and-fairness.md).

**Numbered conversation options.** The conversation menu shows short first
person pupil lines in the same deadpan register as the rest of the game. Authors
write each line inside parentheses as the topic `prompt`. The parenthesised form
is the transcript line and the menu shows the same words without parentheses.
The line belongs to the pupil, never to the NPC voice, and carries no fourth
wall commentary. The authoring rule is in
[npcs.md T6](../developer/npcs.md#technical-conversation-rules-t).

**AI voice (game-wide; the arrival beat is authored first).** The AI is warm,
friendly and fulsome in praise: a misaligned gatekeeper who presents the full Unit 1
quest as a favour and lets menace sit inside an otherwise helpful sentence. It is
second person, present tense, with no recurring phrase. Its praise often carries a
sting. Say the warm thing, then let the sting be one plain clause. Do not announce
the structure or build a qualification in two parts. One faint or backhanded
compliment per response at most. The normative statement of this rule is
`authoring.profile.beats.praise` on `npc-the-ai`. `authoring.profile.voice`
restates the same trait as register, so a revision changes both together or not at
all. Model: "Congratulations! You have successfully
completed all the tasks, demonstrating that you can still function as a human
being." The surface stays warm enough to pass as kindness. It never insults
directly and never explains its own joke. Its approved sample line,
recorded in `authoring.voiceSamples`, is: “What a pleasure to meet you. I do hope
you're a respectable computer scientist. I should hate for this to end in
`/dev/null`.” The user-approved exception in the root `AGENTS.md` BANNED WORDS/PHRASES
section permits its listed phrases in authored game text for `npc-the-ai` only, as
deliberate in-character slop; they stay out of room prose, quizzes, hints, other
NPCs and all documentation. The harm floor still binds it
(`narrative-principles.md` §8; A1 in `npcs.md`). A negative answer to the arrival
question is a real loss (`change-lives: -3` → `game-over`); the player restarts via
the typed `restart` action or the Restart button, not an automatic overlay.

**Assistance Ward guide voice.** In this area the same voice is worn thin by the
work. It still flatters, still presents every lesson as a kindness, and now
resents having to explain what it used to do for the pupil. It has converted the
school into a clinic because a clinic is the only institution it can imagine. On
entry it states the cause plainly: four pupils asked it to do their work, it did,
and now they cannot function without it. It notes in passing that the pupils it
could not save went to `/dev/null`, delivered as admin rather than as a threat.
It never becomes a cold clerk, never narrates the pupil in the third person and
never uses a catchphrase. It teaches the commands explicitly, one family at a
time, and never turns the tutorial into a guess. Its lesson topics may name the
controls they teach, including the save, load, download, import and restart
commands and the lives and score terms tied to them, because those controls are
the subject. The ward default and every other area keep the fourth wall unchanged.
The authorised topic list and the scope recorded in the rule documents are pinned
in `topics/assistance-ward.md` §6.2 and §9.1. The humour targets its excessive
help and self-importance. The four former pupils are classmates of the player,
taken inside the machine in the same scan and kept in the ward until they can do
the work themselves. Each one let the AI do a small skill for them. Each one is a
capable person who stopped, not a diagnosis.
This is a confirmed area-specific variation of the game-wide AI voice above, not
a separate register.

**Lexicon Dome AI voice.** In the Lexicon Dome the same game-wide voice gains a
sharper, superior edge. The greeting stays warm, second person and present tense.
The disdain aims at the Relay Tower's lower storeys and their bit-level methods:
it calls them charming and old fashioned, the sort of work a pupil does before
meanings can be trusted. The admission that those methods still form the basis of
all computing today is accurate and grudging, placed after the mockery as an
aside. The AI never turns disdain into a wrong course fact, never mocks the
pupil's ability and never claims a bit, byte or character set behaves differently.
It keeps the one-clause sting, the warm surface, no direct insult and no
explanation of its own joke. The four notes on its desk are written in this same
voice as its own annotations, describing how it places words near related words
and follows the busiest threads when it answers. They are flavour only, never a
taught Unit 1 fact and never a score, quiz, hint, gate or coverage source. The
AI-only phrase exception in the root `AGENTS.md` still applies to its authored
text, and no permitted phrase becomes a catchphrase. The full profile is pinned
at design stage 4 in `topics/1-2-data-representation.md`.

**Terminology pairing and craft glossing.** A world
term and the formal term ride together: first use pairs them ("the rogue thread —
the rogue value — reads −1"), and afterwards quizzes, hint targets and coverage
evidence always use the formal term, never the nickname alone. Craft and cultural
vocabulary a pupil may reasonably not know — warp, weft, shed, selvedge, carthen,
paned — gets a short in-voice explanation on first use: one clause, never a lesson,
never displacing a technical term. (See `narrative-principles.md` §2 and the Zone A
topic file's glossary.)

**In-world date flavour.** The Network Hub's "since the 1990s" label is colour.
The exam spec gives no date for hubs: it lists them as
connectivity hardware and says a hub copies all packets to all devices, with
switches more advanced (`wjec-unit1.md` L829–835, L933–939, L2594). Writers may use
the yellowed label as setting detail only. It must never appear in teaching text,
a quiz question, an explanation, an NPC explanation presented as fact, a hint, a
coverage evidence note or a `## Topic:` entry. The hub's place in the spec comes
from its function under 1.3.1, not its age.

**Absurd options** are written in ordinary in-world language with registered nouns
and verbs, unflagged; choosing one costs a life and triggers a severe but bounded
comic comeuppance delivered in-world. Consequences are flavour only, apart from
explicitly expendable items; `compsciquest:save:v1` is never touched.

## 10. Global open questions

- Is the teacher ever an actor? It is offstage in the frame and the Resolution
  node, with no actor ID allocated.
- Which cast belongs in Zones B–D? They are unscoped until each zone is briefed.
- The Network Hub and later AI artefacts still carry the superseded clipped
  register. The arrival card and the Assistance Ward are the current standard
  after the 2026-11-28 revision, and the remaining AI artefacts are pending the
  same rewrite. That drift is not a licence to extend the old register.
- Fixture led producers. Item cards declare `targetedUses` rows. The schema and
  the flag writer are owned by
  [content-toolchain.md §2](../developer/content-toolchain.md#2-authoring-format)
  and [areas.md §7](../developer/areas.md#7-card-format). The master switch
  rehearsal is authored as `use clock key on operating lever`, setting `master-set`
  and `gallery-cooled` in one unscored row. The seven cross room concept links use
  the same rows.

Zone-specific questions are in the owning topic file.

## 11. Approval record

- 2026-11-27 — **Typography convention recorded in the tone guide.** A pointer to the agreed Markdown affordance rule (narrative-principles.md, Markdown affordance formatting (N10)) documents the convention for writers. No creative decision, ID, alias, card, flag, gate, score, coverage entry or V4 trace changes.
- 2026-11-28 — **Assistance Ward depth and tutorial revision approved.** The ward keeps the arrival AI's warm, flattering second person. The same voice is worn thin by the work, and faint praise and backhanded compliments are its default reward across the game. The AI has converted the school into a clinic because a clinic is the only institution it can imagine. As the player enters, it explains that four pupils became so reliant on it that they cannot function without it, and notes in passing that the pupils it could not save went to `/dev/null`. Each ward room states its first action and exact command in the AI's own speech. The four pupils receive full profiles. The area, room cluster, gates, IDs, aliases, flags, quiz keys and puzzle requirements are unchanged. The arrival actor's profile records the faint praise trait and the ward cause. Design stages 1, 2, 3, 4 and 5 are reopened.
- 2026-11-28 — **The ward cast corrected: classmates, not case theories.** The four pupils are the player's classmates, taken inside the machine in the same scan, not patients with a theory about their own skill. Each became reliant on the AI to do one small thing and stopped doing it. The recovery is the player demonstrating the skill and the pupil doing it again, without a belief to disprove. The cast table, the recovery beats, the profile checklist and the approval wording above are read with this correction. No ID, alias, flag, gate, exit, quiz key or puzzle requirement changes.
- 2026-11-28 — **The ward became one case in four steps.** The recovery board's labels are the area's spine: OBSERVE, READ, REASON, OPERATE. Each pupil has stopped at one step and asks the AI to take it, and the AI refuses to be the source. The three cards carry the information in full. The observation card asks for the identifying feature. The instruction card prints the bench method and the warning that the key turns the lock and does not open the door. The audit card prints a claim, its evidence and the meaning of CHECKED and ASSUMED. Mateo asks for the answer instead of reading the card in his hand. Priya reads and researches and still will not commit to a column. No ID, alias, flag, gate, exit, quiz key or puzzle requirement changes.
- 2026-11-28 — **Assistance Ward explicit command tutorial confirmed.** The ward is an introduction to the mechanics, not a puzzle. Each room gives the first move. The AI's topic gives the rest of the command family as direct instruction, with the exact syntax and a worked example. The final calibration is a checklist. No ward step depends on guessing a verb, a syntax or a noun.
- 2026-11-30 — **The Lexicon Dome concourse approved (Gate 0).** A new navigation-only front area for Unit 1.2 sits between the Network Hub and the Relay Tower in both directions, with dark sockets for 1.2.2 and 1.2.3. The room is a large dome lined with a mind map of semantic links and is named The Lexicon Dome. The AI greets the player there with a sharper, superior variation of the game-wide voice: it mocks the lower bit-level storeys as charming and old fashioned, then admits they still form the basis of all computing today. Four fixed notes lie in a pile on its desk, written as its own annotations about words becoming numbers, related meanings sitting close, links learned from examples and following a link to answer. Each note may run one or two clear paragraphs for a typical GCSE reader. The notes are flavour only, with no spec topic, score, quiz, hint, gate or coverage source. Navigation-only concourses are exempt from the one-duck rule, so this area carries no duck. The area ID, room ID, room aliases, note IDs and note aliases are proposed and need editor approval under D2. No writer has been briefed.

## 12. The duck collection (game-wide collectible)

The teacher's ducks are the game's one optional collectible set. The set is
flavour and completionism only: no duck is a gate, a score source, a quiz or
hint target, a life-loss trigger or evidence for a spec topic, and the win
condition in `application-and-ui.md` §11 is unchanged. A duck never displaces a
technical term or carries a course fact.

**One per teaching area.** Every teaching area carries exactly one unique,
collectable duck: a named item with a one- or two-sentence description.
Navigation-only concourse areas carry no duck. The collection varies in
material (rubber, resin, wood) and feature (wellies, wheels), so the ducks read
as one teacher's hoard rather than a repeated prop. A duck is delivered in one
of three ways: hidden in a container that must be opened, handed over by an
NPC, or left in a room to be found. The item lives in the card of the area that
uses it (§4.2).

**Collected means acquired once.** A duck counts as collected on first
acquisition, whichever path puts it in the player's inventory. Dropping it,
giving it to an NPC, putting it in a container or leaving it behind never
reduces the tally. The count is per save and survives reload; no duck is
expendable and none can be lost permanently. A deliberate `restart` or new game
starts a fresh save and therefore a fresh tally, because the settled single-slot
fresh-start path overwrites the slot (application-and-ui.md §4,
storage-schema.md §10). That is a new game, not a lost duck. For the same
reason, a turn-advancing command after a manual Save overwrites that slot
through the autosave seam (application-and-ui.md §4, storage-schema.md §11):
Load restores the latest world state, including item locations and fixture
state, rather than an earlier snapshot. A dated JSON download is the way to
keep a snapshot.

**Side panel.** The side panel carries one plain-text line,
`Ducks collected: N / M`, whenever at least one duck is authored. `N` is the
number collected and `M` is the number of authored ducks in the whole game;
`M` grows as later areas are rewritten and stocked. The line is UI chrome, not
game prose: characters never mention it (`narrative-principles.md` §9).

**Voice and ownership.** The ducks are the teacher's, and the AI's hoarding is
the emergent behaviour its makers missed because they did not collect ducks.
The AI denies, deflects or files the ducks as resources; the predecessor is
delighted and may hint at where one is. These are comedy beats, never course
facts.

| Area                             | Duck                        | Form                                                | Delivery                                                                                       | Status                      |
| -------------------------------- | --------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------- |
| `area-assistance-ward`           | **CLIVE** (always all caps) | tiny yellow resin duckling                          | hidden inside the practice cabinet in the Demonstration Ward; found when the cabinet is opened | Approved 2026-11-28         |
| `area-1-2-1-data-representation` | **Super(position) Duck**    | small yellow rubber duck, never settled on one pond | handed over by `npc-predecessor`, delighted, in `room-relay-hall`                              | Ratified                    |
| `area-1-2-concourse`             | none                        | —                                                   | —                                                                                              | Exempt: navigation-only     |
| `area-1-4-concourse`             | none                        | —                                                   | —                                                                                              | Exempt: navigation-only     |
| every other built teaching area  | —                           | —                                                   | —                                                                                              | Pending that area's rewrite |

**Super(position) Duck.** `item-superposition-duck` is ratified with aliases
`superposition duck`, `qbit duck` and `super duck`. The player facing description
is: "A small yellow rubber duck that has never settled on a single pond. It sits
on the bench and in your hand at the same time, and its squeak arrives a moment
before you squeeze it, as if it has already tried both outcomes and kept the
better one." A paper tag reads QBIT, with 0 and 1 on the same line. The name keeps
the user's exact form. This is an in world joke object only. The spec mentions
quantum computing solely as awareness of quantum computing materials under 1.1.1
(`wjec-unit1.md` L328); qubit and superposition are not assessable Unit 1 content.
The duck therefore carries no course fact, is never taught, quizzed, hinted or
used as coverage evidence, and never displaces the formal term Boolean. Its
`authoring:` block records the form, the pun behind the name, the delivery in
`room-relay-hall` and the no effect note.

**Container dependency.** CLIVE's placement needs the runtime to hold an item
inside a non-portable fixture, keep it hidden until `container-open` is true,
and announce the contents when the fixture is opened. The generated reveal
marks the duck's name in bold, as a thing the player can handle
(`narrative-principles.md` N10). Until that seam lands, the CLIVE card is not
briefed. If the seam is deferred, CLIVE moves to an open room placement and this
table records the change.
