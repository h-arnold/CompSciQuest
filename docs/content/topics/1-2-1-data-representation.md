# Topic file: 1.2.1 Data representation — The Relay Tower

Specific detail for the first zone only. Overarching rules and the cast index are
in `docs/content/content-bible.md`; IDs and aliases are fixed in the briefs and
approved cards (D2). This file must not contradict them. Course facts come from
`docs/exam-specs/wjec-unit1.md` §1.2.1 and §1.1.1, never from memory.

> **Reauthor note.** The former Switchyard cards were retired when the area was
> rebuilt as The Relay Tower. Their room, item, actor, hazard, hint, quiz,
> question and puzzle IDs are no longer live. The accepted cards under
> `docs/content/1-2-1-data-representation/` are the authority for this zone. The
> carried course fact notes and spec checks below remain in force because they
> come from the specification, not from the old cards.

## 1. Premise and scope

**Premise, carried in full.** When a Computer Science teacher builds an AI to
teach his class so he can spend more time drinking coffee and browsing Reddit,
the misaligned AI decides the pupils are not giving it their full attention,
compromises a secret research facility and teleports them inside the machine. It
will only let them out once they have demonstrated mastery of the whole of Unit 1,
with digital death as the price of failure. The teacher's duck collection is also
missing: rubber, resin and wooden ducks, some in wellies and some on little
wheels. The AI grew a duck hoarding habit that its makers never noticed, because
none of them collected ducks. The ducks are scattered through the machine, and
the pupil can gather them as they go.

**Area decision.** The place is a tall switching tower inside the machine. Each
abstraction occupies a literal storey of relay racks, linked by a central lift
shaft and a spiral service stair. Information moves as physical pulses along
brass rails between storeys, and a clockwork master switch ticks the whole tower
forward one step at a time. The AI's compliance notices arrive printed on paper
tape that threads through every floor. Going up means moving to a higher
abstraction. Each storey has a bench whose mechanism embodies its topic, and the
master switch tick is the tower's constant sound.

- Area ID: `area-1-2-1-data-representation`
- World: declared in the start area
- `startRoomId`: `room-relay-hall`
- Lives: 3, reset on area change (application-and-ui.md §3.2)
- Pillars served: P-b leads, with each GCSE concept a physical storey. P-a through
  the compliance tape and the AI's attention audits. P-c through gates that are
  conceptual tasks at the master switch. P-d through relay tower absurdities such
  as a lift that only goes up after a proof. P-e through the compliance paperwork
  the residents file and resent.
- The entry room is `room-relay-dock`. The hub's east port targets the Lexicon
  Dome, whose ungated east exit leads into it (bible §5).

**Scoring convention carried into the rebuild.** Every room declares `score: 0`,
as setting and navigation. Every quiz and puzzle declares `score: 1`, awarded once
on pass or solve. The engine's `ScoreTracker` and each topic's `maxScore` budget
in `spec-topics.yaml` remain the authority on what is awarded (P6,
application-and-ui.md §10).

## 2. Spec references and depth

| Spec topic ID              | Spec reference                                                                                                                                                          | Depth and teaching notes                                                                                                                                                                                                                                                                             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `switch-to-bit`            | 1.1.1 Components, "learners should be aware of": historical development of components, from early transistors to modern microprocessors (guidance "Early Transistors:") | **Awareness depth only.** A transistor acts as a tiny switch; early transistors replaced vacuum tubes; transistors are packed onto chips. No transistor physics, thresholds or truth tables (`PCK-DEPTH`). Teaching in `room-switch-gallery`, retrieval in its quiz, no scored puzzle, `maxScore` 0. |
| `data-types`               | 1.2.1 Boolean, character, integer, real, string; appropriate use                                                                                                        | Five type bins in `room-relay-hall`: a switch is a Boolean, whole numbers against decimals, one number, letter or symbol against a run of characters.                                                                                                                                                                             |
| `number-conversion`        | 1.2.1 denary/binary/hex conversion, binary addition, arithmetic shifts, overflow and underflow                                                                          | Core of `room-counting-deck`. Use the spec's worked examples only where verified against the guidance: denary 37 to binary 100101, denary 213 to hex D5, binary 10100101 to A5.                                                                                                                      |
| `character-representation` | 1.2.1 digital storage of characters; standardised character sets ASCII and Unicode                                                                                      | `room-mark-racks`. ASCII first, then a Unicode tile bearing `ŵ` subject to the spec check below. The Welsh character is a subtle reference (narrative-principles.md §10), never a lesson or a punchline.                                                                                             |
| `graphics-representation`  | 1.2.1 vector/raster, resolution, bit depth, colour depth, storage calculations                                                                                          | `room-mark-racks`. The spec uses modern bits per channel conventions; call this out explicitly so a learner is not misled by older bits per pixel material.                                                                                                                                          |
| `sound-representation`     | 1.2.1 sampling rate, bit depth, channels, storage calculations                                                                                                          | Sound bench in `room-signal-vault`, with two clearly separated teaching beats alongside storage. Keep the spec terms: sample, channels, sample rate, bit depth, bit rate, sample quality.                                                                                                            |
| `data-storage-units`       | 1.2.1 base-2 prefixes bit, nibble, byte, KB, MB, GB, TB, PB; data capacity calculations                                                                                 | Capacity ladder in `room-signal-vault`, with two clearly separated teaching beats alongside sound. Base 2 throughout: 1 KB is 1024 bytes.                                                                                                                                                            |
| `data-compression`         | 1.2.1 lossy, lossless, compression ratios and file-size reduction                                                                                                       | `room-archive-loft`. Use the spec's ratio definition and worked examples only where verified.                                                                                                                                                                                                        |

**Spec check.** The teaching order starts with a transistor. The transistor is not in 1.2.1: it appears in 1.1.1 under "learners
should be aware of" (guidance §1.1.1, "Early Transistors:", graph node at L320).
Section 1.2.1 begins at data types and number conversion (L519). The
`switch-to-bit` prologue carries the accurate 1.1.1 reference. The transistor must not be presented as 1.2.1 content, and no
transistor physics may be introduced (`PCK-ACC`, `PCK-DEPTH`, `PCK-EVIDENCE`).

