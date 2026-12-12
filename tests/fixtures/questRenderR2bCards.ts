// R2b card literals: the R1 base set extended with the actor, topic, puzzle,
// hazard and spec-topic entries the remaining §5.6 printers need. Assembly
// goes through the same in-memory ContentIo seam as every render fixture (no
// real card set, filesystem, clock, randomness or network).
import { MemoryContentIo } from './contentToolchain';
import {
  HAZARDS_PATH,
  NPCS_PATH,
  PUZZLES_PATH,
  SPEC_TOPICS_PATH,
  renderIo,
  type Data,
} from './questRender';
import {
  ACTOR,
  ACTOR_ALIASED,
  ACTOR_NAMELESS,
  HAZARD_GROUP,
  HAZARD_QUEST,
  ITEM_CACHE,
  NODE_ORDER,
  PUZZLE,
  PUZZLE_MESSAGE,
  PUZZLE_ORDER_ACTIVE,
  PUZZLE_REQUIRED,
  QUIZ,
  SPEC_TOPIC,
  SPEC_TOPIC_TWO,
  STATE_READY,
  TOPIC_BARE,
  TOPIC_ORDER_A,
  TOPIC_ORDER_B,
  TOPIC_TOKEN,
} from './questRenderR2bIds';

function parseCard(path: string): Data {
  return JSON.parse(renderIo([]).contentOf(path)) as Data;
}

function recordsOf(data: Data, key: string): Data[] {
  const value = data[key];
  if (!Array.isArray(value))
    throw new TypeError(`R2b fixture: ${key} is not a list`);
  return value as Data[];
}

function extendNpcs(data: Data): void {
  recordsOf(data, 'actors').push(
    {
      id: ACTOR_ALIASED,
      aliases: ['the envoy'],
      initialStateId: STATE_READY,
    },
    { id: ACTOR_NAMELESS, initialStateId: STATE_READY },
  );
  recordsOf(data, 'conversationTopics').push(
    {
      id: TOPIC_ORDER_A,
      actorId: ACTOR,
      match: { kind: 'askTell', objectIds: [ITEM_CACHE] },
      isActive: { kind: 'flag-set', flag: 'order-a-active' },
      responses: [
        {
          default: 'The first response.',
          variants: [
            {
              when: { kind: 'flag-set', flag: 'order-a-active' },
              text: 'The gated first response.',
            },
          ],
        },
      ],
      strategy: { kind: 'once' },
      effects: [],
      prompt: '(You could ask about the cache.)',
    },
    {
      id: TOPIC_ORDER_B,
      actorId: ACTOR,
      match: { kind: 'askTell', objectIds: [ACTOR] },
      isActive: { kind: 'npc-knows', actorId: ACTOR, topicId: TOPIC_TOKEN },
      responses: ['The second response.', 'The closing response.'],
      strategy: { kind: 'once' },
      effects: [],
      prompt: '(You could ask about the archivist.)',
    },
    {
      // No match and no isActive, two entries under one `once` strategy:
      // QR-FMT-13 pins the action-plus-indexed-reply form with no meta line.
      id: TOPIC_BARE,
      actorId: ACTOR,
      responses: ['Bare first response.', 'Bare second response.'],
      strategy: { kind: 'once' },
      effects: [],
      prompt: '(You could ask about nothing.)',
    },
  );
  // Revision 2 (finding 3): a node embedding TOPIC_ORDER_A by ID, so the
  // same topic can print standalone and node-embedded in one render.
  // TOPIC_ORDER_B is the node default, so TOPIC_ORDER_A carries no
  // `(default)` suffix on its embedded lead-in.
  recordsOf(data, 'conversationNodes').push({
    id: NODE_ORDER,
    actorId: ACTOR,
    isSticky: false,
    topicIds: [TOPIC_ORDER_A, TOPIC_ORDER_B],
    defaultTopicId: TOPIC_ORDER_B,
  });
}

function extendPuzzles(data: Data): void {
  recordsOf(data, 'puzzles').push(
    {
      id: PUZZLE_REQUIRED,
      topicId: SPEC_TOPIC,
      score: 2,
      requirements: [
        {
          kind: 'all',
          of: [
            { kind: 'flag-set', flag: 'bins-labelled' },
            { kind: 'puzzle-solved', puzzleId: PUZZLE },
            { kind: 'quiz-passed', quizId: QUIZ },
            { kind: 'not', of: { kind: 'has-item', itemId: ITEM_CACHE } },
            {
              kind: 'npc-knows',
              actorId: ACTOR,
              topicId: TOPIC_TOKEN,
            },
          ],
        },
      ],
      onSolve: [
        { kind: 'message', text: 'The required message.' },
        { kind: 'set-flag', flag: 'required-solved', value: true },
      ],
      dependsOn: [PUZZLE],
    },
    {
      id: PUZZLE_MESSAGE,
      topicId: SPEC_TOPIC,
      score: 3,
      requirements: [],
      onSolve: [
        { kind: 'message', text: 'The message from the puzzle.' },
        { kind: 'set-flag', flag: 'message-solved', value: true },
      ],
      dependsOn: [PUZZLE_REQUIRED],
    },
    {
      id: PUZZLE_ORDER_ACTIVE,
      topicId: SPEC_TOPIC,
      score: 0,
      requirements: [],
      onSolve: [{ kind: 'set-flag', flag: 'order-a-active', value: true }],
      dependsOn: [],
    },
  );
}

function extendHazards(data: Data): void {
  recordsOf(data, 'hazards').push(
    {
      id: HAZARD_QUEST,
      trigger: { kind: 'on-turn' },
      when: { kind: 'flag-set', flag: 'hunt-active' },
      effects: [
        {
          kind: 'change-lives',
          delta: -1,
          reason: 'The hunt catches you.',
        },
      ],
      once: false,
    },
    {
      id: HAZARD_GROUP,
      trigger: { kind: 'on-item-used', itemId: ITEM_CACHE },
      when: {
        kind: 'not',
        of: { kind: 'has-item', itemId: ITEM_CACHE },
      },
      effects: [{ kind: 'set-flag', flag: 'group-hazard-fired', value: true }],
      once: true,
    },
  );
}

function extendSpecTopics(data: Data): void {
  recordsOf(data, 'topics').push({
    id: SPEC_TOPIC_TWO,
    title: 'Number conversion',
    specReference: '§1.2.2',
    status: 'in progress',
    evidence: 'The bay teaches conversions.',
  });
}

function extendedCard(path: string, extend: (data: Data) => void): string {
  const data = parseCard(path);
  extend(data);
  return JSON.stringify(data);
}

export function r2bIo(quests: readonly Data[]): MemoryContentIo {
  const base = renderIo(quests);
  const overrides = new Map<string, string>([
    [NPCS_PATH, extendedCard(NPCS_PATH, extendNpcs)],
    [PUZZLES_PATH, extendedCard(PUZZLES_PATH, extendPuzzles)],
    [HAZARDS_PATH, extendedCard(HAZARDS_PATH, extendHazards)],
    [SPEC_TOPICS_PATH, extendedCard(SPEC_TOPICS_PATH, extendSpecTopics)],
  ]);
  return new MemoryContentIo(
    base.listFiles('').map((path) => ({
      path,
      text: overrides.get(path) ?? base.contentOf(path),
    })),
  );
}
