// Declarative flag-driven use and put tables. Runtime resolution and the
// room-scoped scenery catalogue live in InteractionRules.ts; this module owns
// only the data.
import type { Effect } from '../effects/Effect';

interface FlagInteractionFields {
  readonly itemId: string;
  readonly targetId?: string;
  readonly roomId: string;
  readonly flags: readonly string[];
  readonly requires?: readonly string[];
  readonly blocked?: string;
  readonly repeated?: string;
}

// A row carries its reply either as fixed table prose (`text`) or by pointing
// at the used item's authored `useText.success`/description (`speaksItemText`).
export type FlagInteraction =
  | (FlagInteractionFields & { readonly text: string })
  | (FlagInteractionFields & { readonly speaksItemText: true });

// A put row is standalone: an omitted `itemId` matches any item put into the
// target, and `speaksTargetText` reads the target's card instead of the item's.
// `flags` stays required so every table consumer can read it.
export interface PutInteraction {
  readonly itemId?: string;
  readonly targetId: string;
  readonly roomId: string;
  readonly flags: readonly string[];
  readonly text?: string;
  readonly speaksItemText?: true;
  readonly speaksTargetText?: true;
  readonly effects?: readonly Effect[];
  readonly destroysItem?: true;
}

// One expected row of a declarative rule: `flag` must equal `lit`, and `label`
// is the row name the blocked line may interpolate as `{row}`.
export interface AuthoredUseRow {
  readonly flag: string;
  readonly label: string;
  readonly lit: boolean;
}

// A declarative condition for an authored row: every `all` flag must be set,
// every `none` flag clear and every `rows` entry must match its `lit` value. A
// failure clears every `reset` flag and names the first disagreeing row.
export interface AuthoredUseRule {
  readonly all?: readonly string[];
  readonly none?: readonly string[];
  readonly reset?: readonly string[];
  readonly rows?: readonly AuthoredUseRow[];
}

// Conditional item uses whose prose comes from the authored item itself, not
// from this table. `requires` lists flags that must all be set before `setsFlag`
// is applied; `interactionText` supplies the success/blocked wording (falling
// back to `useText`, then the item's description). `rule` declares a
// conditional pattern instead of the plain require/set shape.
export interface AuthoredUseInteraction {
  readonly itemId: string;
  readonly targetId?: string;
  readonly roomId: string;
  readonly requires?: readonly string[];
  readonly setsFlag?: string;
  readonly rule?: AuthoredUseRule;
}

// The first take of a group claims its shared flag; later takes of the same
// group refuse through the item's own prose.
export interface TakeInteraction {
  readonly itemId: string;
  readonly roomId: string;
  readonly groupFlag: string;
}

export const USE_INTERACTIONS: readonly FlagInteraction[] = [];

export const AUTHORED_USES: readonly AuthoredUseInteraction[] = [
  {
    itemId: 'item-assistance-calibration-dial',
    roomId: 'room-assistance-records',
    requires: [
      'nia-observation-recovered',
      'mateo-reading-recovered',
      'priya-reasoning-recovered',
      'kofi-operation-recovered',
      'quiz-passed:quiz-assistance-orientation',
    ],
    setsFlag: 'assistance-dial-calibrated',
  },
  {
    itemId: 'item-assistance-practice-bell',
    roomId: 'room-assistance-demonstration',
  },
  // The Boole Study producers: bare uses set one operator flag each, and the
  // conditional rows read the trial flags the puzzles already own.
  {
    itemId: 'item-left-bell-cord',
    roomId: 'room-servants-hall',
    setsFlag: 'and-left-bell-rung',
  },
  {
    itemId: 'item-right-bell-cord',
    roomId: 'room-servants-hall',
    setsFlag: 'and-right-bell-rung',
  },
  {
    itemId: 'item-left-burner',
    roomId: 'room-servants-hall',
    setsFlag: 'or-burner-lit',
  },
  {
    itemId: 'item-right-burner',
    roomId: 'room-servants-hall',
    setsFlag: 'or-burner-lit',
  },
  {
    itemId: 'item-sign',
    roomId: 'room-back-stairs',
    setsFlag: 'not-sign-turned',
  },
  {
    itemId: 'item-lever-a',
    roomId: 'room-pantry',
    setsFlag: 'lever-a-set',
  },
  {
    itemId: 'item-lever-b',
    roomId: 'room-pantry',
    setsFlag: 'lever-b-set',
  },
  {
    itemId: 'item-check-plate',
    roomId: 'room-pantry',
    rule: {
      all: ['lever-a-set'],
      none: ['lever-b-set'],
      reset: ['lever-a-set', 'lever-b-set'],
    },
    setsFlag: 'pantry-row-set',
  },
  {
    itemId: 'item-check-dial',
    roomId: 'room-boole-study',
    rule: {
      rows: [
        { flag: 'candle-00-lit', label: '00', lit: true },
        { flag: 'candle-01-lit', label: '01', lit: true },
        { flag: 'candle-10-lit', label: '10', lit: false },
        { flag: 'candle-11-lit', label: '11', lit: true },
      ],
    },
    setsFlag: 'compound-rows-lit',
  },
  {
    itemId: 'item-press-handle',
    targetId: 'item-prompt-press',
    roomId: 'room-prompt-press',
    requires: [
      'notation-mastered',
      'final-exam-passed',
      'dinner-settled',
      'pantry-open',
      'portraits-matched',
      'table-tested',
      'quiz-passed:quiz-testimony',
    ],
    setsFlag: 'press-warmed',
  },
];

export const PUT_INTERACTIONS: readonly PutInteraction[] = [
  // Each operator portrait speaks its own card's success line when hung.
  {
    itemId: 'item-portrait-and',
    targetId: 'item-frame-and',
    roomId: 'room-servants-hall',
    flags: ['portrait-and-hung'],
    speaksItemText: true,
  },
  {
    itemId: 'item-portrait-or',
    targetId: 'item-frame-or',
    roomId: 'room-servants-hall',
    flags: ['portrait-or-hung'],
    speaksItemText: true,
  },
  {
    itemId: 'item-portrait-xor',
    targetId: 'item-frame-xor',
    roomId: 'room-back-stairs',
    flags: ['portrait-xor-hung'],
    speaksItemText: true,
  },
  {
    itemId: 'item-portrait-not',
    targetId: 'item-frame-not',
    roomId: 'room-back-stairs',
    flags: ['portrait-not-hung'],
    speaksItemText: true,
  },
];

// The XOR trial serves one course: whichever dish is taken first claims the
// group flag, and the other refuses through its own card prose.
export const TAKE_INTERACTIONS: readonly TakeInteraction[] = [
  {
    itemId: 'item-soup',
    roomId: 'room-back-stairs',
    groupFlag: 'xor-one-dish',
  },
  {
    itemId: 'item-pudding',
    roomId: 'room-back-stairs',
    groupFlag: 'xor-one-dish',
  },
];