**Further carried spec checks.** Section 1.2.1 L541 to L546 names ASCII and
Unicode but does not state which characters each covers, so the `ŵ` answer key
stays unfixed until confirmed. The L683 to L685 equivalent column conflicts with
the prose chain at L566 to L570 for GB, TB and PB, so use the prose chain only.
No worked shift or overflow numbers exist in the guidance, so teach the concept
and assert no numeric result. Colour depth is bits per channel (L640 to L643).

**Capacity mnemonic.** The pinned ladder string
`Bits and bytes climb in steps of 1024.` stays byte identical. Read alone it
could suggest a byte holds 1024 bits. The accepted glosses resolve it: the
auditor states that a nibble is four bits and a byte is eight, and
`puzzle-climb-the-ladder` states the 1024 multiplier only from the byte upward
with one kilobyte as 1024 bytes. The string is retained as a mnemonic and no
answer key depends on the loose wording. It is byte identical in the accepted
cards.

## 3. Room cluster

Hub and spoke with reconverging gates, no maze. Directions are restricted to
north, south, east, west, up, down, in and out (architecture.md §7). Every gated
exit needs an in-fiction justification and two clues discoverable in room
descriptions, NPC dialogue or item text (N6). Room descriptions are at most two
paragraphs, usually 200 to 300 words unless extra detail is warranted (N8). Room
IDs and aliases are below. Cast and item IDs and aliases are in §4 and
§6.

| Room ID               | Purpose                                                                    | Topic IDs                                             | Exits                                                                                                                                                                                                              |
| --------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `room-relay-dock`     | Entry and hub link, navigation only                                        | navigation only                                       | `west → room-1-2-concourse`; `up → room-switch-gallery`                                                                                                                                                           |
| `room-switch-gallery` | Prologue, transistor as a tiny switch to a bit                             | `switch-to-bit`                                       | `down → room-relay-dock`; `up → room-relay-hall` gated by `master-set`                                                                                                                                             |
| `room-relay-hall`     | START, level start, type bins, master switch, route diagram, duck handover | `data-types`                                          | `down → room-switch-gallery`; `north → room-counting-deck`; `east → room-mark-racks` gated by `counting-done`; `south → room-signal-vault` gated by `marks-done`; `in → room-archive-loft` gated by `signals-done` |
| `room-counting-deck`  | Conversion, binary addition, shifts, overflow                              | `number-conversion`                                   | `south → room-relay-hall`                                                                                                                                                                                          |
| `room-mark-racks`     | Characters and images at a type rack and a mosaic frame                    | `character-representation`, `graphics-representation` | `west → room-relay-hall`                                                                                                                                                                                           |
| `room-signal-vault`   | Sound sampling bench and capacity ladder on one storey                     | `sound-representation`, `data-storage-units`          | `north → room-relay-hall`                                                                                                                                                                                          |
| `room-archive-loft`   | Compression climax gate                                                    | `data-compression`                                    | `out → room-relay-hall`; `west → room-1-2-concourse` gated by `archive-packed`                                                                                                                                     |

The hall carries `data-types`, and sound and storage share `room-signal-vault`
as one storey with two clearly separated teaching beats.

**Room aliases.** Each room has one alias set. No alias collides with any other
card. `room-relay-dock`: relay dock, dock. `room-switch-gallery`: switch gallery,
gallery. `room-relay-hall`: relay hall, hall. `room-counting-deck`: counting deck,
deck. `room-mark-racks`: mark racks, racks. `room-signal-vault`: signal vault,
vault. `room-archive-loft`: archive loft, loft.

Spine: hub → `room-1-2-concourse` (Lexicon Dome, navigation only) →
`room-relay-dock` → `room-switch-gallery` (prologue, first gate `master-set`) →
`room-relay-hall` (start and type hall) → `room-counting-deck` → `room-mark-racks`
→ `room-signal-vault` → `room-archive-loft` (climax gate `archive-packed`) →
`room-1-2-concourse` → hub. No topic, flag or gate in this zone changes.

**Gate clue expectation.** Each gate needs two discoverable clues, for example the
clock key's stamped line plus the engineer's dialogue for the first gate, and the
tally rod marks plus the surveyor's dialogue for the counting gate. Byte identical
clue strings carry into the room and NPC briefs.

**Curation rules.**

- `item-assistance-interface-plaque` is the sign on the teaching port in this
  area's entry room. It is not a ward prop.
- The sound and storage storey uses two clearly separated teaching beats to
  protect N8 and `PCK-LOAD`.
- `item-comic-sans-cartridge` is an expendable joke required by no puzzle. The
  predecessor's comic sans beat binds to it.
- The predecessor hands over the Super(position) Duck in `room-relay-hall` as a
  comedy beat only. Its ID is `item-superposition-duck`, with aliases
  `superposition duck`, `qbit duck` and `super duck`.

**Retired.** All former Switchyard room, item, hazard, hint, quiz, question,
puzzle, actor state and conversation topic IDs are retired with the old cards.

## 4. Resident cast

Eight residents give every teaching beat, quiz and cross room quest one owner.
All eight IDs and aliases are in the accepted cards. Each resident owns one
teaching quiz and one quest.

| Actor ID                  | Aliases                                   | Room                              | Teaching beat and quiz                              | Quest                   |
| ------------------------- | ----------------------------------------- | --------------------------------- | --------------------------------------------------- | ----------------------- |
| `npc-relay-engineer`      | engineer, relay engineer, switch engineer | `room-switch-gallery`             | `switch-to-bit`, `quiz-relay-prologue`              | none, dock has no topic |
| `npc-bin-warden`          | bin warden, type warden                   | `room-relay-hall`                 | `data-types`, `quiz-relay-types`                    | C1 to the gallery       |
| `npc-carry-surveyor`      | surveyor, carry surveyor                  | `room-counting-deck`              | `number-conversion`, `quiz-relay-conversion`        | C2 to the hall          |
| `npc-character-registrar` | character registrar                       | `room-mark-racks`, type rack side | `character-representation`, `quiz-relay-characters` | C3 to the deck          |
| `npc-mosaic-framer`       | framer, mosaic framer                     | `room-mark-racks`, frame side     | `graphics-representation`, `quiz-relay-graphics`    | C4 to the deck          |
| `npc-wave-sampler`        | sampler, wave sampler                     | `room-signal-vault`, bench side   | `sound-representation`, `quiz-relay-sound`          | C5 to the racks         |
| `npc-capacity-auditor`    | auditor, capacity auditor                 | `room-signal-vault`, ladder side  | `data-storage-units`, `quiz-relay-capacity`         | C6 to the racks         |
| `npc-archive-packer`      | packer, bale packer                       | `room-archive-loft`               | `data-compression`, `quiz-relay-compression`        | C7 to the vault         |

