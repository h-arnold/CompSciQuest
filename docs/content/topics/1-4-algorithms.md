# Topic capture: 1.4 Algorithms — The Rule Machine (working title, super-region)

**Status: ideation — not approved.** This file holds the idea pool for the
UNBUILT zones of 1.4 (A, B, C and D) so that no idea lives only in conversation.
No zone of 1.4 is built: the former Zone A area was removed, and its two spec
topics (`algorithms-and-pseudocode`, `programming-constructs`) are recorded as
not started in `docs/content/spec-topics.yaml`.
When one of the zones below is fleshed out in detail, its section splits into
its own `docs/content/topics/<zone>.md` and goes to the user for approval; only
then does that zone's Gate 1 begin. Every ID below is a working name:
`proposed — needs editor allocation and user approval` (D2). Course facts cite
`docs/exam-specs/wjec-unit1.md` line numbers; the spec is authoritative.

The built front hall is `room-1-4-concourse` (The House of Wisdom), reached
`north` from `room-network-hub`; its sealed archways are labelled SEARCHING
AND SORTING, MAINTAINABLE PROGRAMS and VALIDATION AND VERIFICATION. Zones B–D
are the unbuilt areas behind those archways.

## 0. Settled decisions (user, via interview)

- Unit 1.4 is split into **four areas (zones)**: programming constructs;
  searching and sorting; maintainable programs; validation and verification.
- **1.5.1 Principles of programming is folded into the maintainable-programs
  zone** (readability, extensibility, maintainability, modularity, L1520–1557,
  taught alongside 1.4.1's self-documenting identifiers and subroutines). That
  zone's design record cites both 1.4.1 and 1.5.1.
- Zone A (constructs) was **designed first**; it is not built, and Zones B–D
  follow the same order.

## 1. Region arc — the slop agent thread

The unifying antagonist of the 1.4 super-region is a **cousin of the main AI**
(user's idea): a code-generation model installed in the same batch,
gushing, tireless, endlessly confident and reliably wrong — in-world slop. Where
`npc-the-ai` is rule-obsessed bureaucracy, the cousin is the rule-void mirror:
fluency without correctness. Working name `npc-slop-cousin` (formerly allocated for the removed Zone A;
must be re-allocated before reuse on whichever later card it appears in, with
`authoring.ownership` recording the region-wide recurrence).

- **Role:** anti-teacher; has left one broken "optimisation" in every zone.
- **Voice (A1):** warm, sycophantic, run-on; one recurring phrase — "Great
  question!" — delivered before each wrong answer. It adores the pupil and
  targets the situation and itself only.
- **Relationships:** the AI regards it as an embarrassment ("a cousin from the
  marketing side of the family"); the zone keepers resent its "help" — opposing
  motivations preferred (A1).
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
- **Built precedent:** The Boole Study already embodies this device in
  `npc-boole`: its first confession answer opens "Great question.", its
  system-prompt sheet begins every answer with it, and the press beat frames
  `ai-ethics-and-implications`. Whether 1.4 recurrences should differ from
  that beat, and where the ethics framing ultimately lives, is undecided.
- **Anchoring:** the user proposed it "for programming techniques" and it was
  anchored in Zone A, which has been removed (artefacts on whichever area
  card it appears in; content-toolchain.md §2).

## 2. Zone A — Programming constructs (not built)

Zone A has no cards. Its spec topics and split rule are stated in the status
block above.

## 3. Zone B — Searching and sorting (draft)

Spec topic: `search-and-sort-algorithms`.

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

Spec topic: `maintainable-programs`.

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
- **Hazards:** test-rig overheat (proposed `hazard-overheat` id), a
  photocopier bit-rot pile-up, a safety slide-show pop quiz.
- **Puzzle shapes:** rename-and-refactor the grey box (`calcAverage`, L1247);
  assemble subroutines from modules; dry-run tables; the 1.5.1 principles as
  yard standards.
- **Inherited anti-leak rule:** when this zone is scoped, teaching gives the
  concept and the room's application carries the in-world instance. The
  two-conventions arrays beat (loop counting from one, array positions from
  zero, stated together once) applies here too.

## 5. Zone D — Validation and verification (draft, own area per user)

Spec topic: `validation-and-verification`.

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

1. **Zone B–D settings, casts and hazards** — settled at each zone's own
   Gate 0 design interview when scoped.
2. **Cousin recurrence per zone** — which artefact the cousin breaks in each
   of Zones B, C and D, per the region arc in §1; settled per zone at its own
   design stages.
