// Red tests for the quest renderer modes and slices (slice R1). Everything
// runs through runCli with the in-memory ContentIo fake: no real card set,
// filesystem, clock or network.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  QUIZ,
  SPEC_TOPIC,
  renderIo,
  skeletonQuest,
  stdoutOf,
  traceLine,
  ROOM_BAY,
  ROOM_HALL,
  type Data,
  type RenderRun,
} from '../fixtures/questRender';
import type { MemoryContentIo } from '../fixtures/contentToolchain';
import { r2Io, selectionQuest } from '../fixtures/questRenderR2';

function render(argv: readonly string[], io: MemoryContentIo): RenderRun {
  return runCli(argv, io);
}

function expectOk(run: RenderRun): void {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
}

// Lines under one heading, up to the next heading, blank lines dropped.
function sectionAfter(out: string, heading: string): string[] {
  const lines = out.split('\n');
  const start = lines.indexOf(heading);
  expect(start, `heading '${heading}' must print`).toBeGreaterThanOrEqual(0);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith('#'));
  return (end === -1 ? rest : rest.slice(0, end)).filter(
    (line) => line.trim().length > 0,
  );
}

describe('content:render modes (quests.md §8, P §5.10)', () => {
  it('QR-MODE-01: --refs-only prints headings, trace lines and ref lists only', () => {
    const result = render(['render', AREA_ID, '--refs-only'], renderIo());

    expectOk(result);
    const out = stdoutOf(result);
    expect(out).toContain('# The Binary Hall (quest-binary-hall)');
    expect(out).toContain('## The sorting group (group-bins)');
    expect(out).toContain(
      '### Sort the whole-number samples. (chain-integers)',
    );
    expect(out).toContain(
      '#### Put the whole number in its bin. (step-integer-sample)',
    );
    expect(
      sectionAfter(
        out,
        '#### Put the whole number in its bin. (step-integer-sample)',
      ),
    ).toEqual([
      traceLine(
        'Binary Hall',
        ROOM_HALL,
        'startingPoint',
        'Put the whole number in its bin.',
      ),
      'Rooms: room-sort-bay',
      'Items: item-sort-plate, item-register-cache',
      'Scenery: scenery-sample-hangers',
      'Actors: npc-archivist',
      'ActorStates: actorstate-ready, actorstate-recruited',
      'Topics: topic-data-types',
      'Nodes: node-data-types',
      'Puzzles: puzzle-sort-types',
    ]);
    // No card prose, actions or entry state in this mode.
    expect(out).not.toContain('A hall of five type bins.');
    expect(out).not.toContain('A small cache of registers.');
    expect(out).not.toContain('Entry state');
    expect(out).not.toContain('Actions');
    expect(out).not.toContain('Exit state');
  });

  it('QR-MODE-01: --refs-only renders a draft skeleton with an unresolved completesWith', () => {
    const result = render(
      ['render', AREA_ID, '--refs-only'],
      renderIo([skeletonQuest()]),
    );

    expectOk(result);
    expect(result.stdout).toContain('# The Skeleton (quest-skeleton)');
    expect(result.stdout).toContain('## Sketch the beat. (step-skeleton)');
    expect(result.stdout).toContain('Completes with: puzzle-allocated');
    expect(
      stdoutOf(result)
        .split('\n')
        .some((line) => line.startsWith('Items:')),
    ).toBe(false);
  });

  it('QR-MODE-02: --outline-only prints the root arc and every outline with its trace line', () => {
    const result = render(['render', AREA_ID, '--outline-only'], renderIo());

    expectOk(result);
    const out = stdoutOf(result);
    expect(out).toContain('Premise: The bins are unsorted.');
    expect(out).toContain('Goal: The samples are sorted.');
    expect(out).toContain('Outline: Sort the samples and pass the quiz.');
    expect(result.stdout).not.toContain(`Room: Binary Hall (${ROOM_HALL})`);
    expect(out).not.toContain('Starting point:');
    expect(out).not.toContain('Midpoint:');
    expect(out).not.toContain('Payoff:');
    expect(out).not.toContain('Spec topic:');
    expect(out).not.toContain('Teaching:');
    expect(out).not.toContain('Completes with:');
    expect(out).toContain('## The sorting group (group-bins)');
    expect(out).toContain(
      '### Sort the whole-number samples. (chain-integers)',
    );
    expect(out).toContain('### Sort the text samples. (chain-strings)');
    expect(out).toContain(
      '#### Put the whole number in its bin. (step-integer-sample)',
    );
    expect(out).toContain('#### Pass the integer quiz. (step-integer-quiz)');
    expect(out).toContain('#### Put the text in its bin. (step-string-sample)');
    expect(out).toContain('## Take the key from its nail. (step-take-key)');
    expect(out).toContain(
      traceLine(
        'Binary Hall',
        ROOM_HALL,
        'startingPoint',
        'Put the whole number in its bin.',
      ),
    );
    // The group carries a title, so its outline prints only in this trace
    // line; the group room and point are inherited by the chains.
    expect(out).toContain(
      traceLine(
        'Sort Bay',
        ROOM_BAY,
        'startingPoint',
        'Read each bin and its sample.',
      ),
    );
    // A chain that declares its own room keeps it.
    expect(out).toContain(
      traceLine(
        'Binary Hall',
        ROOM_HALL,
        'startingPoint',
        'Sort the whole-number samples.',
      ),
    );
    // A chain with no room inherits the group's.
    expect(out).toContain(
      traceLine(
        'Sort Bay',
        ROOM_BAY,
        'startingPoint',
        'Sort the text samples.',
      ),
    );
    expect(out).not.toContain('Items:');
    expect(out).not.toContain('Puzzles:');
  });

  it('QR-MODE-02: a slice flag never expands refs under --outline-only', () => {
    const plain = render(['render', AREA_ID, '--outline-only'], renderIo());
    const sliced = render(
      ['render', AREA_ID, '--outline-only', '--step', 'step-integer-sample'],
      renderIo(),
    );

    expectOk(plain);
    expectOk(sliced);
    expect(stdoutOf(sliced)).toBe(stdoutOf(plain));
    expect(stdoutOf(sliced)).not.toContain('Items:');
  });

  it('QR-MODE-02: --outline-only never resolves completesWith', () => {
    const result = render(
      ['render', AREA_ID, '--outline-only'],
      renderIo([skeletonQuest()]),
    );

    expectOk(result);
    expect(stdoutOf(result)).not.toContain('Completes with:');
  });

  it('QR-MODE-03: --step prints root fields, ancestor outlines and the one step in full', () => {
    const result = render(
      ['render', AREA_ID, '--step', 'step-integer-sample'],
      renderIo(),
    );

    expectOk(result);
    const out = stdoutOf(result);
    expect(out).toContain('# The Binary Hall (quest-binary-hall)');
    expect(out).toContain('Premise: The bins are unsorted.');
    expect(out).toContain('## The sorting group (group-bins)');
    expect(out).toContain(
      '### Sort the whole-number samples. (chain-integers)',
    );
    expect(out).toContain(
      '#### Put the whole number in its bin. (step-integer-sample)',
    );
    // A full slice render prints the item artefact bold lead-in, not the ID list.
    expect(out.split('\n')).toContain('**sort plate (item-sort-plate)**');
    expect(out).toContain('A plate that sorts samples.');
    expect(out).not.toContain('Items: item-sort-plate, item-register-cache');
    expect(out).not.toContain(
      '#### Pass the integer quiz. (step-integer-quiz)',
    );
    expect(out).not.toContain('### Sort the text samples. (chain-strings)');
    expect(out).not.toContain('## Take the key from its nail. (step-take-key)');
  });

  it('QR-MODE-03: --group prints root fields and the whole group', () => {
    const result = render(
      ['render', AREA_ID, '--group', 'group-bins'],
      renderIo(),
    );

    expectOk(result);
    const out = stdoutOf(result);
    expect(out).toContain('Premise: The bins are unsorted.');
    expect(out).toContain('## The sorting group (group-bins)');
    expect(out).toContain(
      '### Sort the whole-number samples. (chain-integers)',
    );
    expect(out).toContain('### Sort the text samples. (chain-strings)');
    expect(out).toContain(
      '#### Put the whole number in its bin. (step-integer-sample)',
    );
    expect(out).toContain('#### Pass the integer quiz. (step-integer-quiz)');
    expect(out).toContain('#### Put the text in its bin. (step-string-sample)');
    expect(out).not.toContain('## Take the key from its nail. (step-take-key)');
  });

  it('QR-MODE-03: --refs-only overrides a slice and prints no prose', () => {
    for (const slice of [
      ['--step', 'step-integer-sample'],
      ['--group', 'group-bins'],
    ] as const) {
      const result = render(
        ['render', AREA_ID, '--refs-only', ...slice],
        renderIo(),
      );

      expectOk(result);
      const out = stdoutOf(result);
      expect(out).toContain('Items: item-sort-plate, item-register-cache');
      expect(out).not.toContain('A hall of five type bins.');
      expect(out).not.toContain('A small cache of registers.');
    }
  });

  it('QR-MODE-03: --outline-only overrides a group slice', () => {
    const plain = render(['render', AREA_ID, '--outline-only'], renderIo());
    const sliced = render(
      ['render', AREA_ID, '--outline-only', '--group', 'group-bins'],
      renderIo(),
    );

    expectOk(plain);
    expectOk(sliced);
    expect(stdoutOf(sliced)).toBe(stdoutOf(plain));
  });
});

