# Assistance Ward — W7 revision progress

**Status:** revision round committed; W4 re-review, W6 integration and the
focused W7 re-check are still outstanding. The ward is **not accepted**.

**Date:** 2026-12-02
**Content commit:** `84d545c` — `content(assistance-ward): apply W7 revision round`
**Branches:** `main` was pulled to `bce1c57` (upstream Prettier and regeneration
work); this report sits on `content/assistance-ward-w7-latest`, cut from that
`main`. `content/assistance-ward-w7` is at `84d545c`, and
`content/assistance-ward-w7-report` at `574b1b8`, both pushed earlier.

This file is a handoff note. The durable record is
`.opencode/scratchpad/content/assistance-ward/` plus the canonical documents named
below. Delete this file once the round is accepted.

## What happened

The first W7 playtest returned **revision**. The main spine was playable and
C2.1/C2.2/C2.4/C2.5/C2.9 passed, but C2.2a/C2.3/C2.6/C2.8/C2.10/C2.11 passed
with findings and C2.7 failed. The full findings are in
`.opencode/scratchpad/content/assistance-ward/w7-report-summary.md`.

Following the user's decisions, the four content cards were revised and
committed:

| Card           | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | State                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `rooms.yaml`   | Records Office restaged: Priya holds the audit card, a pencil for the choice and one for the reason. Audit card now shows `Choice:` / `Reason:` lines, not CHECKED/ASSUMED columns. Key `show`/`give` warning added. Instruction card gained line 5 (`show practice ______`) with Mateo's thumb covering the last two words. Practice block text names the given-away path and says cabinet practice is optional.                                                                                  | committed; W4 re-review pending                              |
| `npcs.yaml`    | Priya profile and five topics rewritten: she makes the choice with the player's support and writes her own reason. Prompts: `(What should I do about the audit card, Priya?)`, `(You have the evidence, Priya. You can choose.)`, `(Say why the evidence supports your choice, Priya.)`. Signed message: `REASON record signed: Priya wrote her reason.` Completion reply answers "Is the ward finished?" directly first (east/north live, usual exits), stamp second. No CHECKED/ASSUMED remains. | committed; whole-set validation not re-run since the rewrite |
| `quizzes.yaml` | `onPass` now says the audit is passed, keeps the humane sting, and names the final calibration as the one remaining step. Effects, questions, keys, pass mark and score unchanged.                                                                                                                                                                                                                                                                                                                 | committed; W4 re-review pending                              |
| `hints.yaml`   | All three ladders rewritten: completion guard first, nudge → structure → procedure, no chipped corner / Priya choice / quiz option / flag / dial setting / final `use`. Intake keeps Nia's observation hers; Demonstration carries the cabinet order and the safe `show`; Orientation starts from the recovery board and the blank record.                                                                                                                                                         | committed; W4 re-review pending                              |

`docs/content/walkthrough.md` was already up to date and had no diff.
`docs/content/assistance-ward/puzzles.yaml` still carries the corrected
`authoring.producedBy` / `notes` evidence from the earlier pass and is **not yet
committed**.

## Finding disposition

| Finding                                   | Disposition                                                                                                                                                                                                                                                                                              |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CF-1 (key `give`)                         | fixed in `rooms.yaml`                                                                                                                                                                                                                                                                                    |
| CF-2 / CF-3 (Priya choice and reason)     | fixed in `rooms.yaml` + `npcs.yaml`                                                                                                                                                                                                                                                                      |
| CF-4 (early audit list)                   | closed — brief-versus-trace mismatch; trace expects all four records                                                                                                                                                                                                                                     |
| CF-5 (hints)                              | fixed in `hints.yaml`                                                                                                                                                                                                                                                                                    |
| CF-6 (instruction card)                   | fixed in `rooms.yaml`                                                                                                                                                                                                                                                                                    |
| CF-7 (quiz start)                         | closed — brief-versus-trace mismatch; quiz starts on the start line                                                                                                                                                                                                                                      |
| CF-8 (completion reply)                   | fixed in `npcs.yaml`                                                                                                                                                                                                                                                                                     |
| CF-9 (hub prose)                          | **deferred** to issue **#3** — <https://github.com/h-arnold/CompSciQuest/issues/3>                                                                                                                                                                                                                       |
| CF-10 (`onPass`)                          | fixed in `quizzes.yaml`                                                                                                                                                                                                                                                                                  |
| CF-11 (block warning)                     | fixed in `rooms.yaml`                                                                                                                                                                                                                                                                                    |
| KF-1 (hint panel persistence)             | **deferred** to issue **#4** — <https://github.com/h-arnold/CompSciQuest/issues/4>                                                                                                                                                                                                                       |
| KF-2 (exit summary)                       | **not a defect.** The written transcript contract (`application-and-ui.md` §6.1, §7.2) lists every declared exit, gated or not; gating is carried by prose and `blockedText`. Hiding or annotating gated exits would be a new contract decision, not a fix.                                              |
| KF-3 (lost-item refusal)                  | **not implemented.** A contract gap remains in `application-and-ui.md` §5.2: it does not distinguish a bundle-known item that is out of scope from a phrase naming nothing. Six matrix rows `WARD-KF3-2026-12-02-01..06` are `SPECIFIED`; no code, test or red report exists. Safe to leave.             |
| IF-1 (rooms visited)                      | **area-local by design.** `ScoreTracker` records visits per `(worldId, areaId)` and `ScorePanel` renders the current area's row (Ward 3/3, Hub 1/1). Renaming the label would be a docs/UI wording decision.                                                                                             |
| Latent protected-`give` + `transfer-item` | **documented, not a code bug.** Commit `f994c6b` records that an authored `transfer-item` still applies to a protected item, so the authoring rule is that a `give`/`show` topic must not carry that effect for a still-required item. This is a content-validation question; no ward card exercises it. |

