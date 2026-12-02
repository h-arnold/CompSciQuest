# Coverage map

This file is the readable mapping from the GCSE Computer Science Unit 1
specification to game content, together with explicitly non-assessed onboarding
entries. Coverage facts — status, evidence, room IDs and score budgets — are
authored in `docs/content/spec-topics.yaml`, which is the authority; each
`## Topic: <id>` heading with an entry there mirrors that entry.
`ai-ethics-and-implications` is a framing-only heading with no
`spec-topics.yaml` record yet. The separate coverage
graph built from `docs/` (indexed at `docs/graphify-out/graph.json`) includes
this file and the source PDF; it is **evidence** for these mappings, not proof
that a topic is covered.
See [Two separate graphs](../../AGENTS.md#two-separate-graphs) in the root
`AGENTS.md` for the two graphs and their build rules.

Source material: `docs/exam-specs/gcse-unit-1-computer-science.pdf`; text
extraction at `docs/exam-specs/wjec-unit1.md` (line numbers cited below).

## Conventions

- Use one `## Topic: <id>` heading per `spec-topics.yaml` entry, including
  explicitly non-assessed onboarding topics; keep status, evidence, room IDs and
  score budgets in step with that entry.
- ID prefixes follow the fixed set in
  [`contentIds.ts`](../../tools/content/gates/contentIds.ts) (D2); `content-ids`
  enforces unique IDs and globally unique aliases over all cards. IDs and aliases
  come from the briefs and approved cards.
- Cite the PDF section/page and the code path/symbol. An empty field means
  "not mapped yet", not "covered".
- Status is one of `not started`, `in progress`, `covered`. Record evidence.
- Coverage eligibility and the teaching, retrieval and application evidence
  rules belong to
  [content-bible.md §7](../content/content-bible.md#7-topic-index) (P2, V3).
- Code locations name the generated modules under `src/content/authored/`;
  [content-toolchain.md §5](../developer/content-toolchain.md#5-generation) owns
  their production.
- Topic entries follow the `SpecTopic` contract in
  [content-toolchain.md §2](../developer/content-toolchain.md#2-authoring-format).

## Topic: switch-to-bit

- Spec reference: 1.1.1 Components, "learners should be aware of" — historical
  development from early transistors to modern microprocessors
  (`wjec-unit1.md` L318–325, "Early Transistors" / "Integrated Circuits").
- Game content / room ID: `room-switch-gallery`, `quiz-relay-prologue`,
  `topic-engineer-switch-lesson`.
- Code location: `src/content/authored/rooms.ts` (`room-switch-gallery`);
  `src/content/authored/quizzes.ts` (`quiz-relay-prologue`).
- Status: covered
- Evidence / notes: Teaching at awareness depth in the gallery and on the hall
  housing. Retrieval in `quiz-relay-prologue` (`q-relay-pro-1` and
  `q-relay-pro-2`), unscored with no life loss. No transistor physics, thresholds
  or truth tables. `maxScore 0` so it is not double scored against the parked
  `hardware-ethics-and-history` topic.

## Topic: data-types

- Spec reference: 1.2.1 — appropriate use and characteristics of Boolean,
  character, integer, real and string (`wjec-unit1.md` L525–532; table L584–590).
- Game content / room ID: `room-relay-hall` type bins, `quiz-relay-types`,
  `puzzle-bin-the-values`, `hint-bin-values`.
- Code location: `src/content/authored/rooms.ts` (`room-relay-hall`);
  `src/content/authored/quizzes.ts` (`quiz-relay-types`);
  `src/content/authored/puzzles.ts` (`puzzle-bin-the-values`).
- Status: covered
- Evidence / notes: Teaching in the five bins with `item-type-legend` and the
  bin warden's lesson. Retrieval in `quiz-relay-types` (`q-relay-typ-1` to
  `q-relay-typ-4`). Application in `puzzle-bin-the-values` after the legend sort
  sets `type-sorted` and the Boolean quest link sets `boolean-bit-linked`.

## Topic: number-conversion

- Spec reference: 1.2.1 — convert between denary, binary and hexadecimal; binary
  addition; arithmetic shifts and their effect; overflow and underflow
  (`wjec-unit1.md` L534–539; worked examples L592–615; glossary shift/overflow).
- Game content / room ID: `room-counting-deck`, `quiz-relay-conversion`,
  `puzzle-tally-the-carries`, `hint-tally-carries`.
- Code location: `src/content/authored/rooms.ts` (`room-counting-deck`);
  `src/content/authored/quizzes.ts` (`quiz-relay-conversion`);
  `src/content/authored/puzzles.ts` (`puzzle-tally-the-carries`).
- Status: covered
- Evidence / notes: Teaching at the carry lamp and tally rod with the surveyor's
  conversion lesson. Retrieval in `quiz-relay-conversion` (`q-relay-con-1` to
  `q-relay-con-4`). Application in `puzzle-tally-the-carries` after
  `counting-done` and `integer-binary-linked`. Shift, overflow and underflow
  stay qualitative, with underflow glossed from the glossary and no invented
  numeric result.

## Topic: character-representation

- Spec reference: 1.2.1 — digital storage of characters; standardised character
  sets including Unicode and ASCII (`wjec-unit1.md` L541–546).
- Game content / room ID: `room-mark-racks`, `quiz-relay-characters`,
  `puzzle-verify-the-glyphs`, `puzzle-file-the-marks`.
- Code location: `src/content/authored/rooms.ts` (`room-mark-racks`);
  `src/content/authored/quizzes.ts` (`quiz-relay-characters`);
  `src/content/authored/puzzles.ts` (`puzzle-verify-the-glyphs`,
  `puzzle-file-the-marks`).
- Status: covered
- Evidence / notes: Teaching at the glyph tile with the registrar.
  Retrieval in `quiz-relay-characters` (`q-relay-cha-1` to `q-relay-cha-4`),
  including the character data type question backed by L587. Application in
  `puzzle-verify-the-glyphs` and the `puzzle-file-the-marks` sign off writing
  `marks-done`. No set membership and no `ŵ` key is fixed.

## Topic: graphics-representation

- Spec reference: 1.2.1 — digital storage of graphics; effect of resolution, bit
  depth and colour depth on quality; storage calculations (`wjec-unit1.md`
  L548–552; worked image example L637–657; bits per channel L640–643).
- Game content / room ID: `room-mark-racks`, `quiz-relay-graphics`,
  `puzzle-frame-the-mosaic`.
- Code location: `src/content/authored/rooms.ts` (`room-mark-racks`);
  `src/content/authored/quizzes.ts` (`quiz-relay-graphics`);
  `src/content/authored/puzzles.ts` (`puzzle-frame-the-mosaic`).
- Status: covered
- Evidence / notes: Teaching at the mosaic frame with the framer, including a
  plain gloss of red, green and blue channels and colour depth in bits per
  channel. Retrieval in `quiz-relay-graphics` (`q-relay-gra-1` to
  `q-relay-gra-4`). Application in `puzzle-frame-the-mosaic` after
  `mosaic-framed` and `pixel-colour-binary`. No bits per pixel figure appears.

## Topic: sound-representation

- Spec reference: 1.2.1 — digital storage of sound; sampling-rate effect on
  quality; storage calculations (`wjec-unit1.md` L554–558; sample definition and
  bit-rate rule L657–670; worked stereo example L670–672).
- Game content / room ID: `room-signal-vault`, `quiz-relay-sound`,
  `puzzle-sample-the-wave`, `puzzle-sign-the-signals`.
- Code location: `src/content/authored/rooms.ts` (`room-signal-vault`);
  `src/content/authored/quizzes.ts` (`quiz-relay-sound`);
  `src/content/authored/puzzles.ts` (`puzzle-sample-the-wave`,
  `puzzle-sign-the-signals`).
- Status: covered
- Evidence / notes: Teaching at the sound bench with the sampler, covering the
  sample definition, sample rate and bit depth. Retrieval in `quiz-relay-sound`
  (`q-relay-sou-1` to `q-relay-sou-4`). Application in
  `puzzle-sample-the-wave` and the `puzzle-sign-the-signals` sign off writing
  `signals-done`. No Nyquist, aliasing or codec internals appear.

## Topic: data-storage-units

- Spec reference: 1.2.1 — relationship between base-2 prefixes bit, nibble, byte,
  KB, MB, GB, TB, PB; data capacity calculations (`wjec-unit1.md` L560–571;
  1 KB = 1,024 bytes at L566).
- Game content / room ID: `room-signal-vault`, `quiz-relay-capacity`,
  `puzzle-climb-the-ladder`.
- Code location: `src/content/authored/rooms.ts` (`room-signal-vault`);
  `src/content/authored/quizzes.ts` (`quiz-relay-capacity`);
  `src/content/authored/puzzles.ts` (`puzzle-climb-the-ladder`).
- Status: covered
- Evidence / notes: Teaching at the capacity ladder with the auditor, using the
  base 2 prose chain with 1 KB as 1,024 bytes. Retrieval in
  `quiz-relay-capacity` (`q-relay-cap-1` to `q-relay-cap-4`). Application in
  `puzzle-climb-the-ladder`. The 1024 multiplier is stated from the byte upward
  only, with no 1000 based figure.

## Topic: data-compression

- Spec reference: 1.2.1 — principles of data compression, lossy and lossless;
  compression ratios and file-size reduction (`wjec-unit1.md` L573–578; worked
  ratios L696–700; lossless definition L694).
- Game content / room ID: `room-archive-loft`, `quiz-relay-compression`,
  `puzzle-bale-the-archive`.
- Code location: `src/content/authored/rooms.ts` (`room-archive-loft`);
  `src/content/authored/quizzes.ts` (`quiz-relay-compression`);
  `src/content/authored/puzzles.ts` (`puzzle-bale-the-archive`).
- Status: covered
- Evidence / notes: Teaching at the bale press with the packer, separating
  lossless from lossy and stating the ratio as original size divided by
  compressed size. Retrieval in `quiz-relay-compression` (`q-relay-com-1` to
  `q-relay-com-5`). Application in `puzzle-bale-the-archive`. No codec internals.

## Topic: tutorial-mechanics

- Spec reference: none — non-assessed game orientation. Boundary note: the
  ward's AI hand-holding satire makes no WJEC or medical claim. WJEC 1.2.3 covers
  ethical, social and legal implications of automated systems and effects on
  human interaction (`wjec-unit1.md` L760–816), with an AI-impact discussion
  activity at L2052–2059; this topic does not teach or complete that material.
- Game content / room ID: `room-assistance-intake`,
  `room-assistance-demonstration` and `room-assistance-records`, with `npc-nia`,
  `npc-mateo`, `npc-priya`, `npc-kofi` and the ward topics on `npc-the-ai`, plus
  `quiz-assistance-orientation`, `puzzle-calibrate-assistance`,
  `hint-assistance-intake`, `hint-assistance-demonstration` and
  `hint-assistance-orientation` in `area-assistance-ward`.
- Code location: generated `src/content/authored/rooms.ts`,
  `src/content/authored/quizzes.ts`, `src/content/authored/puzzles.ts` and
  `src/content/authored/hints.ts`.
- Status: in progress
- Evidence / notes: The ward is a non-assessed controls tutorial. Each room
  prints its first command. The AI's room topic gives the command family with
  exact syntax and a worked example. The four recovery scenes are the teaching
  beat: Nia observes, Mateo reads, Priya reasons and Kofi operates, and each pupil
  does the step the AI refuses to do for them. The four-question audit is the
  retrieval beat and the calibration checklist names the final command. The three
  hint ladders escalate from the stalled step to a procedure without giving an
  answer. `maxScore 0`; all ward activities score 0; excluded from the win set
  because it is not `covered` with evidence. It must never be cited as evidence
  for `ai-ethics-and-implications` or any other specification topic.

## Topic: ai-ethics-and-implications

- Spec reference: game-wide framing for the AI's "mastery of the whole of Unit 1"
  criterion; no direct 1.2.1 assessment in this zone.
- Game content / room ID: `room-arrival`, `npc-the-ai`, `topic-ai-why-here`.
- Code location: `src/content/authored/rooms.ts` (`room-arrival`);
  `src/content/authored/actors.ts` (`npc-the-ai`).
- Status: in progress
- Evidence / notes: Framing topic only in this zone. The opening premise reply and
  the Unit 2 taunt carry no spec assessment and gate no puzzle. Full ethics coverage
  belongs to a later zone. Not part of this zone's win set.

## Topic: algorithms-and-pseudocode

- Spec reference: 1.4.1 — algorithms: defining algorithms, pseudo-code and flowcharts
  (`wjec-unit1.md` L1167; amplification L1197–1245 — pseudo-code common terms
  L1197–1221; the five flowchart symbols L1223–1245).
- Game content / room ID: `room-pattern-bureau`, `room-finished-rail`,
  `quiz-pattern-bureau`, `quiz-finished-rail`, `hint-pattern-bureau`,
  `hint-finished-rail`. The Mill Board (`room-warp-walk`) and the rota board
  (`room-finished-rail`) carry the dual-representation beats.
- Code location: generated `src/content/authored/rooms.ts`
  (`room-pattern-bureau`, `room-finished-rail`); `src/content/authored/quizzes.ts`
  (`quiz-pattern-bureau`, `quiz-finished-rail`). The ten trace-pinned verb-action
  rows (walkthrough §8.6) land in
  `src/core/commands/InteractionRules.ts` (wired).
- Status: covered
- Evidence / notes: Zone A — The Pattern Mill (cards accepted 2026-11-25, W4;
  V4 trace §8). Teaching — the five flowchart symbols stencilled in the
  Bureau's wood and the Loomwright's pseudo-code demonstration
  (`topic-loomwright-*`, learn-topic at trace step 21); the Mill Board
  (`room-warp-walk`) and the rota board (`room-finished-rail`) carry the
  dual-representation beats. Retrieval — `quiz-pattern-bureau` (4 questions,
  score 2) and the Finished Rail synthesis quiz `quiz-finished-rail`
  (4 questions, score 3 — the AO3 capstone: choose the construct for a
  fresh problem; sets `master-demonstrated`). Application — the Finished
  Rail's "PREDICT. THEN WEAVE." prediction of the master cloth beside its
  flowchart (step 30). `maxScore` 5 = bureau 2 + rail 3 (recorded sums,
  topic file §11).

## Topic: programming-constructs

- Spec reference: 1.4.1 — the construct strand: self-documenting identifiers,
  subroutines, input/output, sequence, selection, iteration (count- and
  condition-controlled), string handling, arithmetic and logical operations,
  local and global variables, arrays up to two dimensions
  (`wjec-unit1.md` L1169–1180; amplification L1247–1308; the two counting
  conventions L1217 and L1308).
- Game content / room ID: `room-1-4-concourse` (threshold, navigation-only),
  `room-pattern-bureau`, the Warp Walk junction (`room-warp-walk`), the four
  construct rooms (`room-threading-order`, `room-colour-court`,
  `room-weft-counter`, `room-endless-selvedge`), the Bobbin Window
  (`room-bobbin-window`), `room-finished-rail`, their four quizzes
  (`quiz-threading-order`, `quiz-colour-court`, `quiz-weft-tally`,
  `quiz-selvedge`) and six puzzles, the pattern cards (`item-pattern-card-*`),
  `hint-threading-order`, `hint-colour-court`, `hint-weft-tally`,
  `hint-selvedge`, `hint-bobbin-window`.
- Code location: generated `src/content/authored/rooms.ts` (construct rooms);
  `src/content/authored/puzzles.ts`; `src/content/authored/quizzes.ts`. The ten
  trace-pinned verb-action rows (walkthrough §8.6) land in
  `src/core/commands/InteractionRules.ts` (wired).
- Status: covered
- Evidence / notes: Zone A — The Pattern Mill (cards accepted 2026-11-25, W4;
  V4 trace §8). Teaching — each resident's beat pairing the world term with
  the formal term on first use (sequence — the warp dress; selection — the
  shed and the plate; count-controlled — the weft tally's ratchet and slip
  tooth; condition-controlled — the selvedge's until plate; rogue values
  L1257–1261 — the rogue thread; input/output L1251 — the mill's bell and
  printer beat; local and global variables L1304–1306 — the Mill Board, the
  mill's shared figure; DIV/MOD — the bailing beat L1292–1293). The mill's
  own mechanics carry the abstractions: the shed is a selection of threads;
  the Finished Rail's Duty Rota is the spec's 6×5 2D array (L1308).
  Retrieval — the four construct quizzes (`quiz-threading-order` 4 questions
  at pass mark 3, `quiz-colour-court` 6 at 5, `quiz-weft-tally` 8 at 6,
  `quiz-selvedge` 6 at 4; score 2 each = 8). The enlarged pools carry two
  variants each of the boundary, inclusive `for`, `DIV`/`MOD` and rogue-value
  misconceptions, and the scaled pass marks require both AO classes.
  Application — six puzzles mending the cousin's slop (score 1 each = 6):
  the warp dress, the intake bell, the counting ratchet, the shed plate and
  else branch, the condition plate, the rogue thread. `maxScore` 14 =
  4×2 quiz + 6 puzzle (recorded sums, topic file §11). Deferrals: arrays
  (1D pigeonholes; the 2D Duty Rota, L1308) and string handling (the
  addressing plate's find-and-replace beat, L1263–1280, in spirit, no
  Python method names) are taught in-zone without a dedicated quiz/puzzle
  retrieval beat; the applying-and-extending beats belong to the 1.2.2 zone
  (`maxScore` 0 there if both are live).

## Room index

| Room ID                         | Purpose                                                                                                                         | Exits                                                                                                                                                                                                                                                                                                                    | Spec topics                                                           |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `room-arrival`                  | World boot start: classroom scan, AI meeting and three in-character AI topics                                                   | east: `room-network-hub`                                                                                                                                                                                                                                                                                                 | ai-ethics-and-implications (framing)                                  |
| `room-network-hub`              | Zone-choice hub; south ward route open, east Relay Tower and north teaching ports dark until calibration | west: `room-arrival`, east: `room-1-2-concourse` (`tutorial-complete`), north: `room-1-4-concourse` (`tutorial-complete`), south: `room-assistance-intake` | none (navigation-only) |
| `room-1-2-concourse`            | The Lexicon Dome: domed word web, AI greeting and four desk notes; navigation-only front hall for 1.2 | west: `room-network-hub`, east: `room-relay-dock` | none (navigation-only) |
| `room-assistance-intake`        | Ward opening explanation and command tour: looking, examining, carrying, conversation, answer forms, hints, failure terms, saves, and Nia's observation recovery | north: `room-network-hub`, east: `room-assistance-demonstration`                                                                                                                                                                                                                                                         | tutorial-mechanics (non-assessed practice) |
| `room-assistance-demonstration` | Ward object/door practice and Mateo/Kofi recoveries                                                                             | west: `room-assistance-intake`, north: `room-assistance-records`                                                                                                                                                                                                                                                         | tutorial-mechanics (non-assessed practice) |
| `room-assistance-records`       | Ward audit, quiz, Priya's reason, records checklist and final calibration practice                                               | south: `room-assistance-demonstration`, west: `room-network-hub`                                                                                                                                                                                                                                                         | tutorial-mechanics (non-assessed practice) |
| `room-relay-dock`               | Relay Tower entry; heat warning and clock key before the gallery                                                               | west: `room-1-2-concourse`, up: `room-switch-gallery`                                                                                                                                                                                                                                                                     | none (navigation-only) |
| `room-switch-gallery`           | Prologue prologue rack; transistor as a tiny switch, master switch rehearsal                                                   | down: `room-relay-dock`, up: `room-relay-hall` (`master-set`)                                                                                                                                                                                                                                                             | switch-to-bit |
| `room-relay-hall`               | Relay Tower `startRoomId`; five type bins, housing, route diagram, duck handover and four arches                               | down: `room-switch-gallery`, north: `room-counting-deck`, east: `room-mark-racks` (`counting-done`), south: `room-signal-vault` (`marks-done`), in: `room-archive-loft` (`signals-done`)                                                                                                                              | data-types |
| `room-counting-deck`            | Conversion, binary addition, shifts, overflow and underflow                                                                    | south: `room-relay-hall`                                                                                                                                                                                                                                                                                                  | number-conversion |
| `room-mark-racks`               | Characters and images at a type rack and mosaic frame, with the vault's capacity rule                                          | west: `room-relay-hall`                                                                                                                                                                                                                                                                                                   | character-representation, graphics-representation |
| `room-signal-vault`             | Sound bench and capacity ladder on one storey with two separated beats                                                         | north: `room-relay-hall`                                                                                                                                                                                                                                                                                                  | sound-representation, data-storage-units |
| `room-archive-loft`             | Compression climax and gated return through the Lexicon Dome to the hub                                                       | out: `room-relay-hall`, west: `room-1-2-concourse` (`archive-packed`)                                                                                                                                                                                                                                                      | data-compression |
| `room-1-4-concourse`            | Zone A threshold: cold concourse under THE PATTERN MILL sign (Y Felin painted beneath)                                          | south: `room-network-hub`, east: `room-pattern-bureau`                                                                                                                                                                                                                                                                   | none (navigation-only)                                                |
| `room-pattern-bureau`           | The Pattern Mill's start: the Loomwright, five flowchart symbols stencilled in the wood, the Demonstration Book                 | west: `room-1-4-concourse`, east: `room-warp-walk`                                                                                                                                                                                                                                                                       | algorithms-and-pseudocode, programming-constructs (input/output beat) |
| `room-warp-walk`                | Junction corridor: the Mill Board (global-variable beat), all mill doors visible, the rail door under four glass section lights | west: `room-pattern-bureau`, north: `room-threading-order`, south: `room-weft-counter`, in: `room-colour-court`, out: `room-bobbin-window`, down: `room-endless-selvedge`, east: `room-finished-rail` (gated — the five flags)                                                                                           | programming-constructs (Mill Board, L1304–1306)                       |
| `room-threading-order`          | The warp dress: sequence                                                                                                        | south: `room-warp-walk`                                                                                                                                                                                                                                                                                                  | programming-constructs                                                |
| `room-colour-court`             | The shed and selection: pick trolley routed by the plate's condition                                                            | out: `room-warp-walk`                                                                                                                                                                                                                                                                                                    | programming-constructs                                                |
| `room-weft-counter`             | Count-controlled iteration: the ratchet and slip tooth                                                                          | north: `room-warp-walk`                                                                                                                                                                                                                                                                                                  | programming-constructs                                                |
| `room-bobbin-window`            | Input/output: mend the intake bell; the addressing plate's find-and-replace beat (string handling, in spirit)                   | in: `room-warp-walk`                                                                                                                                                                                                                                                                                                     | programming-constructs                                                |
| `room-endless-selvedge`         | Condition-controlled iteration: the until plate and the rogue thread                                                            | up: `room-warp-walk`                                                                                                                                                                                                                                                                                                     | programming-constructs                                                |
| `room-finished-rail`            | Capstone: the master cloth, the rota board (the 6×5 2D array), PREDICT. THEN WEAVE., the Loomwright's despatch audit            | west: `room-warp-walk`                                                                                                                                                                                                                                                                                                   | algorithms-and-pseudocode, programming-constructs                     |

## Integration verdict

- **First zone PASS (2026-11-24).** The V4 whole-set `content-critic` pass over all
  six cards and `docs/content/walkthrough.md` (V4, N2, N6, N7, D3) returned no
  blocker or major after four passes. The ordered path from `room-relay-hall` to
  `game-won` is complete, every gate is satisfiable, all eight `covered` topics have
  teaching, retrieval and application sources, and no soft-lock remains. Entry-hazard
  counterplay is reachable (`once: true` on the three room-entry hazards). A
  whole-game verdict is not yet applicable: only the first zone is integrated.
- **Opening amendment PASS (2026-11-25).** The arrival and Network Hub rooms and
  the AI topics are validated with no findings. Code-lead landed the
  `in-room`/`in-area` seam; why-here and failure are active in `room-arrival`,
  escape in `room-network-hub`, with the catch-all global (T1, T2). The AI artefacts
  live in the arrival and hub NPC cards under the user-directed area ownership rule
  (bible §4.2). Both reviewers returned PASS on the moved cards after one stale-prompt
  minor was closed. The final whole-set `content-critic` pass (V4, N2, N6, N7, D3)
  verified the complete path from world boot `room-arrival` to `game-won`, all 11
  rooms, 41 NPC topics, 8 quizzes, 17 puzzles, 5 hazards and 6 hint ladders
  reachable, and no soft-lock; its one trace minor (overheat at beat E rather than
  step 2) was closed, then PASS. No new spec topic is covered by this amendment;
  `ai-ethics-and-implications` stays `in progress` and outside the win set. W6
  regeneration landed (`b47f878`). W7 runtime verification ran but returned
  **FAIL (2026-11-25)**: room-entry text, NPC conversation/quizzes and item
  USE/SHOW/PUT are non-functional in the running app, so the six gated exits
  never open and the authored path cannot reach `game-won`. The four blockers
  (E2E-1..4) are code findings routed to `code-lead`; the V4 content audit is
  unaffected. A W7 re-run follows once those fixes land and the in-flight card amendments
  are regenerated. Evidence:
  `.opencode/scratchpad/slices/w7-opening-walkthrough/qa-report.md`.
- **Zone A PASS (2026-11-25).** The Pattern Mill's six cards (rooms including
  the concourse and the hub exit amendment, npcs, puzzles, quizzes, hazards,
  hints) validated clean before review; pck-reviewer returned PASS WITH MINORS
  and content-critic's 8 majors and 12 minors were all resolved or
  editor-routed. The final whole-set critic pass over the cards plus the trace
  §8 extension (V4, N2, N6, N7, D3) returned PASS WITH MINORS — no blocker or
  major; three minors dispositioned editor-side (the rail door's four-glass-
  lights prose fix; the bobbin cousin-keyword disjoint note; the W6-scenery
  ids declaration note). `programming-constructs` and
  `algorithms-and-pseudocode` are `covered` with `maxScore` 14 + 5 = 19
  (recorded sums, topic file §11); the win set is ten topics and the end
  state is the rail quiz pass (trace §8 step 30). The ten verb-action rows
  (trace §8.6) and four scenery declarations are wired, and
  `src/content/authored/*` for this area is generated; a W7 browser walkthrough
  follows that wiring and the zone-1 runtime fixes.

## Open questions

- **Opening-sequence amendment (2026-11-25, approved).** The
  zone-choice starting point is a new zone, The Network Hub (`area-network-hub`,
  `room-network-hub`), reached after a classroom scan and a meeting with the AI in
  `room-arrival`. It is not a teaching zone yet: no spec topic is mapped to it and
  it contributes nothing to this zone's win set. `network-hardware` (1.3.1) is a
  separate, unscoped zone. As new topics are created in this map, new zones and the
  routes between them must be created in the bible, their topic files, cards and the
  V4 walkthrough; The Relay Tower and the opening areas are authored, and The
  Pattern Mill's accepted cards are generated. See
  `docs/content/content-bible.md` §4.1 and §5.
- Code locations under `src/content/authored/` are generated from the accepted
  cards by `npm run content:generate`; generation has been confirmed for the
  previously accepted card set.
- **Assistance Ward (2026-11-26/27, Gate 0 approved; earlier W4 PASS; tutorial
  overhaul re-opened for W4 on 2026-12-02).**
  `tutorial-mechanics` is a non-assessed onboarding topic, `in progress`,
  `maxScore 0`, and outside the win set. The six ward cards and five owning-card
  amendments were content-accepted in the 2026-11-26/27 round; the earlier
  CC-01–CC-07 and AW-PCK-01–AW-PCK-10 ledger is closed. The 2026-12-02 tutorial
  overhaul re-opened `rooms.yaml`, `npcs.yaml` and `hints.yaml`, which now carry
  `status: draft`; their W4 re-review is pending. `quizzes.yaml`, `puzzles.yaml`
  and `hazards.yaml` remain `status: approved`, and the whole six-card set passes
  `content:validate`. The three approved room IDs are populated so the explicit
  hint ladder resolves in every ward room. The V4 insertion routes through the
  ward and proves `tutorial-complete` before the two teaching-zone gates. The
  earlier whole-set V4 review of the accepted set returned PASS WITH MINORS with
  no blocker or major; the minor ledger records the accepted dial-seam deferral,
  and the approved conditional `use` seam landed in W6 with 92 files / 652 tests
  green. The re-opened card set awaits W4 closure before W6 regeneration and the
  next ward W7 playtest.
- `ai-ethics-and-implications` remains `in progress` (framing only) and needs a
  future zone before it can be marked `covered`.
