// Deterministic in-memory cards for the player-facing renderer CLI red tests
// (slice quest-render-player-facing, PF-01/PF-02/PF-03/PF-04/PF-04b/PF-18/
// PF-23/PF-26). Everything runs through runCli with MemoryContentIo: no real
// card set, filesystem, clock or network. Items live in the rooms card
// (content-toolchain.md §2), so there is no items.yaml.
//
// One quest: an ungrouped step, then a group with chain A (two steps) and
// chain B (one step). Every step has its own room and a unique description
// sentence, so player-facing scene order is observable from the prose alone.
// IDs carry the `pf-cli` token and never appear in authored prose.
import { MemoryContentIo } from './contentToolchain';

export const CLI_AREA_ID = 'pf-cli-area';
export const CLI_QUESTS_PATH = `${CLI_AREA_ID}/quests.yaml`;
export const CLI_ROOMS_PATH = `${CLI_AREA_ID}/rooms.yaml`;
export const CLI_QUIZZES_PATH = `${CLI_AREA_ID}/quizzes.yaml`;
export const CLI_SPEC_TOPICS_PATH = 'spec-topics.yaml';

// Rooms, in scene order.
export const CLI_ROOM_ONE = 'room-pf-cli-one';
export const CLI_ROOM_A1 = 'room-pf-cli-a1';
export const CLI_ROOM_A2 = 'room-pf-cli-a2';
export const CLI_ROOM_B1 = 'room-pf-cli-b1';

// The unique scene prose markers: one per room, in quest order.
export const CLI_SCENE_ONE = 'The first gallery waits beneath a copper dawn.';
export const CLI_SCENE_A1 = 'The second landing smells of cut grass and rain.';
export const CLI_SCENE_A2 = 'The third alcove keeps a ledger open at noon.';
export const CLI_SCENE_B1 =
  'The fourth courtyard rings with a single brass bell.';

// Items and the flag the credited targeted row sets.
export const CLI_ITEM_KEY = 'item-pf-cli-key';
export const CLI_ITEM_LOCK = 'item-pf-cli-lock';
export const CLI_FLAG_OPEN = 'flag-pf-cli-open';

// Quiz, question and spec topic.
export const CLI_QUIZ = 'quiz-pf-cli-check';
export const CLI_QUESTION = 'question-pf-cli-check';
export const CLI_SPEC_TOPIC = 'topic-pf-cli-spec';

// Quest and slice identifiers.
export const CLI_QUEST = 'quest-pf-cli-hall';
export const CLI_GROUP = 'group-pf-cli-flow';
export const CLI_CHAIN_A = 'chain-pf-cli-first';
export const CLI_CHAIN_B = 'chain-pf-cli-second';
export const CLI_STEP_ONE = 'step-pf-cli-one';
export const CLI_STEP_A1 = 'step-pf-cli-a1';
export const CLI_STEP_A2 = 'step-pf-cli-a2';
export const CLI_STEP_B1 = 'step-pf-cli-b1';

// The contract's updated usage line (quests.md §8 synopsis). Asserted as a
// literal, never against the imported RENDER_USAGE constant: at HEAD that
// constant lacks the new flag, so a constant-to-constant check would pass
// vacuously.
export const UPDATED_RENDER_USAGE =
  'usage: content:render <area-id> [--step <id> | --group <id>] [--player-facing] [--refs-only | --outline-only] [--out <path>]';

export const NO_PLAYER_FACING_SCENES =
  'No player-facing scenes authored for this area.';

export type CliData = Record<string, unknown>;

function serialise(value: CliData): string {
  return JSON.stringify(value);
}

export function cliQuestsText(quests: readonly CliData[]): string {
  return serialise({
    kind: 'quest',
    areaId: CLI_AREA_ID,
    status: 'draft',
    quests,
  });
}

function roomsCard(): CliData {
  return {
    kind: 'area',
    areaId: CLI_AREA_ID,
    status: 'draft',
    topicIds: [CLI_SPEC_TOPIC],
    definition: {
      id: `area-${CLI_AREA_ID}`,
      worldId: `world-${CLI_AREA_ID}`,
      name: 'The CLI Galleries',
      startRoomId: CLI_ROOM_ONE,
      lives: 3,
    },
    worlds: [
      {
        id: `world-${CLI_AREA_ID}`,
        name: 'The CLI Galleries',
        areaIds: [`area-${CLI_AREA_ID}`],
        startAreaId: `area-${CLI_AREA_ID}`,
        lives: 3,
      },
    ],
    rooms: [
      {
        id: CLI_ROOM_ONE,
        title: 'First Gallery',
        description: CLI_SCENE_ONE,
        exits: [],
        score: 0,
      },
      {
        id: CLI_ROOM_A1,
        title: 'Second Landing',
        description: CLI_SCENE_A1,
        exits: [],
        score: 0,
      },
      {
        id: CLI_ROOM_A2,
        title: 'Third Alcove',
        description: CLI_SCENE_A2,
        exits: [],
        score: 0,
      },
      {
        id: CLI_ROOM_B1,
        title: 'Fourth Courtyard',
        description: CLI_SCENE_B1,
        exits: [],
        score: 0,
      },
    ],
    items: [
      {
        id: CLI_ITEM_KEY,
        name: 'control key',
        portable: true,
        description: 'A brass key with a paper tag.',
        initialRoom: CLI_ROOM_ONE,
        targetedUses: [
          {
            targetId: CLI_ITEM_LOCK,
            roomId: CLI_ROOM_ONE,
            effects: [{ kind: 'set-flag', flag: CLI_FLAG_OPEN, value: true }],
          },
        ],
      },
      {
        id: CLI_ITEM_LOCK,
        name: 'practice lock',
        description: 'A practice lock with four pins.',
        initialRoom: CLI_ROOM_ONE,
      },
    ],
  };
}

