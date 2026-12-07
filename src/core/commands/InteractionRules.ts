// Trace-pinned authored interactions from walkthrough.md §2 and §8.6. The generator
// intentionally drops authoring.useNotes, so the runtime keeps this small,
// declarative action table separate from content definitions and prose.
import type { Effect } from '../effects/Effect';
import type { GameState } from '../GameState';
import type { TurnContext } from '../TurnContext';
import { withArticle } from '../displayNames';
import { sectionLightsText } from './SectionLights';
import {
  doesTopicMatchItem,
  flagsSetBy,
  producedFlagsForTopic,
} from './TopicFlags';
import {
  type AuthoredUseInteraction,
  AUTHORED_USES,
  type FlagInteraction,
  type PutInteraction,
  PUT_INTERACTIONS,
  TAKE_INTERACTIONS,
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

// Every flag an authored-use row writes or reads: the claim flag, the rule's
// required, forbidden and reset flags and every expected row flag.
function authoredRowFlags(row: AuthoredUseInteraction): readonly string[] {
  const flags: string[] = [];
  if (row.setsFlag !== undefined) flags.push(row.setsFlag);
  if (row.rule === undefined) return flags;
  flags.push(
    ...(row.rule.all ?? []),
    ...(row.rule.none ?? []),
    ...(row.rule.reset ?? []),
  );
  const expectedRows = row.rule.rows ?? [];
  for (const entry of expectedRows) flags.push(entry.flag);
  return flags;
}

// Every flag an item's interactions can write, from the canonical tables, the
// authored rows on its own definition and the topics that name it. Puzzle item
// protection compares this set with the requirements of unsolved puzzles.
export function interactionFlagsForItem(
  context: TurnContext,
  itemId: string,
): readonly string[] {
  const flags: string[] = [];
  // Both tables share only the item and flag fields; reading them structurally
  // keeps each table's own row type intact.
  const rows: readonly {
    readonly itemId?: string;
    readonly flags: readonly string[];
  }[] = [...USE_INTERACTIONS, ...PUT_INTERACTIONS];
  for (const row of rows) {
    if (row.itemId === itemId) flags.push(...row.flags);
  }
  for (const row of AUTHORED_USES) {
    if (row.itemId === itemId) flags.push(...authoredRowFlags(row));
  }
  for (const row of TAKE_INTERACTIONS) {
    if (row.itemId === itemId) flags.push(row.groupFlag);
  }
  const item = context.bundle.items.getById(itemId);
  const targetedUses = item?.targetedUses ?? [];
  for (const row of targetedUses) {
    flags.push(...flagsSetBy(row.effects));
  }
  // A topic speaks for the item it names, so its effects, and those of a quiz
  // it starts, are the item's own contributions.
  for (const topic of context.bundle.conversationTopics.all) {
    if (doesTopicMatchItem(topic, itemId)) {
      flags.push(...producedFlagsForTopic(context, topic));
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

function flagEffects(interaction: {
  readonly flags: readonly string[];
}): readonly Effect[] {
  return interaction.flags.map((flag) => ({
    kind: 'set-flag',
    flag,
    value: true,
  }));
}

function setFlag(flag: string, isSet: boolean): Effect {
  return { kind: 'set-flag', flag, value: isSet };
}

// A row's reply: its fixed table text when it has one, otherwise the used
// item's authored success line, otherwise that item's description.
function interactionText(
  interaction: FlagInteraction,
  context: TurnContext,
): string | undefined {
  if ('text' in interaction) return interaction.text;
  const item = context.bundle.items.getById(interaction.itemId);
  return item?.useText?.success ?? item?.description;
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

function isFlagSet(context: TurnContext, flag: string): boolean {
  return context.state.flags[flag] === true;
}

// One declarative pattern for conditional authored rows: `all` must be set,
// `none` must be clear and every `rows` entry must match its expected `lit`
// value. A failure springs every `reset` flag and names the first disagreeing
// row in `{row}` (1-6-logical-operations.md §5).
function authoredUseRuleEffects(
  interaction: AuthoredUseInteraction,
  context: TurnContext,
): readonly Effect[] {
  const rule = interaction.rule ?? {};
  const item = context.bundle.items.getById(interaction.itemId);
  const text = item?.interactionText ?? item?.useText;
  const description = item?.description ?? '';
  const allSet = (rule.all ?? []).every((flag) => isFlagSet(context, flag));
  const noneSet = (rule.none ?? []).every((flag) => !isFlagSet(context, flag));
  const mismatch = (rule.rows ?? []).find(
    (row) => isFlagSet(context, row.flag) !== row.lit,
  );
  if (allSet && noneSet && mismatch === undefined) {
    const effects: Effect[] = [];
    if (interaction.setsFlag !== undefined) {
      effects.push(setFlag(interaction.setsFlag, true));
    }
    effects.push({ kind: 'message', text: text?.success ?? description });
    return effects;
  }
  const effects: Effect[] = (rule.reset ?? []).map((flag) =>
    setFlag(flag, false),
  );
  const blocked = text?.blocked ?? description;
  effects.push({
    kind: 'message',
    text:
      mismatch === undefined
        ? blocked
        : blocked.replaceAll('{row}', () => mismatch.label),
  });
  return effects;
}

function authoredUseEffects(
  interaction: AuthoredUseInteraction,
  context: TurnContext,
): readonly Effect[] | undefined {
  const item = context.bundle.items.getById(interaction.itemId);
  if (item === undefined) return undefined;
  if (interaction.rule !== undefined) {
    return authoredUseRuleEffects(interaction, context);
  }
  const allFlagsSet = (interaction.requires ?? []).every((flag) =>
    isFlagSet(context, flag),
  );
  const useText = item.interactionText ?? item.useText;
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
    effects.push(setFlag(interaction.setsFlag, true));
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
      text: `${withArticle(itemName)} has already been used on ${withArticle(targetName)}. Nothing changes. Try another action or look around.`,
    },
  ];
}

// A repeated targeted use may run again only when one of the row's authored
// set-flag effects would change the live value; an absent flag counts as false.
// A message-only row therefore keeps the once-per-state refusal (user decision
// 2026-12-07).
function willChangeFlagState(
  effects: readonly Effect[],
  context: TurnContext,
): boolean {
  return effects.some(
    (effect) =>
      effect.kind === 'set-flag' &&
      isFlagSet(context, effect.flag) !== effect.value,
  );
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
  if (
    hasSpoken(context.state, key) &&
    !willChangeFlagState(row.effects, context)
  ) {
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
  const authored = AUTHORED_USES.find(
    (entry) =>
      entry.itemId === command.itemId &&
      entry.roomId === context.state.player.position.roomId &&
      entry.targetId === command.targetId,
  );
  if (authored !== undefined) return authoredUseEffects(authored, context);
  const interaction = matchingInteraction(
    USE_INTERACTIONS,
    context,
    command.itemId,
    command.targetId,
  );
  if (interaction === undefined) {
    // application-and-ui.md §5.2: a bare `use <item>` with no matching targeted
    // row, authored-use row or fixed interaction speaks the item's own authored
    // `useText` when its card declares one, changing no state; otherwise the
    // handler's fixed refusal stands (verbs/itemHandlers.ts useHandler).
    if (command.targetId === undefined) {
      const item = context.bundle.items.getById(command.itemId);
      if (item?.useText !== undefined) {
        return [{ kind: 'message', text: item.useText.success }];
      }
    }
    return undefined;
  }
  if (
    (interaction.requires ?? []).some(
      (flag) => context.state.flags[flag] !== true,
    )
  ) {
    const blocked =
      interaction.blocked ?? interactionText(interaction, context);
    return blocked === undefined ? [] : [{ kind: 'message', text: blocked }];
  }
  if (
    interaction.repeated !== undefined &&
    interaction.flags.every((flag) => context.state.flags[flag] === true)
  ) {
    return [{ kind: 'message', text: interaction.repeated }];
  }
  const effects: Effect[] = [...flagEffects(interaction)];
  const text = interactionText(interaction, context);
  if (text !== undefined) effects.push({ kind: 'message', text });
  return effects;
}

// A matched put row's reply: literal table prose first, then the target card's
// authored line when the row speaks for the target, then the put item's own.
function putReplyText(
  interaction: PutInteraction,
  command: Extract<TurnContext['command'], { kind: 'put' }>,
  context: TurnContext,
): string | undefined {
  if (interaction.text !== undefined) return interaction.text;
  const cardLine = (itemId: string): string | undefined => {
    const item = context.bundle.items.getById(itemId);
    return (
      item?.interactionText?.success ??
      item?.useText?.success ??
      item?.description
    );
  };
  if (interaction.speaksTargetText === true) {
    return cardLine(command.targetId);
  }
  if (interaction.speaksItemText === true) {
    return cardLine(command.itemId);
  }
  return undefined;
}

export interface PutInteractionOutcome {
  readonly matched: boolean;
  readonly effects: readonly Effect[];
  readonly isDestructive: boolean;
}

export function putInteraction(
  command: Extract<TurnContext['command'], { kind: 'put' }>,
  context: TurnContext,
): PutInteractionOutcome {
  const roomId = context.state.player.position.roomId;
  const rows = PUT_INTERACTIONS.filter(
    (entry) => entry.roomId === roomId && entry.targetId === command.targetId,
  );
  // An item-specific row wins over the wildcard row whatever the table order.
  const interaction =
    rows.find((entry) => entry.itemId === command.itemId) ??
    rows.find((entry) => entry.itemId === undefined);
  if (interaction === undefined) {
    return { matched: false, effects: [], isDestructive: false };
  }
  const isDestructive = interaction.destroysItem === true;
  const effects: Effect[] = [
    ...flagEffects(interaction),
    ...(interaction.effects ?? []),
  ];
  if (isDestructive) {
    effects.push({ kind: 'remove-item', itemId: command.itemId });
  }
  const text = putReplyText(interaction, command, context);
  if (text !== undefined) effects.push({ kind: 'message', text });
  return { matched: true, effects, isDestructive };
}

export const GENERIC_TAKE_REFUSAL = 'You cannot take that item with you.';

export interface TakeInteractionResult {
  readonly blocked?: string;
  readonly groupFlag?: string;
}

// The one-course group: the first dish taken claims the shared flag; a later
// dish refuses through its own `useText.blocked`, then `refusalText`, then the
// engine's generic take refusal. No item moves on a refusal.
export function takeInteraction(
  command: Extract<TurnContext['command'], { kind: 'take' }>,
  context: TurnContext,
): TakeInteractionResult | undefined {
  const row = TAKE_INTERACTIONS.find(
    (entry) =>
      entry.itemId === command.itemId &&
      entry.roomId === context.state.player.position.roomId,
  );
  if (row === undefined) return undefined;
  if (context.state.flags[row.groupFlag] === true) {
    const item = context.bundle.items.getById(command.itemId);
    return {
      blocked:
        item?.useText?.blocked ?? item?.refusalText ?? GENERIC_TAKE_REFUSAL,
    };
  }
  return { groupFlag: row.groupFlag };
}
