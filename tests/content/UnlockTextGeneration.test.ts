// Red-first acceptance for the unlockText card-to-bundle plumb (slice
// unlock-text-seam, UTS-03). Only declared in-memory card data is used: no
// YAML card under docs/content is read, no file is written, and no real
// storage, wall clock, random source, network or production file is touched.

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
  type CardSet,
} from '../fixtures/contentToolchain';

const ITEMS_OUT = 'src/content/authored/items.ts';
const SEALED_ID = 'item-sealed-cabinet';
const PLAIN_ID = 'item-plain';
const MATCH_ROOM = 'room-alpha';
const UNLOCK_TEXT = 'The cabinet door swings open onto a tray of tags.';
// The single item line in the fixture rooms card; the anchor the field line is
// injected after.
const ITEM_ANCHOR = '    initialRoom: room-binary-hall';

function baseItem(id: string): Record<string, unknown> {
  return {
    id,
    name:
      id === SEALED_ID ? 'Synthetic sealed cabinet' : 'Synthetic plain item',
    aliases: [id === SEALED_ID ? 'cabinet' : 'plain'],
    portable: true,
    description: `A synthetic ${id}.`,
    initialRoom: MATCH_ROOM,
  };
}

function seamedParsedSet() {
  return parsedSet(
    parsedCard(`${AREA_ID}/rooms.yaml`, {
      kind: 'area',
      areaId: AREA_ID,
      definition: {
        id: `area-${AREA_ID}`,
        worldId: `world-${AREA_ID}`,
        name: 'Area Alpha',
        startRoomId: MATCH_ROOM,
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
          id: MATCH_ROOM,
          title: 'Room Alpha',
          description: 'A synthetic room.',
          exits: [],
          entryEffects: [],
          score: 0,
        },
      ],
      items: [
        { ...baseItem(SEALED_ID), unlockText: UNLOCK_TEXT },
        baseItem(PLAIN_ID),
      ],
    }),
    parsedCard(`${AREA_ID}/npcs.yaml`, {
      kind: 'npc',
      actors: [
        {
          id: 'npc-alpha',
          aliases: ['guide'],
          initialStateId: 'actorstate-alpha',
        },
      ],
      actorStates: [
        {
          id: 'actorstate-alpha',
          stateDesc: 'Ready.',
          specialDesc: 'A synthetic figure waits.',
        },
      ],
      conversationTopics: [
        {
          id: 'topic-alpha',
          match: { kind: 'special', keywords: ['alpha'] },
          isActive: { kind: 'flag-set', flag: 'flag-gate' },
          responses: ['A synthetic reply.'],
          strategy: { kind: 'once' },
          effects: [{ kind: 'set-flag', flag: 'flag-gate', value: true }],
          prompt: '(You could ask about alpha.)',
        },
      ],
      conversationNodes: [
        {
          id: 'node-alpha',
          isSticky: false,
          topicIds: ['topic-alpha'],
          defaultTopicId: 'topic-alpha',
        },
      ],
    }),
  );
}

// Inject one field line after the fixture card's single item line. The anchor
// guard keeps the surgery honest if the fixture wording ever changes, and the
// function replacement keeps the injected text literal.
function roomsCardWithItemLine(line: string): CardSet {
  const base = cardText(conformingCardSet(), ROOMS_PATH);
  const text = base.replace(ITEM_ANCHOR, () => `${ITEM_ANCHOR}\n${line}`);
  expect(
    text,
    'the fixture item anchor must match so the field is really injected',
  ).not.toBe(base);
  return withCard(conformingCardSet(), ROOMS_PATH, text);
}

function generatedItems(text: string): readonly Record<string, unknown>[] {
  const match =
    /export const items: readonly ItemDefinition\[\] = (\[[\s\S]*\]);/u.exec(
      text,
    );
  expect(match, 'items.ts must emit an ItemDefinition array').not.toBeNull();
  if (match === null) throw new Error('items.ts did not emit an array.');
  return JSON.parse(match[1] ?? '[]') as readonly Record<string, unknown>[];
}

// Read the optional field structurally so the assertion reports the contract,
// never a TypeScript property error.
function unlockTextOf(entry: Record<string, unknown> | undefined): unknown {
  const candidate: unknown = entry;
  return typeof candidate === 'object' && candidate !== null
    ? (candidate as Record<string, unknown>)['unlockText']
    : undefined;
}

describe('unlockText card-to-bundle plumb (content-toolchain.md §2/§5)', () => {
  it('UTS-03a: an item card with unlockText passes the item shape and the generated entry carries it verbatim', async () => {
    const { parseCardSet } = await loadSchema();
    const parsed = parseCardSet(
      roomsCardWithItemLine(`    unlockText: ${UNLOCK_TEXT}`),
    );
    expect(
      parsed.findings,
      'a plain-string unlockText must pass the item shape',
    ).toEqual([]);

    const { generateContent } = await loadGenerator();
    const result = generateContent(seamedParsedSet());
    expect(result.findings, 'the synthetic card set must be clean').toEqual([]);
    expect(result.ok).toBe(true);

    const items = generatedItems(generatedFile(result.files, ITEMS_OUT));
    const seamed = items.find((entry) => entry['id'] === SEALED_ID);
    expect(
      unlockTextOf(seamed),
      'the generated entry must carry unlockText verbatim',
    ).toBe(UNLOCK_TEXT);
  });

  it('UTS-03b: an item card without unlockText emits no unlockText key', async () => {
    const { generateContent } = await loadGenerator();
    const result = generateContent(seamedParsedSet());
    expect(result.findings, 'the synthetic card set must be clean').toEqual([]);

    const items = generatedItems(generatedFile(result.files, ITEMS_OUT));
    const plain = items.find((entry) => entry['id'] === PLAIN_ID);
    expect(plain).toBeDefined();
    expect(Object.keys(plain ?? {})).not.toContain('unlockText');
  });

  it('UTS-03c: a non-string unlockText fails the shape gate', async () => {
    const { parseCardSet } = await loadSchema();
    const parsed = parseCardSet(roomsCardWithItemLine('    unlockText: 42'));

    expect(
      parsed.findings,
      'a non-string unlockText must produce exactly one shape finding',
    ).toHaveLength(1);
    expect(parsed.findings[0]?.gate).toBe('shape');
    expect(parsed.findings[0]?.message).toContain('unlockText');
  });
});
