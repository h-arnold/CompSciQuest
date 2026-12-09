// RS-07: the scenery migration is complete (scoped-names-and-variants.md §5,
// D2, §7; application-and-ui.md §3.2, §5.2, §6.2; content-toolchain.md §5).
// Runtime scenery comes from RoomDefinition.scenery only: the code-owned
// SCENERY table, Scenery.ts and SectionLights.ts are deleted and nothing reads
// them. The generated bundle is the committed catalogue; every other fixture is
// an in-memory literal. No browser storage, wall clock, Math.random or network
// is read.
import { describe, expect, it } from 'vitest';
import type { SceneryDefinition } from '../../src/content/SceneryDefinition';
import {
  describeScenery,
  resolveScenery,
  sceneryInRoom,
} from '../../src/core/commands/InteractionRules';
import { selectText } from '../../src/core/rules/TextSelection';
import { authoredBundle, authoredState } from '../fixtures/authored';
import { makeBundle } from '../fixtures/persistence';
import { sceneryContext, sceneryState } from '../fixtures/scenery';
import { expectSeamDeleted } from '../fixtures/seams';

describe('runtime scenery comes from room cards only (RS-07)', () => {
  // room-arrival is where the code-owned table still declares the arrival
  // register, so only that table can answer for a bundle with no room scenery.
  it('RS-07: a bundle whose rooms declare no scenery lists no scenery in the legacy table room', () => {
    const bundle = makeBundle();

    expect(sceneryInRoom(bundle, 'room-arrival')).toEqual([]);
  });

  it('RS-07: resolveScenery finds no name when only the code-owned table could supply it', () => {
    const bundle = makeBundle();
    const state = sceneryState('room-arrival');

    expect(resolveScenery('register', state, bundle)).toBeUndefined();
  });
});

interface MigratedScenery {
  readonly id: string;
  readonly roomId: string;
}

// The nine legacy entries after the content migration, each on its owning
// room card (plan §5).
const MIGRATED_SCENERY: readonly MigratedScenery[] = [
  { id: 'scenery-arrival-register', roomId: 'room-arrival' },
  { id: 'scenery-shade-cards', roomId: 'room-threading-order' },
  { id: 'scenery-step-hangers', roomId: 'room-threading-order' },
  { id: 'scenery-intake-bell', roomId: 'room-bobbin-window' },
  { id: 'scenery-plate-frame', roomId: 'room-colour-court' },
  { id: 'scenery-section-lights', roomId: 'room-warp-walk' },
  { id: 'scenery-case-rail', roomId: 'room-colour-court' },
  { id: 'scenery-whist-table', roomId: 'room-endless-selvedge' },
  { id: 'scenery-exit-frame', roomId: 'room-endless-selvedge' },
];

function cardScenery(id: string, roomId: string): SceneryDefinition {
  const entry = authoredBundle.rooms
    .getById(roomId)
    ?.scenery?.find((candidate) => candidate.id === id);
  if (entry === undefined) {
    throw new Error(`${id} is not declared on ${roomId}'s card`);
  }
  return entry;
}

describe('the migrated scenery lives on the room cards (RS-07)', () => {
  it.each(MIGRATED_SCENERY)(
    'RS-07: $id is declared on $roomId and describeScenery reads the card',
    ({ id, roomId }) => {
      const context = sceneryContext({
        bundle: authoredBundle,
        state: authoredState({ roomId }),
      });

      expect(
        sceneryInRoom(authoredBundle, roomId).map((entry) => entry.id),
      ).toContain(id);
      expect(describeScenery(context, id)).toBe(
        selectText(cardScenery(id, roomId).description, context),
      );
    },
  );
});

interface SectionLightCase {
  readonly name: string;
  readonly flags: Readonly<Record<string, boolean>>;
  readonly text: string;
}

// Expected text is derived by hand from the light rules (five independent
// repairs, END naming its wicks), not copied from the card, so a card variant
// that drifts from the retired code text fails here.
const SECTION_LIGHT_CASES: readonly SectionLightCase[] = [
  {
    name: 'all dark',
    flags: {},
    text: 'All four are dark. The glass sections wait for the loom to be put right.',
  },
  {
    name: 'one section lit',
    flags: { 'threading-ordered': true },
    text: 'ORDER burns steady. COLOURS, COUNTS, END remains dark.',
  },
  {
    name: 'one wick only',
    flags: { 'condition-plate-set': true },
    text: 'END holds only one wick. ORDER, COLOURS, COUNTS, END remains dark.',
  },
  {
    name: 'both wicks',
    flags: { 'condition-plate-set': true, 'rogue-thread-filed': true },
    text: 'END burns with both wicks, the first wick and the second wick. ORDER, COLOURS, COUNTS remains dark.',
  },
  {
    name: 'all five set',
    flags: {
      'threading-ordered': true,
      'colours-lifted': true,
      'weft-counted': true,
      'condition-plate-set': true,
      'rogue-thread-filed': true,
    },
    text: 'ORDER burns steady, COLOURS burns steady, COUNTS burns steady, END burns with both wicks, the first wick and the second wick.',
  },
];

describe('section lights read from the card, not SectionLights.ts (RS-07)', () => {
  it.each(SECTION_LIGHT_CASES)(
    'RS-07: section lights with $name match the retired code text',
    ({ flags, text }) => {
      const context = sceneryContext({
        bundle: authoredBundle,
        state: authoredState({
          roomId: 'room-warp-walk',
          flags: { ...flags },
        }),
      });

      expect(describeScenery(context, 'scenery-section-lights')).toBe(text);
    },
  );
});

const DELETED_SCENERY_MODULES: readonly {
  readonly specifier: string;
  readonly reason: string;
}[] = [
  {
    specifier: '../../src/core/commands/Scenery',
    reason: 'plan §5: the code-owned SCENERY table is deleted',
  },
  {
    specifier: '../../src/core/commands/SectionLights',
    reason: 'plan D2/§5: the section-lights text lives on the room card',
  },
];

describe('the code-owned scenery modules are deleted (RS-07)', () => {
  it.each(DELETED_SCENERY_MODULES)(
    'RS-07: $specifier is deleted',
    async ({ specifier, reason }) => {
      await expectSeamDeleted(specifier, reason);
    },
  );

  it('RS-07 GUARD: a module that throws while evaluating is not accepted as deleted', async () => {
    await expect(
      expectSeamDeleted(
        '../../tests/fixtures/throwingSeam',
        'guard: only a resolution error proves deletion',
      ),
    ).rejects.toThrow(/must reject because it no longer resolves/u);
  });
});
