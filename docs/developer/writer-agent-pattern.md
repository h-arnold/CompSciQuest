# Writer skill and contract document pattern

Content writing uses three layers: the single `writer` body plus one skill per
kind, loaded one at a time; one contract document per kind owning every rule
for that kind; and cross-cutting documents holding only shared rules. This doc
owns the structure and templates; the
[style guide](documentation-style-guide.md) owns general writing rules.

## The three layers

| Layer               | Location                                                                                                                                                                            | Owns                                                                                                                                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Writer body + skill | `agents/writer.md`; `.agents/skills/<kind>-writing/SKILL.md`                                                                                                                        | Body: the generic reading list, the pass definitions and the ideation rule. Skill: only its contract-doc pointer, kind-specific further reading, kind-specific pass completion criteria, kind graph check, short checklist and definition-of-done pointer. |
| Contract doc        | `docs/developer/<kind>.md`                                                                                                                                                          | Every authoring and technical rule for the kind, card format, gates, reviewer checks, definition of done and hard constraints. The single source of truth.                                                                                                 |
| Cross-cutting       | `docs/content/narrative-principles.md`, `docs/content/pattern-log.md`, `docs/content/teachable-interactions.md`, `docs/content/world-design.md`, `docs/developer/coverage-rules.md` | Shared rules for all writing; see each document.                                                                                                                                                                                                           |

The `writer` agent (`agents/writer.md`) is the single dispatch target; it loads
one skill at a time and the brief names it. A skill never restates a rule
table, research section or worked example: it names the rule ID and links the
owner, shortening to a link any line that would still be true as one.

## Mandatory reading

The writer body owns the generic reading list (`agents/writer.md`, "Mandatory
reading for every kind"), including the MUST/SHOULD/MUST NOT label legend in
[content-toolchain.md §2](content-toolchain.md#review-labels). When the content
teaches a topic point, the writer also reads that point's **Teacher guidance**
section in `docs/exam-specs/wjec-unit1.md` and teaches to at least that depth
([Teachable interactions](../content/teachable-interactions.md#teachable-interactions)).
Every skill defers to that list and names only the contract doc and any
kind-specific further reading.

This doc adds one rule: the writer reads its contract document **in full
before any other action**; the brief never replaces it.

## The three passes

The writer body owns the pass definitions — thin, playable and enrichment —
and the invariant that IDs, flags, edges and coverage stay stable across them
(`agents/writer.md`, "Passes"). Each skill states only what complete means for
its kind at each pass, citing the contract-doc rules those criteria rest on.
Skills do not restate the pass definitions.

## Ideation briefs

The editor runs the area design stages
([`content-editor.md`](../../agents/content-editor.md#design-stages-w1w2)) and
briefs the writer with the stage's skill. The writer body owns the ideation
rule (`agents/writer.md`, "Ideation briefs") — no output path, no edits, no ID
allocation; the editor curates, the user selects, the editor pins. Skills do
not restate it. A stage may depend on an earlier one (the profile stage
profiles the roster the cast stage pinned), so the brief names every artefact
in scope and every option covers all of them.

## Writer skill template

Keep this shape and keep it short. The contract doc holds the detail.

```md
---
name: <kind>-writing
description: '<one line: what the skill writes and for which pass>'
---

You are writing the <kind> content for CompSciQuest. <One sentence of role.>
This skill covers <rule IDs> in `<contract doc>`.

## Mandatory reading

Read `<contract doc>` in full before any other action; the writer body's
reading list applies. Also read <kind-specific further reading, if any>.

## Passes

<Kind-specific completion criteria per pass, tied to `<contract doc>` rules;
the writer body owns the pass definitions.>

## Graph check

<Kind graph check; see the writer body and
[content-toolchain.md §8](../../../docs/developer/content-toolchain.md#8-interaction-graph).>

## Checklist

<Short kind-specific checklist.>

## Finish

Use the [definition of done](<contract doc anchor>). <Report contents.>

## Constraints and escalation

<Kind-specific hard limits.> Otherwise follow <contract doc escalation
anchor>: return `BLOCKED: <reason> — needs <owner>` rather than guessing;
revise your own card at most two rounds, then escalate.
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
