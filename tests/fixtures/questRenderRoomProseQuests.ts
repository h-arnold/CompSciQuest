// Quest trees for the state-resolved room prose fixtures. Each builder
// returns a fresh literal so one test can mutate a field without touching
// another.
import { ITEM_PLATE, ROOM_HALL, SPEC_TOPIC, type Data } from './questRender';
import {
  ITEM_BRUSH,
  ITEM_CLOTH,
  ITEM_CUPBOARD,
  ITEM_LEVER,
  ITEM_TRAY,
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
  TOPIC_CUPBOARD,
} from './questRenderRoomProseIds';
// --- Quest trees -----------------------------------------------------------

function stepOf(id: string, references: Data, extra: Data = {}): Data {
  return {
    id,
    outline: `Beat ${id}.`,
    narrativePoint: 'startingPoint',
    refs: references,
    ...extra,
  };
}

function questOf(
  id: string,
  title: string,
  steps: readonly Data[],
  completesWith: string = PUZZLE_LAMPS,
): Data {
  return {
    id,
    title,
    premise: `The premise of ${title}.`,
    goal: `The goal of ${title}.`,
    outline: `The outline of ${title}.`,
    startingPoint: 'The start.',
    midpoint: 'The middle.',
    payoff: 'The end.',
    room: ROOM_HALL,
    specTopics: [SPEC_TOPIC],
    teaching: 'data-types, AO1 taught.',
    completesWith,
    steps,
  };
}

// RS-01, RS-02, RS-05: the producing step excludes its own effects, the later
// step sees both lamps, and the effective room prints before refs.rooms.
export function lampQuest(): Data {
  return questOf('quest-lamp', 'The Lamp Quest', [
    stepOf(
      'step-lamp-produce',
      { puzzles: [PUZZLE_LAMPS] },
      {
        room: ROOM_LAMP_HALL,
      },
    ),
    stepOf(
      'step-lamp-consume',
      { rooms: [ROOM_COUNTER_NICHE], items: [ITEM_PLATE] },
      { room: ROOM_LAMP_HALL, narrativePoint: 'midpoint' },
    ),
  ]);
}

// RS-06: unsupported condition kinds are unknown and never match.
export function counterQuest(): Data {
  return questOf('quest-counter', 'The Counter Quest', [
    stepOf(
      'step-counter-default',
      { items: [ITEM_PLATE] },
      {
        room: ROOM_COUNTER_NICHE,
      },
    ),
  ]);
}

// RS-04: the Assistance Ward shape, default plus a negated all() gate.
export function recordsQuest(): Data {
  return questOf('quest-records', 'The Records Quest', [
    stepOf(
      'step-priya-choice',
      { items: [ITEM_PLATE] },
      {
        room: ROOM_RECORDS,
      },
    ),
    stepOf(
      'step-priya-produce',
      { puzzles: [PUZZLE_PRIYA] },
      { room: ROOM_RECORDS, narrativePoint: 'midpoint' },
    ),
    stepOf(
      'step-priya-later',
      { items: [ITEM_PLATE] },
      { room: ROOM_RECORDS, narrativePoint: 'payoff' },
    ),
  ]);
}

// RS-03: a plain string keeps its paragraph breaks and marker substitution.
export function plainAnnexQuest(): Data {
  return questOf('quest-plain-annex', 'The Plain Annex Quest', [
    stepOf(
      'step-plain-annex',
      { items: [ITEM_PLATE] },
      {
        room: ROOM_PLAIN_ANNEX,
      },
    ),
  ]);
}

// RS-07, RS-11: a topic effect changes the room prose, so its block sits
// between the gating line and the first reply, and the step block is absent.
export function topicChangeQuest(): Data {
  return questOf('quest-topic-change', 'The Topic Change Quest', [
    stepOf(
      'step-topic-cupboard',
      { rooms: [ROOM_OVERFLOW], topics: [TOPIC_CUPBOARD] },
      { room: ROOM_SUPPLY },
    ),
  ]);
}

