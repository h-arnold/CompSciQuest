// Red tests for the player-facing command, puzzle-message and hint rows:
// literal lower-case commands, credited row changes, puzzle message filtering
// and the level-1 hint (matrix PF-12..PF-15; quests.md §8 Player-facing mode —
// What a player-facing render prints items 4-6). Everything runs through
// runCli with the in-memory ContentIo fake: no real card set, filesystem,
// clock or network.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  annexQuest,
  archiveQuest,
  hintQuest,
  officeQuest,
  PF_AREA_ID,
  renderIo,
  stageQuest,
  stdoutOf,
  type Data,
} from '../fixtures/questRenderPlayerFacingScene';

function renderPlayerFacing(quests: readonly Data[]): string {
  const io = renderIo(quests);
  const defaultRun = runCli(['render', PF_AREA_ID], io);
  expect(defaultRun.stderr, 'the fixture must render without findings').toEqual(
    [],
  );
  expect(defaultRun.exitCode).toBe(0);
  const run = runCli(['render', PF_AREA_ID, '--player-facing'], io);
  expect(run.stderr, '--player-facing must be an accepted render flag').toEqual(
    [],
  );
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

function linesOf(out: string): readonly string[] {
  return out.split('\n');
}

function requireLine(out: string, line: string): number {
  const index = linesOf(out).indexOf(line);
  expect(
    index,
    `expected the line ${JSON.stringify(line)}`,
  ).toBeGreaterThanOrEqual(0);
  return index;
}

function ascending(indices: readonly number[]): void {
  expect(indices).toEqual(indices.toSorted((left, right) => left - right));
}

describe('player-facing command lines (quests.md §8 item 4, PF-12)', () => {
  it('PF-12: credited uses and puts print as literal lower-case commands after speech and before puzzle messages', () => {
    const out = renderPlayerFacing([stageQuest()]);

    const speech = requireLine(out, '**Action** (Ask about the proof.)');
    const speechReply = requireLine(out, 'The proof takes shape.');
    const use = requireLine(out, '`use calibration dial on proof poster`');
    const namedPut = requireLine(out, '`put sample slide into proof tray`');
    const wildcard = requireLine(out, '`put <item> into proof tray`');
    const puzzleMessage = requireLine(out, 'The stage proof closes.');

    ascending([speech, speechReply, use, namedPut, wildcard, puzzleMessage]);

    // Lower case throughout, display names included: no upper-case lead-in.
    expect(out).not.toMatch(/\bUSE\b/u);
    expect(out).not.toMatch(/\bPUT\b/u);
    // The command carries no effects, requires, flags or room IDs.
    expect(out).not.toContain('requires');
    expect(out).not.toContain('effects');
    expect(out).not.toContain('flag-pf-scene-');
    expect(out).not.toContain('room-pf-scene-');
    expect(out).not.toContain('item-pf-scene-');
    expect(out).not.toContain('puzzle-pf-scene-');
  });
});

describe('player-facing command changes (quests.md §8 item 4, PF-13)', () => {
  it('PF-13: a credited row prints messages, then bare room prose, then the actor state, and the step block prints only the arriving room once', () => {
    const out = renderPlayerFacing([officeQuest(), annexQuest()]);
    const lines = linesOf(out);

    const command = requireLine(out, '`use brass lever on wall panel`');
    const firstMessage = requireLine(out, 'The lever clicks once.');
    const secondMessage = requireLine(out, 'A drawer slides open.');
    const roomChange = requireLine(out, 'The office shows an open drawer.');
    const actorState = requireLine(out, 'The clerk looks up.');
    ascending([command, firstMessage, secondMessage, roomChange, actorState]);

    // Bare prose, no change label, and the step block never repeats it.
    expect(out).not.toContain('**Room description after');
    expect(out).toContain('The office is tidy.');
    expect(
      lines.filter((line) => line === 'The office shows an open drawer.'),
    ).toHaveLength(1);

    // Step-level change: after the command, before puzzle messages and the
    // hint, one block for the arriving room. The second refed room's prose
    // never prints.
    const annexCommand = requireLine(out, '`use wire whisk on mixing bowl`');
    const annexChange = requireLine(out, 'The annex stands open.');
    const puzzleMessage = requireLine(out, 'The annex puzzle settles.');
    const hint = requireLine(out, '**Hint**');
    ascending([annexCommand, annexChange, puzzleMessage, hint]);
    expect(
      lines.filter((line) => line === 'The annex stands open.'),
    ).toHaveLength(1);
    expect(out).not.toContain('The cloister');
  });
});

describe('player-facing puzzle messages (quests.md §8 item 5, PF-14)', () => {
  it('PF-14: only message effects print after the commands, in order, and a puzzle with none prints nothing', () => {
    const out = renderPlayerFacing([archiveQuest()]);

    const command = requireLine(out, '`use rubber stamp on ledger`');
    const first = requireLine(out, 'The first proof lands.');
    const second = requireLine(out, 'The second proof lands.');
    ascending([command, first, second]);

    for (const token of [
      'Requirements:',
      'Depends on:',
      'Score:',
      'Topic:',
      'On solve',
      'sets flag',
      'grants',
      'puzzle-pf-scene-',
      'flag-pf-scene-',
      'sample slide',
      'data-types',
    ]) {
      expect(out).not.toContain(token);
    }

    // The no-message puzzle contributes no output: the second message is the
    // last visible line of the scene.
    const tail = linesOf(out)
      .slice(second + 1)
      .filter((line) => line.trim().length > 0);
    expect(tail).toEqual([]);
  });
});

describe('player-facing hint (quests.md §8 item 6, PF-15)', () => {
  it('PF-15: a refed hint prints the bold label and only the level 1 text, wrapped', () => {
    const out = renderPlayerFacing([hintQuest()]);
    const lines = linesOf(out);
    const hint = requireLine(out, '**Hint**');
    const hintBody = lines.slice(hint).filter((line) => line.trim().length > 0);
    expect(hintBody).toEqual(['**Hint**', 'Check the font case first.']);

    expect(out).not.toContain('The second hint names the shelf.');
    expect(out).not.toContain('The third hint names the drawer.');
    for (const token of [
      'Level 1:',
      'Level 2:',
      'Level 3:',
      'Unlock:',
      'Targets:',
      'Cooldown:',
      'hint-pf-scene-ladder',
      'puzzle-pf-scene-proof',
      'data-types',
    ]) {
      expect(out).not.toContain(token);
    }
    for (const line of lines) {
      expect(line.length).toBeLessThanOrEqual(100);
    }
  });
});
