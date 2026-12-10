// Red tests for R2a dedupe and first-appearance reduction (matrix QR-DUP-01,
// QR-DUP-02). Everything runs through runCli with the in-memory ContentIo fake:
// no real card set, filesystem, clock or network.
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
  dedupeQuest,
  exitQuest,
  r2Io,
  sectionOf,
} from '../fixtures/questRenderR2';
import {
  ACTOR,
  STATE_READY,
  duplicateActorQuest,
  r2bIo,
} from '../fixtures/questRenderR2b';

function render(quests: readonly Data[], flags: readonly string[] = []) {
  return runCli(['render', AREA_ID, ...flags], r2Io(quests));
}

function renderR2b(quests: readonly Data[], flags: readonly string[] = []) {
  return runCli(['render', AREA_ID, ...flags], r2bIo(quests));
}

function expectOk(run: RenderRun): string {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

const PLAIN_HEADING = 'plain note (item-plain-note)';
const PLAIN_ANCHOR = '#plain-note-item-plain-note';
const CLUE_HEADING = 'clue ledger (item-clue-ledger)';
const CLUE_ANCHOR = '#clue-ledger-item-clue-ledger';

describe('quest render dedupe (quests.md §6, §8, P §5.10)', () => {
  it('QR-DUP-01: first appearance expands, later appearances point at the first anchor, and variant fields still expand', () => {
    const out = expectOk(render([dedupeQuest()]));
    const first = sectionOf(out, 'step-dup-first');
    const second = sectionOf(out, 'step-dup-second');

    expect(first).toContain('A note with a line.');
    expect(first).not.toContain('Seen earlier under');
    expect(second).toContain(
      `Seen earlier under [${PLAIN_HEADING}](${PLAIN_ANCHOR})`,
    );

    // A variant-bearing field is exempt from pointer reduction.
    expect(first).toContain('The labelled variant plate shines.');
    expect(second).toContain('The labelled variant plate shines.');
  });

  it('QR-DUP-01: a slice render always expands a repeated artefact in full', () => {
    // step-exit-enter and step-exit-other both ref item-plain-note, so a
    // --group slice prints it twice. Without the slice exemption the second
    // appearance would reduce to a pointer to the first heading.
    const out = expectOk(render([exitQuest()], ['--group', 'group-exit']));
    const first = sectionOf(out, 'step-exit-enter');
    const later = sectionOf(out, 'step-exit-other');
    const plainProse = 'A note with a line.\n\nAnd a second paragraph.';

    expect(first).toContain(plainProse);
    expect(later).toContain(plainProse);
    expect(out).not.toContain('Seen earlier under');
  });

  it('QR-DUP-02: a clue surface prints in full at the discovery step and points at the puzzle step', () => {
    const out = expectOk(render([dedupeQuest()]));
    const discovery = sectionOf(out, 'step-dup-first');
    const puzzleStep = sectionOf(out, 'step-dup-puzzle');

    expect(discovery).toContain('A ledger of clues.');
    expect(puzzleStep).toContain(
      `Seen earlier under [${CLUE_HEADING}](${CLUE_ANCHOR})`,
    );
    // Authored step order: discovery first, puzzle step after.
    expect(out.indexOf('(step-dup-first)')).toBeLessThan(
      out.indexOf('(step-dup-puzzle)'),
    );
  });

  it('QR-DUP-03: an actor refed in two steps prints its short entry in full at both appearances', () => {
    const out = expectOk(renderR2b([duplicateActorQuest()]));
    const first = sectionOf(out, 'step-actor-first');
    const second = sectionOf(out, 'step-actor-second');

    for (const appearance of [first, second]) {
      const actorEntry = sectionOf(appearance, ACTOR);
      expect(actorEntry).toContain(`the archivist (${ACTOR})`);
      expect(actorEntry).toContain('Aliases: archivist');
      expect(actorEntry).toContain(STATE_READY);
      // The actor short entry is exempt from pointer reduction entirely.
      expect(actorEntry).not.toContain('Seen earlier under');
    }
    // The effective room is not exempt: its second appearance reduces to a
    // pointer at the first. That pointer is expected and belongs to the room,
    // never to the actor entry.
    expect(second).toContain(
      `Seen earlier under [Binary Hall (${ROOM_HALL})](#binary-hall-room-binary-hall)`,
    );
  });
});