KF-3 successor detail (from `code-lead`): the suggested root cause is in
`unlockCommand()`'s `resolveTokenPair()` plus `conversationCommand()`'s
`unseen-actor` path; the intended smallest fix was a bundle-wide unique exact
name/alias fallback for the item position in `unlock`, `give` and `show` only.
Do not mark those matrix rows covered until the §5.2 question is decided or the
brief is accepted as authority.

## Worktree state at handoff

Committed on this branch: the updated report and the corrected puzzles evidence
note. Left uncommitted for their owners: `docs/coverage/COVERAGE.md`,
`docs/content/entry-interface/npcs.yaml`, the `show`/`give` source and tests
(`PuzzleItemProtection.ts`, `TopicResponse.ts`, `GiveShowTopics.test.ts`,
`TransportName*.test.ts`, `ShowDisplayContract.test.ts`), and the graphify memory
files.

### Autostash conflict resolution

Pulling `main` fast-forwarded to `bce1c57` but the autostash of other sessions'
local work conflicted in ten paths: eight generated or graphify artefacts and
`tests/npcs/SuccessSignalling.test.ts`. Both sides were checked before choosing:
the pulled side contained the current regenerated content and a test that reads
the authored bundle, while the local side carried stale generated output (for
example, pre-rewrite hint ladders naming the chipped corner, and a pinned
`Priya wrote your reason` line that contradicts the approved signed message).
The worktree keeps the pulled versions; the complete local side is preserved in
`stash@{0} : autostash` and in `/tmp/autostash-local.patch`. All non-conflicted
local changes remain in the worktree untouched. Nothing was force-pushed, reset
or cleaned.

KF-3 produced one tracked file before it was stopped:
`tests/parser/OutOfScopeItemFeedback.test.ts`, untracked and deliberately not
committed. The matrix rows and empty slice folder are gitignored.

## To resume (in order)

1. Run the whole-set validation:
   `npm run content:validate` — expect 0 findings across all six ward cards.
   `npcs.yaml` has not been independently validated since the Priya rewrite.
2. Dispatch `content-critic` and `pck-reviewer` in parallel on the four revised
   cards (`rooms.yaml`, `npcs.yaml`, `quizzes.yaml`, `hints.yaml`) with the rule
   IDs in scope. Resolve every finding to **PASS with zero findings**. Only then
   mark the cards `status: approved` and update the scratchpad status files.
3. W6: `npm run content:validate`, `npm run content:generate`,
   `npm run content:verify`. Hand any non-content failure to `code-lead` with the
   command and error.
4. Focused W7 re-check: dispatch `play-tester` with
   `Purpose: content playability and effectiveness review`, `Focus:` the
   Assistance Ward, and tell it CF-9 and KF-1 are deliberately deferred on issues
   #3 and #4 and must not be re-raised as new findings.
5. Commit the remaining content paths, then decide whether to fast-forward
   `content/assistance-ward-w7` and `main`.
6. Delete this file and report.

## Open questions

- Hint ladder level 3 for the Demonstration Ward includes
  `close practice cabinet`, matching `assistance-ward.md` §6 and the instruction
  card; §5.2's shorter list omits it. The writer followed §6. Confirm the close
  step is intended.
- `application-and-ui.md` §5.2 needs a decision on out-of-scope items before KF-3
  can be implemented or its matrix rows covered.
- KF-2 and IF-1 are contract-consistent; any change is a docs decision, not a
  content fix.
