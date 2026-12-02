# Zone A: 1.4.1 Programming constructs — The Pattern Mill

**Status: approved.** This file records the approved zone design and the spec
decisions behind it. The accepted cards under
`docs/content/1-4-programming-constructs/` own every ID, alias, flag, condition
and piece of player-facing prose. Course facts come from
`docs/exam-specs/wjec-unit1.md` §1.4.1.

## 1. Scope and area

- **Area:** `area-1-4-programming-constructs` — the Pattern Mill, a Welsh woollen
  mill inside the machine.
- **World:** the single machine world, declared in the boot area (bible §5); this
  area declares no `worlds` block.
- **Level start:** `room-pattern-bureau`; hazard and quiz-failure returns land
  there. Lives 3, reset on area change.
- **Connection:** `room-1-4-concourse` links the hub's north port to the Bureau.
  Zones B–D hang off its dark ports when scoped.
- **Coverage topics:** `algorithms-and-pseudocode` (pseudo-code and flowcharts)
  and `programming-constructs` (the construct strand). Both are declared in
  `spec-topics.yaml` and mirrored in `COVERAGE.md` (V3).

## 2. Spec references and depth

All course facts come from `docs/exam-specs/wjec-unit1.md` §1.4.1 (L1161–1516).

- **Defining algorithms (L1167; amplification L1197–1245):** pseudo-code
  (L1197–1221, common terms table) and flowcharts (L1223–1245, five symbols:
  terminator, parallelogram, decision, process, arrows). Depth: create and
  interpret.
- **The construct strand (L1169–1180):** write, correct, test and interpret:
  self-documenting identifiers (L1247), subroutines (L1249), input/output
  (L1251), sequence (L1253), selection (L1255), iteration with counts and rogue
  values (L1257–1261), string handling (L1263–1280), mathematical and logical
  operations (L1282–1302), local and global variables (L1304–1306), arrays up to
  two dimensions (L1308).
- **Terminology pairing is binding on every writer:** the world term and the
  formal term ride together on first use, and afterwards either may lead.
  Quizzes, hint targets and coverage evidence always use the formal term; a mill
  nickname never substitutes for a spec term in a quiz key.

| Room                       | World term                       | Formal term (spec)                                                                                                          |
| -------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Pattern Bureau             | the pattern card                 | the construct demonstration; **pseudo-code** (L1197) and the **flowchart** symbols (L1227–1233)                             |
| Threading Order            | the dressing order               | **sequence** — instructions one after another (L1253)                                                                       |
| Colour Court               | which colours lift               | **selection** — `if … else … end if`, `case select` (L1255, L1211); comparisons (L1282–1291)                                |
| Weft Counter               | the passes                       | **count-controlled iteration** — `for i = 1 to 10 … next i` (L1217); the **incremental count**, `count = count + 1` (L1259) |
| Endless Selvedge           | the cloth's end                  | **condition-controlled iteration** — `repeat … until`, `while … repeat` (L1218–1221); the **rogue value** (L1261)           |
| Finished Rail              | the master cloth                 | the joined **algorithm**: input → compute → output, written, corrected, tested, interpreted (L1169)                         |
| Bobbin Window              | bobbins in, cloth out            | **input and output** (L1251)                                                                                                |
| Mill Board / drawer tally  | the board and the private drawer | **global and local variables** (L1304–1306)                                                                                 |
| the pigeonholes / the rota | the pigeonholes; the rota board  | **arrays** — 1D and 2D, first element at position `[0]` (L1308)                                                             |

**Depth discipline:** nothing beyond 1.4.1's list is taught. The programming
error taxonomy (logical/runtime/syntax, L1694–1701) belongs to 1.5.3, so the
zone's "correct" work stays at dry-run and trace level (L1169). Truth tables stay
with 1.6.1; AND/OR/NOT/XOR appear only as conditions inside algorithms
(L1295–1302).

