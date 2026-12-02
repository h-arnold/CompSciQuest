// Trace-pinned authored interactions from walkthrough.md §2 and §8.6. The generator
// intentionally drops authoring.useNotes, so the runtime keeps this small,
// declarative action table separate from content definitions and prose.
import type { Effect } from '../effects/Effect';
import type { GameState } from '../GameState';
import type { TurnContext } from '../TurnContext';
import { withArticle } from '../displayNames';
import { sectionLightsText } from './SectionLights';
import {
  type AuthoredUseInteraction,
  AUTHORED_USES,
  type FlagInteraction,
  PUT_INTERACTIONS,
  USE_INTERACTIONS,
} from './interactionTables';

interface SceneryDefinition {
  readonly id: string;
  readonly roomId: string;
  readonly aliases: readonly string[];
  readonly description: string;
  readonly describe?: (state: GameState) => string;
}

const SCENERY: readonly SceneryDefinition[] = [
  {
    // walkthrough.md §8.6: code-owned scenery reusing the accepted room-arrival
    // prose, with no new item ID or authored card edit.
    id: 'scenery-arrival-register',
    roomId: 'room-arrival',
    // The parser keeps articles in the noun phrase, so the two definite forms
    // are listed as well; the four bare names remain the primary aliases.
    aliases: [
      'register',
      'attendance record',
      'record',
      'mark',
      'the record',
      'the mark',
    ],
    description:
      'The register lies open, a mark beside your name. The AI reads the mark aloud in a flat voice. The verdict is attention not satisfied.',
  },
  {
    id: 'scenery-belt',
    roomId: 'room-switch-floor',
    aliases: ['belt', 'switch belt'],
    description: 'The belt clicks as its tiny switches settle into place.',
  },
  {
    id: 'scenery-carry-lamp',
    roomId: 'room-hex-deck',
    aliases: ['carry lamp', 'lamp'],
    description: 'A carry lamp hangs above a scratched overflow tray.',
  },
  {
    id: 'scenery-carry-token',
    roomId: 'room-hex-deck',
    aliases: ['carry token', 'token'],
    description: 'A bright carry token waits beside the addition columns.',
  },
  {
    id: 'scenery-nibble-groups',
    roomId: 'room-hex-deck',
    aliases: ['nibble groups', 'nibbles', 'groups'],
    description: 'The card groups its marks into nibbles of four.',
  },
  {
    id: 'scenery-rightmost-column',
    roomId: 'room-hex-deck',
    aliases: ['rightmost column', 'column'],
    description: 'The rightmost column is marked for the first carry.',
  },
  {
    id: 'scenery-shift-lever',
    roomId: 'room-hex-deck',
    aliases: ['shift lever', 'lever'],
    description: 'The shift lever has notches for moving the marked row.',
  },
  {
    id: 'scenery-row',
    roomId: 'room-hex-deck',
    aliases: ['row', 'marked row'],
    description: 'A row of bits waits beside the shift gutter.',
  },
  {
    id: 'scenery-tiles',
    roomId: 'room-character-tiles',
    aliases: ['tiles', 'character tiles', 'character case'],
    description: 'The character case holds ordered rows of marked tiles.',
  },
  {
    id: 'scenery-mosaic',
    roomId: 'room-picture-mosaic',
    aliases: ['mosaic', 'picture mosaic'],
    description: 'A square mosaic waits for its missing coloured squares.',
  },
  {
    id: 'scenery-bit-rate-desk',
    roomId: 'room-sound-choir',
    aliases: ['bit rate desk', 'bit-rate desk', 'desk'],
    description: 'The desk carries sampling dials and a blank bit-rate dial.',
  },
  {
    id: 'scenery-unit-ladder',
    roomId: 'room-storage-stacks',
    aliases: ['unit ladder', 'ladder'],
    description: 'The unit ladder climbs from bit to byte and beyond.',
  },
  {
    id: 'scenery-real-bin',
    roomId: 'room-binary-hall',
    aliases: ['real bin', 'bin'],
    description: 'The real bin is labelled for a number with a decimal point.',
  },
  {
    id: 'scenery-shade-cards',
    roomId: 'room-threading-order',
    aliases: ['shade cards', 'cards'],
    description: "The shade cards hang in somebody else's sequence.",
  },
  {
    id: 'scenery-step-hangers',
    roomId: 'room-threading-order',
    aliases: ['step hangers', 'hangers'],
    description: 'The step hangers carry the five steps of the pattern.',
  },
  {
    id: 'scenery-intake-bell',
    roomId: 'room-bobbin-window',
    aliases: ['intake bell', 'bell'],
    description: 'The intake bell hangs short, its hook empty.',
  },
  {
    id: 'scenery-plate-frame',
    roomId: 'room-colour-court',
    aliases: [
      'plate frame',
      'frame',
      'diamond slot',
      'plain slot',
      'plain rectangular slot',
      'rectangular slot',
      'plate slots',
    ],
    description: 'The plate frame holds a diamond slot and a plain slot.',
  },
  {
    // Code owned scenery: the flags belong to the accepted puzzles, so the
    // reply can be read from live state while the room's entry prose stays
    // authored on its card.
    id: 'scenery-section-lights',
    roomId: 'room-warp-walk',
    aliases: ['section lights', 'lights', 'glass section lights'],
    description: 'The glass sections wait for the loom.',
    describe: sectionLightsText,
  },
  {
    // Code-owned scenery reusing the accepted room prose. Aliases stay
    // room-scoped so the plate frame and exit frame resolve in their own rooms.
    id: 'scenery-case-rail',
    roomId: 'room-colour-court',
    aliases: ['case rail'],
    description:
      "Her case rail runs the loom's length with one labelled case after another. This is case select, for the patterns that say pick one from many.",
  },
  {
    id: 'scenery-whist-table',
    roomId: 'room-endless-selvedge',
    aliases: ['whist table'],
    description:
      "The plate that carries the condition lies on the whist table's felt instead.",
  },
  {
    id: 'scenery-exit-frame',
    roomId: 'room-endless-selvedge',
    aliases: ['exit frame', 'plate frame'],
    description: 'The exit frame waits for the plate that reads until.',
  },
];

