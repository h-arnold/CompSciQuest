// Topic resolution, selection, reply and effect application (npcs.md §4 step
// 3, §5, §6). The response paths share one topic-use counter and one applier.
import {
  isItemRequiredByUnsolvedPuzzle,
  PROTECTED_ITEM_REFUSAL,
} from '../../commands/PuzzleItemProtection';
import {
  createTopicResolver,
  type TopicResolver,
} from '../../commands/TopicResolver';
import type { Effect } from '../../effects/Effect';
import { displayNameOf, withArticle } from '../../displayNames';
import type { GameEvent } from '../../events/GameEvent';
import type { GameState } from '../../GameState';
import type { TurnContext } from '../../TurnContext';
import { selectText } from '../../rules/TextSelection';
import { activeNode } from '../ActiveNode';
import type { ConversationNode } from '../ConversationNode';
import type { ConversationTopic } from '../ConversationTopic';
import type { NpcDependencies } from '../NpcDependencies';
import { activeTopicsFor } from '../TopicMenu';
import {
  findDefaultTopic,
  isActorOutOfRoom,
  isDefaultTopic,
  selectTopic,
  type SelectedTopic,
} from '../TopicSelection';
import { expireNode } from './ConversationLifecycle';
import {
  applyAll,
  mutableNpc,
  type MutableNpcState,
} from './ConversationState';

export function createNpcTopicResolver(
  dependencies: NpcDependencies,
): TopicResolver {
  return createTopicResolver(dependencies);
}

function usesOf(npc: MutableNpcState, topicId: string): number {
  return npc.topicUses[topicId] ?? 0;
}

function incrementUses(npc: MutableNpcState, topicId: string): number {
  const next = usesOf(npc, topicId) + 1;
  npc.topicUses[topicId] = next;
  return next;
}

// One owner for a topic reply that does not count as a question: the idle
// `talk-to` turn and the default catch-all after no concrete topic matched
// (npcs.md §4 step 3, §5). Effects still go through the injected applier.
function speakIdleTopic(
  npc: MutableNpcState,
  topic: ConversationTopic,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
  context: TurnContext,
): void {
  const response = responseFor(topic, usesOf(npc, topic.id), context);
  if (response !== undefined) {
    events.push({ type: 'npc-spoke', actorId, text: response });
  }
  if (topic.prompt !== undefined) {
    events.push({
      type: 'topic-suggested',
      actorId,
      text: topic.prompt,
    });
  }
  applyTopicEffects(topic, npc, actorId, dependencies, events, context.state);
}

// Keeps the strategy index pick, then resolves the picked entry through the
// one selector so a response block reacts to live state (plan §4.2). No
// selection logic lives here beyond the existing strategy choice.
function responseFor(
  topic: ConversationTopic,
  uses: number,
  context: TurnContext,
): string | undefined {
  const responses = topic.responses;
  const first = responses[0];
  if (first === undefined) return undefined;
  if (topic.strategy.kind === 'once') {
    return uses === 0 ? selectText(first, context) : undefined;
  }
  const index =
    topic.strategy.kind === 'sequence'
      ? Math.min(uses, responses.length - 1)
      : uses % responses.length;
  return selectText(responses[index] ?? first, context);
}

function applyTopicEffects(
  topic: ConversationTopic,
  npc: MutableNpcState,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
  state: GameState,
): { readonly exited: boolean } {
  const { applier, bundle } = dependencies;
  let isExited = false;
  for (const effect of topic.effects) {
    // A repeated lesson must not claim new knowledge twice; the effect is
    // still routed through the canonical applier on the first application.
    if (
      effect.kind === 'learn-topic' &&
      npc.knownTopics.includes(effect.topicId)
    ) {
      continue;
    }
    // A quiz handoff exits the active node first (npcs.md §6, combat.md §3),
    // but an ignored start while a quiz is live must not disturb that node.
    if (
      effect.kind === 'start-quiz' &&
      state.quiz.activeQuizId === undefined &&
      npc.activeNodeId !== undefined
    ) {
      applyAll(
        [{ kind: 'exit-node', actorId: effect.actorId }],
        applier,
        events,
      );
      isExited = true;
    }
    for (const event of applier.apply(effect)) events.push(event);
    if (effect.kind === 'exit-node') isExited = true;
    if (effect.kind !== 'enter-node') continue;
    const node = bundle.nodes.getById(effect.nodeId);
    const nestedStart = events.length;
    applyAll(node?.onEnterEffects ?? [], applier, events);
    // A nested transition inside onEnterEffects is a real transition (user
    // ruling, DM-NEST-1): the applier is the sole writer of activeNodeId, so
    // no re-write follows here. A nested exit for this conversation's own
    // actor counts as an exit for the turn so no second node-exited fires.
    if (
      events
        .slice(nestedStart)
        .some(
          (event) => event.type === 'node-exited' && event.actorId === actorId,
        )
    ) {
      isExited = true;
    }
  }
  return { exited: isExited };
}

