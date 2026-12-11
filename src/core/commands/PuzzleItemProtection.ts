// An item still required by an unsolved puzzle, an unpassed win-gating quiz, or
// an exit gate is protected from put and give (puzzles.md §2;
// application-and-ui.md §11). A gate into a visited room stays protected while
// a producer in that room can still write a needed flag, so a two-way gate is
// not released early. The protected set is derived at read time from the live
// puzzle phase, the win set, the flags and items named by each requirement,
// those exit preconditions and the interaction flags for the item, so no item
// ID is listed here and authored transfer effects on topics continue to work.
import type { ItemDefinition } from '../../content/ItemDefinition';
import type { Effect } from '../effects/Effect';
import type { Condition } from '../rules/Condition';
import { winGatingQuizzes } from '../scoring/WinSet';
import type { TurnContext } from '../TurnContext';
import {
  AUTHORED_USES,
  TAKE_INTERACTIONS,
  USE_INTERACTIONS,
} from './interactionTables';
import { interactionFlagsForItem } from './InteractionRules';
import { itemVisibility } from './ItemVisibility';
import { flagsSetBy, producedFlagsForTopic } from './TopicFlags';
import { isUnlocked } from './verbs/shared';

export const PROTECTED_ITEM_REFUSAL =
  'That is still needed for something unfinished here.';

// A rule that can produce flags, the flags it reads before producing them and
// the room it is scoped to when it has one. The triple lets
// isItemRequiredByUnsolvedPuzzle close over indirect chains and decide whether
// a visited exit target is still worth keeping.
interface FlagProducer {
  readonly produces: readonly string[];
  readonly reads: readonly string[];
  readonly roomId?: string;
}

// Map one requirement to what it needs: flag-set contributes its flag,
// quiz-passed contributes the runtime `quiz-passed:<quizId>` flag
// (shared-rules.md §3), has-item contributes its item, and all, any and not
// are walked recursively. Other Condition kinds contribute nothing.
function requiredFlags(
  condition: Condition,
  into: Set<string>,
  items: Set<string>,
): void {
  let node = condition;
  while (node.kind === 'not') node = node.of;
  if (node.kind === 'flag-set') {
    into.add(node.flag);
    return;
  }
  if (node.kind === 'quiz-passed') {
    into.add(`quiz-passed:${node.quizId}`);
    return;
  }
  if (node.kind === 'has-item') {
    items.add(node.itemId);
    return;
  }
  if (node.kind === 'all' || node.kind === 'any') {
    for (const child of node.of) requiredFlags(child, into, items);
  }
}

// Whether a producer scoped to the room can still write a flag the needed set
// holds. Only room-scoped producers count: a topic or a fixed row with no room
// cannot keep one particular exit gate alive.
function hasRoomProducer(
  producers: readonly FlagProducer[],
  roomId: string,
  needed: ReadonlySet<string>,
): boolean {
  return producers.some(
    (producer) =>
      producer.roomId === roomId &&
      producer.produces.some((flag) => needed.has(flag)),
  );
}

// The player's current room counts as visited even before a progress row
// records it.
function visitedRooms(context: TurnContext): ReadonlySet<string> {
  const visited = new Set<string>([context.state.player.position.roomId]);
  for (const entry of context.state.progress) {
    for (const roomId of entry.visitedRooms) visited.add(roomId);
  }
  return visited;
}

// An exit into a visited room is released once no producer scoped to that room
// can produce a needed flag; an unvisited target is never released.
function isExitReleased(
  targetRoomId: string,
  visited: ReadonlySet<string>,
  producers: readonly FlagProducer[],
  needed: ReadonlySet<string>,
): boolean {
  return (
    visited.has(targetRoomId) &&
    !hasRoomProducer(producers, targetRoomId, needed)
  );
}

// An exit into an unvisited room still needs what its preconditions name, so
// seed them alongside the unsolved puzzle requirements. A visited target keeps
// contributing while its room can still produce a needed flag.
function seedExitPreconditions(
  context: TurnContext,
  needed: Set<string>,
  items: Set<string>,
  producers: readonly FlagProducer[],
): void {
  const visited = visitedRooms(context);
  for (const room of context.bundle.rooms.all) {
    for (const exit of room.exits) {
      if (isExitReleased(exit.targetRoomId, visited, producers, needed)) {
        continue;
      }
      for (const precondition of exit.preconditions) {
        requiredFlags(precondition, needed, items);
      }
    }
  }
}

// Every flag-producing rule in the fixed tables and the live bundle, with the
// room each row is scoped to. A row's produced flags are what it can set; its
// read flags are what must already hold for it to set them. Conversation
// topics produce their effects and started quizzes; their isActive conditions
// gate activation, so they are not reads and topics carry no room.
function flagProducers(context: TurnContext): readonly FlagProducer[] {
  const useRows = USE_INTERACTIONS.map((row) => ({
    produces: row.flags,
    reads: row.requires ?? [],
    roomId: row.roomId,
  }));
  const authoredRows = AUTHORED_USES.map((row) => {
    const rule = row.rule ?? {};
    return {
      produces: row.setsFlag === undefined ? [] : [row.setsFlag],
      reads: [
        ...(row.requires ?? []),
        ...(rule.all ?? []),
        ...(rule.none ?? []),
        ...(rule.reset ?? []),
        ...(rule.rows ?? []).map((entry) => entry.flag),
      ],
      roomId: row.roomId,
    };
  });
  const targetedRows = context.bundle.items.all.flatMap((item) =>
    (item.targetedUses ?? []).map((row) => ({
      produces: flagsSetBy(row.effects),
      reads: row.requires ?? [],
      roomId: row.roomId,
    })),
  );
  const takeRows = TAKE_INTERACTIONS.map((row) => ({
    produces: [row.groupFlag],
    reads: [],
    roomId: row.roomId,
  }));
  const topicRows = context.bundle.conversationTopics.all.map((topic) => ({
    produces: producedFlagsForTopic(context, topic),
    reads: [],
  }));
  return [
    ...useRows,
    ...authoredRows,
    ...targetedRows,
    ...takeRows,
    ...topicRows,
  ];
}

