// Deterministic in-memory cards for the quest renderer red tests. Every
// assertion runs through MemoryContentIo and runCli; no real card set,
// filesystem, clock, randomness or network is touched. Items live in the
// rooms card (content-toolchain.md §2), so there is no items.yaml.
import { expect } from 'vitest';
import { MemoryContentIo } from './contentToolchain';

export const AREA_ID = '1-2-1-data-representation';
export const QUESTS_PATH = `${AREA_ID}/quests.yaml`;
export const ROOMS_PATH = `${AREA_ID}/rooms.yaml`;
export const NPCS_PATH = `${AREA_ID}/npcs.yaml`;
export const QUIZZES_PATH = `${AREA_ID}/quizzes.yaml`;
export const PUZZLES_PATH = `${AREA_ID}/puzzles.yaml`;
export const HAZARDS_PATH = `${AREA_ID}/hazards.yaml`;
export const HINTS_PATH = `${AREA_ID}/hints.yaml`;
export const SPEC_TOPICS_PATH = 'spec-topics.yaml';

export const ROOM_HALL = 'room-binary-hall';
export const ROOM_BAY = 'room-sort-bay';
export const SCENERY_HANGERS = 'scenery-sample-hangers';
export const ITEM_CACHE = 'item-register-cache';
export const ITEM_PLATE = 'item-sort-plate';
export const ACTOR = 'npc-archivist';
export const STATE_READY = 'actorstate-ready';
export const STATE_RECRUITED = 'actorstate-recruited';
export const TOPIC_TYPES = 'topic-data-types';
export const TOPIC_TOKEN = 'topic-give-token';
export const NODE_TYPES = 'node-data-types';
export const PUZZLE = 'puzzle-sort-types';
export const QUIZ = 'quiz-data-types';
export const QUESTION_ONE = 'q-data-types-1';
export const QUESTION_TWO = 'q-data-types-2';
export const HAZARD = 'hazard-overheat';
export const HINT = 'hint-sort-types';
export const SPEC_TOPIC = 'data-types';

export type Data = Record<string, unknown>;

export interface RenderRun {
  readonly stdout: readonly string[];
  readonly stderr: readonly string[];
  readonly exitCode: number;
}

function serialise(value: Data): string {
  return JSON.stringify(value);
}