function conversationTransfer(
  context: TurnContext,
  topic: ConversationTopic,
): Effect | undefined {
  const command = context.command;
  if (command.kind !== 'give') return undefined;
  if (!context.state.player.inventory.includes(command.itemId))
    return undefined;
  // An authored transfer on the topic still applies to a protected item
  // (application-and-ui.md §5.1, puzzles.md §2); the refusal only replaces
  // the built-in transfer.
  const authoredTransfer = topic.effects.some(
    (effect) =>
      effect.kind === 'transfer-item' && effect.itemId === command.itemId,
  );
  if (authoredTransfer) return undefined;
  if (isItemRequiredByUnsolvedPuzzle(context, command.itemId)) {
    return { kind: 'message', text: PROTECTED_ITEM_REFUSAL };
  }
  return {
    kind: 'transfer-item',
    itemId: command.itemId,
    fromOwnerId: 'player',
    toOwnerId: command.actorId,
  };
}

// npcs.md §4 step 6: one short in-world line at the moment a carried item is
// handled. `give` announces a built-in or authored transfer next to its
// matching item-moved; `show` appends the non-transferring display line. Both
// keep authored teaching text untouched.
function announceItemInteraction(
  context: TurnContext,
  events: GameEvent[],
): void {
  const command = context.command;
  if (command.kind !== 'give' && command.kind !== 'show') return;
  const itemName =
    context.bundle.items.getById(command.itemId)?.name ?? command.itemId;
  const actor = context.bundle.actors.getById(command.actorId);
  const actorName = displayNameOf(
    actor,
    actor?.aliases[0]?.name ?? command.actorId,
  );
  if (command.kind === 'show') {
    const text = `You show ${withArticle(itemName)} to ${actorName}.`;
    if (
      events.some((event) => event.type === 'message' && event.text === text)
    ) {
      return;
    }
    events.push({ type: 'message', text });
    return;
  }
  const moved = events.findIndex(
    (event) =>
      event.type === 'item-moved' &&
      event.itemId === command.itemId &&
      event.fromOwnerId === 'player' &&
      event.toOwnerId === command.actorId,
  );
  if (moved === -1) return;
  const text = `You hand ${withArticle(itemName)} to ${actorName}.`;
  if (events.some((event) => event.type === 'message' && event.text === text)) {
    return;
  }
  events.splice(moved + 1, 0, { type: 'message', text });
}

function fallBackAfterOnce(
  context: TurnContext,
  dependencies: NpcDependencies,
  actorId: string,
  node: ConversationNode | undefined,
  selected: SelectedTopic | undefined,
): SelectedTopic | undefined {
  if (selected === undefined) return undefined;
  if (selected.topic.strategy.kind !== 'once') return selected;
  const npc = mutableNpc(context.state, actorId);
  if (npc === undefined || usesOf(npc, selected.topic.id) === 0) {
    return selected;
  }
  const fallback = findDefaultTopic(
    context,
    dependencies.evaluator,
    actorId,
    node,
    [selected.topic.id],
  );
  return fallback === undefined
    ? undefined
    : { topic: fallback, fromNode: false, isDefault: true };
}

interface IndexedSelection {
  readonly selected: SelectedTopic;
}

// The panel enumerates active topics through TopicMenu. A bare index picks
// the same item with the same node and default semantics as an object choice.
// An index outside the list is refused with one friendly message and no state
// change.
function selectionFromIndex(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  node: ConversationNode | undefined,
  index: number,
  events: GameEvent[],
): IndexedSelection | undefined {
  const topics = activeTopicsFor(context.bundle, context.state, actorId);
  if (topics.length === 0) {
    applyAll(
      [{ kind: 'message', text: 'There are no topics to choose from.' }],
      dependencies.applier,
      events,
    );
    return undefined;
  }
  const topic = topics[index - 1];
  if (topic === undefined) {
    applyAll(
      [
        {
          kind: 'message',
          text: `Choose a number from 1 to ${topics.length}.`,
        },
      ],
      dependencies.applier,
      events,
    );
    return undefined;
  }
  return {
    selected: {
      topic,
      fromNode: node?.topics.some((entry) => entry.id === topic.id) === true,
      isDefault: isDefaultTopic(topic),
    },
  };
}