// Repeat until no producer adds a flag: a producer whose output is needed adds
// all its inputs, which may in turn make another producer needed.
function closeOverProducers(
  needed: Set<string>,
  producers: readonly FlagProducer[],
): void {
  let isGrowing = true;
  while (isGrowing) {
    isGrowing = false;
    for (const producer of producers) {
      if (producer.produces.every((flag) => !needed.has(flag))) continue;
      for (const flag of producer.reads) {
        if (needed.has(flag)) continue;
        needed.add(flag);
        isGrowing = true;
      }
    }
  }
}

// A lock key is still needed while its fixture stands in a visited room and
// the fixture is not unlocked. A targeted-put row item is needed
// while its declaring target is visited and the row still has a set-flag to
// produce, unless this turn is exactly the put the row intends, so the intended
// put stays allowed. Both are read from live ownership and the catalogue, so no
// item ID is listed here.
function seedLockKeys(
  context: TurnContext,
  item: ItemDefinition,
  neededItems: Set<string>,
): void {
  const keys = item.unlockedBy ?? [];
  if (keys.length === 0 || isUnlocked(context, item.id)) return;
  // Protect every declared key while locked: any one may be the only reachable
  // key, and stranding the player is worse than over-protecting a spare.
  for (const keyId of keys) neededItems.add(keyId);
}

// Whether this turn is the put the row intends, which must stay allowed.
function isIntendedPut(
  context: TurnContext,
  itemId: string,
  targetId: string,
): boolean {
  const command = context.command;
  return (
    command.kind === 'put' &&
    command.itemId === itemId &&
    command.targetId === targetId
  );
}

// A row marks progress only through the flags it sets: it stays pending while
// a set-flag effect would change the live value, with an absent flag counting
// as false. This mirrors the repeated-use rule: once every set-flag already
// holds its value the row is done and its item is released. A message-only row
// has no completion signal, so it is never protected.
function hasPendingRowFlag(
  context: TurnContext,
  effects: readonly Effect[] | undefined,
): boolean {
  return (effects ?? []).some((effect) => {
    if (effect.kind !== 'set-flag') return false;
    const isSet = context.state.flags[effect.flag] === true;
    return isSet !== effect.value;
  });
}

function seedPutItems(
  context: TurnContext,
  item: ItemDefinition,
  neededItems: Set<string>,
): void {
  const rows = item.targetedPuts ?? [];
  for (const row of rows) {
    if (
      row.itemId === undefined ||
      isIntendedPut(context, row.itemId, item.id) ||
      !hasPendingRowFlag(context, row.effects)
    ) {
      continue;
    }
    neededItems.add(row.itemId);
  }
}

// Only an item owned directly by a visited room is seeded. An item nested in an
// open container, or carried by the player, has a different owner and is
// skipped today; no current content nests a lock fixture or put target, so the
// direct-room reading is recorded instead of walking the ownership chain.
function seedFixtureProtection(
  context: TurnContext,
  neededItems: Set<string>,
): void {
  const visited = visitedRooms(context);
  for (const item of context.bundle.items.all) {
    const ownerId = itemVisibility.ownerOf(context.state, item.id);
    if (ownerId === undefined || !visited.has(ownerId)) continue;
    seedLockKeys(context, item, neededItems);
    seedPutItems(context, item, neededItems);
  }
}

export function isItemRequiredByUnsolvedPuzzle(
  context: TurnContext,
  itemId: string,
): boolean {
  const needed = new Set<string>();
  const neededItems = new Set<string>();
  // A solved puzzle drops out of the seed, so its items stop being protected.
  for (const puzzle of context.bundle.puzzles.all) {
    if (context.state.puzzles[puzzle.id]?.phase === 'solved') continue;
    for (const requirement of puzzle.requirements) {
      requiredFlags(requirement, needed, neededItems);
    }
  }
  // An unpassed win-gating quiz can still hold back the win, so its pass flag
  // is needed (application-and-ui.md §11). A passed quiz contributes nothing.
  for (const quiz of winGatingQuizzes(context.bundle)) {
    if (context.state.flags[`quiz-passed:${quiz.id}`] === true) continue;
    needed.add(`quiz-passed:${quiz.id}`);
  }
  const producers = flagProducers(context);
  // Lock keys and targeted-put ingredients come from live ownership, so they
  // seed once alongside the puzzle and quiz requirements.
  seedFixtureProtection(context, neededItems);
  // A room producer can keep an exit seeded, and an exit's preconditions can
  // make another producer relevant, so both run to one fixed point. Both steps
  // only add, so the set sizes detect every change.
  let hasChanged = true;
  while (hasChanged) {
    const flagCount = needed.size;
    const itemCount = neededItems.size;
    closeOverProducers(needed, producers);
    seedExitPreconditions(context, needed, neededItems, producers);
    hasChanged = needed.size !== flagCount || neededItems.size !== itemCount;
  }
  return (
    neededItems.has(itemId) ||
    interactionFlagsForItem(context, itemId).some((flag) => needed.has(flag))
  );
}
