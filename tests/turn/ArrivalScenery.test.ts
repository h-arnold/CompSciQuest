// WR2-E1 — arrival nouns resolve to the accepted room scenery prose
// (application-and-ui.md §5; entry-interface/rooms.yaml room-arrival).
// The state and bundle are in-memory fixtures only: no YAML, authored prose,
// real storage, wall clock, random source or network is read by this test.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState } from '../../src/core/GameState';
import { resolveScenery } from '../../src/core/commands/InteractionRules';
import { loadVerbTable, makeTurnContext } from '../fixtures/parser';
import { generatedScenery, withRoomScenery } from '../fixtures/scenery';
import {
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from '../fixtures/persistence';
import { messageTexts, stateSnapshot } from '../fixtures/wardW7Infrastructure';

const ARRIVAL_ROOM_ID = 'room-arrival';

// Accepted arrival scenery text for the attendance record and mark aliases
// (application-and-ui.md §5). The room card owns the entry and this prose.
const ARRIVAL_SCENERY_TEXT =
  'The attendance record lies open, a mark beside your name. The AI reads the mark aloud in a flat voice.';

const UNKNOWN_TEXT = "I don't understand that.";

// Every alias the arrival scenery card declares.
// P-31: after the article-policy cleanup the two workaround aliases `the
// record` and `the mark` are deleted, leaving the four bare forms. The
// definite forms still resolve because the command seam strips one article.
const ARRIVAL_ALIASES: readonly string[] = [
  'register',
  'attendance record',
  'record',
  'mark',
];

// The accepted arrival phrases. P-31: `examine the record` and `examine the
// mark` keep resolving without workaround aliases of their own, through the
// single article strip at the command seam.
const ARRIVAL_PHRASES: readonly string[] = [
  'examine register',
  'examine attendance record',
  'examine the record',
  'look at the record',
  'examine the mark',
];

function arrivalState(): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-fixture-ward',
          areaId: 'area-fixture-ward',
          roomId: ARRIVAL_ROOM_ID,
        },
        inventory: [],
        lives: 3,
      },
      rooms: { [ARRIVAL_ROOM_ID]: { inventory: [] } },
      flags: {},
    }),
  );
}

// The arrival room card carries the same scenery the deleted code-owned table
// used to supply: the real generated entry, so its ID, article-free aliases and
// accepted prose are the canonical ones.
function arrivalBundle(): ContentBundle {
  return withRoomScenery(makeBundle({ emptyContent: true }), ARRIVAL_ROOM_ID, [
    generatedScenery('scenery-arrival-register'),
  ]);
}

async function expectArrivalScenery(raw: string): Promise<void> {
  const table = await loadVerbTable();
  const state = arrivalState();
  const bundle = arrivalBundle();
  const before = stateSnapshot(state);
  const command = resolveGameCommand(raw, state, bundle);
  const handler = table.getCommandHandler(command);
  expect(handler, 'the resolved verb must have a handler').toBeTypeOf(
    'function',
  );

  const effects: readonly Effect[] =
    handler?.(command, makeTurnContext({ state, bundle, command })) ?? [];

  expect(messageTexts(effects)).toEqual([ARRIVAL_SCENERY_TEXT]);
  expect(effects).toHaveLength(1);
  expect(messageTexts(effects).includes(UNKNOWN_TEXT)).toBe(false);
  expect(command.kind).toBe('examine');
  expect(stateSnapshot(state)).toBe(before);
}

describe('WR2-E1 — arrival nouns resolve to scenery (application-and-ui.md §5)', () => {
  for (const raw of ARRIVAL_PHRASES) {
    it(`WR2-E1: '${raw}' returns one in-world scenery message and changes no state`, async () => {
      await expectArrivalScenery(raw);
    });
  }
});

// Verification of the review minor: `record` and `mark` are aliases of the
// same single room-arrival SCENERY entry. resolveName() receives one candidate
// per entry carrying every alias (`register`, `attendance record`, `record`,
// `mark`), so several matching aliases still name one owner, and
// resolveScenery() maps the room's entries to those candidates and returns
// that single owner.
describe('VERIFICATION — bare record and mark aliases resolve to the same arrival scenery', () => {
  for (const raw of ['examine record', 'examine mark']) {
    it(`VERIFICATION: '${raw}' returns one in-world scenery message and changes no state`, async () => {
      await expectArrivalScenery(raw);
    });
  }
});

// P-10 / P-31: all four aliases name the one arrival scenery entry, so none is
// ambiguous between rows and none falls through to an item or actor name.
describe('P-10 / P-31 — every arrival alias resolves to the single scenery entry', () => {
  it('P-10 / P-31: the four aliases all resolve to scenery-arrival-register', () => {
    const state = arrivalState();
    const bundle = arrivalBundle();
    for (const alias of ARRIVAL_ALIASES) {
      expect(resolveScenery(alias, state, bundle), alias).toBe(
        'scenery-arrival-register',
      );
    }
  });
});
