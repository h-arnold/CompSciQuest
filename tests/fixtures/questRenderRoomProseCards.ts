// Card literals for the state-resolved room prose fixtures (RS-01..RS-13,
// RS-16). The R2 card set is the base: this module appends rooms, items and
// one topic through the same in-memory ContentIo seam. No real card set,
// filesystem, clock, randomness or network is touched.
import { MemoryContentIo } from './contentToolchain';
import {
  ITEM_CACHE,
  ITEM_PLATE,
  NPCS_PATH,
  PUZZLES_PATH,
  ROOMS_PATH,
  ROOM_HALL,
  SPEC_TOPIC,
  type Data,
} from './questRender';
import { ACTOR, r2Io } from './questRenderR2';
import {
  ITEM_BRUSH,
  ITEM_CLOTH,
  ITEM_CUPBOARD,
  ITEM_LEVER,
  ITEM_TRAY,
  LAMP_VARIANT_TEXT,
  PLAIN_ANNEX_TEXT,
  PUZZLE_CUPBOARD,
  PUZZLE_DIAL,
  PUZZLE_LAMPS,
  PUZZLE_PRIYA,
  PUZZLE_REPEAT,
  PUZZLE_UNRELATED,
  ROOM_BENCH,
  ROOM_COUNTER_NICHE,
  ROOM_ENTRY_ANNEX,
  ROOM_LAB_A,
  ROOM_LAB_B,
  ROOM_LAMP_HALL,
  ROOM_MALFORMED,
  ROOM_OVERFLOW,
  ROOM_PLAIN_ANNEX,
  ROOM_RECORDS,
  ROOM_REPEAT,
  ROOM_REPEAT_ROW,
  ROOM_ROWS_ONLY,
  ROOM_SUPPLY,
  SUPPLY_OPEN_TEXT,
  TOPIC_CUPBOARD,
  annexEntryEffects,
} from './questRenderRoomProseIds';

// --- Card literals ---------------------------------------------------------

