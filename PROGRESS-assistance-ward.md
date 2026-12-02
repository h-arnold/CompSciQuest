# Assistance Ward — W7 revision progress

**Status:** revision round complete in the cards; W4 re-review, W6 integration and
the focused W7 re-check are still outstanding. The ward is **not accepted**.

**Date:** 2026-12-02
**Branch state at handoff:** local `main`, 2 commits behind `origin/main` when the
round started; rebase not yet run (see "To resume").

This file is a handoff note. The durable record is
`.opencode/scratchpad/content/assistance-ward/` plus the canonical documents named
below; delete this file once the round is committed.

## What happened

The first W7 playtest returned **revision**. The main spine was playable and
C2.1/C2.2/C2.4/C2.5/C2.9 passed, but C2.2a/C2.3/C2.6/C2.8/C2.10/C2.11 passed
with findings and C2.7 failed. The full findings are in
`.opencode/scratchpad/content/assistance-ward/w7-report-summary.md`.

Following the user's decisions, the four content cards were revised:

| Card           | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | State                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `rooms.yaml`   | Records Office restaged: Priya holds the audit card, a pencil for the choice and one for the reason. Audit card now shows `Choice:` / `Reason:` lines, not CHECKED/ASSUMED columns. Key `show`/`give` warning added. Instruction card gained line 5 (`show practice ______`) with Mateo's thumb covering the last two words. Practice block text names the given-away path and says cabinet practice is optional.                                                                                      | validates 0 findings                                                                    |
| `npcs.yaml`    | Priya profile and five topics rewritten: she makes the choice with the player's support and writes her own reason. Prompts: `(What should I do about the audit card, Priya?)`, `(You have the evidence, Priya. You can choose.)`, `(Say why the evidence supports your choice, Priya.)`. Signed message: `REASON record signed: Priya wrote her reason.` Completion reply now answers "Is the ward finished?" directly first (east/north live, usual exits), stamp second. No CHECKED/ASSUMED remains. | writer's own validation unverified (shell denied); covered by the pending whole-set run |
| `quizzes.yaml` | `onPass` now says the audit is passed, keeps the humane sting, and names the final calibration as the one remaining step. Effects, questions, keys, pass mark and score unchanged.                                                                                                                                                                                                                                                                                                                     | validates 0 findings                                                                    |
| `hints.yaml`   | All three ladders rewritten: completion guard first, nudge → structure → procedure, no chipped corner / Priya choice / quiz option / flag / dial setting / final `use`. Intake ladder keeps Nia's observation hers; Demonstration ladder carries the cabinet order and the safe `show`; Orientation ladder starts from the recovery board and the blank record.                                                                                                                                        | writer reported `content:validate` exit 0 (run through a one-off automation)            |

Design record: `docs/content/topics/assistance-ward.md` §9.1 (quiz message),
§9.3 (hint withholding) and the Priya beat were updated before the writers ran.
Walkthrough: `docs/content/walkthrough.md` C2.6/C2.10/C2.11 updated.

## Finding disposition

| Finding                                       | Disposition                                                                  |
| --------------------------------------------- | ---------------------------------------------------------------------------- |
| CF-1 (key `give`)                             | fixed in `rooms.yaml`                                                        |
| CF-2 / CF-3 (Priya choice and reason)         | fixed in `rooms.yaml` + `npcs.yaml`                                          |
| CF-4 (early audit list)                       | closed — brief-versus-trace mismatch; trace expects all four records         |
| CF-5 (hints)                                  | fixed in `hints.yaml`                                                        |
| CF-6 (instruction card)                       | fixed in `rooms.yaml`                                                        |
| CF-7 (quiz start)                             | closed — brief-versus-trace mismatch; quiz starts on the start line          |
| CF-8 (completion reply)                       | fixed in `npcs.yaml`                                                         |
| CF-9 (hub prose)                              | **deferred** by the user to tracking issue **#3** (`network-hub/rooms.yaml`) |
| CF-10 (`onPass`)                              | fixed in `quizzes.yaml`                                                      |
| CF-11 (block warning)                         | fixed in `rooms.yaml`                                                        |
| KF-1 (hint panel persistence)                 | **deferred** by the user to tracking issue **#4**                            |
| KF-2 (exit summary)                           | with `code-lead`; expected to be by the transcript contract                  |
| KF-3 (lost-item refusal)                      | with `code-lead`; fix pending                                                |
| IF-1 (rooms visited)                          | incidental; with `code-lead` for a view-data decision                        |
| Latent protected-`give` + `transfer-item` bug | queued for `code-lead`, not part of this slice                               |

`code-lead` had created the two tracking issues (#3 CF-9, #4 KF-1) and was still
authoring the red tests for KF-3 when this file was written, so KF-2/KF-3/IF-1
remain open. Take its result before W4.

## Commit and push

**The editor session has no shell access** (`shell` is denied, and a shell-action
automation is denied too), so it could not commit or push. `code-lead` has shell
and was asked to commit the content scope to `main` and then publish the same
commit on the feature branch `content/assistance-ward-w7`. The exact commands, if
they have to be run by hand, are:

```bash
cd /workspaces/CompSciQuest
git add docs/content/assistance-ward/rooms.yaml \
        docs/content/assistance-ward/npcs.yaml \
        docs/content/assistance-ward/quizzes.yaml \
        docs/content/assistance-ward/hints.yaml \
        docs/content/topics/assistance-ward.md \
        docs/content/walkthrough.md \
        PROGRESS-assistance-ward.md
git commit -m "content(assistance-ward): apply W7 revision round"
git -c rebase.autoStash=true pull --rebase origin main
git push
# then publish the same commit on a feature branch
git switch -c content/assistance-ward-w7
git push -u origin content/assistance-ward-w7
git switch main
```

Stage explicit paths, then commit without path limits (the pre-commit hook
refuses path-limited commits). Leave other sessions' dirty files alone. The
upstream touches `.opencode/agents/content-editor.md`; confirm any local edit to
it survives the autostash.

## To resume (in order)

1. Take the `code-lead` result and record the two issue URLs here and in the
   scratchpad.
2. Run the whole-set validation:
   `npm run content:validate` — expect 0 findings across all six ward cards.
3. Dispatch `content-critic` and `pck-reviewer` in parallel on the four revised
   cards (`rooms.yaml`, `npcs.yaml`, `quizzes.yaml`, `hints.yaml`) with the rule
   IDs in scope. Resolve every finding to **PASS with zero findings**. Only then
   mark the cards `status: approved`.
4. W6: `npm run content:validate`, `npm run content:generate`,
   `npm run content:verify`. Hand any non-content failure to `code-lead` with the
   command and error.
5. Focused W7 re-check: dispatch `play-tester` with
   `Purpose: content playability and effectiveness review`, `Focus:` the
   Assistance Ward, and tell it CF-9 and KF-1 are deliberately deferred and must
   not be re-raised as new findings.
6. Commit the content round (stage the card/doc/scratchpad paths explicitly,
   then commit without path limits), then `git pull --rebase origin main`.
   The upstream touches `.opencode/agents/content-editor.md`; verify the local
   edit to that file survives.
7. Delete this file, push, and report.

## Open questions

- Tracking issues for CF-9 and KF-1: URLs still needed. Until they exist the
  deferral has no durable link.
- Hint ladder level 3 for the Demonstration Ward includes
  `close practice cabinet`, matching `assistance-ward.md` §6 and the instruction
  card; §5.2's shorter list omits it. The writer followed §6. Confirm the close
  step is intended.
- `npcs.yaml` needs independent validation after the Priya rewrite (the writer's
  shell was denied).
