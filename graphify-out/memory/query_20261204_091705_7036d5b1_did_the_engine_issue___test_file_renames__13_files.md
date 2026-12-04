---
type: "query"
date: "2026-12-04T09:17:05.923676+00:00"
question: "Did the engine-issue-* test-file renames (13 files) propagate to the code graph, with no tests/ engine-issue nodes left?"
contributor: "graphify"
outcome: "useful"
---

# Q: Did the engine-issue-* test-file renames (13 files) propagate to the code graph, with no tests/ engine-issue nodes left?

## Answer

Yes. After git mv + graphify update .: zero 'source_file:tests/*engine-issue*' nodes remain; new nodes exist for Autosave.test.ts (121), ScoreGain.test.ts (16), PassMark.test.ts (31), Activation.test.ts (22), Freshstart.test.ts, SaveConfirm.test.ts. Remaining 'engine-issue' occurrences (295) are exclusively e2e/engine-issue-*.spec.ts nodes owned by the parallel e2e rename slice — untouched here.

## Outcome

- Signal: useful