function normalise(phrase: string): string {
  return phrase.trim().toLowerCase().replaceAll(/\s+/gu, ' ');
}

// Every flag an item's interactions can write, from the canonical tables and
// from the authored rows on its own definition. PuzzleItemProtection compares
// this set with the requirements of unsolved puzzles.
export function interactionFlagsForItem(
  context: TurnContext,
  itemId: string,
): readonly string[] {
  const flags: string[] = [];
  const rows: readonly FlagInteraction[] = [
    ...USE_INTERACTIONS,
    ...PUT_INTERACTIONS,
  ];
  for (const row of rows) {
    if (row.itemId === itemId) flags.push(...row.flags);
  }
  const authored = AUTHORED_USES.find((row) => row.itemId === itemId);
  if (authored?.setsFlag !== undefined) flags.push(authored.setsFlag);
  const item = context.bundle.items.getById(itemId);
  const targetedUses = item?.targetedUses ?? [];
  for (const row of targetedUses) {
    for (const effect of row.effects) {
      if (effect.kind === 'set-flag') flags.push(effect.flag);
    }
  }
  return flags;
}

function hasMatchingName(names: readonly string[], phrase: string): boolean {
  const normalised = normalise(phrase);
  return names.some((name) => {
    const candidate = normalise(name);
    return (
      candidate === normalised || candidate.split(' ').at(-1) === normalised
    );
  });
}

function sceneryInRoom(roomId: string): readonly SceneryDefinition[] {
  return SCENERY.filter((entry) => entry.roomId === roomId);
}

export function resolveScenery(
  phrase: string,
  state: GameState,
): string | undefined {
  const matches = sceneryInRoom(state.player.position.roomId).filter((entry) =>
    hasMatchingName(entry.aliases, phrase),
  );
  return matches.length === 1 ? matches[0]?.id : undefined;
}

export function isSceneryVisible(
  context: TurnContext,
  targetId: string,
): boolean {
  return sceneryInRoom(context.state.player.position.roomId).some(
    (entry) => entry.id === targetId,
  );
}

export function describeScenery(
  context: TurnContext,
  targetId: string,
): string | undefined {
  const entry = sceneryInRoom(context.state.player.position.roomId).find(
    (candidate) => candidate.id === targetId,
  );
  return entry?.describe?.(context.state) ?? entry?.description;
}

// The first registered alias is the player-facing name for a scenery target.
// Engine replies use it instead of the internal ID; `displayNameOf()` in
// displayNames.ts only covers authored actor display names.
export function sceneryDisplayName(
  context: TurnContext,
  targetId: string,
): string | undefined {
  const entry = sceneryInRoom(context.state.player.position.roomId).find(
    (candidate) => candidate.id === targetId,
  );
  return entry?.aliases[0];
}

function flagEffects(interaction: FlagInteraction): readonly Effect[] {
  return interaction.flags.map((flag) => ({
    kind: 'set-flag',
    flag,
    value: true,
  }));
}

function matchingInteraction(
  interactions: readonly FlagInteraction[],
  context: TurnContext,
  itemId: string,
  targetId?: string,
): FlagInteraction | undefined {
  return interactions.find(
    (entry) =>
      entry.roomId === context.state.player.position.roomId &&
      entry.itemId === itemId &&
      entry.targetId === targetId,
  );
}

