// Declarative flag-driven use and put tables. Runtime resolution and the
// room-scoped scenery catalogue live in InteractionRules.ts; this module owns
// only the data.
export interface FlagInteraction {
  readonly itemId: string;
  readonly targetId?: string;
  readonly roomId: string;
  readonly flags: readonly string[];
  readonly text: string;
  readonly requires?: readonly string[];
  readonly blocked?: string;
  readonly repeated?: string;
}

// Conditional item uses whose prose comes from the authored item itself, not
// from this table. `requires` lists flags that must all be set before `setsFlag`
// is applied; `useText` supplies the success/blocked wording (or, when absent,
// the item's description is the whole harmless response).
export interface AuthoredUseInteraction {
  readonly itemId: string;
  readonly roomId: string;
  readonly requires?: readonly string[];
  readonly setsFlag?: string;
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
];

export const PUT_INTERACTIONS: readonly FlagInteraction[] = [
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
];
