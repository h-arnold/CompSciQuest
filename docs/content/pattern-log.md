# Pattern log

The editor records patterns the user likes so they can be reused deliberately.
An entry is added only when something recurs and the user has reacted
positively, never on a single hunch. Each entry carries a status, a
first-noticed location, why it works, an example, a non-example and the briefs
it should inform:

```md
### <pattern name>

- Status: provisional | confirmed
- First noticed in: <card path or batch>
- Why it works: <one or two sentences>
- Example: <accepted text or device>
- Non-example: <what went wrong when it was overdone>
- Use in: <brief IDs or areas>
```

`provisional` entries are observations only and do not drive briefs. `confirmed`
entries are cited in writer briefs alongside the relevant rule IDs. The editor
reviews the log after each approved batch and asks the user to confirm anything
worth promoting.

## Flair before the fact

- Status: confirmed
- First noticed in: `hints.yaml` and arrival and NPC prose.
- Why it works: one concrete sensory or character beat before the technical
  payload gives the reader a reason to stay, while the term still carries the
  marks and the gloss carries the meaning. It also stops the "not X, but Y" frame
  becoming the world's default rhythm.
- Example: "One paper finger taps the mark beside your name." The beat closes the
  `room-arrival` description, ahead of the generated location line that carries
  the wayfinding.
- Non-example: "It offers an east route, not a door." / "The machine offers routes
  through the work, not around it." The contrast does all the work and the scene
  stays flat.
- Use in: all room, NPC and quiz-message prose.

## Presence, not labels

- Status: confirmed
- First noticed in: Switchyard rooms whose resident item or NPC was absent from
  the room description, including `room-switch-floor` and `room-hex-deck`.
- Why it works: `describeRoom()` emits only the room title and description, so the
  prose is the player's only in-world way to find an interactable. A registered
  noun in a physical clause, and an NPC doing something in the scene, make them
  discoverable without a menu or an out-of-character label.
- Example: "A brass gauge hangs by the belt, needle at red. The foreman checks the
  clicks." The player has two things to try, with no "Items here" line.
- Non-example: "Items here: switch gauge, foreman. You can talk to the foreman."
  That is a labelled inventory, not a world.
- Use in: all room descriptions. Keep H1 telegraph strings and N6 clue strings
  byte-identical. Room length follows
  [areas.md N8](../developer/areas.md#write-the-room-first). Formatting
  supplements presence: see
  [application-and-ui.md §6.2](../developer/application-and-ui.md#62-authored-markdown-affordances-n10).

## Cross room concept links

- Status: provisional
- First noticed in: the Relay Tower reauthoring brief.
- Why it works: one decision so far, not yet through a playtest, so this is an
  observation rather than a confirmed pattern. A resident may send the player to
  another room to connect two spec topics, so teaching and retrieval are not
  confined to that actor's own room.
- Example: a `room-mark-racks` resident sends the player back to the earlier
  `room-counting-deck` to connect a stored character code to the binary pattern
  taught there. The trip teaches a real link between `character-representation`
  and `number-conversion`. The receiving puzzle prose still names only its
  ancestors.
- Non-example: sending the player to an earlier room to fetch a token that opens
  a gate back in the current room. Nothing is taught about how the two topics
  connect. That is a fetch errand, not a concept link.
- Use in: Relay Tower room, NPC and puzzle cards. The pattern stays provisional
  until W7 playtest.

Additional constraints for a cross room task:

- Teach a real link between two spec topics from
  `docs/exam-specs/wjec-unit1.md`. A fetch errand is not a concept link. A topic
  the spec does not assess at Unit 1 is not a teaching or retrieval target.
- Send the player only to a room earlier in the pinned room chain, so the trip
  cannot softlock a gate.
- Keep the receiving puzzle prose to ancestor plot points only
  ([puzzles.md N7](../developer/puzzles.md#4-puzzle-dependency-graph)).
- Keep two discoverable clues on every gate
  ([areas.md N6](../developer/areas.md#write-the-room-first)).
- Fixture led actions are authored as `targetedUses` rows; their shape is owned
  by [content-toolchain.md §2](../developer/content-toolchain.md#2-authoring-format).
  Keep the item and its target as registered nouns.
