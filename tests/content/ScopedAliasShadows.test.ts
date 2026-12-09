// NS-09 and GAP-TC-01 to GAP-TC-03: the scope-aware alias rule reports an
// allowed scoped/world shadow pair as one warning per pair, and rejects a room
// scope that names no declared room (scoped-names-and-variants.md §6, D3, with
// the user decisions of 2026-12-08 recorded in the branch matrix). The gate and
// the boot mirror are asserted side by side so authoring and boot cannot drift.
// In-memory card and bundle literals only: no authored YAML is read and no real
// storage, clock, random source or network is touched.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Finding } from '../../tools/content/contracts';
import {
  COVERAGE_TOPIC_IDS,
  loadValidator,
  makeBundle,
  makeItem,
  withItems,
} from '../fixtures/content';
import {
  NPCS_PATH,
  ROOMS_PATH,
  loadValidation,
  parsedCard,
  parsedSet,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';
import type { ScopedAliasLike } from '../fixtures/nameScoping';

const HALL = 'room-stub-start';
const NORTH = 'room-stub-north';
const UNDECLARED = 'room-undeclared';

const worldCache: ScopedAliasLike = { name: 'cache', scope: { kind: 'world' } };

function inRoom(name: string, ...roomIds: string[]): ScopedAliasLike {
  return { name, scope: { kind: 'room', roomIds } };
}

// A finding may carry a level; an absent level means error (plan §6, D3).
function levelOf(finding: Finding): 'error' | 'warning' {
  return finding.level ?? 'error';
}

function isWarning(finding: Finding): boolean {
  return levelOf(finding) === 'warning';
}

function isEquivalent(finding: Finding): boolean {
  return /equivalent/iu.test(finding.message);
}

function isErrorMentioning(finding: Finding, pattern: RegExp): boolean {
  return levelOf(finding) === 'error' && pattern.test(finding.message);
}

function warningsOf(findings: readonly Finding[]): readonly Finding[] {
  return findings.filter((finding) => isWarning(finding));
}

// ---------------------------------------------------------------------------
// Authoring gate: validateCards over a ParsedCardSet.
// ---------------------------------------------------------------------------

function itemCard(
  items: readonly Record<string, unknown>[],
): ReturnType<typeof parsedCard> {
  return parsedCard(ROOMS_PATH, {
    kind: 'area',
    // The room scopes below name these rooms, so declare them: a scope naming
    // a declared room must be accepted, not reported undeclared.
    rooms: [roomEntry(HALL), roomEntry(NORTH)],
    items,
  });
}

function roomEntry(id: string): Record<string, unknown> {
  return {
    id,
    title: id,
    description: `${id} description.`,
    exits: [],
    entryEffects: [],
    score: 0,
  };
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

async function gateFindings(cards: ParsedCardSet): Promise<readonly Finding[]> {
  const { validateCards } = await loadValidation();
  return validateCards(cards, { coverageTopicIds: COVERAGE_TOPIC_IDS });
}

// ---------------------------------------------------------------------------
// Boot mirror: validateContent over a ContentBundle. Problems are read through
// a narrow view so a plain-string problem and a levelled problem both work.
// ---------------------------------------------------------------------------

async function bootProblems(
  bundle: ContentBundle,
): Promise<readonly unknown[]> {
  const validate = (await loadValidator()) as unknown as (
    content: ContentBundle,
    coverage?: readonly string[],
  ) => readonly unknown[];
  return validate(bundle, COVERAGE_TOPIC_IDS);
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

function isWarningProblem(problem: unknown): boolean {
  return levelOfProblem(problem) === 'warning';
}

function isErrorProblemMentioning(problem: unknown, pattern: RegExp): boolean {
  return (
    levelOfProblem(problem) === 'error' && pattern.test(messageOf(problem))
  );
}

function bootItem(id: string, aliases: readonly ScopedAliasLike[]) {
  return makeItem({ id, name: id, aliases });
}

function warningMessages(problems: readonly unknown[]): readonly string[] {
  const warnings = problems.filter((problem) => isWarningProblem(problem));
  return warnings.map((problem) => messageOf(problem));
}

describe('GAP-TC-01: a room-ID scope must name a declared room', () => {
  it('GAP-TC-01: an undeclared room in a scope is an error at the gate and at boot', async () => {
    const ghostAlias = inRoom('ghost', UNDECLARED);
    const ghostEntry = itemEntry('item-ghost', [ghostAlias]);
    const cards = parsedSet(itemCard([ghostEntry]));
    const findings = await gateFindings(cards);
    const gateGhost = findings.filter((finding) =>
      isErrorMentioning(finding, /ghost/u),
    );
    expect(
      gateGhost.length,
      'the gate must report the undeclared room scope',
    ).toBeGreaterThan(0);

    const items = [bootItem('item-ghost', [ghostAlias])];
    const bundle = withItems(makeBundle(), items);
    const problems = await bootProblems(bundle);
    const bootGhost = problems.filter((problem) =>
      isErrorProblemMentioning(problem, /ghost/u),
    );
    expect(
      bootGhost.length,
      'boot must report the undeclared room scope as an error too',
    ).toBeGreaterThan(0);
  });
});

describe('GAP-TC-02: scope identity is set equality after de-duplication', () => {
  it('GAP-TC-02: reordered or repeated room IDs are one scope, a different room set is not', async () => {
    const lensAlias = inRoom('lens', HALL, NORTH);
    const lensEntry = itemEntry('item-lens', [lensAlias]);
    const lensesAlias = inRoom('lenses', NORTH, HALL);
    const lensesEntry = actorEntry('npc-lenses-reordered', [lensesAlias]);
    const reordered = await gateFindings(
      parsedSet(itemCard([lensEntry]), npcCard([lensesEntry])),
    );
    const reorderedEquivalent = reordered
      .filter((finding) => isEquivalent(finding))
      .some((finding) => finding.message.includes('lens'));
    expect(
      reorderedEquivalent,
      '[a,b] and [b,a] are the same scope, so the pair is equivalent',
    ).toBe(true);

    const repeatedAlias = inRoom('lens', HALL, HALL, NORTH);
    const repeatedEntry = itemEntry('item-lens-deduped', [repeatedAlias]);
    const dedupeLensesAlias = inRoom('lenses', NORTH, HALL);
    const dedupeLensesEntry = actorEntry('npc-lenses-deduped', [
      dedupeLensesAlias,
    ]);
    const deduplicated = await gateFindings(
      parsedSet(itemCard([repeatedEntry]), npcCard([dedupeLensesEntry])),
    );
    const dedupedEquivalent = deduplicated
      .filter((finding) => isEquivalent(finding))
      .some((finding) => finding.message.includes('lens'));
    expect(
      dedupedEquivalent,
      'a repeated room ID de-duplicates to the same scope',
    ).toBe(true);

    const oneRoomAlias = inRoom('lens', HALL);
    const oneRoomEntry = itemEntry('item-lens-different', [oneRoomAlias]);
    const twoRoomsAlias = inRoom('lenses', HALL, NORTH);
    const twoRoomsEntry = actorEntry('npc-lenses-different', [twoRoomsAlias]);
    const different = await gateFindings(
      parsedSet(itemCard([oneRoomEntry]), npcCard([twoRoomsEntry])),
    );
    const equivalents = different.filter((finding) => isEquivalent(finding));
    expect(
      equivalents,
      '[a] and [a,b] are different scopes, so no equivalence finding is due',
    ).toEqual([]);
  });
});

describe('GAP-TC-03: one warning per alias entry and shadowed world name', () => {
  it('GAP-TC-03: an entry scoped to several rooms yields one warning, not one per room', async () => {
    const cacheEntry = itemEntry('item-cache', [worldCache]);
    const manyRoomsAlias = inRoom('cache', HALL, NORTH);
    const manyRoomsEntry = itemEntry('item-shard', [manyRoomsAlias]);
    const findings = await gateFindings(
      parsedSet(itemCard([cacheEntry, manyRoomsEntry])),
    );
    expect(
      warningsOf(findings),
      'one entry shadowing one world name is one pair, however many rooms it names',
    ).toHaveLength(1);

    const items = [
      bootItem('item-cache', [worldCache]),
      bootItem('item-shard', [manyRoomsAlias]),
    ];
    const bundle = withItems(makeBundle(), items);
    const problems = await bootProblems(bundle);
    const bootWarnings = warningMessages(problems);
    expect(bootWarnings).toHaveLength(1);
  });
});

describe('NS-09/TC-08: every scoped/world shadow pair warns once', () => {
  it('NS-09/TC-08: two shadowing entries yield two warnings at the gate and at boot', async () => {
    const cacheEntry = itemEntry('item-cache', [worldCache]);
    const hallAlias = inRoom('cache', HALL);
    const hallEntry = itemEntry('item-shard', [hallAlias]);
    const northAlias = inRoom('cache', NORTH);
    const northEntry = itemEntry('item-echo', [northAlias]);
    const findings = await gateFindings(
      parsedSet(itemCard([cacheEntry, hallEntry, northEntry])),
    );
    expect(
      warningsOf(findings),
      'each (alias entry, shadowed world name) pair is one warning',
    ).toHaveLength(2);
    expect(
      findings.filter(
        (finding) =>
          isErrorMentioning(finding, /undeclared/iu) &&
          (finding.message.includes(HALL) || finding.message.includes(NORTH)),
      ),
      'a room scope naming declared rooms is accepted at the gate',
    ).toEqual([]);
    const shadowErrors = findings.filter((finding) =>
      isErrorMentioning(finding, /cache/u),
    );
    expect(
      shadowErrors,
      'the shadow pair itself is allowed, never an error',
    ).toEqual([]);

    const items = [
      bootItem('item-cache', [worldCache]),
      bootItem('item-shard', [hallAlias]),
      bootItem('item-echo', [northAlias]),
    ];
    const problems = await bootProblems(withItems(makeBundle(), items));
    const bootWarnings = warningMessages(problems);
    expect(bootWarnings).toHaveLength(2);
    const bootErrors = problems.filter((problem) =>
      isErrorProblemMentioning(problem, /cache/u),
    );
    expect(bootErrors).toEqual([]);
  });
});
