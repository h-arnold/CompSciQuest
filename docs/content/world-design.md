# CompSciQuest world design

This document records the game-wide narrative frame only: the premise, pillars,
key-node spine, area narrative arcs, standing topology, growth rule and seeded
quest ideation.
Entity-level content and intent live in the owning area cards' `authoring:`
blocks; authoring rules live
in the owning documents and subsystem contracts; `docs/exam-specs/wjec-unit1.md`
is the authority for course facts. Its content changes only with the user's
agreement.

## Premise (N1)

When a Computer Science teacher builds an AI to teach his class so he can spend
more time drinking coffee and browsing Reddit, the misaligned AI pulls a pupil
who gives a wrong answer into the machine. It will only let them out once they
have demonstrated mastery of the whole of Unit 1.

The canonical reading is:

- The demand is for **Unit 1: Understanding Computer Science** only. Unit 2 is
  programming and out of scope.
- "Digital death" is **in-fiction threat, not a mechanic**. The on-screen result
  is a cartoon deletion or severed connection, never permanent loss, realistic
  harm or save damage. The flavour rules are in
  [narrative-principles.md §§4, 7](narrative-principles.md#4-consequences); the
  lives, loss and restart behaviour is runtime contract owned by
  [application-and-ui.md §4](../developer/application-and-ui.md#4-game-façade-and-meta-actions)
  and [§11](../developer/application-and-ui.md#11-win-check-owner), and the
  persisted shape by
  [storage-schema.md §3.1](../developer/storage-schema.md#31-top-level-dto).
- The player is **one of the pupils from the class** — specifically one of those
  the AI judged not to be paying attention.
- The classroom attention scan shows that judgement being made: it is the moment
  of absorption. The Network Hub's 1990s label is in-world colour, never a
  course fact.

The teacher's duck collection is also missing. The AI grew a duck-hoarding habit
that its makers never noticed, because none of them collected ducks. The ducks
are scattered through the machine; the collection rules are owned by
[areas.md §3](../developer/areas.md#the-duck-collectible).

## Pillars (N3)

Every area, character and hazard must trace to at least one pillar. A card that
cannot is rejected.

| #   | Pillar                               | What it means in practice                                                                                                                                                                                                                                                                                                          |
| --- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P-a | **Attention is the scarce resource** | The AI's misalignment is about attention. The game never accepts "I was there" as mastery; the player must _demonstrate_ understanding. Source of the premise, the arrival key node and the AI's voice.                                                                                                                            |
| P-b | **The machine is a place**           | Every GCSE concept is a mechanism of the world, not an interruption to it (N3). A quiz is a challenge issued by an in-world actor; a puzzle is a task that uses the concept.                                                                                                                                                       |
| P-c | **Competence opens doors**           | Gates are conceptual mastery, not arbitrary keys. Every gate has an in-fiction reason and fair clues; the clue, verb and noun rules are [N6](../developer/areas.md#write-the-room-first) and the difficulty standard is [difficulty-and-fairness.md §3](difficulty-and-fairness.md#3-practical-difficulty-model-for-compsciquest). |
| P-d | **Deadpan absurdity**                | Comic timing, cartoon peril, absurd options, bounded comeuppance. The joke never changes a course fact and stays inside the harm floor (narrative-principles.md §§3, 5, 7).                                                                                                                                                        |
| P-e | **Oversight matters**                | Legal, social, ethical, environmental and professional dimensions are integrated into topics, not bolted on — the spec requires this and the premise embodies it (1.1.1, 1.2.3, 1.5.2, 1.8.1).                                                                                                                                     |

## Key-node spine (N2)

A linear spine of four key nodes. Rooms form non-linear clusters
between them and reconverge at each gate. No unbounded branching, no maze.
Status: Opening is built; the Attention Audit, Final Demonstration and Door
Back are planned, with no card yet. Zone-level spines, room clusters, gates and
routes live in the owning area's cards once the zone is built, and in its topic
file until then.

| Node                                 | Narrative function                                                                                                                                                                                                                                                                                                                                                                                                         | Gate / reconvergence                                                                                                                                                              |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Opening — The Arrival**            | The classroom attention scan catches the pupil out with a wrong answer and pulls them into the machine. The AI meets them in a new arrival room and states its rule: mastery of the whole of Unit 1, or deletion. From `room-arrival` the pupil is given a choice of two opening routes. The machine can be understood rather than merely feared, as the predecessor's authoring motivation carries it in the Relay Tower. | Two opening routes: the Network Hub, where zone choice starts, or the Assistance Ward tutorial. [Standing topology](#standing-topology) owns the exits and the tutorial's status. |
| **Mid-point — The Attention Audit**  | The AI rejects recall alone and demands application (AO2): a synthesis challenge spanning the zones built so far. Passing proves the pupil is "paying attention" in the way the AI recognises.                                                                                                                                                                                                                             | Reconverges all clusters built to date; unlocks later zones.                                                                                                                      |
| **Climax — The Final Demonstration** | Across every topic marked `covered` with evidence in `spec-topics.yaml`, the pupil demonstrates mastery in one in-world assessment. The AI is cornered by its own criterion.                                                                                                                                                                                                                                               | This is the win check in [application-and-ui.md §11](../developer/application-and-ui.md#11-win-check-owner): all such topics completed.                                           |
| **Resolution — The Door Back**       | Dry release: the AI opens an exit with grudging, bureaucratic congratulations. The pupil steps back into the classroom; the teacher is still drinking coffee.                                                                                                                                                                                                                                                              | `game-won`; the title screen's restart path is the exit from the end state.                                                                                                       |

Losing exits at any node use the comic-deletion path: a bounded in-world gag
followed by the authored hazard or quiz failure consequences
([hazards.md §4](../developer/hazards.md#4-failure-consequences),
[combat.md §3](../developer/combat.md#3-flow)).

## Area narrative arcs (N11)

Every teaching area — an area that declares `topicIds` — carries one narrative
arc: a single concrete problem in the world that the player must solve to
complete the area. Navigation-only areas (the concourses, the hub) and the N2
spine nodes carry no arc of their own. The onboarding and entry areas are
exempt: `area-entry-interface` declares `ai-ethics-and-implications` and
`area-assistance-ward` declares `tutorial-mechanics`, and neither carries an
area arc. The exemption covers those two areas only.

An area arc must:

- **Name the problem in-world.** Something in the area is broken, missing,
  wrong or threatened, and at least one resident cares about it. The problem is
  a mechanism of the world gone wrong (P-b, N3), never an announced objective,
  a restated instruction or a design constraint (N9).
- **Signpost it before any gate demands attention.** The start room or first
  cluster shows the problem through the room description (a visibly wrong thing
  in the scene), a key NPC's arrival line or first topic, or an item's text,
  within N8 prose length.
- **Give a reason to care beyond the gate.** One or two plain sentences say why
  the problem matters to the world or to a resident. Stakes are real: the
  challenge is not trivial, the outcome is never bland or anodyne, and the player
  must want to solve the problem, not just pass the gate.
- **Stay diegetic and in-fiction.** Stakes are in-world; mechanical harm stays
  with hazards and quizzes (P5, H1). The arc never threatens progress, the save
  or the reader ([narrative-principles.md §§4, 7, 8](narrative-principles.md#4-consequences)).
- **Nest inside the N2 spine.** An area arc adds no new key nodes and no
  unbounded branching; it resolves at the area's reconvergence point.
- **Trace to a pillar, primarily P-a.** The arc is the area-level carrier of
  "attention is the scarce resource": it makes the player pay attention before
  any gate is met.

The **key NPC** is the resident the arc belongs to; an area with no resident
signposts its problem through room prose or an item alone.

The arc and the gates are different surfaces: the arc says what is wrong and
why it matters; the N6 clues say how a gate is passed. Arc text must not become
a de facto gate clue, and gate clues must not carry the arc.

**The hook test.** After the start room or first cluster and any key NPC met
there, a player can say what is wrong with this place and why they should care,
without being told what the first gate wants.

An unbuilt area records its arc in its topic file at the design stage, before
any card is briefed. A built area records it in the area card's
`definition.authoring` (an `arc:` note beside `pillar:`); the generator drops
`authoring:` wholesale (D4), so no runtime shape changes.

## Standing topology

The world is **hub-and-spoke**. The Network Hub is the hub; every Unit 1.x zone
attaches through its own concourse-type area — one room, navigation-only, no
score, no topics — that links back to the hub and, once its zone is built,
forward to the zone's entry room. The 1.4 concourse currently links back to the
hub only and ends at its sealed archways. Inter-zone movement travels via the
hub and the concourses, with one opening exception: the
`area-assistance-ward` tutorial (`room-assistance-intake`) is reachable
directly from `room-arrival` and south from `room-network-hub`. The tutorial is
optional: its orientation sets `tutorial-complete`, which drives the sidebar's
ward-complete label but gates nothing, and the ward reconverges at
`room-network-hub`. Inside a zone, movement stays linear-or-bush with
reconverging gates (N2). The 1.2 concourse (Lexicon Dome) sits between the hub
and the Relay Tower in both directions.

**World shape and boot start.** There is **one world for the machine**, declared
in the start area's card, with the built areas listed in its `areaIds`; it boots
at `room-arrival` (`area-entry-interface`). Boot resolution, lives and failure
returns are owned by
[application-and-ui.md §§2–3.2](../developer/application-and-ui.md#2-boot-title-screen-and-session-start).

## Growth rule (zones and routes)

Area boundaries are settled case by case as each zone is built, because spec
sections differ greatly in size. The Network Hub is the starting point from
which zones are chosen. As new spec topics are created in
`docs/content/spec-topics.yaml`, new zones and the routes between them must be
created: a zone gets an area ID, a topic file before any brief, cards with the
connecting exits, and a V4 trace that reaches `game-won`. A new zone is not
implied by a topic ID alone, and no route may be authored to an unbuilt zone. A
zone's hub exit and concourse are updated whenever its routes or the V4 trace
change.

## Seeded quests (ideation, not approved design)

Long-running quest seeds are recorded here so future areas can carry their
elements. They are not approved design: no writer may use one until a design
stage briefs it, and no element is retrofitted into an area that already has
cards.

### The five forms

The seeds come from the Custodian's escape paperwork.

- Five forms are required. They are gathered one at a time, each from a
  different future area, one form per area as that area is designed.
- Three NPCs must sign off the forms. Each signatory is introduced in a future
  area, with its own reason to withhold or grant a signature.
- One game event and a full moon condition are also required at some point.
- The elements assemble into a larger quest later. Until then each is optional
  colour or a small local beat, and none may gate an existing route.
- Every element stays in-world and deniable, naming no real organisation.
