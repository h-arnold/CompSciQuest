// RS-01: card scenery is a canonical room field. The adapter maps it through
// variantTextOf() and generation emits it through the existing rooms.ts path
// (scoped-names-and-variants.md §5; content-toolchain.md §2, §5). Cards and
// bundles are declared in-memory literals; no authored YAML is read and
// nothing is written under src/.
import { describe, expect, it } from 'vitest';
import type { RoomDefinition } from '../../src/content/RoomDefinition';
import { buildCatalogues } from '../../tools/content/generate';
import {
  loadAdapt,
  parsedCard,
  parsedSet,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';
import {
  OTHER_ROOM_ID,
  ROOM_ID,
  VARIANT_ROOMS_PATH,
  block,
  flagSet,
  variant,
  variantRoomCards,
} from '../fixtures/variantText';

type Data = Record<string, unknown>;

const SCENERY_ID = 'scenery-alpha-rail';
const PLAQUE_ID = 'scenery-alpha-plaque';
const RAIL_DESCRIPTION = block(
  [variant(flagSet(), 'The rail hums.')],
  'The rail is still.',
);

const ADAPTED_RAIL = {
  id: SCENERY_ID,
  aliases: [
    { name: 'brass rail', scope: { kind: 'room', roomIds: [ROOM_ID] } },
    { name: 'rail', scope: { kind: 'room', roomIds: [OTHER_ROOM_ID] } },
  ],
  description: RAIL_DESCRIPTION,
};

const ADAPTED_PLAQUE = {
  id: PLAQUE_ID,
  aliases: [{ name: 'plaque', scope: { kind: 'room', roomIds: [ROOM_ID] } }],
  description: 'A brass plaque.',
};

function asRecord(value: unknown): Data | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Data)
    : undefined;
}

// One room card carrying both a variant block and a plain-string description,
// with a plain alias and an explicit room scope on the rail.
function cardsWithScenery(): ParsedCardSet {
  const base = variantRoomCards();
  return parsedSet(
    ...base.cards.map((card) => {
      if (card.path !== VARIANT_ROOMS_PATH) return card;
      const rooms: unknown[] = Array.isArray(card.data['rooms'])
        ? card.data['rooms']
        : [];
      return parsedCard(card.path, {
        ...card.data,
        rooms: rooms.map((room) => {
          const record = asRecord(room);
          if (record?.['id'] !== ROOM_ID) return room;
          return {
            ...record,
            scenery: [
              {
                id: SCENERY_ID,
                aliases: ['brass rail', { name: 'rail', scope: OTHER_ROOM_ID }],
                description: RAIL_DESCRIPTION,
              },
              {
                id: PLAQUE_ID,
                aliases: ['plaque'],
                description: 'A brass plaque.',
              },
            ],
          };
        }),
      });
    }),
  );
}

function sceneryOf(
  room: RoomDefinition | undefined,
): RoomDefinition['scenery'] {
  return room?.scenery;
}

describe('room scenery through the content pipeline (plan §5)', () => {
  it('RS-01: card scenery reaches ContentBundle.rooms with scoped aliases and conditional descriptions', async () => {
    const { bundleOf } = await loadAdapt();
    const room = bundleOf(cardsWithScenery()).rooms.getById(ROOM_ID);

    expect(sceneryOf(room)).toEqual([ADAPTED_RAIL, ADAPTED_PLAQUE]);
  });

  it('RS-01: generation emits card scenery through the canonical rooms.ts catalogue', () => {
    const build = buildCatalogues(cardsWithScenery());
    const roomsOutput = build.outputs.find((output) => output.name === 'rooms');
    const generated = build.catalogues.rooms.find(
      (entry) => entry['id'] === ROOM_ID,
    );

    expect(roomsOutput?.path).toBe('src/content/authored/rooms.ts');
    expect(generated?.['scenery']).toEqual([ADAPTED_RAIL, ADAPTED_PLAQUE]);
  });
});
