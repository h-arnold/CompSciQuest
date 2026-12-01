// Deterministic in-memory fixtures for the slice-menu-speaker red tests. Every
// collaborator is injected; no browser storage, wall clock, Math.random,
// network or file system is used. Topic prompts and replies here are fixture
// values, never authored game copy.
import type { Game } from '../../src/application/Game';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Command } from '../../src/core/commands/Command';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import type { NpcStateDto } from '../../src/core/NpcStateDto';
import type { ConversationTopic } from '../../src/core/npcs/ConversationTopic';
import { loadGame } from './persistence';
import {
  actorState,
  node,
  npcBundle,
  npcDto,
  npcGameDependencies,
  npcState,
  topic,
} from './npcs';

export const FIRST_ACTOR_ID = 'npc-menu-first';
export const SECOND_ACTOR_ID = 'npc-menu-second';
export const WARD_AI_ID = 'npc-menu-ward-ai';
export const FIRST_ALIAS = 'mateo';
export const SECOND_ALIAS = 'kofi';
export const WARD_AI_ALIAS = 'ai';
export const INITIAL_STATE = 'ready';
export const TALKING_STATE = 'talking';
export const NODE_ID = 'node-menu-speaker';
export const WARD_ROOM_ID = 'room-stub-start';
export const ELSEWHERE_ROOM_ID = 'room-elsewhere';

export const FIRST_DEFAULT_PROMPT = '(Can you help me, Mateo?)';
export const FIRST_CARD_PROMPT = '(What does the first card show?)';
export const SECOND_DEFAULT_PROMPT = '(Where do you want to start, Kofi?)';
export const SECOND_CRANK_PROMPT = '(Can you turn the practice crank?)';
export const AI_DEFAULT_PROMPT = '(Can I ask you something else?)';
export const AI_KEY_PROMPT = '(How do I use the practice key?)';
export const AI_HIDDEN_PROMPT = '(A topic for another room?)';

export const FIRST_CARD_REPLY = 'The first card shows a trace table.';
export const SECOND_CRANK_REPLY = 'Kofi turns the crank one full cycle.';
export const AI_KEY_REPLY = 'The practice key opens the cabinet.';
export const EXIT_EFFECT_TEXT = 'The speaker steps back.';

function standingTopic(
  actorId: string,
  id: string,
  prompt: string,
  reply: string,
): ConversationTopic {
  return topic({
    id,
    actorId,
    match: { kind: 'askTell', objectIds: ['lamp'] },
    responses: [reply],
    strategy: { kind: 'sequence' },
    prompt,
  });
}

function defaultTopicOf(
  actorId: string,
  id: string,
  prompt: string,
  reply: string,
): ConversationTopic {
  return topic({
    id,
    actorId,
    match: { kind: 'askTell', objectIds: [] },
    responses: [reply],
    strategy: { kind: 'sequence' },
    prompt,
  });
}

const firstDefault = defaultTopicOf(
  FIRST_ACTOR_ID,
  'topic-first-default',
  FIRST_DEFAULT_PROMPT,
  'The first speaker is ready.',
);
const firstCard = standingTopic(
  FIRST_ACTOR_ID,
  'topic-first-card',
  FIRST_CARD_PROMPT,
  FIRST_CARD_REPLY,
);
const secondDefault = defaultTopicOf(
  SECOND_ACTOR_ID,
  'topic-second-default',
  SECOND_DEFAULT_PROMPT,
  'The second speaker is ready.',
);
const secondCrank = standingTopic(
  SECOND_ACTOR_ID,
  'topic-second-crank',
  SECOND_CRANK_PROMPT,
  SECOND_CRANK_REPLY,
);
const aiDefault = defaultTopicOf(
  WARD_AI_ID,
  'topic-ai-default',
  AI_DEFAULT_PROMPT,
  'The ward AI waits.',
);
const aiKey = standingTopic(
  WARD_AI_ID,
  'topic-ai-key',
  AI_KEY_PROMPT,
  AI_KEY_REPLY,
);
const aiHidden: ConversationTopic = {
  ...standingTopic(
    WARD_AI_ID,
    'topic-ai-hidden',
    AI_HIDDEN_PROMPT,
    'This reply belongs in another room.',
  ),
  isActive: { kind: 'in-room', roomId: ELSEWHERE_ROOM_ID },
};

