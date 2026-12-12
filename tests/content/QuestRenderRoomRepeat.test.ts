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
  plainRepeatQuest,
  repeatQuest,
  repeatRowQuest,
  ROOM_REPEAT,
  ROOM_REPEAT_ROW,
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
