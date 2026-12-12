// Red tests for room-prose change blocks (matrix RS-07..RS-11). A topic
// effect prints its block between the gating line and the first reply, a
// credited targeted row prints its block after the room's entry prose and
// before its exits, and one step block prints after Exit state. Nothing
// prints when the resolved text does not change. Everything runs through
// runCli with the in-memory ContentIo fixture.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  ROOM_BAY,
  ROOM_HALL,
  stdoutOf,
  type Data,
  type RenderRun,
} from '../fixtures/questRender';
import { blockUnder, roomEntryOf, sectionOf } from '../fixtures/questRenderR2';
import {
  entryEffectQuest,
  malformedQuest,
  OVERFLOW_OPEN_TEXT,
  plainAnnexQuest,
  plainRepeatQuest,
  putRowQuest,
  ROOM_BENCH,
  ROOM_ENTRY_ANNEX,
  ROOM_LAB_A,
  ROOM_LAB_B,
  ROOM_MALFORMED,
  ROOM_ROWS_ONLY,
  ROOM_SUPPLY,
  roomProseIo,
  rowsOnlyQuest,
  stepFactsQuest,
  SUPPLY_OPEN_TEXT,
  TOPIC_CUPBOARD,
  topicChangeQuest,
  unrelatedQuest,
  useRowQuest,
} from '../fixtures/questRenderRoomProse';

function render(quests: readonly Data[]) {
  return runCli(['render', AREA_ID], roomProseIo(quests));
}

