// Regressions for W7R-NPC-01/g (npcs.md §3/§5; W7-HANDOFF.md §103 fix 2).
// The approved locality contract supersedes the historical inactive-exact
// preference: an inactive exact handoff now falls through normal compatible
// selection without exact quiz, flag or use effects. A command-incompatible
// exact handoff still cannot fall through to another concrete topic. The five
// spoken phrases are the row's own literals; every topic ID, actor ID, authored
// response and producer flag below comes from the generated authored bundle.
// Storage, clock and randomness stay injected through the W7 fixtures.
//
// Re-anchored after the Relay Tower regeneration. Each retired Switchyard handoff
// has been mapped to its accepted teaching beat and quiz ID. The accepted NPC
// cards carry one teaching beat, one clue, one quest and one catch all per actor,
// so the retired known-state "AltTopic" decoy has been replaced by the accepted
// clue topic. The decoy still occupies the same role: a second compatible topic
// that must not answer when the exact handoff is inactive. No assertion about
// quiz-started, flags, topic uses or state snapshots has been weakened.
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/core/GameState';
import { authoredBundle } from '../fixtures/authored';
import {
  defaultTopic,
  npcBundle,
  npcDto,
  npcState,
  READY,
  spokenTexts,
  submitNpc,
  topic,
} from '../fixtures/npcs';

interface HandoffCase {
  readonly phrase: string;
  readonly actorId: string;
  readonly actorAlias: string;
  readonly exactTopicId: string;
  readonly decoyTopicId: string;
  readonly incompatibleTopicId: string;
  readonly exactFlag: string;
  readonly authoredQuizId: string;
}

// IDs verified against src/content/authored/conversation-topics.ts and
// src/content/authored/quizzes.ts; no card or course fact is invented here.
// The phrase is the accepted teaching topic's declared askTell object ID.
const HANDOFFS = [
  {
    phrase: 'number-conversion',
    actorId: 'npc-carry-surveyor',
    actorAlias: 'surveyor',
    exactTopicId: 'topic-surveyor-conversion-lesson',
    decoyTopicId: 'topic-surveyor-lamp-clue',
    incompatibleTopicId: 'topic-surveyor-quest-c2',
    exactFlag: 'counting-done',
    authoredQuizId: 'quiz-relay-conversion',
  },
  {
    phrase: 'character-representation',
    actorId: 'npc-character-registrar',
    actorAlias: 'character registrar',
    exactTopicId: 'topic-registrar-characters-lesson',
    decoyTopicId: 'topic-registrar-glyph-clue',
    incompatibleTopicId: 'topic-registrar-quest-c3',
    exactFlag: 'glyphs-verified',
    authoredQuizId: 'quiz-relay-characters',
  },
  {
    phrase: 'graphics-representation',
    actorId: 'npc-mosaic-framer',
    actorAlias: 'framer',
    exactTopicId: 'topic-framer-graphics-lesson',
    decoyTopicId: 'topic-framer-frame-clue',
    incompatibleTopicId: 'topic-framer-quest-c4',
    exactFlag: 'mosaic-framed',
    authoredQuizId: 'quiz-relay-graphics',
  },
  {
    phrase: 'data-storage-units',
    actorId: 'npc-capacity-auditor',
    actorAlias: 'auditor',
    exactTopicId: 'topic-auditor-capacity-lesson',
    decoyTopicId: 'topic-auditor-ladder-clue',
    incompatibleTopicId: 'topic-auditor-quest-c6',
    exactFlag: 'capacity-sealed',
    authoredQuizId: 'quiz-relay-capacity',
  },
  {
    phrase: 'data-compression',
    actorId: 'npc-archive-packer',
    actorAlias: 'packer',
    exactTopicId: 'topic-packer-compression-lesson',
    decoyTopicId: 'topic-packer-press-clue',
    incompatibleTopicId: 'topic-packer-quest-c7',
    exactFlag: 'archive-packed',
    authoredQuizId: 'quiz-relay-compression',
  },
] as const satisfies readonly HandoffCase[];

const DECOY_REPLY = 'A different topic answers.';
const DEFAULT_REPLY = 'The keeper changes the subject.';
const INCOMPATIBLE_REPLY = 'An incompatible topic answers.';
const NEVER_SET_FLAG = 'w7r-g-never-set';

function authoredResponse(topicId: string): string {
  const response =
    authoredBundle.conversationTopics.getById(topicId)?.responses[0];
  expect(response, `${topicId} must have an authored response`).toBeDefined();
  expect(response).not.toBe(DECOY_REPLY);
  expect(response).not.toBe(DEFAULT_REPLY);
  return response ?? '';
}

function authoredQuizId(quizId: string): void {
  expect(
    authoredBundle.quizzes.getById(quizId),
    `${quizId} must be authored`,
  ).toBeDefined();
}

function concreteSnapshot(
  state: GameState,
  actorId: string,
  shouldIncludeTopicUses: boolean = true,
): string {
  return JSON.stringify({
    flags: state.flags,
    knownTopics: state.npcs[actorId]?.knownTopics,
    activeNodeId: state.npcs[actorId]?.activeNodeId,
    ...(shouldIncludeTopicUses && {
      topicUses: state.npcs[actorId]?.topicUses,
    }),
    inventories: Object.fromEntries(
      Object.entries(state.npcs).map(([id, npc]) => [id, [...npc.inventory]]),
    ),
    playerInventory: [...state.player.inventory],
    score: state.score,
    position: state.player.position,
  });
}

