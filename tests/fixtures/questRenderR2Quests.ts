// Quest trees for the R2a renderer red tests. Each builder returns a fresh
// literal so one test can mutate a field without touching another.
import type { Data } from './questRender';
import {
  HINT_LONG,
  ITEM_ALL,
  ITEM_CLUE,
  ITEM_CONTAINER,
  ITEM_DEFAULTLESS,
  ITEM_LONG,
  ITEM_ENTRY,
  ITEM_KEY,
  ITEM_KNOWLEDGE,
  ITEM_LOCKED,
  ITEM_MULTI,
  ITEM_NEGATED,
  ITEM_NODE,
  ITEM_PLAIN,
  ITEM_SELECT,
  ITEM_VARIANT,
  NODE_ENTRY,
  NODE_SELF,
  PUZZLE,
  PUZZLE_CLEARER,
  PUZZLE_CONSUMER,
  PUZZLE_MULTI,
  PUZZLE_NEGATED,
  PUZZLE_PRODUCER,
  PUZZLE_SAME,
  PUZZLE_SIBLING,
  QUIZ,
  ROOM_BAY,
  ROOM_GALLERY,
  ROOM_HALL,
  SCENERY_CARD,
  SPEC_TOPIC,
  STATE_LONG,
  STATE_READY,
  TOPIC_LEARN,
  TOPIC_PLAIN,
  TOPIC_TYPES,
} from './questRenderR2Ids';

function stepEntry(id: string, references: Data, extra: Data = {}): Data {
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
  extra: Data = {},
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
    completesWith: QUIZ,
    steps,
    ...extra,
  };
}

export function artefactsQuest(): Data {
  return questOf('quest-artefacts', 'The Artefact Gallery', [
    stepEntry(
      'step-artefacts',
      {
        rooms: [ROOM_HALL],
        items: [
          ITEM_PLAIN,
          ITEM_VARIANT,
          ITEM_CONTAINER,
          ITEM_LOCKED,
          ITEM_KEY,
        ],
        scenery: [SCENERY_CARD],
      },
      { room: ROOM_GALLERY },
    ),
  ]);
}

export function selectionQuest(): Data {
  return questOf('quest-select', 'The Selecting Quest', [
    {
      id: 'group-select',
      title: 'Selecting variants',
      narrativePoint: 'startingPoint',
      outline: 'Watch which variants are selected.',
      room: ROOM_GALLERY,
      chains: [
        {
          id: 'chain-select-one',
          outline: 'The producing chain.',
          steps: [
            stepEntry('step-select-produce', {
              puzzles: [PUZZLE_SIBLING],
            }),
            stepEntry('step-select-consume', { items: [ITEM_SELECT] }),
          ],
        },
        {
          id: 'chain-select-two',
          outline: 'The sibling chain.',
          steps: [
            stepEntry('step-select-sibling', { items: [ITEM_SELECT] }),
            stepEntry('step-select-same', {
              items: [ITEM_SELECT],
              puzzles: [PUZZLE_SAME],
            }),
          ],
        },
      ],
    },
    stepEntry(
      'step-select-close',
      { items: [ITEM_PLAIN] },
      { narrativePoint: 'payoff' },
    ),
  ]);
}

export function entryQuest(): Data {
  return questOf(
    'quest-entry',
    'The Entry State Quest',
    [
      stepEntry('step-entry-producer', {
        puzzles: [PUZZLE_PRODUCER, PUZZLE_SAME],
        quizzes: [QUIZ],
      }),
      stepEntry('step-entry-consumer', {
        puzzles: [PUZZLE_CONSUMER],
        topics: [TOPIC_TYPES],
        actorStates: [STATE_READY],
      }),
    ],
    { completesWith: PUZZLE_CONSUMER },
  );
}

export function roomEntryQuest(): Data {
  return questOf(
    'quest-room-entry',
    'The Room Entry Quest',
    [
      stepEntry('step-room-first', { items: [ITEM_ENTRY] }, { room: ROOM_BAY }),
      stepEntry(
        'step-room-second',
        { items: [ITEM_ENTRY] },
        { room: ROOM_BAY, narrativePoint: 'midpoint' },
      ),
    ],
    { room: ROOM_BAY },
  );
}

export function nodeEntryQuest(): Data {
  return questOf('quest-node-entry', 'The Node Entry Quest', [
    stepEntry('step-node-first', {
      nodes: [NODE_ENTRY],
      items: [ITEM_NODE],
    }),
    stepEntry(
      'step-node-second',
      { nodes: [NODE_ENTRY, NODE_SELF], items: [ITEM_NODE] },
      { narrativePoint: 'midpoint' },
    ),
  ]);
}

export function knowledgeQuest(): Data {
  return questOf('quest-knowledge', 'The Knowledge Quest', [
    stepEntry('step-topic-plain', { topics: [TOPIC_PLAIN] }),
    stepEntry('step-check-plain', { items: [ITEM_KNOWLEDGE] }),
    stepEntry(
      'step-topic-learn',
      { topics: [TOPIC_LEARN] },
      { narrativePoint: 'midpoint' },
    ),
    stepEntry(
      'step-check-learn',
      { items: [ITEM_KNOWLEDGE] },
      { narrativePoint: 'midpoint' },
    ),
  ]);
}

// A flag is set, then cleared with `set-flag` false, then a variant gated on it
// is printed. The clear must retract the atom, so the variant stays unmarked.
export function clearedFlagQuest(): Data {
  return questOf('quest-cleared-flag', 'The Cleared Flag Quest', [
    stepEntry('step-flag-set', { puzzles: [PUZZLE_PRODUCER] }),
    stepEntry(
      'step-flag-clear',
      { puzzles: [PUZZLE_CLEARER] },
      { narrativePoint: 'midpoint' },
    ),
    stepEntry(
      'step-flag-check',
      { items: [ITEM_VARIANT] },
      { narrativePoint: 'payoff' },
    ),
  ]);
}

