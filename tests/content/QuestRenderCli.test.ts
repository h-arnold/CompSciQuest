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
import {
  HINT_LONG,
  ITEM_LONG,
  longProseQuest,
  QUESTION_LONG,
  r2Io,
  sectionOf,
  segmentBetween,
  STATE_LONG,
} from '../fixtures/questRenderR2';
import {
  EXACT_WIDTH_TEXT,
  LONG_BULLET,
  LONG_HINT_TEXT,
  LONG_ITEM_DEFAULT,
  LONG_ITEM_VARIANT,
  LONG_Q_EXPLANATION,
  LONG_SPECIAL_DESC,
  LONG_TOKEN,
} from '../fixtures/questRenderFormatCards';

function render(argv: readonly string[], io: MemoryContentIo): RenderRun {
  return runCli(argv, io);
}

function expectOk(run: RenderRun): void {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
}

const VARIANT_HEADER = '**Variant**';

function mustSection(section: string): string {
  expect(section).not.toBe('');
  return section;
}

function collapse(text: string): string {
  return text.replaceAll(/\s+/gu, ' ').trim();
}

function longRootPremise(): string {
  return (
    'The archive premise holds that every sample belongs beside its label ' +
    'while the archivist reads the notice twice and the bins wait in the ' +
    'low light of the hall for sorting to begin in earnest today.'
  );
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
    // R2 prints the item artefact entry in full mode and drops the
    // refs-only ID list for slots with printers (P §5.10, quests.md §8).
    expect(out.split('\n')).toContain('**sort plate (item-sort-plate)**');
    expect(out).toContain('A plate that sorts samples.');
    expect(out).not.toContain('Items: item-sort-plate, item-register-cache');
    // R2 expands card prose and prints the entry/exit state blocks. R3
    // derives Actions from card rows only: this step refs a targetedUses
    // item, a targetedPuts item and a topic, so the block prints under its
    // bold label (P §5.7, §5.10; Q §8).
    expect(out).toContain('A hall of five type bins.');
    expect(out).toContain('A bay of sorting plates.');
    expect(out.split('\n')).toContain('**Entry state**');
    expect(out.split('\n')).toContain('**Actions**');
    expect(out).not.toMatch(/^#{1,6} Actions$/m);
    expect(out.split('\n')).toContain('**Exit state**');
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
    expect(out.split('\n')).not.toContain('**Actions**');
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
        `# ${AREA_ID}\n\nNo quests authored for this area.`,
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
      `Spec topic: Data types (${SPEC_TOPIC})`,
    );
    expect(lines[(positions[7] ?? -1) + 1]).toBe('Spec reference: §1.2.1');
    expect(lines[(positions[7] ?? -1) + 2]).toBe('Status: covered');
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

  it('QR-FMT-14: root fields print as consecutive labelled lines in canonical order with the spec topic split across its own lines', () => {
    const result = render(['render', AREA_ID], renderIo());
    expectOk(result);
    const lines = stdoutOf(result).split('\n');
    const at = lines.indexOf('Premise: The bins are unsorted.');
    expect(at).toBeGreaterThanOrEqual(0);
    expect(lines.slice(at, at + 12)).toEqual([
      'Premise: The bins are unsorted.',
      'Goal: The samples are sorted.',
      'Outline: Sort the samples and pass the quiz.',
      'Starting point: The player arrives in the hall.',
      'Midpoint: The samples disagree with the labels.',
      'Payoff: The archive is ordered.',
      `Room: Binary Hall (${ROOM_HALL})`,
      `Spec topic: Data types (${SPEC_TOPIC})`,
      'Spec reference: §1.2.1',
      'Status: covered',
      'Teaching: data-types, AO1 taught, AO2 assessed.',
      `Completes with: ${QUIZ}`,
    ]);

    const outline = render(['render', AREA_ID, '--outline-only'], renderIo());
    expectOk(outline);
    const outlineLines = stdoutOf(outline).split('\n');
    const outlineAt = outlineLines.indexOf('Premise: The bins are unsorted.');
    expect(outlineAt).toBeGreaterThanOrEqual(0);
    expect(outlineLines.slice(outlineAt, outlineAt + 3)).toEqual([
      'Premise: The bins are unsorted.',
      'Goal: The samples are sorted.',
      'Outline: Sort the samples and pass the quiz.',
    ]);
    expect(stdoutOf(outline)).not.toContain('Spec reference:');
    expect(stdoutOf(outline)).not.toContain('Status:');
  });

  it('QR-FMT-18: long prose wraps at width 100 and joining reproduces the card prose at every prose site', () => {
    const quest = longProseQuest();
    const premise = longRootPremise();
    quest['premise'] = premise;
    const run = runCli(['render', AREA_ID], r2Io([quest]));
    expectOk(run);
    const out = stdoutOf(run);
    const step = mustSection(sectionOf(out, 'step-long-first'));
    const outLines = out.split('\n');

    // Covered variant text.
    const item = mustSection(sectionOf(step, ITEM_LONG));
    const itemLines = item.split('\n');
    const variantAt = itemLines.indexOf(VARIANT_HEADER);
    const defaultAt = itemLines.indexOf('**Default**');
    expect(variantAt).toBeGreaterThanOrEqual(0);
    expect(defaultAt).toBeGreaterThan(variantAt);
    const variantText = itemLines
      .slice(variantAt + 3, defaultAt)
      .filter((line) => line !== '');
    expect(variantText.length).toBeGreaterThan(1);
    expect(variantText.every((line) => line.length <= 100)).toBe(true);
    expect(collapse(variantText.join(' '))).toBe(collapse(LONG_ITEM_VARIANT));

    // Root field line.
    const premiseAt = outLines.findIndex((line) => line.startsWith('Premise:'));
    const goalAt = outLines.findIndex((line) => line.startsWith('Goal:'));
    const premiseLines = outLines.slice(premiseAt, goalAt);
    expect(premiseLines.length).toBeGreaterThan(1);
    expect(premiseLines.every((line) => line.length <= 100)).toBe(true);
    expect(collapse(premiseLines.join(' '))).toBe(`Premise: ${premise}`);

    // Hint level line.
    const hint = mustSection(sectionOf(step, HINT_LONG));
    const hintLines = hint.split('\n');
    const levelAt = hintLines.findIndex((line) => line.startsWith('Level 1:'));
    const unlockAt = hintLines.findIndex((line) => line.startsWith('Unlock:'));
    const levelLines = hintLines.slice(levelAt, unlockAt);
    expect(levelLines.length).toBeGreaterThan(1);
    expect(levelLines.every((line) => line.length <= 100)).toBe(true);
    expect(collapse(levelLines.join(' '))).toBe(`Level 1: ${LONG_HINT_TEXT}`);

    // Quiz explanation line for the long question.
    const stepLines = step.split('\n');
    const explanationAt = stepLines.findIndex((line) =>
      line.startsWith('Explanation: An integer is a whole number and a string'),
    );
    const onPassAt = stepLines.findIndex((line) => line.startsWith('On pass:'));
    expect(explanationAt).toBeGreaterThanOrEqual(0);
    const explanationLines = stepLines.slice(explanationAt, onPassAt);
    expect(explanationLines.length).toBeGreaterThan(1);
    expect(explanationLines.every((line) => line.length <= 100)).toBe(true);
    expect(collapse(explanationLines.join(' '))).toBe(
      `Explanation: ${LONG_Q_EXPLANATION}`,
    );
    expect(step).toContain(QUESTION_LONG);

    // Actor-state specialDesc line.
    const state = mustSection(sectionOf(step, STATE_LONG));
    const stateLines = state.split('\n');
    const descAt = stateLines.indexOf('The long state waits.');
    expect(descAt).toBeGreaterThanOrEqual(0);
    const specialLines = stateLines
      .slice(descAt + 1)
      .filter((line) => line !== '');
    expect(specialLines.length).toBeGreaterThan(1);
    expect(specialLines.every((line) => line.length <= 100)).toBe(true);
    expect(collapse(specialLines.join(' '))).toBe(collapse(LONG_SPECIAL_DESC));
  });

  it('QR-FMT-20: an exact-width paragraph stays intact, an over-long token is unsplit, and paragraph breaks and bullets survive wrapping', () => {
    const longRun = runCli(['render', AREA_ID], r2Io([longProseQuest()]));
    expectOk(longRun);
    const out = stdoutOf(longRun);
    const item = mustSection(sectionOf(out, ITEM_LONG));
    const lines = item.split('\n');

    expect(EXACT_WIDTH_TEXT).toHaveLength(100);
    expect(lines).toContain(EXACT_WIDTH_TEXT);

    const tokenLine = lines.find((line) => line.includes(LONG_TOKEN)) ?? '';
    expect(tokenLine).not.toBe('');
    expect(tokenLine.length).toBeGreaterThan(100);
    expect(collapse(item)).toContain(LONG_TOKEN);
    expect(collapse(item)).toContain(collapse(LONG_ITEM_DEFAULT));

    const defaultSegment = segmentBetween(item, '**Default**', [
      '**Use text (success)**',
    ]);
    expect(defaultSegment).not.toBe('');
    expect(defaultSegment).toContain('\n\n');
    const bulletAt = lines.findIndex((line) =>
      line.startsWith('- The first long bullet'),
    );
    expect(bulletAt).toBeGreaterThanOrEqual(0);
    expect(lines[bulletAt + 1]).toMatch(/^ {2}\S/);
    const shortAt = lines.indexOf('- A short bullet stays short.');
    expect(shortAt).toBeGreaterThan(bulletAt);
    expect(collapse(lines.slice(bulletAt, shortAt).join(' '))).toBe(
      collapse(`- ${LONG_BULLET}`),
    );
  });
});
