# Developer documentation index

This index names the subject each developer doc owns. See
[documentation-style-guide.md](documentation-style-guide.md) for the ownership
and writing rules.

## Style and governance

| Doc                                                          | Owns                                                                                                       |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| [documentation-style-guide.md](documentation-style-guide.md) | Writing rules, audience, ownership, decision-record rules and audit scope for all developer documentation. |
| [README.md](README.md)                                       | This index.                                                                                                |

## Environment

| Doc                                | Owns                                                                    |
| ---------------------------------- | ----------------------------------------------------------------------- |
| [devcontainer.md](devcontainer.md) | Devcontainer image, pinned tools, bind mounts and local check commands. |

## Architecture and cross-cutting contracts

| Doc                                            | Owns                                                                                                                                                                               |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [architecture.md](architecture.md)             | Layer boundaries and dependency direction, module layout, module responsibilities and code conventions.                                                                            |
| [testing.md](testing.md)                       | Testing strategy: verification evidence, red-first scope, test-value filter, generated-copy pinning and committed save fixtures.                                                   |
| [ci.md](ci.md)                                 | Push-to-main CI pipeline: trigger set, gate order, generated-content drift check and Pages deployment gating.                                                                      |
| [shared-rules.md](shared-rules.md)             | Conditions, triggers, effects, scheduler, seeded Random; owns the turn-pipeline contract (phase order, event batching and observer ordering).                                      |
| [application-and-ui.md](application-and-ui.md) | Application shell and canonical content bundle: boot, Game façade, Command/GameEvent unions, UI layout and view model, behavioural signatures, effect/event mapping and win check. |
| [storage-schema.md](storage-schema.md)         | Save DTOs, validation, `LoadResult`, quarantine, restore-time derivation.                                                                                                          |
| [agent-config-sync.md](agent-config-sync.md)   | How `npm run sync:vibe` keeps agent instructions and shared config single-sourced across OpenCode and Vibe.                                                                        |

## Content pipeline

| Doc                                                | Owns                                                                                                                                                             |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [content-toolchain.md](content-toolchain.md)       | YAML authoring format, review labels, D/V1 rules, scaffolds, Zod shapes, validator, generator, committed generated TypeScript and the derived interaction graph. |
| [writer-agent-pattern.md](writer-agent-pattern.md) | The three layers of content writing — writer agent file, contract document, cross-cutting rules — and the templates for the first two.                           |

The W1–W7 workflow and its gates live in `.opencode/agents/content-editor.md`.
Content rules live in the bible, `narrative-principles.md`, the subsystem
contract docs and the toolchain.

## Subsystems

| Doc                      | Owns                                                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| [areas.md](areas.md)     | Area, room and item authoring (N4–N6, N8), card format, world ownership and exits.                                    |
| [combat.md](combat.md)   | Quiz authoring (P3–P5) and adversarial combat: questions, grading, pass/fail effects, retries, seeded question order. |
| [hazards.md](hazards.md) | Hazard authoring (H1) and declarative, scheduled life-loss rules.                                                     |
| [hints.md](hints.md)     | Hint authoring (H2, H3): escalating ladders, cooldowns and score penalties.                                           |
| [npcs.md](npcs.md)       | NPC authoring (A1–A6, T1–T6), actors, states, topics, `ConvNode`, knowledge gating and `TopicResolver`.               |
| [puzzles.md](puzzles.md) | Puzzle authoring (N7) and action-flag completion, rewards and Puzzle Dependency Graph validation.                     |

## Documentation outside this folder

- `docs/content/` — authored game content and its canonical records; owned and
  edited by the `docs` agent without clearance from another agent. Design
  decisions stay with the user; course facts stay with `docs/exam-specs/**`.
  [Difficulty and fairness](../content/difficulty-and-fairness.md) owns
  cross-content guidance on puzzle fairness, clue access, hints, combat
  readability, failure and playtest difficulty.
  [narrative-principles.md](../content/narrative-principles.md) owns
  readability, register, the harm floor and the teachable-interaction doctrine.
  [content-bible.md](../content/content-bible.md) owns character voice, its §6
  cast index and §9 tone guide.
- `docs/coverage/COVERAGE.md` — the readable spec → topic → room mapping mirrored
  from `docs/content/spec-topics.yaml`; split-governed (see
  [documentation-style-guide.md](documentation-style-guide.md#coveragemd-is-split-governed)).
- `docs/exam-specs/` — read-only authority for course facts.
- Root `README.md` — game introduction and overview: premise, how the game
  plays, screenshots and pointers into `docs/developer/`.
- Root `AGENTS.md` — delegation contract and routing.