function roomProseRooms(): Data[] {
  return [
    {
      id: ROOM_LAMP_HALL,
      title: 'Lamp Hall',
      description: {
        default: 'The hall holds a single grey lamp.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'lamp-a' },
            text: LAMP_VARIANT_TEXT,
          },
          {
            when: { kind: 'flag-set', flag: 'lamp-b' },
            text: 'The second lamp lights the hall.',
          },
        ],
      },
      exits: [],
      score: 0,
    },
    {
      id: ROOM_COUNTER_NICHE,
      title: 'Counter Niche',
      description: {
        default: 'The niche stays plain.',
        variants: [
          {
            when: {
              kind: 'counter-at-least',
              key: 'wrong-turns',
              value: 2,
            },
            text: 'The counter variant prints.',
          },
          {
            when: {
              kind: 'all',
              of: [
                {
                  kind: 'counter-at-least',
                  key: 'wrong-turns',
                  value: 2,
                },
              ],
            },
            text: 'The all-unknown variant prints.',
          },
          {
            when: {
              kind: 'any',
              of: [
                {
                  kind: 'counter-at-least',
                  key: 'wrong-turns',
                  value: 2,
                },
              ],
            },
            text: 'The any-unknown variant prints.',
          },
          {
            when: {
              kind: 'not',
              of: {
                kind: 'counter-at-least',
                key: 'wrong-turns',
                value: 2,
              },
            },
            text: 'The not-unknown variant prints.',
          },
          {
            when: {
              kind: 'all',
              of: [
                { kind: 'flag-set', flag: 'niche-open' },
                {
                  kind: 'counter-at-least',
                  key: 'wrong-turns',
                  value: 2,
                },
              ],
            },
            text: 'The false-dominates variant prints.',
          },
        ],
      },
      exits: [],
      score: 0,
    },
    {
      id: ROOM_RECORDS,
      title: 'Records Office',
      description: {
        default:
          'The staff room shelves wait in Calibri and the font tray sits closed.',
        variants: [
          {
            when: {
              kind: 'all',
              of: [
                { kind: 'flag-set', flag: 'priya-choice-taken' },
                {
                  kind: 'not',
                  of: { kind: 'flag-set', flag: 'priya-reasoning-recovered' },
                },
              ],
            },
            text:
              'Priya slides the tray across. Type `take gill sans font` ' +
              'before she changes her mind.',
          },
        ],
      },
      exits: [],
      score: 0,
    },
    {
      id: ROOM_PLAIN_ANNEX,
      title: 'Plain Annex',
      description: PLAIN_ANNEX_TEXT,
      exits: [],
      score: 0,
    },
    {
      id: ROOM_SUPPLY,
      title: 'Supply Office',
      description: {
        default: 'The supply office shelves are shut behind glass.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'cupboard-open' },
            text: SUPPLY_OPEN_TEXT,
          },
        ],
      },
      exits: [],
      score: 0,
    },
    {
      id: ROOM_OVERFLOW,
      title: 'Overflow Store',
      description: {
        default: 'The overflow store is shut.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'cupboard-open' },
            text: `The overflow store stands open and \${item:${ITEM_CACHE}} waits inside.`,
          },
        ],
      },
      exits: [],
      score: 0,
    },
    {
      id: ROOM_BENCH,
      title: 'Tool Bench',
      description: {
        default: 'The bench is cluttered with offcuts.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'bench-swept' },
            text: 'The bench is swept clean and the vice waits.',
          },
        ],
      },
      exits: [{ direction: 'east', targetRoomId: ROOM_SUPPLY }],
      score: 0,
    },
    {
      id: ROOM_LAB_A,
      title: 'First Lab',
      description: {
        default: 'The first lab dial is dark.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'dial-lit' },
            text: 'The first lab dial glows green.',
          },
        ],
      },
      exits: [],
      score: 0,
    },
    {
      id: ROOM_LAB_B,
      title: 'Second Lab',
      description: {
        default: 'The second lab dial is dark.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'dial-lit' },
            text: 'The second lab dial glows green.',
          },
        ],
      },
      exits: [],
      score: 0,
    },
    {
      id: ROOM_ENTRY_ANNEX,
      title: 'Entry Annex',
      description: {
        default: 'The entry annex door is shut.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'annex-open' },
            text: 'The entry annex is open and the shelves are lit.',
          },
        ],
      },
      entryEffects: annexEntryEffects(),
      exits: [],
      score: 0,
    },
    {
      id: ROOM_REPEAT,
      title: 'Repeat Hall',
      description: {
        default: 'The repeat hall is dim.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'repeat-lit' },
            text: 'The repeat hall is lit.',
          },
        ],
      },
      exits: [],
      score: 0,
    },
    {
      id: ROOM_REPEAT_ROW,
      title: 'Repeat Workroom',
      description: {
        default: 'The repeat workroom is shuttered.',
        variants: [
          {
            when: { kind: 'flag-set', flag: 'workroom-open' },
            text: 'The repeat workroom stands open and the bench is clear.',
          },
        ],
      },
      exits: [],
      score: 0,
    },
    {
      id: ROOM_ROWS_ONLY,
      title: 'Rows Only Niche',
      description: {
        variants: [
          {
            when: { kind: 'flag-set', flag: 'rows-only-open' },
            text: 'The rows-only niche stands open.',
          },
        ],
      },
      exits: [{ direction: 'west', targetRoomId: ROOM_HALL }],
      score: 0,
    },
    {
      id: ROOM_MALFORMED,
      title: 'Malformed Niche',
      description: {
        variants: [
          {
            when: { kind: 'flag-set', flag: 'never-set' },
            text: 'The malformed variant must never print.',
          },
        ],
      },
      exits: [{ direction: 'south', targetRoomId: ROOM_HALL }],
      score: 0,
    },
  ];
}

