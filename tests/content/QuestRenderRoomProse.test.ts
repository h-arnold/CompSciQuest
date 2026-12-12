// Red tests for state-resolved room prose (matrix RS-01..RS-06, RS-16). The
// settled contract: a room description prints the first variant in authored
// order whose condition is true under the step's entry atoms read closed
// world, otherwise the authored default, otherwise nothing; and the entry
// prints as bare prose with no variant headers, Default label, When bullets
// or other-variants line. Everything runs through runCli with the in-memory
// ContentIo fake: no real card set, filesystem, clock or network.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  ITEM_CACHE,
  stdoutOf,
  type Data,
  type RenderRun,
} from '../fixtures/questRender';
import { ACTOR, roomEntryOf, sectionOf } from '../fixtures/questRenderR2';
import {
  counterQuest,
  LAMP_VARIANT_TEXT,
  lampQuest,
  malformedQuest,
  plainAnnexQuest,
  recordsQuest,
  ROOM_COUNTER_NICHE,
  ROOM_LAMP_HALL,
  ROOM_MALFORMED,
  ROOM_PLAIN_ANNEX,
  ROOM_RECORDS,
  roomProseIo,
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

// A room entry is prose under the contract, so its first line after the
// lead-in is never a bold label (a variant header or Default label at HEAD).
function expectBareEntry(roomSection: string): string {
  const lines = roomSection.split('\n');
  const first = lines.slice(1).find((line) => line.length > 0) ?? '';
  expect(
    first,
    'room entry must start with prose, not a bold label',
  ).not.toMatch(/^\*\*/u);
  return roomEntryOf(roomSection);
}

const NO_ROOM_DISPLAY_LABELS = [
  '**Variant**',
  '**Variant — selected at this step**',
  '**Default**',
  'When:',
  'Other variants at first appearance:',
] as const;

describe('state-resolved room prose (quests.md §6, §8; design.md §Resolution rule, §Entry display)', () => {
  it('RS-01: the first true variant in authored order prints as bare prose, and the effective room prints before refs.rooms', () => {
    const out = expectOk(render([lampQuest()]));

    // The producing step excludes its own effects, so its entry atoms lack
    // lamp-a and the default prints.
    const produce = mustSection(sectionOf(out, 'step-lamp-produce'));
    const produceHall = mustSection(sectionOf(produce, ROOM_LAMP_HALL));
    expect(produceHall.split('\n', 1)[0]).toBe(
      `**Lamp Hall (${ROOM_LAMP_HALL})**`,
    );
    expect(collapse(expectBareEntry(produceHall))).toBe(
      'The hall holds a single grey lamp.',
    );
    expect(produceHall).not.toContain('The first lamp lights the hall');

    // The later step sees lamp-a and lamp-b, so the first variant wins.
    const consume = mustSection(sectionOf(out, 'step-lamp-consume'));
    const hall = mustSection(sectionOf(consume, ROOM_LAMP_HALL));
    const entry = expectBareEntry(hall);
    expect(collapse(entry)).toContain(LAMP_VARIANT_TEXT);
    for (const label of NO_ROOM_DISPLAY_LABELS) {
      expect(hall, `room description must not print ${label}`).not.toContain(
        label,
      );
    }

    const prose = entry
      .split('\n')
      .filter(
        (line) => line.length > 0 && !line.startsWith('*Full text under '),
      );
    expect(prose.length).toBeGreaterThan(1);
    expect(collapse(prose.join(' '))).toBe(LAMP_VARIANT_TEXT);
    for (const line of prose) expect(line.length).toBeLessThanOrEqual(100);

    // Effective room first, then refs.rooms, both resolved for this step.
    const niche = mustSection(sectionOf(consume, ROOM_COUNTER_NICHE));
    expect(collapse(expectBareEntry(niche))).toBe('The niche stays plain.');
    expect(consume.indexOf(`(${ROOM_LAMP_HALL})`)).toBeLessThan(
      consume.indexOf(`(${ROOM_COUNTER_NICHE})`),
    );
  });

  it('RS-02: no true variant prints the authored default as bare prose, with no empty Default label', () => {
    const out = expectOk(render([lampQuest()]));
    const hall = mustSection(
      sectionOf(sectionOf(out, 'step-lamp-produce'), ROOM_LAMP_HALL),
    );

    expect(collapse(expectBareEntry(hall))).toBe(
      'The hall holds a single grey lamp.',
    );
    expect(hall).not.toContain('The first lamp lights');
    expect(hall).not.toContain('**Default**');
    expect(hall).not.toContain('The second lamp lights');
  });

  it('RS-03: a plain-string description keeps its paragraph breaks, marker substitution and 100-column wrap', () => {
    const out = expectOk(render([plainAnnexQuest()]));
    const annex = mustSection(sectionOf(out, ROOM_PLAIN_ANNEX));
    const lines = roomEntryOf(annex).split('\n');
    const prose = lines.filter((line) => line.length > 0);

    expect(collapse(prose.join(' '))).toContain(
      `register cache (${ITEM_CACHE})`,
    );
    expect(collapse(prose.join(' '))).toContain(`the archivist (${ACTOR})`);
    expect(collapse(prose.join(' '))).toContain('A second paragraph names');

    const blankAt = lines.indexOf('');
    expect(blankAt).toBeGreaterThan(0);
    expect(lines.slice(0, blankAt).length).toBeGreaterThan(1);
    expect(collapse(lines.slice(blankAt + 1).join(' '))).toContain(
      'A second paragraph names',
    );
    for (const line of prose) expect(line.length).toBeLessThanOrEqual(100);
  });

  it('RS-04: an absent atom makes the all() gate false, and the negation resolves once the flag is present', () => {
    const out = expectOk(render([recordsQuest()]));

    const choice = mustSection(sectionOf(out, 'step-priya-choice'));
    const choiceRoom = mustSection(sectionOf(choice, ROOM_RECORDS));
    expect(collapse(expectBareEntry(choiceRoom))).toBe(
      'The staff room shelves wait in Calibri and the font tray sits closed.',
    );
    expect(choice).not.toContain('take gill sans font');

    const later = mustSection(sectionOf(out, 'step-priya-later'));
    const laterRoom = mustSection(sectionOf(later, ROOM_RECORDS));
    const laterEntry = roomEntryOf(laterRoom);
    expect(collapse(laterEntry)).toContain('take gill sans font');
    expect(collapse(laterEntry)).not.toContain('wait in Calibri');
  });

  it('RS-05: when two variants are true, only the first in authored order prints', () => {
    const out = expectOk(render([lampQuest()]));
    const consume = mustSection(sectionOf(out, 'step-lamp-consume'));
    const hall = mustSection(sectionOf(consume, ROOM_LAMP_HALL));
    const entry = expectBareEntry(hall);

    expect(collapse(entry)).toContain('The first lamp lights the hall');
    expect(entry).not.toContain('The second lamp lights the hall.');
    expect(entry).not.toContain('When:');
    expect(entry).not.toContain('**Variant');
  });

  it('RS-06: an unsupported condition kind is unknown and does not match, including through all, any and not', () => {
    const out = expectOk(render([counterQuest()]));
    const niche = mustSection(sectionOf(out, ROOM_COUNTER_NICHE));

    expect(collapse(expectBareEntry(niche))).toBe('The niche stays plain.');
    for (const text of [
      'The counter variant prints.',
      'The all-unknown variant prints.',
      'The any-unknown variant prints.',
      'The not-unknown variant prints.',
      'The false-dominates variant prints.',
    ]) {
      expect(niche, text).not.toContain(text);
    }
    expect(niche).not.toContain('**Default**');
  });

  it('RS-16: a malformed no-default block prints no description, keeps the exits and does not throw', () => {
    const out = expectOk(render([malformedQuest()]));
    const niche = mustSection(sectionOf(out, ROOM_MALFORMED));

    expect(niche.split('\n', 1)[0]).toBe(
      `**Malformed Niche (${ROOM_MALFORMED})**`,
    );
    expect(roomEntryOf(niche).trim()).toBe('');
    expect(niche).not.toContain('**Default**');
    expect(niche).not.toContain('The malformed variant must never print.');
    expect(niche).toContain('Exit south: Binary Hall (room-binary-hall)');
  });
});
