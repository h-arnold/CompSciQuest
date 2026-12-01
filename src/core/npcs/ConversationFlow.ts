// NPC turn mechanics shared by the phase-4 DialogueSystem (npcs.md §4, §5, §7).
// Every effect goes through the injected EffectApplier; this module only
// assembles events and maintains the one counter no effect kind carries.
import type { Command } from '../commands/Command';
import {
  isItemRequiredByUnsolvedPuzzle,
  PROTECTED_ITEM_REFUSAL,
} from '../commands/PuzzleItemProtection';
import {
  createTopicResolver,
  type TopicResolver,
} from '../commands/TopicResolver';
import type { Effect } from '../effects/Effect';
import type { EffectApplier } from '../effects/EffectApplier';
import { displayNameOf, withArticle } from '../displayNames';
import type { GameEvent } from '../events/GameEvent';
import type { GameState } from '../GameState';
import type { TurnContext } from '../TurnContext';
import type { ConversationNode } from './ConversationNode';
import type { ConversationTopic } from './ConversationTopic';
import type { NpcDependencies } from './NpcDependencies';
import type { ResolvedTopic } from './ResolvedTopic';
import { activeTopicsFor } from './TopicMenu';
import { activeNode } from './ActiveNode';
import {
  findDefaultTopic,
  isActorOutOfRoom,
  isDefaultTopic,
  selectTopic,
  type SelectedTopic,
} from './TopicSelection';

// Engine roles from npcs.md §4/§6, not authored content IDs. The ready state is
// the actor's declared initial state; "talking" is the conversation role.
const TALKING_STATE = 'talking';

interface MutableNpcState {
  stateId: string;
  knownTopics: string[];
  inventory: string[];
  activeNodeId?: string;
  topicUses: Record<string, number>;
}

function mutableNpc(
  state: GameState,
  actorId: string,
): MutableNpcState | undefined {
  return state.npcs[actorId] as MutableNpcState | undefined;
}

function phraseOf(command: Command): string | undefined {
  switch (command.kind) {
    case 'ask':
    case 'tell': {
      return command.topic;
    }
    case 'give':
    case 'show': {
      return command.itemId;
    }
    default: {
      return undefined;
    }
  }
}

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
  state: GameState,
): void {
  const response = responseFor(topic, usesOf(npc, topic.id));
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
  applyTopicEffects(topic, npc, actorId, dependencies, events, state);
}

function responseFor(
  topic: ConversationTopic,
  uses: number,
): string | undefined {
  const responses = topic.responses;
  const first = responses[0];
  if (first === undefined) return undefined;
  if (topic.strategy.kind === 'once') return uses === 0 ? first : undefined;
  const index =
    topic.strategy.kind === 'sequence'
      ? Math.min(uses, responses.length - 1)
      : uses % responses.length;
  return responses[index] ?? first;
}

function applyAll(
  effects: readonly Effect[],
  applier: EffectApplier,
  events: GameEvent[],
): void {
  for (const effect of effects) {
    for (const event of applier.apply(effect)) events.push(event);
  }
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
    // actor counts as an exit for the turn so the special exit path cannot
    // fire a second node-exited. Exits for other actors are still applied and
    // emitted, but they belong to another conversation and never suppress
    // this one's special exit (DM-NEST-1 hardening).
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
  if (command.kind !== 'give' && command.kind !== 'show') return undefined;
  if (!context.state.player.inventory.includes(command.itemId))
    return undefined;
  if (isItemRequiredByUnsolvedPuzzle(context, command.itemId)) {
    return { kind: 'message', text: PROTECTED_ITEM_REFUSAL };
  }
  const authoredTransfer = topic.effects.some(
    (effect) =>
      effect.kind === 'transfer-item' && effect.itemId === command.itemId,
  );
  return authoredTransfer
    ? undefined
    : {
        kind: 'transfer-item',
        itemId: command.itemId,
        fromOwnerId: 'player',
        toOwnerId: command.actorId,
      };
}

