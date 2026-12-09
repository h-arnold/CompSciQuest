# Writer skill and contract document pattern

Content writing uses three layers: one skill per content kind, loaded by the
single `writer` agent one at a time; one contract document per content kind that
owns every rule for that kind; and cross-cutting documents that hold only rules
shared by all writing. This doc owns that structure and its templates; the
[documentation style guide](documentation-style-guide.md) owns general writing
and ownership rules.

## The three layers

| Layer         | Location                                                                                                         | Owns                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Writer skill  | `.agents/skills/<kind>-writing/SKILL.md`                                                                         | The kind's workflow mapped onto the thin, playable and enrichment passes, the mandatory-reading pointer, the graph queries the kind needs, a short operational checklist of rules that bear repeating, and the definition-of-done pointer.                                                                                                                                                                                            |
| Contract doc  | `docs/developer/<kind>.md`                                                                                       | Every authoring and technical rule for the kind, card format, gates, reviewer checks, definition of done and hard constraints. The single source of truth.                                                                                                                                                                                                                                                                            |
| Cross-cutting | `narrative-principles.md`, `pattern-log.md`, `teachable-interactions.md`, `world-design.md`, `coverage-rules.md` | Rules and guidance for all writing: the prime directive, the harm floor, the register, the tonal modes and the shared N rules in the narrative principles; prose patterns and their status in `pattern-log.md`; the teaching contract in `teachable-interactions.md`; the game-wide frame (premise, pillars, spine, topology) in `world-design.md`; the shared P1/P2 rules in `coverage-rules.md`; and P6 in `application-and-ui.md`. |

The `writer` agent (`agents/writer.md`) is the single dispatch target for all
content work. It loads one skill at a time and finishes a kind before loading
the next; the brief names the skill. A skill never restates a rule table, a
research section or a worked example. It names the rule ID and links to the
owning section. If a line in a skill would still be true when shortened to a
link, shorten it.

## Mandatory reading

