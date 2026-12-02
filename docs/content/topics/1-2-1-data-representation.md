# Topic file: 1.2.1 Data representation — The Relay Tower

**Status: approved.** This file records the approved zone design and the course-fact
checks behind it. The accepted cards under
`docs/content/1-2-1-data-representation/` own every ID, alias, flag, condition
and piece of player-facing prose. Course facts come from
`docs/exam-specs/wjec-unit1.md` §§1.1.1 and 1.2.1; game-wide creative decisions
come from `docs/content/content-bible.md`.

## 1. Premise and scope

The place is a tall switching tower inside the machine. Each abstraction occupies
a literal storey of relay racks linked by a lift shaft and a spiral service stair.
Information moves as physical pulses along brass rails, a clockwork master switch
ticks the tower forward one step at a time, and the AI's compliance notices arrive
on paper tape threaded through every floor. Going up means moving to a higher
abstraction; the tick is the tower's constant sound.

- Area ID: `area-1-2-1-data-representation`. The entry room is `room-relay-dock`,
  reached from the Lexicon Dome; the level start is `room-relay-hall`.
- Pillars served: P-b leads, with each GCSE concept a physical storey; P-a through
  the compliance tape and attention audits; P-c through gates that are conceptual
  tasks at the master switch; P-d through relay absurdities such as a lift that
  only goes up after a proof; P-e through the paperwork residents file and resent.
- Lives 3, reset on area change (`application-and-ui.md` §3.2).
- Scoring decision: rooms score 0, each quiz and puzzle scores 1, awarded once.
  `ScoreTracker` and each topic's `maxScore` in `spec-topics.yaml` own what is
  awarded (P6, `application-and-ui.md` §10).

## 2. Spec references and depth

| Spec topic ID              | Spec reference                                                                                 | Depth decision                                                                                                                                                                |
| -------------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `switch-to-bit`            | 1.1.1 Components, "learners should be aware of": early transistors to modern microprocessors   | Awareness depth only: a transistor acts as a tiny switch, early transistors replaced vacuum tubes, transistors are packed onto chips. No physics, thresholds or truth tables. |
| `data-types`               | 1.2.1 Boolean, character, integer, real, string; appropriate use                               | Five types with their uses; whole numbers against decimals, one character against a string.                                                                                   |
| `number-conversion`        | 1.2.1 denary/binary/hex conversion, binary addition, arithmetic shifts, overflow and underflow | Use the spec's worked examples only where verified against the guidance. Teach shift, overflow and underflow conceptually; assert no numeric result.                          |
| `character-representation` | 1.2.1 digital storage of characters; standardised sets ASCII and Unicode                       | ASCII first, then a Unicode tile bearing `ŵ`, subject to the spec check below. The character is a subtle reference, never a lesson or a joke target.                          |
| `graphics-representation`  | 1.2.1 vector/raster, resolution, bit depth, colour depth, storage calculations                 | Colour depth is bits per channel under this specification; call this out so older bits-per-pixel material cannot mislead a learner.                                           |
| `sound-representation`     | 1.2.1 sampling rate, bit depth, channels, storage calculations                                 | Keep the spec terms: sample, channels, sample rate, bit depth, bit rate, sample quality.                                                                                      |
| `data-storage-units`       | 1.2.1 base-2 prefixes bit, nibble, byte, KB, MB, GB, TB, PB; data capacity calculations        | Base 2 throughout: 1 KB is 1024 bytes. Use the prose chain, not the conflicting equivalent column.                                                                            |
| `data-compression`         | 1.2.1 lossy, lossless, compression ratios and file-size reduction                              | Use the spec's ratio definition and worked examples only where verified.                                                                                                      |

**Spec check.** The prologue begins with a transistor, which is not in 1.2.1: it
appears in 1.1.1 under "learners should be aware of" (`wjec-unit1.md` guidance
§1.1.1, "Early Transistors:"). Section 1.2.1 begins at data types and number
conversion. `switch-to-bit` carries the accurate 1.1.1 reference; the transistor
must not be presented as 1.2.1 content and no transistor physics may be
introduced (`PCK-ACC`, `PCK-DEPTH`, `PCK-EVIDENCE`).

**Further checks.** §1.2.1 names ASCII and Unicode but does not state which
characters each covers, so the `ŵ` answer key stays unfixed. The equivalent
column in the guidance conflicts with the prose chain for GB, TB and PB, so use
the prose chain only. No worked shift or overflow numbers exist in the guidance.
Colour depth is bits per channel.

**Capacity mnemonic.** `Bits and bytes climb in steps of 1024.` is retained as a
mnemonic and is byte identical in the accepted cards. Read alone it could suggest
a byte holds 1024 bits; the auditor's glosses give a nibble as four bits and a
byte as eight, and the puzzle states the 1024 multiplier only from the byte
upward with one kilobyte as 1024 bytes. No answer key depends on the loose
wording.

## 3. Room cluster

Hub-and-spoke with reconverging gates, no maze. Seven storeys: the dock (entry,
navigation only), the gallery (transistor prologue), the hall (start and type
bins), the counting deck, the mark racks (two teaching sides), the signal vault
(two teaching sides) and the archive loft (climax). The spine runs dock → gallery
→ hall → deck → racks → vault → loft → Lexicon Dome → hub. The gates chain
`master-set` → `counting-done` → `marks-done` → `signals-done` →
`archive-packed`. Room IDs, exits, aliases and descriptions are in `rooms.yaml`.

Every gated exit needs an in-fiction justification and two discoverable clues
(N6); room prose stays at one or two paragraphs (N8). The sound and storage
storey keeps two clearly separated teaching beats to protect N8 and `PCK-LOAD`.

