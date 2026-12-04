# Topic capture: 1.4 Algorithms — The Rule Machine (working title, super-region)

**Status: ideation — not approved.** This file holds the idea pool for the
UNBUILT zones of 1.4 (B, C and D) so that no idea lives only in conversation.
Zone A (programming constructs) is BUILT as The Pattern Mill: its design lives
in the accepted cards under `docs/content/1-4-programming-constructs/` (the
cards' `authoring:` records) and its coverage facts in
`docs/content/spec-topics.yaml`. Never brief the Pattern Mill from this file.
When one of the zones below is fleshed out in detail, its section splits into
its own `docs/content/topics/<zone>.md` and goes to the user for approval; only
then does that zone's Gate 1 begin. Every ID below is a working name:
`proposed — needs editor allocation and user approval` (D2). Course facts cite
`docs/exam-specs/wjec-unit1.md` line numbers; the spec is authoritative.

## 0. Settled decisions (user, 2026-11-25, via interview)

- Unit 1.4 is split into **four areas (zones)**: programming constructs
  (BUILT — The Pattern Mill); searching and sorting; maintainable programs;
  validation and verification.
- **1.5.1 Principles of programming is folded into the maintainable-programs
  zone** (readability, extensibility, maintainability, modularity, L1520–1557,
  taught alongside 1.4.1's self-documenting identifiers and subroutines). That
  zone's design record cites both 1.4.1 and 1.5.1.
- Zone A (constructs) was **designed first** and is built; Zones B–D follow.

## 1. Region arc — the slop agent thread

The unifying antagonist of the 1.4 super-region is a **cousin of the main AI**
(user's idea, 2026-11-25): a code-generation model installed in the same batch,
gushing, tireless, endlessly confident and reliably wrong — in-world slop. Where
`npc-the-ai` is rule-obsessed bureaucracy, the cousin is the rule-void mirror:
fluency without correctness. Working name `npc-slop-cousin` (allocated and
ratified for Zone A; the built profile is in the Pattern Mill `npcs.yaml`,
`npc-the-slop-cousin`, with `authoring.ownership` recording the region-wide
recurrence).

- **Role:** anti-teacher; has left one broken "optimisation" in every zone.
- **Voice (A1):** warm, sycophantic, run-on; one recurring phrase — "Great
  question!" — delivered before each wrong answer. It adores the pupil and
  targets the situation and itself only. (As implemented in the Pattern Mill
  card's `authoring.voice`.)
- **Relationships:** the AI regards it as an embarrassment ("a cousin from the
  marketing side of the family"); the zone keepers resent its "help" — opposing
  motivations preferred (A1). (As implemented in the mill card's
  `authoring.relationship` and `authoring.characterNotes`.)
- **Harm floor note:** slop artefacts fail in cartoon ways only; no Welsh
  references as joke targets.
- **Arc shape (no new spine key nodes — N2):** each zone ends with one mended
  artefact; the per-zone mending mirrors the spec verbs "write, correct, test and
  interpret" (L1169). Region synthesis lands in the existing Attention Audit and
  Final Demonstration nodes, not in a new regional gate.
- **Comeuppance (Resolution-flavoured, bounded):** reassigned to write the
  machine's documentation; it manages one comment. Dry, in-world.
- **Ethics hook (P-e):** the cousin is the eventual in-world home for
  `ai-ethics-and-implications` (framing-only, `in progress` in
  `spec-topics.yaml`): confident-but-wrong machine output is the oversight
  theme embodied.
- **Anchoring — settled 2026-11-25:** the user proposed it "for programming
  techniques" and it is anchored in Zone A (the Pattern Mill card owns the
  actor and records the recurrence) with recurrences in B, C and D (artefacts
  on whichever area card it appears in; content-toolchain.md §2). The user may
  still move it when Zones B–D are scoped.

## 2. Zone A — Programming constructs (BUILT — no design content here)

Zone A is The Pattern Mill, built and accepted. Its spec references, room
cluster, cast, puzzles, quizzes, hazards, hints, glossary, flag scheme and
scoring live in the accepted cards under `docs/content/1-4-programming-constructs/`
and in `docs/content/spec-topics.yaml` (`algorithms-and-pseudocode`,
`programming-constructs`). There is no design record for Zone A outside those
cards; do not brief or revise Zone A from this file.

## 3. Zone B — Searching and sorting (draft)

Spec: 1.4.1 L1182–1188; characteristics and performance guidance L1310–1412.
Five algorithms: linear search, binary search, bubble sort, selection sort,
insertion sort.

- **Setting options:** ① The Records Office — pigeonhole archive the cousin has
  "optimised"; each algorithm a physical act (adjacent swaps ripple down a
  shelf; scanning for the smallest; building a sorted hand; the corridor that
  splits at the midpoint — "you may only consult the middle card"). ② The Lost
  Property Office — everything the machine has ever lost, never sorted; the
  case for sorting writes itself. ③ The Aviary — numbered leg-rings on ducks
  and a red kite; the whimsy option.
- **Cast:** a Registrar (meticulous, alphabet-fixated) as the competent
  counterpoint; the cousin's shuffled filing is the running obstacle.
- **Puzzle shapes:** hand-trace each sort; judgement gates on which algorithm
  suits which data (bubble sort for nearly-sorted structures, L1351 — AO3);
  binary search only works on the sorted half (L1325).
- **Welsh touch:** ledgers of Welsh placenames (accurate, background).

## 4. Zone C — Reliable, maintainable programs (draft; 1.4.1 + 1.5.1)

Spec: 1.4.1 maintainability threads (self-documenting identifiers L1247,
subroutines L1249, declares/call L1203–1204) + 1.5.1 principles L1520–1557.
The "write, correct, test and interpret" verbs land hardest here.

- **Setting options:** ① The Maintenance Yard — workbenches and test rigs;
  Welsh slate nameplates as self-documenting identifiers; an unlabelled grey
  box called `Function2` as the recurring sight-gag (L1247); subroutines as
  standard modules other machines call. ② The Proofing House — a print works
  where readability, comments and errata slips are the trade; Welsh printing
  heritage.
- **Cast:** a Fitter (patient, thorough, dry) or a Compositor.
- **Hazards:** test-rig overheat (second use of the reserved `hazard-overheat`
  id), a photocopier bit-rot pile-up, a safety slide-show pop quiz.
- **Puzzle shapes:** rename-and-refactor the grey box (`calcAverage`, L1247);
  assemble subroutines from modules; dry-run tables; the 1.5.1 principles as
  yard standards.
- **Inherited from the built Zone A:** when this zone is scoped it inherits the
  Pattern Mill's anti-leak rules (teaching gives the concept; the room's
  application carries the in-world instance) and the two-conventions arrays
  beat (loop counting from one, array positions from zero, stated together
  once) — see the accepted mill cards' `authoring:` records.

## 5. Zone D — Validation and verification (draft, own area per user)

Spec: 1.4.1 L1190–1193; guidance L1414–1516. Five validation checks (type,
range, presence, format, length); two verification methods (double keying,
visual check); algorithms that validate and verify.

- **Setting options:** ① The Weighbridge — data enters the machine here and
  every parcel is checked; format check on postcodes uses the spec's own
  `TS23 3DX` (L1455); verification as double keying — two clerks key the same
  ledger and compare (L1484). ② The Registry Desk — the password re-entry
  ceremony as a double-entry vow. ③ The Quarantine Bay — data held until
  verified, reusing the machine's established quarantine flavour.
- **The zone's pedagogical joke (spec-backed):** the Inspector's stamp reads
  PLAUSIBLE, not CORRECT — "validation... does not check the accuracy of data"
  (L1414). The cousin keeps smuggling slop past the format check; the Inspector
  keeps stamping it PLAUSIBLE. Oversight in miniature (P-e).
- **Cast:** the Inspector (severe, rubber-stamping); the twin ledger clerks.
- **Hazards:** belt jams (machine faults); a bitten stamp (corruption); the
  surprise audit (cartoon school).

## 6. Open questions (unbuilt zones only)

1. **Zone B–D settings, casts and hazards** — options above are the 2026-11-25
   idea pool; each zone's own Gate 0 design interview settles them when scoped.
2. **IDs and aliases** — every working name below and in §§3–5 (including the
   reserved `hazard-overheat` id) is `proposed — needs editor approval` until
   the zone's design is approved and its cards ratified (D2).
3. **Cousin recurrence per zone** — which artefact the cousin breaks in each of
   Zones B, C and D, per the region arc in §1; settled per zone at its own
   design stages.
