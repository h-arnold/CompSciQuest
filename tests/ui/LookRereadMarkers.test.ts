// EM-11 — `look` re-read resolves room entity markers.
// Authority: .opencode/scratchpad/branch-matrix.md EM-11 and its decision note,
// docs/developer/application-and-ui.md §6.1 (the shared four-part room-entry
// shape and formatEvent marker resolution). The integration path uses the real
// Game.submit('look') and formatEvent() with an injected in-memory bundle; no
// browser, storage, wall clock, random source or network is used.
import { describe, expect, it } from 'vitest';
import { formatEvent } from '../../src/ui/formatEvent';
import { buildRoomSummary } from '../../src/core/locations/index';
import { roomEntryLines } from '../../src/core/RoomText';
import { createConditionEvaluator } from '../../src/core/rules/ConditionEvaluator';
import { createWorld } from '../../src/core/World';
import { authoredGame } from '../fixtures/authored';
import {
  makeActor,
  makeBundle,
  makeItem,
  makeRoom,
  withActors,
  withItems,
  withRooms,
} from '../fixtures/content';
import {
  FakeRandom,
  makeRuntimeState,
  makeStateDto,
} from '../fixtures/persistence';

const ROOM_ID = 'room-stub-start';
const RETURN_ROOM_ID = 'room-stub-north';
const ROOM_TITLE = 'The Bench Room';
const PAPER_TAPE_ID = 'item-paper-tape';
const PAPER_TAPE_NAME = 'paper tape';
const AI_ID = 'npc-the-ai';
const AI_NAME = 'the AI';

// A sentence-initial actor marker, a sentence-initial item marker and a
// mid-sentence item marker in one authored description.
const DESCRIPTION =
  '${npc:npc-the-ai} watches a bench. ${item:item-paper-tape} unwinds nearby, and a strip of ${item:item-paper-tape} is filed away.';

// Only the first character of a canonical name changes at a sentence start;
// mid-sentence names stay verbatim and the surrounding prose is untouched.
const RESOLVED_DESCRIPTION =
  '${entity-npc:The AI} watches a bench. ${entity-item:Paper tape} unwinds nearby, and a strip of ${entity-item:paper tape} is filed away.';

function lookBundle() {
  const room = makeRoom({
    id: ROOM_ID,
    title: ROOM_TITLE,
    description: DESCRIPTION,
    exits: [
      { direction: 'north', targetRoomId: RETURN_ROOM_ID, preconditions: [] },
    ],
  });
  const returnRoom = makeRoom({ id: RETURN_ROOM_ID });
  const tape = makeItem({ id: PAPER_TAPE_ID, name: PAPER_TAPE_NAME });
  const ai = makeActor({ id: AI_ID, aliases: ['AI'], displayName: AI_NAME });
  const markedRooms = withRooms(makeBundle(), [room, returnRoom]);
  const markedItems = withItems(markedRooms, [tape]);
  return withActors(markedItems, [ai]);
}

function lookState() {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: ROOM_ID,
        },
        inventory: [],
        lives: 3,
      },
      // The stub bundle has one topic; leave it incomplete so submit is an
      // ordinary turn rather than a win check.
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
    }),
  );
}

function lookGame() {
  const bundle = lookBundle();
  const { game } = authoredGame({ bundle, state: lookState() });
  return { bundle, game };
}

describe('EM-11 look re-read', () => {
  it('EM-11: look resolves room entity markers with entry capitalisation and the four-part shape', () => {
    const { bundle, game } = lookGame();
    const lines = game
      .submit('look')
      .flatMap((event) => formatEvent(event, bundle));
    const transcript = lines.join('\n');
    const state = lookState();
    const world = createWorld({
      bundle,
      evaluator: createConditionEvaluator(),
      random: new FakeRandom([0]),
    });
    const expectedTranscript = roomEntryLines(
      buildRoomSummary({ roomId: ROOM_ID, state, bundle, world }),
    )
      .map((line) => (line === DESCRIPTION ? RESOLVED_DESCRIPTION : line))
      .join('\n');

    expect(
      transcript,
      'look reproduces the resolved four-part room-entry transcript',
    ).toBe(expectedTranscript);
    expect(
      transcript,
      'a sentence-initial actor name capitalises its first character only',
    ).toContain('${entity-npc:The AI}');
    expect(
      transcript,
      'a sentence-initial item name capitalises its first character only',
    ).toContain('${entity-item:Paper tape}');
    expect(
      transcript,
      'a mid-sentence item name keeps its canonical lowercase form',
    ).toContain('${entity-item:paper tape}');
    expect(transcript, 'no raw npc marker survives').not.toContain('${npc:');
    expect(transcript, 'no raw item marker survives').not.toContain('${item:');
    expect(transcript, 'no authored actor id survives').not.toContain(AI_ID);
    expect(transcript, 'no authored item id survives').not.toContain(
      PAPER_TAPE_ID,
    );
  });

  it('EM-11: look emits no room-entered, score, hazard or import side effect', () => {
    const { game } = lookGame();
    const before = game.getViewData();
    const events = game.submit('look');
    const types = events.map((event) => event.type);

    expect(types, 'look still prints the room description').toContain(
      'message',
    );
    expect(types, 'look must not masquerade as an arrival').not.toContain(
      'room-entered',
    );
    for (const forbidden of [
      'score-changed',
      'hazard-triggered',
      'lives-changed',
      'item-moved',
      'flag-changed',
      'quiz-started',
      'topic-completed',
    ]) {
      expect(types, `look must not emit ${forbidden}`).not.toContain(forbidden);
    }
    expect(game.getViewData().score).toBe(before.score);
    expect(game.getViewData().position.roomId).toBe(ROOM_ID);
  });

  it('EM-11: an ordinary message event keeps the same marker syntax byte-for-byte', () => {
    const { bundle } = lookGame();
    const authored = `Ask \${npc:${AI_ID}} about \${item:${PAPER_TAPE_ID}}.`;

    expect(formatEvent({ type: 'message', text: authored }, bundle)).toEqual([
      authored,
    ]);
    expect(
      formatEvent({ type: 'message', text: authored }, bundle).join('\n'),
      'an ordinary message gains no entity marker',
    ).not.toContain('${entity-');
  });
});
