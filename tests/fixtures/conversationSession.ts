// Small deterministic fixtures for the conversation session red suites. Every
// collaborator is an in-memory fake; no browser storage, wall clock, random,
// network or file system is touched. The runtime conversation field is pinned
// as a narrow view so a red test fails on missing behaviour, not on a type
// error, and all authored data here is declared inline.
import { createGame, type Game } from '../../src/application/Game';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ActorDefinition } from '../../src/content/ActorDefinition';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Puzzle } from '../../src/core/puzzles/Puzzle';
import type { Command } from '../../src/core/commands/Command';
import {
  createFromDto,
  type GameState,
  type GameStateDto,
} from '../../src/core/GameState';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { Random } from '../../src/core/Random';
import type { ActorState } from '../../src/core/npcs/ActorState';
import type { ConversationNode } from '../../src/core/npcs/ConversationNode';
import type { ConversationTopic } from '../../src/core/npcs/ConversationTopic';
import {
  catalogueOf,
  FakeRandom,
  makeGameDependencies,
  type GameDependencies,
} from './persistence';
import { scopedAliases } from './aliases';
import { actorState, npcBundle, npcDto, npcState } from './npcs';

export const FIRST_ACTOR_ID = 'npc-1';
export const FIRST_ALIAS = 'guide';
export const SECOND_ACTOR_ID = 'npc-2';
export const SECOND_ALIAS = 'helper';
export const INITIAL_STATE_ID = 'actorstate-initial';
export const PRESENTATION_STATE_ID = 'actorstate-presenting';
export const DEFAULT_TOPIC_ID = 'topic-default';
export const NODE_TOPIC_ID = 'topic-node';
export const STANDING_TOPIC_ID = 'topic-standing';
export const COMPLETING_TOPIC_ID = 'topic-completing';
export const AFTER_TOPIC_ID = 'topic-after';
export const QUIZ_TOPIC_ID = 'topic-quiz';
export const NODE_ID = 'node-one';
export const DEFAULT_REPLY = 'The fixture speaker changes the subject.';
export const NODE_REPLY = 'The fixture speaker answers the node.';
export const STANDING_REPLY = 'The fixture speaker answers the standing topic.';
export const AFTER_REPLY = 'The fixture speaker confirms the next move.';
export const QUIZ_REPLY = 'The fixture speaker offers a check.';
export const DEFAULT_PROMPT = '(You could ask the speaker anything.)';
export const NODE_PROMPT = '(You could ask the node question.)';
export const STANDING_PROMPT = '(You could ask the standing question.)';
export const AFTER_PROMPT = '(You could ask what comes next.)';
export const COMPLETE_FLAG = 'fixture-task-done';

// The planned runtime-only field (plan §2). Kept narrow so a red assertion is
// about the missing session, not about a missing TypeScript declaration.
export interface ConversationSlot {
  readonly actorId: string;
}

type SessionState = GameState & { conversation?: ConversationSlot };

export function conversationOf(state: GameState): ConversationSlot | undefined {
  return (state as SessionState).conversation;
}

export function seedConversation(state: GameState, actorId: string): GameState {
  (state as SessionState).conversation = { actorId };
  return state;
}

export interface SessionBundleOptions {
  readonly topics?: readonly ConversationTopic[];
  readonly nodes?: readonly ConversationNode[];
  readonly states?: readonly ActorState[];
  readonly actorIds?: readonly string[];
  readonly items?: readonly ItemDefinition[];
  readonly puzzles?: readonly Puzzle[];
}

export function sessionBundle(
  options: SessionBundleOptions = {},
): ContentBundle {
  const ids = options.actorIds ?? [FIRST_ACTOR_ID, SECOND_ACTOR_ID];
  const actors: readonly ActorDefinition[] = ids.map((id) => ({
    id,
    aliases: scopedAliases(id === FIRST_ACTOR_ID ? FIRST_ALIAS : SECOND_ALIAS),
    initialStateId: INITIAL_STATE_ID,
  }));
  const base = npcBundle({
    actors,
    states: options.states ?? [
      actorState(INITIAL_STATE_ID),
      actorState(PRESENTATION_STATE_ID),
    ],
    topics: options.topics ?? [],
    nodes: options.nodes ?? [],
  });
  return {
    ...base,
    ...(options.items !== undefined && { items: catalogueOf(options.items) }),
    ...(options.puzzles !== undefined && {
      puzzles: catalogueOf(options.puzzles),
    }),
  };
}

export interface SessionStateOptions {
  readonly actorIds?: readonly string[];
  readonly stateId?: string;
  readonly activeNodeId?: string;
  readonly flags?: Readonly<Record<string, boolean>>;
  readonly dtoOverrides?: Partial<GameStateDto>;
}

export function sessionState(options: SessionStateOptions = {}): GameState {
  const ids = options.actorIds ?? [FIRST_ACTOR_ID, SECOND_ACTOR_ID];
  const npcs = Object.fromEntries(
    ids.map((id) => [
      id,
      npcDto({
        stateId: options.stateId ?? INITIAL_STATE_ID,
        ...(id === FIRST_ACTOR_ID &&
          options.activeNodeId !== undefined && {
            activeNodeId: options.activeNodeId,
          }),
      }),
    ]),
  );
  return npcState({
    npcs,
    flags: options.flags ?? {},
    ...options.dtoOverrides,
  });
}

export interface SessionGameOptions {
  readonly bundle: ContentBundle;
  readonly state?: GameState;
  readonly random?: Random;
  readonly resolve?: (raw: string) => Command;
  readonly saveManager?: GameDependencies['saveManager'];
}

// The returned `state` is the exact runtime object the game mutates, so a
// post-turn assertion observes the real session, topic uses and actor states.
export function sessionGame(options: SessionGameOptions): {
  game: Game;
  state: GameState;
} {
  const state = createFromDto(options.state ?? sessionState());
  const dependencies: GameDependencies = makeGameDependencies({
    bundle: options.bundle,
    initialState: state,
    random: options.random ?? new FakeRandom([0]),
    ...(options.saveManager !== undefined && {
      saveManager: options.saveManager,
    }),
  });
  const game = createGame({
    ...dependencies,
    ...(options.resolve !== undefined && { resolve: options.resolve }),
  });
  return { game, state };
}

export function messagesOf(events: readonly GameEvent[]): string[] {
  return events.flatMap((event) =>
    event.type === 'message' ? [event.text] : [],
  );
}

export function eventTypesOf(events: readonly GameEvent[]): string[] {
  return events.map((event) => event.type);
}

export function spokenOf(events: readonly GameEvent[]): string[] {
  return events.flatMap((event) =>
    event.type === 'npc-spoke' ? [event.text] : [],
  );
}
