// Trace-pinned authored interactions from walkthrough.md §2. The generator
// intentionally drops authoring.useNotes, so the runtime keeps this small,
// declarative action table separate from content definitions and prose.
import type { ContentBundle } from '../../content/ContentBundle';
import type { Effect } from '../effects/Effect';
import type { GameState } from '../GameState';
import type { TurnContext } from '../TurnContext';
import { withArticle, withArticleSentence } from '../displayNames';
import { selectText } from '../rules/TextSelection';
import { resolveItemText } from './ItemText';
import { type NameCandidate, resolveName } from './NameMatching';
import {
  buildNameIndex,
  sceneryOwnersIn,
  type SceneryOwner,
} from './NameScoping';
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
  // Specific put rows protect their item; wildcard rows protect none (§2.5).
  flags.push(
    ...context.bundle.items.all.flatMap((target) =>
      (target.targetedPuts ?? []).flatMap((row) =>
        row.itemId === itemId ? flagsSetBy(row.effects ?? []) : [],
      ),
    ),
  );
  // A topic speaks for the item it names, so its effects, and those of a quiz
  // it starts, are the item's own contributions.
  for (const topic of context.bundle.conversationTopics.all) {
    if (doesTopicMatchItem(topic, itemId)) {
      flags.push(...producedFlagsForTopic(context, topic));
    }
  }
  return flags;
}

// The scenery a room offers, read from the one name index in NameScoping:
// card entries only (plan §5). The matrix names this helper, so every other
// scenery read delegates here.
export function sceneryInRoom(
  bundle: ContentBundle,
  roomId: string,
): readonly SceneryOwner[] {
  return sceneryOwnersIn(buildNameIndex(bundle), roomId);
}

// The scenery candidates a room offers to the shared matcher, read from the
// one index so the card field has a single reader.
export function sceneryCandidates(
  bundle: ContentBundle,
  roomId: string,
): readonly NameCandidate[] {
  return sceneryInRoom(bundle, roomId).map((entry) => ({
    id: entry.id,
    kind: 'scenery',
    names: entry.aliases.map((alias) => alias.name),
  }));
}

export function resolveScenery(
  phrase: string,
  state: GameState,
  bundle: ContentBundle,
): string | undefined {
  return resolveName(
    phrase,
    sceneryCandidates(bundle, state.player.position.roomId),
  );
}

function sceneryOwner(
  context: TurnContext,
  targetId: string,
): SceneryOwner | undefined {
  return sceneryInRoom(
    context.bundle,
    context.state.player.position.roomId,
  ).find((entry) => entry.id === targetId);
}

export function isSceneryVisible(
  context: TurnContext,
  targetId: string,
): boolean {
  return sceneryOwner(context, targetId) !== undefined;
}

// Card descriptions are conditional text, so selection is the shared
// selectText.
export function describeScenery(
  context: TurnContext,
  targetId: string,
): string | undefined {
  const entry = sceneryOwner(context, targetId);
  return entry?.description === undefined
    ? undefined
    : selectText(entry.description, context);
}

// The first registered alias is the player-facing name for a scenery target.
// Engine replies use it instead of the internal ID; `displayNameOf()` in
// displayNames.ts only covers authored actor display names.
export function sceneryDisplayName(
  context: TurnContext,
  targetId: string,
): string | undefined {
  return sceneryOwner(context, targetId)?.aliases[0]?.name;
}

// The player-facing name for an item or scenery ID: the item card first, then
// the room scenery alias, then the internal ID as the last resort.
export function targetDisplayName(context: TurnContext, id: string): string {
  return (
    context.bundle.items.getById(id)?.name ??
    sceneryDisplayName(context, id) ??
    id
  );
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
  if (item === undefined) return undefined;
  const resolved = resolveItemText(item, context);
  return resolved.useText?.success ?? resolved.description;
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
  const resolved =
    item === undefined ? undefined : resolveItemText(item, context);
  const text = resolved?.interactionText ?? resolved?.useText;
  const description = resolved?.description ?? '';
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
  const resolved = resolveItemText(item, context);
  const text = resolved.interactionText ?? resolved.useText;
  if (text === undefined) {
    return allFlagsSet
      ? [{ kind: 'message', text: resolved.description }]
      : undefined;
  }
  if (!allFlagsSet) {
    return text.blocked === undefined
      ? undefined
      : [{ kind: 'message', text: text.blocked }];
  }
  const effects: Effect[] = [];
  if (interaction.setsFlag !== undefined) {
    effects.push(setFlag(interaction.setsFlag, true));
  }
  effects.push({ kind: 'message', text: text.success });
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
      text: `${withArticleSentence(itemName)} has already been used on ${withArticle(targetName)}. Nothing changes. Try another action or look around.`,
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
// with an unmet prerequisite runs none of its effects: it speaks the used
// item's authored blocked line when it has one, and is silent otherwise.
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
  if (!allFlagsSet) {
    const blocked =
      item === undefined
        ? undefined
        : resolveItemText(item, context).useText?.blocked;
    return blocked === undefined || blocked.trim().length === 0
      ? []
      : [{ kind: 'message', text: blocked }];
  }
  const key = `${command.itemId}:${command.targetId}:${context.state.player.position.roomId}`;
  if (
    hasSpoken(context.state, key) &&
    !willChangeFlagState(row.effects, context)
  ) {
    const itemName =
      context.bundle.items.getById(command.itemId)?.name ?? command.itemId;
    return repeatedUseReply(
      itemName,
      targetDisplayName(context, command.targetId),
    );
  }
  markSpoken(context.state, key);
  return row.effects;
}