// RS-08: one credited USE row changes the room prose.
export function useRowQuest(): Data {
  return questOf('quest-use-row', 'The Use Row Quest', [
    stepOf(
      'step-use-sweep',
      { items: [ITEM_BRUSH, ITEM_PLATE] },
      {
        room: ROOM_BENCH,
      },
    ),
  ]);
}

// RS-08: one credited PUT row changes the room prose.
export function putRowQuest(): Data {
  return questOf('quest-put-row', 'The Put Row Quest', [
    stepOf(
      'step-put-sweep',
      { items: [ITEM_TRAY, ITEM_CUPBOARD, ITEM_PLATE] },
      { room: ROOM_BENCH },
    ),
  ]);
}

// RS-10: one puzzle changes two rooms, effective room first.
export function stepFactsQuest(): Data {
  return questOf(
    'quest-step-facts',
    'The Step Facts Quest',
    [
      stepOf(
        'step-dial-solve',
        { rooms: [ROOM_LAB_B], puzzles: [PUZZLE_DIAL] },
        { room: ROOM_LAB_A },
      ),
    ],
    PUZZLE_DIAL,
  );
}

// RS-10: a first-step room entryEffect changes the prose with no Exit state.
export function entryEffectQuest(): Data {
  return questOf('quest-entry-effect', 'The Entry Effect Quest', [
    stepOf(
      'step-entry-first',
      { items: [ITEM_PLATE] },
      {
        room: ROOM_ENTRY_ANNEX,
      },
    ),
  ]);
}

// RS-09: a flag flip the room does not read prints no change block.
export function unrelatedQuest(): Data {
  return questOf(
    'quest-unrelated',
    'The Unrelated Quest',
    [
      stepOf(
        'step-related',
        { puzzles: [PUZZLE_CUPBOARD] },
        {
          room: ROOM_SUPPLY,
        },
      ),
      stepOf(
        'step-unrelated',
        { puzzles: [PUZZLE_UNRELATED] },
        { room: ROOM_SUPPLY, narrativePoint: 'midpoint' },
      ),
    ],
    PUZZLE_UNRELATED,
  );
}

// RS-12: the same variant room prints again with changed prose.
export function repeatQuest(): Data {
  return questOf('quest-repeat', 'The Repeat Quest', [
    stepOf(
      'step-repeat-first',
      { items: [ITEM_PLATE] },
      {
        room: ROOM_REPEAT,
      },
    ),
    stepOf(
      'step-repeat-produce',
      { puzzles: [PUZZLE_REPEAT] },
      { room: ROOM_SUPPLY, narrativePoint: 'midpoint' },
    ),
    stepOf(
      'step-repeat-third',
      { items: [ITEM_PLATE] },
      { room: ROOM_REPEAT, narrativePoint: 'payoff' },
    ),
  ]);
}

// RS-08/RS-12: the repeat appearance's entry prose is the default, and a
// credited USE row makes the later variant true, so the row block's text
// differs from both the entry text and the first appearance.
export function repeatRowQuest(): Data {
  return questOf('quest-repeat-row', 'The Repeat Row Quest', [
    stepOf(
      'step-repeat-row-first',
      { items: [ITEM_PLATE] },
      {
        room: ROOM_REPEAT_ROW,
      },
    ),
    stepOf(
      'step-repeat-row-return',
      { items: [ITEM_CLOTH, ITEM_PLATE] },
      { room: ROOM_REPEAT_ROW, narrativePoint: 'midpoint' },
    ),
  ]);
}

// RS-08/RS-12 spacing: a repeated effective room followed by a refs.rooms
// room must leave one blank line between the repeat body and the next room's
// bold lead-in.
export type MultiRoomRepeatKind =
  'description-row' | 'rows-only' | 'description-only';

interface MultiRoomRepeatShape {
  readonly room: string;
  readonly firstStep: string;
  readonly returnStep: string;
  readonly returnItems: readonly string[];
}

const MULTI_ROOM_REPEAT_SHAPES: Readonly<
  Record<MultiRoomRepeatKind, MultiRoomRepeatShape>