const ANY_ORDER_LINE = 'Chains may be completed in any order.';

// F6: a group that authors no room spans several rooms through its chains,
// so its trace line must not claim the inherited quest room.
function unroutedGroupQuest(): Data {
  return {
    id: 'quest-unrouted-group',
    title: 'The Unrouted Group Quest',
    premise: 'Two chains run in different rooms.',
    goal: 'The group trace claims no room.',
    outline: 'Do two things in any order.',
    startingPoint: 'Nothing is done.',
    midpoint: 'One chain is underway.',
    payoff: 'Both chains are done.',
    room: ROOM_HALL,
    specTopics: [SPEC_TOPIC],
    teaching: 'data-types, AO1 taught.',
    completesWith: QUIZ,
    steps: [
      {
        id: 'group-unrouted',
        title: 'The unrouted group',
        narrativePoint: 'startingPoint',
        outline: 'Do the two things.',
        chains: [
          {
            id: 'chain-unrouted-a',
            outline: 'Do the first thing.',
            steps: [
              {
                id: 'step-unrouted-a',
                outline: 'Do the first thing.',
                refs: { items: ['item-sort-plate'] },
              },
            ],
          },
          {
            id: 'chain-unrouted-b',
            outline: 'Do the second thing.',
            steps: [
              {
                id: 'step-unrouted-b',
                outline: 'Do the second thing.',
                refs: { quizzes: [QUIZ] },
              },
            ],
          },
        ],
      },
    ],
  };
}

