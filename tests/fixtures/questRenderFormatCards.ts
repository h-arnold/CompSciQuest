// Deterministic card literals for the quest-render-format slice (P0/P3/P4):
// composite-condition, multiple-selected, defaultless, negated-predicate and
// long-prose entries. Kept apart from questRenderR2Cards so that file stays
// under the 600-line cap; assembly still goes through r2Io there.
import { PUZZLE, type Data } from './questRender';
import {
  HINT_LONG,
  ITEM_ALL,
  ITEM_DEFAULTLESS,
  ITEM_LONG,
  ITEM_MULTI,
  ITEM_NEGATED,
  PUZZLE_MULTI,
  PUZZLE_NEGATED,
  QUESTION_LONG,
  ROOM_GALLERY,
  STATE_LONG,
} from './questRenderR2Ids';

export const LONG_TOKEN = `longtoken${'x'.repeat(110)}`;
export const LONG_ITEM_VARIANT =
  'The long gallery plate stands beside the labelled bins while the archivist checks every sample against the notice and the plate keeps glinting in the low light from the hall.';
export const LONG_DEFAULT_PARA1 =
  'A plain long plate rests beside the unlabelled bins while dust covers the notice and every sample waits in shadow for sorting.';
export const LONG_DEFAULT_PARA2 = `Before ${LONG_TOKEN} after the token the ordinary words resume beside the bins in the low light.`;
export const LONG_BULLET =
  'The first long bullet follows the labelled bins while every sample waits beside the notice in the low light of the hall.';
export const LONG_ITEM_DEFAULT = `${LONG_DEFAULT_PARA1}\n\n${LONG_DEFAULT_PARA2}\n\n- ${LONG_BULLET}\n- A short bullet stays short.`;
export const EXACT_WIDTH_TEXT = `${'a'.repeat(60)} ${'b'.repeat(39)}`;
export const LONG_SPECIAL_DESC =
  'The long state special description follows the archivist through the hall while every sample waits beside the bins and the notice remains unread in the low light.';
export const LONG_HINT_TEXT =
  'Look beneath the gallery notice and read every label twice before touching the bins because the samples disagree with their labels in the low light.';
export const LONG_QUESTION_PROMPT =
  'Which type holds a whole number and a sequence of characters?';
export const LONG_Q_EXPLANATION =
  'An integer is a whole number and a string holds a sequence of characters so each sample belongs in the bin whose label matches its type in the archive hall.';

const flagSet = (flag: string): Data => ({ kind: 'flag-set', flag });

export function formatExtraItems(): Data[] {
  return [
    {
      id: ITEM_ALL,
      name: 'all plate',
      description: {
        default: 'A plain all plate.',
        variants: [
          {
            when: { kind: 'all', of: [flagSet('all-a'), flagSet('all-b')] },
            text: 'The all-composite plate aligns.',
          },
          {
            when: {
              kind: 'all',
              of: [
                { kind: 'all', of: [flagSet('nest-a'), flagSet('nest-b')] },
                flagSet('nest-c'),
              ],
            },
            text: 'The nested-all plate aligns.',
          },
          {
            when: { kind: 'any', of: [flagSet('any-a'), flagSet('any-b')] },
            text: 'The any-composite plate aligns.',
          },
          {
            when: { kind: 'not', of: flagSet('not-a') },
            text: 'The not-composite plate aligns.',
          },
        ],
      },
      initialRoom: ROOM_GALLERY,
    },
    {
      id: ITEM_MULTI,
      name: 'multi plate',
      description: {
        default: 'A plain multi plate.',
        variants: [
          { when: flagSet('multi-a'), text: 'The multi-a plate shines.' },
          { when: flagSet('multi-b'), text: 'The multi-b plate shines.' },
          { when: flagSet('multi-c'), text: 'The multi-c plate stays plain.' },
        ],
      },
      initialRoom: ROOM_GALLERY,
    },
    {
      id: ITEM_DEFAULTLESS,
      name: 'defaultless plate',
      // No `default` key: QR-VAR-14 pins the defaultless branches.
      description: {
        variants: [
          {
            when: flagSet('defaultless-gate'),
            text: 'The defaultless variant shines.',
          },
          {
            when: flagSet('defaultless-other'),
            text: 'The other defaultless variant shines.',
          },
        ],
      },
      initialRoom: ROOM_GALLERY,
    },
    {
      id: ITEM_NEGATED,
      name: 'negated plate',
      description: {
        default: 'A plain negated plate.',
        variants: [
          {
            when: {
              kind: 'all',
              of: [flagSet('neg-a'), { kind: 'not', of: flagSet('neg-b') }],
            },
            text: 'The negated plate shines.',
          },
          {
            when: {
              kind: 'counter-at-least',
              key: 'failed-attempts',
              value: 1,
            },
            text: 'The counter plate shines.',
          },
        ],
      },
      initialRoom: ROOM_GALLERY,
    },
    {
      id: ITEM_LONG,
      name: 'long prose plate',
      portable: true,
      description: {
        default: LONG_ITEM_DEFAULT,
        variants: [{ when: flagSet('long-gate'), text: LONG_ITEM_VARIANT }],
      },
      useText: { success: EXACT_WIDTH_TEXT },
      initialRoom: ROOM_GALLERY,
    },
  ];
}

export function formatExtraPuzzles(): Data[] {
  return [
    {
      id: PUZZLE_MULTI,
      topicId: 'data-types',
      score: 0,
      requirements: [],
      onSolve: [
        { kind: 'set-flag', flag: 'multi-a', value: true },
        { kind: 'set-flag', flag: 'multi-b', value: true },
      ],
      dependsOn: [],
    },
    {
      id: PUZZLE_NEGATED,
      topicId: 'data-types',
      score: 0,
      requirements: [],
      onSolve: [{ kind: 'set-flag', flag: 'neg-a', value: true }],
      dependsOn: [],
    },
  ];
}

export function longActorState(): Data {
  return {
    id: STATE_LONG,
    stateDesc: 'The long state waits.',
    specialDesc: LONG_SPECIAL_DESC,
  };
}

export function longQuestion(): Data {
  return {
    id: QUESTION_LONG,
    prompt: LONG_QUESTION_PROMPT,
    options: ['integer', 'string'],
    correctOptionIds: [0],
    explanation: LONG_Q_EXPLANATION,
  };
}

export function extendFormatHints(data: Data): void {
  const sequences = data['hintSequences'] as Data[] | undefined;
  if (sequences === undefined) return;
  sequences.push({
    id: HINT_LONG,
    targets: [PUZZLE],
    levels: [
      {
        level: 1,
        text: LONG_HINT_TEXT,
        unlock: { kind: 'flag-set', flag: 'bins-labelled' },
      },
      {
        level: 2,
        text: 'Match each sample to its labelled bin.',
        unlock: { kind: 'flag-set', flag: 'bins-labelled' },
      },
    ],
    cooldownTurns: 3,
  });
}
