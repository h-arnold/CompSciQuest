// Red tests for the player-facing quest renderer CLI surface (slice
// quest-render-player-facing, rows PF-01, PF-02, PF-03, PF-04, PF-04b, PF-18,
// PF-23 and PF-26). Everything runs through runCli with the in-memory
// ContentIo fake: no real card set, filesystem, clock or network.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import type { MemoryContentIo } from '../fixtures/contentToolchain';
import {
  CLI_AREA_ID,
  CLI_CHAIN_A,
  CLI_CHAIN_B,
  CLI_GROUP,
  CLI_ITEM_KEY,
  CLI_QUEST,
  CLI_QUIZ,
  CLI_SCENE_A1,
  CLI_SCENE_A2,
  CLI_SCENE_B1,
  CLI_SCENE_ONE,
  CLI_SPEC_TOPIC,
  CLI_STEP_A1,
  CLI_STEP_A2,
  CLI_STEP_B1,
  CLI_STEP_ONE,
  NO_PLAYER_FACING_SCENES,
  UPDATED_RENDER_USAGE,
  cliQuest,
  cliRenderIo,
  cliRenderIoWithoutQuests,
  type CliData,
} from '../fixtures/questRenderPlayerFacingCli';

interface CliRun {
  readonly stdout: readonly string[];
  readonly stderr: readonly string[];
  readonly exitCode: number;
}

function render(argv: readonly string[], io: MemoryContentIo): CliRun {
  return runCli(argv, io);
}

function expectOk(run: CliRun): void {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
}

function stdoutOf(run: CliRun): string {
  return run.stdout.join('\n');
}

function stderrOf(run: CliRun): string {
  return run.stderr.join('\n');
}

// The mode's scene prose is the room description. Each marker names one
// room, so its position in the output gives the scene order directly.
const SCENE_MARKERS = [
  CLI_SCENE_ONE,
  CLI_SCENE_A1,
  CLI_SCENE_A2,
  CLI_SCENE_B1,
] as const;

function expectSceneOrder(
  out: string,
  markers: readonly string[],
  labels: readonly string[],
): void {
  const positions = markers.map((marker) => {
    const position = out.indexOf(marker);
    expect(
      position,
      `scene prose '${marker}' must print`,
    ).toBeGreaterThanOrEqual(0);
    return position;
  });
  expect(positions, `scene order must be ${labels.join(' then ')}`).toEqual(
    positions.toSorted((left, right) => left - right),
  );
  for (const marker of markers) {
    expect(out.split(marker), `'${marker}' must print once`).toHaveLength(2);
  }
}

