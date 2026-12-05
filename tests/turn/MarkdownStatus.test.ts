// MD-STATUS-02–06: generated status copy from spec §6.1–§6.2 and
// application-and-ui.md §6.1. Every collaborator is an in-memory fixture; the
// not-yet-landed core helper is loaded through an explicit named seam so a
// missing module reports the contract, not an opaque import error.
import { describe, expect, it } from 'vitest';
import type { GameEvent, RoomSummary } from '../../src/core/events/GameEvent';
import { buildRoomSummary } from '../../src/core/locations/index';
import { createConditionEvaluator } from '../../src/core/rules/ConditionEvaluator';
import { createWorld } from '../../src/core/World';
import { FakeRandom } from '../fixtures/persistence';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  messageTexts,
  switchyardProgress,
} from '../fixtures/authored';
import { makeBundle, makeTopic } from '../fixtures/persistence';
import { loadFormatEvent } from '../fixtures/turn';

const ROOM_TEXT_SPECIFIER = '../../src/core/RoomText';
const ROOM_TEXT_REASON =
  'spec §6.1 — src/core/RoomText.ts owns ROOM_HEADING and roomEntryLines';

interface RoomTextModule {
  readonly ROOM_HEADING: string;
  readonly roomEntryLines: (room: {
    readonly title: string;
    readonly description: string;
    readonly locations: RoomSummary['locations'];
  }) => readonly string[];
}

async function loadRoomText(): Promise<RoomTextModule> {
  let imported: Record<string, unknown>;
  try {
    imported = await import(/* @vite-ignore */ ROOM_TEXT_SPECIFIER);
  } catch (error) {
    throw new Error(
      `Missing module ${ROOM_TEXT_SPECIFIER} — ${ROOM_TEXT_REASON}`,
      { cause: error },
    );
  }
  expect(
    imported['ROOM_HEADING'],
    `ROOM_HEADING must be exported (${ROOM_TEXT_REASON})`,
  ).toBe('##');
  expect(
    imported['roomEntryLines'],
    `roomEntryLines must be exported (${ROOM_TEXT_REASON})`,
  ).toBeTypeOf('function');
  return {
    ROOM_HEADING: imported['ROOM_HEADING'] as string,
    roomEntryLines: imported[
      'roomEntryLines'
    ] as RoomTextModule['roomEntryLines'],
  };
}

function authoredRoomSummary(
  roomId: string,
  state = authoredState(),
): RoomSummary {
  const world = createWorld({
    bundle: authoredBundle,
    evaluator: createConditionEvaluator(),
    random: new FakeRandom([0]),
  });
  return buildRoomSummary({ roomId, state, bundle: authoredBundle, world });
}

