// VT-15: a saved flag still selects the same NPC response variant after a
// real save and restore, and no selection is stored in the DTO (plan §4.2;
// application-and-ui.md §3.2; storage-schema.md §3). Driven through the
// existing authoredGame/readSave fixtures with in-memory storage and clock.
import { describe, expect, it } from 'vitest';
import { authoredGame, messageTexts, readSave } from '../fixtures/authored';
import {
  DEFAULT_TOPIC_ID,
  FIRST_ALIAS,
  sessionBundle,
  sessionState,
  spokenOf,
} from '../fixtures/conversationSession';
import { topic } from '../fixtures/npcs';
import {
  responseBlock,
  flagVariant,
  topicWithResponses,
} from '../fixtures/variantResponses';

const LIT_FLAG = 'response-lit';
const DEFAULT_LINE = 'The fixture speaker waits in the dark.';
const LIT_LINE = 'The fixture speaker holds up a lit lamp.';

describe('variant response persistence (plan §4.2)', () => {
  it('VT-15: a restored flag selects the same variant and no selection is stored', () => {
    const litResponse = responseBlock(
      [flagVariant(LIT_FLAG, LIT_LINE)],
      DEFAULT_LINE,
    );
    const bundle = sessionBundle({
      topics: [
        topicWithResponses(
          topic({
            id: DEFAULT_TOPIC_ID,
            match: { kind: 'askTell', objectIds: [] },
          }),
          [litResponse],
        ),
      ],
    });
    const { game, storage } = authoredGame({
      bundle,
      state: sessionState({ flags: { [LIT_FLAG]: true } }),
    });

    expect(spokenOf(game.submit(`talk ${FIRST_ALIAS}`))).toEqual([LIT_LINE]);

    const { dto } = readSave(game, storage);
    expect(dto.state.flags[LIT_FLAG]).toBe(true);
    const serialized = JSON.stringify(dto);
    for (const proseKey of ['variants', 'when', 'default', 'responses']) {
      expect(
        serialized,
        `the DTO must carry no '${proseKey}' selection structure`,
      ).not.toContain(`"${proseKey}"`);
    }
    for (const prose of [LIT_LINE, DEFAULT_LINE]) {
      expect(
        serialized,
        `the DTO must persist no prose: ${prose}`,
      ).not.toContain(prose);
    }

    const loaded = game.submit('load');
    expect(messageTexts(loaded)).toContain('Game loaded.');
    expect(spokenOf(game.submit(`talk ${FIRST_ALIAS}`))).toEqual([LIT_LINE]);
  });
});