function askState(actorId: string): GameState {
  return npcState({ npcs: { [actorId]: npcDto({ stateId: READY }) } });
}

function decoy(topicId: string, phrase: string) {
  return topic({
    id: topicId,
    match: { kind: 'askTell', objectIds: [phrase] },
    isActive: { kind: 'flag-set', flag: NEVER_SET_FLAG },
    responses: [DECOY_REPLY],
    effects: [{ kind: 'set-flag', flag: `${topicId}-chosen`, value: true }],
  });
}

describe('W7R-NPC-01/g inactive exact handoff fallthrough', () => {
  it.each(HANDOFFS)(
    'W7R-NPC-01/g: the inactive $phrase handoff falls through to the active default without exact effects',
    async ({
      phrase,
      actorId,
      actorAlias,
      exactTopicId,
      decoyTopicId,
      incompatibleTopicId,
      exactFlag,
      authoredQuizId: quizId,
    }) => {
      const authoredReply = authoredResponse(exactTopicId);
      authoredQuizId(quizId);
      const bundle = npcBundle({
        actors: [{ id: actorId, aliases: [actorAlias], initialStateId: READY }],
        topics: [
          decoy(decoyTopicId, phrase),
          topic({
            id: incompatibleTopicId,
            match: { kind: 'tell', objectIds: [phrase] },
            responses: [INCOMPATIBLE_REPLY],
            effects: [
              {
                kind: 'set-flag',
                flag: `${incompatibleTopicId}-chosen`,
                value: true,
              },
            ],
          }),
          topic({
            id: exactTopicId,
            actorId,
            match: { kind: 'askTell', objectIds: [phrase] },
            isActive: { kind: 'flag-set', flag: NEVER_SET_FLAG },
            responses: [authoredReply],
            effects: [
              { kind: 'set-flag', flag: exactFlag, value: true },
              { kind: 'start-quiz', quizId, actorId },
            ],
          }),
          defaultTopic(DEFAULT_REPLY),
        ],
      });
      const state = askState(actorId);
      const before = concreteSnapshot(state, actorId, false);

      const { events } = await submitNpc(
        { kind: 'ask', actorId, topic: phrase },
        { bundle, state },
      );

      expect(spokenTexts(events)).toEqual([DEFAULT_REPLY]);
      expect(spokenTexts(events)).not.toContain(authoredReply);
      expect(
        events.filter(
          (event) => event.type === 'quiz-started' && event.quizId === quizId,
        ),
      ).toEqual([]);
      expect(spokenTexts(events)).not.toContain(DECOY_REPLY);
      expect(spokenTexts(events)).not.toContain(INCOMPATIBLE_REPLY);
      expect(state.flags[exactFlag]).toBeUndefined();
      expect(state.flags[`${decoyTopicId}-chosen`]).toBeUndefined();
      expect(state.flags[`${incompatibleTopicId}-chosen`]).toBeUndefined();
      expect(state.npcs[actorId]?.topicUses[exactTopicId]).toBeUndefined();
      expect(state.npcs[actorId]?.topicUses[decoyTopicId]).toBeUndefined();
      expect(
        state.npcs[actorId]?.topicUses[incompatibleTopicId],
      ).toBeUndefined();
      expect(concreteSnapshot(state, actorId, false)).toBe(before);
    },
  );
});

describe('W7R-NPC-01/g exact handoff no-fallthrough', () => {
  it.each(HANDOFFS)(
    'W7R-NPC-01/g: $phrase does not fall through to another topic when the exact handoff is command-incompatible',
    async ({
      phrase,
      actorId,
      actorAlias,
      exactTopicId,
      decoyTopicId,
      exactFlag,
      authoredQuizId: quizId,
    }) => {
      const authoredReply = authoredResponse(exactTopicId);
      authoredQuizId(quizId);
      const bundle = npcBundle({
        actors: [{ id: actorId, aliases: [actorAlias], initialStateId: READY }],
        topics: [
          decoy(decoyTopicId, phrase),
          topic({
            id: exactTopicId,
            actorId,
            match: { kind: 'tell', objectIds: [phrase] },
            responses: [authoredReply],
            effects: [
              { kind: 'set-flag', flag: exactFlag, value: true },
              { kind: 'start-quiz', quizId, actorId },
            ],
          }),
          defaultTopic(DEFAULT_REPLY),
        ],
      });
      const state = askState(actorId);
      const before = concreteSnapshot(state, actorId);

      const { events } = await submitNpc(
        { kind: 'ask', actorId, topic: phrase },
        { bundle, state },
      );

      expect(spokenTexts(events)).toEqual([DEFAULT_REPLY]);
      expect(spokenTexts(events)).not.toContain(authoredReply);
      expect(spokenTexts(events)).not.toContain(DECOY_REPLY);
      expect(
        events.filter(
          (event) => event.type === 'quiz-started' && event.quizId === quizId,
        ),
      ).toEqual([]);
      expect(state.flags[`${decoyTopicId}-chosen`]).toBeUndefined();
      expect(state.flags[exactFlag]).toBeUndefined();
      expect(concreteSnapshot(state, actorId)).toBe(before);
    },
  );
});
