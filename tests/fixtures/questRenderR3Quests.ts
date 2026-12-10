// R3 Actions renderer quest trees: one builder per behaviour, each returning a
// fresh literal so one test can never see another's mutation.
import type { Data } from './questRender';
import {
  ITEM_CACHE,
  QUIZ,
  ROOM_BAY,
  ROOM_HALL,
  SCENERY_HANGERS,
  SPEC_TOPIC,
  TOPIC_TOKEN,
  TOPIC_TYPES,
} from './questRender';
import {
  BURNER_ITEM,
  BURNER_ROOM,
  ITEM_CONTAINER,
  ITEM_MESSAGE,
  ITEM_PROSE,
  ITEM_USE,
  PUZZLE_R3_CONSUMER,
  PUZZLE_R3_PRODUCER,
} from './questRenderR3Cards';

function step(id: string, references: Data, extra: Data = {}): Data {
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
    steps,
    ...extra,
  };
}

// QR-ACT-01: three rows on one refed item, two in the effective room declared
// around one in another room, so grouping and declaration order are distinct.
export function usesQuest(): Data {
  return questOf(
    'quest-actions-uses',
    'The Actions Uses Quest',
    [
      step('step-actions-uses', {
        items: [ITEM_USE],
        puzzles: [PUZZLE_R3_PRODUCER],
      }),
    ],
    { completesWith: PUZZLE_R3_PRODUCER },
  );
}

// QR-ACT-02: specific and wildcard put rows on one refed target, then a step
// refing the same target in another room for the wildcard attribution.
export function putsQuest(): Data {
  return questOf(
    'quest-actions-puts',
    'The Actions Puts Quest',
    [
      step(
        'step-actions-puts-hall',
        { items: [ITEM_CONTAINER], puzzles: [PUZZLE_R3_PRODUCER] },
        { room: ROOM_HALL },
      ),
      step(
        'step-actions-puts-bay',
        {
          items: [ITEM_CONTAINER],
          topics: [TOPIC_TYPES],
          puzzles: [PUZZLE_R3_PRODUCER],
        },
        { room: ROOM_BAY, narrativePoint: 'midpoint' },
      ),
    ],
    { completesWith: PUZZLE_R3_PRODUCER },
  );
}

// QR-ACT-01 message summary: one targetedUses row carrying a message effect,
// so the Actions line must compact it to presence.
export function messageQuest(): Data {
  return questOf(
    'quest-actions-message',
    'The Actions Message Quest',
    [
      step('step-actions-message', {
        items: [ITEM_MESSAGE],
        puzzles: [PUZZLE_R3_PRODUCER],
      }),
    ],
    { completesWith: PUZZLE_R3_PRODUCER },
  );
}

// QR-ACT-02 scenery target: a put row declared on the refed scenery entry, so
// the Actions target label must come from the scenery slot.
export function sceneryQuest(): Data {
  return questOf(
    'quest-actions-scenery',
    'The Actions Scenery Quest',
    [
      step('step-actions-scenery', {
        items: [ITEM_CACHE],
        scenery: [SCENERY_HANGERS],
        puzzles: [PUZZLE_R3_PRODUCER],
      }),
    ],
    { completesWith: PUZZLE_R3_PRODUCER },
  );
}

// QR-ACT-03: the burner's only row is in AUTHORED_USES (negative control), and
// the prose dial has only useText and refs no topic.
export function proseQuest(): Data {
  return questOf(
    'quest-actions-prose',
    'The Actions Prose Quest',
    [
      step(
        'step-actions-burner',
        { items: [BURNER_ITEM], topics: [TOPIC_TYPES] },
        { room: BURNER_ROOM },
      ),
      step(
        'step-actions-prose',
        { items: [ITEM_PROSE], quizzes: [QUIZ] },
        { room: ROOM_HALL, narrativePoint: 'midpoint' },
      ),
    ],
    { completesWith: QUIZ },
  );
}

// QR-ACT-04: two refed topics in conversation order.
export function topicsQuest(): Data {
  return questOf(
    'quest-actions-topics',
    'The Actions Topics Quest',
    [
      step('step-actions-topics', {
        topics: [TOPIC_TYPES, TOPIC_TOKEN],
        quizzes: [QUIZ],
      }),
    ],
    { completesWith: QUIZ },
  );
}

// Block position: a grouped step and an ungrouped step, each with entry state,
// a targeted row and a topic, and exit state.
export function positionQuest(): Data {
  return questOf(
    'quest-actions-position',
    'The Actions Position Quest',
    [
      {
        id: 'group-actions',
        title: 'The Actions Group',
        narrativePoint: 'startingPoint',
        outline: 'Watch the Actions block.',
        room: ROOM_HALL,
        chains: [
          {
            id: 'chain-actions-main',
            outline: 'The main actions chain.',
            steps: [
              step('step-actions-producer', {
                puzzles: [PUZZLE_R3_PRODUCER],
              }),
              step('step-actions-grouped', {
                puzzles: [PUZZLE_R3_CONSUMER],
                items: [ITEM_USE],
                topics: [TOPIC_TYPES],
              }),
            ],
          },
          {
            id: 'chain-actions-other',
            outline: 'The other actions chain.',
            steps: [step('step-actions-filler', { items: [ITEM_CACHE] })],
          },
        ],
      },
      step(
        'step-actions-plain',
        {
          puzzles: [PUZZLE_R3_CONSUMER],
          items: [ITEM_USE],
          topics: [TOPIC_TYPES],
          quizzes: [QUIZ],
        },
        { narrativePoint: 'payoff', room: ROOM_HALL },
      ),
    ],
    { completesWith: PUZZLE_R3_CONSUMER },
  );
}