function quizzesCard(): CliData {
  return {
    kind: 'quiz',
    areaId: CLI_AREA_ID,
    status: 'draft',
    topicIds: [CLI_SPEC_TOPIC],
    quizzes: [
      {
        id: CLI_QUIZ,
        topicId: CLI_SPEC_TOPIC,
        score: 1,
        questionIds: [CLI_QUESTION],
        passMark: 1,
        onPass: [{ kind: 'set-flag', flag: 'flag-pf-cli-passed', value: true }],
        onFail: [],
      },
    ],
    questions: [
      {
        id: CLI_QUESTION,
        prompt: 'Which gallery comes first?',
        options: ['the copper gallery', 'the brass courtyard'],
        correctOptionIds: [0],
        explanation: 'The copper gallery comes first.',
      },
    ],
  };
}

function specTopicsCard(): CliData {
  return {
    kind: 'spec-topics',
    status: 'draft',
    topics: [
      {
        id: CLI_SPEC_TOPIC,
        title: 'CLI rendering',
        specReference: '§8',
        status: 'covered',
        evidence: 'The galleries exercise scene order.',
      },
    ],
  };
}

function cardFiles(): readonly { path: string; text: string }[] {
  return [
    { path: CLI_ROOMS_PATH, text: serialise(roomsCard()) },
    { path: CLI_QUIZZES_PATH, text: serialise(quizzesCard()) },
    { path: CLI_SPEC_TOPICS_PATH, text: serialise(specTopicsCard()) },
  ];
}

// One quest: step one (ungrouped), then a group whose chain A carries two
// steps and chain B one step. The quiz is refed by the first step (for the
// default render's entry state) and by the final candidate (completesWith).
export function cliQuest(): CliData {
  return {
    id: CLI_QUEST,
    title: 'The CLI Galleries',
    premise: 'The practice desk waits in the first gallery.',
    goal: 'The practice lock stands open.',
    outline: 'Walk the four galleries and open the practice lock.',
    startingPoint: 'The player arrives in the first gallery.',
    midpoint: 'The player reaches the third alcove.',
    payoff: 'The practice lock stands open.',
    room: CLI_ROOM_ONE,
    specTopics: [CLI_SPEC_TOPIC],
    teaching: 'Rendering, AO1 taught and AO2 assessed.',
    completesWith: CLI_QUIZ,
    steps: [
      {
        id: CLI_STEP_ONE,
        narrativePoint: 'startingPoint',
        outline: 'Examine the control key in the first gallery.',
        room: CLI_ROOM_ONE,
        refs: {
          items: [CLI_ITEM_KEY, CLI_ITEM_LOCK],
          quizzes: [CLI_QUIZ],
        },
      },
      {
        id: CLI_GROUP,
        narrativePoint: 'startingPoint',
        outline: 'Walk the grouped galleries.',
        room: CLI_ROOM_A1,
        chains: [
          {
            id: CLI_CHAIN_A,
            outline: 'Walk the first pair of galleries.',
            room: CLI_ROOM_A1,
            steps: [
              {
                id: CLI_STEP_A1,
                outline: 'Cross the second landing.',
                room: CLI_ROOM_A1,
                refs: {},
              },
              {
                id: CLI_STEP_A2,
                outline: 'Read the ledger in the third alcove.',
                room: CLI_ROOM_A2,
                refs: {},
              },
            ],
          },
          {
            id: CLI_CHAIN_B,
            outline: 'Walk the last gallery.',
            room: CLI_ROOM_B1,
            steps: [
              {
                id: CLI_STEP_B1,
                outline: 'Ring the bell in the fourth courtyard.',
                room: CLI_ROOM_B1,
                refs: { quizzes: [CLI_QUIZ] },
              },
            ],
          },
        ],
      },
    ],
  };
}

export function cliRenderIo(
  quests: readonly CliData[] = [cliQuest()],
): MemoryContentIo {
  return new MemoryContentIo([
    ...cardFiles(),
    { path: CLI_QUESTS_PATH, text: cliQuestsText(quests) },
  ]);
}

export function cliRenderIoWithoutQuests(): MemoryContentIo {
  return new MemoryContentIo(cardFiles());
}
