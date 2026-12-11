// Extended deterministic cards for the R2a renderer red tests. The R1 fixture
// is reused unchanged: this module appends entries to its cards and assembles
// the set through the same in-memory ContentIo seam (no real card set,
// filesystem, clock, randomness or network).
import { MemoryContentIo } from './contentToolchain';
import {
  ITEM_CACHE,
  ITEM_PLATE,
  HINTS_PATH,
  NPCS_PATH,
  PUZZLES_PATH,
  QUIZZES_PATH,
  ROOMS_PATH,
  ROOM_BAY,
  ROOM_HALL,
  SPEC_TOPIC,
  TOPIC_TOKEN,
  TOPIC_TYPES,
  renderIo,
  type Data,
} from './questRender';
import {
  ACTOR,
  ITEM_CLUE,
  ITEM_CONTAINER,
  ITEM_ENTRY,
  ITEM_KEY,
  ITEM_KNOWLEDGE,
  ITEM_LOCKED,
  ITEM_NODE,
  ITEM_PLAIN,
  ITEM_SELECT,
  ITEM_VARIANT,
  NODE_ENTRY,
  NODE_SELF,
  PUZZLE_CLEARER,
  PUZZLE_CONSUMER,
  PUZZLE_PRODUCER,
  PUZZLE_SAME,
  PUZZLE_SIBLING,
  QUIZ,
  ROOM_GALLERY,
  SCENERY_CARD,
  TOPIC_LEARN,
  TOPIC_PLAIN,
  QUESTION_LONG,
} from './questRenderR2Ids';
import {
  extendFormatHints,
  formatExtraItems,
  formatExtraPuzzles,
  longActorState,
  longQuestion,
} from './questRenderFormatCards';

function marker(kind: string, id: string): string {
  return `\${${kind}:${id}}`;
}

// --- Card literals ---------------------------------------------------------

function galleryRoom(): Data {
  return {
    id: ROOM_GALLERY,
    title: 'Variant Gallery',
    description: {
      default: `A gallery where ${marker('item', ITEM_PLATE)} glints, ${marker('npc', ACTOR)} waits and ${marker('item', 'item-missing')} is unknown. *Plain emphasis* stays.`,
      variants: [
        {
          when: { kind: 'flag-set', flag: 'bins-labelled' },
          text: 'The cases are labelled.',
        },
        {
          when: { kind: 'has-item', itemId: ITEM_PLATE },
          text: 'The plate glints.',
        },
      ],
    },
    exits: [
      {
        direction: 'north',
        targetRoomId: ROOM_HALL,
        conditions: [
          {
            kind: 'all',
            of: [
              { kind: 'flag-set', flag: 'gallery-open' },
              {
                kind: 'not',
                of: { kind: 'has-item', itemId: ITEM_CACHE },
              },
            ],
          },
        ],
        blockedText: 'The north door is barred.',
        stateText: {
          locked: 'Locked until the bins are labelled',
          ajar: 'Ajar after the quiz',
        },
      },
    ],
    scenery: [
      {
        id: SCENERY_CARD,
        aliases: ['gallery card'],
        description: {
          default: 'A card of gallery rules.',
          variants: [
            {
              when: { kind: 'flag-set', flag: 'bins-labelled' },
              text: 'The gallery card is annotated.',
            },
          ],
        },
        targetedPuts: [
          {
            roomId: ROOM_GALLERY,
            effects: [{ kind: 'set-flag', flag: 'card-filed', value: true }],
          },
        ],
      },
    ],
    score: 0,
  };
}