// application-and-ui.md §5.2: a bare `use <item>` with no matching targeted
// row, authored-use row or fixed interaction speaks the item's own authored
// `useText` when its card declares one, changing no state; otherwise the
// handler's fixed refusal stands (verbs/itemHandlers.ts useHandler).
function bareUseEffects(
  itemId: string,
  context: TurnContext,
): readonly Effect[] | undefined {
  const item = context.bundle.items.getById(itemId);
  if (item === undefined) return undefined;
  const resolved = resolveItemText(item, context);
  return resolved.useText === undefined
    ? undefined
    : [{ kind: 'message', text: resolved.useText.success }];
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
    return command.targetId === undefined
      ? bareUseEffects(command.itemId, context)
      : undefined;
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
    if (item === undefined) return undefined;
    const resolved = resolveItemText(item, context);
    return (
      resolved.interactionText?.success ??
      resolved.useText?.success ??
      resolved.description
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
  // Every item the row removes or moves from the player to another owner; the
  // put handler's protection guard walks them (targeted-puts.md §2.4).
  readonly affectedItemIds: readonly string[];
}

export function putInteraction(
  command: Extract<TurnContext['command'], { kind: 'put' }>,
  context: TurnContext,
): PutInteractionOutcome {
  const roomId = context.state.player.position.roomId;
  const cardRows: readonly PutInteraction[] = (
    context.bundle.items.getById(command.targetId)?.targetedPuts ?? []
  )
    .filter((row) => row.roomId === roomId)
    .map(({ speaksItemText, speaksTargetText, destroysItem, ...row }) => ({
      ...row,
      targetId: command.targetId,
      flags: [],
      ...(speaksItemText === true && { speaksItemText: true as const }),
      ...(speaksTargetText === true && { speaksTargetText: true as const }),
      ...(destroysItem === true && { destroysItem: true as const }),
    }));
  const tableRows = PUT_INTERACTIONS.filter(
    (entry) => entry.roomId === roomId && entry.targetId === command.targetId,
  );
  // An item-specific row wins over the wildcard row whatever the source order;
  // between equally specific rows the card row wins (§2.2).
  const interaction =
    cardRows.find((entry) => entry.itemId === command.itemId) ??
    tableRows.find((entry) => entry.itemId === command.itemId) ??
    cardRows.find((entry) => entry.itemId === undefined) ??
    tableRows.find((entry) => entry.itemId === undefined);
  if (interaction === undefined) {
    return {
      matched: false,
      effects: [],
      isDestructive: false,
      affectedItemIds: [],
    };
  }
  const rowEffects: readonly Effect[] = [
    ...flagEffects(interaction),
    ...(interaction.effects ?? []),
  ];
  // §2.4: destructive means the shorthand, an explicit removal of the put item,
  // or a transfer of it from the player to a non-player owner.
  const affectedItemIds = rowEffects.flatMap((effect) =>
    effect.kind === 'remove-item' ||
    (effect.kind === 'transfer-item' &&
      effect.fromOwnerId === 'player' &&
      effect.toOwnerId !== 'player')
      ? [effect.itemId]
      : [],
  );
  const isDestructive =
    interaction.destroysItem === true ||
    affectedItemIds.includes(command.itemId);
  const effects: Effect[] = [...rowEffects];
  // One destruction emits one item-moved event: expand only when no effect
  // already moves the put item away.
  if (isDestructive && !affectedItemIds.includes(command.itemId)) {
    effects.push({ kind: 'remove-item', itemId: command.itemId });
  }
  const text = putReplyText(interaction, command, context);
  if (text !== undefined) effects.push({ kind: 'message', text });
  return { matched: true, effects, isDestructive, affectedItemIds };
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
    const resolved =
      item === undefined ? undefined : resolveItemText(item, context);
    return {
      blocked:
        resolved?.useText?.blocked ??
        resolved?.refusalText ??
        GENERIC_TAKE_REFUSAL,
    };
  }
  return { groupFlag: row.groupFlag };
}
