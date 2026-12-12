# Areas, rooms and items

Areas hold the rooms, exits and items the player explores. This document owns
the authoring rules for that content: the scene the player should experience
comes first, and the runtime contract serves it. The `writer` must read it
in full before beginning work; its brief is only a workflow checklist.
Rules are cited by ID from their owning documents; the W1–W7 workflow lives in
[content-editor.md](../../agents/content-editor.md). [Narrative
principles](../content/narrative-principles.md) owns readability, the
shared register and the harm floor; [pattern-log.md](../content/pattern-log.md)
owns confirmed prose patterns.

Rule map: [write the room first](#write-the-room-first),
[card format](#7-card-format),
[review checks](#8-reviewer-and-playtest-checks) and
[acceptance](#9-agent-acceptance).

## Write the room first

A room is a place a pupil can picture, move through and act in. Draft the
description and the affordances before writing exits, flags or `topicIds`; those
fields must serve the scene. The MUST/SHOULD/MUST NOT labels and finding severity
are defined under [review labels](content-toolchain.md#review-labels).

Apply the rules in this reading order: N4/N5; N8; N6;
N1/N2/N3/N11; D2/D3/D4. N3 is owned by
[Pillars (N3)](../content/world-design.md#pillars-n3). Resolve a conflict in
favour of the rule earlier in that order.

A brief missing the premise items listed under design stages (W1) in
[content-editor.md](../../agents/content-editor.md#design-stages-w1w2) is
`BLOCKED` (§9.2).

| ID  | Test                   | MUST                                                                                                                                                 | SHOULD                                                               | MUST NOT                                                                   | Related |
| --- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------- |
| N4  | Voice                  | Write in second person, present tense and the shared register, including failure text, refusals and unmatched commands.                              | Give each room one concrete image rather than a stack of adjectives. | Use first person, past tense, or a labelled inventory in place of a scene. | N5, A1  |
| N5  | Feedback for every act | Give every submitted command text with new information: a clue, a sensory detail or a character reaction.                                            | Make a wrong-target `use` answer in world and point back to a clue.  | Write a bare "you can't", "nothing happens" or parser-style refusal.       | N4      |
| N8  | Prose length           | Keep each room description to at most two paragraphs.                                                                                                | Aim for 150–200 words as the usual case.                             | Pad a room to hit a word count or write a wall of text in a key node.      | N4      |
| N6  | Fair gates             | Give each locked exit at least two clues discoverable before the gate is needed, placed in room, item or NPC text.                                   | Put a clue where the player naturally looks next to the blocker.     | Build a maze, a guess-the-verb trap or a guess-the-noun trap.              | N7, D2  |
| D2  | IDs and aliases        | Take every ID and alias from the brief and authored cards.                                                                                           | Group aliases with the artefact they name.                           | Reuse an alias from another area or invent an id outside the brief.        | D1      |
| D3  | Runtime shape          | Use the exact field names from [application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions) and omit optional fields. | Set `portable` from real-world plausibility.                         | Set `null` or `undefined` on an optional field, or author `roomIds`.       | D4      |
| D4  | Authoring metadata     | Keep `interesting`, `useNotes` and clues under `authoring:`, with a room's `topicIds` beside the room.                                               | State in `useNotes` which action sets which flag.                    | Expect authoring keys to reach the runtime bundle.                         | D3      |

A room description may open with a setup sentence or a character beat before the
technical payload. The room must be clear as a whole. Do not force every
sentence to carry a clue. Bind each exit to a named landmark in the description
and keep the description stable across state changes.

**Example — a gate with two placed clues.** The notice reads "Storfa — staff
only" and a sticky key is pinned beside it; `EXAMINE key` says it fits the
cupboard; `USE key on cupboard` sets `store-open`, the gate's requirement. The
player has two things to try without a menu label. The notice is the locked
exit's in-fiction justification, stated before the gate is needed.

**Non-example — a labelled inventory.** "Items here: switch gauge, foreman. You
can talk to the foreman." That names interactables out of character and breaks
N3. Give the gauge a physical clause and the foreman an action instead.

### Plan the area arc (N11)

[N11 in world-design.md](../content/world-design.md#area-narrative-arcs-n11)
owns the arc requirement and the hook test. This section owns the plan that
turns the arc into rooms.

Before writing prose, record the briefed arc as a short statement and map every
room to its briefed beat. A brief missing either is `BLOCKED` (§9.2).

> **`<resident or place>` wants `<goal>`, but `<problem>`. The player `<decisive action>`, and the area ends `<changed state>`.**
>
> An area with no resident makes the place the subject.

A complete arc has these beats. A small area may combine them in one room, but
none is omitted: **wrongness** (the N11 signpost), **pressure** (a complication
that raises the cost or narrows the choice), **turn** (what the player comes to
understand), **confrontation** (the player acts on the turn) and **aftermath**
(the changed place or resident shown after the gate).

- **Every room is a beat.** A room changes at least one of: what the player
  knows, what they can reach, how a resident treats them, or how urgent the
  problem is. A room that only holds an exit or a gate is a corridor. Report it
  to the editor for a merge, or give it one change: a sight, a sound, a blocked
  view or a resident passing through. Never delete a briefed room or rewire its
  exits.
- **Escalate, do not repeat.** Two rooms with the same pressure are one beat
  told twice.
- **Plant before you pay off.** The item, clue, NPC or image that resolves the
  arc appears or is foreshadowed in an earlier beat.
- **The player turns the arc.** An NPC may set up the problem or react to the
  solution, never resolve it for the player.
- **Resolve in a scene, not a flag.** After the final gate, one prose line or
  NPC reaction shows the after-state.
- **Keep arc and gate separate (N11).** Do not let an arc line do a gate clue's
  work, or a gate clue carry the arc.

Retell the plan as a chain. Each beat happens **because of** the last or **in
spite of** it, never merely after it. If the rooms can be reordered without
changing the story, the arc is a gate list with scenery.

MUST NOT: introduce the real problem at the climax; resolve with a score line
or a congratulation; escalate by adding rooms rather than pressure; signpost one
problem and resolve another.

### World richness and examinables

A room description should name several concrete things worth looking at. Some
items exist only to be examined: they earn their place with a vivid, specific
description and must not obscure a gate clue, use an unregistered noun or imply
they are required (D2, N6). Decorative items are never scoreable and never gate
progress. Add extra detail and texture through items and NPC comments, not by
lengthening the room description, and use only agreed verbs and registered
nouns (N6).

The writer may add further examinable props that do not conflict with the
plot, puzzles, gates or existing aliases. Mark each new ID and alias
`proposed — needs editor approval` in the return; the editor approves them
before the card is accepted (D2). The `content-ids` gate enforces unique IDs and
scoped alias identity across every card
([application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature)),
so an unapproved collision fails validation.

### Confirmed patterns

Apply the confirmed patterns in [pattern-log.md](../content/pattern-log.md):
[Flair before the fact](../content/pattern-log.md#flair-before-the-fact) and
[Presence, not labels](../content/pattern-log.md#presence-not-labels).

## 1. Scope

Room content is authored as an `AreaDefinition`, at most one `WorldDefinition`,
and collections of `RoomDefinition` and `ItemDefinition`. Movement gates are
`Exit.preconditions`; flags come from player actions. The runtime contract and
canonical shapes live in
[application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions)
and are not restated here.

## 2. Ownership and worlds

An artefact belongs in the card of the area that uses it
([content-toolchain.md §2](content-toolchain.md#2-authoring-format)),
never in an unrelated area for convenience. A world is declared exactly once,
in the area whose `startAreaId` names it; other areas in that world set only
`definition.worldId`. `AreaDefinition.roomIds` is derived from room declaration
order and is never authored.

## 3. Exits and items

Exits use the direction vocabulary in
[application-and-ui.md §5](application-and-ui.md#5-canonical-command-union-and-verbs)
and targets from the brief and authored cards. Conditions use only the shared `Condition` union
([shared-rules.md §3](shared-rules.md#3-condition)). An exit may carry optional
`stateText`, a map keyed by location state (`open` or `shut`) with a short note
for the generated location line; omit it when no note is needed. `blockedText`
remains the in-world denial shown when the player tries a shut exit. An item's
`initialRoom` names a declared room or a declared non-portable item fixture as
its starting owner; afterwards ownership lives on Player, NPC or Room state. A
portable item or an undeclared ID fails `content-ids`
([content-toolchain.md §4](content-toolchain.md#4-validation)). `refusalText` is
optional and omitted when the default refusal is enough. `describeRoom()` emits
the title, description and the exits list — never items or NPCs, so prose is the
only in-world route to an interactable.

### The duck collectible

The teacher's ducks are the game's one optional collectible set: an item with
the top-level `collection: duck` key
([content-toolchain.md §2](content-toolchain.md#2-authoring-format)). The set is
flavour and completionism only. No duck is a gate, a score source, a quiz or
hint target, a life-loss trigger or evidence for a spec topic, and ducks
contribute nothing to the win check in
[application-and-ui.md §11](application-and-ui.md#11-win-check-owner). A duck
never displaces a technical term or carries a course
fact.

- Every teaching area carries exactly one unique, collectable duck: a named
  item with a one- or two-sentence description. Navigation-only concourse
  areas carry no duck. Areas authored before this rule (`entry-interface`,
  `network-hub`) currently carry none.
- The collection varies in material (rubber, resin, wood) and features such as
  wellies or wheels, so the ducks read as one teacher's hoard rather than a
  repeated prop.
- A duck is delivered in one of three ways: hidden in a container that must be
  opened, handed over by an NPC, or left in a room to be found. The item, its
  aliases, its description and its `authoring:` block live in the card of the
  area that uses it.
- A hidden duck uses the container-reveal seam: its `initialRoom` names a
  non-portable container fixture, it stays hidden from name resolution and
  `take` until the container opens, and the engine generates the reveal line
  ([application-and-ui.md §5.1](application-and-ui.md#51-door-and-container-verbs)).
  CLIVE in the Assistance Ward is the implemented instance of this contract.

Tally and side panel rules are owned by
[application-and-ui.md §7.2](application-and-ui.md#72-view-data); persistence
by [storage-schema.md §3.3](storage-schema.md#33-invariants).

## 4. Reading and scoring

Room `topicIds` are authoring references used by the gates and coverage mapping;
the generator does not copy them into `RoomDefinition`. A room scores on first
visit through its own `score` only when at least one room-mapped topic is
covered with evidence; authors declare the value but never award it
([application-and-ui.md §10](application-and-ui.md#10-scoring-with-many-puzzles-per-topic)).

## 5. Integration points

- **Hazards** return the player to `definition.startRoomId` ([hazards](hazards.md)).
- **Quizzes** use the same level start on failure ([combat](combat.md)).
- **Puzzles** depend on action-set flags, so `useNotes` must name the producing
  action ([puzzles](puzzles.md)).
- **NPCs** may be named in a room description; their prose is owned by
  [npcs.md](npcs.md).

## 6. Gates

`content-ids`, `world-graph` and `score-content` check unique IDs and aliases,
resolving exits and start rooms, one world declaration, reachability and score
budgets ([content-toolchain.md §4](content-toolchain.md#4-validation)).
`interactionShapeProblems()` checks interaction and scenery shape against both
raw cards and the generated bundle. Target existence stays with `content-ids`.

## 7. Card format

`rooms.yaml` holds the area `definition`, at most one `worlds` entry, and the
`rooms` and `items` collections. One file per area; an artefact goes in the card
of the area that uses it. This is a partial excerpt from the approved
`network-hub` card (`docs/content/network-hub/rooms.yaml`), with long
descriptions shortened; generation is owned by
[content-toolchain.md](content-toolchain.md).

```yaml
kind: area
areaId: network-hub
status: approved

definition:
  id: area-network-hub
  worldId: world-wjec-gcse-computer-science-2025-spec
  name: The Network Hub
  startRoomId: room-network-hub
  lives: 3

# A world is declared once, by the area whose startAreaId it names (D3).
# This area is not that owner: it sets only definition.worldId and omits worlds.

rooms:
  - id: room-network-hub
    title: The Network Hub
    description: |
      Around you, brass sockets crowd the hub, each with a little label, all
      humming one low note. ...
    topicIds: []
    exits:
      - direction: west
        to: room-arrival
      - direction: east
        to: room-1-2-concourse
      - direction: north
        to: room-1-4-concourse
      - direction: south
        to: room-assistance-intake
        stateText: { open: Optional tutorial }
      - direction: in
        to: room-1-6-concourse
    score: 0
    authoring:
      interesting: >-
        A worn bank of labelled sockets hums beneath the AI's 'on the record'
        boast. ...

items:
  - id: item-port-label
    name: port label
    aliases: [port label, live port]
    portable: false
    description: >-
      A small port label fixed to the east socket, its paper yellowed at the
      corners. ...
    initialRoom: room-network-hub
    authoring:
      useNotes: >-
        Purely decorative and examinable only. ...
```

`scenery` is a room-card field, optional and omitted when a room declares none.
Each entry carries an `id`, an `aliases` array and a `description`. The first
alias is the display name used in engine replies, so the player-facing name goes
first. Alias entries use the same form as items and actors, except that a plain
string defaults to the owning room's scope; an explicit `scope` overrides it.
`description` is a covered text field, so it accepts a variant block; because
one description is shown at a time, its variants must be pairwise exclusive
([content-toolchain.md §4](content-toolchain.md#4-validation)).

A covered text field may be a plain string or a block with a required
`default` and an ordered `variants` array. Each variant carries only `when`
(a shared `Condition`, [shared-rules.md §3](shared-rules.md#3-condition)) and
`text`, and sits at the field, never under `authoring:`. Variants are reads:
they never apply effects. Write a variant only where the base prose would
otherwise assert something false in the state it describes; flavour that stays
true in every state stays one string. Each variant stands alone in voice
([narrative-principles.md §2](../content/narrative-principles.md#2-register-and-voice)).

```yaml
rooms:
  - id: room-servants-hall
    description:
      default: >-
        You come down into the servants' hall, a low room of scrubbed tables
        and a range gone cold.
      variants:
        - when: { kind: flag-set, flag: or-burner-lit }
          text: >-
            You come down into the servants' hall. The range ticks under a low
            blue flame, and the kettle above it has begun to mutter.
```

| Artefact | Covered field                                        |
| -------- | ---------------------------------------------------- |
| Room     | `description`                                        |
| Scenery  | `description`                                        |
| Item     | `description`, `refusalText`, `unlockText`           |
| Item     | `useText.success`, `useText.blocked`                 |
| Item     | `interactionText.success`, `interactionText.blocked` |

A later prose field joins by adding its path to this table and to the text
enumerator, with no new selection mechanism. The runtime contract is owned by
[application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions);
the card shape by [content-toolchain.md §2](content-toolchain.md#2-authoring-format).

An item may also carry an optional `targetedUses` array for a targeted
`use <item> on <target>` that applies authored effects. Declare each entry on
the item card with IDs from the brief; the example identifiers are
placeholders. Shape:
[`targetedUseShape` in `tools/content/schema/shapes.ts`](../../tools/content/schema/shapes.ts)
([content-toolchain.md §2](content-toolchain.md#2-authoring-format)); runtime
behaviour:
[application-and-ui.md §5.1](application-and-ui.md#51-door-and-container-verbs).

```yaml
targetedUses:
  - targetId: <target-item-id>
    roomId: <room-id>
    requires: [<flag-name>]
    effects:
      - { kind: set-flag, flag: <flag-name>, value: true }
```

An item may also carry an optional `targetedPuts` array for a
`put <item> into <target>` interaction. Declare every row on the target item;
an omitted `itemId` matches any item. Shape:
[`targetedPutShape` in `tools/content/schema/shapes.ts`](../../tools/content/schema/shapes.ts)
([content-toolchain.md §2](content-toolchain.md#2-authoring-format));
resolution and precedence:
[application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature),
item protection:
[§5.1](application-and-ui.md#51-door-and-container-verbs).

An item may also declare an openable fixture (`door` or `container`). Keep the
lock fields coherent: `lockable: false` wins over `locked: true`; omit
`unlockedBy` and any carried item unlocks, declare `[]` and the lock accepts
nothing; `unlockNudge` is valid only on an item that declares `unlockedBy`.
Shape:
[`itemShape` in `tools/content/schema/shapes.ts`](../../tools/content/schema/shapes.ts)
([content-toolchain.md §2](content-toolchain.md#2-authoring-format)); handler
and reply contract:
[application-and-ui.md §5.2](application-and-ui.md#52-verb-table-and-handler-signature).

```yaml
fixture: container
unlockedBy: [<accepted-key-item-id>]
```

## 8. Reviewer and playtest checks

`content-critic` applies the rule table in
[Write the room first](#write-the-room-first), verifies the V4 trace names
every room and exit, and retells the arc from `definition.authoring.arc`
against the rooms (see [Plan the area arc](#plan-the-area-arc-n11)).
`pck-reviewer` checks course facts and flags prose that garbles or truncates
the teaching; sentence-level readability is `content-critic`'s. `play-tester`
confirms clue discoverability in W7.

## 9. Agent acceptance

### 9.1 Definition of done

- Only `rooms.yaml` changed; document metadata is valid and every artefact is
  an entry in `definition`, `rooms` or `items` (and `worlds` where the area owns
  the world).
- Each room has an `id`, `title`, a block-scalar `description`,
  `authoring.interesting`, at least one `topicIds` entry (or `topicIds: []`
  with the navigation-only mark in `authoring:`), and exits whose directions
  and targets exist; optional fields are omitted.
- `definition.authoring.arc` is recorded.
- `definition.startRoomId` is declared once and names an existing room; there is
  no `levelStart` key.
- Every item sets `portable` and declares `authoring.useNotes`.
- The final report names the file path, room and topic IDs, flagged assumptions
  and every proposed extra item with its ID, aliases and `portable` value.

### 9.2 Hard constraints and escalation

Return `BLOCKED: <reason> — needs <owner>` rather than guessing when a gate needs
a door or exit absent from the brief or the approved design, a clue belongs in another writer's card,
an exit target is missing, a topic ID is not declared in `spec-topics.yaml`, an extra item
needs an unratified ID or alias, or the brief omits the arc or a room's beat. After a review round, revise only your own card
for at most two rounds; then return `BLOCKED: <finding> requires <owner>` and
let the editor resolve it.
