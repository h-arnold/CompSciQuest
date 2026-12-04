---
name: quiz-writing
description: 'Writer skill for quiz combat: quizzes and questions as a quizzes.yaml card, through thin, playable and enrichment passes'
---

# Quiz writing

Authors the `quizzes.yaml` card for one area: the `quizzes` and `questions`
collections. The brief names the batch, the pass, the output path and the
topics each quiz assesses.

## Mandatory reading

Read `docs/developer/combat.md` in full before any other action; it owns every
quiz content and technical rule, and this skill adds only workflow. Also read
`docs/developer/shared-rules.md` §3 and §5 and
`docs/content/difficulty-and-fairness.md`. The writer body's cross-cutting
reading list applies.

## Passes

- **Thin.** A structurally valid card that passes every gate, with real quiz
  facts: every question has a key in range, a non-empty explanation, an
  `authoring.misconception`, an assessment-objective tag and a difficulty; a
  `passMark` within range; `onPass` and `onFail` wired as the contract
  requires; every key and distractor grounded in a cited section of
  `docs/exam-specs/wjec-unit1.md`. Terse stems and explanations, no `todo`
  placeholder and no stub.
- **Playable.** Expand stems, options and explanations to full fairness depth
  (P4, P3) without changing IDs, keys, `passMark`, effects, topic or actor
  bindings, or coverage.
- **Enrichment.** Wording texture in existing explanations only. No new
  questions, quizzes, flags, spec-topic IDs, scores or coverage claims: new
  quiz content is a playable-pass batch, never an enrichment one.

## Graph check

Query the interaction graph before proposing an ID or alias and before
finishing; [content-toolchain.md §8](../../../docs/developer/content-toolchain.md#8-interaction-graph)
owns the invocation, and the writer body owns the general check. For this
kind: the pinned topic's `starts-quiz` edge must exist, every `questionIds`
entry must resolve (`contains-question`), and a quiz whose spec topic carries
no `references-spec-topic` edge is teaching nothing the brief can evidence.

## Checklist

1. Take quiz, question, actor and topic IDs from the brief and the authored
   cards; the topic ID resolves from `docs/content/spec-topics.yaml` (P1).
2. Ground each explanation in the topic's Teacher guidance; where the guidance
   is garbled, explain the corrected version and record it under `authoring:`.
3. Write the card in [combat.md §6](../../../docs/developer/combat.md#6-card-format)
   format: `correctOptionIds` 0-based, no score written, no timer implied.
4. Run `npm run content:validate` (`quiz-content` gate) and fix every finding
   in this card.
5. Confirm no answer is revealed before selection.

## Definition of done

Follow [combat.md §8.1](../../../docs/developer/combat.md#81-definition-of-done).
The report names the card path, quiz and question IDs, the AO mix, the
readability and retry-friction check and flagged assumptions.
