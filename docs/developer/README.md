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

| Doc                                            | Owns                                                                                                                                                                                                                         |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [architecture.md](architecture.md)             | Layer boundaries and dependency direction, module layout, module responsibilities, code quality standards and TypeScript conventions.                                                                                        |
| [testing.md](testing.md)                       | Testing strategy: verification evidence, red-first scope, test-value filter, generated-copy pinning and committed save fixtures.                                                                                             |
| [ci.md](ci.md)                                 | CI pipeline and Pages deployment: trigger set, gate order, generated-content drift check, published areas and deployment gating.                                                                                             |
| [shared-rules.md](shared-rules.md)             | Conditions, triggers, effects, scheduler, seeded Random; owns the turn-pipeline contract (phase order, event batching and observer ordering).                                                                                |
| [application-and-ui.md](application-and-ui.md) | Application shell and canonical content bundle: boot, Game façade, Command/GameEvent unions, UI layout and view model, behavioural signatures, effect/event mapping, win check and player-facing Markdown affordances (N10). |
| [storage-schema.md](storage-schema.md)         | Save DTOs, validation, `LoadResult`, quarantine, restore-time derivation.                                                                                                                                                    |
| [agent-config-sync.md](agent-config-sync.md)   | How `npm run sync:vibe` keeps agent instructions and shared config single-sourced across OpenCode and Vibe.                                                                                                                  |

## Content pipeline

| Doc                                                | Owns                                                                                                                                                             |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [content-toolchain.md](content-toolchain.md)       | YAML authoring format, review labels, D/V1 rules, scaffolds, Zod shapes, validator, generator, committed generated TypeScript and the derived interaction graph. |
| [coverage-rules.md](coverage-rules.md)             | Coverage rules: topic registration (P1), the three-beat rule (P2), evidence before `covered`, and `spec-topics.yaml` as the coverage authority.                  |
| [writer-agent-pattern.md](writer-agent-pattern.md) | The three layers of content writing — writer agent file, contract document, cross-cutting rules — and the templates for the first two.                           |
| [quests.md](quests.md)                             | Quest card contract: area quest, group and subquest shape, narrative fields, references, renderer and the `quest-content` gate.                                  |

The W1–W7 workflow and its gates live in `agents/content-editor.md`.
Content rules live in `docs/content/world-design.md`,
[coverage-rules.md](coverage-rules.md), `narrative-principles.md`, the subsystem
contract docs and the toolchain.

## Subsystems

| Doc                      | Owns                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| [areas.md](areas.md)     | Area, room and item authoring (N4–N6, N8; applies N11), card format, world ownership, exits and the duck collectible contract. |
| [combat.md](combat.md)   | Quiz authoring (P3–P5) and adversarial combat: questions, grading, pass/fail effects, retries, seeded question order.          |
| [hazards.md](hazards.md) | Hazard authoring (H1), the game-wide hazard palette and declarative, scheduled life-loss rules.                                |
| [hints.md](hints.md)     | Hint authoring (H2, H3): escalating ladders, cooldowns and score penalties.                                                    |
| [npcs.md](npcs.md)       | NPC authoring (A1–A6, T1–T6), actors, states, topics, `ConvNode`, knowledge gating and `TopicResolver`.                        |
| [puzzles.md](puzzles.md) | Puzzle authoring (N7) and action-flag completion, rewards and Puzzle Dependency Graph validation.                              |

## Documentation outside this folder

- `docs/content/` — authored game content and its canonical records; owned and
  edited by the `docs` agent without clearance from another agent. Design
  decisions stay with the user; course facts stay with `docs/exam-specs/**`.
  [world-design.md](../content/world-design.md) owns the game-wide narrative
  frame: premise, pillars, key-node spine and standing topology. Character
  voice is recorded in the owning card's `authoring:` block
  ([content-toolchain.md §2](content-toolchain.md#2-authoring-format)).
  [Difficulty and fairness](../content/difficulty-and-fairness.md) owns
  cross-content guidance on puzzle fairness, clue access, hints, combat
  readability, failure, playtest difficulty and the W7 three-question verdict
  (works, fair, want-to-play) every content-review playtest ends with.
  [narrative-principles.md](../content/narrative-principles.md) owns
  readability, register, the tonal modes and the harm floor.
  [teachable-interactions.md](../content/teachable-interactions.md) owns how a
  reply, item text, quiz explanation or hint teaches a topic point, and
  [pattern-log.md](../content/pattern-log.md) records prose patterns and their
  status.
- `docs/content/spec-topics.yaml` — the coverage authority: every topic's
  status, evidence, room IDs and score budget
  ([coverage-rules.md](coverage-rules.md)); the coverage graph built from
  `docs/` is the derived evidence view.
- `docs/exam-specs/` — read-only authority for course facts.
- Root `README.md` — game introduction and overview: premise, how the game
  plays, screenshots and pointers into `docs/developer/`.
- Root `AGENTS.md` — delegation contract and routing.
