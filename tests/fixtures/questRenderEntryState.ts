// Entry-state (quest-entry-state slice) card additions on top of the R2a
// in-memory set. Deterministic literals only: the ward-shaped topics,
// puzzles, poster row and cabinet lock below are appended through the same
// MemoryContentIo seam, with no real cards, filesystem, clock or network.
import { MemoryContentIo } from './contentToolchain';
import {
  ACTOR,
  ITEM_CACHE,
  NPCS_PATH,
  PUZZLES_PATH,
  ROOMS_PATH,
  ROOM_HALL,
  SPEC_TOPIC,
  STATE_RECRUITED,
  type Data,
} from './questRender';
import { r2Io } from './questRenderR2';

export const TOPIC_ENTRY_NEGATED = 'topic-entry-negated';
export const TOPIC_ENTRY_POSITIVE = 'topic-entry-positive';
export const TOPIC_ENTRY_MIXED = 'topic-entry-mixed';
export const TOPIC_ENTRY_OWN = 'topic-entry-own';
export const ITEM_ENTRY_POSTER = 'item-entry-poster';
export const PUZZLE_ENTRY_REQ = 'puzzle-entry-requirements';
export const PUZZLE_ENTRY_DIAL = 'puzzle-entry-dial';
export const PUZZLE_ENTRY_MIXED = 'puzzle-entry-mixed';
export const PUZZLE_ENTRY_OWN = 'puzzle-entry-own';
export const ITEM_ENTRY_CABINET = 'item-entry-cabinet';
export const ITEM_ENTRY_CABINET_KEY = 'item-entry-cabinet-key';
export const ITEM_ENTRY_BLOCK = 'item-entry-block';
export const ITEM_ENTRY_CONTENTS = 'item-entry-contents';

export const ENTRY_NEGATED_FLAG = 'entry-negated-flag';
export const ENTRY_NEGATED_SECOND = 'entry-negated-second';
export const ENTRY_TOPIC_FLAG = 'entry-topic-flag';
export const ENTRY_MIXED_FLAG = 'entry-mixed-flag';
export const ENTRY_OWN_FLAG = 'entry-own-flag';
export const ENTRY_DIAL_FLAG = 'entry-dial-calibrated';
export const ENTRY_REQ_FLAGS = [
  'entry-req-one',
  'entry-req-two',
  'entry-req-three',
  'entry-req-four',
  'entry-req-five',
] as const;

function entryTopics(): Data[] {
  return [
    {
      id: TOPIC_ENTRY_NEGATED,
      actorId: ACTOR,
      match: { kind: 'askTell', objectIds: [SPEC_TOPIC] },
      isActive: {
        kind: 'all',
        of: [
          { kind: 'in-room', roomId: ROOM_HALL },
          {
            kind: 'not',
            of: { kind: 'flag-set', flag: ENTRY_NEGATED_FLAG },
          },
          {
            kind: 'not',
            of: { kind: 'flag-set', flag: ENTRY_NEGATED_SECOND },
          },
        ],
      },
      responses: ['The entry topic stays open.'],
      strategy: { kind: 'once' },
      effects: [],
      prompt: '(You could ask about entry.)',
    },
    {
      id: TOPIC_ENTRY_POSITIVE,
      actorId: ACTOR,
      match: { kind: 'askTell', objectIds: [SPEC_TOPIC] },
      isActive: { kind: 'flag-set', flag: ENTRY_TOPIC_FLAG },
      responses: ['The positive entry topic.'],
      strategy: { kind: 'once' },
      effects: [],
      prompt: '(You could ask about the positive entry topic.)',
    },
    {
      id: TOPIC_ENTRY_MIXED,
      actorId: ACTOR,
      match: { kind: 'askTell', objectIds: [SPEC_TOPIC] },
      isActive: { kind: 'flag-set', flag: ENTRY_MIXED_FLAG },
      responses: ['The mixed entry topic.'],
      strategy: { kind: 'once' },
      effects: [],
      prompt: '(You could ask about the mixed entry topic.)',
    },
    {
      id: TOPIC_ENTRY_OWN,
      actorId: ACTOR,
      match: { kind: 'askTell', objectIds: [SPEC_TOPIC] },
      isActive: { kind: 'flag-set', flag: ENTRY_OWN_FLAG },
      responses: ['The own-step entry topic.'],
      strategy: { kind: 'once' },
      effects: [],
      prompt: '(You could ask about the own-step entry topic.)',
    },
  ];
}

