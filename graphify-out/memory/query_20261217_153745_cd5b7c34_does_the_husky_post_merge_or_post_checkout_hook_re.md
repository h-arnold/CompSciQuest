---
type: "dead_end"
date: "2026-12-17T15:37:45.738566+00:00"
question: "Does the husky post-merge or post-checkout hook repeatedly append the prime-directive marker or guard it?"
contributor: "graphify"
---

# Q: Does the husky post-merge or post-checkout hook repeatedly append the prime-directive marker or guard it?

## Answer

Graph surfaced .husky/post-merge nodes only; no post-checkout nodes. Behaviour settled by shell experiment in a throwaway clone: post-checkout is marker-guarded (no repeat append) but never updates on text change; marker version bump stacks a second line.