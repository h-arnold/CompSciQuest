// Red tests for the quest renderer model walk (slice R1): inheritance,
// narrative-point rules, completesWith modes, structural failures and
// determinism. Everything runs through runCli with the in-memory ContentIo
// fake: no real card set, filesystem, clock or network.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  baseQuest,
  chainOf,
  groupOf,
  PUZZLE,
  questEntries,
  QUIZ,
  renderIo,
  skeletonResolvedQuest,
  stderrOf,
  stdoutOf,
  stepOf,
  traceLine,
  ROOM_BAY,
  ROOM_HALL,
  ungroupedStep,
  zeroEntryQuest,
  type Data,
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

describe('quest render model walk (quests.md §2, §5, §9, P §5.4)', () => {
  it('QR-STP-01: effective room resolves step, chain, group then quest in every trace line', () => {
    const quest = baseQuest();
    // The step declares a room its chain does not, so "step wins" is
    // discriminated from "the walk inherited the chain's room".
    stepOf(chainOf(groupOf(quest)))['room'] = ROOM_BAY;
    const result = render(['render', AREA_ID], renderIo([quest]));

    expectOk(result);
    const out = stdoutOf(result);
    // Step room wins over the chain's ROOM_HALL.
    expect(out).toContain(
      traceLine(
        'Sort Bay',
        ROOM_BAY,
        'startingPoint',
        'Put the whole number in its bin.',
      ),
    );
    // Chain room inherited.
    expect(out).toContain(
      traceLine(
        'Binary Hall',
        ROOM_HALL,
        'startingPoint',
        'Pass the integer quiz.',
      ),
    );
    // Group room inherited.
    expect(out).toContain(
      traceLine(
        'Sort Bay',
        ROOM_BAY,
        'startingPoint',
        'Put the text in its bin.',
      ),
    );
    // Quest room inherited by the ungrouped step.
    expect(out).toContain(
      traceLine(
        'Binary Hall',
        ROOM_HALL,
        'midpoint',
        'Take the key from its nail.',
      ),
    );
  });

  it('QR-STP-02: an ungrouped step without a narrative point fails the render', () => {
    const quest = baseQuest();
    delete ungroupedStep(quest)['narrativePoint'];

    const result = render(['render', AREA_ID], renderIo([quest]));

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toEqual([]);
    expectQuestContent(stderrOf(result), 'step-take-key');
  });

  it('QR-STP-02: a grouped step inherits its group narrative point', () => {
    const result = render(['render', AREA_ID], renderIo());

    expectOk(result);
    expect(stdoutOf(result)).toContain(
      traceLine(
        'Binary Hall',
        ROOM_HALL,
        'startingPoint',
        'Pass the integer quiz.',
      ),
    );
  });

  it('QR-STP-02: a grouped step with a different narrative point fails the render', () => {
    const quest = baseQuest();
    stepOf(chainOf(groupOf(quest)))['narrativePoint'] = 'payoff';

    const result = render(['render', AREA_ID], renderIo([quest]));

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toEqual([]);
    expectQuestContent(stderrOf(result), 'step-integer-sample');
  });

  it('QR-STP-03: decreasing narrative points along ordered entries fail the render', () => {
    const quest = baseQuest();
    const entries = questEntries(quest);
    // midpoint step first, then the startingPoint group.
    quest['steps'] = [entries[1], entries[0]];

    const result = render(['render', AREA_ID], renderIo([quest]));

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toEqual([]);
    expectQuestContent(stderrOf(result));
  });

  it('QR-STP-03: a group contributes its single effective point to every step', () => {
    const result = render(['render', AREA_ID], renderIo());

    expectOk(result);
    const out = stdoutOf(result);
    for (const outline of [
      'Put the whole number in its bin.',
      'Pass the integer quiz.',
      'Put the text in its bin.',
    ]) {
      const trace = out
        .split('\n')
        .find((line) => line.includes(`Outline: ${outline}`));
      expect(trace, `trace line for '${outline}' must print`).toBeDefined();
      expect(trace).toContain('Narrative point: startingPoint');
    }
  });

  it('QR-CW-01: an unresolved completesWith fails expanding renders only', () => {
    const quest = baseQuest();
    quest['completesWith'] = 'puzzle-allocated';

    const full = render(['render', AREA_ID], renderIo([quest]));
    expect(full.exitCode).toBe(1);
    expect(full.stdout).toEqual([]);
    expectQuestContent(stderrOf(full), 'puzzle-allocated');

    const slice = render(
      ['render', AREA_ID, '--step', 'step-integer-sample'],
      renderIo([quest]),
    );
    expect(slice.exitCode).toBe(1);
    expectQuestContent(stderrOf(slice), 'puzzle-allocated');

    const references = render(
      ['render', AREA_ID, '--refs-only'],
      renderIo([quest]),
    );
    expectOk(references);
    expect(references.stdout).toContain('Completes with: puzzle-allocated');

    const outline = render(
      ['render', AREA_ID, '--outline-only'],
      renderIo([quest]),
    );
    expectOk(outline);
    expect(stdoutOf(outline)).not.toContain('Completes with:');
  });

  it('QR-CW-01: a final step refing another quiz fails only the full render', () => {
    const quest = baseQuest();
    ungroupedStep(quest)['refs'] = { puzzles: [PUZZLE] };

    const full = render(['render', AREA_ID], renderIo([quest]));
    expect(full.exitCode).toBe(1);
    expect(full.stdout).toEqual([]);
    expectQuestContent(stderrOf(full), QUIZ);

    const slice = render(
      ['render', AREA_ID, '--step', 'step-take-key'],
      renderIo([quest]),
    );
    expectOk(slice);

    const references = render(
      ['render', AREA_ID, '--refs-only'],
      renderIo([quest]),
    );
    expectOk(references);

    const outline = render(
      ['render', AREA_ID, '--outline-only'],
      renderIo([quest]),
    );
    expectOk(outline);
  });

  it('QR-CW-01: a skeleton final step with no refs renders with the not-yet-refed annotation', () => {
    const result = render(
      ['render', AREA_ID],
      renderIo([skeletonResolvedQuest()]),
    );

    expectOk(result);
    // F8: the quiz carries no name, so no parenthesised suffix prints.
    expect(stdoutOf(result)).toContain(
      `Completes with: ${QUIZ} (not yet refed)`,
    );
  });

  it('QR-CW-01: a zero-entry quest renders with the not-yet-refed annotation', () => {
    const result = render(['render', AREA_ID], renderIo([zeroEntryQuest()]));

    expectOk(result);
    // F8: the quiz carries no name, so no parenthesised suffix prints.
    expect(stdoutOf(result)).toContain(
      `Completes with: ${QUIZ} (not yet refed)`,
    );
  });

  const structuralCases: [string, (quest: Data) => void][] = [
    [
      'a group with one chain',
      (quest) => {
        groupOf(quest)['chains'] = [chainOf(groupOf(quest))];
      },
    ],
    [
      'a chain with zero steps',
      (quest) => {
        chainOf(groupOf(quest))['steps'] = [];
      },
    ],
    [
      'steps inside a step',
      (quest) => {
        stepOf(chainOf(groupOf(quest)))['steps'] = [
          { id: 'step-nested', outline: 'Nested.', refs: {} },
        ];
      },
    ],
    [
      'a chain outside a group',
      (quest) => {
        quest['steps'] = [
          {
            id: 'chain-stray',
            outline: 'A stray chain.',
            steps: [{ id: 'step-stray', outline: 'Stray.', refs: {} }],
          },
        ];
      },
    ],
    [
      'a grouped step with a differing narrativePoint',
      (quest) => {
        stepOf(chainOf(groupOf(quest)))['narrativePoint'] = 'payoff';
      },
    ],
  ];

  it.each(structuralCases)(
    'QR-MDL-01: %s fails the render with quest-content findings',
    (_label, mutate) => {
      const quest = baseQuest();
      mutate(quest);

      const result = render(['render', AREA_ID], renderIo([quest]));

      expect(result.exitCode).toBe(1);
      expect(result.stdout).toEqual([]);
      expectQuestContent(stderrOf(result));
    },
  );

  it('QR-DET-01: two renders of the same card set are byte-identical', () => {
    const first = render(['render', AREA_ID], renderIo());
    const second = render(['render', AREA_ID], renderIo());

    expectOk(first);
    expectOk(second);
    expect(stdoutOf(first).length).toBeGreaterThan(0);
    expect(first.stdout).toEqual(second.stdout);
    expect(stdoutOf(first)).toBe(stdoutOf(second));
  });

  it('QR-DET-01: ref lists follow authored declaration order, never ID sorting', () => {
    const result = render(['render', AREA_ID, '--refs-only'], renderIo());

    expectOk(result);
    const out = stdoutOf(result);
    expect(out).toContain('Items: item-sort-plate, item-register-cache');
    expect(out).not.toContain('Items: item-register-cache, item-sort-plate');
  });
});
