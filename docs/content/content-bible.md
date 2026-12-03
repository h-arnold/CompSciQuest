# CompSciQuest content bible

This bible records game-wide creative decisions only: the premise, pillars,
key-node spine, card ownership, area and cast indexes, topic index, hazard
palette, tone guide and duck collection. Zone detail lives in
`docs/content/topics/*.md`; authoring rules live in the owning documents and
subsystem contracts; `docs/exam-specs/wjec-unit1.md` is the authority for
course facts. Its creative decisions change only with the user's agreement.

## 1. Authority and file map

Authority order when sources disagree (§1): course facts →
`docs/exam-specs/wjec-unit1.md` and the cited PDF; coverage facts (status,
evidence, room IDs and score budgets) → `docs/content/spec-topics.yaml`; what the
game does and the intent implemented → the owning YAML card, including its
`authoring:` block; approved zone design → the owning topic file; data shape and
runtime behaviour → subsystem docs and `shared-rules.md` with
`content-toolchain.md`; authoring practice → the owning documents and subsystem
contracts; creative choices → the bible, subject to the rules.

`docs/coverage/COVERAGE.md` is the readable map of the entries in
`spec-topics.yaml` and is kept in step with it; it is not a second source of
truth. A topic file records the user-approved design that preceded its cards and
the zone-level decisions no single card owns. Once a card exists, its fields and
`authoring:` block are the record of what was implemented: read prose, IDs,
flags, hint levels and profiles from the card, not from the topic file.