describe('content:render group presentation (F3, F6)', () => {
  it('QR-MODE-04/QR-UNCH-05: full, refs-only and outline-only print group and chain trace lines with a literal in-any-order marker (F3)', () => {
    for (const flags of [[], ['--refs-only'], ['--outline-only']] as const) {
      const result = render(['render', AREA_ID, ...flags], renderIo());
      expectOk(result);
      const out = stdoutOf(result);

      expect(out, `mode ${flags.join(' ')}`).toContain('in any order');
      expect(
        sectionAfter(out, '## The sorting group (group-bins)'),
        `mode ${flags.join(' ')}`,
      ).toEqual([
        traceLine(
          'Sort Bay',
          ROOM_BAY,
          'startingPoint',
          'Read each bin and its sample.',
        ),
        ANY_ORDER_LINE,
      ]);
      expect(
        sectionAfter(
          out,
          '### Sort the whole-number samples. (chain-integers)',
        ),
        `mode ${flags.join(' ')}`,
      ).toEqual([
        traceLine(
          'Binary Hall',
          ROOM_HALL,
          'startingPoint',
          'Sort the whole-number samples.',
        ),
      ]);
      expect(
        sectionAfter(out, '### Sort the text samples. (chain-strings)'),
        `mode ${flags.join(' ')}`,
      ).toEqual([
        traceLine(
          'Sort Bay',
          ROOM_BAY,
          'startingPoint',
          'Sort the text samples.',
        ),
      ]);
    }
  });

  it('QR-MODE-05: a group with no authored room prints no room in its trace line, while chains keep inheritance (F6)', () => {
    for (const flags of [[], ['--refs-only'], ['--outline-only']] as const) {
      const result = render(
        ['render', AREA_ID, ...flags],
        renderIo([unroutedGroupQuest()]),
      );
      expectOk(result);
      const out = stdoutOf(result);

      expect(
        sectionAfter(out, '## The unrouted group (group-unrouted)'),
        `mode ${flags.join(' ')}`,
      ).toEqual([
        'Narrative point: startingPoint · Outline: Do the two things.',
        ANY_ORDER_LINE,
      ]);
      // A chain with no room of its own still inherits the quest room.
      expect(out).toContain(
        traceLine(
          'Binary Hall',
          ROOM_HALL,
          'startingPoint',
          'Do the first thing.',
        ),
      );
    }
  });
});

