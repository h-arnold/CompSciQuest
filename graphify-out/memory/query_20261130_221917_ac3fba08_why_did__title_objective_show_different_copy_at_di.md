---
type: "query"
date: "2026-11-30T22:19:17.398864+00:00"
question: "Why did .title-objective show different copy at different times during title-copy-sync verification"
contributor: "graphify"
outcome: "useful"
source_nodes: ["TitleScreen", "DEFAULT_TITLE_COPY", "TitleCopy"]
---

# Q: Why did .title-objective show different copy at different times during title-copy-sync verification

## Answer

The title copy is static from DEFAULT_TITLE_COPY in src/ui/TitleScreen.ts (TitleCopy interface L4, DEFAULT_TITLE_COPY L11, rendered at L36, Continue gating at L50). The register text vs ducks text difference was not app state: the dev server on port 5173 belongs to the glowing-sailor worktree (HEAD 4061a63) whose TitleScreen.ts still holds the old register text, while the main repo committed the new ducks copy in 523f10c. The served app at the brief's URL is a stale checkout, so point 2 failed as served while the new code rendered the exact expected text when observed on the main repo server.

## Outcome

- Signal: useful

## Source Nodes

- TitleScreen
- DEFAULT_TITLE_COPY
- TitleCopy