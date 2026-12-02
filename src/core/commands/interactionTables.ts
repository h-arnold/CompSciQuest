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
    itemId: 'item-switch-gauge',
    targetId: 'scenery-belt',
    roomId: 'room-switch-floor',
    flags: ['switch-cooled', 'switches-set'],
    text: 'The gauge cools the belt and clicks every switch into place.',
  },
  {
    itemId: 'item-hex-nibble-card',
    targetId: 'scenery-carry-lamp',
    roomId: 'room-hex-deck',
    flags: ['carry-cleared'],
    text: 'The card fits the lamp socket and clears its carry warning.',
  },
  {
    itemId: 'item-hex-nibble-card',
    targetId: 'scenery-nibble-groups',
    roomId: 'room-hex-deck',
    flags: ['hex-read'],
    text: 'You read the card in nibbles and mark the groups on the deck.',
  },
  {
    itemId: 'scenery-carry-token',
    targetId: 'scenery-rightmost-column',
    roomId: 'room-hex-deck',
    flags: ['carries-added'],
    text: 'You place the carry token in the rightmost column.',
  },
  {
    itemId: 'scenery-shift-lever',
    targetId: 'scenery-row',
    roomId: 'room-hex-deck',
    flags: ['row-shifted'],
    text: 'You move the lever and shift the marked row.',
  },
  {
    itemId: 'item-ascii-stamp',
    targetId: 'scenery-tiles',
    roomId: 'room-character-tiles',
    flags: ['characters-matched'],
    text: 'The stamp matches each character to its place in the case.',
  },
  {
    itemId: 'item-pixel-lens',
    targetId: 'scenery-mosaic',
    roomId: 'room-picture-mosaic',
    flags: ['picture-built'],
    text: 'Through the lens, the numbered squares form a complete picture.',
  },
  {
    itemId: 'item-pixel-lens',
    targetId: 'item-hex-nibble-card',
    roomId: 'room-picture-mosaic',
    flags: ['pixels-weighed'],
    text: 'You compare the pixel grid with the values on the nibble card.',
  },
  {
    itemId: 'item-sample-fork',
    targetId: 'scenery-bit-rate-desk',
    roomId: 'room-sound-choir',
    flags: ['sound-sampled'],
    text: 'The fork sounds a clear sample and the desk records it.',
  },
  {
    itemId: 'item-sample-fork',
    targetId: 'scenery-unit-ladder',
    roomId: 'room-storage-stacks',
    flags: ['stacks-sorted'],
    text: 'The fork marks each unit as you order the stacks on the ladder.',
  },
  {
    itemId: 'item-compression-die',
    roomId: 'room-compression-press',
    flags: ['archive-packed'],
    text: 'You set the die and pack the archive into its smaller column.',
  },
  {
    itemId: 'item-compression-die',
    targetId: 'item-ascii-stamp',
    roomId: 'room-compression-press',
    flags: ['compression-chosen'],
    text: 'You compare the stamped characters and choose the compression setting.',
  },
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
    text: "The tray routes by the plate's condition: if the count is twelve or more, the pick lifts; else it posts routine — nine posts, twelve itself lifts, fifteen lifts.",
  },
  {
    itemId: 'item-slip-tooth',
    targetId: 'item-counting-ratchet',
    roomId: 'room-weft-counter',
    flags: ['slip-tooth-pried'],
    text: 'The slip tooth comes out of the ratchet. The chalk line reads count = count + 1.',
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
    itemId: 'item-decimal-sample',
    targetId: 'scenery-real-bin',
    roomId: 'room-binary-hall',
    flags: ['types-sorted'],
    text: 'You place the decimal sample in the real bin.',
  },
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
