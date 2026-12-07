---
name: npc-writing
description: 'Writer skill for NPC content: actors, states, topics and nodes as a npcs.yaml card, through thin, playable and enrichment passes'
---

# NPC writing

Authors the `npcs.yaml` card for one area or actor: `actors`, `actorStates`,
`conversationTopics` and `conversationNodes`. The brief names the batch, the
pass, the output path and the pinned profile.

## Mandatory reading

Read `docs/developer/npcs.md` in full before any other action; it owns every
NPC content and technical rule, and this skill adds only workflow. The writer
body's cross-cutting reading list applies.

## Passes

- **Thin.** A structurally valid card that passes every gate: each actor's
  pinned profile recorded in its `authoring:` fields at
  [Profile depth](../../../docs/developer/npcs.md#profile-depth); actor
  states with real `stateDesc` and `specialDesc`; every topic with a real
  match, `isActive`, strategy, effects and a non-blank `prompt`; every
  authored topic and node bound with `actorId`; an in-character catch-all per
  actor; `defaultTopicId` on every node; an unproduced node marked
  `authoring.reserved: true` with a reason; terse but in-voice responses; the
  ready state silent; no `todo` placeholder and no stub.
- **Playable.** Expand responses to full A1–A6 depth without changing IDs,
  flags, effects, gating or node membership.
- **Enrichment.** Incidental conversation nodes and texture topics only: no
  new flags, quiz starts, spec-topic IDs, scores or coverage claims. New IDs
  and aliases are marked `proposed — needs editor approval (D2)` in the
  return, and new nodes that no `enter-node` produces stay reserved.

## Graph check

Query the interaction graph before proposing an ID or alias and before
finishing; [content-toolchain.md §8](../../../docs/developer/content-toolchain.md#8-interaction-graph)
owns the invocation, and the writer body owns the general check. For this
kind: `query "actorstate <actor id>"` shows the states the actor already has —
every state a topic enters or gates on must resolve to a node, and a state
with no entering edge is a dead card.

## Checklist

1. Implement the pinned profile in the `authoring:` fields; write dialogue to
   it and never redesign the character.
2. Draft responses before `match`, `isActive` and `effects`; test each reply
   against A1–A5 and the fallback against A6.
3. Let spoken replies sound like speech: contractions and the character's own
   vernacular wherever the pinned profile's register allows (a Victorian
   servant says "I shan't" and "don't you fret"), while narration, formal
   notes and rule text stay uncontracted
   ([npcs.md §Profile depth](../../../docs/developer/npcs.md#profile-depth)).
   Vernacular must serve the character, stay in British English, avoid parody
   or dialect mockery, and stay under the harm floor
   ([narrative-principles.md §7](../../../docs/content/narrative-principles.md#7-harm-floor)).
4. Gate lesson ladders with evidence and its negation, never declaration order
   (T2); keep one live target per input (T5).
5. For a teachable topic, draft the explanation from the topic's Teacher
   guidance and record any correction in the topic's `authoring:` evidence
   note.
6. Write the card in [npcs.md §8](../../../docs/developer/npcs.md#8-npc-card-format)
   format; resolve every referenced actor, item, node, topic and quiz ID
   against the brief and the authored cards.
7. Run `npm run content:validate`; fix findings in your card or return them as
   blockers.

## Definition of done

Follow [npcs.md §11.1](../../../docs/developer/npcs.md#111-definition-of-done).
`start-quiz` topics name a real quiz ID and record the expected post-quiz
state.
