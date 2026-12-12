// Red tests for R3 Actions derivation (matrix QR-ACT-01..04) and the Actions
// block position (quests.md §8, quests-renderer plan §5.7, §5.10). Everything
// runs through runCli with the in-memory ContentIo fake: no real card set,
// filesystem, clock, randomness or network.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import { isPutDestructive } from '../../tools/content/gates/common';
import { AUTHORED_USES } from '../../src/core/commands/interactionTables';
import {
  AREA_ID,
  ITEM_CACHE,
  ROOM_BAY,
  ROOM_HALL,
  SCENERY_HANGERS,
  SPEC_TOPIC,
  stdoutOf,
  type Data,
  type RenderRun,
} from '../fixtures/questRender';
import {
  blockUnder,
  lineWith,
  sectionOf,
} from '../fixtures/questRenderR2Output';
import { entryQuest, PUZZLE_CONSUMER, r2Io } from '../fixtures/questRenderR2';
import {
  BURNER_FLAG,
  BURNER_ITEM,
  BURNER_ROOM,
  ITEM_CONTAINER,
  ITEM_USE,
  MESSAGE_TEXT,
  PUZZLE_R3_PRODUCER,
  PUT_SPECIFIC_ROW,
  PUT_WILDCARD_ROW,
  messageQuest,
  positionQuest,
  proseQuest,
  putsQuest,
  r3Io,
  sceneryQuest,
  topicsQuest,
  usesQuest,
} from '../fixtures/questRenderR3';

const PROMPT_TYPES = '(You could ask about data types.)';
const PROMPT_TOKEN = '(You could hand over the cache.)';

function render(quests: readonly Data[]) {
  return runCli(['render', AREA_ID], r3Io(quests));
}

