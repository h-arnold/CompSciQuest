// Red tests for the player-facing scene text rows: arriving-state clue forms,
// opening prose with entity markers, item text fields, and scenery and
// actor-state placement (matrix PF-05..PF-08; quests.md §8 Player-facing mode
// — What a player-facing render prints items 1-2, Text resolution). Everything
// runs through runCli with the in-memory ContentIo fake: no real card set,
// filesystem, clock or network.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  arrivalsQuest,
  loomQuest,
  noticeQuest,
  PF_AREA_ID,
  printQuest,
  renderIo,
  silentStateQuest,
  stdoutOf,
  type Data,
} from '../fixtures/questRenderPlayerFacingScene';

function renderPlayerFacing(quests: readonly Data[]): string {
  const io = renderIo(quests);
  // The fixture must be a valid card set for the default render, so a red
  // test fails on the missing mode, never on malformed fixture data.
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

function previousNonEmpty(out: string, line: string): string {
  const lines = linesOf(out);
  const at = lines.indexOf(line);
  expect(
    at,
    `expected the line ${JSON.stringify(line)}`,
  ).toBeGreaterThanOrEqual(0);
  for (let index = at - 1; index >= 0; index -= 1) {
    const candidate = lines[index] ?? '';
    if (candidate.trim().length > 0) return candidate;
  }
  return '';
}

describe('player-facing arriving-state clue (quests.md §8, PF-05)', () => {
  it('PF-05: each scene prints exactly one arriving-state line in the variant, default, plain or none form', () => {
    const out = renderPlayerFacing([arrivalsQuest()]);
    const arriving = linesOf(out).filter((line) =>
      line.startsWith('Arriving state: '),
    );

    expect(arriving).toEqual([
      'Arriving state: The Vault of Signs. Room text 2 of 3.',
      'Arriving state: The Long Gallery. Room text: default.',
      'Arriving state: The Quiet Court. Room text: plain.',
      'Arriving state: The Blank Room. Room text: none.',
    ]);
    // The arriving clue opens the scene; no heading or other line leads it.
    expect(linesOf(out)[0]).toBe(
      'Arriving state: The Vault of Signs. Room text 2 of 3.',
    );
    for (const name of [
      'The Vault of Signs',
      'The Long Gallery',
      'The Quiet Court',
      'The Blank Room',
    ]) {
      expect(
        arriving.filter((line) => line.includes(name)),
        `${name} must print one arriving-state line`,
      ).toHaveLength(1);
    }

    // Variant 2 of 3 prints its prose alone: the other variants and the
    // authored default are not printed, and the default is excluded from m.
    expect(out).toContain('The vault hums with a low note.');
    expect(out).not.toContain('The vault stands open.');
    expect(out).not.toContain('The vault is lit by one lamp.');
    expect(out).not.toContain('The vault is sealed and silent.');
    // The default, plain and none branches print their own prose only.
    expect(out).toContain('The gallery is hung with empty frames.');
    expect(out).not.toContain('The gallery stands open.');
    expect(out).toContain('The court is quiet and sunlit.');
    expect(out).not.toContain('The blank room shows a faint mark.');

    // No condition syntax, no flag or room identifier and no variant label.
    expect(out).not.toContain('When:');
    expect(out).not.toContain('flag ');
    expect(out).not.toContain('in-room');
    expect(out).not.toContain('room-pf-scene-');
    expect(out).not.toContain('flag-pf-scene-');

    // Nothing resolving prints no prose at all: the blank room's whole scene
    // is its arriving-state line.
    const lastArrival = linesOf(out).lastIndexOf(
      'Arriving state: The Blank Room. Room text: none.',
    );
    const tail = linesOf(out)
      .slice(lastArrival + 1)
      .filter((line) => line.trim().length > 0);
    expect(tail).toEqual([]);
  });
});

describe('player-facing opening prose (quests.md §8 items 1-2, Text resolution, PF-06)', () => {
  it('PF-06: markers substitute the display name only and an unresolved marker leaves the surrounding prose intact', () => {
    const out = renderPlayerFacing([noticeQuest()]);

    expect(out).toContain('Arriving state: The Notice Room. Room text: plain.');
    // Wrapped prose is read from the whitespace-collapsed scene.
    const collapsed = out.replaceAll(/\s+/gu, ' ');
    expect(collapsed).toContain(
      'The printed slip names gill sans font. A wide margin frames the text.',
    );

    // The item name carries no `(id)` suffix and the unresolved npc marker
    // prints nothing at all: no raw marker, ID or invented placeholder.
    expect(out).not.toContain('${');
    expect(out).not.toContain('item-pf-scene-font');
    expect(out).not.toContain('npc-pf-scene-ghost');
    expect(out).not.toMatch(/gill sans font \(/u);

    // No heading, variant header, default label, condition bullet or
    // other-variants line, and the prose is wrapped at 100 columns.
    expect(linesOf(out).some((line) => line.startsWith('#'))).toBe(false);
    expect(out).not.toContain('**Variant**');
    expect(out).not.toContain('**Default**');
    expect(out).not.toContain('When:');
    expect(out).not.toContain('Other variants');
    for (const line of linesOf(out)) {
      expect(line.length).toBeLessThanOrEqual(100);
    }
  });
});

describe('player-facing item text fields (quests.md §8 item 2, PF-07)', () => {
  it('PF-07: each authored item field prints under its bold label, with no summary, aliases or targeted-row bullets', () => {
    const out = renderPlayerFacing([printQuest()]);
    const lines = linesOf(out);

    const nameIndex = lines.findIndex(
      (line) => line.includes('specimen plate') && !line.startsWith('`'),
    );
    expect(nameIndex).toBeGreaterThanOrEqual(0);

    const labels = [
      'Description',
      'Refusal',
      'Unlock text',
      'Use text (success)',
      'Use text (blocked)',
      'Interaction text (success)',
    ];
    const indices = labels.map((label) => requireLine(out, `**${label}**`));
    expect(nameIndex).toBeLessThan(indices[0] ?? -1);
    expect(indices).toEqual(indices.toSorted((left, right) => left - right));

    // The absent field prints no label at all.
    expect(out).not.toContain('**Interaction text (blocked)**');
    // The variant field resolves to the true variant, never the default.
    expect(out).toContain('The specimen plate rests in its cradle.');
    expect(out).not.toContain('The specimen plate rests in a drawer.');
    for (const text of [
      'You leave the plate where it is.',
      'The plate lifts from its lock.',
      'The plate turns on its pin.',
      'The plate will not turn.',
      'The plate hums when touched.',
    ]) {
      expect(out).toContain(text);
    }

    // No variant or default header and no condition list.
    expect(out).not.toContain('**Variant**');
    expect(out).not.toContain('**Default**');
    expect(out).not.toContain('When:');

    // No item summary, alias line, targeted-row bullet or initial-state line.
    for (const token of [
      'Item:',
      'portable',
      'fixture',
      'unlocked by',
      'Aliases:',
      'Initial state:',
      '**Targeted uses**',
      '**Targeted puts**',
    ]) {
      expect(out).not.toContain(token);
    }
    // The item summary would print the item's `locked` value as a standalone
    // token. A word-boundary check rejects that value without matching the
    // required label `**Use text (blocked)**`, whose "blocked" only contains
    // "locked" as a substring.
    expect(out).not.toMatch(/\blocked\b/u);
    expect(out).not.toMatch(/^- (?:Use on|Put )/mu);
    expect(out).not.toContain('item-pf-scene-');
  });
});

describe('player-facing scenery and actor states (quests.md §8 item 2, PF-08)', () => {
  it('PF-08: scenery prints its name and resolved description, and actor states print where their source places them', () => {
    const out = renderPlayerFacing([loomQuest()]);

    expect(out).toContain('loom frame');
    expect(out).toContain('The frame holds a half-woven cloth.');
    expect(out).not.toContain('The frame is bare.');
    expect(out).not.toContain('Room:');
    expect(out).not.toContain('Aliases:');
    expect(out).not.toContain('**Variant**');
    expect(out).not.toContain('**Default**');
    expect(out).not.toContain('When:');

    const command = requireLine(out, '`use hand bell on loom frame`');
    const calm = requireLine(out, 'The warden breathes slowly.');
    const alert = requireLine(out, 'The warden straightens.');

    // The arriving state prints in the opening block, under its actor.
    expect(calm).toBeLessThan(command);
    expect(previousNonEmpty(out, 'The warden breathes slowly.')).toBe(
      '**the warden**',
    );
    // The command-set state prints after the command, not in the opening.
    expect(alert).toBeGreaterThan(command);
    expect(previousNonEmpty(out, 'The warden straightens.')).toBe(
      '**the warden**',
    );

    expect(out).not.toContain('Initial state:');
    expect(out).not.toContain('npc-pf-scene-warden');
    expect(out).not.toContain('actorstate-pf-scene-');
    expect(out).not.toContain('scenery-pf-scene-');
    expect(out).not.toContain('item-pf-scene-');
  });
});

// §8 item 2: a state the arriving step's opening block prints is a state with
// no source in this step. A topic that prints no block (here no responses)
// claims no state, so the state it sets belongs in the opening block and the
// topic prints nothing.
describe('player-facing non-printing topic state (quests.md §8 item 2, PF-28)', () => {
  it('PF-28: a topic that prints no block claims no state, so its state description prints in the arriving-state block', () => {
    const out = renderPlayerFacing([silentStateQuest()]);
    const description = 'The clerk pauses mid-sentence.';
    const puzzleMessage = 'The quiet proof settles.';

    // The response-less topic prints no block of any kind.
    expect(out).not.toContain('**Action** (Ask about the sealed drawer.)');
    expect(out).not.toContain('`choose "Ask about the sealed drawer."`');
    expect(out).not.toContain('**Reply**');

    // The state prints once under its owning actor, before the later blocks.
    expect(out.split(description)).toHaveLength(2);
    const descriptionAt = requireLine(out, description);
    expect(previousNonEmpty(out, description)).toBe('**the clerk**');
    expect(descriptionAt).toBeLessThan(requireLine(out, puzzleMessage));
  });
});
