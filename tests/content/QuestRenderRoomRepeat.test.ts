// Red tests for repeated room prose and slice appearances (matrix RS-12,
// RS-13). A repeated variant room keeps the pointer and adds its resolved
// prose; a repeated plain-string room stays the pointer alone; a slice
// render expands every appearance and never registers a pointer. Everything
// runs through runCli with the in-memory ContentIo fixture.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  ROOM_HALL,
  stdoutOf,
  type Data,
  type RenderRun,
} from '../fixtures/questRender';
import {
  anchorOfHeading,
  blockUnder,
  roomEntryOf,
  sectionOf,
} from '../fixtures/questRenderR2';
import {
  multiRoomRepeatQuest,
  plainRepeatQuest,
  repeatQuest,
  repeatRowQuest,
  ROOM_REPEAT,
  ROOM_REPEAT_ROW,
  ROOM_ROWS_ONLY,
  roomProseIo,
  sliceQuest,
} from '../fixtures/questRenderRoomProse';

function render(quests: readonly Data[], flags: readonly string[] = []) {
  return runCli(['render', AREA_ID, ...flags], roomProseIo(quests));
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

// A room entry is prose under the contract, so its first line after the
// lead-in is never a bold label (a variant header at HEAD, or an appended
// variant block on a repeat).
function expectBareEntry(roomSection: string): string {
  const lines = roomSection.split('\n');
  const first = lines.slice(1).find((line) => line.length > 0) ?? '';
  expect(
    first,
    'room entry must start with prose, not a bold label',
  ).not.toMatch(/^\*\*/u);
  return roomEntryOf(roomSection);
}

function pointerTo(stepId: string, stepHeadingText: string): string {
  return `*Full text under [${stepId}](#${anchorOfHeading(stepHeadingText)}).*`;
}

function roomOf(output: string, stepId: string, roomId: string): string {
  const step = mustSection(sectionOf(output, stepId));
  return mustSection(sectionOf(step, roomId));
}

function entryOf(output: string, stepId: string, roomId: string): string {
  return collapse(expectBareEntry(roomOf(output, stepId, roomId)));
}

describe('repeated and sliced room prose (quests.md §8; design.md §Repeated rooms)', () => {
  it('RS-12: a repeated variant room prints the pointer plus its resolved prose, and never the other-variants line', () => {
    const out = expectOk(render([repeatQuest()]));

    const first = roomOf(out, 'step-repeat-first', ROOM_REPEAT);
    expect(collapse(expectBareEntry(first))).toBe('The repeat hall is dim.');
    expect(first).not.toContain('Full text under');

    const third = roomOf(out, 'step-repeat-third', ROOM_REPEAT);
    const pointer = pointerTo(
      'step-repeat-first',
      'Beat step-repeat-first. (step-repeat-first)',
    );
    expect(third.split('\n')).toContain(pointer);
    // Exactly one blank separates the pointer from the resolved prose.
    const thirdLines = third.split('\n');
    const pointerAt = thirdLines.indexOf(pointer);
    expect(pointerAt, pointer).toBeGreaterThanOrEqual(0);
    expect(thirdLines[pointerAt + 1]).toBe('');
    expect(thirdLines[pointerAt + 2]).toBe('The repeat hall is lit.');
    expect(collapse(expectBareEntry(third))).toContain(
      'The repeat hall is lit.',
    );
    expect(third).not.toContain('Other variants at first appearance:');
    expect(third).not.toContain('**Variant**');
    expect(third).not.toContain('**Default**');
    expect(third).not.toContain('When:');

    const repeats = third
      .split('\n')
      .filter((line) => line.startsWith('*Full text under '));
    expect(repeats).toEqual([pointer]);
  });

  it('RS-08/RS-12: a repeated room prints its credited row block after the resolved prose and suppresses the step block', () => {
    const out = expectOk(render([repeatRowQuest()]));
    const step = mustSection(sectionOf(out, 'step-repeat-row-return'));
    const room = roomOf(out, 'step-repeat-row-return', ROOM_REPEAT_ROW);
    const lines = room.split('\n');
    const pointer = pointerTo(
      'step-repeat-row-first',
      'Beat step-repeat-row-first. (step-repeat-row-first)',
    );
    const label =
      '**Room description after USE cloth ON sort plate: Repeat Workroom**';

    // The row is credited to this step, so it prints in Actions.
    expect(blockUnder(step, 'Actions')).toContain(
      'USE cloth (item-cloth) ON sort plate (item-sort-plate)',
    );

    // The whole ordered shape: lead-in, pointer, blank, entry prose, blank,
    // row label, blank, after-row prose. The entry text is the default and
    // the row text is the later variant, so the two cannot be confused.
    expect(lines[0]).toBe(`**Repeat Workroom (${ROOM_REPEAT_ROW})**`);
    expect(lines[1]).toBe(pointer);
    expect(lines[2]).toBe('');
    expect(lines[3]).toBe('The repeat workroom is shuttered.');
    expect(lines[4]).toBe('');
    expect(lines[5], label).toBe(label);
    expect(lines[6]).toBe('');
    expect(lines[7]).toBe(
      'The repeat workroom stands open and the bench is clear.',
    );

    // The row block already printed the after-row text, so no step block.
    expect(step).not.toContain('Room description after this step:');
  });

  it('RS-08/RS-12: a repeated room leaves a blank after its credited row block before a later refs.rooms room', () => {
    const out = expectOk(render([multiRoomRepeatQuest('description-row')]));
    const step = mustSection(sectionOf(out, 'step-multi-row-return'));
    const lines = step.split('\n');
    const pointer = pointerTo(
      'step-multi-row-first',
      'Beat step-multi-row-first. (step-multi-row-first)',
    );
    const lead = `**Repeat Workroom (${ROOM_REPEAT_ROW})**`;
    const start = lines.indexOf(lead);
    expect(start, 'repeat room lead-in').toBeGreaterThanOrEqual(0);

    // The existing repeat order still holds: lead-in, pointer, blank, entry
    // prose, blank, row label, blank, after-row prose.
    expect(lines.slice(start, start + 8)).toEqual([
      lead,
      pointer,
      '',
      'The repeat workroom is shuttered.',
      '',
      '**Room description after USE cloth ON sort plate: Repeat Workroom**',
      '',
      'The repeat workroom stands open and the bench is clear.',
    ]);

    // The change block is followed by the required blank before the next
    // room's bold lead-in and its prose.
    expect(lines[start + 8]).toBe('');
    expect(lines[start + 9]).toBe(`**Binary Hall (${ROOM_HALL})**`);
    expect(lines[start + 10]).toBe('A hall of five type bins.');
  });

  it('RS-08/RS-12: a repeated rows-only room leaves a blank after its row block before a later refs.rooms room', () => {
    const out = expectOk(render([multiRoomRepeatQuest('rows-only')]));
    const step = mustSection(sectionOf(out, 'step-multi-rows-return'));
    const lines = step.split('\n');
    const pointer = pointerTo(
      'step-multi-rows-first',
      'Beat step-multi-rows-first. (step-multi-rows-first)',
    );
    const lead = `**Rows Only Niche (${ROOM_ROWS_ONLY})**`;
    const start = lines.indexOf(lead);
    expect(start, 'repeat room lead-in').toBeGreaterThanOrEqual(0);

    // Lead-in, pointer, blank, row label, blank, row prose.
    expect(lines.slice(start, start + 6)).toEqual([
      lead,
      pointer,
      '',
      '**Room description after USE lever ON sort plate: Rows Only Niche**',
      '',
      'The rows-only niche stands open.',
    ]);

    // The row block is followed by the required blank before the next room's
    // bold lead-in and its prose.
    expect(lines[start + 6]).toBe('');
    expect(lines[start + 7]).toBe(`**Binary Hall (${ROOM_HALL})**`);
    expect(lines[start + 8]).toBe('A hall of five type bins.');
  });

  it('RS-12: a repeated description-only room keeps its blank before a later refs.rooms room', () => {
    const out = expectOk(render([multiRoomRepeatQuest('description-only')]));
    const step = mustSection(sectionOf(out, 'step-multi-desc-return'));
    const lines = step.split('\n');
    const pointer = pointerTo(
      'step-multi-desc-first',
      'Beat step-multi-desc-first. (step-multi-desc-first)',
    );
    const start = lines.indexOf(`**Repeat Hall (${ROOM_REPEAT})**`);
    expect(start, 'repeat room lead-in').toBeGreaterThanOrEqual(0);

    // Lead-in, pointer, blank, repeat prose, blank, next lead-in, next prose.
    expect(lines.slice(start, start + 7)).toEqual([
      `**Repeat Hall (${ROOM_REPEAT})**`,
      pointer,
      '',
      'The repeat hall is dim.',
      '',
      `**Binary Hall (${ROOM_HALL})**`,
      'A hall of five type bins.',
    ]);
  });

  it('RS-12: a repeated plain-string room reduces to the pointer alone', () => {
    const out = expectOk(render([plainRepeatQuest()]));
    const first = roomOf(out, 'step-plain-first', ROOM_HALL);
    expect(collapse(expectBareEntry(first))).toBe('A hall of five type bins.');

    const second = roomOf(out, 'step-plain-second', ROOM_HALL);
    const pointer = pointerTo(
      'step-plain-first',
      'Beat step-plain-first. (step-plain-first)',
    );
    expect(second.split('\n')).toContain(pointer);
    expect(second).not.toContain('A hall of five type bins.');
    expect(second).not.toContain('Other variants at first appearance:');
    const content = second.split('\n').filter((line) => line.length > 0);
    expect(content).toEqual([`**Binary Hall (${ROOM_HALL})**`, pointer]);
  });

  it('RS-13: a group slice prints the resolved prose at every room appearance, never a pointer', () => {
    const out = expectOk(render([sliceQuest()], ['--group', 'group-slice']));

    expect(entryOf(out, 'step-slice-first', ROOM_REPEAT)).toBe(
      'The repeat hall is dim.',
    );
    expect(entryOf(out, 'step-slice-second', ROOM_REPEAT)).toBe(
      'The repeat hall is lit.',
    );
    expect(out).not.toContain('Full text under');
    expect(out).not.toContain('Other variants at first appearance:');

    for (const stepId of ['step-slice-plain-a', 'step-slice-plain-b']) {
      expect(entryOf(out, stepId, ROOM_HALL)).toBe('A hall of five type bins.');
    }
    const repeatSections = ['step-slice-first', 'step-slice-second'].map(
      (stepId) => roomOf(out, stepId, ROOM_REPEAT),
    );
    for (const section of repeatSections) {
      expect(section).not.toContain('**Variant');
      expect(section).not.toContain('**Default**');
      expect(section).not.toContain('When:');
    }
  });

  it('RS-13: a step slice prints the resolved prose even when an earlier step in the quest printed the room', () => {
    const out = expectOk(
      render([sliceQuest()], ['--step', 'step-slice-second']),
    );

    expect(entryOf(out, 'step-slice-second', ROOM_REPEAT)).toBe(
      'The repeat hall is lit.',
    );
    expect(out).not.toContain('Full text under');
    expect(out).not.toContain('Other variants at first appearance:');
  });
});
