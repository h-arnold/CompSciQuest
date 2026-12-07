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

export const USE_INTERACTIONS: readonly FlagInteraction[] = [
  {
    itemId: 'item-addressing-plate',
    roomId: 'room-bobbin-window',
    flags: ['addressing-plate-re-lettered'],
    text: 'You work the letter rack and the slopped addresses read true again.',
  },
  {
    itemId: 'item-bell-wire',
    targetId: 'scenery-intake-bell',
    roomId: 'room-bobbin-window',
    flags: ['bell-wire-seated'],
    text: "The wire seats on the intake bell's empty hook.",
  },
  {
    itemId: 'item-pick-trolley',
    roomId: 'room-colour-court',
    flags: ['tray-routed-by-condition'],
    text: "The tray routes by the plate's condition. If the count is twelve or more, the pick lifts. If not, it posts routine. So nine posts routine, twelve lifts and fifteen lifts.",
  },
  {
    itemId: 'item-slip-tooth',
    targetId: 'item-counting-ratchet',
    roomId: 'room-weft-counter',
    flags: ['slip-tooth-pried'],
    text: "You slip the pry under the ratchet's rim and lift the cousin's extra +1 tooth out. The chalk line reads count = count + 1.",
  },
  {
    itemId: 'item-shed-plate',
    targetId: 'scenery-plate-frame',
    roomId: 'room-colour-court',
    flags: ['shed-plate-returned'],
    text: 'The shed plate seats into the diamond slot it was cut for.',
  },
  {
    itemId: 'item-counting-ratchet',
    roomId: 'room-weft-counter',
    flags: ['counting-ratchet-reseated'],
    text: 'The ratchet seats true: one tooth, one pass.',
    // The cousin's extra +1 tooth must come out before the ratchet can count
    // one pass at a time. Prising it out is the authored targeted use.
    requires: ['slip-tooth-pried'],
    blocked:
      "Your cousin's extra +1 tooth is still in the ratchet. Pry that tooth out with the slip tooth, then set the ratchet back in its cradle so one tooth serves one pass.",
    repeated:
      'The ratchet is already seated in its cradle, one tooth to a pass.',
  },
];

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
  {
    itemId: 'scenery-shade-cards',
    targetId: 'scenery-step-hangers',
    roomId: 'room-threading-order',
    flags: ['dressing-re-ordered'],
    text: "The shade cards go back on the hangers in the card's order: ground, first stripe, cross-stripe, border, hem.",
  },
  {
    itemId: 'item-shed-plate',
    targetId: 'scenery-plate-frame',
    roomId: 'room-colour-court',
    flags: ['shed-plate-returned'],
    text: 'The shed plate seats into the diamond slot it was cut for.',
  },
  {
    itemId: 'item-else-plate',
    targetId: 'scenery-plate-frame',
    roomId: 'room-colour-court',
    flags: ['else-plate-restored'],
    text: 'The else plate finds its plain rectangular slot beside the diamond.',
  },
  {
    itemId: 'item-condition-plate',
    targetId: 'scenery-exit-frame',
    roomId: 'room-endless-selvedge',
    flags: ['until-clause-restored'],
    text: 'The until plate goes up on the exit frame and the selvedge can want an ending again.',
  },
  {
    itemId: 'item-rogue-thread',
    targetId: 'item-counterfoil-drawer',
    roomId: 'room-endless-selvedge',
    flags: ['rogue-thread-in-drawer'],
    text: 'The rogue thread files in the counterfoil drawer, initialled W.',
  },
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
  // The cartridge is consumed by the chute and rewards one extra life; the
  // reward row wins over the wildcard row below regardless of table order.
  {
    itemId: 'item-comic-sans-cartridge',
    targetId: 'item-rubbish-chute',
    roomId: 'room-servants-hall',
    flags: [],
    destroysItem: true,
    speaksItemText: true,
    effects: [{ kind: 'change-lives', delta: 1, reason: 'cartridge reward' }],
  },
  // Any other item put into the chute is destroyed and the chute card speaks.
  {
    targetId: 'item-rubbish-chute',
    roomId: 'room-servants-hall',
    flags: [],
    destroysItem: true,
    speaksTargetText: true,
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
