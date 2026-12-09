// NS-20/TC-09: room `aliases` are retired from the card format
// (docs/feature-plans/scoped-names-and-variants.md D1; content-toolchain.md §2).
// The schema reports the retired key once, naming the carrying room; the
// adapter drops the field and NameResolver never resolves it as a room name.
// Cards are in-memory literals: no authored YAML, storage, clock or randomness.
import { describe, expect, it } from 'vitest';
import { createNameResolver } from '../../src/core/commands/NameResolver';
import { bundleOf } from '../../tools/content/adapt';
import { parseCardSet } from '../../tools/content/schema.ts';
import {
  ROOMS_PATH,
  parsedCard,
  parsedSet,
  type Finding,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';
import { makeRuntimeState, makeStateDto } from '../fixtures/persistence';

type Data = Record<string, unknown>;

const WORLD_ID = 'world-alpha';
const AREA_ID = 'area-alpha';
const ROOM_ID = 'room-alpha';
const OTHER_ROOM_ID = 'room-beta';
const RETIRED_ALIASES = ['attic', 'the loft'] as const;

function roomEntry(id: string, aliases?: readonly string[]): Data {
  return {
    id,
    title: `Room ${id}`,
    description: `The ${id}.`,
    exits: [],
    score: 0,
    ...(aliases !== undefined && { aliases }),
  };
}

// YAML is a superset of JSON, so a declared literal keeps the fixture small.
function cardText(data: Data): string {
  return JSON.stringify(data);
}

function asCardSet(cards: ParsedCardSet): {
  readonly files: readonly { readonly path: string; readonly text: string }[];
} {
  return {
    files: cards.cards.map((card) => ({
      path: card.path,
      text: cardText(card.data),
    })),
  };
}

function shapeFindings(findings: readonly Finding[]): readonly Finding[] {
  return findings.filter((finding) => finding.gate === 'shape');
}

// A whole world/area/room card, so the adapted bundle is a real name scene.
function scopedRooms(): ParsedCardSet {
  return parsedSet(
    parsedCard(ROOMS_PATH, {
      kind: 'area',
      areaId: 'zone-alpha',
      definition: {
        id: AREA_ID,
        worldId: WORLD_ID,
        name: 'Area Alpha',
        startRoomId: ROOM_ID,
        lives: 3,
      },
      worlds: [
        {
          id: WORLD_ID,
          name: 'World Alpha',
          areaIds: [AREA_ID],
          startAreaId: AREA_ID,
          lives: 3,
        },
      ],
      rooms: [roomEntry(ROOM_ID, RETIRED_ALIASES), roomEntry(OTHER_ROOM_ID)],
    }),
  );
}

describe('room aliases are retired (plan D1)', () => {
  it('TC-09: rooms[].aliases yields one retired-key shape finding and an alias-free card is clean', () => {
    const carried = parseCardSet({
      files: [
        {
          path: ROOMS_PATH,
          text: cardText({
            kind: 'area',
            rooms: [roomEntry(ROOM_ID, RETIRED_ALIASES)],
          }),
        },
      ],
    });

    const findings = shapeFindings(carried.findings);
    expect(findings, 'exactly one retired-key finding').toHaveLength(1);
    const [finding] = findings;
    expect(finding?.path, 'the finding names the owning card').toBe(ROOMS_PATH);
    expect(finding?.entry, 'the retired-key finding names the room').toBe(
      ROOM_ID,
    );
    expect(finding?.message, 'the finding names the retired key').toContain(
      'aliases',
    );
    expect(finding?.message, 'the finding says the key is retired').toMatch(
      /retir/iu,
    );

    const clean = parseCardSet({
      files: [
        {
          path: ROOMS_PATH,
          text: cardText({ kind: 'area', rooms: [roomEntry(ROOM_ID)] }),
        },
      ],
    });
    expect(
      clean.findings,
      'a room without aliases parses with no finding',
    ).toEqual([]);
  });

  it('NS-20: the adapter drops rooms[].aliases and NameResolver never resolves a room name', () => {
    const cards = scopedRooms();

    const findings = shapeFindings(parseCardSet(asCardSet(cards)).findings);
    expect(findings, 'only the carrying room is reported').toHaveLength(1);
    expect(findings[0]?.entry).toBe(ROOM_ID);

    const bundle = bundleOf(cards);
    const room = bundle.rooms.getById(ROOM_ID);
    expect(room).toBeDefined();
    expect(
      Object.keys(room ?? {}),
      'the adapted room carries no aliases field',
    ).not.toContain('aliases');

    const state = makeRuntimeState(
      makeStateDto({
        player: {
          position: { worldId: WORLD_ID, areaId: AREA_ID, roomId: ROOM_ID },
          inventory: [],
          lives: 3,
        },
        rooms: {
          [ROOM_ID]: { inventory: [] },
          [OTHER_ROOM_ID]: { inventory: [] },
        },
      }),
    );
    const resolver = createNameResolver();
    for (const name of RETIRED_ALIASES) {
      expect(
        resolver.resolve(name, state, bundle),
        `'${name}' must not resolve to a room`,
      ).toBeUndefined();
    }
  });
});