// npcs.md §4 step 6: one short in-world announcement at the moment SHOW/GIVE
// hands over a carried item. It covers both the built-in fallback transfer and
// an authored transfer-item effect, without touching authored teaching text.
function announceHandover(context: TurnContext, events: GameEvent[]): void {
  const command = context.command;
  if (command.kind !== 'give' && command.kind !== 'show') return;
  const moved = events.findIndex(
    (event) =>
      event.type === 'item-moved' &&
      event.itemId === command.itemId &&
      event.fromOwnerId === 'player' &&
      event.toOwnerId === command.actorId,
  );
  if (moved === -1) return;
  const itemName =
    context.bundle.items.getById(command.itemId)?.name ?? command.itemId;
  const actor = context.bundle.actors.getById(command.actorId);
  const actorName = displayNameOf(actor, actor?.aliases[0] ?? command.actorId);
  const text = `You hand ${withArticle(itemName)} to ${actorName}.`;
  if (events.some((event) => event.type === 'message' && event.text === text)) {
    return;
  }
  events.splice(moved + 1, 0, { type: 'message', text });
}

export function startConversation(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  const { bundle, applier } = dependencies;
  const npc = mutableNpc(context.state, actorId);
  if (npc === undefined) return;
  events.push({ type: 'conversation-started', actorId });
  const definition = bundle.actorStates.getById(npc.stateId);
  applyAll(definition?.onEnter ?? [], applier, events);
  applyAll(
    [{ kind: 'set-actor-state', actorId, stateId: TALKING_STATE }],
    applier,
    events,
  );
}

export function endConversation(
  context: TurnContext,
  actorId: string,
  reason: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  const { applier, bundle } = dependencies;
  const npc = mutableNpc(context.state, actorId);
  if (npc === undefined) return;
  const current = bundle.actorStates.getById(npc.stateId);
  applyAll(current?.onExit ?? [], applier, events);
  if (npc.activeNodeId !== undefined) {
    applyAll([{ kind: 'exit-node', actorId }], applier, events);
  }
  events.push({ type: 'conversation-ended', actorId, reason });
  const ready = bundle.actors.getById(actorId)?.initialStateId ?? 'ready';
  applyAll(
    [{ kind: 'set-actor-state', actorId, stateId: ready }],
    applier,
    events,
  );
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
  readonly resolved: ResolvedTopic;
}

// The panel enumerates active topics through TopicMenu. A bare index picks
// the same item with the same node and default semantics as a phrase answer:
// node membership comes from the open node and the default flag from the
// topic itself. A keyword topic carries a keyword resolution so its special
// exit can fire. An index outside the list is refused with one friendly
// message and no state change.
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
  const resolved: ResolvedTopic =
    topic.match.kind === 'special'
      ? { kind: 'keyword', topicId: topic.id }
      : { kind: 'free-text', text: '' };
  return {
    selected: {
      topic,
      fromNode: node?.topics.some((entry) => entry.id === topic.id) === true,
      isDefault: isDefaultTopic(topic),
    },
    resolved,
  };
}