function entryItems(): Data[] {
  return [
    {
      id: ITEM_ENTRY_POSTER,
      name: 'entry poster',
      aliases: ['poster'],
      portable: true,
      description: 'A plain entry poster.',
      initialRoom: ROOM_HALL,
      targetedUses: [
        {
          targetId: ITEM_CACHE,
          roomId: ROOM_HALL,
          requires: ['bins-labelled'],
          effects: [
            {
              kind: 'set-actor-state',
              actorId: ACTOR,
              stateId: STATE_RECRUITED,
            },
          ],
        },
      ],
    },
    // Ward shape (review finding 3): plain description with no variant
    // gated on the cabinet flags, so no variant supplies the consumed
    // unlocked:/open: atoms. QR-ENTRY-12/13/14 depend on the renderer's
    // lock-consumption path for refed lock and container items alone.
    {
      id: ITEM_ENTRY_CABINET,
      name: 'entry cabinet',
      aliases: ['cabinet'],
      fixture: 'container',
      locked: true,
      unlockedBy: [ITEM_ENTRY_CABINET_KEY],
      description: 'The entry cabinet stands shut.',
      initialRoom: ROOM_HALL,
    },
    {
      id: ITEM_ENTRY_CABINET_KEY,
      name: 'entry cabinet key',
      aliases: ['entry key'],
      portable: true,
      description: 'A small entry cabinet key.',
      initialRoom: ROOM_HALL,
    },
    {
      id: ITEM_ENTRY_BLOCK,
      name: 'entry block',
      aliases: ['block'],
      portable: true,
      description: 'A plain entry block.',
      initialRoom: ROOM_HALL,
    },
    {
      id: ITEM_ENTRY_CONTENTS,
      name: 'entry contents',
      aliases: ['contents'],
      portable: true,
      description: 'Plain entry contents.',
      initialRoom: ROOM_HALL,
    },
  ];
}

function entryPuzzles(): Data[] {
  return [
    {
      id: PUZZLE_ENTRY_REQ,
      topicId: SPEC_TOPIC,
      score: 1,
      requirements: [],
      onSolve: [
        ...ENTRY_REQ_FLAGS.map((flag) => ({
          kind: 'set-flag',
          flag,
          value: true,
        })),
        { kind: 'set-flag', flag: ENTRY_MIXED_FLAG, value: true },
        // QR-ENTRY-05 variant case: ITEM_NEGATED gates a variant on
        // all(neg-a, not(neg-b)), so the negated atom needs an earlier
        // producer here for the current misreport to print.
        { kind: 'set-flag', flag: 'neg-b', value: true },
      ],
      dependsOn: [],
    },
    {
      id: PUZZLE_ENTRY_DIAL,
      topicId: SPEC_TOPIC,
      score: 1,
      requirements: [
        {
          kind: 'all',
          of: [
            ...ENTRY_REQ_FLAGS.map((flag) => ({
              kind: 'flag-set',
              flag,
            })),
            { kind: 'flag-set', flag: ENTRY_DIAL_FLAG },
          ],
        },
      ],
      onSolve: [{ kind: 'set-flag', flag: 'entry-dial-solved', value: true }],
      dependsOn: [],
    },
    {
      id: PUZZLE_ENTRY_MIXED,
      topicId: SPEC_TOPIC,
      score: 1,
      requirements: [
        {
          kind: 'not',
          of: { kind: 'flag-set', flag: ENTRY_MIXED_FLAG },
        },
      ],
      onSolve: [{ kind: 'set-flag', flag: 'entry-mixed-solved', value: true }],
      dependsOn: [],
    },
    {
      id: PUZZLE_ENTRY_OWN,
      topicId: SPEC_TOPIC,
      score: 0,
      requirements: [],
      onSolve: [{ kind: 'set-flag', flag: ENTRY_OWN_FLAG, value: true }],
      dependsOn: [],
    },
  ];
}

function extendCard(
  base: MemoryContentIo,
  path: string,
  extend: (data: Data) => void,
): string {
  const data = JSON.parse(base.contentOf(path)) as Data;
  extend(data);
  return JSON.stringify(data);
}

export function entryStateIo(quests: readonly Data[]): MemoryContentIo {
  const base = r2Io(quests);
  const overrides = new Map<string, string>([
    [
      ROOMS_PATH,
      extendCard(base, ROOMS_PATH, (data) => {
        (data['items'] as Data[]).push(...entryItems());
      }),
    ],
    [
      NPCS_PATH,
      extendCard(base, NPCS_PATH, (data) => {
        (data['conversationTopics'] as Data[]).push(...entryTopics());
      }),
    ],
    [
      PUZZLES_PATH,
      extendCard(base, PUZZLES_PATH, (data) => {
        (data['puzzles'] as Data[]).push(...entryPuzzles());
      }),
    ],
  ]);
  return new MemoryContentIo(
    base.listFiles('').map((path) => ({
      path,
      text: overrides.get(path) ?? base.contentOf(path),
    })),
  );
}