function expectSceneOnly(out: string, printedIds: readonly string[]): void {
  expect(out).not.toMatch(/^#{1,6} /mu);
  expect(out).not.toMatch(/^(?:Quest|Group|Chain|Step|Room):/mu);
  expect(out).not.toContain('Narrative point:');
  expect(out).not.toContain('Outline:');
  expect(out).not.toContain('startingPoint');
  for (const id of printedIds) {
    expect(out, `identifier '${id}' must not print`).not.toContain(id);
  }
}

const ROOT_FIELD_PREFIXES = [
  'Premise:',
  'Goal:',
  'Outline:',
  'Starting point:',
  'Midpoint:',
  'Payoff:',
  'Room:',
  'Spec topic:',
  'Spec reference:',
  'Status:',
  'Teaching:',
  'Completes with:',
] as const;

function expectNoRootFields(out: string): void {
  for (const prefix of ROOT_FIELD_PREFIXES) {
    expect(out, `root field '${prefix}' must not print`).not.toContain(prefix);
  }
}

function expectUsage(argv: readonly string[]): void {
  const io = cliRenderIo();
  const result = render(argv, io);

  expect(result.exitCode).toBe(1);
  expect(result.stdout).toEqual([]);
  expect(result.stderr).toEqual([UPDATED_RENDER_USAGE]);
  expect(io.writes).toEqual([]);
}

function isData(value: unknown): value is CliData {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function records(value: unknown): CliData[] {
  return Array.isArray(value) ? value.filter(isData) : [];
}

function stepOne(quest: CliData): CliData {
  const step = records(quest['steps'])[0];
  if (step === undefined) throw new Error('fixture: step one missing');
  return step;
}

function questWithStepOneReferences(
  references: Record<string, unknown>,
): CliData {
  const quest = cliQuest();
  stepOne(quest)['refs'] = references;
  return quest;
}

function questWithBlankTitle(): CliData {
  const quest = cliQuest();
  quest['title'] = ' '.repeat(3);
  return quest;
}

function expectQuestContent(error: string, id: string): void {
  const line = error
    .split('\n')
    .find((entry) => entry.endsWith('quest-content') && entry.includes(id));
  expect(
    line,
    `stderr must carry a quest-content finding naming ${id}:\n${error}`,
  ).toBeDefined();
  // `path:entry — message — quest-content`, the content:validate format.
  const parts = (line ?? '').split(' — ');
  expect(parts).toHaveLength(3);
  expect(parts[0] ?? '').toContain(':');
  expect(parts[2]).toBe('quest-content');
}

function expectFailure(
  io: MemoryContentIo,
  argv: readonly string[],
  id: string,
): void {
  const result = render(argv, io);

  expect(result.exitCode).not.toBe(0);
  expect(result.stdout).toEqual([]);
  expect(io.writes).toEqual([]);
  expectQuestContent(stderrOf(result), id);
}

// The default render is pinned in full: without --player-facing the renderer
// must emit this exact line sequence (quests.md §8 Player-facing mode — Flag
// grammar: off by default, the default render is unchanged).
const DEFAULT_RENDER = [
  '# The CLI Galleries (quest-pf-cli-hall)',
  '',
  'Premise: The practice desk waits in the first gallery.',
  'Goal: The practice lock stands open.',
  'Outline: Walk the four galleries and open the practice lock.',
  'Starting point: The player arrives in the first gallery.',
  'Midpoint: The player reaches the third alcove.',
  'Payoff: The practice lock stands open.',
  'Room: First Gallery (room-pf-cli-one)',
  'Spec topic: CLI rendering (topic-pf-cli-spec)',
  'Spec reference: §8',
  'Status: covered',
  'Teaching: Rendering, AO1 taught and AO2 assessed.',
  'Completes with: quiz-pf-cli-check',
  '',
  '## Examine the control key in the first gallery. (step-pf-cli-one)',
  '',
  'Room: First Gallery (room-pf-cli-one) · Narrative point: startingPoint · Outline: Examine the control key in the first gallery.',
  '',
  '**Actions**',
  '',
  '- USE control key (item-pf-cli-key) ON practice lock (item-pf-cli-lock) in First Gallery (room-pf-cli-one): sets flag `flag-pf-cli-open`',
  '',
  '**Rooms**',
  '',
  '**First Gallery (room-pf-cli-one)**',
  'The first gallery waits beneath a copper dawn.',
  '',
  '**Items**',
  '',
  '**control key (item-pf-cli-key)**',
  'Item: portable',
  '',
  '**Description**',
  '',
  'A brass key with a paper tag.',
  '',
  '**Targeted uses**',
  '- Use on practice lock (item-pf-cli-lock) in First Gallery (room-pf-cli-one): sets flag `flag-pf-cli-open`',
  '**practice lock (item-pf-cli-lock)**',
  '',
  '**Description**',
  '',
  'A practice lock with four pins.',
  '',
  '**Quizzes**',
  '',
  '**quiz-pf-cli-check**',
  'Topic: CLI rendering (topic-pf-cli-spec)',
  'Pass mark: 1',
  'Score: 1',
  '**Which gallery comes first? (question-pf-cli-check)**',
  '- correct: the copper gallery',
  '- the brass courtyard',
  'Explanation: The copper gallery comes first.',
  'On pass: sets flag `flag-pf-cli-passed`',
  '',
  '**Exit state**',
  '',
  '- On pass: sets flag `flag-pf-cli-passed`',
  '- sets flag `flag-pf-cli-open`',
  '',
  '## Walk the grouped galleries. (group-pf-cli-flow)',
  '',
  'Room: Second Landing (room-pf-cli-a1) · Narrative point: startingPoint · Outline: Walk the grouped galleries.',
  'Chains may be completed in any order.',
  '',
  '### Walk the first pair of galleries. (chain-pf-cli-first)',
  '',
  'Room: Second Landing (room-pf-cli-a1) · Narrative point: startingPoint · Outline: Walk the first pair of galleries.',
  '',
  '#### Cross the second landing. (step-pf-cli-a1)',
  '',
  'Room: Second Landing (room-pf-cli-a1) · Narrative point: startingPoint · Outline: Cross the second landing.',
  '',
  '**Rooms**',
  '',
  '**Second Landing (room-pf-cli-a1)**',
  'The second landing smells of cut grass and rain.',
  '',
  '#### Read the ledger in the third alcove. (step-pf-cli-a2)',
  '',
  'Room: Third Alcove (room-pf-cli-a2) · Narrative point: startingPoint · Outline: Read the ledger in the third alcove.',
  '',
  '**Rooms**',
  '',
  '**Third Alcove (room-pf-cli-a2)**',
  'The third alcove keeps a ledger open at noon.',
  '',
  '### Walk the last gallery. (chain-pf-cli-second)',
  '',
  'Room: Fourth Courtyard (room-pf-cli-b1) · Narrative point: startingPoint · Outline: Walk the last gallery.',
  '',
  '#### Ring the bell in the fourth courtyard. (step-pf-cli-b1)',
  '',
  'Room: Fourth Courtyard (room-pf-cli-b1) · Narrative point: startingPoint · Outline: Ring the bell in the fourth courtyard.',
  '',
  '**Entry state**',
  '',
  '- produced by step-pf-cli-one (quiz-pf-cli-check): passed quiz-pf-cli-check',
  '',
  '**Rooms**',
  '',
  '**Fourth Courtyard (room-pf-cli-b1)**',
  'The fourth courtyard rings with a single brass bell.',
  '',
  '**Quizzes**',
  '',
  '**quiz-pf-cli-check**',
  '*Full text under [step-pf-cli-one](#examine-the-control-key-in-the-first-gallery-step-pf-cli-one).*',
  '',
  '**Exit state**',
  '',
  '- On pass: sets flag `flag-pf-cli-passed`',
] as const;

describe('content:render player-facing CLI (quests.md §8 Player-facing mode)', () => {
  it('PF-01: the default render keeps the full-mode structure and prints no arriving-state line', () => {
    const result = render(['render', CLI_AREA_ID], cliRenderIo());

    expectOk(result);
    const lines = stdoutOf(result).split('\n');
    expect(lines).toContain(
      '## Examine the control key in the first gallery. (step-pf-cli-one)',
    );
    expect(lines).toContain('**Entry state**');
    expect(lines).toContain('**Actions**');
    expect(lines).toContain('**Exit state**');
    expect(lines).toContain(`**control key (${CLI_ITEM_KEY})**`);
    expect(lines.some((line) => line.startsWith('Premise: '))).toBe(true);
    expect(stdoutOf(result)).not.toContain('Arriving state:');
  });

  it('PF-23: the default render is pinned and is not the player-facing output', () => {
    const result = render(['render', CLI_AREA_ID], cliRenderIo());

    expectOk(result);
    expect(result.stdout).toEqual(DEFAULT_RENDER);
    const out = stdoutOf(result);
    expect(out).toMatch(/^# The CLI Galleries \(quest-pf-cli-hall\)$/mu);
    expect(out).toContain('**Entry state**');
    expect(out).toMatch(/^Premise: /mu);
    expect(out).not.toContain('Arriving state:');
  });

  it('PF-02: --player-facing with no slice flag prints every scene in quest order with no headings or root fields', () => {
    const result = render(
      ['render', CLI_AREA_ID, '--player-facing'],
      cliRenderIo(),
    );

    expectOk(result);
    const out = stdoutOf(result);
    expectSceneOrder(out, SCENE_MARKERS, [
      'the ungrouped step',
      'chain A step 1',
      'chain A step 2',
      'chain B step 1',
    ]);
    expectSceneOnly(out, [
      CLI_QUEST,
      CLI_GROUP,
      CLI_CHAIN_A,
      CLI_CHAIN_B,
      CLI_STEP_ONE,
      CLI_STEP_A1,
      CLI_STEP_A2,
      CLI_STEP_B1,
      CLI_SPEC_TOPIC,
    ]);
    expectNoRootFields(out);
  });

  it('PF-03: --player-facing --step prints exactly the selected scene', () => {
    const result = render(
      ['render', CLI_AREA_ID, '--player-facing', '--step', CLI_STEP_A1],
      cliRenderIo(),
    );

    expectOk(result);
    const out = stdoutOf(result);
    expect(out).toContain(CLI_SCENE_A1);
    expect(out.split(CLI_SCENE_A1)).toHaveLength(2);
    for (const marker of [CLI_SCENE_ONE, CLI_SCENE_A2, CLI_SCENE_B1]) {
      expect(out, `unselected scene '${marker}' must not print`).not.toContain(
        marker,
      );
    }
    expectSceneOnly(out, [
      CLI_QUEST,
      CLI_GROUP,
      CLI_CHAIN_A,
      CLI_CHAIN_B,
      CLI_STEP_ONE,
      CLI_STEP_A1,
      CLI_STEP_A2,
      CLI_STEP_B1,
      CLI_SPEC_TOPIC,
    ]);
    expectNoRootFields(out);
  });

  it('PF-03: --player-facing --group prints chain A scenes then chain B scenes in authored order', () => {
    const result = render(
      ['render', CLI_AREA_ID, '--player-facing', '--group', CLI_GROUP],
      cliRenderIo(),
    );

    expectOk(result);
    const out = stdoutOf(result);
    expectSceneOrder(
      out,
      [CLI_SCENE_A1, CLI_SCENE_A2, CLI_SCENE_B1],
      ['chain A step 1', 'chain A step 2', 'chain B step 1'],
    );
    expect(out).not.toContain(CLI_SCENE_ONE);
    expectSceneOnly(out, [
      CLI_QUEST,
      CLI_GROUP,
      CLI_CHAIN_A,
      CLI_CHAIN_B,
      CLI_STEP_ONE,
      CLI_STEP_A1,
      CLI_STEP_A2,
      CLI_STEP_B1,
      CLI_SPEC_TOPIC,
    ]);
    expectNoRootFields(out);
  });

  const grammarCases: [string, string[]][] = [
    [
      '--player-facing with --refs-only',
      ['render', CLI_AREA_ID, '--player-facing', '--refs-only'],
    ],
    [
      '--player-facing with --outline-only',
      ['render', CLI_AREA_ID, '--player-facing', '--outline-only'],
    ],
    [
      'an unknown flag',
      ['render', CLI_AREA_ID, '--player-facing', '--dialogue-only'],
    ],
    [
      '--step with no value',
      ['render', CLI_AREA_ID, '--player-facing', '--step'],
    ],
    [
      '--group with no value',
      ['render', CLI_AREA_ID, '--player-facing', '--group'],
    ],
    [
      '--out with no value',
      ['render', CLI_AREA_ID, '--player-facing', '--out'],
    ],
    [
      'both --step and --group',
      [
        'render',
        CLI_AREA_ID,
        '--player-facing',
        '--step',
        CLI_STEP_A1,
        '--group',
        CLI_GROUP,
      ],
    ],
    ['no area ID', ['render']],
  ];

  it.each(grammarCases)(
    'PF-04: %s exits 1 with the updated usage line on stderr and no stdout render',
    (_label, argv) => {
      expectUsage(argv);
    },
  );

  it('PF-04b: --player-facing --out writes the player-facing bytes to a nested absolute path', () => {
    const selections: [string, string[]][] = [
      ['area', []],
      ['step', ['--step', CLI_STEP_A1]],
      ['group', ['--group', CLI_GROUP]],
    ];

    for (const [label, selection] of selections) {
      const plain = render(
        ['render', CLI_AREA_ID, '--player-facing', ...selection],
        cliRenderIo(),
      );
      expectOk(plain);

      const io = cliRenderIo();
      const outPath = `/virtual/root/player-facing-${label}/nested/render.md`;
      const written = render(
        [
          'render',
          CLI_AREA_ID,
          '--player-facing',
          ...selection,
          '--out',
          outPath,
        ],
        io,
      );

      expectOk(written);
      expect(written.stdout).toEqual([`wrote ${outPath}`]);
      expect(io.writes).toHaveLength(1);
      expect(io.writes[0]?.path).toBe(outPath);
      expect(io.exists(outPath)).toBe(true);
      expect(io.writes[0]?.text).toBe(stdoutOf(plain));
    }
  });

  it('PF-18: an authored empty quests list prints exactly the no-player-facing-scenes line', () => {
    const result = render(
      ['render', CLI_AREA_ID, '--player-facing'],
      cliRenderIo([]),
    );

    expectOk(result);
    expect(result.stdout).toEqual([NO_PLAYER_FACING_SCENES]);
    const out = stdoutOf(result);
    expect(out).not.toContain(`# ${CLI_AREA_ID}`);
    expect(out).not.toContain('No quests authored for this area.');
  });

  it('PF-26: an absent quests.yaml fails with a quest-content finding and no output', () => {
    expectFailure(
      cliRenderIoWithoutQuests(),
      [
        'render',
        CLI_AREA_ID,
        '--player-facing',
        '--out',
        '/virtual/root/failure/absent.md',
      ],
      CLI_AREA_ID,
    );
  });

  it('PF-26: a quests shape failure fails with a quest-content finding and no output', () => {
    expectFailure(
      cliRenderIo([questWithBlankTitle()]),
      [
        'render',
        CLI_AREA_ID,
        '--player-facing',
        '--out',
        '/virtual/root/failure/shape.md',
      ],
      CLI_QUEST,
    );
  });

  it('PF-26: an unresolved ref fails with a quest-content finding and no output', () => {
    expectFailure(
      cliRenderIo([
        questWithStepOneReferences({ puzzles: ['puzzle-pf-cli-missing'] }),
      ]),
      [
        'render',
        CLI_AREA_ID,
        '--player-facing',
        '--out',
        '/virtual/root/failure/unresolved.md',
      ],
      'puzzle-pf-cli-missing',
    );
  });

  it('PF-26: a ref present under the wrong kind fails with a quest-content finding and no output', () => {
    expectFailure(
      cliRenderIo([questWithStepOneReferences({ puzzles: [CLI_QUIZ] })]),
      [
        'render',
        CLI_AREA_ID,
        '--player-facing',
        '--out',
        '/virtual/root/failure/wrong-kind.md',
      ],
      CLI_QUIZ,
    );
  });

  it('PF-26: an unknown --step or --group fails with a quest-content finding and no output', () => {
    for (const [flag, id] of [
      ['--step', 'step-pf-cli-absent'],
      ['--group', 'group-pf-cli-absent'],
    ] as const) {
      expectFailure(
        cliRenderIo(),
        [
          'render',
          CLI_AREA_ID,
          '--player-facing',
          flag,
          id,
          '--out',
          '/virtual/root/failure/unknown-slice.md',
        ],
        id,
      );
    }
  });
});
