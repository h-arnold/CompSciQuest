// W7C-01..11: typed `ask` and `tell` are aliases of the existing `talk-to`
// verb, not new verbs. After one leading article is dropped, the actor phrase
// ends at the first `about` and the subject is accepted and ignored. The
// resolved name must be an actor, and the subject never selects a topic
// (application-and-ui.md §5.2; npcs.md §3, §8, §9 T1 and T5).
//
// Every collaborator is an injected in-memory fake. The authored examples use
// the committed bundle through tests/fixtures/authored; the keyword case uses a
// small declared session bundle, never a fake TopicResolver.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import { COMMAND_TABLE } from '../../src/core/commands/CommandTable';
import { parse } from '../../src/core/commands/Parser';
import { UNKNOWN_COMMAND_MESSAGE } from '../../src/core/commands/verbs/index';
import type { GameState } from '../../src/core/GameState';
import { authoredBundle, authoredState } from '../fixtures/authored';
import {
  FIRST_ACTOR_ID,
  FIRST_ALIAS,
  messagesOf,
  sessionBundle,
  sessionGame,
  sessionState,
  spokenOf,
} from '../fixtures/conversationSession';
import { topic } from '../fixtures/npcs';

const AI_ID = 'npc-the-ai';
const CONCOURSE_ROOM = 'room-1-4-concourse';
const TREATISE_ID = 'item-1-4-treatise';

function concourseState(): GameState {
  return authoredState({ roomId: CONCOURSE_ROOM });
}

function snapshot(state: GameState): string {
  return JSON.stringify({
    player: state.player,
    rooms: state.rooms,
    npcs: state.npcs,
    flags: state.flags,
  });
}

describe('ask and tell are talk-to aliases (application-and-ui.md §5.2)', () => {
  it('W7C-01: ask is an alias of talk-to, not a new verb', () => {
    const talkTo = COMMAND_TABLE.find((entry) => entry.verb === 'talk-to');

    expect(talkTo?.aliases, 'ask belongs to the talk-to entry').toContain(
      'ask',
    );
    expect(
      COMMAND_TABLE.map((entry) => entry.verb),
      'ask must not be a new canonical verb',
    ).not.toContain('ask');
    expect(parse('ask ai about the tiles').verb).toBe('talk-to');
  });

  it('W7C-02: tell is an alias of talk-to, not a new verb', () => {
    const talkTo = COMMAND_TABLE.find((entry) => entry.verb === 'talk-to');

    expect(talkTo?.aliases, 'tell belongs to the talk-to entry').toContain(
      'tell',
    );
    expect(
      COMMAND_TABLE.map((entry) => entry.verb),
      'tell must not be a new canonical verb',
    ).not.toContain('tell');
    expect(parse('tell ai about the tiles').verb).toBe('talk-to');
  });
});

describe('asked-actor resolution (application-and-ui.md §5.2; npcs.md §3)', () => {
  it.each([
    ['W7C-03', 'ask ai about the tiles'],
    ['W7C-04', 'ask the ai about the water clock'],
    ['W7C-05', 'tell ai about the tiles'],
    ['W7C-06', 'talk to the ai about the tiles'],
  ] as const)('%s: %s resolves to the AI talk-to command', (id, raw) => {
    expect(
      resolveGameCommand(raw, concourseState(), authoredBundle),
      `${id} must resolve to the AI actor`,
    ).toEqual({ kind: 'talk-to', actorId: AI_ID });
  });

  it('W7C-07: ask ai and tell ai resolve like talk-to ai with no about clause', () => {
    const state = concourseState();
    const expected = { kind: 'talk-to', actorId: AI_ID };

    expect(resolveGameCommand('ask ai', state, authoredBundle)).toEqual(
      expected,
    );
    expect(resolveGameCommand('tell ai', state, authoredBundle)).toEqual(
      expected,
    );
    expect(resolveGameCommand('talk-to ai', state, authoredBundle)).toEqual(
      expected,
    );
  });
});