// One owner for the reply and effects of a matched topic, shared by the panel
// index choice and the give/show object path. Both count the same topic use.
// The reply is spoken before effects, so a completing turn carries its success
// line and its flag event in the same batch (plan §2 Success signalling).
function respondToTopic(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
  npc: MutableNpcState,
  node: ConversationNode | undefined,
  selected: SelectedTopic,
): void {
  const { topic } = selected;
  const uses = incrementUses(npc, topic.id);
  const response = responseFor(topic, uses - 1, context);
  if (response !== undefined) {
    events.push({ type: 'npc-spoke', actorId, text: response });
  }
  if (topic.prompt !== undefined) {
    events.push({ type: 'topic-suggested', actorId, text: topic.prompt });
  }
  const isHadNode = npc.activeNodeId !== undefined;
  const transfer = conversationTransfer(context, topic);
  if (transfer !== undefined) {
    applyAll([transfer], dependencies.applier, events);
  }
  const { exited: isExitedDuringEffects } = applyTopicEffects(
    topic,
    npc,
    actorId,
    dependencies,
    events,
    context.state,
  );
  announceItemInteraction(context, events);

  const entered = topic.effects.some((effect) => effect.kind === 'enter-node');
  const isExited =
    isExitedDuringEffects ||
    topic.effects.some((effect) => effect.kind === 'exit-node');
  // The authored default catches unmatched input and keeps the node open
  // (npcs.md §8). A consumed topic exits a one-turn node and closes the
  // session. An authored exit-node has already ended only the node.
  if (
    isHadNode &&
    !entered &&
    !isExited &&
    node !== undefined &&
    !node.isSticky &&
    !selected.isDefault
  ) {
    expireNode(context, actorId, dependencies, events);
  }
}

// npcs.md §4 step 3: when no topic or default answers, an actor outside the
// room gets the one canonical absence line through the message effect path.
function speakAbsence(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  if (!isActorOutOfRoom(context, dependencies.evaluator, actorId)) return;
  applyAll(
    [{ kind: 'message', text: 'You cannot see that here.' }],
    dependencies.applier,
    events,
  );
}

export function handleConversationTopic(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  resolver: TopicResolver,
  events: GameEvent[],
): void {
  const command = context.command;
  const npc = mutableNpc(context.state, actorId);
  if (npc === undefined) return;
  const node = activeNode(context.bundle, context.state, actorId);
  if (command.kind === 'select-topic') {
    const indexed = selectionFromIndex(
      context,
      actorId,
      dependencies,
      node,
      command.index,
      events,
    );
    if (indexed !== undefined) {
      respondToTopic(
        context,
        actorId,
        dependencies,
        events,
        npc,
        node,
        indexed.selected,
      );
    }
    return;
  }
  if (command.kind !== 'give' && command.kind !== 'show') return;
  const resolved = resolver.resolve(
    command.itemId,
    context.state,
    node,
    actorId,
  );
  const selected = fallBackAfterOnce(
    context,
    dependencies,
    actorId,
    node,
    selectTopic(
      context,
      dependencies.evaluator,
      actorId,
      node,
      resolved,
      command.itemId.trim().toLowerCase(),
    ),
  );
  if (selected !== undefined) {
    respondToTopic(context, actorId, dependencies, events, npc, node, selected);
    return;
  }
  // No concrete object topic matched. The default catch-all keeps the
  // conversation open and replies through the idle path, which does not count
  // a topic use (npcs.md §5).
  const fallback = findDefaultTopic(
    context,
    dependencies.evaluator,
    actorId,
    node,
  );
  if (fallback !== undefined) {
    speakIdleTopic(npc, fallback, actorId, dependencies, events, context);
    return;
  }
  speakAbsence(context, actorId, dependencies, events);
}

// `talk-to` on the session actor is an idle conversational turn: the actor
// speaks from its catch-all topic without counting as a topic question and
// without expiring an open node (plan §5 item 6).
export function handleIdleTopic(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  const node = activeNode(context.bundle, context.state, actorId);
  const fallback = findDefaultTopic(
    context,
    dependencies.evaluator,
    actorId,
    node,
  );
  if (fallback === undefined) {
    speakAbsence(context, actorId, dependencies, events);
    return;
  }
  const npc = mutableNpc(context.state, actorId);
  if (npc === undefined) return;
  speakIdleTopic(npc, fallback, actorId, dependencies, events, context);
}
