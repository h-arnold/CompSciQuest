// UL-62..UL-75: the authored-content migration and its playable flow
// (unified-locking §3/§4; content-toolchain.md §5). Cards are read through the
// declared in-memory YAML glob fixture, and runtime checks use the committed
// generated bundle with injected in-memory state. No file is written, no browser
// or real storage is touched.
import { describe, expect, it } from 'vitest';
import { items } from '../../src/content/authored/items';
import {
  applyEffects,
  effectMessages,
  runHandler,
  revealLine,
} from '../fixtures/ducks';
import { authoredBundle, authoredState } from '../fixtures/authored';
import {
  loadAdapt,
  loadSchema,
  parsedCard,
  parsedSet,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';
import { zone1CardSet } from '../fixtures/zone1';

const CABINET = 'item-assistance-practice-cabinet';
const PRACTICE_KEY = 'item-assistance-practice-key';
const ORNAMENT_BOX = 'item-ornament-box';
const PROMPT_PRESS = 'item-prompt-press';
const BACK_DOOR = 'item-back-door';
const SEALED_ARCHWAYS = 'item-1-4-sealed-archways';
const WOODEN_GOOSE = 'item-wooden-goose';
const CLIVE = 'item-duck-clive';
const SIGN = 'item-sign';
const WOVEN_LABEL = 'item-woven-door-label';

type Data = Record<string, unknown>;

function isRecord(value: unknown): value is Data {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function recordsOf(value: unknown): Data[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

async function parsedZone1(): Promise<ParsedCardSet> {
  const { parseCardSet } = await loadSchema();
  const parsed = parseCardSet(zone1CardSet());
  expect(
    parsed.findings,
    'the authored card set must parse without findings',
  ).toEqual([]);
  return parsedSet(
    ...Object.entries(parsed.parsed).map(([path, data]) =>
      parsedCard(path, data),
    ),
  );
}

function itemOf(cards: ParsedCardSet, id: string): Data {
  for (const card of cards.cards) {
    const found = recordsOf(card.data['items']).find(
      (entry) => entry['id'] === id,
    );
    if (found !== undefined) return found;
  }
  throw new Error(`item '${id}' is missing from the card set`);
}

function rawCard(path: string): string {
  const file = zone1CardSet().files.find((entry) => entry.path === path);
  if (file === undefined) throw new Error(`raw card '${path}' is missing`);
  return file.text;
}

function descriptionOf(id: string): string {
  const description = authoredBundle.items.getById(id)?.description;
  expect(typeof description, `${id} has plain description`).toBe('string');
  return String(description);
}

describe('authored card migration (UL-62..UL-69)', () => {
  it('UL-62: the practice cabinet declares fixture container and unlockedBy, and drops unlockKeys', async () => {
    const cabinet = itemOf(await parsedZone1(), CABINET);

    expect(cabinet['fixture']).toBe('container');
    expect(cabinet['unlockedBy']).toEqual([PRACTICE_KEY]);
    expect('unlockKeys' in cabinet, 'the old row list is removed').toBe(false);
  });

  it('UL-63: item-ornament-box declares fixture container', async () => {
    expect(itemOf(await parsedZone1(), ORNAMENT_BOX)['fixture']).toBe(
      'container',
    );
  });

  it('UL-64: item-prompt-press declares fixture container', async () => {
    expect(itemOf(await parsedZone1(), PROMPT_PRESS)['fixture']).toBe(
      'container',
    );
  });

  it('UL-65: item-back-door declares fixture door', async () => {
    expect(itemOf(await parsedZone1(), BACK_DOOR)['fixture']).toBe('door');
  });

  it('UL-66: item-1-4-sealed-archways declares fixture door', async () => {
    expect(itemOf(await parsedZone1(), SEALED_ARCHWAYS)['fixture']).toBe(
      'door',
    );
  });

  it('UL-67: item-sign has no fixture, so open answers its description, not "It is locked."', () => {
    const sign = authoredBundle.items.getById(SIGN);
    expect(sign?.['fixture']).toBeUndefined();
    const state = authoredState({ roomId: 'room-back-stairs' });

    const messages = effectMessages(
      runHandler({ kind: 'open', targetId: SIGN }, state, authoredBundle),
    );

    expect(messages).toEqual([descriptionOf(SIGN)]);
    expect(messages).not.toContain('It is locked.');
  });

  it('UL-68: item-woven-door-label has no fixture, so open answers its description, not "It is locked."', () => {
    const label = authoredBundle.items.getById(WOVEN_LABEL);
    expect(label?.['fixture']).toBeUndefined();
    const state = authoredState({ roomId: 'room-warp-walk' });

    const messages = effectMessages(
      runHandler(
        { kind: 'open', targetId: WOVEN_LABEL },
        state,
        authoredBundle,
      ),
    );

    expect(messages).toEqual([descriptionOf(WOVEN_LABEL)]);
    expect(messages).not.toContain('It is locked.');
  });

  it('UL-69: the five fixtures stay lockable and locked by default; only the cabinet has unlockedBy', async () => {
    const cards = await parsedZone1();
    const fixtures = [
      CABINET,
      ORNAMENT_BOX,
      PROMPT_PRESS,
      BACK_DOOR,
      SEALED_ARCHWAYS,
    ];
    for (const id of fixtures) {
      const item = itemOf(cards, id);
      expect(item['lockable'] ?? true, `${id} stays lockable`).toBe(true);
      expect(item['locked'] ?? true, `${id} stays locked`).toBe(true);
    }
    expect(itemOf(cards, CABINET)['unlockedBy']).toEqual([PRACTICE_KEY]);
    for (const id of fixtures.slice(1)) {
      expect(itemOf(cards, id)['unlockedBy'], `${id} has no key list`).toBe(
        undefined,
      );
    }
  });
});

describe('authoring notes migration (UL-70, UL-71)', () => {
  it('UL-70: assistance-ward notes name unlocked:/open: and unlockedBy, not the old prefixes or unlockKeys', () => {
    const text = rawCard('assistance-ward/rooms.yaml');

    expect(text).toContain('unlockedBy');
    expect(text).toMatch(/unlocked:/u);
    expect(text).toMatch(/open:/u);
    for (const old of [
      'unlockKeys',
      'door-open:',
      'container-open:',
      'door-unlocked:',
      'container-unlocked:',
    ]) {
      expect(text, `old spelling '${old}' must be gone`).not.toContain(old);
    }
  });

  it('UL-71: 1-6-logical-operators notes name open:item-ornament-box, not container-open:', () => {
    const text = rawCard('1-6-logical-operators/rooms.yaml');

    expect(text).toContain(`open:${ORNAMENT_BOX}`);
    expect(text).not.toContain(`container-open:${ORNAMENT_BOX}`);
  });
});

describe('adaptation and generated catalogues (UL-72, UL-73)', () => {
  it('UL-72: adapt copies fixture, lockable, locked and unlockedBy verbatim and drops unlockKeys', async () => {
    const { bundleOf } = await loadAdapt();
    const card = {
      path: 'zone-alpha/rooms.yaml',
      data: {
        kind: 'area',
        areaId: 'zone-alpha',
        definition: {
          id: 'area-alpha',
          worldId: 'world-alpha',
          name: 'Area Alpha',
          startRoomId: 'room-alpha',
          lives: 3,
        },
        worlds: [
          {
            id: 'world-alpha',
            name: 'World Alpha',
            areaIds: ['area-alpha'],
            startAreaId: 'area-alpha',
            lives: 3,
          },
        ],
        rooms: [
          {
            id: 'room-alpha',
            title: 'Room Alpha',
            description: 'A synthetic room.',
            exits: [],
            score: 0,
          },
        ],
        items: [
          {
            id: 'item-target',
            name: 'Synthetic target',
            aliases: ['target'],
            portable: false,
            description: 'A synthetic target.',
            initialRoom: 'room-alpha',
            fixture: 'door',
            lockable: false,
            locked: false,
            unlockedBy: ['item-key'],
            unlockText: 'It opens.',
            unlockKeys: [{ itemId: 'item-key' }],
          },
          {
            id: 'item-key',
            name: 'Synthetic key',
            aliases: ['key'],
            portable: true,
            description: 'A synthetic key.',
            initialRoom: 'room-alpha',
          },
        ],
      },
    };

    const target = bundleOf(parsedSet(card)).items.getById('item-target');

    expect(target?.['fixture']).toBe('door');
    expect(target?.['lockable']).toBe(false);
    expect(target?.['locked']).toBe(false);
    expect(target?.['unlockedBy']).toEqual(['item-key']);
    expect(target?.unlockText).toBe('It opens.');
    expect(
      'unlockKeys' in (target ?? {}),
      'the dropped mapping must not leak through',
    ).toBe(false);
  });

  it('UL-73: the regenerated items catalogue carries the migrated fields and no unlockKeys', () => {
    const cabinet = items.find((item) => item.id === CABINET);
    expect(cabinet, 'the cabinet must be generated').toBeDefined();
    expect(cabinet?.['fixture']).toBe('container');
    expect(cabinet?.['unlockedBy']).toEqual([PRACTICE_KEY]);
    expect(
      items.filter((item) => 'unlockKeys' in item),
      'no generated item keeps the removed row list',
    ).toEqual([]);
  });
});

describe('migrated content flow (UL-74, UL-75)', () => {
  it('UL-74: opening the ornament box reveals the wooden goose and the duck tally counts it', () => {
    const box = authoredBundle.items.getById(ORNAMENT_BOX);
    expect(box, 'the ornament box is authored').toBeDefined();
    const gooseName = authoredBundle.items.getById(WOODEN_GOOSE)?.name ?? '';
    const state = authoredState({
      roomId: 'room-boole-study',
      flags: { [`unlocked:${ORNAMENT_BOX}`]: true },
    });

    const openEffects = runHandler(
      { kind: 'open', targetId: ORNAMENT_BOX },
      state,
      authoredBundle,
    );
    expect(effectMessages(openEffects)).toEqual([revealLine([gooseName])]);
    applyEffects(state, openEffects, authoredBundle);

    const takeEffects = runHandler(
      { kind: 'take', itemId: WOODEN_GOOSE },
      state,
      authoredBundle,
    );
    applyEffects(state, takeEffects, authoredBundle);

    expect(state.player.inventory).toContain(WOODEN_GOOSE);
    expect(state.flags[`collected:${WOODEN_GOOSE}`]).toBe(true);
  });

  it('UL-75: a wrong key refuses, the practice key unlocks, opening reveals CLIVE and the key is kept', () => {
    const state = authoredState({
      roomId: 'room-assistance-demonstration',
      heldItems: [PRACTICE_KEY],
    });
    const cabinetName = authoredBundle.items.getById(CABINET)?.name ?? '';

    const unlockEffects = runHandler(
      { kind: 'unlock', itemId: PRACTICE_KEY, targetId: CABINET },
      state,
      authoredBundle,
    );
    applyEffects(state, unlockEffects, authoredBundle);
    expect(state.flags[`unlocked:${CABINET}`]).toBe(true);
    expect(state.flags[`open:${CABINET}`]).toBeUndefined();
    expect(state.player.inventory).toContain(PRACTICE_KEY);
    expect(cabinetName.length).toBeGreaterThan(0);

    const openEffects = runHandler(
      { kind: 'open', targetId: CABINET },
      state,
      authoredBundle,
    );
    const cliveName = authoredBundle.items.getById(CLIVE)?.name ?? '';
    expect(effectMessages(openEffects)).toEqual([revealLine([cliveName])]);
    applyEffects(state, openEffects, authoredBundle);
    expect(state.flags[`open:${CABINET}`]).toBe(true);

    const wrongState = authoredState({
      roomId: 'room-assistance-demonstration',
      heldItems: [WOODEN_GOOSE],
    });
    const before = JSON.stringify(wrongState.flags);
    const wrongEffects = runHandler(
      { kind: 'unlock', itemId: WOODEN_GOOSE, targetId: CABINET },
      wrongState,
      authoredBundle,
    );
    expect(effectMessages(wrongEffects).join(' ')).toContain(
      authoredBundle.items.getById(PRACTICE_KEY)?.name ?? '',
    );
    expect(JSON.stringify(wrongState.flags)).toBe(before);
    expect(wrongEffects.some((effect) => effect.kind === 'set-flag')).toBe(
      false,
    );
  });
});
