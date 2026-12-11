// Red tests for the quest renderer CLI surface (slice R1). Everything runs
// through runCli with the in-memory ContentIo fake: no real card set,
// filesystem, clock or network.
import nodePath from 'node:path';
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  baseQuest,
  loadResolveOutPath,
  QUESTS_PATH,
  renderIo,
  renderIoWithoutQuests,
  renderIoWithQuestsText,
  ROOM_HALL,
  SPEC_TOPIC,
  stderrOf,
  stdoutOf,
  QUIZ,
  type RenderRun,
} from '../fixtures/questRender';
import type { MemoryContentIo } from '../fixtures/contentToolchain';

function render(argv: readonly string[], io: MemoryContentIo): RenderRun {
  return runCli(argv, io);
}

function expectOk(run: RenderRun): void {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
}

// Finding prose is not pinned (branch-matrix gap 4): assert the ID and the
// path:entry — message — quest-content format.
function expectQuestContent(error: string, id?: string): void {
  const lines = error
    .split('\n')
    .filter((line) => line.endsWith('quest-content'));
  const line =
    id === undefined ? lines[0] : lines.find((entry) => entry.includes(id));
  const naming = id === undefined ? '' : ` naming ${id}`;
  expect(
    line,
    `stderr must carry a quest-content finding${naming}:\n${error}`,
  ).toBeDefined();
  const parts = (line ?? '').split(' — ');
  expect(parts.length >= 3 && parts.at(-1) === 'quest-content').toBe(true);
  expect(parts[0] ?? '').toContain(':');
}