export function exitQuest(): Data {
  return questOf(
    'quest-exit',
    'The Exit Quest',
    [
      {
        id: 'group-exit',
        title: 'The Exit Group',
        narrativePoint: 'startingPoint',
        outline: 'Watch the exit state.',
        room: ROOM_HALL,
        chains: [
          {
            id: 'chain-exit-main',
            outline: 'The main exit chain.',
            steps: [
              stepEntry(
                'step-exit-enter',
                { items: [ITEM_PLAIN] },
                { room: ROOM_BAY },
              ),
              stepEntry(
                'step-exit-producer',
                {
                  puzzles: [PUZZLE],
                  quizzes: [QUIZ],
                  items: [ITEM_VARIANT, ITEM_CONTAINER],
                  topics: [TOPIC_TYPES],
                },
                { room: ROOM_GALLERY },
              ),
              stepEntry(
                'step-exit-after',
                { items: [ITEM_VARIANT], topics: [TOPIC_TYPES] },
                { room: ROOM_BAY },
              ),
            ],
          },
          {
            id: 'chain-exit-other',
            outline: 'The other exit chain.',
            steps: [stepEntry('step-exit-other', { items: [ITEM_PLAIN] })],
          },
        ],
      },
      stepEntry(
        'step-exit-plain',
        { puzzles: [PUZZLE] },
        { narrativePoint: 'payoff', room: ROOM_HALL },
      ),
    ],
    { completesWith: PUZZLE },
  );
}

export function dedupeQuest(): Data {
  return questOf('quest-dedupe', 'The Dedupe Quest', [
    stepEntry(
      'step-dup-first',
      { items: [ITEM_PLAIN, ITEM_VARIANT, ITEM_CLUE] },
      { room: ROOM_GALLERY },
    ),
    stepEntry(
      'step-dup-puzzle',
      { puzzles: [PUZZLE], items: [ITEM_CLUE] },
      { narrativePoint: 'midpoint', room: ROOM_GALLERY },
    ),
    stepEntry(
      'step-dup-second',
      { items: [ITEM_PLAIN, ITEM_VARIANT] },
      { narrativePoint: 'payoff', room: ROOM_GALLERY },
    ),
  ]);
}

// --- quest-render-format slice builders -------------------------------------
// Each is one fresh literal per call, like the builders above.

export function allConditionQuest(): Data {
  return questOf('quest-all-condition', 'The All Condition Quest', [
    stepEntry('step-all-first', { items: [ITEM_ALL] }),
  ]);
}

export function multiSelectedQuest(): Data {
  return questOf('quest-multi', 'The Multi Selected Quest', [
    stepEntry('step-multi-produce', { puzzles: [PUZZLE_MULTI] }),
    stepEntry(
      'step-multi-consume',
      { items: [ITEM_MULTI] },
      { narrativePoint: 'midpoint' },
    ),
    stepEntry(
      'step-multi-repeat',
      { items: [ITEM_MULTI] },
      { narrativePoint: 'payoff' },
    ),
  ]);
}

export function defaultlessQuest(): Data {
  return questOf('quest-defaultless', 'The Defaultless Quest', [
    stepEntry('step-defaultless-first', { items: [ITEM_DEFAULTLESS] }),
    stepEntry(
      'step-defaultless-repeat',
      { items: [ITEM_DEFAULTLESS] },
      { narrativePoint: 'midpoint' },
    ),
    stepEntry(
      'step-defaultless-third',
      { items: [ITEM_DEFAULTLESS] },
      { narrativePoint: 'payoff' },
    ),
  ]);
}

export function negatedQuest(): Data {
  return questOf('quest-negated', 'The Negated Quest', [
    stepEntry('step-negated-produce', { puzzles: [PUZZLE_NEGATED] }),
    stepEntry(
      'step-negated-consume',
      { items: [ITEM_NEGATED] },
      { narrativePoint: 'midpoint' },
    ),
    stepEntry(
      'step-negated-repeat',
      { items: [ITEM_NEGATED] },
      { narrativePoint: 'payoff' },
    ),
  ]);
}

export function scenerySelectionQuest(): Data {
  return questOf('quest-scenery-select', 'The Scenery Selecting Quest', [
    stepEntry(
      'step-scenery-produce',
      { puzzles: [PUZZLE_PRODUCER] },
      { room: ROOM_GALLERY },
    ),
    stepEntry(
      'step-scenery-consume',
      { scenery: [SCENERY_CARD] },
      { room: ROOM_GALLERY, narrativePoint: 'midpoint' },
    ),
  ]);
}

export function roomSelectionQuest(): Data {
  return questOf('quest-room-select', 'The Room Selecting Quest', [
    stepEntry(
      'step-room-select-produce',
      { puzzles: [PUZZLE_PRODUCER] },
      { room: ROOM_GALLERY },
    ),
    stepEntry(
      'step-room-select-consume',
      { items: [ITEM_PLAIN] },
      { room: ROOM_GALLERY, narrativePoint: 'midpoint' },
    ),
  ]);
}

export function longProseQuest(): Data {
  return questOf('quest-long-prose', 'The Long Prose Quest', [
    stepEntry(
      'step-long-first',
      {
        items: [ITEM_LONG],
        actorStates: [STATE_LONG],
        hints: [HINT_LONG],
        quizzes: [QUIZ],
      },
      { room: ROOM_GALLERY },
    ),
  ]);
}