Two residents share the mark racks and two share the signal vault. Each has one
live free text teaching target with a distinct fixture and room side, which keeps
the T5 overlap proof clean. Roles, wants, beliefs, relationships, voices and
pinned topic intents are in §7 and at npcs.md §Profile depth.

**Alias collision.** The alias sets above use distinct forms. The short form
`warden` belongs to the Pattern Bureau card and is not reused here.
`npc-bin-warden` uses `bin warden` and `type warden`.
`npc-the-loomwright` in the Programming Constructs area formerly held the bare
alias `registrar`. That alias was moved to `npc-character-registrar` here under
D2 approval after a W7 playtest found that the bare noun reached the Loomwright
and returned mill dialogue. The Loomwright now uses `bureau registrar`, and
`npc-character-registrar` uses both `character registrar` and `registrar`. All
prose refers to these actors by display name or full alias.

`npc-predecessor` is the game wide actor available under bible §4.2. It hands over
the duck in the hall and owns the comic sans beat.

## 5. Selected hazards

Every hazard is telegraphed before it fires, costs one life, returns the player to
`room-relay-hall`, never resets puzzle phase and never offers a hint (H1). The four
hazard IDs are in the accepted cards. `hazard-bit-rot` is the reserved game
wide palette ID.

| Hazard ID               | Theme and place                | Trigger and telegraph                                                                  | Counterplay                                          |
| ----------------------- | ------------------------------ | -------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `hazard-relay-overheat` | Machine faults, switch gallery | On gallery entry without a cooling action. Heat haze off the racks and faster clicks.  | Set the cooling flag with the clock key              |
| `hazard-carry-surge`    | Machine faults, counting deck  | On deck entry without a cleared carry. A stuck lamp drips spare ones into a tray.      | Clear the lamp with the carry token or surveyor beat |
| `hazard-bit-rot`        | Corruption, signal vault       | Reserved palette ID. Flaking labels and a dry smell.                                   | Set the sealing flag with an owning card action      |
| `hazard-glyph-flake`    | Corruption, mark racks         | On using a mark tool before verification. A glyph corner missing and grey dust.        | Verify tiles first, or leave the tool alone          |
| `hazard-detention-bell` | Cartoon school, relay hall     | On using the kept cartridge, once only. A notice calls unauthorised font use a breach. | Avoidable, the cartridge is expendable               |

Machine faults lead because a relay tower runs hot and clicks. Corruption suits
the marked and stored storeys. No unavoidable random quiz hazard is selected.

**Pre-entry counterplay.** Each entry hazard is warned before the threshold and
gives the player a real chance to fix it before entry. Its `when` condition has an
avoidable `has-item` arm as well as its lasting `flag-set` disarm. `has-item` is in
the shared Condition spine at shared-rules.md §3 and an avoidable action satisfies
H1a.

- `hazard-relay-overheat`: the telegraph is in `room-relay-dock`, where
  `item-clock-key` starts. The `when` condition is `not flag-set gallery-cooled`
  AND `not has-item item-clock-key`. Take the key in the dock before going up, or
  use it on the lever to cool the racks.
- `hazard-carry-surge`: the telegraph is beside the north route in
  `room-relay-hall`, where `item-carry-token` starts. The `when` condition is
  `not flag-set counting-done` AND `not has-item item-carry-token`. Take the token
  in the hall before going north, or clear the lamp on the deck.
- `hazard-bit-rot`: the telegraph is beside the lift door in `room-relay-hall` and
  the auditor's line names the sealing rule. `item-capacity-rule` starts in
  `room-mark-racks`, which the player visits before the vault. The `when`
  condition is `not flag-set capacity-sealed` AND `not has-item
item-capacity-rule`. Take the rule on the mark racks before going south to the
  vault, or seal the ladder inside it.

A player who reads the warning and takes the named countermeasure loses no life on
first entry. The two misuse hazards are fully avoidable.

## 6. Puzzles, quizzes and items

**End goal.** The player reaches `room-network-hub` through the loft west port,
which opens only on `archive-packed`. That requires the compression application,
which requires the vault sign off, which requires both signal storey applications,
which requires the mark sign off, which requires both mark storey applications,
which requires the counting application, which requires `master-set`. The duck
handover has no bearing on the goal.

**Puzzle goals.** The nine IDs and their produced flags are in the accepted
cards. Each has two discoverable clues in room, item or role text (N6).

| Puzzle ID                  | Room                 | Goal and blocker                                                                            | Produces          |
| -------------------------- | -------------------- | ------------------------------------------------------------------------------------------- | ----------------- |
| `puzzle-bin-the-values`    | `room-relay-hall`    | Sort five samples into the five type bins; bins unlabelled until the rule card is read      | `type-sorted`     |
| `puzzle-tally-the-carries` | `room-counting-deck` | Work the addition and clear the stray carry; lamp drips spare ones                          | `counting-done`   |
| `puzzle-verify-the-glyphs` | `room-mark-racks`    | Verify tiles before lifting a mark tool; glyph corner missing and grey dust                 | `glyphs-verified` |
| `puzzle-frame-the-mosaic`  | `room-mark-racks`    | Set verified tiles in the frame and name the storage model; frame rejects unverified glyphs | `mosaic-framed`   |
| `puzzle-file-the-marks`    | `room-mark-racks`    | File both results so the storey is signed; form has two empty slots                         | `marks-done`      |
| `puzzle-sample-the-wave`   | `room-signal-vault`  | Take a sample and name the rate effect; wedge not seated                                    | `wave-sampled`    |
| `puzzle-climb-the-ladder`  | `room-signal-vault`  | Climb the base two chain and seal shelves; labels flaking                                   | `capacity-sealed` |
| `puzzle-sign-the-signals`  | `room-signal-vault`  | Sign both results in the ledger; two empty columns                                          | `signals-done`    |
| `puzzle-bale-the-archive`  | `room-archive-loft`  | Bale by a lossless method and state the ratio; press rejects loose files                    | `archive-packed`  |