describe('content:render CLI (quests.md §8, P §5.1)', () => {
  it('QR-CLI-01: render <area> prints the full render to stdout and exits 0', () => {
    const result = render(['render', AREA_ID], renderIo());

    expectOk(result);
    const out = stdoutOf(result);
    expect(out).toContain('# The Binary Hall (quest-binary-hall)');
    expect(out).toContain('Premise: The bins are unsorted.');
    expect(out).toContain(`Room: Binary Hall (${ROOM_HALL})`);
    // R2 prints the item artefact section in full mode and drops the
    // refs-only ID list for slots with printers (P §5.10, quests.md §8).
    expect(out).toContain('###### sort plate (item-sort-plate)');
    expect(out).toContain('A plate that sorts samples.');
    expect(out).not.toContain('Items: item-sort-plate, item-register-cache');
    // R2 expands card prose and prints the entry/exit state blocks. R3
    // derives Actions from card rows only: this step refs a targetedUses
    // item, a targetedPuts item and a topic, so the block prints as an H5
    // step block (P §5.7, §5.10; Q §8).
    expect(out).toContain('A hall of five type bins.');
    expect(out).toContain('A bay of sorting plates.');
    expect(out).toContain('Entry state');
    expect(out).toMatch(/^##### Actions$/m);
    expect(out).toContain('Exit state');
  });

  it('QR-CLI-01: a step with no targeted row and no topic prints no Actions block', () => {
    // Counterfactual to the assertion above: step-integer-quiz refs only a
    // hazard and a hint, so the block is omitted entirely (P §5.7; Q §8).
    const result = render(
      ['render', AREA_ID, '--step', 'step-integer-quiz'],
      renderIo(),
    );

    expectOk(result);
    const out = stdoutOf(result);
    expect(out).toContain('(step-integer-quiz)');
    expect(out).not.toContain('Actions');
  });

  const grammarCases: [string, string[]][] = [
    ['no area ID', ['render']],
    ['an unknown flag', ['render', AREA_ID, '--bogus']],
    [
      'both slice flags',
      [
        'render',
        AREA_ID,
        '--step',
        'step-integer-sample',
        '--group',
        'group-bins',
      ],
    ],
    ['both mode flags', ['render', AREA_ID, '--refs-only', '--outline-only']],
  ];

  it.each(grammarCases)(
    'QR-CLI-02: %s exits 1 with usage on stderr and no stdout render',
    (_label, argv) => {
      const result = render(argv, renderIo());

      expect(result.exitCode).toBe(1);
      expect(result.stdout).toEqual([]);
      expect(stderrOf(result)).toContain('usage: content:render');
    },
  );

  it('QR-CLI-03: resolveOutPath passes an absolute path through unchanged', async () => {
    const resolveOutPath = await loadResolveOutPath();

    expect(resolveOutPath('/work/root/quest.md', '/work/root')).toBe(
      '/work/root/quest.md',
    );
  });

  it('QR-CLI-03: resolveOutPath resolves a relative path against rootDir', async () => {
    const resolveOutPath = await loadResolveOutPath();

    expect(resolveOutPath('out/quest.md', '/work/root')).toBe(
      '/work/root/out/quest.md',
    );
    expect(resolveOutPath('./out/quest.md', '/work/root')).toBe(
      '/work/root/out/quest.md',
    );
  });

  it('QR-CLI-03: --out writes the identical render through the injected IO', () => {
    const plain = render(['render', AREA_ID], renderIo());
    expectOk(plain);
    const io = renderIo();
    const outPath = '/work/root/quest-render.md';

    const written = render(['render', AREA_ID, '--out', outPath], io);

    expectOk(written);
    expect(io.writes).toHaveLength(1);
    expect(io.writes[0]?.path).toBe(outPath);
    expect(io.writes[0]?.text.trimEnd()).toBe(stdoutOf(plain).trimEnd());
    expect(stdoutOf(written)).toBe(`wrote ${outPath}`);
  });

  it('QR-CLI-03: a relative --out resolves against the process working directory', () => {
    const io = renderIo();

    const written = render(['render', AREA_ID, '--out', 'out/quest.md'], io);

    const resolved = nodePath.resolve(process.cwd(), 'out/quest.md');
    expectOk(written);
    expect(io.writes.map((write) => write.path)).toEqual([resolved]);
    expect(stdoutOf(written)).toBe(`wrote ${resolved}`);
  });

  it('QR-CLI-04: an unresolved ref fails with quest-content findings and no output file', () => {
    const quest = baseQuest();
    const entries = quest['steps'] as Record<string, unknown>[];
    const group = entries[0] as Record<string, unknown>;
    const chains = group['chains'] as Record<string, unknown>[];
    const chain = chains[0] as Record<string, unknown>;
    const steps = chain['steps'] as Record<string, unknown>[];
    const step = steps[0] as Record<string, unknown>;
    step['refs'] = { puzzles: ['puzzle-missing'] };
    const io = renderIo([quest]);

    const result = render(['render', AREA_ID, '--out', 'out/quest.md'], io);

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toEqual([]);
    expect(io.writes).toEqual([]);
    expectQuestContent(stderrOf(result), 'puzzle-missing');
  });

  it('QR-CLI-04: a ref present under another kind fails with quest-content findings', () => {
    const quest = baseQuest();
    const entries = quest['steps'] as Record<string, unknown>[];
    const group = entries[0] as Record<string, unknown>;
    const chains = group['chains'] as Record<string, unknown>[];
    const chain = chains[0] as Record<string, unknown>;
    const steps = chain['steps'] as Record<string, unknown>[];
    const step = steps[0] as Record<string, unknown>;
    step['refs'] = { puzzles: [QUIZ] };

    const result = render(['render', AREA_ID], renderIo([quest]));

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toEqual([]);
    expectQuestContent(stderrOf(result), QUIZ);
  });

  it('QR-CLI-05: an unknown --step ID fails naming the ID', () => {
    const result = render(
      ['render', AREA_ID, '--step', 'step-missing'],
      renderIo(),
    );

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toEqual([]);
    expectQuestContent(stderrOf(result), 'step-missing');
  });

  it('QR-CLI-05: an unknown --group ID fails naming the ID', () => {
    const result = render(
      ['render', AREA_ID, '--group', 'group-missing'],
      renderIo(),
    );

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toEqual([]);
    expectQuestContent(stderrOf(result), 'group-missing');
  });

  it('QR-ABS-01: an absent quests.yaml is one exact finding and no render', () => {
    const result = render(['render', AREA_ID], renderIoWithoutQuests());

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toEqual([]);
    expect(result.stderr).toEqual([
      `${QUESTS_PATH}:${AREA_ID} — no quests.yaml found for area '${AREA_ID}' — quest-content`,
    ]);
  });

  it('QR-ABS-01: an unparseable quests.yaml fails on its parse findings only', () => {
    const io = renderIoWithQuestsText('quests: [unterminated');

    const result = render(['render', AREA_ID], io);

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toEqual([]);
    const error = stderrOf(result);
    expect(error).toContain(QUESTS_PATH);
    expect(error).toContain('YAML parse error');
    expect(error).not.toContain('no quests.yaml found');
    expect(error).not.toContain('quest-content');
  });

  it('QR-ABS-02: an authored empty quests list renders heading-only in every mode', () => {
    for (const mode of [[], ['--refs-only'], ['--outline-only']] as const) {
      const result = render(['render', AREA_ID, ...mode], renderIo([]));

      expectOk(result);
      expect(stdoutOf(result)).toBe(
        `# ${AREA_ID}\nNo quests authored for this area.`,
      );
    }
  });

  it('QR-ABS-02: slice flags against an empty quests list fail as unknown IDs', () => {
    const step = render(
      ['render', AREA_ID, '--step', 'step-missing'],
      renderIo([]),
    );
    const group = render(
      ['render', AREA_ID, '--group', 'group-missing'],
      renderIo([]),
    );

    expect(step.exitCode).toBe(1);
    expect(step.stdout).toEqual([]);
    expectQuestContent(stderrOf(step), 'step-missing');
    expect(group.exitCode).toBe(1);
    expect(group.stdout).toEqual([]);
    expectQuestContent(stderrOf(group), 'group-missing');
  });

  it('QR-ROOT-01: root fields print in the fixed canonical order', () => {
    const result = render(['render', AREA_ID], renderIo());

    expectOk(result);
    const lines = result.stdout;
    const prefixes = [
      'Premise: ',
      'Goal: ',
      'Outline: ',
      'Starting point: ',
      'Midpoint: ',
      'Payoff: ',
      'Room: ',
      'Spec topic: ',
      'Teaching: ',
      'Completes with: ',
    ];
    const positions = prefixes.map((prefix) =>
      lines.findIndex((line) => line.startsWith(prefix)),
    );
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual(positions.toSorted((a, b) => a - b));
    expect(lines[positions[6] ?? -1]).toBe(`Room: Binary Hall (${ROOM_HALL})`);
    expect(lines[positions[7] ?? -1]).toBe(
      `Spec topic: Data types (${SPEC_TOPIC}) · §1.2.1 · covered`,
    );
    expect(lines[positions[8] ?? -1]).toBe(
      'Teaching: data-types, AO1 taught, AO2 assessed.',
    );
    // F8: the quiz carries no name, so its label already is its ID and no
    // parenthesised suffix prints.
    expect(lines[positions[9] ?? -1]).toBe(`Completes with: ${QUIZ}`);
  });

  const rootFields = [
    'id',
    'title',
    'premise',
    'goal',
    'outline',
    'startingPoint',
    'midpoint',
    'payoff',
    'room',
    'specTopics',
    'completesWith',
  ] as const;

  it.each(rootFields)(
    'QR-ROOT-01: a missing root %s fails the render',
    (field) => {
      const quest = baseQuest();
      delete quest[field];

      const result = render(['render', AREA_ID], renderIo([quest]));

      expect(result.exitCode).toBe(1);
      expect(result.stdout).toEqual([]);
      expectQuestContent(stderrOf(result));
    },
  );

  it('QR-ROOT-01: a blank root premise fails the render', () => {
    const quest = baseQuest();
    quest['premise'] = ' '.repeat(3);

    const result = render(['render', AREA_ID], renderIo([quest]));

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toEqual([]);
    expectQuestContent(stderrOf(result));
  });

  it('QR-ROOT-01: teaching is optional at render time', () => {
    const quest = baseQuest();
    delete quest['teaching'];

    const result = render(['render', AREA_ID], renderIo([quest]));

    expectOk(result);
    expect(stdoutOf(result)).not.toContain('Teaching:');
  });
});
