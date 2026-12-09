// NS-11/NS-12/NS-13/NAME-SCOPE-05/ROOM-SCENERY-04: one scope-aware alias rule
// shared by the authoring content-ids gate and the boot mirror
// (docs/feature-plans/scoped-names-and-variants.md §6, D3). Both consumers are
// asserted side by side so authoring and boot cannot drift.
// In-memory card and bundle literals only: no authored YAML is read and no real
// storage, clock, random source or network is touched.
import { describe, expect, it } from 'vitest';
import type { ActorDefinition } from '../../src/content/ActorDefinition';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import {
  COVERAGE_TOPIC_IDS,
  loadValidator,
  makeActor,
  makeBundle,
  makeItem,
  withActors,
  withAreas,
  withItems,
} from '../fixtures/content';
import {
  NPCS_PATH,
  ROOMS_PATH,
  loadAdapt,
  loadValidation,
  parsedCard,
  parsedSet,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';
import type { ScopedAliasLike } from '../fixtures/nameScoping';

const HALL = 'room-stub-start';
const NORTH = 'room-stub-north';

const world = (name: string): ScopedAliasLike => ({
  name,
  scope: { kind: 'world' },
});
const inRoom = (name: string, ...roomIds: string[]): ScopedAliasLike => ({
  name,
  scope: { kind: 'room', roomIds },
});

// ---------------------------------------------------------------------------
// Authoring gate: validateCards over a ParsedCardSet.
// ---------------------------------------------------------------------------

function itemCard(
  items: readonly Record<string, unknown>[],
): ReturnType<typeof parsedCard> {
  return parsedCard(ROOMS_PATH, { kind: 'area', items });
}

function npcCard(
  actors: readonly Record<string, unknown>[],
): ReturnType<typeof parsedCard> {
  return parsedCard(NPCS_PATH, { kind: 'npc', actors });
}

function itemEntry(
  id: string,
  aliases: readonly unknown[],
): Record<string, unknown> {
  return {
    id,
    name: id,
    aliases,
    portable: true,
    description: `${id} description.`,
    initialRoom: HALL,
  };
}

function actorEntry(
  id: string,
  aliases: readonly unknown[],
): Record<string, unknown> {
  return { id, aliases, initialStateId: 'actorstate-idle' };
}

async function gateAliasLines(
  cards: ParsedCardSet,
): Promise<readonly string[]> {
  const { validateCards } = await loadValidation();
  return aliasLines(
    validateCards(cards, { coverageTopicIds: COVERAGE_TOPIC_IDS }).map(
      (finding) => finding.message,
    ),
  );
}

// ---------------------------------------------------------------------------
// Boot mirror: validateContent over a ContentBundle. The result is normalised
// so a future levelled problem (`{ level, message }`, GAP-TC-04) reads the same
// as today's plain strings without weakening the assertion.
// ---------------------------------------------------------------------------

function messageOf(problem: unknown): string {
  if (typeof problem === 'string') return problem;
  if (typeof problem === 'object' && problem !== null && 'message' in problem) {
    const message = (problem as { readonly message: unknown }).message;
    if (typeof message === 'string') return message;
  }
  return String(problem);
}

function aliasLines(messages: readonly string[]): readonly string[] {
  return [
    ...new Set(messages.filter((message) => /alias/iu.test(message))),
  ].toSorted((left, right) => left.localeCompare(right));
}

async function bootAliasLines(
  bundle: ContentBundle,
): Promise<readonly string[]> {
  type BootValidate = (
    bundle: ContentBundle,
    coverage?: readonly string[],
  ) => readonly unknown[];
  const validate = (await loadValidator()) as unknown as BootValidate;
  return aliasLines(
    validate(bundle, COVERAGE_TOPIC_IDS).map((problem) => messageOf(problem)),
  );
}

function bootItem(
  id: string,
  aliases: readonly ScopedAliasLike[],
  areaId?: string,
): ItemDefinition {
  return {
    ...makeItem({ id, name: id, aliases }),
    ...(areaId !== undefined && { areaId }),
  };
}

function bootActor(
  id: string,
  aliases: readonly ScopedAliasLike[],
  areaId?: string,
): ActorDefinition {
  return {
    ...makeActor({ id, aliases }),
    ...(areaId !== undefined && { areaId }),
  };
}

function hasDuplicateLine(lines: readonly string[], name: string): boolean {
  return lines.some(
    (line) => /duplicate|equivalent/iu.test(line) && line.includes(name),
  );
}

describe('NS-11: same-owner same-scope repeats fail, cross-scope repeats do not', () => {
  it('NS-11: one owner repeating a name in one scope fails, two scopes are allowed', async () => {
    const repeatedActor = actorEntry('npc-token', [
      world('token'),
      world('token'),
    ]);
    const repeated = parsedSet(npcCard([repeatedActor]));
    const repeatedLines = await gateAliasLines(repeated);
    expect(hasDuplicateLine(repeatedLines, 'token')).toBe(true);

    const crossScopeActor = actorEntry('npc-token', [
      world('token'),
      inRoom('token', HALL),
    ]);
    const crossScope = parsedSet(npcCard([crossScopeActor]));
    const crossScopeLines = await gateAliasLines(crossScope);
    expect(
      crossScopeLines.filter((line) => /duplicate|equivalent/iu.test(line)),
      'the same name in two scopes is not a duplicate',
    ).toEqual([]);

    const repeatedBootActor = bootActor('npc-token', [
      world('token'),
      world('token'),
    ]);
    const repeatedBoot = withActors(makeBundle(), [repeatedBootActor]);
    const repeatedBootLines = await bootAliasLines(repeatedBoot);
    expect(hasDuplicateLine(repeatedBootLines, 'token')).toBe(true);

    const crossScopeBootActor = bootActor('npc-token', [
      world('token'),
      inRoom('token', HALL),
    ]);
    const crossScopeBoot = withActors(makeBundle(), [crossScopeBootActor]);
    const crossScopeBootLines = await bootAliasLines(crossScopeBoot);
    expect(
      crossScopeBootLines.filter((line) => /duplicate|equivalent/iu.test(line)),
    ).toEqual([]);
  });
});

describe('NS-12: world-scope names stay globally unique', () => {
  it('NS-12: two owners declaring the same world-scope name fail at the gate and at boot', async () => {
    const sharedItem = itemEntry('item-a', [world('shared')]);
    const sharedActor = actorEntry('npc-b', [world('shared')]);
    const cards = parsedSet(itemCard([sharedItem]), npcCard([sharedActor]));
    const gateLines = await gateAliasLines(cards);
    expect(hasDuplicateLine(gateLines, 'shared')).toBe(true);

    const sharedBootItem = bootItem('item-a', [world('shared')]);
    const sharedBootActor = bootActor('npc-b', [world('shared')]);
    const bundle = withActors(withItems(makeBundle(), [sharedBootItem]), [
      sharedBootActor,
    ]);
    const bootLines = await bootAliasLines(bundle);
    expect(hasDuplicateLine(bootLines, 'shared')).toBe(true);
  });
});

describe('NS-13: equivalence is checked within one scope', () => {
  const cases: readonly {
    readonly label: string;
    readonly first: ScopedAliasLike;
    readonly second: ScopedAliasLike;
    readonly needle: string;
  }[] = [
    {
      label: 'lens and lenses',
      first: world('lens'),
      second: world('lenses'),
      needle: 'lens',
    },
    {
      label: 'warden and the warden',
      first: world('warden'),
      second: world('the warden'),
      needle: 'warden',
    },
  ];

  it.each(cases)(
    'NS-13: $label in one scope fail as equivalent',
    async ({ first, second, needle }) => {
      const gateItem = itemEntry('item-name', [first]);
      const gateActor = actorEntry('npc-name', [second]);
      const cards = parsedSet(itemCard([gateItem]), npcCard([gateActor]));
      const gateLines = await gateAliasLines(cards);
      expect(
        gateLines.some(
          (line) => /equivalent/iu.test(line) && line.includes(needle),
        ),
      ).toBe(true);

      const bootEntryItem = bootItem('item-name', [first]);
      const bootEntryActor = bootActor('npc-name', [second]);
      const bundle = withActors(withItems(makeBundle(), [bootEntryItem]), [
        bootEntryActor,
      ]);
      const bootLines = await bootAliasLines(bundle);
      expect(
        bootLines.some(
          (line) => /equivalent/iu.test(line) && line.includes(needle),
        ),
      ).toBe(true);
    },
  );
});

describe('NAME-SCOPE-05: scope decides which names collide', () => {
  it('NAME-SCOPE-05: equivalent names in one scope are rejected, the same name in two rooms is accepted', async () => {
    const lensItem = itemEntry('item-lens', [inRoom('lens', HALL)]);
    const lensesActor = actorEntry('npc-lenses', [inRoom('lenses', HALL)]);
    const equivalent = parsedSet(itemCard([lensItem]), npcCard([lensesActor]));
    const equivalentLines = await gateAliasLines(equivalent);
    expect(
      equivalentLines.some(
        (line) => /equivalent/iu.test(line) && line.includes('lens'),
      ),
    ).toBe(true);

    const witchItem = itemEntry('item-witch', [inRoom('witch', HALL)]);
    const witchActor = actorEntry('npc-witch', [inRoom('witch', NORTH)]);
    const twoRooms = parsedSet(itemCard([witchItem]), npcCard([witchActor]));
    const twoRoomLines = await gateAliasLines(twoRooms);
    expect(
      twoRoomLines.filter((line) => line.includes('witch')),
      'the same name in two rooms is accepted',
    ).toEqual([]);

    const witchBootItem = bootItem('item-witch', [inRoom('witch', HALL)]);
    const witchBootActor = bootActor('npc-witch', [inRoom('witch', NORTH)]);
    const twoRoomsBoot = withActors(withItems(makeBundle(), [witchBootItem]), [
      witchBootActor,
    ]);
    const twoRoomsBootLines = await bootAliasLines(twoRoomsBoot);
    expect(twoRoomsBootLines.filter((line) => line.includes('witch'))).toEqual(
      [],
    );
  });

  it('NAME-SCOPE-05: the same area-scoped name in two areas is accepted', async () => {
    const base = makeBundle();
    const extendedAreas = withAreas(base, [
      ...base.areas.all,
      {
        id: 'area-other',
        worldId: 'world-stub',
        name: 'Other area',
        roomIds: [NORTH],
        startRoomId: NORTH,
        lives: 3,
      },
    ]);
    const signalItem = bootItem(
      'item-signal',
      [{ name: 'signal', scope: { kind: 'area' } }],
      'area-stub',
    );
    const signalActor = bootActor(
      'npc-signal',
      [{ name: 'signal', scope: { kind: 'area' } }],
      'area-other',
    );
    const bundle = withActors(withItems(extendedAreas, [signalItem]), [
      signalActor,
    ]);

    const signalLines = await bootAliasLines(bundle);
    expect(
      signalLines.filter((line) => line.includes('signal')),
      'area scope is the declaring area, so the two entries are in different scopes',
    ).toEqual([]);
  });

  it('NAME-SCOPE-05: the gate and the boot mirror report the same problems for one card set', async () => {
    const lensItem = itemEntry('item-lens', [world('lens')]);
    const lensesActor = actorEntry('npc-lenses', [world('lenses')]);
    const cards = parsedSet(itemCard([lensItem]), npcCard([lensesActor]));

    const lensBootItem = bootItem('item-lens', [world('lens')]);
    const lensesBootActor = bootActor('npc-lenses', [world('lenses')]);
    const bundle = withActors(withItems(makeBundle(), [lensBootItem]), [
      lensesBootActor,
    ]);

    const gateLines = await gateAliasLines(cards);
    const bootLines = await bootAliasLines(bundle);
    expect(gateLines).toEqual(bootLines);
  });

  it('ROOM-SCENERY-04: the gate and the boot mirror report the same scenery alias problems', async () => {
    // One room declaring two scenery entries: the first alias is article-led
    // and equivalent to the second, so the shared rule owns both messages.
    const cards = parsedSet(
      parsedCard(ROOMS_PATH, {
        kind: 'area',
        rooms: [
          {
            id: HALL,
            title: 'Binary Hall',
            description: 'A hall of type bins.',
            exits: [],
            entryEffects: [],
            score: 0,
            scenery: [
              {
                id: 'scenery-alpha-lens',
                aliases: ['the lens'],
                description: 'A brass lens.',
              },
              {
                id: 'scenery-alpha-lenses',
                aliases: ['lenses'],
                description: 'A tray of lenses.',
              },
            ],
          },
        ],
      }),
    );
    const { bundleOf } = await loadAdapt();

    const gateLines = await gateAliasLines(cards);
    const bootLines = await bootAliasLines(bundleOf(cards));

    expect(
      gateLines.length,
      'the scenery alias problems must be reported at all',
    ).toBeGreaterThan(0);
    const reported = gateLines.join('\n');
    expect(reported).toMatch(/leading article/iu);
    expect(reported).toMatch(/equivalent/iu);
    expect(gateLines).toEqual(bootLines);
  });
});