The writer reads its contract document **in full before any other action**, and
reads `docs/content/narrative-principles.md` in full before writing. The brief
supplies workflow and a short operational checklist; it never replaces the
contract doc. Alongside those two documents, the writer reads the named sections
of the other cross-cutting documents, `docs/content/world-design.md` for the
game-wide frame, `docs/developer/coverage-rules.md` for the coverage rules, any
difficulty document named by its kind, and the brief. When the brief includes
teachable interactions, the writer also reads the relevant **Teacher guidance**
sections of `docs/exam-specs/wjec-unit1.md` directly and teaches to at least
their depth
([Teachable interactions](../content/teachable-interactions.md#teachable-interactions)).
Every skill names the same reading list.

Authoring rules come first in each contract doc: the reader starts with the
exchange, scene or mechanic the player should experience, then meets the
technical contract that delivers it. Code and data tables serve the narrative;
they do not define it.

## The three passes

Each skill maps the area-level passes onto its kind:

- **Thin.** Write a structurally valid card with real IDs and real
  dependencies: every gate passes, flags have producers, puzzles carry two
  discoverable clues, quizzes carry AO1 and AO2, hints carry 2–4 levels. Prove
  the game logic works and the right elements happen in the right order. Terse,
  never draft.
- **Playable.** Expand prose to finished quality for quest and task content
  only: NPCs, items, rooms, narrative and flair. Establish each actor's voice
  here. Add no incidental content, and change no IDs, flags, edges, clue
  placements, topic IDs, scores or coverage claims.
- **Enrichment.** After acceptance, add incidental scenery, conversations and
  interactive items not tied to the main quest, and check new dialogue stays
  in the voice established in playable. Add no flag, puzzle, quiz content,
  topic ID, score or coverage claim.

## Ideation briefs

A writer may be briefed to propose rather than to author. The editor runs the
area design stages
([`content-editor.md`](../../.opencode/agents/content-editor.md#design-stages-w1w2))
and briefs the writer with the stage's skill for options. An ideation brief
names no output path: the writer returns two or three options in its final
message, edits no file, and allocates no ID or alias, because the editor
curates, the user selects and the editor pins the choice. Each skill says this
in one short paragraph, so the writer knows the difference between a design
stage and a card job.

A stage may depend on an earlier one: the profile stage profiles the roster the
cast stage pinned. The brief names the artefacts in scope and every option
covers all of them, so the writer never fills in a character the design has not
chosen.

## Writer skill template

Keep this shape and keep it short. The contract doc holds the detail.

```md
---
name: <kind>-writing
description: '<one line: what the skill writes and for which pass>'
---

You are writing the <kind> content for CompSciQuest. <One sentence of role.>

**Mandatory reading.** Before any other action, read `<contract doc>` in full.
It owns every <kind> content and technical rule; the brief adds only workflow
and a short operational checklist and never replaces the document. Read
`docs/content/narrative-principles.md` in full, along with <other cross-cutting
sections>, `docs/content/world-design.md`, `docs/developer/coverage-rules.md`,
<difficulty doc where relevant> and the brief. When the brief includes
teachable interactions, read the relevant **Teacher guidance** sections in
`docs/exam-specs/wjec-unit1.md` directly and teach to at least their depth
([Teachable interactions](../content/teachable-interactions.md#teachable-interactions)).
In a card brief the output path is given in the brief and always ends in
`<file>.yaml`; write only that file. Use block scalars for prose, keep authoring
metadata under `authoring:`, and never edit the schema, validator, generator or
generated TypeScript.

**The passes.** The brief names the pass:

- Thin — write a structurally valid card with real IDs and real dependencies;
  every gate passes. Prove the logic works and the right elements happen in
  the right order. Terse, never draft.
- Playable — expand prose to finished quality for quest and task content only;
  establish NPC voice and narrative flair. Add no incidental content and change
  no IDs, flags, edges or coverage claims.
- Enrichment — after acceptance, add incidental scenery, conversations and
  interactive items not tied to the main quest; check new dialogue stays in
  the established voice. Add no flags, puzzles, quiz content, topic IDs,
  scores or coverage claims.

**Ideation briefs.** When the brief asks for options and names no output path,
this is a design stage, not a card job. Return two or three options in your
final message, edit no file, and allocate no ID or alias: the editor curates,
the user selects, and the editor pins the choice. Each option must reach the
depth the brief asks for. Name the rule IDs each option depends on.

Rules you own: <rule IDs> in `<contract doc>`, plus the shared N rules in
`narrative-principles.md` and `world-design.md` and the shared P rules in
`coverage-rules.md`.

## Finish

Use the [definition of done](<contract doc anchor>). <Report contents.>

## Constraints and escalation

<Kind-specific hard limits.> For every other blocker and for the review loop,
follow <contract doc escalation anchor>: return `BLOCKED: <reason> — needs
<owner>` rather than guessing, revise only your own card for at most two rounds,
then escalate to the editor.
```

## Contract document template

Keep the runtime contract intact but lead with the authoring rules.

```md
# <Kind>

<One or two sentences: what the kind is and what this document owns. State that
the writer must read it in full and that the brief is only a workflow
checklist. Give a rule map of anchors.>

## Write the <thing> first

<Authoring rule table: ID, test, MUST, SHOULD, MUST NOT, related IDs. Follow it
with a short example and non-example.>

## <Metadata or card-shape rules owned by this kind>

## 1. Scope

## 2. Model

<Existing numbered runtime sections stay in place.>

## <next number>. Card format

## <next number>. Reviewer and playtest checks

## <next number>. Structural validation gates

## <next number>. Agent acceptance

### <next number>.1 Definition of done

### <next number>.2 Hard constraints and escalation
```

## Keep one owner per rule

The full statement of a rule lives in one doc. Where another doc needs the rule,
it names the ID and links to the owner. Rule IDs are stable when a rule moves:
update the rule's owning document, the skill's mandatory-reading pointer and
every link that cited the old location. Cross-cutting docs gain no
kind-specific detail, and contract docs gain no rule that applies to every
kind.