function isData(value: unknown): value is Data {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function records(value: unknown): Data[] {
  return Array.isArray(value) ? value.filter(isData) : [];
}

function mustRecord(value: unknown, label: string): Data {
  if (!isData(value))
    throw new Error(`quest fixture: ${label} is not a record`);
  return value;
}

// Card literals: one synthetic area plus the global spec-topics card.

function roomsCard(): Data {
  return {
    kind: 'area',
    areaId: AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    definition: {
      id: `area-${AREA_ID}`,
      worldId: `world-${AREA_ID}`,
      name: 'The Switchyard',
      startRoomId: ROOM_HALL,
      lives: 3,
    },
    worlds: [
      {
        id: `world-${AREA_ID}`,
        name: 'The Switchyard',
        areaIds: [`area-${AREA_ID}`],
        startAreaId: `area-${AREA_ID}`,
        lives: 3,
      },
    ],
    rooms: [
      {
        id: ROOM_HALL,
        title: 'Binary Hall',
        description: 'A hall of five type bins.',
        exits: [
          {
            direction: 'east',
            targetRoomId: ROOM_BAY,
            conditions: [{ kind: 'flag-set', flag: 'bins-labelled' }],
            blockedText: 'The hatch is sealed.',
            stateText: { shut: 'Shut until the bins are labelled' },
          },
        ],
        scenery: [
          {
            id: SCENERY_HANGERS,
            aliases: ['sample hangers'],
            description: {
              default: 'Hangers for the samples.',
              variants: [
                {
                  when: { kind: 'flag-set', flag: 'bins-labelled' },
                  text: 'The hangers are empty.',
                },
              ],
            },
          },
        ],
        score: 0,
      },
      {
        id: ROOM_BAY,
        title: 'Sort Bay',
        description: 'A bay of sorting plates.',
        exits: [],
        entryEffects: [{ kind: 'set-flag', flag: 'bay-entered', value: true }],
        score: 0,
      },
    ],
    items: [
      {
        id: ITEM_CACHE,
        name: 'register cache',
        aliases: ['cache'],
        portable: true,
        description: 'A small cache of registers.',
        initialRoom: ROOM_HALL,
        targetedPuts: [
          {
            roomId: ROOM_BAY,
            effects: [{ kind: 'set-flag', flag: 'cache-stored', value: true }],
          },
        ],
      },
      {
        id: ITEM_PLATE,
        name: 'sort plate',
        aliases: ['plate'],
        portable: true,
        description: {
          default: 'A plate that sorts samples.',
          variants: [
            {
              when: { kind: 'flag-set', flag: 'bins-labelled' },
              text: 'The plate is aligned.',
            },
          ],
        },
        initialRoom: ROOM_BAY,
        targetedUses: [
          {
            targetId: ITEM_CACHE,
            roomId: ROOM_BAY,
            requires: ['bins-labelled'],
            effects: [{ kind: 'set-flag', flag: 'plate-aligned', value: true }],
          },
        ],
      },
    ],
  };
}

function npcsCard(): Data {
  return {
    kind: 'npc',
    areaId: AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    actors: [
      {
        id: ACTOR,
        displayName: 'the archivist',
        aliases: ['archivist'],
        initialStateId: STATE_READY,
      },
    ],
    actorStates: [
      {
        id: STATE_READY,
        stateDesc: 'Ready to explain.',
        specialDesc: 'An archivist waits.',
      },
      {
        id: STATE_RECRUITED,
        stateDesc: 'Recruited.',
        specialDesc: 'The archivist sorts samples.',
      },
    ],
    conversationTopics: [
      {
        id: TOPIC_TYPES,
        actorId: ACTOR,
        match: { kind: 'askTell', objectIds: [SPEC_TOPIC] },
        isActive: {
          kind: 'not',
          of: { kind: 'flag-set', flag: 'data-types-known' },
        },
        responses: ['Types sort the world.'],
        strategy: { kind: 'once' },
        effects: [{ kind: 'set-flag', flag: 'topic-opened', value: true }],
        prompt: '(You could ask about data types.)',
      },
      {
        id: TOPIC_TOKEN,
        actorId: ACTOR,
        match: { kind: 'give', itemIds: [ITEM_CACHE] },
        isActive: { kind: 'flag-set', flag: 'bins-labelled' },
        responses: ['Taken.'],
        strategy: { kind: 'once' },
        effects: [],
        prompt: '(You could hand over the cache.)',
      },
    ],
    conversationNodes: [
      {
        id: NODE_TYPES,
        actorId: ACTOR,
        isSticky: false,
        topicIds: [TOPIC_TYPES, TOPIC_TOKEN],
        defaultTopicId: TOPIC_TYPES,
      },
    ],
  };
}

function quizzesCard(): Data {
  return {
    kind: 'quiz',
    areaId: AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    quizzes: [
      {
        id: QUIZ,
        actorId: ACTOR,
        topicId: SPEC_TOPIC,
        score: 1,
        questionIds: [QUESTION_ONE, QUESTION_TWO],
        passMark: 1,
        onPass: [
          { kind: 'set-flag', flag: `quiz-passed:${QUIZ}`, value: true },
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
        id: QUESTION_ONE,
        prompt: 'Which type holds a whole number?',
        options: ['integer', 'real'],
        correctOptionIds: [0],
        explanation: 'An integer is a whole number.',
      },
      {
        id: QUESTION_TWO,
        prompt: 'Which type holds text?',
        options: ['string', 'character'],
        correctOptionIds: [0],
        explanation: 'A string holds a sequence of characters.',
      },
    ],
  };
}

function puzzlesCard(): Data {
  return {
    kind: 'puzzle',
    areaId: AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    puzzles: [
      {
        id: PUZZLE,
        topicId: SPEC_TOPIC,
        score: 1,
        requirements: [{ kind: 'flag-set', flag: 'bins-labelled' }],
        onSolve: [{ kind: 'set-flag', flag: 'types-sorted', value: true }],
        dependsOn: [],
        authoring: {
          clues: ['The first bin is labelled.', 'The notice lists a string.'],
        },
      },
    ],
  };
}

function hazardsCard(): Data {
  return {
    kind: 'hazard',
    areaId: AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    hazards: [
      {
        id: HAZARD,
        trigger: { kind: 'on-room-enter', roomId: ROOM_BAY },
        when: { kind: 'not', of: { kind: 'flag-set', flag: 'cooling-fitted' } },
        effects: [
          {
            kind: 'change-lives',
            delta: -1,
            reason: 'The cartridge overheats.',
          },
        ],
        once: true,
        authoring: { telegraph: 'The cartridge hums.' },
      },
    ],
  };
}

function hintsCard(): Data {
  return {
    kind: 'hint',
    areaId: AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    hintSequences: [
      {
        id: HINT,
        targets: [PUZZLE, QUIZ, TOPIC_TYPES, ROOM_BAY, SPEC_TOPIC],
        levels: [
          {
            level: 1,
            text: 'Look for the label.',
            unlock: {
              kind: 'counter-at-least',
              key: `failed-attempts:${QUIZ}`,
              value: 1,
            },
          },
          {
            level: 2,
            text: 'Match each sample.',
            unlock: { kind: 'flag-set', flag: 'bins-labelled' },
          },
        ],
        cooldownTurns: 2,
      },
    ],
  };
}

function specTopicsCard(): Data {
  return {
    kind: 'spec-topics',
    status: 'draft',
    topics: [
      {
        id: SPEC_TOPIC,
        title: 'Data types',
        specReference: '§1.2.1',
        status: 'covered',
        evidence: 'The hall teaches the five types.',
      },
    ],
  };
}

// Quest literals and in-memory card sets.

export function baseQuest(): Data {
  return {
    id: 'quest-binary-hall',
    title: 'The Binary Hall',
    premise: 'The bins are unsorted.',
    goal: 'The samples are sorted.',
    outline: 'Sort the samples and pass the quiz.',
    startingPoint: 'The player arrives in the hall.',
    midpoint: 'The samples disagree with the labels.',
    payoff: 'The archive is ordered.',
    room: ROOM_HALL,
    specTopics: [SPEC_TOPIC],
    teaching: 'data-types, AO1 taught, AO2 assessed.',
    completesWith: QUIZ,
    steps: [
      {
        id: 'group-bins',
        title: 'The sorting group',
        narrativePoint: 'startingPoint',
        outline: 'Read each bin and its sample.',
        room: ROOM_BAY,
        chains: [
          {
            id: 'chain-integers',
            room: ROOM_HALL,
            outline: 'Sort the whole-number samples.',
            steps: [
              {
                id: 'step-integer-sample',
                outline: 'Put the whole number in its bin.',
                room: ROOM_HALL,
                refs: {
                  rooms: [ROOM_BAY],
                  items: [ITEM_PLATE, ITEM_CACHE],
                  scenery: [SCENERY_HANGERS],
                  actors: [ACTOR],
                  actorStates: [STATE_READY, STATE_RECRUITED],
                  topics: [TOPIC_TYPES],
                  nodes: [NODE_TYPES],
                  puzzles: [PUZZLE],
                },
              },
              {
                id: 'step-integer-quiz',
                outline: 'Pass the integer quiz.',
                refs: {
                  hazards: [HAZARD],
                  hints: [HINT],
                },
              },
            ],
          },
          {
            id: 'chain-strings',
            outline: 'Sort the text samples.',
            steps: [
              {
                id: 'step-string-sample',
                outline: 'Put the text in its bin.',
                refs: { items: [ITEM_CACHE] },
              },
            ],
          },
        ],
      },
      {
        id: 'step-take-key',
        narrativePoint: 'midpoint',
        outline: 'Take the key from its nail.',
        refs: { items: [ITEM_CACHE], quizzes: [QUIZ] },
      },
    ],
  };
}

export function skeletonQuest(): Data {
  return {
    id: 'quest-skeleton',
    title: 'The Skeleton',
    premise: 'A problem.',
    goal: 'A goal.',
    outline: 'An outline.',
    startingPoint: 'At the start.',
    midpoint: 'In the middle.',
    payoff: 'At the end.',
    room: ROOM_HALL,
    specTopics: [SPEC_TOPIC],
    completesWith: 'puzzle-allocated',
    steps: [
      {
        id: 'step-skeleton',
        narrativePoint: 'startingPoint',
        outline: 'Sketch the beat.',
        refs: {},
      },
    ],
  };
}

export function skeletonResolvedQuest(): Data {
  const quest = skeletonQuest();
  quest['completesWith'] = QUIZ;
  return quest;
}

export function zeroEntryQuest(): Data {
  const quest = skeletonResolvedQuest();
  quest['id'] = 'quest-zero';
  quest['title'] = 'The Zero Quest';
  quest['steps'] = [];
  return quest;
}

export function questsText(quests: readonly Data[]): string {
  return serialise({
    kind: 'quest',
    areaId: AREA_ID,
    status: 'draft',
    quests,
  });
}

function baseCardFiles(): { path: string; text: string }[] {
  return [
    { path: ROOMS_PATH, text: serialise(roomsCard()) },
    { path: NPCS_PATH, text: serialise(npcsCard()) },
    { path: QUIZZES_PATH, text: serialise(quizzesCard()) },
    { path: PUZZLES_PATH, text: serialise(puzzlesCard()) },
    { path: HAZARDS_PATH, text: serialise(hazardsCard()) },
    { path: HINTS_PATH, text: serialise(hintsCard()) },
    { path: SPEC_TOPICS_PATH, text: serialise(specTopicsCard()) },
  ];
}

export function renderIo(
  quests: readonly Data[] = [baseQuest()],
): MemoryContentIo {
  return new MemoryContentIo([
    ...baseCardFiles(),
    { path: QUESTS_PATH, text: questsText(quests) },
  ]);
}

export function renderIoWithoutQuests(): MemoryContentIo {
  return new MemoryContentIo(baseCardFiles());
}

export function renderIoWithQuestsText(questText: string): MemoryContentIo {
  return new MemoryContentIo([
    ...baseCardFiles(),
    { path: QUESTS_PATH, text: questText },
  ]);
}

// Tree accessors for one-field variants.

export function questEntries(quest: Data): Data[] {
  return records(quest['steps']);
}

export function groupOf(quest: Data): Data {
  return mustRecord(questEntries(quest)[0], 'first group');
}

export function chainOf(group: Data, index = 0): Data {
  return mustRecord(records(group['chains'])[index], 'chain');
}

export function stepOf(chain: Data, index = 0): Data {
  return mustRecord(records(chain['steps'])[index], 'step');
}

export function ungroupedStep(quest: Data): Data {
  return mustRecord(questEntries(quest)[1], 'ungrouped step');
}

// Pinned Markdown conventions and shared assertions.

export function traceLine(
  roomName: string,
  roomId: string,
  narrativePoint: string,
  outline: string,
): string {
  return `Room: ${roomName} (${roomId}) · Narrative point: ${narrativePoint} · Outline: ${outline}`;
}

export function stdoutOf(run: RenderRun): string {
  return run.stdout.join('\n');
}

export function stderrOf(run: RenderRun): string {
  return run.stderr.join('\n');
}

// A missing helper is an assertion about the documented contract.
export async function loadResolveOutPath(): Promise<
  (path: string, rootDirectory: string) => string
> {
  let module: Record<string, unknown> = {};
  try {
    module = (await import('../../tools/content/cli')) as unknown as Record<
      string,
      unknown
    >;
  } catch {
    // The named-export assertion below reports the contract failure.
  }
  expect(
    module['resolveOutPath'],
    'resolveOutPath must be exported from tools/content/cli (P §5.1)',
  ).toBeTypeOf('function');
  return module['resolveOutPath'] as (
    path: string,
    rootDirectory: string,
  ) => string;
}