function expectOk(run: RenderRun): string {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

function lineIndex(block: string, token: string): number {
  return block.split('\n').findIndex((line) => line.includes(token));
}

function linesMatching(block: string, pattern: RegExp): readonly string[] {
  return block.split('\n').filter((line) => pattern.test(line));
}

function labelIndex(section: string, label: string): number {
  return section.split('\n').indexOf(`**${label}**`);
}

// Each documented block label exists and prints in the given order.
function expectBlockOrder(section: string, labels: readonly string[]): void {
  const indices = labels.map((label) => labelIndex(section, label));
  for (const [position, index] of indices.entries()) {
    expect(
      index,
      `${labels[position]} label must print`,
    ).toBeGreaterThanOrEqual(0);
  }
  for (let position = 1; position < indices.length; position += 1) {
    expect(
      indices[position - 1] ?? -1,
      `${labels[position - 1]} must print before ${labels[position]}`,
    ).toBeLessThan(indices[position] ?? -1);
  }
}

describe('quest render actions (quests.md §6, §8, P §5.7)', () => {
  it('QR-ACT-01: targetedUses rows print with room, requires and effects, effective room first and declaration order within it', () => {
    // F1 expectation update: a row now prints only at its credited
    // producing step, so the bay-room row needs a bay step refing the
    // item (added here) instead of printing under the hall step.
    const quest = usesQuest();
    (quest['steps'] as Data[]).push({
      id: 'step-actions-uses-bay',
      outline: 'Beat step-actions-uses-bay.',
      narrativePoint: 'midpoint',
      room: ROOM_BAY,
      refs: { items: [ITEM_USE], puzzles: [PUZZLE_R3_PRODUCER] },
    });
    const out = expectOk(render([quest]));
    const actions = blockUnder(sectionOf(out, 'step-actions-uses'), 'Actions');
    const bayActions = blockUnder(
      sectionOf(out, 'step-actions-uses-bay'),
      'Actions',
    );

    expect(actions).not.toBe('');
    // One USE line per credited row in this step: the two hall rows.
    expect(linesMatching(actions, /\bUSE\b/)).toHaveLength(2);

    const first = lineWith(actions, 'use-hall-first');
    const second = lineWith(actions, 'use-hall-second');
    const other = lineWith(bayActions, 'use-bay');
    expect(first, 'the first effective-room row must print').not.toBe('');
    expect(second, 'the second effective-room row must print').not.toBe('');
    expect(other, 'the other-room row must print').not.toBe('');

    expect(first).toMatch(/USE\b.*calibration dial/);
    expect(first).toMatch(/ON\b.*register cache/);
    expect(first).toContain('Binary Hall');
    expect(first).toContain(ROOM_HALL);
    expect(first).toMatch(/requires/i);
    expect(first).toContain('bins-labelled');
    expect(first).toContain('use-hall-first');
    expect(first).toContain('gift token');
    expect(first).not.toContain('use-hall-second');
    expect(first).not.toContain('use-bay');

    expect(second).toMatch(/ON\b.*sort plate/);
    expect(second).toContain('Binary Hall');
    expect(second).toContain(ROOM_HALL);
    expect(second).toContain('bay-entered');
    expect(second).not.toContain('use-bay');

    expect(other).toMatch(/ON\b.*sort plate/);
    expect(other).toContain('Sort Bay');
    expect(other).toContain(ROOM_BAY);
    expect(other).toContain('cooling-fitted');

    // Declaration order within the credited room (row A before row C as
    // declared A, B, C); the bay row prints under the bay step, not here.
    expect(lineIndex(actions, 'use-hall-first')).toBeLessThan(
      lineIndex(actions, 'use-hall-second'),
    );
    expect(actions).not.toContain('use-bay');
    expect(linesMatching(bayActions, /\bUSE\b/)).toHaveLength(1);
  });

  it('QR-ACT-02: targetedPuts rows print as PUT lines with room, destructive marker and effects, and a wildcard row is attributed by refed target and room', () => {
    // The destructive expectation is the canonical predicate's, not a copy.
    const specificEffects = (PUT_SPECIFIC_ROW['effects'] ??
      []) as readonly Record<string, unknown>[];
    expect(isPutDestructive(PUT_SPECIFIC_ROW, specificEffects)).toBe(true);
    expect(isPutDestructive(PUT_WILDCARD_ROW, [])).toBe(false);

    // F1 expectation update: the named put row credits only a step
    // refing its put item, so the hall step refs the cache here (the
    // fixture refs only the target, which credits the wildcard alone).
    const quest = putsQuest();
    const hallReferences = (quest['steps'] as Data[])[0]?.['refs'] as Data;
    (hallReferences['items'] as string[]).push(ITEM_CACHE);
    const out = expectOk(render([quest]));
    const hall = sectionOf(out, 'step-actions-puts-hall');
    const actions = blockUnder(hall, 'Actions');

    expect(actions).not.toBe('');
    // Three PUT lines: the named sort-bin row, the wildcard sort-bin
    // row, and the scenery hangers row naming the same put item,
    // which the hall step now credits by refing the cache.
    expect(linesMatching(actions, /\bPUT\b/)).toHaveLength(3);

    const specific = lineWith(actions, 'put-cache-stored');
    const wildcard = lineWith(actions, 'put-any-filed');
    expect(specific, 'the specific put row must print').not.toBe('');
    expect(wildcard, 'the wildcard put row must print').not.toBe('');

    expect(specific).toMatch(/PUT\b.*register cache.*INTO\b.*sorting bin/);
    expect(specific).toContain('Binary Hall');
    expect(specific).toContain(ROOM_HALL);
    expect(specific).toMatch(/destro/i);
    // Effect summary: the stored flag and the remove marker for this row.
    expect(specific).toContain('put-cache-stored');
    expect(specific).toMatch(/removes .*register cache/);

    expect(wildcard).toMatch(/PUT\b.*any item.*INTO\b.*sorting bin/);
    expect(wildcard).toContain('Binary Hall');
    expect(wildcard).toContain(ROOM_HALL);
    expect(wildcard).not.toMatch(/destro/i);
    expect(wildcard).toContain('put-any-filed');

    // The same target in another room: neither row prints here. The
    // wildcard row belongs to the step refing the target in the row's
    // room, and the named row to the step refing its put item in that
    // room; this bay step refs neither in the hall (F1). It also refs no
    // item that declares a credited use row, so the block is omitted.
    const bay = sectionOf(out, 'step-actions-puts-bay');
    const bayActions = blockUnder(bay, 'Actions');
    expect(bayActions).toBe('');
    expect(bay.split('\n')).not.toContain('**Actions**');
    // The prompt still prints under Topics, but never as an Actions bullet.
    expect(bay).not.toContain(`- ${PROMPT_TYPES}`);
    expect(bay).not.toContain('put-cache-stored');
    expect(bay).not.toContain('put-any-filed');
    expect(bay).not.toContain('any item');
  });

  it('QR-ACT-01: a message effect is summarised as presence in Actions, never its full text', () => {
    const out = expectOk(render([messageQuest()]));
    const actions = blockUnder(
      sectionOf(out, 'step-actions-message'),
      'Actions',
    );

    expect(actions).not.toBe('');
    const row = lineWith(actions, 'dial-spoke');
    expect(row, 'the message row must print').not.toBe('');

    // One line per row (P §5.7): the message never spills onto an indented
    // continuation line.
    const printed = actions.split('\n').filter((line) => line.length > 0);
    expect(printed).toHaveLength(1);
    expect(printed[0] ?? '').toMatch(/^- /);

    // Presence marker, not the text: §5.7 summarises a message as presence in
    // Actions, while §5.8 keeps the full text for the artefact printers.
    expect(row).toMatch(/message/i);
    expect(actions).not.toContain(MESSAGE_TEXT);
  });

  it('QR-ACT-02: a scenery-declared put row labels the target with the scenery name, never its bare ID', () => {
    const out = expectOk(render([sceneryQuest()]));
    const actions = blockUnder(
      sectionOf(out, 'step-actions-scenery'),
      'Actions',
    );

    expect(actions).not.toBe('');
    const row = lineWith(actions, 'scenery-filed');
    expect(row, 'the scenery-declared put row must print').not.toBe('');
    expect(row).toMatch(/PUT\b.*register cache.*INTO\b/);
    // The target label resolves through the scenery slot (P §5.3, §5.6): it
    // starts with the canonical alias, and the ID alone is never the label.
    expect(row).toMatch(/INTO sample hangers(?: \(| in )/);
    expect(row).not.toMatch(new RegExp(`INTO ${SCENERY_HANGERS} `));
  });

  it('QR-ACT-05: a scenery use target prints its canonical label, never its bare ID', () => {
    const out = expectOk(render([sceneryQuest()]));
    const actions = blockUnder(
      sectionOf(out, 'step-actions-scenery'),
      'Actions',
    );

    expect(actions).not.toBe('');
    const row = lineWith(actions, 'hangers-used');
    expect(row, 'the scenery-targeted use row must print').not.toBe('');
    expect(row).toMatch(/USE\b.*register cache/);
    // The target resolves through the scenery slot (P §5.3, §5.6, §5.7): it
    // starts with the canonical alias, and the ID alone is never the label.
    expect(row).toMatch(/ON sample hangers(?: \(| in )/);
    expect(row).not.toMatch(new RegExp(`ON ${SCENERY_HANGERS}(?: |$)`));
  });

  it('QR-ACT-03: useText-only prose and a topic-only step both print no Actions block, and a code-owned AUTHORED_USES row yields no line either', () => {
    expect(
      AUTHORED_USES.some(
        (row) =>
          row.itemId === BURNER_ITEM &&
          row.roomId === BURNER_ROOM &&
          row.setsFlag === BURNER_FLAG,
      ),
      'AUTHORED_USES must own the burner row this control exercises',
    ).toBe(true);

    const out = expectOk(render([proseQuest()]));

    // Negative control: the burner's only row is code-owned, and its step
    // refs a topic with no targeted row. Topics never print under Actions,
    // so the block is omitted entirely and no row line can appear at all.
    const burner = sectionOf(out, 'step-actions-burner');
    const burnerActions = blockUnder(burner, 'Actions');
    expect(burnerActions).toBe('');
    expect(burner.split('\n')).not.toContain('**Actions**');
    // No Actions bullet and no item targeted-row bullet: the burner's only
    // row is code-owned, so nothing prints under a `- ` marker at all.
    expect(linesMatching(burner, /^- /)).toHaveLength(0);
    expect(burner).not.toContain(BURNER_FLAG);
    expect(linesMatching(burner, /\bUSE\b/)).toHaveLength(0);

    // Only useText prose, no targeted row and no topic: no Actions block at
    // all, while the fallback prose still prints with the item.
    const prose = sectionOf(out, 'step-actions-prose');
    expect(prose).toContain('The dial turns freely.');
    expect(prose).toContain('**Use text (success)**');
    expect(prose).not.toContain('**Use text (blocked)**');
    expect(blockUnder(prose, 'Actions')).toBe('');
    expect(prose.split('\n')).not.toContain('**Actions**');
  });

  it('QR-ACT-04: refed topics never print in Actions, a topic-only step prints no Actions block, and each prompt prints under its own topic entry', () => {
    const out = expectOk(render([topicsQuest()]));
    const step = sectionOf(out, 'step-actions-topics');

    // No targeted row: the block is omitted, not printed empty.
    expect(blockUnder(step, 'Actions')).toBe('');
    expect(step.split('\n')).not.toContain('**Actions**');
    expect(step).not.toContain(`- ${PROMPT_TYPES}`);
    expect(step).not.toContain(`- ${PROMPT_TOKEN}`);

    // The prompts still reach the reader: one action line per topic, in
    // conversation order, under the Topics artefact entry.
    const types = step.indexOf(`**Action** ${PROMPT_TYPES}`);
    const token = step.indexOf(`**Action** ${PROMPT_TOKEN}`);
    expect(types, 'the first topic action must print').toBeGreaterThanOrEqual(
      0,
    );
    expect(token, 'the second topic action must print').toBeGreaterThan(types);
  });

  it('QR-ACT-01/02/04: the Actions bold label sits between Entry state and the per-kind slot labels, before Exit state', () => {
    const out = expectOk(render([positionQuest()]));

    // Bold lead-ins at grouped and ungrouped steps alike (P1 demotion).
    const grouped = sectionOf(out, 'step-actions-grouped');
    expect(grouped).not.toBe('');
    for (const label of [
      'Entry state',
      'Actions',
      'Items',
      'Topics',
      'Exit state',
    ]) {
      expect(grouped.split('\n')).toContain(`**${label}**`);
      expect(grouped).not.toMatch(new RegExp(`^#{1,6} ${label}$`, 'm'));
    }
    expect(blockUnder(grouped, 'Actions')).not.toBe('');
    expectBlockOrder(grouped, [
      'Entry state',
      'Actions',
      'Items',
      'Topics',
      'Exit state',
    ]);

    const plain = sectionOf(out, 'step-actions-plain');
    expect(plain).not.toBe('');
    // This step has no credited targeted row: its refed topic keeps its own
    // action line under Topics, so the Actions block is omitted.
    for (const label of ['Entry state', 'Items', 'Topics', 'Exit state']) {
      expect(plain.split('\n')).toContain(`**${label}**`);
      expect(plain).not.toMatch(new RegExp(`^#{1,6} ${label}$`, 'm'));
    }
    expect(blockUnder(plain, 'Actions')).toBe('');
    expect(plain.split('\n')).not.toContain('**Actions**');
    expectBlockOrder(plain, ['Entry state', 'Items', 'Topics', 'Exit state']);
  });
});

// F1 ward shape for named puts: the first step refs only the target (the
// sorting bin), the second refs the put item as well. The named put row
// (register cache into the bin) credits only the second step; the wildcard
// row keeps target attribution and credits the first target-refing step in
// the row room.
function putCreditQuest(): Data {
  return {
    id: 'quest-put-credit',
    title: 'The Put Credit Quest',
    premise: 'The bin is examined before anything is put in it.',
    goal: 'The named put credits only the step refing the put item.',
    outline: 'Examine the bin, then put the cache in it.',
    startingPoint: 'The bin is empty.',
    midpoint: 'The cache goes into the bin.',
    payoff: 'The cache is stored.',
    room: ROOM_HALL,
    specTopics: [SPEC_TOPIC],
    teaching: 'data-types, AO1 taught.',
    completesWith: PUZZLE_R3_PRODUCER,
    steps: [
      {
        id: 'step-put-target-examine',
        outline: 'Examine the sorting bin.',
        narrativePoint: 'startingPoint',
        room: ROOM_HALL,
        refs: { items: [ITEM_CONTAINER] },
      },
      {
        id: 'step-put-performed',
        outline: 'Put the register cache into the sorting bin.',
        narrativePoint: 'midpoint',
        room: ROOM_HALL,
        refs: {
          items: [ITEM_CONTAINER, ITEM_CACHE],
          puzzles: [PUZZLE_R3_PRODUCER],
        },
      },
    ],
  };
}

describe('quest render put credit (F1)', () => {
  it('QR-CREDIT-02: a named targetedPuts row credits only the step refing the put item in the row room; a wildcard row keeps target attribution', () => {
    const out = expectOk(render([putCreditQuest()]));
    const examine = sectionOf(out, 'step-put-target-examine');
    const performed = sectionOf(out, 'step-put-performed');

    const examineActions = blockUnder(examine, 'Actions');
    expect(examineActions).not.toBe('');
    expect(examineActions).not.toContain('put-cache-stored');
    expect(examineActions).toContain('put-any-filed');
    expect(blockUnder(examine, 'Exit state')).not.toContain('put-cache-stored');

    const performedActions = blockUnder(performed, 'Actions');
    expect(performedActions).not.toBe('');
    expect(performedActions).toContain('put-cache-stored');
    expect(performedActions).not.toContain('put-any-filed');
    expect(blockUnder(performed, 'Exit state')).toContain('put-cache-stored');
  });
});

const USE_BULLETS = [
  '- Use on register cache (item-register-cache) in Binary Hall ' +
    '(room-binary-hall) requires bins-labelled: sets flag ' +
    '`use-hall-first`; grants gift token (item-gift-token)',
  '- Use on sort plate (item-sort-plate) in Sort Bay (room-sort-bay) ' +
    'requires cooling-fitted: sets flag `use-bay`',
  '- Use on sort plate (item-sort-plate) in Binary Hall ' +
    '(room-binary-hall) requires bay-entered: sets flag `use-hall-second`',
];

describe('quest render targeted-row labels and unwrapped code lines (P2, P4)', () => {
  it('QR-FMT-12: targeted uses and puts print as labelled bullets in the item artefact entry, one line per row', () => {
    const out = expectOk(render([usesQuest()]));
    const dial = sectionOf(sectionOf(out, 'step-actions-uses'), ITEM_USE);
    expect(dial).not.toBe('');
    expect(dial.split('\n')).toContain('**Targeted uses**');
    expect(
      dial.split('\n').filter((line) => line.startsWith('- Use on ')),
    ).toEqual(USE_BULLETS);

    const putsOut = expectOk(render([putsQuest()]));
    const bin = sectionOf(
      sectionOf(putsOut, 'step-actions-puts-hall'),
      ITEM_CONTAINER,
    );
    expect(bin).not.toBe('');
    expect(bin.split('\n')).toContain('**Targeted puts**');
    expect(bin.split('\n').filter((line) => line.startsWith('- Put '))).toEqual(
      [
        '- Put register cache (item-register-cache) into sorting bin ' +
          '(item-sorting-bin) in Binary Hall (room-binary-hall): removes ' +
          'register cache (item-register-cache); sets flag `put-cache-stored`',
        '- Put any item into sorting bin (item-sorting-bin) in Binary Hall ' +
          '(room-binary-hall): sets flag `put-any-filed`',
      ],
    );
  });

  it('QR-FMT-19: targeted rows, Actions lines and condition lines over width 100 stay single unwrapped lines', () => {
    for (const bullet of USE_BULLETS) {
      expect(bullet.length).toBeGreaterThan(100);
    }
    const out = expectOk(render([usesQuest()]));
    const dial = sectionOf(sectionOf(out, 'step-actions-uses'), ITEM_USE);
    expect(dial.split('\n')).toContain(USE_BULLETS[0]);

    const actions = blockUnder(sectionOf(out, 'step-actions-uses'), 'Actions');
    expect(actions).not.toBe('');
    const useLines = actions.split('\n').filter((line) => /\bUSE\b/.test(line));
    expect(useLines).toHaveLength(2);
    for (const line of useLines) {
      expect(line.length).toBeGreaterThan(100);
      expect(line).toContain('(room-binary-hall)');
    }

    const conditionRun = runCli(['render', AREA_ID], r2Io([entryQuest()]));
    const conditionOut = expectOk(conditionRun);
    const puzzle = sectionOf(
      sectionOf(conditionOut, 'step-entry-consumer'),
      PUZZLE_CONSUMER,
    );
    expect(puzzle).not.toBe('');
    const requirements =
      'Requirements: all(flag `bins-labelled` set, solved puzzle-producer, ' +
      'solved puzzle-same, passed quiz-data-types, ' +
      'not(holding register cache (item-register-cache)), ' +
      'flag `master-set` set)';
    expect(requirements.length).toBeGreaterThan(100);
    expect(puzzle.split('\n')).toContain(requirements);
  });
});