**Arrays are taught here:** 1D via the weft pigeonholes, 2D via the rota board
(the spec's own 6×5 rows-and-columns shape, L1308). State the two counting
conventions together once, at the arrays beat: `for i = 1 to 10` counts one to
ten (L1217); array positions start at zero (`myArray[0]`, L1308). The 1.2.2 zone
applies and extends later at `maxScore 0` there if both are live.

## 3. Room cluster

Eight rooms; two rank pairs off the Warp Walk; no maze (N2). The Bureau sits
between the concourse and the Warp Walk; the Finished Rail is the zone's
reconvergence.

| Room             | Teaching purpose                                                                       | Gate role                                              |
| ---------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Pattern Bureau   | pseudo-code and the five flowchart symbols, demonstrated by the Loomwright             | the entry demonstration opens the Warp Walk door       |
| Bobbin Window    | input and output; string handling in spirit on the addressing plate                    | the mended intake bell feeds the prediction beat       |
| Warp Walk        | navigation only; the Mill Board carries the global-variable beat                       | four section lights gate the Finished Rail             |
| Threading Order  | sequence                                                                               | one construct light                                    |
| Colour Court     | selection, with comparisons inside conditions                                          | one construct light; the avalanche arms here           |
| Weft Counter     | count-controlled iteration; DIV/MOD in the bailing beat; pigeonholes for 1D arrays     | one construct light                                    |
| Endless Selvedge | condition-controlled iteration and the rogue value                                     | one construct light, needing two actions               |
| Finished Rail    | synthesis: one master cloth with its flowchart, global/local variables and the 2D rota | "PREDICT. THEN WEAVE." gate sets `master-demonstrated` |

Every gated exit carries two discoverable clues (N6); room prose stays at one or
two paragraphs (N8). Room text, exits and props are in `rooms.yaml`.

## 4. Cast

Six residents plus the recurring cousin. Each resident keeps their station the
way a person keeps a promise, and the cousin's slop is personal to them.
Distinct roles, wants, beliefs and relationships give A1 its cover test, with at
most one recurring phrase each. Full profiles are in `npcs.yaml` under each
actor's `authoring:` block. The silent-ready rule holds: no greeting on state
entry, with greetings in topic responses; states are presentation only.

The collectable duck is Dierdre, made of wool by the Weft Tally and granted by an
asking topic gated on all six mill fix flags. The gate is the six flags rather
than `master-demonstrated` because that flag is set in the same batch as
`game-won`, after which the engine refuses `ask`. Her teaching beats are cast on
(arrays), count the passes (the incremental count) and cast off (the terminating
condition). She carries no course fact, gates nothing and is assessed by nothing
(`npcs.yaml`, bible §10).

## 5. Puzzle dependency sketch

Narrative order: taught → demonstrated by the room's quiz → pattern card granted
→ given back to the resident to file → the room's slop mended. The shape is a
Bureau root, four independent construct branches in any order (N2's bush, not a
maze), and the Finished Rail as sink. It is acyclic by construction; no branch
feeds another; no visit order soft-locks. The avalanche's arming depends only on
the Colour Court's own demonstration, and sibling prose names only ancestor plot
points (N7). Puzzle IDs and flags are in `puzzles.yaml`.

## 6. Quizzes, hints and teaching beats

Six quizzes: the Bureau entry demonstration, four construct-room demonstrations
and the Finished Rail synthesis. The rail quiz completes
`algorithms-and-pseudocode` as the AO3 capstone — choose the construct for a
fresh problem (L1169) — and its questions synthesise the constructs as the
algorithm's parts. The construct quizzes carry `programming-constructs`.

**Distractor discipline (P4):** options carry the formal spec terms; mill flavour
sits in the prompt, never the key. The misconception bank targets real errors —
`to` excluding the end value, off-by-one from the other end, `>=` read as
strictly greater, `=` read as assignment, both arms running, a missing `else`
assumed harmless, `repeat…until` assumed skippable, the rogue value refused as a
data error, flowchart symbols judged by silhouette, XOR read as OR. A retry meets
a different paper from the same bank. Each drawn set must still satisfy at least
one AO1 and one AO2, an authoring discipline the validator cannot check, so the
fairness argument belongs to the reviewers and the playtest.

**Hint design:** one ladder per quiz and puzzle cluster, with levels that nudge,
then structure, then procedure, in 2–4 rungs. Unlocks read failure and stuckness
counters; there is no score penalty, no level reveals an answer, and no line
references the avalanche, the incident book or an L-number (H2). The Dierdre beat
needs no ladder: her in-voice deferral is the ungated recovery, and the rail
ladder covers the capstone. Ladder texts, IDs and thresholds are in `hints.yaml`.

## 7. Selected hazards

- **Machine faults — the pick avalanche.** It arms only after the Colour Court's
  own demonstration has passed and while the selection fix is undone. Both
  telegraphs are readable whether or not it arms; failure text shows every
  fallen pick stamped urgent. Arming depends only on the Colour Court, so no
  other branch changes that room's safety.
- **Corruption — the dried dye pad.** The Weft Tally's pad is disarmed by
  examining it first; failure gives a cracked impression and a miscount.
- **Cartoon school — the "PATTERN WORKBOOK".** The cousin's worksheet on the
  Threading Order lectern is a tempting-object detour, not a quiz.

The level start and the Finished Rail stay clean, and no room carries two
hazards. IDs, triggers and effects are in `hazards.yaml`.

## 8. Welsh references and the mill glossary

The mill carries the zone's Welshness — the west Wales woollen trade — as
setting, never as a joke target (narrative-principles.md §8) and never displacing
a formal term (bible §9). Every glossary term gets a short in-voice explanation
on first use, one clause, from the area, an item's description or an NPC's
dialogue. The words are names and colour, never assessed vocabulary; each term
glosses in one clause and the loom work goes on.

- **carthen** — a checked woollen blanket, woven on looms like these for the
  farm beds of west Wales.
- **warp** — the threads that run one way, dressed first and in order.
- **weft** — the thread that crosses them; each pass lays one row.
- **shed** — the gap the loom opens when some threads lift and others stay down;
  lifting some and not others is the whole of selection.
- **selvedge** — the woven edge that finishes itself as the cloth is made; a
  line that ends because the work says so.
- **heddle, treadle, bobbin, skein** — glossed in passing where they appear: the
  heddles hold the lifting threads, the treadle opens the shed, the bobbin
  carries the weft, a skein is yarn not yet wound.
- **paned** — a cup of tea, obligingly poured, the Bobbin Lad's word for a break.
- **"Bore da"** — the Loomwright's morning word to the mill, used once before
  the day's paperwork.
- **Machynlleth** — a market town in mid Wales, read on the postmark pad's old
  frank from the days the mill posted its own cloth.
- **Whist** — the card game at the back of the weft, its rules argued with warmth.

## 9. Zone questions

- The give→transfer and item-issue seams must be proved by the V4 trace wherever
  a quiz relies on them. The unions exist in `shared-rules.md` §5, but the trace
  is the end-to-end proof.
- Zone C's `maintainable-programs` topic file inherits the anti-leak rules and the
  two-conventions arrays beat when it is scoped (bible §7).

## 10. Flag and conversation-topic allocation scheme

Runtime flags are kebab-case with no prefix and unique in the world. The
allocation is in the cards; the scheme is:

- One quiz-pass flag per quiz under `quiz-passed:<quizId>` (`shared-rules.md`
  §5). The avalanche reads the Colour Court's quiz flag and the selection
  disarm.
- Delivery flags follow `card-<construct>-given`. Construct fix flags are one
  per room, with two actions for the selvedge.
- Conversation topic IDs stem `topic-<actor-stem>-<beat>`; nodes mirror as
  `node-<actor-stem>-<beat>`. Each resident owns a teaching beat, a give-matched
  delivery topic, stray-card redirects, a demonstration topic gated on the
  room's fix, an in-room catch-all and characterful topics. The cousin carries
  one in-room vandal topic per room; `topic-ai-licence` is reserved for a Bureau
  cameo.
- Teaching nouns (warp, weft, shed, selvedge, ratchet, rota, pigeonholes)
  resolve through the ratified aliases in the cards (T4).

## 11. Scoring

Scores are recorded, not budgeted: writers declare a `score` per activity —
quiz 2, puzzle 1, rooms 0, with the capstone free to reach 3. At integration the
accepted per-topic totals become `maxScore` in `spec-topics.yaml`: 5 for
`algorithms-and-pseudocode` (Bureau 2 + rail 3) and 14 for
`programming-constructs` (four quizzes at 2 + six puzzles at 1). The recorded
sums are mirrored in `COVERAGE.md`. The win check uses the live catalogue, not a
topic list in the save (`storage-schema.md` §7).
