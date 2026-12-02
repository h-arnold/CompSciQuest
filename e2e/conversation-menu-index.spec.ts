// The number printed beside a conversation option selects that option, and
// each printed line names the teaching or fallback it actually delivers.
// Matrix: PB-03 (printed line matches the selected topic), PB-03-02 (once topic
// consumed), PB-03-03 (out of range), PB-03-04 (default topic by printed number).
// The original complaint was misleading prompt copy, not a broken index:
// two different topics carried the same "dressing order" label.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from 'playwright/test';
import {
  expectWorkspace,
  seedStorage,
  submit,
  transcript,
  waitForLine,
  watchConsole,
} from './helpers';

const FIXTURE = path.resolve('tests/fixtures/saves/tutorial-complete.json');
const SAVED_AT = '2026-11-24T12:06:00.000Z';
const DRESSING_ORDER = 'dressing order';
const DRESSING_ORDER_REPLY =
  'The dressing order is what the spec calls sequence';
const DEFAULT_REPLY = 'I was checking the order again';
const DEFAULT_LINE = 'You could ask the Warp Dresser about anything else.';
const ORDER_KNOWN_LINE = 'You could ask what to do next.';
const ORDER_KNOWN_REPLY = 'Sequence, again, and I am glad of it';
const noConsoleErrors: () => readonly string[] = () => [];

interface SaveEnvelope {
  readonly version: number;
  readonly savedAt: string;
  readonly state: {
    readonly player: {
      readonly position: {
        readonly worldId: string;
        readonly areaId: string;
        readonly roomId: string;
      };
      readonly [key: string]: unknown;
    };
    readonly flags: Readonly<Record<string, boolean>>;
    readonly [key: string]: unknown;
  };
}

// The committed tutorial-skip save already carries the authored rooms and NPC
// states. Placing it in the Threading Order with the Bureau demonstration on
// record reaches the Warp Dresser's gated menu in one command, with no quiz or
// wall-clock dependency.
function gatedDresserSave(): string {
  const fixture = JSON.parse(fs.readFileSync(FIXTURE, 'utf8')) as SaveEnvelope;
  const { worldId } = fixture.state.player.position;
  return JSON.stringify({
    version: 1,
    savedAt: SAVED_AT,
    state: {
      ...fixture.state,
      player: {
        ...fixture.state.player,
        position: {
          worldId,
          areaId: 'area-1-4-programming-constructs',
          roomId: 'room-threading-order',
        },
      },
      flags: {
        ...fixture.state.flags,
        'quiz-passed:quiz-pattern-bureau': true,
        'demo-on-record': true,
      },
    },
  });
}

async function openDresserMenu(page: Page): Promise<string[]> {
  await page.goto('./');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expectWorkspace(page);
  await submit(page, 'talk to warp dresser');
  const options = page.locator('.conversation-options > li');
  await expect(options.first()).toBeVisible();
  return options.allTextContents();
}

function printedPosition(options: readonly string[], text: string): number {
  const position = options.findIndex((line) => line.includes(text));
  expect(position, `${text} line is printed`).toBeGreaterThanOrEqual(0);
  return position + 1;
}

function linesAfterEcho(lines: readonly string[], command: string): string {
  const at = lines.lastIndexOf(`> ${command}`);
  expect(at, `command ${command} was echoed`).toBeGreaterThanOrEqual(0);
  return lines.slice(at + 1).join('\n');
}

test.describe('conversation menu number agreement', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, { save: gatedDresserSave() });
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('PB-03 — the number printed beside the dressing order line selects that topic', async ({
    page,
  }) => {
    const options = await openDresserMenu(page);
    // The original defect was that the once topic and the default topic both
    // printed "dressing order"; the assertion follows the printed position of
    // the line that names the teaching, so it stays valid after relabelling.
    const typed = String(printedPosition(options, DRESSING_ORDER));

    await submit(page, typed);

    const reply = linesAfterEcho(await transcript(page), typed);
    expect(reply, 'printed number selects the printed line').toContain(
      DRESSING_ORDER_REPLY,
    );
    expect(reply, 'no default fallback for a printed topic').not.toContain(
      DEFAULT_REPLY,
    );
  });

  test('PB-03-03 — an index past the printed list is refused with the printed count', async ({
    page,
  }) => {
    const options = await openDresserMenu(page);
    const count = options.length;
    expect(count).toBeGreaterThan(0);
    const typed = String(count + 1);

    await submit(page, typed);

    await waitForLine(page, `Choose a number from 1 to ${count}.`);
    const reply = linesAfterEcho(await transcript(page), typed);
    expect(reply.trim()).toBe(`Choose a number from 1 to ${count}.`);
  });

  test('PB-03-02 — a consumed once topic leaves the list and its number selects the next line', async ({
    page,
  }) => {
    const before = await openDresserMenu(page);
    const typed = String(printedPosition(before, DRESSING_ORDER));

    await submit(page, typed);
    expect(linesAfterEcho(await transcript(page), typed)).toContain(
      DRESSING_ORDER_REPLY,
    );

    const after = await page
      .locator('.conversation-options > li')
      .allTextContents();
    expect(after.some((line) => line.includes(DRESSING_ORDER))).toBe(false);
    expect(after[0]).toContain(ORDER_KNOWN_LINE);

    await submit(page, typed);
    expect(linesAfterEcho(await transcript(page), typed)).toContain(
      ORDER_KNOWN_REPLY,
    );
  });

  test('PB-03-04 — the default topic is selected by its printed number and answers in voice', async ({
    page,
  }) => {
    const options = await openDresserMenu(page);
    const typed = String(printedPosition(options, DEFAULT_LINE));

    await submit(page, typed);

    const reply = linesAfterEcho(await transcript(page), typed);
    expect(reply).toContain(DEFAULT_REPLY);
    expect(reply).toContain(`(${DEFAULT_LINE})`);
    expect(reply).not.toContain(DRESSING_ORDER_REPLY);
  });
});