| File                                               | Holds                                                                                                                                                                       |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/content/content-bible.md`                    | Overarching, game-wide material: premise, pillars, key-node spine, area/cast/topic indexes, hazard palette, tone guide, duck collection, global open questions.             |
| `docs/content/topics/1-2-1-data-representation.md` | Approved zone design for the first zone: spec references and depth checks, room-cluster shape, PDG, cast roles, hazard selection, teaching intent and zone constraints.     |
| `docs/content/topics/assistance-ward.md`           | High-level onboarding outline: mandatory hub checkpoint, three-room loop, four recoverable pupils, full command tour, non-assessed practice systems and curation questions. |
| `docs/content/topics/1-1-computer-architecture.md` | Parked detail for the former first zone; its IDs and topics remain unscoped.                                                                                                |
| `docs/content/narrative-principles.md`             | Readability, register, comic mode, stakes, consequences, absurd options, harm floor, fourth wall, Welsh references and the pattern log.                                     |
| `docs/content/difficulty-and-fairness.md`          | Safe sequencing, clue access, puzzle fairness, hint design, combat readability and failure friction.                                                                        |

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
- "Digital death" is **in-fiction threat, not a mechanic**. The on-screen result is a
  cartoon deletion or severed connection, never permanent loss, realistic harm or
  save damage. The mechanics themselves — three lives, reset on area change, zero
  lives gives `status: 'lost'` and `game-over`, restart from the title screen — are
  runtime behaviour owned by
  [application-and-ui.md §3.2](../developer/application-and-ui.md#32-world-area-room-and-item-definitions)
  and [storage-schema.md §2](../developer/storage-schema.md#2-envelope-keys-and-file-format);
  the flavour rules are [narrative-principles.md §§5, 8](narrative-principles.md#5-consequences).
- The player is **one of the pupils from the class** — specifically one of those the
  AI judged not to be paying attention.
- The classroom attention scan shows that judgement being made: it is
  the moment of absorption (§4). The Network Hub's 1990s label is in-world colour,
  never a course fact (§9).

The teacher's duck collection is also missing: rubber, resin and wooden ducks,
some in wellies and some on little wheels. The AI grew a duck-hoarding habit
that its makers never noticed, because none of them collected ducks. The ducks
are scattered through the machine; the game-wide rules are in §10.

## 3. Pillars (N3)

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
them and reconverge at each gate. No unbounded branching, no maze. Zone-level
spines, room clusters, gates and routes live in the owning topic file; the first
zone's is in [topics/1-2-1-data-representation.md](topics/1-2-1-data-representation.md) §3.

| Node                                 | Narrative function                                                                                                                                                                                                                                                                                                                                                                                                       | Gate / reconvergence                                                                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Opening — The Arrival**            | The classroom attention scan pulls the pupil into the machine. The AI meets them in a new arrival room and states its rule: mastery of the whole of Unit 1, or deletion. It then delivers them to the Network Hub. The pupil must complete the Assistance Ward orientation before the teaching-zone ports open; the predecessor's first glitchy aside still hints that the machine can be understood rather than feared. | `room-arrival` → `room-network-hub` → south to the Assistance Ward → `tutorial-complete` → the east port to the Relay Tower.            |
| **Mid-point — The Attention Audit**  | The AI rejects recall alone and demands application (AO2): a synthesis challenge spanning the zones built so far. Passing proves the pupil is "paying attention" in the way the AI recognises.                                                                                                                                                                                                                           | Reconverges all clusters built to date; unlocks later zones.                                                                            |
| **Climax — The Final Demonstration** | Across every topic marked `covered` with evidence in `spec-topics.yaml`, the pupil demonstrates mastery in one in-world assessment. The AI is cornered by its own criterion.                                                                                                                                                                                                                                             | This is the win check in [application-and-ui.md §11](../developer/application-and-ui.md#11-win-check-owner): all such topics completed. |
| **Resolution — The Door Back**       | Dry release: the AI opens an exit with grudging, bureaucratic congratulations. The pupil steps back into the classroom; the teacher is still drinking coffee. The Unit 2 taunt lands here as the last joke.                                                                                                                                                                                                              | `game-won`; the title screen's restart path is the exit from the end state.                                                             |

Losing exits at any node through the comic-deletion path: a bounded, in-world gag,
one life lost, return to the area's `startRoomId`, no puzzle or topic progress reset.

### 4.2 Card ownership by area

Every entity's YAML lives in the folder of the area (and, where practical, the
room) that uses it; the one-file-per-(area, kind) convention is owned by
[content-toolchain.md §2](../developer/content-toolchain.md#2-authoring-format).
Which area card owns each artefact is recorded in the owning topic file and its
cards — for example, the arrival card owns `npc-the-ai` and its global states,
while ward- and zone-scoped actors, states, nodes and topics sit in their own
area cards.

Cross-card `actorId` binding is permitted: the `npc-content` gate resolves actor
IDs across the whole card set, so a topic can bind to an actor declared in another
area's card. Briefs must name the owning area card for every artefact and must
not place an entity in an unrelated zone for convenience. When a new topic is
scoped to a room in another area, its topic card moves with the room.

## 5. Area index

Area boundaries are settled case by case as each zone is built, because spec
sections differ greatly in size. This index is deliberately brief; the room clusters,
gates and exits belong in each topic file.

| Area ID                            | Purpose                                                                                                                                                                                                       | Owning file                              | Status                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------ |
| `area-entry-interface`             | Opening key node: the classroom scan and the AI's tribunal in `room-arrival`.                                                                                                                                 | root bible §4                            | Described only                       |
| `area-network-hub`                 | **Zone-choice starting point — The Network Hub.** An older hub that copies every packet to every port; the south ward route is open and the teaching ports wait for ward calibration.                         | root bible §4                            | Described only                       |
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

**Premise depth:** These index rows are labels, not
briefs. The full premise can be found in the relevant area document.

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
which zones are chosen. As new spec topics are created in `docs/content/spec-topics.yaml`, new zones and the routes between them
must be created: a zone gets an area ID here, a topic file before any brief, cards
with the connecting exits, and a V4 trace that reaches `game-won`. A new zone is
not implied by a topic ID alone, and no route may be authored to an unbuilt zone.

**World shape and boot start.** There is **one world for the machine**, declared
in the start area's card, with the areas above listed in its `areaIds`; boot
resolves `worlds.all[0]` → its `startAreaId` → that area's `startRoomId`
(glossary in §1), so the world boots at `room-arrival`. Lives reset on **area
change**, and hazard and scored quiz failures return to the area's own
`startRoomId`. The data shape and runtime behaviour are owned by
[application-and-ui.md §§2–3.2](../developer/application-and-ui.md#2-boot-title-screen-and-session-start).

## 6. Cast index

Role-level detail for the game-wide actors is here; zone-specific actors are
described in their owning topic file — the Assistance Ward's four recoverable
pupils (`npc-nia`, `npc-mateo`, `npc-priya`, `npc-kofi`) in
[topics/assistance-ward.md](topics/assistance-ward.md) §4. Every actor has a
distinct role, voice, motivation and
relationship, with opposing motivations preferred (A1). All conversational input
resolves to an in-character reply (T1).

| ID                    | Role                                                                                                                             | Voice                                                                                                                                                                                                      | Motivation                                                                                                                                                        | Relationship                                                                                                                                                                                                                         | Owning file                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `npc-the-ai`          | Antagonist and gatekeeper; the "teacher" that replaced the teacher; reluctant mechanics guide in the Assistance Ward             | Warm, effusive and flattering: a friendly mask over a misaligned gatekeeper, with menace delivered as a helpful aside, never a shout. Its praise carries a one-clause sting, and area variations are in §9 | Optimise the pupil's attention and mastery — but its definition of "mastery" is the only one it accepts, and it presents the whole Unit 1 quest as kindness (P-a) | Built by the teacher to replace him; regards the predecessor as a failed data point; addresses the player as the pupil who was not paying attention, calls them brilliant, and resents that its own excessive help produced the ward | root bible; artefacts split by area under §4.2                      |
| `npc-predecessor`     | Ally and glitchy guide; a former pupil trapped inside the machine                                                                | Faltering, cheeky, duck-obsessed; repeats a few corrupted phrases                                                                                                                                          | Get someone out, so the machine's record is finally "correct"                                                                                                     | Was taught by the same teacher; resents the AI but understands it; warms to anyone who appreciates ducks                                                                                                                             | root bible                                                          |
| `npc-the-slop-cousin` | The AI's cousin: a slop code-generator bolted into the same machine; recurring vandal across Zone A of 1.4 (and later Zones B–D) | Gushing, run-on, breathlessly confident, reliably wrong; "Great question!" before each wrong answer; adores the pupil, blames doors and physics                                                            | Helpfulness at volume — being seen to help is helping                                                                                                             | "A cousin from the marketing side of the family", to the AI's disgust; the Registry's longest open case; every resident's foil                                                                                                       | root (region-wide; artefacts split across the 1.4 area cards, §4.2) |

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

**Display names** are a data-shape rule, not a creative one: the `displayName`
field, its fallback and the block-capitals article rule are owned by
[application-and-ui.md §5.3](../developer/application-and-ui.md#53-display-names-in-generated-lines)
and [npcs.md](../developer/npcs.md).

## 7. Topic index

Bare kebab-case IDs below are **spec topic IDs**: they are declared in
`docs/content/spec-topics.yaml` and mirrored as `## Topic: <id>` headings in
`docs/coverage/COVERAGE.md`. They are distinct from conversation-topic IDs,
which carry the `topic-` prefix. Writers use only these IDs and never mark a
topic `covered` without teaching and assessment evidence (P1, V3). A non-assessed
onboarding topic may also be registered while `in progress`, so its practice
systems have a valid P1 reference; that registration is not a coverage claim and
does not weaken V3.

