// Red tests for the view-data half of UI-01 and for C-02 of slice-menu-speaker.
// Game.getViewData() is the state channel for the panels (application-and-ui.md
// §7.2). Options are derived from activeTopicsFor and menuLabel, never from
// authored copy owned by content-editor. All collaborators are injected fakes.
import { expect, it } from 'vitest';
import { menuLabel } from '../../src/application/Game';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { GameState } from '../../src/core/GameState';
import { activeTopicsFor } from '../../src/core/npcs/TopicMenu';
import {
  AI_HIDDEN_PROMPT,
  AI_KEY_PROMPT,
  FIRST_ACTOR_ID,
  FIRST_CARD_PROMPT,
  FIRST_DEFAULT_PROMPT,
  SECOND_ACTOR_ID,
  WARD_AI_ID,
  speakerGame,
  wardAiBundle,
} from '../fixtures/menuSpeaker';

function expectedOptions(
  bundle: ContentBundle,
  state: GameState,
  actorId: string,
): readonly { readonly index: number; readonly label: string }[] {
  return activeTopicsFor(bundle, state, actorId).map((entry, position) => ({
    index: position + 1,
    label: menuLabel(entry.prompt),
  }));
}

it('UI-01: getViewData after the second talk names the second speaker and enumerates only that speaker', async () => {
  const { game, state, bundle } = await speakerGame();

  game.submit('talk mateo');
  game.submit('talk kofi');
  const view = game.getViewData();

  expect(view.conversation?.actorId).toBe(SECOND_ACTOR_ID);
  expect(view.conversation?.options).toEqual(
    expectedOptions(bundle, state, SECOND_ACTOR_ID),
  );
  expect(view.conversation?.options).not.toEqual(
    expectedOptions(bundle, state, FIRST_ACTOR_ID),
  );
  const labels = (view.conversation?.options ?? []).map(
    (option) => option.label,
  );
  expect(labels).not.toContain(menuLabel(FIRST_CARD_PROMPT));
  expect(view.conversation?.prompt).not.toBe(FIRST_DEFAULT_PROMPT);
});

it('C-02: talk ai after another speaker hands the single view over and enumerates the AI standing topics', async () => {
  const bundle = wardAiBundle();
  const { game, state } = await speakerGame({
    bundle,
    actorIds: [FIRST_ACTOR_ID, WARD_AI_ID],
    talkingActorIds: [FIRST_ACTOR_ID],
  });

  game.submit('talk ai');
  const view = game.getViewData();
  const labels = (view.conversation?.options ?? []).map(
    (option) => option.label,
  );

  expect(view.conversation?.actorId).toBe(WARD_AI_ID);
  expect(view.conversation?.options).toEqual(
    expectedOptions(bundle, state, WARD_AI_ID),
  );
  expect(labels).toContain(menuLabel(AI_KEY_PROMPT));
  expect(labels).not.toContain(menuLabel(AI_HIDDEN_PROMPT));
});

it('C-02: a fresh talk ai yields a ConversationView built from the active standing topics', async () => {
  const bundle = wardAiBundle();
  const { game, state } = await speakerGame({
    bundle,
    actorIds: [FIRST_ACTOR_ID, WARD_AI_ID],
  });

  const events = game.submit('talk ai');
  expect(events).toContainEqual(
    expect.objectContaining({
      type: 'conversation-started',
      actorId: WARD_AI_ID,
    }),
  );
  const view = game.getViewData();
  expect(view.conversation?.actorId).toBe(WARD_AI_ID);
  expect(view.conversation?.options).toEqual(
    expectedOptions(bundle, state, WARD_AI_ID),
  );
});
