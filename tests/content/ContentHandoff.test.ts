// Red tests for the generated-bundle handoff. CT-HAND-02 asserts that the
// toolchain and boot share src/content/validateContent.ts instead of defining a
// second validator; CT-HAND-03 supplies a deterministic bundle by injection.
import { describe, expect, it } from 'vitest';
import gameStateSource from '../../src/core/GameState.ts?raw';
import indexSource from '../../src/content/index.ts?raw';
import type { ContentBundle } from '../../src/content/ContentBundle';
import { parseCardSet } from '../../tools/content/schema.ts';
import {
  COVERAGE_TOPIC_IDS,
  loadValidator,
  makeActor,
  makeArea,
  makeItem,
  makeRoom,
  makeWorld,
  problemText,
  snapshot,
  withActors,
  withAreas,
  withItems,
  withRooms,
  withWorlds,
} from '../fixtures/content';
import {
  asRuntime,
  importModule,
  makeBundle,
  makeGameDependencies,
  loadGame,
  type RuntimeGameState,
} from '../fixtures/persistence';
import {
  AREA_ID,
  GATE_NAMES,
  NPCS_PATH,
  ROOMS_PATH,
  findingText,
  loadValidation,
  parsedCard,
  parsedSet,
  type Finding,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';
import { zone1CardSet, zone1DeclaredStart } from '../fixtures/zone1';

interface CreateInitial {
  (bundle?: ContentBundle): RuntimeGameState;
}

// storage-schema.md §3.3/§6: a fixture owner's key in state.rooms is the
// fixture item's ID, declared as another item's initialRoom. Derive it from
// the accepted cards so the expectation cannot drift to a hand-copied ID.
function declaredFixtureOwners(cards: ParsedCardSet): string[] {
  const items = cards.cards.flatMap((card) => {
    const entries = card.data['items'];
    return Array.isArray(entries)
      ? entries.filter(
          (entry): entry is Record<string, unknown> =>
            typeof entry === 'object' &&
            entry !== null &&
            !Array.isArray(entry),
        )
      : [];
  });
  const fixtures = new Set(
    items
      .filter((item) => item['portable'] === false)
      .map((item) => item['id'])
      .filter((id): id is string => typeof id === 'string'),
  );
  return [
    ...new Set(
      items
        .map((item) => item['initialRoom'])
        .filter(
          (id): id is string => typeof id === 'string' && fixtures.has(id),
        ),
    ),
  ];
}

// Findings are still data, not a printer: keep only the content-ids lines so a
// fragment fixture's other gate noise cannot hide an alias-identity result.
function contentIdsFindings(findings: readonly Finding[]): string {
  return findingText(findings.filter((entry) => entry.gate === 'content-ids'));
}

// One item alias and one actor alias, so equivalence is tested across owners
// of different kinds.
function aliasPair(itemAlias: string, actorAlias: string): ParsedCardSet {
  return parsedSet(
    parsedCard(ROOMS_PATH, {
      kind: 'area',
      items: [
        {
          id: 'item-card',
          aliases: [itemAlias],
          portable: true,
          initialRoom: 'room-binary-hall',
        },
      ],
    }),
    parsedCard(NPCS_PATH, {
      kind: 'npc',
      actors: [{ id: 'npc-cards', aliases: [actorAlias] }],
    }),
  );
}

describe('runtime handoff (application-and-ui.md §3.3)', () => {
  it('CT-HAND-01: loadContent assembles authored data and never parses YAML', async () => {
    expect(
      indexSource,
      'src/content/index.ts must assemble from src/content/authored/',
    ).toContain('./authored');
    expect(
      indexSource,
      'loadContent must not fall back to the stub bundle',
    ).not.toContain('stubBundle');
    expect(
      /yaml/u.test(indexSource),
      'the static runtime must not parse YAML',
    ).toBe(false);

    const { loadContent } = await importModule('../../src/content/index');
    expect(loadContent).toBeTypeOf('function');
    const bundle = (loadContent as () => ContentBundle)();
    const authoredRooms = await importModule(
      '../../src/content/authored/rooms',
    );
    const authoredAreas = await importModule(
      '../../src/content/authored/areas',
    );
    expect(
      bundle.rooms.all,
      'loadContent must return the committed authored rooms',
    ).toEqual(authoredRooms['rooms']);
    expect(bundle.areas.all).toEqual(authoredAreas['areas']);
  });

  it('CT-HAND-02: boot and the toolchain share the one canonical validator', async () => {
    const validate = await loadValidator();
    const { validateCards, GATE_IDS } = await loadValidation();

    expect(
      [...GATE_IDS],
      'the toolchain must run the same nine gates as the boot validator',
    ).toEqual([...GATE_NAMES]);

    const bundle = withActors(makeBundle(), [
      makeActor({ aliases: ['shared-alias'] }),
      makeActor({ id: 'npc-2', aliases: ['shared-alias'] }),
    ]);
    const before = snapshot(bundle);
    const bootProblems = validate(bundle, COVERAGE_TOPIC_IDS);
    expect(bootProblems.length).toBeGreaterThan(0);
    expect(problemText(bootProblems)).toContain('shared-alias');

    const cards = parsedSet(
      parsedCard(`${AREA_ID}/npcs.yaml`, {
        kind: 'npc',
        actors: [
          { id: 'npc-1', aliases: ['shared-alias'] },
          { id: 'npc-2', aliases: ['shared-alias'] },
        ],
      }),
    );
    const toolFindings = validateCards(cards, {
      coverageTopicIds: COVERAGE_TOPIC_IDS,
    });
    expect(
      findingText(toolFindings),
      'the toolchain must report the same defect, so authoring and boot cannot drift',
    ).toContain('shared-alias');
    expect(snapshot(bundle)).toBe(before);

    // C-02: the identity rule is shared too, not just exact repeats. A
    // plural-equivalent pair and an article-led alias must be reported by
    // boot and by the toolchain with the same outcome.
    const pluralBundle = withActors(makeBundle(), [
      makeActor({ id: 'npc-1', aliases: ['card'] }),
      makeActor({ id: 'npc-2', aliases: ['cards'] }),
    ]);
    const pluralBefore = snapshot(pluralBundle);
    expect(
      problemText(validate(pluralBundle, COVERAGE_TOPIC_IDS)),
      'boot must report a plural-equivalent alias pair',
    ).toContain('card');
    const pluralFindings = validateCards(
      parsedSet(
        parsedCard(NPCS_PATH, {
          kind: 'npc',
          actors: [
            { id: 'npc-1', aliases: ['card'] },
            { id: 'npc-2', aliases: ['cards'] },
          ],
        }),
      ),
      { coverageTopicIds: COVERAGE_TOPIC_IDS },
    );
    expect(
      findingText(pluralFindings),
      'authoring must report the same plural-equivalent alias pair',
    ).toContain('card');
    expect(snapshot(pluralBundle)).toBe(pluralBefore);

    const articleBundle = withActors(makeBundle(), [
      makeActor({ id: 'npc-dot', aliases: ['the dot'] }),
    ]);
    const articleBefore = snapshot(articleBundle);
    expect(
      problemText(validate(articleBundle, COVERAGE_TOPIC_IDS)),
      'boot must report an article-led alias: the command seam strips it, so it can never match as written',
    ).toContain('the dot');
    const articleFindings = validateCards(
      parsedSet(
        parsedCard(NPCS_PATH, {
          kind: 'npc',
          actors: [{ id: 'npc-dot', aliases: ['the dot'] }],
        }),
      ),
      { coverageTopicIds: COVERAGE_TOPIC_IDS },
    );
    expect(
      findingText(articleFindings),
      'authoring must report the same article-led alias',
    ).toContain('the dot');
    expect(snapshot(articleBundle)).toBe(articleBefore);
  });

  it('CT-HAND-03: Game.newGame resolves the authored start through the injected bundle', async () => {
    const world = makeWorld({
      id: 'world-test',
      areaIds: ['area-first', 'area-chosen'],
      startAreaId: 'area-chosen',
    });
    const first = makeArea({
      id: 'area-first',
      worldId: 'world-test',
      roomIds: ['room-first'],
      startRoomId: 'room-first',
    });
    const chosen = makeArea({
      id: 'area-chosen',
      worldId: 'world-test',
      roomIds: ['room-chosen'],
      startRoomId: 'room-chosen',
    });
    const roomFirst = makeRoom({ id: 'room-first', exits: [] });
    const roomChosen = makeRoom({ id: 'room-chosen', exits: [] });
    const item = makeItem({ id: 'item-in-chosen', initialRoom: 'room-chosen' });
    let bundle = withWorlds(makeBundle(), [world]);
    bundle = withAreas(bundle, [first, chosen]);
    bundle = withRooms(bundle, [roomFirst, roomChosen]);
    bundle = withItems(bundle, [item]);
    const expected = {
      worldId: 'world-test',
      areaId: 'area-chosen',
      roomId: 'room-chosen',
    };

    const module = await importModule('../../src/core/GameState');
    expect(
      module['createInitial'],
      'createInitial must accept the injected bundle (application-and-ui.md §3.3)',
    ).toBeTypeOf('function');
    const createInitial = module['createInitial'] as CreateInitial;
    const dto = asRuntime(createInitial(bundle)).toDto();
    expect(
      dto.player.position,
      'the start is chosen by startAreaId then startRoomId, not by array position',
    ).toEqual(expected);
    expect(dto.rooms['room-chosen']?.inventory).toContain('item-in-chosen');

    const game = await loadGame(makeGameDependencies({ bundle }));
    game.newGame();
    expect(game.getViewData().position).toEqual(expected);
  });

  it('CT-HAND-06: createInitial() defaults to the generated bundle and its declared start', async () => {
    const parsed = parseCardSet(zone1CardSet());
    expect(
      parsed.findings,
      'the clean zone-1 card set must parse without findings',
    ).toEqual([]);
    const cards: ParsedCardSet = {
      cards: Object.entries(parsed.parsed).map(([path, data]) => ({
        path,
        data,
      })),
    };
    const declared = zone1DeclaredStart(cards);
    expect(
      gameStateSource,
      'createInitial must default to loadContent(), never the retired stub',
    ).not.toContain(['content', 'stub'].join('/'));

    const module = await importModule('../../src/core/GameState');
    expect(
      module['createInitial'],
      'createInitial must stay exported (application-and-ui.md §3.3)',
    ).toBeTypeOf('function');
    const createInitial = module['createInitial'] as CreateInitial;

    const state = asRuntime(createInitial()).toDto();
    expect(
      state.player.position,
      'the default start follows world.startAreaId then area.startRoomId',
    ).toEqual({
      worldId: declared.worldId,
      areaId: declared.areaId,
      roomId: declared.roomId,
    });
    const actualRoomIds = Object.keys(state.rooms);
    actualRoomIds.sort((left: string, right: string): number =>
      left < right ? -1 : Number(left > right),
    );
    const expectedRoomIds = [
      ...declared.roomIds,
      ...declaredFixtureOwners(cards),
    ];
    expectedRoomIds.sort((left: string, right: string): number =>
      left < right ? -1 : Number(left > right),
    );
    expect(
      actualRoomIds,
      'the room inventory comes from the same generated bundle',
    ).toEqual(expectedRoomIds);

    const injected = asRuntime(createInitial(makeBundle())).toDto();
    expect(
      injected.player.position,
      'the bundle parameter must remain injectable',
    ).toEqual({
      worldId: 'world-stub',
      areaId: 'area-stub',
      roomId: 'room-stub-start',
    });
  });
});

// parser-prose-surface.md §7: alias identity is shared by the authoring gate
// and the boot mirror. These live beside CT-HAND-02 because
// ContentGates.test.ts is already at the 600-line cap (AGENTS.md).
describe('alias identity (parser-prose-surface.md §7)', () => {
  it('C-01: an article-led alias or item name is a content-ids finding', async () => {
    const { validateCards } = await loadValidation();
    const cards = parsedSet(
      parsedCard(ROOMS_PATH, {
        kind: 'area',
        items: [
          {
            id: 'item-lantern',
            name: 'the lantern',
            aliases: ['lantern'],
            portable: true,
            initialRoom: 'room-binary-hall',
          },
        ],
      }),
      parsedCard(NPCS_PATH, {
        kind: 'npc',
        actors: [{ id: 'npc-dot', aliases: ['the dot'] }],
      }),
    );
    const before = JSON.stringify(cards);

    const findings = validateCards(cards);
    const contentIds = contentIdsFindings(findings).toLowerCase();
    expect(
      contentIds,
      'an item name must not begin with an article (parser-prose-surface.md §7)',
    ).toContain('the lantern');
    expect(
      contentIds,
      'an alias must not begin with an article (parser-prose-surface.md §7)',
    ).toContain('the dot');
    expect(JSON.stringify(cards), 'validation must not mutate the cards').toBe(
      before,
    );
  });

  it('C-03: symmetric plural-equivalent aliases across owners are content-ids findings', async () => {
    const { validateCards } = await loadValidation();

    const exact = validateCards(aliasPair('card', 'card'));
    expect(
      contentIdsFindings(exact).toLowerCase(),
      'exact repeats stay findings beside the symmetric rule',
    ).toContain('card');

    for (const [first, second] of [
      ['card', 'cards'],
      ['cards', 'card'],
    ] as const) {
      const findings = validateCards(aliasPair(first, second));
      expect(
        contentIdsFindings(findings).toLowerCase(),
        `'${first}' and '${second}' are plural-equivalent across owners, so the pair is a finding in either order`,
      ).toContain('card');
    }
  });

  it('C-04: head-noun-only alias overlap across owners is not a content-ids finding', async () => {
    const { validateCards } = await loadValidation();
    const cards = aliasPair('board', 'recovery board');
    const before = JSON.stringify(cards);

    expect(
      contentIdsFindings(validateCards(cards)),
      'head-noun matching is excluded: board and recovery board are not the same name',
    ).toBe('');

    // The exclusion is only meaningful while the symmetric rule is live, so
    // the same shape with a plural pair must still be a finding.
    const plural = validateCards(aliasPair('board', 'boards'));
    expect(
      contentIdsFindings(plural).toLowerCase(),
      'board and boards are plural-equivalent, so the rule must be active',
    ).toContain('board');

    expect(JSON.stringify(cards), 'validation must not mutate the cards').toBe(
      before,
    );
  });
});