function expectOk(run: RenderRun): string {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

function mustSection(section: string): string {
  expect(section).not.toBe('');
  return section;
}

function collapse(text: string): string {
  return text.replaceAll(/\s+/gu, ' ').trim();
}

describe('room description change blocks (quests.md §8; design.md §State-change display)', () => {
  it('RS-07: a topic action prints one block per changed room between its gating line and its first reply', () => {
    const out = expectOk(render([topicChangeQuest()]));
    const step = mustSection(sectionOf(out, 'step-topic-cupboard'));
    const topic = mustSection(sectionOf(step, TOPIC_CUPBOARD));
    const lines = topic.split('\n');

    const actionAt = lines.indexOf('**Action** (You could open the cupboard.)');
    const activeAt = lines.indexOf('Active when: flag `supply-key-used` set');
    const supplyLabel = '**Room description after this action: Supply Office**';
    const overflowLabel =
      '**Room description after this action: Overflow Store**';
    const supplyAt = lines.indexOf(supplyLabel);
    const overflowAt = lines.indexOf(overflowLabel);
    const replyAt = lines.indexOf('**Reply**');

    expect(actionAt, '**Action** lead-in').toBeGreaterThanOrEqual(0);
    expect(activeAt, 'Active when line').toBeGreaterThan(actionAt);
    expect(supplyAt, supplyLabel).toBeGreaterThanOrEqual(0);
    expect(overflowAt, overflowLabel).toBeGreaterThanOrEqual(0);
    expect(replyAt, '**Reply** lead-in').toBeGreaterThanOrEqual(0);
    expect(supplyAt).toBeGreaterThan(activeAt);
    expect(overflowAt).toBeGreaterThan(supplyAt);
    expect(replyAt).toBeGreaterThan(overflowAt);

    expect(lines[supplyAt + 1]).toBe('');
    const supplyProse: string[] = [];
    for (let at = supplyAt + 2; at < lines.length; at += 1) {
      const line = lines[at] ?? '';
      if (line === '') break;
      supplyProse.push(line);
    }
    expect(supplyProse.length).toBeGreaterThan(1);
    expect(collapse(supplyProse.join(' '))).toBe(SUPPLY_OPEN_TEXT);
    for (const line of supplyProse)
      expect(line.length).toBeLessThanOrEqual(100);
    expect(lines[supplyAt + 2 + supplyProse.length]).toBe('');
    expect(lines[overflowAt + 1]).toBe('');
    expect(lines[overflowAt + 2]).toBe(OVERFLOW_OPEN_TEXT);
    // The block pins the marker path too: the authored `${item:...}` marker
    // resolves to `<name> (<id>)` before wrapping.
    expect(lines[overflowAt + 2]).toContain(
      'register cache (item-register-cache)',
    );
    expect(lines[overflowAt + 2]).not.toContain('${item:');
    expect(lines[overflowAt + 3]).toBe('');

    // The entry prose is still the pre-action state, above the action.
    const roomEntry = roomEntryOf(mustSection(sectionOf(step, ROOM_SUPPLY)));
    expect(collapse(roomEntry)).toBe(
      'The supply office shelves are shut behind glass.',
    );
    expect(roomEntry).not.toContain('stand open');
  });

  it('RS-08: a credited USE row prints its block after the room prose and before the exits, never in Actions', () => {
    const out = expectOk(render([useRowQuest()]));
    const step = mustSection(sectionOf(out, 'step-use-sweep'));
    const room = mustSection(sectionOf(step, ROOM_BENCH));
    const lines = room.split('\n');
    const label =
      '**Room description after USE brush ON sort plate: Tool Bench**';
    const labelAt = lines.indexOf(label);

    expect(labelAt, label).toBeGreaterThanOrEqual(0);
    // The description-to-change-block separator: exactly one blank between
    // the room's entry prose and the row label, the first-appearance
    // counterpart of the repeated room's blank before its row block.
    expect(lines[labelAt - 1]).toBe('');
    const entryEnd = lines.findIndex(
      (line, index) => index > 0 && line.startsWith('**'),
    );
    expect(lines.slice(1, entryEnd).join('\n').trim()).toBe(
      'The bench is cluttered with offcuts.',
    );
    expect(lines[labelAt + 1]).toBe('');
    expect(lines[labelAt + 2]).toBe(
      'The bench is swept clean and the vice waits.',
    );
    expect(lines[labelAt + 3]).toBe('');
    // Exactly one blank separates the row prose from the room's first exit.
    expect(lines[labelAt + 4]).toBe(
      `Exit east: Supply Office (${ROOM_SUPPLY})`,
    );

    const exitAt = lines.findIndex((line) => line.startsWith('Exit east:'));
    expect(exitAt).toBeGreaterThan(labelAt);

    const actions = blockUnder(step, 'Actions');
    expect(actions).toContain(
      'USE brush (item-brush) ON sort plate (item-sort-plate)',
    );
    expect(actions).not.toContain('Room description after');
    const stepLines = step.split('\n');
    const actionsAt = stepLines.indexOf('**Actions**');
    const stepLabelAt = stepLines.indexOf(label);
    expect(actionsAt, '**Actions** lead-in').toBeGreaterThanOrEqual(0);
    expect(stepLabelAt, label).toBeGreaterThanOrEqual(0);
    expect(actionsAt).toBeLessThan(stepLabelAt);
  });

  it('RS-08: a credited PUT row names the put command and prints in the same place', () => {
    const out = expectOk(render([putRowQuest()]));
    const step = mustSection(sectionOf(out, 'step-put-sweep'));
    const room = mustSection(sectionOf(step, ROOM_BENCH));
    const lines = room.split('\n');
    const label =
      '**Room description after PUT tray INTO cupboard: Tool Bench**';
    const labelAt = lines.indexOf(label);

    expect(labelAt, label).toBeGreaterThanOrEqual(0);
    expect(lines[labelAt + 1]).toBe('');
    expect(lines[labelAt + 2]).toBe(
      'The bench is swept clean and the vice waits.',
    );
    const exitAt = lines.findIndex((line) => line.startsWith('Exit east:'));
    expect(exitAt).toBeGreaterThan(labelAt);

    const actions = blockUnder(step, 'Actions');
    expect(actions).toContain(
      'PUT tray (item-tray) INTO cupboard (item-tool-cupboard)',
    );
    expect(actions).not.toContain('Room description after');
  });

  it('RS-09: a flag flip the room does not read prints no change block but still prints in Exit state', () => {
    const out = expectOk(render([unrelatedQuest()]));

    // The paired positive keeps the negative assertion honest: the same
    // render prints a step block when the room does read the flipped flag.
    const related = mustSection(sectionOf(out, 'step-related'));
    expect(related).toContain(
      '**Room description after this step: Supply Office**',
    );
    expect(related).toContain('The supply office shelves stand open');

    const step = mustSection(sectionOf(out, 'step-unrelated'));
    expect(blockUnder(step, 'Exit state')).toContain('unrelated-flag');
    expect(step).not.toContain('Room description after this action:');
    expect(step).not.toContain('Room description after this step:');
    expect(step).not.toContain('Room description after USE');
    expect(step).not.toContain('Room description after PUT');
  });

  it('RS-10: step facts print one block per changed room after Exit state, in room order', () => {
    const out = expectOk(render([stepFactsQuest()]));
    const step = mustSection(sectionOf(out, 'step-dial-solve'));
    const first = '**Room description after this step: First Lab**';
    const second = '**Room description after this step: Second Lab**';
    const lines = step.split('\n');

    expect(blockUnder(step, 'Exit state')).toContain('dial-lit');
    const exitAt = lines.indexOf('**Exit state**');
    const firstAt = lines.indexOf(first);
    const secondAt = lines.indexOf(second);
    expect(firstAt, first).toBeGreaterThanOrEqual(0);
    expect(secondAt, second).toBeGreaterThanOrEqual(0);
    expect(firstAt).toBeGreaterThan(exitAt);
    expect(secondAt).toBeGreaterThan(firstAt);

    expect(lines[firstAt + 1]).toBe('');
    expect(lines[firstAt + 2]).toBe('The first lab dial glows green.');
    expect(lines[firstAt + 3]).toBe('');
    expect(lines[secondAt + 1]).toBe('');
    expect(lines[secondAt + 2]).toBe('The second lab dial glows green.');

    const stepLabels = lines.filter((line) =>
      line.startsWith('**Room description after this step:'),
    );
    expect(stepLabels).toEqual([first, second]);
    const labA = mustSection(sectionOf(step, ROOM_LAB_A));
    const labB = mustSection(sectionOf(step, ROOM_LAB_B));
    expect(roomEntryOf(labA)).toContain('The first lab dial is dark.');
    expect(roomEntryOf(labB)).toContain('The second lab dial is dark.');
  });

  it('RS-10: a first-step entryEffect prints its block at the end of the step when no Exit state prints', () => {
    const out = expectOk(render([entryEffectQuest()]));
    const step = mustSection(sectionOf(out, 'step-entry-first'));
    const lines = step.split('\n');

    expect(step).not.toContain('**Exit state**');

    const label = '**Room description after this step: Entry Annex**';
    const at = lines.indexOf(label);
    expect(at, label).toBeGreaterThanOrEqual(0);
    expect(lines[at + 1]).toBe('');
    expect(lines[at + 2]).toBe(
      'The entry annex is open and the shelves are lit.',
    );
    expect(lines.slice(at + 3).filter((line) => line.length > 0)).toEqual([]);

    const annex = mustSection(sectionOf(step, ROOM_ENTRY_ANNEX));
    expect(roomEntryOf(annex).trim()).toBe('The entry annex door is shut.');
  });

  it('RS-11: no step block prints when the final text equals the entry text or an action block already printed it', () => {
    const topicOut = expectOk(render([topicChangeQuest()]));
    const topicStep = mustSection(sectionOf(topicOut, 'step-topic-cupboard'));
    expect(topicStep).toContain(
      '**Room description after this action: Supply Office**',
    );
    expect(topicStep).not.toContain('Room description after this step:');

    const plainOut = expectOk(render([plainAnnexQuest()]));
    const plainStep = mustSection(sectionOf(plainOut, 'step-plain-annex'));
    expect(plainStep).not.toContain('Room description after this step:');
  });
});

describe('room body spacing (quests.md §8; design.md §State-change display)', () => {
  it('RS-16: a malformed no-default room prints its exits immediately after the lead-in', () => {
    const out = expectOk(render([malformedQuest()]));
    const niche = mustSection(sectionOf(out, ROOM_MALFORMED));
    const lines = niche.split('\n');

    expect(lines[0]).toBe(`**Malformed Niche (${ROOM_MALFORMED})**`);
    expect(lines[1]).toBe('Exit south: Binary Hall (room-binary-hall)');
  });

  it('RS-08: exactly one blank separates a room description from its exits', () => {
    const out = expectOk(render([plainRepeatQuest()]));
    const hall = mustSection(
      sectionOf(sectionOf(out, 'step-plain-first'), ROOM_HALL),
    );
    const lines = hall.split('\n');

    expect(lines[0]).toBe(`**Binary Hall (${ROOM_HALL})**`);
    expect(lines[1]).toBe('A hall of five type bins.');
    expect(lines[2]).toBe('');
    expect(lines[3]).toBe(`Exit east: Sort Bay (${ROOM_BAY})`);
  });

  it('RS-08: a rows-only room body prints the row block, one blank, then the exits', () => {
    const out = expectOk(render([rowsOnlyQuest()]));
    const step = mustSection(sectionOf(out, 'step-rows-only'));
    const niche = mustSection(sectionOf(step, ROOM_ROWS_ONLY));
    const lines = niche.split('\n');

    expect(lines[0]).toBe(`**Rows Only Niche (${ROOM_ROWS_ONLY})**`);
    expect(lines[1]).toBe(
      '**Room description after USE lever ON sort plate: Rows Only Niche**',
    );
    expect(lines[2]).toBe('');
    expect(lines[3]).toBe('The rows-only niche stands open.');
    expect(lines[4]).toBe('');
    expect(lines[5]).toBe('Exit west: Binary Hall (room-binary-hall)');
    expect(step).not.toContain('Room description after this step:');
  });
});
