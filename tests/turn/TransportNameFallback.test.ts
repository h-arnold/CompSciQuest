// TN-09: proper-casing fallback when displayName is absent
// (content-bible.md §6; npcs.md §2). Leading articles stay lowercase, block
// capitals are preserved and `ai` mechanically becomes `Ai`: the acronym `AI`
// must be authored, with no exception table.
import { describe, expect, it } from 'vitest';
import { authoredGame } from '../fixtures/authored';
import {
  AI_FALLBACK_ID,
  CAPS_ID,
  CLIVE_ID,
  CLIVE_NAME,
  HAND_AI_FALLBACK_LINE,
  HAND_CAPS_LINE,
  HAND_TUTOR_LINE,
  messagesOf,
  transportActor,
  transportBundle,
  transportState,
} from '../fixtures/transportNames';

// Pinned here once: the reviewed word-initial fallback for a multi-word alias
// with no leading article (application-and-ui.md §5.3; content-bible.md §6).
const HAND_MULTIWORD_FALLBACK_LINE = 'You hand CLIVE to Former Pupil.';

describe('transport display-name fallback (content-bible.md §6)', () => {
  it('TN-09: a multi-word role alias keeps its leading article lowercase', () => {
    const actor = transportActor({
      id: 'npc-tn-tutor',
      aliases: ['the tutor'],
    });
    const bundle = transportBundle({ actors: [actor] });
    const state = transportState({
      heldItems: [CLIVE_ID],
      actorIds: [actor.id],
    });
    const { game } = authoredGame({ bundle, state });

    expect(messagesOf(game.submit('give the tutor clive'))).toEqual([
      HAND_TUTOR_LINE,
    ]);
  });

  it('TN-09: a multi-word alias with no article capitalises every word initial', () => {
    const actor = transportActor({
      id: 'npc-tn-former-pupil-fallback',
      aliases: ['former pupil'],
    });
    const bundle = transportBundle({ actors: [actor] });
    const state = transportState({
      heldItems: [CLIVE_ID],
      actorIds: [actor.id],
    });
    const { game } = authoredGame({ bundle, state });

    expect(messagesOf(game.submit('give former pupil clive'))).toEqual([
      HAND_MULTIWORD_FALLBACK_LINE,
    ]);
  });

  it('TN-09: a lowercase ai alias becomes Ai, never the unauthored acronym', () => {
    const actor = transportActor({
      id: AI_FALLBACK_ID,
      aliases: ['ai'],
    });
    const bundle = transportBundle({ actors: [actor] });
    const state = transportState({
      heldItems: [CLIVE_ID],
      actorIds: [actor.id],
    });
    const { game } = authoredGame({ bundle, state });

    const messages = messagesOf(game.submit('give ai clive'));
    expect(messages).toEqual([HAND_AI_FALLBACK_LINE]);
    expect(messages).not.toContain(`You hand ${CLIVE_NAME} to AI.`);
  });

  it('TN-09: a block-capital alias is preserved without an authored displayName', () => {
    const actor = transportActor({ id: CAPS_ID, aliases: ['WARDEN'] });
    const bundle = transportBundle({ actors: [actor] });
    const state = transportState({
      heldItems: [CLIVE_ID],
      actorIds: [actor.id],
    });
    const { game } = authoredGame({ bundle, state });

    expect(messagesOf(game.submit('give WARDEN clive'))).toEqual([
      HAND_CAPS_LINE,
    ]);
  });
});
