// TN-08: conversation chrome uses the same shared display name as the
// transport lines, with no separate cap-first rule (content-bible.md §6;
// application-and-ui.md §6.1/§7.1). The panel is exercised through view data
// built by authoredGame and the existing FakeElement document.
import { afterEach, describe, expect, it } from 'vitest';
import { authoredGame } from '../fixtures/authored';
import { seedConversation } from '../fixtures/conversationSession';
import {
  AI_ID,
  CHROME_AI_LINE,
  CHROME_MATEO_LINE,
  CHROME_PUPIL_LINE,
  CHROME_TUTOR_LINE,
  MATEO_ID,
  PUPIL_ID,
  TUTOR_ID,
  transportActor,
  transportBundle,
  transportState,
  type TransportActorDefinition,
} from '../fixtures/transportNames';
import { installFakeDocument, restoreDocument } from '../fixtures/ui';
import { ConversationPanel } from '../../src/ui/ConversationPanel';

function chromeOf(actor: TransportActorDefinition): string {
  installFakeDocument();
  const state = seedConversation(
    transportState({ actorIds: [actor.id] }),
    actor.id,
  );
  const { game } = authoredGame({
    bundle: transportBundle({ actors: [actor] }),
    state,
  });
  const panel = new ConversationPanel();
  panel.refresh(game.getViewData());
  return panel.element.textContent;
}

describe('conversation chrome display name (content-bible.md §6)', () => {
  afterEach(() => {
    restoreDocument();
  });

  it('TN-08: authored display names are printed verbatim', () => {
    expect(
      chromeOf(
        transportActor({
          id: MATEO_ID,
          aliases: ['mateo'],
          displayName: 'Mateo',
        }),
      ),
    ).toContain(CHROME_MATEO_LINE);
    expect(
      chromeOf(
        transportActor({
          id: AI_ID,
          aliases: ['ai'],
          displayName: 'the AI',
        }),
      ),
    ).toContain(CHROME_AI_LINE);
    expect(
      chromeOf(
        transportActor({
          id: PUPIL_ID,
          aliases: ['former pupil'],
          displayName: 'the former pupil',
        }),
      ),
    ).toContain(CHROME_PUPIL_LINE);
  });

  it('TN-08: an absent display name takes the leading-article fallback', () => {
    const text = chromeOf(
      transportActor({ id: TUTOR_ID, aliases: ['the tutor'] }),
    );
    expect(text).toContain(CHROME_TUTOR_LINE);
    expect(text).not.toContain('Talking with The tutor.');
  });
});