// One owner for the reply and effects of a matched topic, shared by the phrase
// commands and by a panel index choice. Both paths count the same topic use.
function respondToTopic(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
  npc: MutableNpcState,
  node: ConversationNode | undefined,
  resolved: ResolvedTopic,
  selected: SelectedTopic,
): void {
  const { topic } = selected;
  const uses = incrementUses(npc, topic.id);
  const response = responseFor(topic, uses - 1);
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
  announceHandover(context, events);

  const entered = topic.effects.some((effect) => effect.kind === 'enter-node');
  const isExited =
    isExitedDuringEffects ||
    topic.effects.some((effect) => effect.kind === 'exit-node');
  const specialExit =
    selected.fromNode &&
    resolved.kind === 'keyword' &&
    node !== undefined &&
    !node.isSticky &&
    !isExited;
  if (specialExit) {
    applyAll([{ kind: 'exit-node', actorId }], dependencies.applier, events);
  }
  // The authored default catches unmatched input and keeps the node open
  // (npcs.md §8). A matched non-special topic consumes a one-turn node instead.
  if (
    isHadNode &&
    !entered &&
    !isExited &&
    !specialExit &&
    node !== undefined &&
    !node.isSticky &&
    !selected.isDefault
  ) {
    expireNode(context, actorId, dependencies, events);
  }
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
        indexed.resolved,
        indexed.selected,
      );
    }
    return;
  }
  const phrase = phraseOf(command);
  if (phrase === undefined) return;
  const resolved = resolver.resolve(phrase, context.state, node, actorId);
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
      phrase.trim().toLowerCase(),
    ),
  );
  if (selected === undefined) {
    // No concrete topic matched. The default catch-all keeps the conversation
    // open and replies through the idle path, which does not count a topic use
    // (npcs.md §5, W7-HANDOFF.md §103 fix 2).
    const fallback = findDefaultTopic(
      context,
      dependencies.evaluator,
      actorId,
      node,
    );
    if (fallback !== undefined) {
      speakIdleTopic(
        npc,
        fallback,
        actorId,
        dependencies,
        events,
        context.state,
      );
      return;
    }
    if (isActorOutOfRoom(context, dependencies.evaluator, actorId)) {
      applyAll(
        [{ kind: 'message', text: 'You cannot see that here.' }],
        dependencies.applier,
        events,
      );
    }
    return;
  }
  respondToTopic(
    context,
    actorId,
    dependencies,
    events,
    npc,
    node,
    resolved,
    selected,
  );
}

// A one-turn node that falls through to its catch-all ends with the
// conversation; the user decision for NPC-GAP-05 pins node-exited plus ready.
export function expireNode(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  const npc = mutableNpc(context.state, actorId);
  if (npc?.activeNodeId === undefined) return;
  applyAll([{ kind: 'exit-node', actorId }], dependencies.applier, events);
  events.push({ type: 'conversation-ended', actorId, reason: 'node expired' });
  const ready =
    context.bundle.actors.getById(actorId)?.initialStateId ?? 'ready';
  applyAll(
    [{ kind: 'set-actor-state', actorId, stateId: ready }],
    dependencies.applier,
    events,
  );
}

// `talk-to` on an actor already talking is an idle conversational turn: the
// actor speaks from its active topic without counting as a topic question.
export function handleIdleTopic(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  const node = activeNode(context.bundle, context.state, actorId);
  if (node !== undefined && !node.isSticky) {
    expireNode(context, actorId, dependencies, events);
    return;
  }
  const selected = selectTopic(
    context,
    dependencies.evaluator,
    actorId,
    node,
    { kind: 'free-text', text: '' },
    '',
  );
  if (selected === undefined) return;
  const npc = mutableNpc(context.state, actorId);
  if (npc === undefined) return;
  speakIdleTopic(
    npc,
    selected.topic,
    actorId,
    dependencies,
    events,
    context.state,
  );
}

export function speakingActorIds(state: GameState): readonly string[] {
  return Object.entries(state.npcs)
    .filter(([, record]) => record.stateId === TALKING_STATE)
    .map(([id]) => id);
}

export function isLeavingRoom(
  command: Command,
  events: readonly GameEvent[],
): boolean {
  const isEnteredRoom = events.some((event) => event.type === 'room-entered');
  return command.kind === 'go' && isEnteredRoom;
}

const HANDLED_NPC_EVENT_TYPES: ReadonlySet<string> = new Set([
  'conversation-started',
  'npc-spoke',
  'conversation-ended',
  'topic-suggested',
  'node-entered',
  'node-exited',
]);

export function hasHandledNpcTurn(events: readonly GameEvent[]): boolean {
  return events.some((event) => HANDLED_NPC_EVENT_TYPES.has(event.type));
}

export { TALKING_STATE };
