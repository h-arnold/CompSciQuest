// Deterministic in-memory fixtures for the 2026-11-28 display-name contract
// (application-and-ui.md §5.3). Opaque IDs and authored names are deliberately
// unrelated so a display derived from an ID fails rather than passes by luck.
// No YAML card, authored prose file, browser storage, wall clock, random,
// network or file system is used.
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { ActorDefinition } from '../../src/content/ActorDefinition';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { GameState } from '../../src/core/GameState';
import type { NpcStateDto } from '../../src/core/NpcStateDto';
import type { ConversationTopic } from '../../src/core/npcs/ConversationTopic';
import { scopedAliases, type AliasInput } from './aliases';
import { markedItem } from './ducks';
import { always } from './npcs';
import {
  catalogueOf,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from './persistence';

// Exact approved lines are pinned here once and reused by the matrix tests.
export const CLIVE_NAME = 'CLIVE';
export const CABINET_NAME = 'practice cabinet';
export const BLOCK_NAME = 'practice block';
export const LEGEND_NAME = 'patch-bay legend';

export const TAKE_CLIVE_LINE = `You take ${CLIVE_NAME} from the ${CABINET_NAME}.`;
export const TAKE_BLOCK_LINE = `You take the ${BLOCK_NAME} from the ${CABINET_NAME}.`;
export const PUT_CLIVE_LINE = `You put ${CLIVE_NAME} in the ${CABINET_NAME}.`;
export const PUT_BLOCK_LINE = `You put the ${BLOCK_NAME} in the ${CABINET_NAME}.`;
export const PUT_LEGEND_LINE = `You put the ${LEGEND_NAME} in the ${CABINET_NAME}.`;
export const PUT_FALLBACK_LINE = 'You put it down.';
export const HAND_MATEO_LINE = `You hand ${CLIVE_NAME} to Mateo.`;
export const HAND_AI_LINE = `You hand ${CLIVE_NAME} to the AI.`;
export const HAND_PUPIL_LINE = `You hand ${CLIVE_NAME} to the former pupil.`;
export const HAND_TUTOR_LINE = `You hand ${CLIVE_NAME} to the Tutor.`;
export const HAND_AI_FALLBACK_LINE = `You hand ${CLIVE_NAME} to Ai.`;
export const HAND_CAPS_LINE = `You hand ${CLIVE_NAME} to WARDEN.`;
// show displays the same carried item through the same naming helpers but
// moves nothing (NPC-SHOW-GIVE-01, npcs.md §4 step 6).
export const SHOW_MATEO_LINE = `You show ${CLIVE_NAME} to Mateo.`;
export const SHOW_AI_LINE = `You show ${CLIVE_NAME} to the AI.`;
export const SHOW_PUPIL_LINE = `You show ${CLIVE_NAME} to the former pupil.`;
export const CHROME_MATEO_LINE = 'Talking with Mateo.';
export const CHROME_AI_LINE = 'Talking with the AI.';
export const CHROME_PUPIL_LINE = 'Talking with the former pupil.';
export const CHROME_TUTOR_LINE = 'Talking with the Tutor.';

export const ROOM_ID = 'room-stub-start';
export const CLIVE_ID = 'item-tn-alpha';
export const CABINET_ID = 'item-tn-beta';
export const BLOCK_ID = 'item-tn-gamma';
export const LEGEND_ID = 'item-tn-delta';
export const MATEO_ID = 'npc-tn-alpha';
export const AI_ID = 'npc-tn-beta';
export const PUPIL_ID = 'npc-tn-gamma';
export const TUTOR_ID = 'npc-tn-delta';
export const AI_FALLBACK_ID = 'npc-tn-epsilon';
export const CAPS_ID = 'npc-tn-zeta';

// Local mirror of the pending canonical field. It keeps these fixtures valid
// before ActorDefinition gains the optional field, without `as any`.
export type TransportActorDefinition = ActorDefinition & {
  readonly displayName?: string;
};

export interface TransportActorOptions {
  readonly id: string;
  readonly aliases: readonly AliasInput[];
  readonly displayName?: string;
}

export function transportActor(
  options: TransportActorOptions,
): TransportActorDefinition {
  return {
    id: options.id,
    aliases: scopedAliases(...options.aliases),
    initialStateId: 'talking',
    ...(options.displayName !== undefined && {
      displayName: options.displayName,
    }),
  };
}

export interface TransportBundleOptions {
  readonly actors?: readonly TransportActorDefinition[];
  readonly items?: readonly ItemDefinition[];
}

function transportItems(): readonly ItemDefinition[] {
  return [
    markedItem({
      id: CLIVE_ID,
      name: CLIVE_NAME,
      aliases: scopedAliases('clive'),
      initialRoom: CABINET_ID,
      description: 'A small yellow duckling.',
    }),
    {
      id: CABINET_ID,
      name: CABINET_NAME,
      aliases: scopedAliases('practice cabinet'),
      portable: false,
      description: 'A small practice cabinet.',
      initialRoom: ROOM_ID,
      fixture: 'container',
    },
    {
      id: BLOCK_ID,
      name: BLOCK_NAME,
      aliases: scopedAliases('practice block'),
      portable: true,
      description: 'A practice block.',
      initialRoom: ROOM_ID,
    },
    {
      id: LEGEND_ID,
      name: LEGEND_NAME,
      aliases: scopedAliases('patch-bay legend'),
      portable: true,
      description: 'A laminated legend.',
      initialRoom: ROOM_ID,
    },
    {
      id: 'lamp',
      name: 'Lamp',
      aliases: [],
      portable: true,
      description: 'A small lamp.',
      initialRoom: ROOM_ID,
    },
  ];
}

export function transportTopic(actorId: string): ConversationTopic {
  return {
    id: `topic-tn-${actorId}`,
    actorId,
    match: { kind: 'askTell', objectIds: [CLIVE_ID] },
    isActive: always,
    responses: ['Fixture reply stays unchanged.'],
    strategy: { kind: 'sequence' },
    effects: [],
  };
}

export function transportBundle(
  options: TransportBundleOptions = {},
): ContentBundle {
  const base = makeBundle();
  const actors = options.actors ?? [
    transportActor({ id: MATEO_ID, aliases: ['mateo'], displayName: 'Mateo' }),
  ];
  return {
    ...base,
    items: catalogueOf(options.items ?? transportItems()),
    actors: catalogueOf(actors),
    conversationTopics: catalogueOf(
      actors.map((actor) => transportTopic(actor.id)),
    ),
    actorStates: catalogueOf([
      {
        id: 'talking',
        stateDesc: 'Waiting to speak.',
        specialDesc: 'A figure waits.',
      },
    ]),
  };
}

export interface TransportStateOptions {
  readonly heldItems?: readonly string[];
  readonly cabinetItems?: readonly string[];
  readonly roomItems?: readonly string[];
  readonly actorIds?: readonly string[];
  readonly open?: boolean;
  readonly unlocked?: boolean;
}

export function transportState(options: TransportStateOptions = {}): GameState {
  const npcs: Record<string, NpcStateDto> = {};
  const actorIds = options.actorIds ?? [];
  for (const id of actorIds) {
    npcs[id] = {
      stateId: 'talking',
      knownTopics: [],
      inventory: [],
      topicUses: {},
    };
  }
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: ROOM_ID,
        },
        inventory: [...(options.heldItems ?? [])],
        lives: 3,
      },
      rooms: {
        [ROOM_ID]: {
          inventory: [CABINET_ID, 'lamp', ...(options.roomItems ?? [])],
        },
        [CABINET_ID]: { inventory: [...(options.cabinetItems ?? [])] },
      },
      npcs,
      progress: [
        {
          worldId: 'world-stub',
          areaId: 'area-stub',
          visitedRooms: [ROOM_ID],
          completedTopics: [],
          earnedScore: 0,
          maxScore: 10,
        },
      ],
      flags: {
        ...(options.open === true && {
          [`open:${CABINET_ID}`]: true,
        }),
        ...(options.unlocked === true && {
          [`unlocked:${CABINET_ID}`]: true,
        }),
      },
    }),
  );
}

export function messagesOf(events: readonly GameEvent[]): string[] {
  return events.flatMap((event) =>
    event.type === 'message' ? [event.text] : [],
  );
}

export function ownerCount(state: GameState, itemId: string): number {
  const lists = [
    state.player.inventory,
    ...Object.values(state.rooms).map((room) => room.inventory),
    ...Object.values(state.npcs).map((npc) => npc.inventory),
  ];
  return lists.filter((list) => list.includes(itemId)).length;
}