describe('non-actor and empty-actor phrases keep the standard unknown reply', () => {
  it('W7C-08: ask about the tiles has an empty actor phrase and changes nothing', () => {
    const state = concourseState();
    const before = snapshot(state);

    expect(parse('ask about the tiles').verb).toBe('talk-to');
    expect(
      resolveGameCommand('ask about the tiles', state, authoredBundle),
    ).toEqual({ kind: 'unknown', raw: 'ask about the tiles' });
    expect(snapshot(state)).toBe(before);
  });

  it('W7C-09: ask treatise about the tiles names an item, not an actor', () => {
    const state = concourseState();
    const before = snapshot(state);

    expect(parse('ask treatise about the tiles').verb).toBe('talk-to');
    expect(
      resolveGameCommand('ask treatise about the tiles', state, authoredBundle),
    ).toEqual({ kind: 'unknown', raw: 'ask treatise about the tiles' });
    expect(snapshot(state)).toBe(before);
  });

  it('W7C-10: talk-to treatise is unknown rather than a silent no-op', () => {
    const state = concourseState();
    const before = snapshot(state);

    expect(
      resolveGameCommand('talk-to treatise', state, authoredBundle),
    ).toEqual({ kind: 'unknown', raw: 'talk-to treatise' });
    expect(
      intendedTarget('talk-to treatise', state),
      'the fixture must still resolve treatise as an item',
    ).toBe(TREATISE_ID);
    expect(snapshot(state)).toBe(before);
  });
});

// Guard for W7C-10: prove the same phrase really names the treatise item, so the
// unknown result is the actor check rather than a misspelling.
function intendedTarget(raw: string, state: GameState): string | undefined {
  const probe = resolveGameCommand(
    raw.replace(/^talk-to/u, 'examine'),
    state,
    authoredBundle,
  );
  return probe.kind === 'examine' ? probe.targetId : undefined;
}

describe('the about subject never selects a topic (npcs.md §3, §8, §9 T1 and T5)', () => {
  const SUBJECT_REPLY = 'The fixture keyword reply must not be selected.';

  function keywordBundle() {
    return sessionBundle({
      topics: [
        topic({
          id: 'topic-tiles-keyword',
          actorId: FIRST_ACTOR_ID,
          match: { kind: 'ask', objectIds: [] },
          isActive: { kind: 'in-room', roomId: 'room-stub-start' },
          responses: [SUBJECT_REPLY],
          strategy: { kind: 'sequence' },
          prompt: '(You could ask about the tiles.)',
        }),
      ],
    });
  }

  it('W7C-11: ask <actor> about <subject> starts talk-to and never matches the subject as a keyword', () => {
    const bundle = keywordBundle();
    const { game, state } = sessionGame({ bundle, state: sessionState() });
    const usesBefore = JSON.stringify(state.npcs[FIRST_ACTOR_ID]?.topicUses);

    expect(
      resolveGameCommand(`ask ${FIRST_ALIAS} about the tiles`, state, bundle),
    ).toEqual({ kind: 'talk-to', actorId: FIRST_ACTOR_ID });
    expect(
      resolveGameCommand(
        `ask ${FIRST_ALIAS} about the water clock`,
        state,
        bundle,
      ),
      'both subjects produce the identical talk-to shape',
    ).toEqual({ kind: 'talk-to', actorId: FIRST_ACTOR_ID });

    const events = game.submit(`ask ${FIRST_ALIAS} about the tiles`);

    expect(
      events,
      'the ask form must open the session, not fall to unknown',
    ).toContainEqual({ type: 'conversation-started', actorId: FIRST_ACTOR_ID });
    expect(messagesOf(events)).not.toContain(UNKNOWN_COMMAND_MESSAGE);
    expect(
      spokenOf(events),
      'the subject must not match the tiles keyword topic',
    ).not.toContain(SUBJECT_REPLY);
    expect(
      JSON.stringify(state.npcs[FIRST_ACTOR_ID]?.topicUses),
      'no topic use may be counted',
    ).toBe(usesBefore);
  });
});