`master-set` comes from the unscored gallery rehearsal at the master switch lever,
taught by the engineer role. The operating lever is in `room-switch-gallery`, while
the housing and stamped clue line stay in `room-relay-hall`. The rehearsal is
therefore possible before the hall gate it opens.

**Mechanical binding.** Authored flags are written by `targetedUses` rows, which
pair an item with a target in a room and an effect list. Their schema is owned by
[content-toolchain.md §2](../../developer/content-toolchain.md#2-authoring-format).
The `master-set` rehearsal is `use clock key on operating lever` in
`room-switch-gallery`, setting `master-set` and `gallery-cooled` in one unscored
row. The lever, key props, engineer teaching and stamped clue line give the in
world action its clues. No score is awarded.

**PDG and proof.** Layer zero is `bin`. Layer one is `tally`. Layer two is the
siblings `verify glyphs` and `frame mosaic`. Layer three is `file marks`. Layer four
is the siblings `sample wave` and `climb ladder`. Layer five is `sign signals`.
Layer six is `bale archive`. Edges run from each layer to the next, with both
siblings feeding the sign off. Every edge points to a strictly higher layer, so the
graph is acyclic. Every node is reachable from `room-relay-hall` because the root is
in the hall and each layer opens through the gate set by the previous layer.
Sibling prose must never name the other sibling (N7); each sign off may name both
ancestors because both are guaranteed to have happened.

**Teaching and retrieval beats.** One quiz per topic, each issued by a resident
role in the accepted cards.

| Topic                      | Teaching beat                                                               | Quiz ID                  |
| -------------------------- | --------------------------------------------------------------------------- | ------------------------ |
| `switch-to-bit`            | Engineer at the gallery rack, awareness facts only                          | `quiz-relay-prologue`    |
| `data-types`               | Hall resident at the five bins, formal terms with glosses                   | `quiz-relay-types`       |
| `number-conversion`        | Surveyor at the carry lamp, spec examples and conceptual effects            | `quiz-relay-conversion`  |
| `character-representation` | Character registrar at the type rack, sets named without fixing the `ŵ` key | `quiz-relay-characters`  |
| `graphics-representation`  | Mosaic framer at the mosaic frame, bits per channel stated                  | `quiz-relay-graphics`    |
| `sound-representation`     | Sampler at the bench, spec sound terms                                      | `quiz-relay-sound`       |
| `data-storage-units`       | Auditor at the ladder, base two prose chain                                 | `quiz-relay-capacity`    |
| `data-compression`         | Packer at the press, lossy, lossless and ratio definition                   | `quiz-relay-compression` |

The prologue quiz is unscored, costs no life and returns to `room-switch-gallery`,
because the hall is gated by `master-set`. Every other quiz scores 1, has at least
one AO1 and one AO2, explains every answer, uses plausible misconception based
distractors, has no timer and allows unlimited retries with no progress loss (P4,
P5). Question IDs `q-relay-pro-1` to `q-relay-pro-2`, `q-relay-typ-1` to
`q-relay-typ-4`, `q-relay-con-1` to `q-relay-con-4`, `q-relay-cha-1` to
`q-relay-cha-4`, `q-relay-gra-1` to `q-relay-gra-4`, `q-relay-sou-1` to
`q-relay-sou-4`, `q-relay-cap-1` to `q-relay-cap-4` and `q-relay-com-1` to
`q-relay-com-5` are in the accepted cards. `q-relay-cha-4` is a spec backed
question asking which data type holds a single number, letter or symbol (L587);
No ŵ membership key is asserted.

**Quiz ownership.** Each quiz carries one `topicId` and one score, so the
storeys have separate quizzes. Quizzes start from resident actors.

**Hazard ownership.** The gallery lever and clock key cool the gallery. The surveyor
beat and carry token clear the lamp. The auditor and capacity rule seal the vault.
The registrar verification and stamp pad disarm the glyph flake. The detention bell
is avoided because the cartridge is expendable and required by no puzzle.

**Items and fixtures.** The following IDs and
aliases are ratified. Fixture led actions set flags. Roles teach and own clue
strings, and no flag depends on a free text answer.

| ID                        | Aliases                                   | Portable | Starts                             |
| ------------------------- | ----------------------------------------- | -------- | ---------------------------------- |
| `item-clock-key`          | clock key, winding key                    | true     | `room-relay-dock`, on the bench    |
| `item-carry-token`        | carry token, spare-one token              | true     | `room-relay-hall`, bench           |
| `item-stamp-pad`          | stamp pad, ink pad                        | true     | `room-mark-racks`, registrar desk  |
| `item-tone-wedge`         | tone wedge, sampling wedge                | true     | `room-signal-vault`, sound bench   |
| `item-capacity-rule`      | capacity rule, base-two rule              | true     | `room-mark-racks`, rack end        |
| `item-bale-cord`          | bale cord, baling cord                    | true     | `room-archive-loft`, by the press  |
| `item-type-legend`        | type legend, bin legend                   | true     | `room-relay-hall`, with the warden |
| `item-glyph-tile`         | glyph tile, character tile                | true     | `room-mark-racks`, tile tray       |
| `item-superposition-duck` | superposition duck, qbit duck, super duck | true     | `room-relay-hall`, predecessor     |

Fixed fixtures are room scenery with their own IDs and aliases, each
`portable: false`: `item-master-switch-lever` (operating lever, master lever) in
the gallery, `item-switch-housing` (switch housing, stamped housing) in the hall,
`item-bin-rack` (bin rack, type bins) in the hall, `item-carry-lamp` (carry lamp,
spare-one lamp) on the deck, `item-tally-rod` (tally rod, marked rod) on the deck,
`item-mosaic-frame` (mosaic frame, picture frame) on the racks, `item-mark-file`
(mark file, two-slot form) on the racks, `item-sound-bench` (sound bench, sampling
bench) in the vault, `item-capacity-ladder` (capacity ladder, shelf ladder) in the
vault, `item-signal-ledger` (signal ledger, two-column ledger) in the vault and
`item-bale-press` (bale press, baling press) in the loft. The IDs
`item-comic-sans-cartridge` and `item-assistance-interface-plaque` are in the
accepted cards.

**Super(position) Duck.** `item-superposition-duck` is ratified.
Display name Super(position) Duck, portable, starts with `npc-predecessor` in
`room-relay-hall` and is handed over as a comedy beat. Its description is the
bible §12 wording: a small yellow rubber duck that has never settled on a single
pond, sits on the bench and in your hand at the same time, squeaks before you
squeeze it, with a paper tag reading QBIT and 0 and 1 on the same line. It carries
a top level `collection: duck` and no course fact. It is never taught, quizzed,
hinted, scored, gated or used as coverage evidence. Qubit and superposition stay
outside assessable Unit 1 content, and the Boolean duck teaching beat remains a
drawing in predecessor dialogue rather than a physical prop.

**Flag producer map.** `master-set` comes from an
unscored rehearsal at the gallery lever. `gallery-cooled` is a disarm flag,
set by the clock key at the lever. `counting-done`, `glyphs-verified` and
`capacity-sealed` double as the other three disarms. The detention bell has no
flag because the cartridge is expendable.

| Flag              | Action                                                         | Owning card                    |
| ----------------- | -------------------------------------------------------------- | ------------------------------ |
| `master-set`      | `use clock key on operating lever` unscored rehearsal          | clock key on gallery lever     |
| `gallery-cooled`  | `use clock key on operating lever`                             | clock key on lever fixture     |
| `type-sorted`     | use the legend at the type bins so the five samples are sorted | hall bin rack fixture          |
| `counting-done`   | `use carry token on carry lamp`                                | deck lamp fixture and surveyor |
| `glyphs-verified` | `use stamp pad on glyph tile`                                  | racks glyph tile and registrar |
| `mosaic-framed`   | `use glyph tile on mosaic frame`                               | racks frame fixture            |
| `marks-done`      | `use mark file` when both mark siblings hold                   | racks file fixture and framer  |
| `wave-sampled`    | `use tone wedge on sound bench`                                | vault bench fixture            |
| `capacity-sealed` | `use capacity rule on capacity ladder`                         | vault ladder and auditor       |
| `signals-done`    | `use signal ledger` when both vault siblings hold              | vault ledger and auditor       |
| `archive-packed`  | `use bale cord on bale press`                                  | loft press and packer          |

**Byte identical clue strings.** These strings are pinned. Each appears in its
room or item text and in `authoring.clues` or `authoring.telegraph`, with no
semicolon, hyphen or dash (H1, N6).

- `type-sorted`: type legend `The legend names five kinds. Match each sample to
its kind.` Warden line: `A switch is a Boolean, a whole number is an integer.
Right bin, right sample.`
- `master-set`: `SET EVERY SWITCH, THEN TAKE THE UP STAIR.` on the switch housing.
  Engineer line: `Use the winding key on the operating lever once to rehearse. The tick counts even when
nothing is scored.`
- `counting-done`: tally rod `Marks run in threes. A carried one joins the next
column.` Surveyor line: `Clear the lamp first. It keeps dripping spare ones
until you do.`
- `glyphs-verified`: glyph tile `A glyph corner missing and grey dust.` Registrar
  line: `Verify a tile before you lift a tool. The dust gets into everything.`
- `mosaic-framed`: frame `The frame has two empty slots and refuses a chipped
glyph.` Framer line: `A vector outline scales. A raster grid holds its pixels.`
- `marks-done`: mark file `Two empty slots wait for two results.` Framer line:
  `Put both results in the two slots. The south arch opens on its own. There is no signing to do.`
- `wave-sampled`: bench `The wedges are loose. A sample taken without one drifts.`
  Sampler line: `Seat the wedge before you take a sample. The rate is the point.`
- `capacity-sealed`: ladder `Labels flake on the upper shelves. Bits and bytes
climb in steps of 1024.` Auditor line: `Seal the shelves with the rule. Bit rot
only gets in where a label is missing.`
- `signals-done`: ledger `Two empty columns wait for two signatures.` Auditor
  line: `Write both results in the two columns. The lift door opens on its own. There is no signing to do.`
- `archive-packed`: press `The press rejects loose files. Tie them first.` Packer
  line: `Bale by a method that keeps the file usable and state the ratio. The
press will not guess for you.`
- Hazard telegraphs: gallery and dock `Heat haze off the racks and faster
clicks.` Deck `A stuck lamp drips spare ones into a tray.` Racks `A glyph
corner missing and grey dust.` Vault `Flaking labels and a dry smell.` Hall and
  cartridge `A notice calls unauthorised font use a breach.`

**Seven cross room quests.** Each asks
a resident to send the player to an earlier room for a canonical action on a
registered tool and fixture. Each produces an action flag that the receiving
puzzle requires. Every destination is an ancestor of the asker, so no trip opens
a gate needed to reach its own destination.

| Quest | Asker               | Destination           | Action                                         | Produces                | Receiving puzzle           | Concept link                                |
| ----- | ------------------- | --------------------- | ---------------------------------------------- | ----------------------- | -------------------------- | ------------------------------------------- |
| C1    | bin warden          | `room-switch-gallery` | `use boolean type tag on training bit switch`  | `boolean-bit-linked`    | `puzzle-bin-the-values`    | transistor switch to Boolean bin            |
| C2    | carry surveyor      | `room-relay-hall`     | `use integer type tag on type bins`            | `integer-binary-linked` | `puzzle-tally-the-carries` | integer types to binary addition            |
| C3    | character registrar | `room-counting-deck`  | `use character code slip on tally rod`         | `character-code-binary` | `puzzle-verify-the-glyphs` | binary values to character codes            |
| C4    | mosaic framer       | `room-counting-deck`  | `use colour code chip on tally rod`            | `pixel-colour-binary`   | `puzzle-frame-the-mosaic`  | binary values to pixel colour               |
| C5    | wave sampler        | `room-mark-racks`     | `use depth comparison card on glyph tile`      | `bit-depth-sound-image` | `puzzle-sample-the-wave`   | pixel bit depth to sound bit depth          |
| C6    | capacity auditor    | `room-mark-racks`     | `use capacity comparison slip on mosaic frame` | `storage-units-image`   | `puzzle-climb-the-ladder`  | image storage calculation to capacity chain |
| C7    | archive packer      | `room-signal-vault`   | `use ratio measure on capacity ladder`         | `ratio-size-units`      | `puzzle-bale-the-archive`  | storage units to compression ratio          |

The eight quest tools and fixtures, with ratified IDs and aliases, are `item-boolean-type-tag` (boolean type tag, true false tag) in the hall,
`item-training-bit-switch` (training bit switch, practice switch) in the gallery,
`item-integer-type-tag` (integer type tag, whole number tag) on the deck,
`item-character-code-slip` (character code slip, code slip) on the racks,
`item-colour-code-chip` (colour code chip, pixel chip) on the racks,
`item-depth-comparison-card` (depth comparison card, sample depth card) in the
vault, `item-capacity-comparison-slip` (capacity comparison slip, unit slip) in the
vault and `item-ratio-measure` (ratio measure, compression measure) in the loft.
Each tool is portable and starts with the asking resident. Each destination
fixture is the ratified fixture named in the action. Receiving puzzle
prose names only ancestor plot points (N7), and each requirement has a clue
in the asker dialogue and the destination fixture text, byte identical (N6).
C1 and C2 are one hop on the natural path. C3 and C4 share one racks to deck trip.
C5 and C6 share one vault to racks trip. C7 is one loft to vault trip. No gate is
crossed twice.

- **Hint ladders.** Each puzzle goal has a ladder. Its levels set what each
  reveals and what it must not give away, and the stuckness that unlocks it. The
  ladders are in §8.

## 7. Resident profiles

Contrasting temperaments are used. No two residents share a comic
type, which gives A1 its strongest cover test across eight actors. All profiles
are at npcs.md §Profile depth. The writer implements them in the actor
`authoring.role`, `motivation`, `relationship`, `voice` and `voiceSamples` fields
and completes each non default topic's D6 plan from the pinned intent below. Each
actor owns at most one recurring phrase. Course fact guardrails from §2 hold for
every actor. Accent before the fact, presence not labels and the harm floor bind
all dialogue. Barbs aim at objects, the situation or the pupil's cartoon avatar,
never at the reader or at Welsh language and culture.

**`npc-relay-engineer`**, engineer, gallery. A brash sarcastic mechanic who runs
the rehearsal and the tick. Without them `master-set` never lands and the tower
cannot advance. They answer to no one and say so. They want the lever worked so
the log closes, and would trade a rare compliment for one clean tick. They
believe a switch you will not touch is a switch you do not understand. Their
relationship is with `npc-predecessor`, whose duck hiding annoys them. The
predecessor wants a hiding place behind the lever, the engineer wants it clear.
Voice is brash, rude and wittily sarcastic, delivered straight, with a short
barbed setup before a plain technical sentence. They never say that the tick is
an audit, that the rehearsal is scored, or that a transistor has moving parts at
switch scale. Sample line: `Marvellous. Another one who thinks a switch is just
a switch. Use the winding key on the operating lever once to rehearse. The tick counts even when nothing is
scored.` Recurring phrase: `Marvellous.` Pinned intents: teaching `switch-to-bit`
gets the awareness idea across. The quiz handoff offers the free unscored check
and returns to `room-switch-gallery`. The lever clue topic points at the
rehearsal with the §6 byte identical string. No quest.

**`npc-bin-warden`**, bin warden, hall. A warm motherly keeper of the five bins
who fusses over every sample. Without them the first gate has no standard. They
answer to the pupils rather than the tape. They want every sample safe in the
right box and would trade a biscuit for a correct answer. They believe a value
needs a type the way a child needs a coat. Their relationship is with
`npc-carry-surveyor`, whose ladder they mistrust. The warden wants typed samples,
the surveyor wants integer confirmation, and they care while saying the
opposite. Voice is warm, compassionate, firm, with small accurate Welsh
endearments that are never a joke target. They never say an integer and a real
are the same, that a string is one letter, or that the AI designed the bins.
Sample line: `Let us pop it in the right box. A switch is a Boolean, love. Right
bin, right sample.` Recurring phrase: `Right bin, right sample.` Pinned intents:
teaching `data-types` covers the five types and their use. The quiz handoff
returns to `room-relay-hall` with progress intact. Quest C1 sends the player to
the gallery to link the switch to the Boolean bin. The legend clue topic points
at the §6 byte identical string.

**`npc-carry-surveyor`**, surveyor, counting deck. An overconfident surveyor who
declares every carry easy while the lamp leaks spare ones. Without them the
counting gate stalls. They answer to the tally rod. They want to be proved right
about the carry and would trade their swagger for a lamp that stops dripping.
They believe a carry is obvious until it is not, and that muddling through is
nearly understanding. Their relationship is with the bin warden, who waits for
a tidy result. The surveyor wants the integer crate confirmed, the warden wants
the finished sum. Voice is breezy, over certain, occasionally caught out, with
one confident sentence then the correction. They never give a shift or overflow
number, never call guessing a method, and never call the lamp an AI device.
Sample line: `Easy. It is just a carry. Clear the lamp first. It keeps dripping
spare ones until you do.` Recurring phrase: `It is just a carry.` Pinned intents:
teaching `number-conversion` covers conversion, addition and the ideas of shift,
overflow and underflow with no invented result. The quiz handoff returns to the
level start. Quest C2 sends the player to the hall to link integer types to
binary addition. The lamp clue topic points at the §6 byte identical string.

**`npc-character-registrar`**, character registrar, type rack side of `room-mark-racks`. A
registrar who presents warmth but is barbed underneath, filing every character
tile. Without them no mark is coded and the storey cannot be signed. They want
every mark numbered and every form neat, and would trade a faint compliment for
a tile that passes. They believe order is kindness and untidiness is a flaw in
the record. Their relationship is with the mosaic framer, whom they charm and
needle in one breath. The registrar wants verified tiles, the framer wants a
frame that stops rejecting glyphs. Voice has a sweet surface and one plain
barbed clause underneath, never a qualification built in two parts, with at
most one faint or backhanded compliment per response. They never say which
characters each standard set covers, never fix the `ŵ` tile, and never call the
AI's form authoritative. Sample line: `Lovely. Another mark to file. Every mark
gets a number.` Recurring phrase: `Lovely.` Pinned intents: teaching
`character-representation` explains storage of characters and standardised sets
without fixing membership. The quiz handoff returns to the level start. Quest C3 sends the player to the deck to link binary values
to character codes. The glyph tile clue topic points at the §6 byte identical
string.

**`npc-mosaic-framer`**, framer, frame side of `room-mark-racks`. A precious
perfectionist who apologises to the frame and sets verified tiles. Without them
the mark storey has no image result and `marks-done` cannot be filed. They want
a flawless setting and both results filed, and would trade a plain note about
vectors for a tile that does not chip. They believe an image deserves care in
how it is stored. Their relationship is with the registrar, whose tiles they
both need and criticise. The framer wants clean tiles, the registrar wants the
frame to behave. Voice is fussy and apologetic to objects, precise about pixels
and channels, always respectful to the pupil, with a plain gloss before the
term. They never say colour depth means bits per pixel under this specification,
never say raster scales without loss, and never treat an AI quality score as
real. Sample line: `Forgive the frame. A vector outline scales. A raster grid
holds its pixels.` Recurring phrase: `Forgive the frame.` Pinned intents:
teaching `graphics-representation` covers vector and raster, resolution, bit
depth, colour depth in bits per channel and the storage calculation. The quiz
handoff returns to the level start. Quest C4 sends the player to the deck to
link binary values to pixel colour. The frame and mark file clue topics point
at the two §6 byte identical strings.

**`npc-wave-sampler`**, sampler, bench side of `room-signal-vault`. A flat
unflappable sampler who says almost nothing and takes a precise sample. Without
them the sound result is missing and the vault cannot be signed. They answer to
the bench. They want a clean sample and the rate named correctly, and would
trade a rare full sentence for a wedge that stays seated. They believe a
measurement is either right or it is noise. Their relationship is with the
capacity auditor. The sampler wants sealed shelves, the auditor wants a signed
sample entry, and they communicate in clipped notes. Voice is deadpan, minimal
and monotone, one short clause where others make a speech, with each spec term
named once and glossed. They never say bit rate equals bit depth, never say a
higher rate is free, and never say the wedge can be skipped. Sample line:
`Noted. Seat the wedge before you take a sample. The rate is the point.`
Recurring phrase: `Noted.` Pinned intents: teaching `sound-representation`
covers sampling, channels, sample rate, bit depth, bit rate, sample quality and
the storage calculation. The quiz handoff returns to the level start. Quest C5
sends the player to the racks to link pixel bit depth to sound bit depth. The
bench clue topic points at the §6 byte identical string.

**`npc-capacity-auditor`**, auditor, ladder side of `room-signal-vault`. A smug
self satisfied auditor who has checked every label and seals the shelves.
Without them capacity is unsigned and the vault gate stays shut. They answer to
the ladder. They want two signed columns and no missing labels, and would trade
a rare admission of error for a sealed shelf. They believe being right is a form
of diligence and diligence a form of loyalty. Their relationship is with the
sampler, whose entry they want to sign while the sampler wants the shelves
sealed. Voice is confident, clipped and faintly gloating over a correct total,
distinct from the retired stack keeper by self assurance. They never say a
gigabyte is 1000 megabytes, never treat the broken equivalent column as right,
and never say bit rot comes from the AI. Sample line: `I already checked. Seal
the shelves with the rule. Bit rot only gets in where a label is missing.`
Recurring phrase: `I already checked.` Pinned intents: teaching
`data-storage-units` covers the base 2 chain and capacity calculation from the
prose chain only. The quiz handoff returns to the level start. Quest C6 sends
the player to the racks to link image storage calculation to the capacity chain.
The ladder and ledger clue topics point at the two §6 byte identical strings.

**`npc-archive-packer`**, packer, `room-archive-loft`. A gloomy packer who
expects every bale to fail and still ties it correctly. Without them the final
gate to the hub stays shut. They answer to the press. They want a file that
survives unpacking and would trade a rare hope for an accurate ratio. They
believe smaller is only good if the thing is still usable. Their relationship is
with the capacity auditor below, whose units they need while the auditor expects
them to round. Voice is gloomy and dry, with comic pessimism aimed at the
situation and objects, never at the pupil's ability, and one accurate Welsh
turn of phrase in passing. They never say lossy keeps everything, never say the
ratio is compressed size over original size, and never say the press will choose
a method. Sample line: `It will never fit. Bale by a method that keeps the file
usable and state the ratio. The press will not guess for you.` Recurring phrase:
`It will never fit.` Pinned intents: teaching `data-compression` covers lossy,
lossless, ratio and file size reduction. The quiz handoff returns to the level
start. Quest C7 sends the player to the vault to link storage units to
compression ratio. The press clue topic points at the §6 byte identical string.

**`npc-predecessor`**, game wide actor. The friendly
trapped pupil and keeper of the teacher's ducks. In this area they hand over the
Super(position) Duck in the hall and own the comic sans beat. Without them there
is no ally and no witness to the hoard. They want someone out and an ear for
ducks, and would trade a hint for attention. They believe the AI can be
understood and that duck collectors notice what machines miss. Their
relationship is with the AI, which made and discarded them. The AI calls them a
failed data point. The predecessor resents and understands it in equal measure,
and the engineer remains an old ally. Voice is faltering, cheeky, duck obsessed,
with a few corrupted phrases, warm to duck people. They never say qubit or
superposition is assessable content, never say the duck carries a course fact,
and never say the AI knows about the hoard. Sample line: `Ah, there you are. I
saved this one. It has never settled on a single pond. Duck, definitely duck.`
Recurring phrase: `Duck, definitely duck.` Pinned intents: the duck handover
delivers `item-superposition-duck` as a delighted comedy beat scoped to
`room-relay-hall`, with no lesson, score, gate or coverage claim. The comic sans
beat treats the cartridge as an in fiction cursed prop in prose only. The catch
all answers unmatched input in character and never promises a room scoped topic
from a global scope.

**T5 proof.** Each teaching resident owns exactly one live non default teaching
`ask` or `tell` target. Quiz handoffs, quest invitations and clue topics are
keyword or object addressed and do not compete for general free text. The
engineer, warden, surveyor and packer occupy single rooms. The registrar and
framer are distinct actors on the type rack and frame sides of `room-mark-racks`,
and the sampler and auditor are distinct actors on the bench and ladder sides of
`room-signal-vault`, so actor binding plus room side keeps one live teaching
target per actor. Each catch all carries its actor's scope. The predecessor is
the sole game wide actor, and its global catch all advertises only globally
reachable vocabulary, so it never promises the hall scoped duck topic or any
room scoped quiz.

## 8. Hint ladders

Quest ladders have four differentiated rungs. All candidate
hint IDs below are ratified. The seven puzzles that carry a
cross room quest get four rungs with a dedicated concept link rung at level 3.
The two sign offs get three rungs because they carry no cross room quest and
so need no dedicated concept link rung at level 3. A player stalls on a sign
off when one of its two sibling actions is still missing, as the corrected Rung
shape note below records.
Every level opens with one concrete beat before the payload, the confirmed flair
before the fact pattern, and no level names an answer string, a command or the
whole cross room trip (H2, N7, N10).

**Unlocks and delivery.** Level 1 on a quest ladder uses an `any` of
`counter-at-least turns-since:<puzzleId> value 0` and
`counter-at-least failed-attempts:<quizId> value 2`, so a player stalled before
the puzzle activates can still get help. This shape is in the shared Condition
spine at shared-rules.md §3. Later rungs unlock on
`counter-at-least hints-shown:<sequence id> value N`, where N increases by one
per rung. Levels have no IDs in the schema, only a `level` number. Sign off level 1
uses `turns-since` only. `autoOfferAfter` is 12 on quest ladders and 10 on sign
offs, and `cooldownTurns` is 2 everywhere. No `scorePenalty` is set (P6). The
two quiz IDs used in the hall and on the deck are `quiz-relay-types` and
`quiz-relay-conversion`, one for each storey resident.

| Puzzle                     | Hint ID prefix       | Rungs | Deliverer                 |
| -------------------------- | -------------------- | ----- | ------------------------- |
| `puzzle-bin-the-values`    | `hint-bin-values`    | 4     | `npc-bin-warden`          |
| `puzzle-tally-the-carries` | `hint-tally-carries` | 4     | `npc-carry-surveyor`      |
| `puzzle-verify-the-glyphs` | `hint-verify-glyphs` | 4     | `npc-character-registrar` |
| `puzzle-frame-the-mosaic`  | `hint-frame-mosaic`  | 4     | `npc-mosaic-framer`       |
| `puzzle-file-the-marks`    | `hint-file-marks`    | 3     | `npc-mosaic-framer`       |
| `puzzle-sample-the-wave`   | `hint-sample-wave`   | 4     | `npc-wave-sampler`        |
| `puzzle-climb-the-ladder`  | `hint-climb-ladder`  | 4     | `npc-capacity-auditor`    |
| `puzzle-sign-the-signals`  | `hint-sign-signals`  | 3     | `npc-capacity-auditor`    |
| `puzzle-bale-the-archive`  | `hint-bale-archive`  | 4     | `npc-archive-packer`      |

Each prefix runs from level 1 to the rung count above, so the full ratified set
is `hint-bin-values-1` to `hint-bin-values-4`, `hint-tally-carries-1` to
`hint-tally-carries-4`, `hint-verify-glyphs-1` to `hint-verify-glyphs-4`,
`hint-frame-mosaic-1` to `hint-frame-mosaic-4`, `hint-file-marks-1` to
`hint-file-marks-3`, `hint-sample-wave-1` to `hint-sample-wave-4`,
`hint-climb-ladder-1` to `hint-climb-ladder-4`, `hint-sign-signals-1` to
`hint-sign-signals-3` and `hint-bale-archive-1` to `hint-bale-archive-4`.
The engineer and the predecessor deliver no ladder. The Super(position) Duck
is absent from every ladder.

**Rung shape.** Level 1 points at the two pinned N6 surfaces, the fixture text
and the resident line, and never quotes a byte identical string. Level 2 gives
the connection between known clues. Level 3 on a quest ladder names only the
ancestor room and the topic link, then asks the player to work out what the
tool is for, without naming the fixture or the action. Level 4 gives a
procedure that still leaves the answer to the player. The two sign off ladders
point at the two real sibling actions, because a player stalls on them when one
of those actions is still missing. They name no manual filing or signing action,
and they agree with the reworded no signing clue strings in §6. No ladder fixes ASCII
or Unicode membership, fixes the `ŵ` key, gives a shift or overflow number,
states a bits per pixel figure, uses a 1000 based unit, inverts the compression
ratio or carries a duck fact. Each ladder keeps its deliverer's §7 temperament
and truths never said, with its recurring phrase at most once.

**Fairness note.** Clue access stays with the pinned N6 surfaces. The `any`
unlock covers a player stalled before puzzle activation. A wrong quiz answer
should produce a changed hypothesis on the next attempt (difficulty-and-fairness.md
§2.7). W7 must record the hint level required and whether the next attempt
changed, and must confirm that `autoOfferAfter` is genuine stuck evidence and
level 3 is not redundant (difficulty-and-fairness.md §4).

## 9. Welsh references

The Unicode tile bearing
`ŵ` remains a possible subtle reference in `room-mark-racks`, subject to the spec
check in §2, and must never displace a formal technical term or become a joke
target (narrative-principles.md §10). Further touches follow the resident profiles
in §7.

## 10. Zone constraints

1. Room, hazard, puzzle, quiz, question, cast, item, fixture, flag and duck IDs
   are those in §§3 to 8 and the accepted cards.
2. The hub's east socket targets `room-1-2-concourse`, the Lexicon Dome. Its
   ungated east exit targets `room-relay-dock`. The hub has four live exits,
   recorded in the network hub room card, the V4 trace and the coverage map.
3. The mark racks carry a spare `ŵ` tile with no set name. No quiz question or
   hint fixes character set membership.
4. Byte identical clue strings are pinned in §6 and carried into the room and NPC
   cards (N6).
5. The sound and storage beats are separated to protect N8 and `PCK-LOAD`.
6. `item-superposition-duck` carries its aliases in §6, has no course facts and
   is distinct from the Boolean duck teaching beat.
7. Each teaching topic has its own quiz with one `topicId` and one score. Quizzes
   start from resident actors. The master switch operating lever is in the
   gallery.
8. Seven cross room quests run one per teaching resident, with all destinations
   ancestors of the asker.
9. The fixture led producers and the seven quests are authored in the accepted
   cards.
10. The type bins clue string is pinned in §6.
11. Hint ladders open on the `any` unlock and use the IDs in §8. The counter
    activation and `autoOfferAfter` thresholds are in the hint cards.