function roomProseItems(): Data[] {
  return [
    {
      id: ITEM_BRUSH,
      name: 'brush',
      aliases: ['brush'],
      portable: true,
      description: 'A stiff brush.',
      initialRoom: ROOM_BENCH,
      targetedUses: [
        {
          targetId: ITEM_PLATE,
          roomId: ROOM_BENCH,
          effects: [{ kind: 'set-flag', flag: 'bench-swept', value: true }],
        },
      ],
    },
    {
      id: ITEM_TRAY,
      name: 'tray',
      aliases: ['tray'],
      portable: true,
      description: 'A shallow tray.',
      initialRoom: ROOM_BENCH,
    },
    {
      id: ITEM_CUPBOARD,
      name: 'cupboard',
      aliases: ['cupboard'],
      description: 'A tool cupboard.',
      initialRoom: ROOM_BENCH,
      targetedPuts: [
        {
          itemId: ITEM_TRAY,
          roomId: ROOM_BENCH,
          effects: [{ kind: 'set-flag', flag: 'bench-swept', value: true }],
        },
      ],
    },
    {
      id: ITEM_CLOTH,
      name: 'cloth',
      aliases: ['cloth'],
      portable: true,
      description: 'A folded cloth.',
      initialRoom: ROOM_REPEAT_ROW,
      targetedUses: [
        {
          targetId: ITEM_PLATE,
          roomId: ROOM_REPEAT_ROW,
          effects: [{ kind: 'set-flag', flag: 'workroom-open', value: true }],
        },
      ],
    },
    {
      id: ITEM_LEVER,
      name: 'lever',
      aliases: ['lever'],
      description: 'A short lever.',
      initialRoom: ROOM_ROWS_ONLY,
      targetedUses: [
        {
          targetId: ITEM_PLATE,
          roomId: ROOM_ROWS_ONLY,
          effects: [{ kind: 'set-flag', flag: 'rows-only-open', value: true }],
        },
      ],
    },
  ];
}

function roomProsePuzzles(): Data[] {
  return [
    {
      id: PUZZLE_LAMPS,
      topicId: SPEC_TOPIC,
      score: 1,
      requirements: [],
      onSolve: [
        { kind: 'set-flag', flag: 'lamp-a', value: true },
        { kind: 'set-flag', flag: 'lamp-b', value: true },
      ],
      dependsOn: [],
    },
    {
      id: PUZZLE_PRIYA,
      topicId: SPEC_TOPIC,
      score: 1,
      requirements: [],
      onSolve: [{ kind: 'set-flag', flag: 'priya-choice-taken', value: true }],
      dependsOn: [],
    },
    {
      id: PUZZLE_DIAL,
      topicId: SPEC_TOPIC,
      score: 1,
      requirements: [],
      onSolve: [{ kind: 'set-flag', flag: 'dial-lit', value: true }],
      dependsOn: [],
    },
    {
      id: PUZZLE_CUPBOARD,
      topicId: SPEC_TOPIC,
      score: 1,
      requirements: [],
      onSolve: [{ kind: 'set-flag', flag: 'cupboard-open', value: true }],
      dependsOn: [],
    },
    {
      id: PUZZLE_UNRELATED,
      topicId: SPEC_TOPIC,
      score: 1,
      requirements: [],
      onSolve: [{ kind: 'set-flag', flag: 'unrelated-flag', value: true }],
      dependsOn: [],
    },
    {
      id: PUZZLE_REPEAT,
      topicId: SPEC_TOPIC,
      score: 1,
      requirements: [],
      onSolve: [{ kind: 'set-flag', flag: 'repeat-lit', value: true }],
      dependsOn: [],
    },
  ];
}

function roomProseTopics(): Data[] {
  return [
    {
      id: TOPIC_CUPBOARD,
      actorId: ACTOR,
      match: { kind: 'askTell', objectIds: [SPEC_TOPIC] },
      isActive: { kind: 'flag-set', flag: 'supply-key-used' },
      responses: ['The cupboard is open.'],
      strategy: { kind: 'once' },
      effects: [{ kind: 'set-flag', flag: 'cupboard-open', value: true }],
      prompt: '(You could open the cupboard.)',
    },
  ];
}

// --- Card set assembly -----------------------------------------------------

function parseCard(path: string): Data {
  return JSON.parse(r2Io([]).contentOf(path)) as Data;
}

function extendedCard(path: string, extend: (data: Data) => void): string {
  const data = parseCard(path);
  extend(data);
  return JSON.stringify(data);
}

export function roomProseIo(quests: readonly Data[]): MemoryContentIo {
  const base = r2Io(quests);
  const overrides = new Map<string, string>([
    [
      ROOMS_PATH,
      extendedCard(ROOMS_PATH, (data) => {
        (data['rooms'] as Data[]).push(...roomProseRooms());
        (data['items'] as Data[]).push(...roomProseItems());
      }),
    ],
    [
      NPCS_PATH,
      extendedCard(NPCS_PATH, (data) => {
        (data['conversationTopics'] as Data[]).push(...roomProseTopics());
      }),
    ],
    [
      PUZZLES_PATH,
      extendedCard(PUZZLES_PATH, (data) => {
        (data['puzzles'] as Data[]).push(...roomProsePuzzles());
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