function extraItems(): Data[] {
  return [
    {
      id: ITEM_PLAIN,
      name: 'plain note',
      aliases: ['note'],
      portable: true,
      description: 'A note with a line.\n\nAnd a second paragraph.',
      initialRoom: ROOM_GALLERY,
    },
    {
      id: ITEM_VARIANT,
      name: 'variant plate',
      aliases: ['plate of variants'],
      portable: true,
      description: {
        default: 'The variant plate rests here.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'bins-labelled' },
            text: 'The labelled variant plate shines.',
          },
          {
            when: { kind: 'flag-set', flag: 'quiz-failed' },
            text: 'The quiz failure is marked.',
          },
        ],
      },
      refusalText: {
        default: 'You refuse the variant plate.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'bins-labelled' },
            text: 'You refuse the labelled plate.',
          },
        ],
      },
      unlockText: {
        default: 'The variant plate unlocks.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'bins-labelled' },
            text: 'The labelled plate unlocks.',
          },
        ],
      },
      useText: {
        success: {
          default: 'The variant plate turns.',
          variants: [
            {
              when: { kind: 'flag-set', flag: 'bins-labelled' },
              text: 'The labelled plate turns.',
            },
          ],
        },
        blocked: {
          default: 'The variant plate sticks.',
          variants: [
            {
              when: { kind: 'flag-set', flag: 'bins-labelled' },
              text: 'The labelled plate sticks.',
            },
          ],
        },
      },
      interactionText: {
        success: {
          default: 'The variant plate hums.',
          variants: [
            {
              when: { kind: 'flag-set', flag: 'bins-labelled' },
              text: 'The labelled plate hums.',
            },
          ],
        },
        blocked: {
          default: 'The variant plate buzzes.',
          variants: [
            {
              when: { kind: 'flag-set', flag: 'bins-labelled' },
              text: 'The labelled plate buzzes.',
            },
          ],
        },
      },
      initialRoom: ROOM_GALLERY,
      targetedUses: [
        {
          targetId: ITEM_CACHE,
          roomId: ROOM_GALLERY,
          requires: ['bins-labelled'],
          effects: [{ kind: 'set-flag', flag: 'plate-aligned', value: true }],
        },
        {
          targetId: ITEM_CACHE,
          roomId: ROOM_BAY,
          requires: ['bins-labelled'],
          effects: [{ kind: 'set-flag', flag: 'plate-bayed', value: true }],
        },
      ],
    },
    {
      id: ITEM_CONTAINER,
      name: 'sorting bin',
      fixture: 'container',
      description: 'A deep sorting bin.',
      initialRoom: ROOM_GALLERY,
      targetedPuts: [
        {
          roomId: ROOM_GALLERY,
          effects: [{ kind: 'set-flag', flag: 'bin-filled', value: true }],
        },
      ],
    },
    {
      id: ITEM_LOCKED,
      name: 'display cabinet',
      fixture: 'door',
      locked: true,
      unlockedBy: [ITEM_KEY],
      description: 'A cabinet with a brass lock.',
      initialRoom: ROOM_GALLERY,
    },
    {
      id: ITEM_KEY,
      name: 'brass key',
      aliases: ['key'],
      description: 'A small brass key.',
      initialRoom: ROOM_GALLERY,
    },
    {
      id: ITEM_CLUE,
      name: 'clue ledger',
      description: 'A ledger of clues.',
      initialRoom: ROOM_HALL,
    },
    {
      id: ITEM_SELECT,
      name: 'select plate',
      description: {
        default: 'A plain select plate.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'flag-sibling' },
            text: 'The sibling flag selects this plate.',
          },
          {
            when: { kind: 'flag-set', flag: 'flag-same' },
            text: 'The same-step flag selects this plate.',
          },
          {
            when: {
              kind: 'counter-at-least',
              key: 'failed-attempts',
              value: 1,
            },
            text: 'The counter selects this plate.',
          },
        ],
      },
      initialRoom: ROOM_GALLERY,
    },
    {
      id: ITEM_ENTRY,
      name: 'entry plate',
      description: {
        default: 'A plain entry plate.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'bay-entered' },
            text: 'The bay entry is marked.',
          },
        ],
      },
      initialRoom: ROOM_BAY,
    },
    {
      id: ITEM_NODE,
      name: 'node plate',
      description: {
        default: 'A plain node plate.',
        variants: [
          {
            when: {
              kind: 'npc-knows',
              actorId: ACTOR,
              topicId: TOPIC_TOKEN,
            },
            text: 'The token knowledge is marked.',
          },
          {
            when: {
              kind: 'npc-knows',
              actorId: ACTOR,
              topicId: TOPIC_TYPES,
            },
            text: 'The types knowledge is marked.',
          },
        ],
      },
      initialRoom: ROOM_HALL,
    },
    {
      id: ITEM_KNOWLEDGE,
      name: 'knowledge plate',
      description: {
        default: 'A plain knowledge plate.',
        variants: [
          {
            when: {
              kind: 'npc-knows',
              actorId: ACTOR,
              topicId: TOPIC_TOKEN,
            },
            text: 'The token knowledge is marked.',
          },
        ],
      },
      initialRoom: ROOM_HALL,
    },
  ];
}

function extraTopics(): Data[] {
  return [
    {
      id: TOPIC_LEARN,
      actorId: ACTOR,
      match: { kind: 'askTell', objectIds: [SPEC_TOPIC] },
      isActive: { kind: 'flag-set', flag: 'bins-labelled' },
      responses: ['Learning is a loop.'],
      strategy: { kind: 'once' },
      effects: [{ kind: 'learn-topic', actorId: ACTOR, topicId: TOPIC_TOKEN }],
      prompt: '(You could learn the types.)',
    },
    {
      id: TOPIC_PLAIN,
      actorId: ACTOR,
      match: { kind: 'askTell', objectIds: [SPEC_TOPIC] },
      responses: ['The sort is plain.'],
      strategy: { kind: 'once' },
      effects: [{ kind: 'set-flag', flag: 'topic-two-opened', value: true }],
      prompt: '(You could ask about sorting.)',
    },
  ];
}