Curation decisions: the assistance-interface plaque is this area's teaching-port
sign, not a ward prop; the comic-sans cartridge is an expendable joke required by
no puzzle; the predecessor hands over the duck in the hall as comedy only. All
former Switchyard IDs are retired.

## 4. Cast

Eight residents give every teaching beat, quiz and cross-room quest one owner.
The two mark-rack residents and the two vault residents are distinct actors on
different sides of one room, which keeps the T5 overlap proof clean. Each actor
owns one teaching quiz and one quest; the engineer has no quest, and the
predecessor is the game-wide ally. Roles, wants, beliefs, relationships, voices,
sample lines and pinned topic intents are in `npcs.yaml` under each actor's
`authoring:` block.

The bare alias `warden` belongs to the Pattern Mill card and is not reused here.
The bare alias `registrar` moved from the Loomwright to
`npc-character-registrar` after a playtest found that the noun reached mill
dialogue; the Loomwright uses `bureau registrar`. Prose names actors by display
name or full alias.

## 5. Selected hazards

Machine faults lead because a relay tower runs hot and clicks; corruption suits
the marked and stored storeys. One cartoon-school hazard is an avoidable detour
around the expendable cartridge. No unavoidable random quiz hazard is selected.
Entry hazards are warned before the threshold and offer a real countermeasure
before first entry: an avoidable `has-item` arm sits beside the lasting disarm
flag (H1a, `shared-rules.md` §3). Hazard IDs, triggers, telegraphs and effects
are in `hazards.yaml`.

## 6. Puzzles, quizzes and items

The end goal is the loft west port, which opens on `archive-packed` after the
whole chain of storey sign-offs. The duck handover has no bearing on the goal.

The puzzle dependency graph runs bin → tally → the siblings verify-glyphs and
frame-mosaic → file-marks → the siblings sample-wave and climb-ladder →
sign-signals → bale-archive. Every edge points to a strictly higher layer, so the
graph is acyclic and every node is reachable from the hall. Sibling prose never
names its sibling; a sign-off may name both ancestors because both are guaranteed
to have happened (N7). Puzzle IDs, flags and requirements are in `puzzles.yaml`.

Each topic has one resident-issued quiz. The prologue quiz is unscored and costs
no life; every other quiz scores 1, has at least one AO1 and one AO2, explains
every answer, uses misconception-based distractors, has no timer and allows
unlimited retries without progress loss (P4, P5). Quizzes and questions are in
`quizzes.yaml`.

Seven cross-room quests send the player to an ancestor room for a canonical
action. Their teaching purpose is the concept link, not the errand: switch to
Boolean, integer types to binary addition, binary values to character codes,
binary values to pixel colour, pixel bit depth to sound bit depth, image storage
to the capacity chain, and storage units to compression ratio. Every destination
is an ancestor of the asker, so no trip opens a gate needed to reach its own
destination. Actions, flags and byte-identical clue strings are in the rooms,
NPC and puzzles cards (N6).

Items, fixtures, their aliases and the fixture-led producers are in `rooms.yaml`.
The Super(position) Duck follows bible §12, carries no course fact, and is never
taught, quizzed, hinted, scored or used as coverage evidence.

## 7. Resident profiles

Profiles are authored at `npcs.md` §Profile depth in `npcs.yaml`, under each
actor's `authoring.role`, `motivation`, `relationship`, `voice` and
`voiceSamples`. Contrasting temperaments give A1 its cover test across eight
actors; each actor owns at most one recurring phrase. Barbs target objects, the
situation or the pupil's cartoon avatar, never the reader or Welsh language and
culture. The §2 course-fact guardrails and the harm floor bind every reply.

## 8. Hint ladders

Quest ladders have four rungs, with a concept-link rung at level 3; sign-offs have
three because they carry no cross-room quest. Level 1 must help a player stalled
before the puzzle activates; later rungs unlock on hints already shown. Every
level opens with one concrete beat before the payload, uses flair before the
fact, and reveals no answer string, command or whole cross-room trip (H2, N7,
N10). A sign-off ladder points at the two sibling actions, because a stall there
means one action is still missing.

No ladder fixes ASCII or Unicode membership, fixes the `ŵ` key, gives a shift or
overflow number, states a bits-per-pixel figure, uses a 1000-based unit, inverts
the compression ratio or carries a duck fact. Clue access stays with the pinned
N6 surfaces; a wrong quiz answer should produce a changed hypothesis on the next
attempt. Ladder IDs, texts and thresholds are in `hints.yaml`.

## 9. Welsh references

The Unicode tile bearing `ŵ` remains a possible subtle reference in
`room-mark-racks`, subject to the §2 spec check, and must never displace a formal
technical term or become a joke target (narrative-principles.md §10). Other
touches follow the resident voices in `npcs.yaml`.

## 10. Zone constraints

1. The hub's east socket targets `room-1-2-concourse`; its ungated east exit
   leads to the dock. The hub's four live exits are in the hub room card, the V4
   trace and the coverage map.
2. The mark racks carry a spare `ŵ` tile with no set name; no quiz or hint fixes
   character-set membership.
3. Byte-identical clue strings are pinned in the cards and carried into room and
   NPC prose (N6).
4. The sound and storage beats stay separated to protect N8 and `PCK-LOAD`.
5. Each teaching topic has its own quiz with one `topicId` and one score; quizzes
   start from resident actors.
6. The seven quests run one per teaching resident, with all destinations
   ancestors of the asker.
7. Fixture-led producers, quest tools and hint targets are in the accepted cards;
   no free-text answer sets a flag.