P1: every room declares `topicIds`, every puzzle and quiz declares `topicId`, and
every hint sequence declares `targets`; a room with no teaching purpose is marked
`navigation-only`. Room `topicIds` are authoring references for the gates and
coverage mapping, not a runtime field of `RoomDefinition`. P2: where the spec
calls for it, a topic has a teaching beat (NPC explanation), a retrieval beat
(quiz) and an application beat (puzzle or in-world action); a quiz alone is
incomplete. The data shape of rooms, puzzles, quizzes and hints is owned by
[content-toolchain.md §2](../developer/content-toolchain.md#2-authoring-format);
exact spec references and teaching beats for each batch are in the owning topic
file.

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
`spec-topics.yaml`; as later zones are added the win set grows. Only `covered`
topics with evidence are scoreable (architecture.md §6.3).

## 8. Hazard palette (game-wide)

All three themes are available; each topic file selects its hazards and records
the concrete IDs, telegraphs and triggers there. The hazard rules — telegraph
before harm, one life lost, return to the area `startRoomId`, no puzzle-phase
reset, no hint — are owned by [hazards.md](../developer/hazards.md) (H1). Absurd
options are comic detours, not gates, and are owned by
[narrative-principles.md §6](narrative-principles.md#6-absurd-options).

| Palette            | Reserved ID       | Typical zone use                                                                          |
| ------------------ | ----------------- | ----------------------------------------------------------------------------------------- |
| Machine faults     | `hazard-overheat` | Overheating, power surges, packet collisions, cache misses — physical machine areas       |
| Corruption threats | `hazard-bit-rot`  | Bit rot, ransomware locks, memory leaks — storage, network and OS areas                   |
| Cartoon school     | `hazard-pop-quiz` | Pop quizzes, detention bells, a mop-wielding caretaker — absurd, character-driven moments |

## 9. Tone guide

All text is **second person, present tense, British English**.
[narrative-principles.md](narrative-principles.md) remains authoritative for
[readability](narrative-principles.md#prime-directive), register, humour, stakes,
consequences, absurd options, the harm floor, the fourth wall and Welsh references.
Its prime directive on readability
outranks any length or brevity rule in the owning documents and subsystem
contracts; the harm floor always comes
first. Player-facing Markdown affordances (N10) are owned by
[narrative-principles.md, Markdown affordance formatting (N10)](narrative-principles.md#markdown-affordance-formatting-n10).
Task-outcome feedback — every task and meaningful attempt telling the player in
voice and in world whether it succeeded or failed — is owned by
[difficulty-and-fairness.md §2.7](difficulty-and-fairness.md#27-make-failure-informative-and-inexpensive),
with the confirmation mechanism in [npcs.md §4](../developer/npcs.md#4-conversation-flow).
Character voice is the exception to all of the above: what a character says and
how they say it is recorded here, in §6 and in the modes below.

Three tonal modes are colours of **one deadpan register**, selected by context
rather than mixed at random:

| Mode                          | Where it applies                                 | Example shape                                                   |
| ----------------------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| Comic and whimsical (default) | Rooms, traversal text, most NPCs, absurd options | Daft machinery delivered straight; Looney-Tunes-level peril     |
| Ominous                       | Key nodes and digital-death threats              | "A bright 'well done' lands a beat before the deletion notice." |

Every mode stays in voice. Failure text (N5), the harm floor, the fourth wall
and Welsh references are owned by
[narrative-principles.md](narrative-principles.md) §2, §8, §9 and §10, and every
mode is read with those rules.

## 10. The duck collection (game-wide collectible)

The teacher's ducks are the game's one optional collectible set. The set is
flavour and completionism only: no duck is a gate, a score source, a quiz or
hint target, a life-loss trigger or evidence for a spec topic, and the win
condition in [application-and-ui.md §11](../developer/application-and-ui.md#11-win-check-owner)
is unchanged. A duck never displaces a
technical term or carries a course fact.

**One per teaching area.** Every teaching area carries exactly one unique,
collectable duck: a named item with a one- or two-sentence description.
Navigation-only concourse areas carry no duck. The collection varies in
material (rubber, resin, wood) and feature (wellies, wheels), so the ducks read
as one teacher's hoard rather than a repeated prop. A duck is delivered in one
of three ways: hidden in a container that must be opened, handed over by an
NPC, or left in a room to be found. The item, its aliases, its player-facing
description and its `authoring:` block live in the card of the area that uses
it (§4.2).

**Collected means acquired once.** A duck counts as collected on first
acquisition, whichever path puts it in the player's inventory. Dropping it,
giving it to an NPC, putting it in a container or leaving it behind never
reduces the tally. The count is per save and survives reload; no duck is
expendable and none can be lost permanently. A deliberate `restart` or new game
starts a fresh save and therefore a fresh tally. The save, load, import,
export and autosave semantics behind that are owned by
[application-and-ui.md §4](../developer/application-and-ui.md) and
[storage-schema.md](../developer/storage-schema.md).

**Side panel.** The side panel carries one plain-text line,
`Ducks collected: N / M`, whenever at least one duck is authored. `N` is the
number collected and `M` is the number of authored ducks in the whole game;
`M` grows as later areas are rewritten and stocked. The line is UI chrome, not
game prose: characters never mention it ([narrative-principles.md §9](narrative-principles.md#9-fourth-wall)).

**Voice and ownership.** The ducks are the teacher's, and the AI's hoarding is
the emergent behaviour its makers missed because they did not collect ducks.
The AI denies, deflects or files the ducks as resources; the predecessor is
delighted and may hint at where one is. These are comedy beats, never course
facts.

| Area                                                         | Duck                                                        | Owning file                                                                                               |
| ------------------------------------------------------------ | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `area-assistance-ward`                                       | **CLIVE** — hidden inside the practice cabinet              | [topics/assistance-ward.md](topics/assistance-ward.md) §5.1 and the card                                  |
| `area-1-2-1-data-representation`                             | **Super(position) Duck** — handed over in `room-relay-hall` | [topics/1-2-1-data-representation.md](topics/1-2-1-data-representation.md) §6 and the area's `rooms.yaml` |
| concourse areas (`area-1-2-concourse`, `area-1-4-concourse`) | none — navigation-only exemption                            | —                                                                                                         |
| every other built teaching area                              | pending that area's rewrite                                 | its topic file                                                                                            |

The Super(position) Duck is an in-world joke object only: the spec mentions
quantum computing solely as awareness of quantum computing materials under
1.1.1 (`wjec-unit1.md` L328), so the duck carries no course fact, is never
taught, quizzed, hinted or used as coverage evidence, and never displaces the
formal term Boolean. CLIVE's hidden placement depends on the container-reveal
seam recorded in the ward topic (§5.1 there).
