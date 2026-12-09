// S2 response-level conditional text (plan §4.2; npcs.md §2, §5;
// application-and-ui.md §3.2; branch-matrix VT-01, VT-02, VT-03, VT-04, VT-16).
// Every path is driven through the real Game surface with in-memory bundles and
// states; no browser storage, wall clock, random or network is touched.
import { describe, expect, it } from 'vitest';
import type { Game } from '../../src/application/Game';
import type { ConditionalText } from '../../src/content/ConditionalText';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import { scopedAliases } from '../fixtures/aliases';
import {
  DEFAULT_TOPIC_ID,
  FIRST_ALIAS,
  sessionBundle,
  sessionGame,
  sessionState,
  spokenOf,
} from '../fixtures/conversationSession';
import { topic } from '../fixtures/npcs';
import { flagSet } from '../fixtures/variantText';
import {
  flagVariant,
  responseBlock,
  topicWithMalformedResponses,
  topicWithResponses,
} from '../fixtures/variantResponses';

const LIT_FLAG = 'response-lit';
const DEFAULT_LINE = 'The fixture speaker waits in the dark.';
const LIT_LINE = 'The fixture speaker holds up a lit lamp.';
const PLAIN_LINE = 'The fixture speaker speaks plainly.';
const MALFORMED_FALLBACK = 'The fixture speaker recovers the thread.';
const OBJECT_TOPIC_ID = 'topic-object-lamp';

const LAMP: ItemDefinition = {
  id: 'lamp',
  name: 'Lamp',
  aliases: scopedAliases('lamp'),
  portable: true,
  description: 'A small lamp.',
  initialRoom: 'room-stub-start',
};

function litBlock(): ConditionalText {
  return responseBlock([flagVariant(LIT_FLAG, LIT_LINE)], DEFAULT_LINE);
}

function defaultTopic(responses: readonly ConditionalText[]) {
  return topicWithResponses(
    topic({ id: DEFAULT_TOPIC_ID, match: { kind: 'askTell', objectIds: [] } }),
    responses,
  );
}

function objectTopic(responses: readonly ConditionalText[]) {
  return topicWithResponses(
    topic({
      id: OBJECT_TOPIC_ID,
      match: { kind: 'askTell', objectIds: ['lamp'] },
    }),
    responses,
  );
}

function talkTo(game: Game): readonly GameEvent[] {
  return game.submit(`talk ${FIRST_ALIAS}`);
}

function selectFirstTopic(game: Game): readonly GameEvent[] {
  talkTo(game);
  return game.submit('1');
}

function giveLamp(game: Game): readonly GameEvent[] {
  return game.submit(`give ${FIRST_ALIAS} lamp`);
}

function showLamp(game: Game): readonly GameEvent[] {
  return game.submit(`show lamp to ${FIRST_ALIAS}`);
}

describe('response text is selected through the one selector (plan §4.2)', () => {
  it('VT-01: a plain-string response is spoken unchanged', () => {
    const bundle = sessionBundle({ topics: [defaultTopic([PLAIN_LINE])] });
    const { game } = sessionGame({ bundle, state: sessionState() });

    expect(spokenOf(talkTo(game))).toEqual([PLAIN_LINE]);
  });

  it.each(['sequence', 'rotating'] as const)(
    'VT-02: %s picks the response index before selectText runs on that entry',
    (strategyKind) => {
      const bundle = sessionBundle({
        topics: [
          topicWithResponses(
            topic({
              id: 'topic-two-entry',
              match: { kind: 'askTell', objectIds: [] },
              strategy: { kind: strategyKind },
            }),
            [PLAIN_LINE, litBlock()],
          ),
        ],
      });

      const lit = sessionGame({
        bundle,
        state: sessionState({ flags: { [LIT_FLAG]: true } }),
      });
      talkTo(lit.game);
      expect(spokenOf(lit.game.submit('1'))).toEqual([PLAIN_LINE]);
      expect(spokenOf(lit.game.submit('1'))).toEqual([LIT_LINE]);

      const dark = sessionGame({ bundle, state: sessionState() });
      talkTo(dark.game);
      dark.game.submit('1');
      expect(spokenOf(dark.game.submit('1'))).toEqual([DEFAULT_LINE]);
    },
  );

  const CONTEXT_PATHS: readonly {
    readonly name: string;
    readonly bundle: () => ReturnType<typeof sessionBundle>;
    readonly submit: (game: Game) => readonly GameEvent[];
  }[] = [
    {
      name: 'talk-to idle',
      bundle: () => sessionBundle({ topics: [defaultTopic([litBlock()])] }),
      submit: talkTo,
    },
    {
      name: 'select-topic',
      bundle: () =>
        sessionBundle({
          topics: [
            topicWithResponses(
              topic({
                id: 'topic-menu-block',
                match: { kind: 'askTell', objectIds: [] },
              }),
              [litBlock()],
            ),
            defaultTopic([PLAIN_LINE]),
          ],
        }),
      submit: selectFirstTopic,
    },
    {
      name: 'give',
      bundle: () =>
        sessionBundle({
          topics: [objectTopic([litBlock()])],
          items: [LAMP],
        }),
      submit: giveLamp,
    },
    {
      name: 'show',
      bundle: () =>
        sessionBundle({
          topics: [objectTopic([litBlock()])],
          items: [LAMP],
        }),
      submit: showLamp,
    },
  ];

  it.each(CONTEXT_PATHS)(
    'VT-03: TurnContext reaches the $name response path',
    ({ bundle, submit }) => {
      const { game } = sessionGame({
        bundle: bundle(),
        state: sessionState({ flags: { [LIT_FLAG]: true } }),
      });

      expect(spokenOf(submit(game))).toContain(LIT_LINE);
    },
  );

  it('VT-04: an idle talk-to default response is selected with live state', () => {
    const bundle = sessionBundle({ topics: [defaultTopic([litBlock()])] });

    const lit = sessionGame({
      bundle,
      state: sessionState({ flags: { [LIT_FLAG]: true } }),
    });
    expect(spokenOf(talkTo(lit.game))).toEqual([LIT_LINE]);

    const dark = sessionGame({ bundle, state: sessionState() });
    expect(spokenOf(talkTo(dark.game))).toEqual([DEFAULT_LINE]);
  });

  it('VT-16: a malformed variant entry is skipped and selectText falls back to the default', () => {
    const malformed = {
      default: MALFORMED_FALLBACK,
      variants: [42, { when: flagSet(LIT_FLAG), text: 42 }],
    };
    const bundle = sessionBundle({
      topics: [
        topicWithMalformedResponses(
          topic({
            id: DEFAULT_TOPIC_ID,
            match: { kind: 'askTell', objectIds: [] },
          }),
          [malformed],
        ),
      ],
    });
    const { game } = sessionGame({
      bundle,
      state: sessionState({ flags: { [LIT_FLAG]: true } }),
    });

    expect(() => talkTo(game)).not.toThrow();
    expect(spokenOf(talkTo(game))).toEqual([MALFORMED_FALLBACK]);
  });
});
