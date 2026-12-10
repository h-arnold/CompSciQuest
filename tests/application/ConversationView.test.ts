// Red tests for the conversation view source and terminal close (plan §2;
// matrix C-06, S-04, S-05). The view must read the runtime session, restored
// states carry no session, and the terminal observer closes it with a
// transcript-suppressed end event.
import { describe, expect, it } from 'vitest';
import type { SaveDto } from '../../src/application/SaveDto';
import type { SaveManager } from '../../src/application/SaveManager';
import type { ContentBundle } from '../../src/content/ContentBundle';
import { createFromDto, type GameState } from '../../src/core/GameState';
type ConversationEndedEvent = Extract<
  GameEvent,
  { readonly type: 'conversation-ended' }
>;
import type { GameEvent } from '../../src/core/events/GameEvent';
import { createSession } from '../../src/core/lifecycle/Session';
import { activeTopicsFor } from '../../src/core/npcs/TopicMenu';
import { formatEvent } from '../../src/ui/formatEvent';
import { menuLabel } from '../../src/application/Game';
import { topic } from '../fixtures/npcs';
import {
  conversationOf,
  DEFAULT_TOPIC_ID,
  FIRST_ACTOR_ID,
  seedConversation,
  sessionBundle,
  sessionGame,
  sessionState,
} from '../fixtures/conversationSession';
import { makeGameDependencies, makeStateDto } from '../fixtures/persistence';

function viewBundle(): ContentBundle {
  return sessionBundle({
    topics: [
      topic({
        id: DEFAULT_TOPIC_ID,
        match: { kind: 'askTell', objectIds: [] },
        responses: ['The fixture speaker replies.'],
        strategy: { kind: 'sequence' },
        prompt: '(You could ask the speaker anything.)',
      }),
    ],
  });
}

function staleDto(): SaveDto {
  const state = makeStateDto({
    npcs: {
      [FIRST_ACTOR_ID]: {
        stateId: 'talking',
        knownTopics: [],
        inventory: [],
        topicUses: {},
      },
    },
  });
  return { version: 1, savedAt: '2026-11-24T12:06:00.000Z', state };
}

function staleSaveManager(envelope: SaveDto): SaveManager {
  return {
    ...makeGameDependencies().saveManager,
    load: () => ({ ok: true, dto: envelope }),
    validate: () => ({ ok: true, dto: envelope }),
    restore: () => createFromDto(envelope.state),
  };
}

function endedEvents(
  events: readonly GameEvent[],
): readonly ConversationEndedEvent[] {
  return events.filter(
    (event): event is ConversationEndedEvent =>
      event.type === 'conversation-ended',
  );
}

describe('conversation view and terminal close (application-and-ui.md §7.2)', () => {
  it('C-06: getViewData takes the actor and menu from the runtime session', () => {
    const bundle = viewBundle();
    const state = seedConversation(sessionState(), FIRST_ACTOR_ID);
    const { game } = sessionGame({ bundle, state });

    const view = game.getViewData();

    expect(view.conversation?.actorId).toBe(FIRST_ACTOR_ID);
    expect(view.conversation?.actorName).toBe('Guide');
    expect(view.conversation?.options).toEqual(
      activeTopicsFor(bundle, state, FIRST_ACTOR_ID).map((entry, index) => ({
        index: index + 1,
        label: menuLabel(entry.prompt),
      })),
    );
  });

  it('FS5-02: topic-suggested populates ConversationView.prompt and conversation end clears it', () => {
    const bundle = viewBundle();
    const { game } = sessionGame({ bundle, state: sessionState() });

    game.submit('talk guide');

    expect(game.getViewData().conversation?.prompt).toBe(
      '(You could ask the speaker anything.)',
    );

    game.submit('bye');

    expect(game.getViewData().conversation).toBeUndefined();
    expect(game.getViewData().conversation?.prompt).toBeUndefined();
  });

  it('FS5-04: topic selection still emits topic-suggested unchanged, suppression is render-time only', () => {
    const bundle = viewBundle();
    const { game } = sessionGame({ bundle, state: sessionState() });

    const events = game.submit('talk guide');

    expect(events).toContainEqual({
      type: 'topic-suggested',
      actorId: FIRST_ACTOR_ID,
      text: '(You could ask the speaker anything.)',
    });
  });

  it('S-04: createFromDto builds a restored state with no session and no session in its DTO', () => {
    const dto = {
      ...makeStateDto(),
      conversation: { actorId: FIRST_ACTOR_ID },
    };
    const restored = createFromDto(dto);

    expect(conversationOf(restored)).toBeUndefined();
    expect('conversation' in restored.toDto()).toBe(false);
  });

  it('S-04: restore paths open no session even when the saved NPC carries the old talking role', () => {
    const bundle = viewBundle();
    const envelope = staleDto();
    const saveManager = staleSaveManager(envelope);

    const continued = sessionGame({ bundle, saveManager }).game;
    continued.continueGame(envelope);
    expect(continued.getViewData().conversation).toBeUndefined();
    expect(conversationOf(createFromDto(envelope.state))).toBeUndefined();

    const imported = sessionGame({ bundle, saveManager }).game;
    imported.importSave(JSON.stringify(envelope));
    expect(imported.getViewData().conversation).toBeUndefined();
  });

  it('S-04: restart and new game clear any open session', () => {
    const bundle = viewBundle();
    const { game } = sessionGame({ bundle, state: sessionState() });
    game.submit('talk guide');
    expect(game.getViewData().conversation?.actorId).toBe(FIRST_ACTOR_ID);

    game.restart();
    expect(game.getViewData().conversation).toBeUndefined();

    game.submit('talk guide');
    expect(game.getViewData().conversation?.actorId).toBe(FIRST_ACTOR_ID);
    game.newGame();
    expect(game.getViewData().conversation).toBeUndefined();
  });

  it('S-05: the observer clears the session on lost status and emits conversation-ended', () => {
    const bundle = viewBundle();
    const state: GameState = seedConversation(sessionState(), FIRST_ACTOR_ID);
    (state as { player: { lives: number } }).player.lives = 0;

    const emitted = createSession(state, bundle).observe([]);

    expect(conversationOf(state)).toBeUndefined();
    expect(endedEvents(emitted)).toContainEqual({
      type: 'conversation-ended',
      actorId: FIRST_ACTOR_ID,
      reason: expect.any(String),
    });
    expect(emitted).toContainEqual({
      type: 'game-over',
      reason: 'lives exhausted',
      finalScore: state.score,
    });
  });

  it('S-05: the observer clears the session on won status and the end event stays transcript-suppressed', () => {
    const bundle = viewBundle();
    const state: GameState = seedConversation(
      sessionState({
        dtoOverrides: {
          progress: [
            {
              worldId: 'world-stub',
              areaId: 'area-stub',
              visitedRooms: ['room-stub-start'],
              completedTopics: ['topic-1'],
              earnedScore: 3,
              maxScore: 10,
            },
          ],
        },
      }),
      FIRST_ACTOR_ID,
    );

    const emitted = createSession(state, bundle).observe([]);
    const end = endedEvents(emitted).find(
      (event) => event.actorId === FIRST_ACTOR_ID,
    );

    expect(conversationOf(state)).toBeUndefined();
    expect(emitted).toContainEqual({
      type: 'game-won',
      finalScore: state.score,
    });
    expect(end).toBeDefined();
    if (end !== undefined) expect(formatEvent(end, bundle)).toEqual([]);
  });
});
