// TC-06, TC-07, NS-10 and GAP-TC-04: findings carry an optional level, and
// only error-level findings block validation, generation or boot
// (scoped-names-and-variants.md §6, D3; content-toolchain.md §4;
// application-and-ui.md §3.3, with the user decisions of 2026-12-08 recorded
// in the branch matrix). The card set is an in-memory YAML literal handled by
// the CLI's IO fake: no authored card is read and no real file is written.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import { finding } from '../../tools/content/gates/common.ts';
import { buildCatalogues } from '../../tools/content/generate';
import {
  LOCAL_FIXTURE_COVERAGE_TOPIC_IDS,
  loadValidator,
  makeBundle,
  makeItem,
  withItems,
} from '../fixtures/content';
import {
  AREA_ID,
  MemoryContentIo,
  ROOMS_PATH,
  loadCli,
  loadSchema,
  loadValidation,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';
import type { ScopedAliasLike } from '../fixtures/nameScoping';

const HALL = 'room-stub-start';

const world = (name: string): ScopedAliasLike => ({
  name,
  scope: { kind: 'world' },
});
const inRoom = (name: string, ...roomIds: string[]): ScopedAliasLike => ({
  name,
  scope: { kind: 'room', roomIds },
});

// A finding may carry a level; an absent level means error (plan §6, D3).
type LevelledFinding = {
  readonly path: string;
  readonly entry: string;
  readonly message: string;
  readonly gate: string;
  readonly level?: 'error' | 'warning';
};

function levelOf(finding: LevelledFinding): 'error' | 'warning' {
  return finding.level ?? 'error';
}

// The card set is otherwise valid; its only warning is the room-scoped alias
// shadowing the world-scope `cache`.
const WARNING_ONLY_YAML = `kind: area
areaId: ${AREA_ID}
status: draft

definition:
  id: area-${AREA_ID}
  worldId: world-${AREA_ID}
  name: The Switchyard
  startRoomId: room-binary-hall
  lives: 3

worlds:
  - id: world-${AREA_ID}
    name: The Switchyard
    areaIds: [area-${AREA_ID}]
    startAreaId: area-${AREA_ID}
    lives: 3

rooms:
  - id: room-binary-hall
    title: Binary Hall
    description: >-
      A hall of five type bins.
    exits: []
    score: 0

items:
  - id: item-cache
    name: cache
    aliases: [cache]
    portable: true
    description: >-
      A small cache of registers.
    initialRoom: room-binary-hall
  - id: item-cache-shard
    name: shard
    aliases:
      - { name: cache, scope: room-binary-hall }
    portable: true
    description: >-
      A shard of cache.
    initialRoom: room-binary-hall
`;

// The same shape with the shadow pair replaced by a real error: two world
// aliases sharing one name.
const ERROR_YAML = WARNING_ONLY_YAML.replace(
  '- { name: cache, scope: room-binary-hall }',
  '- cache',
);

function cardSet(text: string) {
  return { files: [{ path: ROOMS_PATH, text }] };
}

async function parsedOf(text: string): Promise<ParsedCardSet> {
  const { parseCardSet } = await loadSchema();
  const parsed = parseCardSet(cardSet(text));
  expect(parsed.findings, 'the YAML literal must parse cleanly').toEqual([]);
  return {
    cards: Object.entries(parsed.parsed).map(([path, data]) => ({
      path,
      data,
    })),
  };
}

async function bootProblems(
  bundle: ContentBundle,
): Promise<readonly unknown[]> {
  const validate = (await loadValidator()) as unknown as (
    content: ContentBundle,
    coverage?: readonly string[],
  ) => readonly unknown[];
  return validate(bundle, LOCAL_FIXTURE_COVERAGE_TOPIC_IDS);
}

function messageOf(problem: unknown): string {
  if (typeof problem === 'string') return problem;
  if (typeof problem === 'object' && problem !== null && 'message' in problem) {
    const message = (problem as { readonly message: unknown }).message;
    if (typeof message === 'string') return message;
  }
  return String(problem);
}

function levelOfProblem(problem: unknown): 'error' | 'warning' {
  if (typeof problem === 'object' && problem !== null && 'level' in problem) {
    const level = (problem as { readonly level: unknown }).level;
    if (level === 'warning' || level === 'error') return level;
  }
  return 'error';
}

describe('TC-06: Finding carries an optional level', () => {
  it('TC-06: an absent level means error and finding() accepts a warning level', () => {
    const makeFinding = finding as unknown as (
      path: string,
      entry: string,
      message: string,
      gate: string,
      level?: 'error' | 'warning',
    ) => LevelledFinding;

    const plain = makeFinding('card.yaml', 'entry', 'plain finding', 'shape');
    expect(
      plain.level ?? 'error',
      'a finding without a level is an error',
    ).toBe('error');

    const warning = makeFinding(
      'card.yaml',
      'entry',
      'shadow warning',
      'content-ids',
      'warning',
    );
    expect(warning).toMatchObject({
      path: 'card.yaml',
      entry: 'entry',
      message: 'shadow warning',
      gate: 'content-ids',
      level: 'warning',
    });

    const error = makeFinding(
      'card.yaml',
      'entry',
      'hard error',
      'content-ids',
      'error',
    );
    expect(error.level).toBe('error');
  });
});

describe('TC-07: only errors block validation or generation', () => {
  it('TC-07: a warning-only card set exits 0 and leaves buildCatalogues.ok true', async () => {
    const { validateCommand } = await loadValidation();

    const warning = validateCommand(cardSet(WARNING_ONLY_YAML));
    const warningFindings = warning.findings as readonly LevelledFinding[];
    expect(
      warningFindings.filter((entry) => levelOf(entry) === 'warning'),
      'the shadow warning must still be in the findings so the CLI can print it',
    ).toHaveLength(1);
    expect(warning.exitCode, 'a warning never fails content:validate').toBe(0);

    const build = buildCatalogues(await parsedOf(WARNING_ONLY_YAML));
    const buildFindings = build.findings as readonly LevelledFinding[];
    expect(
      buildFindings.filter((entry) => levelOf(entry) === 'warning'),
    ).toHaveLength(1);
    expect(build.ok, 'a warning never blocks generation').toBe(true);

    const failing = validateCommand(cardSet(ERROR_YAML));
    const failingFindings = failing.findings as readonly LevelledFinding[];
    expect(
      failingFindings.some((entry) => levelOf(entry) === 'error'),
      'a real alias clash stays an error',
    ).toBe(true);
    expect(failing.exitCode, 'an error still fails content:validate').toBe(1);

    const blocked = buildCatalogues(await parsedOf(ERROR_YAML));
    expect(blocked.ok, 'an error still blocks generation').toBe(false);
  });
});

describe('NS-10: the CLI prints warnings but succeeds', () => {
  it('NS-10: the warning is printed and content:validate and content:generate both succeed', async () => {
    const { runCli } = await loadCli();
    const io = new MemoryContentIo([
      { path: ROOMS_PATH, text: WARNING_ONLY_YAML },
    ]);

    const validateRun = runCli(['validate'], io);
    expect(
      validateRun.stderr,
      'the CLI prints the one warning line',
    ).toHaveLength(1);
    expect(
      validateRun.stderr[0] ?? '',
      'the warning line carries the documented `warning: ` marker',
    ).toContain('warning: ');
    expect(
      validateRun.exitCode,
      'a printed warning does not fail content:validate',
    ).toBe(0);

    const generateRun = runCli(['generate'], io);
    expect(
      generateRun.exitCode,
      'a warning does not fail content:generate',
    ).toBe(0);
    expect(generateRun.stdout.join('\n')).toContain('generated');
  });
});

describe('GAP-TC-04: validateContent returns levelled problems', () => {
  it('GAP-TC-04: a shadow pair is a warning-level problem while a duplicate stays error-level', async () => {
    const warningBundle = withItems(makeBundle(), [
      makeItem({ id: 'item-cache', name: 'cache', aliases: [world('cache')] }),
      makeItem({
        id: 'item-shard',
        name: 'shard',
        aliases: [inRoom('cache', HALL)],
      }),
    ]);
    const warningProblems = await bootProblems(warningBundle);
    expect(
      warningProblems.filter(
        (problem) => levelOfProblem(problem) === 'warning',
      ),
      'the shadow pair is reported as a levelled warning',
    ).toHaveLength(1);
    expect(
      warningProblems.filter((problem) => levelOfProblem(problem) === 'error'),
      'a warning-only bundle carries no error-level problem',
    ).toEqual([]);

    const errorBundle = withItems(makeBundle(), [
      makeItem({ id: 'item-a', name: 'a', aliases: [world('shared')] }),
      makeItem({ id: 'item-b', name: 'b', aliases: [world('shared')] }),
    ]);
    const errorProblems = await bootProblems(errorBundle);
    expect(
      errorProblems.some(
        (problem) =>
          levelOfProblem(problem) === 'error' &&
          messageOf(problem).includes('shared'),
      ),
      'a duplicate world alias stays an error-level problem',
    ).toBe(true);
  });
});
