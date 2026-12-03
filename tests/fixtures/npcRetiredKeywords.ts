// Small deterministic parsed card set for the retired-keyword gate modes.
// Nothing is read from disk; every entry is an inline test literal.
import {
  AREA_ID,
  parsedCard,
  parsedSet,
  type ParsedCardSet,
} from './contentToolchain';

type Data = Record<string, unknown>;

// Assumed API (plan §5 item 4): generation passes an explicit options object
// that keeps topicOverlap enabled while disabling the retired keyword clause.
// The exact flag name is the seam the implementer adds; this fixture isolates
// it so one change updates every E-03 assertion.
export const GENERATION_OPTIONS = {
  topicOverlap: true,
  retiredKeywordFindings: false,
} as const;

const SPECIAL_KEYWORDS = ['lamplight'];

function definition(overrides: Data = {}): Data {
  return {
    id: `area-${AREA_ID}`,
    worldId: `world-${AREA_ID}`,
    name: 'The Switchyard',
    startRoomId: 'room-binary-hall',
    lives: 3,
    ...overrides,
  };
}

function roomData(id: string): Data {
  return {
    id,
    title: `Room ${id}`,
    description: `The ${id} description.`,
    exits: [],
    score: 0,
  };
}

export function withOverlappingAskTell(cards: ParsedCardSet): ParsedCardSet {
  const duplicated = { ...cards.cards[1]?.data };
  const topics = [
    {
      id: 'topic-first',
      actorId: 'npc-archivist',
      match: { kind: 'askTell', objectIds: ['alpha'] },
      isActive: { kind: 'flag-set', flag: 'bins-labelled' },
      responses: ['First reply.'],
      strategy: { kind: 'once' },
      effects: [],
      prompt: '(First prompt.)',
    },
    {
      id: 'topic-second',
      actorId: 'npc-archivist',
      match: { kind: 'askTell', objectIds: ['beta'] },
      isActive: { kind: 'flag-set', flag: 'bins-labelled' },
      responses: ['Second reply.'],
      strategy: { kind: 'once' },
      effects: [],
      prompt: '(Second prompt.)',
    },
  ];
  return {
    cards: cards.cards.map((card, index) =>
      index === 1
        ? {
            path: card.path,
            data: { ...duplicated, conversationTopics: topics },
          }
        : card,
    ),
  };
}

export function specialKeywordCards(): ParsedCardSet {
  return parsedSet(
    parsedCard(`${AREA_ID}/rooms.yaml`, {
      kind: 'area',
      areaId: AREA_ID,
      definition: definition(),
      worlds: [
        {
          id: `world-${AREA_ID}`,
          name: 'The Switchyard',
          areaIds: [`area-${AREA_ID}`],
          startAreaId: `area-${AREA_ID}`,
          lives: 3,
        },
      ],
      rooms: [roomData('room-binary-hall')],
      items: [
        {
          id: 'item-register-cache',
          name: 'register cache',
          aliases: ['cache'],
          portable: true,
          description: 'A cache.',
          initialRoom: 'room-binary-hall',
        },
      ],
    }),
    parsedCard(`${AREA_ID}/npcs.yaml`, {
      kind: 'npc',
      actors: [
        {
          id: 'npc-archivist',
          aliases: ['archivist'],
          initialStateId: 'actorstate-ready',
        },
      ],
      actorStates: [
        {
          id: 'actorstate-ready',
          stateDesc: 'Ready.',
          specialDesc: 'Waits.',
        },
      ],
      conversationTopics: [
        {
          id: 'topic-data-types',
          actorId: 'npc-archivist',
          match: { kind: 'special', keywords: SPECIAL_KEYWORDS },
          isActive: { kind: 'flag-set', flag: 'bins-labelled' },
          responses: ['Types sort the world.'],
          strategy: { kind: 'once' },
          effects: [],
          prompt: '(You could ask about data types.)',
        },
      ],
      conversationNodes: [
        {
          id: 'node-data-types',
          actorId: 'npc-archivist',
          isSticky: false,
          topicIds: ['topic-data-types'],
          defaultTopicId: 'topic-data-types',
          authoring: { reserved: true, note: 'Reserved teaching beat.' },
        },
      ],
    }),
    parsedCard(`${AREA_ID}/quizzes.yaml`, {
      kind: 'quiz',
      quizzes: [
        {
          id: 'quiz-data-types',
          topicId: 'data-types',
          score: 1,
          questionIds: ['q-data-types-1', 'q-data-types-2'],
          passMark: 1,
          onPass: [
            { kind: 'complete-topic', topicId: 'data-types' },
            {
              kind: 'set-flag',
              flag: 'quiz-passed:quiz-data-types',
              value: true,
            },
            { kind: 'set-flag', flag: 'bins-labelled', value: true },
          ],
          onFail: [
            {
              kind: 'change-lives',
              delta: -1,
              reason: 'A wrong answer costs a life.',
            },
          ],
        },
      ],
      questions: [
        {
          id: 'q-data-types-1',
          prompt: 'Which type holds a whole number?',
          options: ['integer', 'real'],
          correctOptionIds: [0],
          explanation: 'An integer is a whole number.',
          authoring: { assessmentObjective: 'AO1', difficulty: 'easy' },
        },
        {
          id: 'q-data-types-2',
          prompt: 'Which type holds text?',
          options: ['string', 'character'],
          correctOptionIds: [0],
          explanation: 'A string holds a sequence of characters.',
          authoring: { assessmentObjective: 'AO2', difficulty: 'easy' },
        },
      ],
    }),
    parsedCard(`${AREA_ID}/puzzles.yaml`, {
      kind: 'puzzle',
      puzzles: [],
    }),
    parsedCard(`${AREA_ID}/hazards.yaml`, {
      kind: 'hazard',
      hazards: [],
    }),
    parsedCard(`${AREA_ID}/hints.yaml`, {
      kind: 'hint',
      hintSequences: [],
    }),
    parsedCard('spec-topics.yaml', {
      kind: 'spec-topics',
      topics: [
        {
          id: 'data-types',
          title: 'Data types',
          specReference: '§1.2.1',
          codeLocation: 'src/content/authored/rooms.ts',
          status: 'covered',
          evidence: 'The hall teaches the five types.',
          roomIds: ['room-binary-hall'],
          maxScore: 2,
        },
      ],
    }),
  );
}