describe('MD-STATUS generated markdown status lines', () => {
  it('MD-STATUS-02: RoomText.ts exports the shared level-two heading and the room entry lines', async () => {
    const { ROOM_HEADING, roomEntryLines } = await loadRoomText();
    const room = {
      title: 'Stub Hall',
      description: 'A small hall.',
      locations: [
        {
          direction: 'north' as const,
          state: 'open' as const,
          name: 'Side Room',
          emoji: '🔓',
        },
        {
          direction: 'south' as const,
          state: 'open' as const,
          name: 'Network Hub',
          note: 'Tutorial level',
          emoji: '🔓',
        },
        {
          direction: 'east' as const,
          state: 'shut' as const,
          name: 'Network Hub',
          emoji: '🔒',
        },
      ],
    };

    expect(ROOM_HEADING).toBe('##');
    expect(roomEntryLines(room)).toEqual([
      `${ROOM_HEADING} Stub Hall`,
      '',
      'A small hall.',
      'Exits:',
      '🔓**North:** Side Room',
      '🔓**South:** Network Hub - *Tutorial level*',
      '🔒**East:** Network Hub',
    ]);
  });

  it('UI-GLO-81: zero locations renders heading, description and Exits header only', async () => {
    const { roomEntryLines } = await loadRoomText();

    expect(
      roomEntryLines({
        title: 'Dead End',
        description: 'A bare room.',
        locations: [],
      }),
    ).toEqual(['## Dead End', '', 'A bare room.', 'Exits:']);
  });

  it('MD-STATUS-02: look in an authored room emits the same four lines joined with newlines', async () => {
    const { roomEntryLines } = await loadRoomText();
    const room = authoredRoomSummary('room-network-hub');
    const expected = roomEntryLines(room).join('\n');
    const { game } = authoredGame({
      state: authoredState({ roomId: 'room-network-hub' }),
    });

    const messages = messageTexts(game.submit('look'));

    // application-and-ui.md §6.1 / spec §6.1: the room entry is heading, blank
    // line, description, the `Exits:` header and one location line per exit.
    // The authored description is one entry even though it holds a paragraph
    // break and N10 markers — only the emitted message joins the entries with
    // newlines.
    expect(roomEntryLines(room)[0]).toBe(`## ${room.title}`);
    expect(roomEntryLines(room)[1]).toBe('');
    expect(roomEntryLines(room)[2]).toBe(room.description);
    expect(roomEntryLines(room)[3]).toBe('Exits:');
    expect(roomEntryLines(room)).toHaveLength(4 + room.locations.length);
    expect(messages.filter((message) => message === expected)).toHaveLength(1);
    expect(game.getViewData().position.roomId).toBe('room-network-hub');
  });

  it('MD-STATUS-03: the score command bolds only the interpolated score value', async () => {
    const state = authoredState({
      progress: [switchyardProgress({ earnedScore: 12 })],
    });
    const { game } = authoredGame({ state });

    const messages = messageTexts(game.submit('score'));

    expect(messages).toContain('Your score is **12**.');
  });

  it('MD-STATUS-04: lives-changed bolds only the interpolated lives value', async () => {
    const formatEvent = await loadFormatEvent();

    expect(
      formatEvent({ type: 'lives-changed', lives: 2 }, makeBundle()),
    ).toEqual(['Lives: **2**.']);
  });

  it('MD-STATUS-05: topic-completed derives the title from the bundle and bolds only the title', async () => {
    const formatEvent = await loadFormatEvent();
    const bundle = makeBundle({
      topics: [
        makeTopic({
          id: 'topic-data-representation',
          title: 'Data representation',
        }),
      ],
    });
    const event: GameEvent = {
      type: 'topic-completed',
      topicId: 'topic-data-representation',
    };

    expect(formatEvent(event, bundle)).toEqual([
      'Topic completed: **Data representation**.',
    ]);
  });

  it('MD-STATUS-06: numerals in the agreed copy are values, not constants, and no other copy changes', async () => {
    const formatEvent = await loadFormatEvent();
    const bundle = makeBundle({
      topics: [makeTopic({ id: 'topic-graphics', title: 'Graphics' })],
    });

    for (const [delta, line] of [
      [1, 'You earned **1** point.'],
      [7, 'You earned **7** points.'],
    ] as const) {
      const event: GameEvent = {
        type: 'score-changed',
        delta,
        total: 9,
        reason: 'stub award',
      };
      expect(formatEvent(event, bundle), `delta ${delta}`).toEqual([line]);
    }
    expect(formatEvent({ type: 'lives-changed', lives: 5 }, bundle)).toEqual([
      'Lives: **5**.',
    ]);
    expect(
      formatEvent(
        { type: 'topic-completed', topicId: 'topic-graphics' },
        bundle,
      ),
    ).toEqual(['Topic completed: **Graphics**.']);
    expect(
      formatEvent(
        { type: 'game-over', reason: 'lives exhausted', finalScore: 5 },
        bundle,
      ),
    ).toEqual(['Game over: lives exhausted. Final score: 5.']);
    expect(formatEvent({ type: 'game-won', finalScore: 9 }, bundle)).toEqual([
      'You have won! Final score: 9.',
    ]);

    const state = authoredState({
      progress: [switchyardProgress({ earnedScore: 30 })],
    });
    const { game } = authoredGame({ state });
    expect(messageTexts(game.submit('score'))).toContain(
      'Your score is **30**.',
    );
  });
});