> = {
  'description-row': {
    room: ROOM_REPEAT_ROW,
    firstStep: 'step-multi-row-first',
    returnStep: 'step-multi-row-return',
    returnItems: [ITEM_CLOTH, ITEM_PLATE],
  },
  'rows-only': {
    room: ROOM_ROWS_ONLY,
    firstStep: 'step-multi-rows-first',
    returnStep: 'step-multi-rows-return',
    returnItems: [ITEM_LEVER, ITEM_PLATE],
  },
  'description-only': {
    room: ROOM_REPEAT,
    firstStep: 'step-multi-desc-first',
    returnStep: 'step-multi-desc-return',
    returnItems: [ITEM_PLATE],
  },
};

// RS-08/RS-12 spacing: the return step repeats its effective room and also
// prints ROOM_HALL from refs.rooms, so the repeat body sits directly before a
// second room entry. The first step occupies the room but never credits a row.
export function multiRoomRepeatQuest(kind: MultiRoomRepeatKind): Data {
  const shape = MULTI_ROOM_REPEAT_SHAPES[kind];
  return questOf('quest-multi-room-repeat', 'The Multi-room Repeat Quest', [
    stepOf(shape.firstStep, { items: [ITEM_PLATE] }, { room: shape.room }),
    stepOf(
      shape.returnStep,
      { rooms: [ROOM_HALL], items: [...shape.returnItems] },
      { room: shape.room, narrativePoint: 'midpoint' },
    ),
  ]);
}

// RS-08: a malformed no-default room body whose only text is a credited row.
export function rowsOnlyQuest(): Data {
  return questOf('quest-rows-only', 'The Rows Only Quest', [
    stepOf(
      'step-rows-only',
      { items: [ITEM_LEVER, ITEM_PLATE] },
      {
        room: ROOM_ROWS_ONLY,
      },
    ),
  ]);
}

// RS-12 case b: the same plain-string room prints at two steps.
export function plainRepeatQuest(): Data {
  return questOf('quest-plain-repeat', 'The Plain Repeat Quest', [
    stepOf(
      'step-plain-first',
      { items: [ITEM_PLATE] },
      {
        room: ROOM_HALL,
      },
    ),
    stepOf(
      'step-plain-second',
      { items: [ITEM_PLATE] },
      { room: ROOM_HALL, narrativePoint: 'midpoint' },
    ),
  ]);
}

// RS-13: a group slice prints every room appearance, never a pointer.
export function sliceQuest(): Data {
  return questOf(
    'quest-slice',
    'The Slice Quest',
    [
      {
        id: 'group-slice',
        title: 'The Slice Group',
        narrativePoint: 'startingPoint',
        outline: 'Watch every appearance print its own prose.',
        room: ROOM_REPEAT,
        chains: [
          {
            id: 'chain-slice',
            outline: 'The repeat chain.',
            steps: [
              stepOf('step-slice-first', { items: [ITEM_PLATE] }),
              stepOf(
                'step-slice-produce',
                { puzzles: [PUZZLE_REPEAT] },
                { room: ROOM_SUPPLY },
              ),
              stepOf('step-slice-second', { items: [ITEM_PLATE] }),
            ],
          },
          {
            id: 'chain-slice-plain',
            outline: 'The plain chain.',
            room: ROOM_HALL,
            steps: [
              stepOf('step-slice-plain-a', { items: [ITEM_PLATE] }),
              stepOf('step-slice-plain-b', { items: [ITEM_PLATE] }),
            ],
          },
        ],
      },
    ],
    PUZZLE_REPEAT,
  );
}

// RS-16: a malformed variant block with no default prints nothing for the
// description while its exits still print.
export function malformedQuest(): Data {
  return questOf('quest-malformed', 'The Malformed Quest', [
    stepOf(
      'step-malformed',
      { items: [ITEM_PLATE] },
      {
        room: ROOM_MALFORMED,
      },
    ),
  ]);
}
