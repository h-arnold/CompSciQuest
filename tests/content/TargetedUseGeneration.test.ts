// TUF-05: the canonical item mapping and generator must carry the generic
// `targetedUses` field through to src/content/authored/items.ts. Only declared
// in-memory card data is used; no YAML card under docs/content is read and no
// file is written by the test.

import { describe, expect, it } from 'vitest';
import {
  AREA_ID,
  generatedFile,
  loadGenerator,
  parsedCard,
  parsedSet,
} from '../fixtures/contentToolchain';

const ITEMS_OUT = 'src/content/authored/items.ts';
const TOOL_ID = 'item-tool';
const PLAIN_ID = 'item-plain';
const TARGET_ID = 'item-plain';
const MATCH_ROOM = 'room-alpha';
const ARMOUR_FLAG = 'flag-alpha';
const GATE_FLAG = 'flag-gate';

interface TargetedUseRow {
  readonly targetId: string;
  readonly roomId: string;
  readonly requires?: readonly string[];
  readonly effects: readonly Record<string, unknown>[];
}

const TARGETED_ROW: TargetedUseRow = {
  targetId: TARGET_ID,
  roomId: MATCH_ROOM,
  requires: [GATE_FLAG],
  effects: [{ kind: 'set-flag', flag: ARMOUR_FLAG, value: true }],
};

function targetedUsesOf(
  entry: Record<string, unknown> | undefined,
): readonly TargetedUseRow[] | undefined {
  const candidate: unknown = entry;
  if (typeof candidate !== 'object' || candidate === null) return undefined;
  const raw: unknown = (candidate as Record<string, unknown>)['targetedUses'];
  return Array.isArray(raw) ? (raw as readonly TargetedUseRow[]) : undefined;
}

function baseItem(id: string): Record<string, unknown> {
  return {
    id,
    name: id === TOOL_ID ? 'Synthetic tool' : 'Synthetic plain item',
    aliases: [id === TOOL_ID ? 'tool' : 'plain'],
    portable: true,
    description: `A synthetic ${id}.`,
    initialRoom: MATCH_ROOM,
  };
}

function cleanParsedSet() {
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
        { ...baseItem(TOOL_ID), targetedUses: [TARGETED_ROW] },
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
          isActive: { kind: 'flag-set', flag: GATE_FLAG },
          responses: ['A synthetic reply.'],
          strategy: { kind: 'once' },
          effects: [{ kind: 'set-flag', flag: GATE_FLAG, value: true }],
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

function generatedItems(text: string): readonly Record<string, unknown>[] {
  const match =
    /export const items: readonly ItemDefinition\[\] = (\[[\s\S]*\]);/u.exec(
      text,
    );
  expect(match, 'items.ts must emit an ItemDefinition array').not.toBeNull();
  if (match === null) throw new Error('items.ts did not emit an array.');
  return JSON.parse(match[1] ?? '[]') as readonly Record<string, unknown>[];
}

describe('targeted-use generation (TUF-05)', () => {
  it('TUF-05: the generated item carries targetId, roomId, requires and the set-flag effect; a plain item omits the field', async () => {
    const { generateContent } = await loadGenerator();
    const result = generateContent(cleanParsedSet());

    expect(result.findings, 'the synthetic card set must be clean').toEqual([]);
    expect(result.ok).toBe(true);

    const itemsText = generatedFile(result.files, ITEMS_OUT);
    const items = generatedItems(itemsText);
    const tool = items.find((entry) => entry['id'] === TOOL_ID);
    const plain = items.find((entry) => entry['id'] === PLAIN_ID);

    expect(tool).toBeDefined();
    expect(plain).toBeDefined();
    expect(targetedUsesOf(tool)).toEqual([TARGETED_ROW]);
    expect(targetedUsesOf(plain)).toBeUndefined();
    expect(Object.keys(plain ?? {})).not.toContain('targetedUses');
    expect(items).toEqual([
      {
        ...baseItem(TOOL_ID),
        aliases: [{ name: 'tool', scope: { kind: 'world' } }],
        areaId: `area-${AREA_ID}`,
        targetedUses: [TARGETED_ROW],
      },
      {
        ...baseItem(PLAIN_ID),
        aliases: [{ name: 'plain', scope: { kind: 'world' } }],
        areaId: `area-${AREA_ID}`,
      },
    ]);
    expect(
      itemsText,
      'the generic mapping must not introduce any specific authored name',
    ).not.toMatch(
      /switchyard|assistance|ward|binary-hall|nibble|register-cache/iu,
    );
  });
});