function extraNodes(): Data[] {
  return [
    {
      id: NODE_ENTRY,
      actorId: ACTOR,
      isSticky: false,
      topicIds: [TOPIC_LEARN, TOPIC_PLAIN],
      defaultTopicId: TOPIC_LEARN,
      onEnterEffects: [
        { kind: 'learn-topic', actorId: ACTOR, topicId: TOPIC_TOKEN },
      ],
    },
    {
      id: NODE_SELF,
      actorId: ACTOR,
      isSticky: false,
      topicIds: [TOPIC_PLAIN],
      defaultTopicId: TOPIC_PLAIN,
      onEnterEffects: [
        { kind: 'learn-topic', actorId: ACTOR, topicId: TOPIC_TYPES },
      ],
    },
  ];
}

function extraPuzzles(): Data[] {
  return [
    {
      id: PUZZLE_PRODUCER,
      topicId: SPEC_TOPIC,
      score: 1,
      requirements: [],
      onSolve: [
        { kind: 'set-flag', flag: 'bins-labelled', value: true },
        { kind: 'set-flag', flag: 'data-types-known', value: true },
        { kind: 'grant-item', itemId: ITEM_CACHE },
      ],
      dependsOn: [],
    },
    {
      id: PUZZLE_CONSUMER,
      topicId: SPEC_TOPIC,
      score: 2,
      requirements: [
        {
          kind: 'all',
          of: [
            { kind: 'flag-set', flag: 'bins-labelled' },
            { kind: 'puzzle-solved', puzzleId: PUZZLE_PRODUCER },
            { kind: 'puzzle-solved', puzzleId: PUZZLE_SAME },
            { kind: 'quiz-passed', quizId: QUIZ },
            {
              kind: 'not',
              of: { kind: 'has-item', itemId: ITEM_CACHE },
            },
            { kind: 'flag-set', flag: 'master-set' },
          ],
        },
      ],
      onSolve: [{ kind: 'set-flag', flag: 'consumer-solved', value: true }],
      dependsOn: [PUZZLE_PRODUCER],
    },
    {
      id: PUZZLE_SIBLING,
      topicId: SPEC_TOPIC,
      score: 0,
      requirements: [],
      onSolve: [{ kind: 'set-flag', flag: 'flag-sibling', value: true }],
      dependsOn: [],
    },
    {
      id: PUZZLE_CLEARER,
      topicId: SPEC_TOPIC,
      score: 0,
      requirements: [],
      // The runtime clears a flag when `value` is false (EffectApplier), so the
      // trace must retract it rather than keep the earlier atom.
      onSolve: [{ kind: 'set-flag', flag: 'bins-labelled', value: false }],
      dependsOn: [],
    },
    {
      id: PUZZLE_SAME,
      topicId: SPEC_TOPIC,
      score: 0,
      requirements: [],
      onSolve: [{ kind: 'set-flag', flag: 'flag-same', value: true }],
      dependsOn: [],
    },
  ];
}

// --- Card set assembly -----------------------------------------------------

function parseCard(path: string): Data {
  return JSON.parse(renderIo([]).contentOf(path)) as Data;
}

function extendRooms(data: Data): void {
  (data['rooms'] as Data[]).push(galleryRoom());
  (data['items'] as Data[]).push(...extraItems(), ...formatExtraItems());
}

function extendNpcs(data: Data): void {
  (data['actorStates'] as Data[]).push(longActorState());
  (data['conversationTopics'] as Data[]).push(...extraTopics());
  (data['conversationNodes'] as Data[]).push(...extraNodes());
}

function extendPuzzles(data: Data): void {
  (data['puzzles'] as Data[]).push(...extraPuzzles(), ...formatExtraPuzzles());
}

function extendQuizzes(data: Data): void {
  const quiz = (data['quizzes'] as Data[]).find(
    (entry) => entry['id'] === QUIZ,
  );
  const onFail = (quiz?.['onFail'] ?? []) as Data[];
  onFail.push({ kind: 'set-flag', flag: 'quiz-failed', value: true });
  if (quiz !== undefined) quiz['onFail'] = onFail;
  (data['questions'] as Data[]).push(longQuestion());
  (quiz?.['questionIds'] as string[] | undefined)?.push(QUESTION_LONG);
}

function extendedCard(path: string, extend: (data: Data) => void): string {
  const data = parseCard(path);
  extend(data);
  return JSON.stringify(data);
}

export function r2Io(quests: readonly Data[]): MemoryContentIo {
  const base = renderIo(quests);
  const overrides = new Map<string, string>([
    [ROOMS_PATH, extendedCard(ROOMS_PATH, extendRooms)],
    [NPCS_PATH, extendedCard(NPCS_PATH, extendNpcs)],
    [PUZZLES_PATH, extendedCard(PUZZLES_PATH, extendPuzzles)],
    [QUIZZES_PATH, extendedCard(QUIZZES_PATH, extendQuizzes)],
    [HINTS_PATH, extendedCard(HINTS_PATH, extendFormatHints)],
  ]);
  return new MemoryContentIo(
    base.listFiles('').map((path) => ({
      path,
      text: overrides.get(path) ?? base.contentOf(path),
    })),
  );
}
