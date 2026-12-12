// C3 static handoff guards (content-toolchain.md §5; application-and-ui.md
// §3.3; architecture.md §12). Source text is inlined at build time by Vite; no
// runtime file system, clock, randomness, network or storage is consulted.
import { describe, expect, it } from 'vitest';
import packageSource from '../../package.json?raw';
import { loadContent } from '../../src/content/index';
import { parseCardSet } from '../../tools/content/schema.ts';
import { zone1CardSet, zone1DeclaredStart } from '../fixtures/zone1';

const SRC_SOURCES = import.meta.glob('../../src/**/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const TEST_SOURCES = import.meta.glob('../../tests/**/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const CONTENT_SOURCES = import.meta.glob('../../src/content/**/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});

// Built from parts so this guard never trips on its own source text.
const RETIRED_STUB_PATH = ['content', 'stub'].join('/');
const HAZARD_STEP_5 = ['hazards.md §3 step ', '5'].join('');
const HAZARD_SECTION_8 = ['hazards.md ', '§8'].join('');
const SHARED_RULES_11 = ['shared-rules.md ', '§11'].join('');
const HAZARD_SYSTEM_SOURCE =
  Object.entries(SRC_SOURCES).find(([path]) =>
    path.endsWith('core/hazards/HazardSystem.ts'),
  )?.[1] ?? '';
function sourceBySuffix(
  sources: Record<string, string>,
  suffix: string,
): string {
  return (
    Object.entries(sources).find(([path]) => path.endsWith(suffix))?.[1] ?? ''
  );
}
const SHARED_RULES_13 = ['shared-rules.md ', '§13'].join('');
const SHARED_RULES_11_4 = ['§11', '(4)'].join('');
const BARE_SECTION_11 = ['§', '11'].join('');
const BARE_SECTION_13 = ['§', '13'].join('');
const DUCK_OLD_ANCHOR = ['§3.3', '(2)'].join('');
const ROTATING_RANDOM_CLAIM = ['Random if ', 'shuffled'].join('');
const OWNERSHIP_PHRASES_P14 = [
  ['Canonical signature from application-and-ui.md ', '§8'].join(''),
  ['Canonical contract from application-and-ui.md ', '§8'].join(''),
  ['Canonical precondition subset from application-and-ui.md ', '§8'].join(''),
  ['Canonical signature from application-and-ui.md ', '§5.2'].join(''),
  ['Canonical view-model from application-and-ui.md ', '§7.2'].join(''),
  ['Injected time source from application-and-ui.md ', '§8'].join(''),
  ['canonical Exit contract in ', '§8'].join(''),
];
const TABLE_OWNERSHIP = new RegExp(
  [
    'Canonical (?:command|verb) table ',
    String.raw`\([^\n)]*application-and-ui\.md `,
    '§5',
  ].join(''),
);
const SECTION_8_PAREN = ['(application-and-ui.md ', '§8)'].join('');
const LINKS_OLD_ANCHOR = ['application-and-ui.md ', '§7.1'].join('');
const COLLECTION_TALLY_SOURCE = sourceBySuffix(
  SRC_SOURCES,
  'core/collection/CollectionTally.ts',
);
const EFFECT_APPLIER_SOURCE = sourceBySuffix(
  SRC_SOURCES,
  'core/effects/EffectApplier.ts',
);
const RESPONSE_STRATEGY_SOURCE = sourceBySuffix(
  SRC_SOURCES,
  'core/npcs/ResponseStrategy.ts',
);
const NPC_DEPENDENCIES_SOURCE = sourceBySuffix(
  SRC_SOURCES,
  'core/npcs/NpcDependencies.ts',
);
const LINKS_SOURCE = sourceBySuffix(SRC_SOURCES, 'ui/markdown/links.ts');
const SHARED_RULES_TEST_SOURCE = sourceBySuffix(
  TEST_SOURCES,
  'effects/SharedRules.test.ts',
);
const PUZZLE_SYSTEM_TEST_SOURCE = sourceBySuffix(
  TEST_SOURCES,
  'puzzles/PuzzleSystem.test.ts',
);
const HAZARD_SYSTEM_TEST_SOURCE = sourceBySuffix(
  TEST_SOURCES,
  'hazards/HazardSystem.test.ts',
);
const PRODUCTION_WIRING_TEST_SOURCE = sourceBySuffix(
  TEST_SOURCES,
  'turn/ProductionWiring.test.ts',
);
const YAML_IMPORT =
  /(?:from\s+|import\s*\(\s*)['"](?:yaml|js-yaml|[^'"]*\/yaml)['"]/u;
const VALIDATOR_DEFINITION =
  /\b(?:export\s+)?(?:function|const|let|var)\s+validateContent\b/u;

function offenders(
  sources: Record<string, string>,
  shouldInclude: (source: string) => boolean,
): readonly string[] {
  return Object.entries(sources)
    .filter(([, source]) => shouldInclude(source))
    .map(([path]) => path);
}

describe('generated handoff hygiene (content-toolchain.md §5, §8)', () => {
  it('CT-HAND-05: loadContent returns generated data and src imports no stub or YAML parser', () => {
    expect(
      offenders(SRC_SOURCES, (source) => source.includes(RETIRED_STUB_PATH)),
      'no module under src/ may import the retired stub, including GameState',
    ).toEqual([]);
    expect(
      offenders(SRC_SOURCES, (source) => YAML_IMPORT.test(source)),
      'the static runtime must not parse YAML at build or runtime',
    ).toEqual([]);

    const parsed = parseCardSet(zone1CardSet());
    expect(parsed.findings).toEqual([]);
    const declared = zone1DeclaredStart({
      cards: Object.entries(parsed.parsed).map(([path, data]) => ({
        path,
        data,
      })),
    });
    const bundle = loadContent();
    expect(
      bundle.worlds.all.map((world) => world.id),
      'loadContent must return the generated world',
    ).toEqual([declared.worldId]);
    expect(
      bundle.rooms.all.map((room) => room.id),
      'loadContent must return the generated rooms in declaration order',
    ).toEqual([...declared.roomIds]);
  });

  it('CT-HAND-08: no test imports or reads the retired stub', () => {
    expect(
      offenders(TEST_SOURCES, (source) => source.includes(RETIRED_STUB_PATH)),
      'test fixtures must use a local deterministic bundle instead',
    ).toEqual([]);
  });

  it('CT-HAND-09: only the canonical validator is defined under src/content', () => {
    expect(
      offenders(CONTENT_SOURCES, (source) => VALIDATOR_DEFINITION.test(source)),
      'boot and Vitest must share src/content/validateContent.ts',
    ).toEqual(['../../src/content/validateContent.ts']);
  });

  it('P-17: HazardSystem comments cite hazards.md §3, not step 5 or §8', () => {
    expect(
      HAZARD_SYSTEM_SOURCE,
      'HazardSystem header must cite hazards.md §3 step 3, not step 5',
    ).not.toContain(HAZARD_STEP_5);
    expect(
      HAZARD_SYSTEM_SOURCE,
      'HazardSystem start-room comment must cite the hazards.md §3 paragraph, not §8',
    ).not.toContain(HAZARD_SECTION_8);
  });

  it('P-19: comments cite shared-rules.md §2, not §11 or §13', () => {
    expect(
      offenders(
        SRC_SOURCES,
        (source) =>
          source.includes(SHARED_RULES_11) ||
          source.includes(SHARED_RULES_13) ||
          source.includes(SHARED_RULES_11_4),
      ),
      'no src comment may cite the deleted shared-rules.md §11 or §13; §2 owns the marks',
    ).toEqual([]);
    expect(
      HAZARD_SYSTEM_SOURCE,
      'HazardSystem mark comment must cite shared-rules.md §2, not §11(4)',
    ).not.toContain(SHARED_RULES_11);

    const namedTests: readonly (readonly [string, string])[] = [
      ['SharedRules.test.ts', SHARED_RULES_TEST_SOURCE],
      ['PuzzleSystem.test.ts', PUZZLE_SYSTEM_TEST_SOURCE],
      ['HazardSystem.test.ts', HAZARD_SYSTEM_TEST_SOURCE],
      ['ProductionWiring.test.ts', PRODUCTION_WIRING_TEST_SOURCE],
    ];
    for (const [label, source] of namedTests) {
      expect(
        source,
        `${label} must not cite shared-rules.md §11 or §11(4)`,
      ).not.toContain(BARE_SECTION_11);
      expect(
        source,
        `${label} must not cite shared-rules.md §13`,
      ).not.toContain(BARE_SECTION_13);
    }
    expect(
      PRODUCTION_WIRING_TEST_SOURCE,
      'ProductionWiring must cite hazards.md §3 step 3, not step 5',
    ).not.toContain(HAZARD_STEP_5);
  });

  it('P-14: src comments carry no application-and-ui ownership credits', () => {
    expect(
      offenders(
        SRC_SOURCES,
        (source) =>
          OWNERSHIP_PHRASES_P14.some((phrase) => source.includes(phrase)) ||
          TABLE_OWNERSHIP.test(source),
      ),
      'source owns each signature (§8 index); §5.2 and §7.2 keep only retained rules',
    ).toEqual([]);
    expect(
      NPC_DEPENDENCIES_SOURCE,
      'NpcDependencies must not credit its shape to application-and-ui.md §8',
    ).not.toContain(SECTION_8_PAREN);
    expect(
      LINKS_SOURCE,
      'link allowlist is owned by application-and-ui.md §6.2, not §7.1',
    ).not.toContain(LINKS_OLD_ANCHOR);
  });

  it('P-15: duck comments cite storage invariant 3, not the old anchor', () => {
    expect(
      COLLECTION_TALLY_SOURCE,
      'CollectionTally must cite areas.md §3 and storage-schema.md §3.3 invariant 3',
    ).not.toContain(DUCK_OLD_ANCHOR);
    expect(
      EFFECT_APPLIER_SOURCE,
      'EffectApplier acquisitionEvents must cite areas.md §3 and storage-schema.md §3.3 invariant 3',
    ).not.toContain(DUCK_OLD_ANCHOR);
  });

  it('P-18: rotating comment states deterministic cycling, not Random', () => {
    expect(
      RESPONSE_STRATEGY_SOURCE,
      'rotating cycles by uses % responses.length and draws no Random',
    ).not.toContain(ROTATING_RANDOM_CLAIM);
  });

  it('CT-HAND-10: dependencies and src carry no YAML parser', () => {
    const manifest: unknown = JSON.parse(packageSource);
    const dependencies =
      typeof manifest === 'object' &&
      manifest !== null &&
      'dependencies' in manifest
        ? manifest.dependencies
        : undefined;
    const names =
      typeof dependencies === 'object' && dependencies !== null
        ? Object.keys(dependencies)
        : [];
    expect(
      names.filter((name) => name === 'yaml' || name === 'js-yaml'),
      'yaml and js-yaml must not be runtime dependencies',
    ).toEqual([]);
    expect(
      offenders(SRC_SOURCES, (source) => YAML_IMPORT.test(source)),
      'no shipped module may import a YAML parser',
    ).toEqual([]);
  });
});
