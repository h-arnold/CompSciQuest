# Developer documentation index

This index names the subject each developer doc owns. See
[documentation-style-guide.md](documentation-style-guide.md) for the ownership
and writing rules.

## Style and governance

| Doc                                                          | Owns                                      |
| ------------------------------------------------------------ | ----------------------------------------- |
| [documentation-style-guide.md](documentation-style-guide.md) | Writing rules, ownership and audit scope. |
| [README.md](README.md)                                       | This index.                               |

## Environment

| Doc                                | Owns                                                                    |
| ---------------------------------- | ----------------------------------------------------------------------- |
| [devcontainer.md](devcontainer.md) | Devcontainer image, pinned tools, bind mounts and local check commands. |

## Architecture and cross-cutting contracts

| Doc                                            | Owns                                                                                                                                                                                      |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [architecture.md](architecture.md)             | Layer boundaries and dependency direction, module layout, module responsibilities and code conventions.                                                                                   |
| [testing.md](testing.md)                       | Testing strategy: verification evidence, red-first scope, test-value filter, generated-copy pinning and committed save fixtures.                                                          |
| [ci.md](ci.md)                                 | CI pipeline and Pages deployment: branch model, triggers, the enhance job, gate order, generated-content drift check, what each run publishes, and how deployment is gated.               |
| [shared-rules.md](shared-rules.md)             | Conditions, triggers, effects, scheduler, seeded `Random`; owns the turn-pipeline contract.                                                                                               |
| [application-and-ui.md](application-and-ui.md) | Application shell and content bundle: boot, Game façade, Command/GameEvent unions, UI view model, behavioural signatures, effect/event mapping, win check and Markdown affordances (N10). |
| [storage-schema.md](storage-schema.md)         | Save DTOs, validation, `LoadResult`, quarantine, restore-time derivation.                                                                                                                 |
| [agent-config-sync.md](agent-config-sync.md)   | How `npm run sync:vibe` keeps agent instructions and shared config single-sourced across OpenCode and Vibe.                                                                               |

## Content pipeline

| Doc                                                | Owns                                                                                                                                                             |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [content-toolchain.md](content-toolchain.md)       | YAML authoring format, review labels, D/V1 rules, scaffolds, Zod shapes, validator, generator, committed generated TypeScript and the derived interaction graph. |
| [coverage-rules.md](coverage-rules.md)             | Coverage rules: topic registration (P1), the three-beat rule (P2), evidence before `covered`, and `spec-topics.yaml` as the coverage authority.                  |
| [writer-agent-pattern.md](writer-agent-pattern.md) | The three layers of content writing — writer skill, contract document, cross-cutting rules — editor workflow skills, and the templates for the first two.        |
| [quests.md](quests.md)                             | Quest card contract (draft): area quest, group, chain and step shape, narrative fields, references, renderer and the `quest-content` gate.                       |

## Subsystems

| Doc                      | Owns                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| [areas.md](areas.md)     | Area, room and item authoring (N4–N6, N8; applies N11), card format, world ownership, exits and the duck collectible contract. |
| [combat.md](combat.md)   | Quiz authoring (P3–P5) and adversarial combat: grading, pass/fail effects, retries, seeded question order.                     |
| [hazards.md](hazards.md) | Hazard authoring (H1), the game-wide hazard palette and declarative, scheduled life-loss rules.                                |
| [hints.md](hints.md)     | Hint authoring (H2, H3): escalating ladders, cooldowns and score penalties.                                                    |
| [npcs.md](npcs.md)       | NPC authoring (A1–A6, T1–T6), actors, states, topics, `ConvNode`, knowledge gating and topic resolution.                       |
| [puzzles.md](puzzles.md) | Puzzle authoring (N7) and action-flag completion, rewards and Puzzle Dependency Graph validation.                              |

## Documentation outside this folder

- `docs/content/` — authored game content and its canonical records.
- [world-design.md](../content/world-design.md) owns the game-wide narrative frame.
- [Difficulty and fairness](../content/difficulty-and-fairness.md) owns
  cross-content guidance on puzzle fairness, clue access, hints, combat
  readability, failure and playtest difficulty.
- [narrative-principles.md](../content/narrative-principles.md) owns
  readability, including the named response non-examples, register and tonal
  modes.
- [teachable-interactions.md](../content/teachable-interactions.md) owns how a
  reply, item text, quiz explanation or hint teaches a topic point, including
  one-takeaway teaching density across the chain.
- [pattern-log.md](../content/pattern-log.md) records prose patterns and their
  status.
- [walkthrough.md](../content/walkthrough.md) — V4 trace: chosen path, gates and
  reachability.
- `docs/content/topics/<section>.md` — zone design until the area's quests
  card is fleshed out at Pass 2.
- `docs/content/spec-topics.yaml` — the coverage authority
  ([coverage-rules.md](coverage-rules.md)); the coverage graph built from
  `docs/` is the derived evidence view.
- `docs/exam-specs/` — read-only authority for course facts.
- `docs/feature-plans/` — user-owned plan and decision records, outside
  docs-agent ownership and documentation audits.
- Root `README.md` — game introduction and overview.
- Root `AGENTS.md` — delegation contract and routing.
