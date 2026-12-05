// Red tests for stateText plumbing (slice S1, C-GLO-77/78/79).
// Plan: docs/feature-plans/generated-location-options.md §Authoring, §Content validation.
// Confirms schema accepts stateText, adapt/generation copies it (omits when absent),
// and blockedText remains separate and unchanged.
import { describe, expect, it } from 'vitest';
import {
  AREA_ID,
  cardText,
  conformingCardSet,
  generatedFile,
  loadGenerator,
  loadSchema,
  parsedCard,
  parsedSet,
  ROOMS_PATH,
  withCard,
} from '../fixtures/contentToolchain';

const ROOMS_OUT = 'src/content/authored/rooms.ts';

function generatedRooms(text: string): readonly Record<string, unknown>[] {
  const match =
    /export const rooms: readonly RoomDefinition\[\] = (\[[\s\S]*\]);/u.exec(
      text,
    );
  expect(match, 'rooms.ts must emit a RoomDefinition array').not.toBeNull();
  if (match === null) throw new Error('rooms.ts did not emit an array.');
  return JSON.parse(match[1] ?? '[]') as readonly Record<string, unknown>[];
}

function exitsOf(
  room: Record<string, unknown> | undefined,
): readonly Record<string, unknown>[] {
  const raw = room?.['exits'];
  return Array.isArray(raw) ? (raw as readonly Record<string, unknown>[]) : [];
}

function seamedParsedSet(exitExtra: Record<string, unknown>) {
  return parsedSet(
    parsedCard(`${AREA_ID}/rooms.yaml`, {
      kind: 'area',
      areaId: AREA_ID,
      definition: {
        id: `area-${AREA_ID}`,
        worldId: `world-${AREA_ID}`,
        name: 'Area Alpha',
        startRoomId: 'room-alpha',
        lives: 3,
      },
      worlds: [
        {
          id: `world-${AREA_ID}`,
          name: 'World Alpha',
          areaIds: [`area-${AREA_ID}`],
          startAreaId: `area-${AREA_ID}`,
          lives: 3,
        },
      ],
      rooms: [
        {
          id: 'room-alpha',
          title: 'Room Alpha',
          description: 'A synthetic room.',
          exits: [
            {
              direction: 'south',
              targetRoomId: 'room-beta',
              preconditions: [],
              ...exitExtra,
            },
          ],
          entryEffects: [],
          score: 0,
        },
        {
          id: 'room-beta',
          title: 'Room Beta',
          description: 'Another room.',
          exits: [],
          entryEffects: [],
          score: 0,
        },
      ],
    }),
  );
}

describe('C-GLO-77/78/79 stateText plumbing (feature plan §Authoring)', () => {
  it('C-GLO-77: schema accepts an exit stateText map keyed by state', async () => {
    const { parseCardSet } = await loadSchema();
    const cards = conformingCardSet();
    const base = cardText(cards, ROOMS_PATH);
    // Inject stateText into the first exit-shaped position by adding to a room.
    // The conforming fixture has no exits; add a minimal exit with stateText.
    const withExit = base.replace(
      '    exits: []',
      `    exits:\n      - direction: north\n        targetRoomId: room-binary-hall\n        stateText:\n          open: A clear route\n          shut: The gate is shut`,
    );
    const result = parseCardSet(withCard(cards, ROOMS_PATH, withExit));

    expect(result.findings).toEqual([]);
  });

  it('C-GLO-78: generation copies stateText into runtime exit definition when present', async () => {
    const { generateContent } = await loadGenerator();
    const result = generateContent(
      seamedParsedSet({
        stateText: {
          open: 'Tutorial level',
          shut: 'The ward mark must be recorded first',
        },
      }),
    );

    expect(result.findings, 'the synthetic card set must be clean').toEqual([]);
    const rooms = generatedRooms(generatedFile(result.files, ROOMS_OUT));
    const exit = exitsOf(rooms.find((room) => room['id'] === 'room-alpha'))[0];

    expect(exit?.['stateText']).toEqual({
      open: 'Tutorial level',
      shut: 'The ward mark must be recorded first',
    });
  });

  it('C-GLO-78: generation omits stateText when absent (never invents values)', async () => {
    const { generateContent } = await loadGenerator();
    const result = generateContent(seamedParsedSet({}));

    expect(result.findings, 'the synthetic card set must be clean').toEqual([]);
    const rooms = generatedRooms(generatedFile(result.files, ROOMS_OUT));
    const exit = exitsOf(rooms.find((room) => room['id'] === 'room-alpha'))[0];

    expect(exit).toBeDefined();
    expect(Object.keys(exit ?? {})).not.toContain('stateText');
  });

  it('C-GLO-79: blockedText remains separate from stateText and is preserved', async () => {
    const { generateContent } = await loadGenerator();
    const result = generateContent(
      seamedParsedSet({
        blockedText: 'The gate is shut tight.',
        stateText: { shut: 'Needs the mark' },
      }),
    );

    expect(result.findings, 'the synthetic card set must be clean').toEqual([]);
    const rooms = generatedRooms(generatedFile(result.files, ROOMS_OUT));
    const exit = exitsOf(rooms.find((room) => room['id'] === 'room-alpha'))[0];

    expect(exit?.['blockedText']).toBe('The gate is shut tight.');
    expect(exit?.['stateText']).toEqual({ shut: 'Needs the mark' });
  });

  it('C-GLO-79: existing blockedText-only exit behaviour unchanged (no stateText injected)', async () => {
    const { generateContent } = await loadGenerator();
    const result = generateContent(seamedParsedSet({ blockedText: 'No way.' }));

    expect(result.findings, 'the synthetic card set must be clean').toEqual([]);
    const rooms = generatedRooms(generatedFile(result.files, ROOMS_OUT));
    const exit = exitsOf(rooms.find((room) => room['id'] === 'room-alpha'))[0];

    expect(exit?.['blockedText']).toBe('No way.');
    expect(Object.keys(exit ?? {})).not.toContain('stateText');
  });
});
