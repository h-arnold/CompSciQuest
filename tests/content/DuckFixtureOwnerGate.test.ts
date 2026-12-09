// Red tests for the content-ids gate when an item's initial owner is a declared
// non-portable fixture (D5, V1; content-toolchain.md §4; storage-schema.md §3.3;
// areas.md §3). Parsed cards are in-memory literals; no card file is touched.
import { describe, expect, it } from 'vitest';
import {
  AREA_ID,
  ROOMS_PATH,
  findingText,
  loadGenerator,
  loadValidation,
  parsedCard,
  parsedSet,
} from '../fixtures/contentToolchain';
import { DUCK_ITEM_ID, FIXTURE_ITEM_ID } from '../fixtures/ducks';

type Data = Record<string, unknown>;

const PORTABLE_FIXTURE_ID = 'item-portable-test';
const MISSING_ROOM_ID = 'room-missing';

function item(id: string, overrides: Data = {}): Data {
  return {
    id,
    name: id,
    aliases: [],
    portable: true,
    description: 'A deterministic test item.',
    initialRoom: 'room-binary-hall',
    ...overrides,
  };
}

function cards(items: readonly Data[], startRoomId = 'room-binary-hall') {
  return parsedSet(
    parsedCard(ROOMS_PATH, {
      kind: 'area',
      areaId: AREA_ID,
      definition: {
        id: `area-${AREA_ID}`,
        worldId: `world-${AREA_ID}`,
        name: 'Stub Area',
        startRoomId,
        lives: 3,
      },
      worlds: [
        {
          id: `world-${AREA_ID}`,
          name: 'Stub World',
          areaIds: [`area-${AREA_ID}`],
          startAreaId: `area-${AREA_ID}`,
          lives: 3,
        },
      ],
      rooms: [
        {
          id: 'room-binary-hall',
          title: 'Binary Hall',
          description: 'A hall of type bins.',
          exits: [],
          score: 0,
        },
      ],
      items: [...items],
    }),
  );
}

describe('fixture owners at the content-ids gate (content-toolchain.md §4)', () => {
  it('DUCK-08: a declared non-portable item fixture is accepted as the initial owner', async () => {
    const { validateCards } = await loadValidation();
    const input = cards([
      item(FIXTURE_ITEM_ID, { portable: false, fixture: 'container' }),
      item(DUCK_ITEM_ID, { initialRoom: FIXTURE_ITEM_ID }),
    ]);

    const findings = validateCards(input);

    expect(
      findings.filter(
        (finding) =>
          finding.gate === 'content-ids' &&
          findingText([finding]).includes(FIXTURE_ITEM_ID),
      ),
      'a declared non-portable fixture must be a valid starting owner, not an undeclared room (D5/D3)',
    ).toEqual([]);
  });

  it('DUCK-09: an undeclared initial owner fails the gate and produces no generated content', async () => {
    const { validateCards } = await loadValidation();
    const input = cards([item(DUCK_ITEM_ID, { initialRoom: MISSING_ROOM_ID })]);

    const findings = validateCards(input);
    expect(
      findings.some(
        (finding) =>
          finding.gate === 'content-ids' &&
          findingText([finding]).includes(MISSING_ROOM_ID),
      ),
      'an undeclared owner must be reported by content-ids',
    ).toBe(true);

    const { generateContent } = await loadGenerator();
    const generated = generateContent(input);
    expect(generated.ok).toBe(false);
    expect(generated.files).toEqual([]);
  });

  it('DUCK-10: a declared portable item and a fixture as startRoomId are both rejected', async () => {
    const { validateCards } = await loadValidation();

    const portable = validateCards(
      cards([
        item(PORTABLE_FIXTURE_ID),
        item(DUCK_ITEM_ID, { initialRoom: PORTABLE_FIXTURE_ID }),
      ]),
    );
    expect(
      portable.some(
        (finding) =>
          finding.gate === 'content-ids' &&
          findingText([finding]).includes(PORTABLE_FIXTURE_ID),
      ),
      'only a non-portable fixture may own an item initially',
    ).toBe(true);

    const fixtureStart = validateCards(
      cards([item(FIXTURE_ITEM_ID, { portable: false })], FIXTURE_ITEM_ID),
    );
    expect(
      fixtureStart.some(
        (finding) =>
          finding.gate === 'content-ids' &&
          findingText([finding]).includes(FIXTURE_ITEM_ID),
      ),
      'area startRoomId still requires a declared room, not a fixture item',
    ).toBe(true);
  });
});