function headingLinesOf(out: string): string[] {
  return out.split('\n').filter((line) => /^#{1,6} /.test(line));
}

describe('quest render format: headings and mode overrides (P0, P1, P3)', () => {
  it('QR-FMT-01: a blank line precedes and follows every heading and variant header', () => {
    const result = render(['render', AREA_ID], renderIo());
    expectOk(result);
    const lines = stdoutOf(result).split('\n');
    expect(lines[0]).toMatch(/^# /);
    for (const [index, line] of lines.entries()) {
      if (/^#{1,6} /.test(line)) {
        if (index > 0) expect(lines[index - 1], line).toBe('');
        if (index < lines.length - 1) expect(lines[index + 1], line).toBe('');
      }
      if (!line.startsWith('**Variant')) {
        continue;
      }

      expect(index, line).toBeGreaterThan(0);
      expect(lines[index - 1], line).toBe('');
    }
    expect(lines.some((line) => line.startsWith('**Variant'))).toBe(true);
    expect(lines.some((line) => line.startsWith('#'))).toBe(true);
  });

  it('QR-FMT-06: headings exist only for quest, group, chain and step at levels 1, 2, 3 and 2 or 4', () => {
    const full = render(['render', AREA_ID], renderIo());
    expectOk(full);
    expect(headingLinesOf(stdoutOf(full))).toEqual([
      '# The Binary Hall (quest-binary-hall)',
      '## The sorting group (group-bins)',
      '### Sort the whole-number samples. (chain-integers)',
      '#### Put the whole number in its bin. (step-integer-sample)',
      '#### Pass the integer quiz. (step-integer-quiz)',
      '### Sort the text samples. (chain-strings)',
      '#### Put the text in its bin. (step-string-sample)',
      '## Take the key from its nail. (step-take-key)',
    ]);

    const stepped = render(
      ['render', AREA_ID, '--step', 'step-integer-sample'],
      renderIo(),
    );
    expectOk(stepped);
    expect(headingLinesOf(stdoutOf(stepped))).toEqual([
      '# The Binary Hall (quest-binary-hall)',
      '## The sorting group (group-bins)',
      '### Sort the whole-number samples. (chain-integers)',
      '#### Put the whole number in its bin. (step-integer-sample)',
    ]);

    const grouped = render(
      ['render', AREA_ID, '--group', 'group-bins'],
      renderIo(),
    );
    expectOk(grouped);
    const groupedHeadings = headingLinesOf(stdoutOf(grouped));
    for (const line of groupedHeadings) {
      expect(line).not.toMatch(/^#{5,6} /);
    }
    expect(groupedHeadings).toHaveLength(7);
  });

  it('QR-VAR-16: mode flags override slices so no variant text prints under refs-only or outline-only', () => {
    const referencesSliced = render(
      ['render', AREA_ID, '--refs-only', '--step', 'step-select-consume'],
      r2Io([selectionQuest()]),
    );
    expectOk(referencesSliced);
    const referencesOut = stdoutOf(referencesSliced);
    expect(referencesOut).toContain('Items: item-select-plate');
    expect(referencesOut).not.toContain('The sibling flag selects this plate.');
    expect(referencesOut).not.toContain('A plain select plate.');
    expect(referencesOut).not.toContain('**Variant');
    expect(referencesOut).not.toContain('**Default**');

    const outlinePlain = render(
      ['render', AREA_ID, '--outline-only'],
      r2Io([selectionQuest()]),
    );
    const outlineSliced = render(
      ['render', AREA_ID, '--outline-only', '--step', 'step-select-consume'],
      r2Io([selectionQuest()]),
    );
    expectOk(outlinePlain);
    expectOk(outlineSliced);
    expect(stdoutOf(outlineSliced)).toBe(stdoutOf(outlinePlain));
    expect(stdoutOf(outlineSliced)).not.toContain(
      'The sibling flag selects this plate.',
    );
    expect(stdoutOf(outlineSliced)).not.toContain('**Variant');
  });
});