const states = [
  actorState(INITIAL_STATE),
  actorState(TALKING_STATE, {
    onExit: [{ kind: 'message', text: EXIT_EFFECT_TEXT }],
  }),
];

export interface SpeakerBundleOptions {
  readonly includeNode?: boolean;
}

export function speakerBundle(
  options: SpeakerBundleOptions = {},
): ContentBundle {
  return npcBundle({
    actors: [
      {
        id: FIRST_ACTOR_ID,
        aliases: [FIRST_ALIAS],
        initialStateId: INITIAL_STATE,
      },
      {
        id: SECOND_ACTOR_ID,
        aliases: [SECOND_ALIAS],
        initialStateId: INITIAL_STATE,
      },
    ],
    states,
    topics: [firstDefault, firstCard, secondDefault, secondCrank],
    nodes:
      options.includeNode === true
        ? [node({ id: NODE_ID, topics: [secondCrank] })]
        : [],
  });
}

// The ward AI fixture mirrors the ward standing-topic shape without borrowing
// any authored prompt wording. A second actor is present so the handover from a
// prior speaker can be observed; its topic is gated off by room in the view.
export function wardAiBundle(): ContentBundle {
  return npcBundle({
    actors: [
      {
        id: FIRST_ACTOR_ID,
        aliases: [FIRST_ALIAS],
        initialStateId: INITIAL_STATE,
      },
      {
        id: WARD_AI_ID,
        aliases: [WARD_AI_ALIAS],
        initialStateId: INITIAL_STATE,
      },
    ],
    states,
    topics: [firstDefault, aiKey, aiHidden, aiDefault],
  });
}

export interface SpeakerStateOptions {
  readonly talkingActorIds?: readonly string[];
  readonly nodeActorId?: string;
  readonly roomId?: string;
  readonly actorIds?: readonly string[];
}

export function speakerState(options: SpeakerStateOptions = {}): GameState {
  const actorIds = options.actorIds ?? [FIRST_ACTOR_ID, SECOND_ACTOR_ID];
  const npcs: Record<string, NpcStateDto> = {};
  for (const id of actorIds) {
    const isTalking = options.talkingActorIds?.includes(id) === true;
    npcs[id] = npcDto({
      stateId: isTalking ? TALKING_STATE : INITIAL_STATE,
      ...(options.nodeActorId === id && { activeNodeId: NODE_ID }),
    });
  }
  return npcState({
    npcs,
    player: {
      position: {
        worldId: 'world-stub',
        areaId: 'area-stub',
        roomId: options.roomId ?? WARD_ROOM_ID,
      },
      inventory: [],
      lives: 3,
    },
  });
}

export interface SpeakerGameFixture {
  readonly game: Game;
  readonly state: GameState;
  readonly bundle: ContentBundle;
}

export async function speakerGame(
  options: SpeakerStateOptions & { readonly bundle?: ContentBundle } = {},
): Promise<SpeakerGameFixture> {
  const bundle = options.bundle ?? speakerBundle();
  const state = speakerState(options);
  const game = await loadGame(
    npcGameDependencies({
      bundle,
      state,
      command: { kind: 'look' },
      resolve: (raw: string): Command => resolveGameCommand(raw, state, bundle),
    }),
  );
  return { game, state, bundle };
}

export function speakingActorIds(state: GameState): readonly string[] {
  return Object.entries(state.npcs)
    .filter(([, record]) => record.stateId === TALKING_STATE)
    .map(([id]) => id);
}

export function eventTypes(events: readonly GameEvent[]): string[] {
  return events.map((event) => event.type);
}

export function spokenTexts(events: readonly GameEvent[]): string[] {
  return events.flatMap((event) =>
    event.type === 'npc-spoke' ? [event.text] : [],
  );
}

export function messageTexts(events: readonly GameEvent[]): string[] {
  return events.flatMap((event) =>
    event.type === 'message' ? [event.text] : [],
  );
}