function authoredUseEffects(
  interaction: AuthoredUseInteraction,
  context: TurnContext,
): readonly Effect[] | undefined {
  const item = context.bundle.items.getById(interaction.itemId);
  if (item === undefined) return undefined;
  const allFlagsSet = (interaction.requires ?? []).every(
    (flag) => context.state.flags[flag] === true,
  );
  const useText = item.useText;
  if (useText === undefined) {
    return allFlagsSet
      ? [{ kind: 'message', text: item.description }]
      : undefined;
  }
  if (!allFlagsSet) {
    return useText.blocked === undefined
      ? undefined
      : [{ kind: 'message', text: useText.blocked }];
  }
  const effects: Effect[] = [];
  if (interaction.setsFlag !== undefined) {
    effects.push({ kind: 'set-flag', flag: interaction.setsFlag, value: true });
  }
  effects.push({ kind: 'message', text: useText.success });
  return effects;
}

// An authored targeted-use row has no `repeated` copy and no persisted
// completion field. Remember, for the life of the live state, which row has
// already spoken its success, so a repeat gives fresh feedback instead of
// replaying stale prose. This is the same non-persisted per-state mark pattern
// HazardSystem and PuzzleSystem use for once-per-turn rules (areas.md N5,
// shared-rules.md §2); no save shape or item owner is touched.
const spokenUses = new WeakMap<GameState, Set<string>>();

function hasSpoken(state: GameState, key: string): boolean {
  return spokenUses.get(state)?.has(key) === true;
}

function markSpoken(state: GameState, key: string): void {
  const keys = spokenUses.get(state) ?? new Set<string>();
  keys.add(key);
  spokenUses.set(state, keys);
}

function repeatedUseReply(
  itemName: string,
  targetName: string,
): readonly Effect[] {
  return [
    {
      kind: 'message',
      text: `${withArticle(itemName)} has already been used on ${withArticle(targetName)}; nothing changes. Try another action or look around.`,
    },
  ];
}

// Card-authored targeted uses are read from the used item itself, so the item
// match is inherent and no content identifier is embedded here. A matching row
// with an unmet prerequisite contributes nothing, not even a partial effect.
function targetedUseEffects(
  command: Extract<TurnContext['command'], { kind: 'use' }>,
  context: TurnContext,
): readonly Effect[] | undefined {
  if (command.targetId === undefined) return undefined;
  const item = context.bundle.items.getById(command.itemId);
  const row = item?.targetedUses?.find(
    (entry) =>
      entry.roomId === context.state.player.position.roomId &&
      entry.targetId === command.targetId,
  );
  if (row === undefined) return undefined;
  const allFlagsSet = (row.requires ?? []).every(
    (flag) => context.state.flags[flag] === true,
  );
  if (!allFlagsSet) return [];
  const key = `${command.itemId}:${command.targetId}:${context.state.player.position.roomId}`;
  if (hasSpoken(context.state, key)) {
    const itemName =
      context.bundle.items.getById(command.itemId)?.name ?? command.itemId;
    const targetName =
      context.bundle.items.getById(command.targetId)?.name ??
      sceneryDisplayName(context, command.targetId) ??
      command.targetId;
    return repeatedUseReply(itemName, targetName);
  }
  markSpoken(context.state, key);
  return row.effects;
}

export function useInteraction(
  command: Extract<TurnContext['command'], { kind: 'use' }>,
  context: TurnContext,
): readonly Effect[] | undefined {
  const targeted = targetedUseEffects(command, context);
  if (targeted !== undefined) return targeted;
  const authored =
    command.targetId === undefined
      ? AUTHORED_USES.find(
          (entry) =>
            entry.itemId === command.itemId &&
            entry.roomId === context.state.player.position.roomId,
        )
      : undefined;
  if (authored !== undefined) return authoredUseEffects(authored, context);
  const interaction = matchingInteraction(
    USE_INTERACTIONS,
    context,
    command.itemId,
    command.targetId,
  );
  if (interaction === undefined) return undefined;
  if (
    (interaction.requires ?? []).some(
      (flag) => context.state.flags[flag] !== true,
    )
  ) {
    return [{ kind: 'message', text: interaction.blocked ?? interaction.text }];
  }
  if (
    interaction.repeated !== undefined &&
    interaction.flags.every((flag) => context.state.flags[flag] === true)
  ) {
    return [{ kind: 'message', text: interaction.repeated }];
  }
  return [
    ...flagEffects(interaction),
    { kind: 'message', text: interaction.text },
  ];
}

export function putInteraction(
  command: Extract<TurnContext['command'], { kind: 'put' }>,
  context: TurnContext,
): readonly Effect[] {
  const interaction = matchingInteraction(
    PUT_INTERACTIONS,
    context,
    command.itemId,
    command.targetId,
  );
  return interaction === undefined
    ? []
    : [
        ...flagEffects(interaction),
        { kind: 'message', text: interaction.text },
      ];
}

export function examineInteraction(targetId: string): readonly Effect[] {
  if (targetId !== 'scenery-tiles') return [];
  return [
    { kind: 'set-flag', flag: 'tiles-verified', value: true },
    {
      kind: 'message',
      text: 'You check the marked tiles and verify their order.',
    },
  ];
}
