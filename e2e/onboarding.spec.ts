// Onboarding slots (matrix ENG1-ONBOARD-01).
// Scope: title-screen copy slots, the empty log at boot and the first room
// line after the overlay is dismissed. Command-table and parser behaviour are
// covered in tests/parser/.
// Navigation uses Playwright's configured baseURL by default; CSQ_E2E_URL may
// point a local repro at another server.
import { expect, test, type Page } from 'playwright/test';
import { SAVE_KEY } from '../src/application/SaveManager';
import { THEME_KEY } from '../src/ui/ThemeToggle';
import {
  makeSave,
  readStorage,
  seedStorage,
  seedTheme,
  START_ROOM_TITLE,
  transcript,
  watchConsole,
} from './helpers';

const APP_URL = process.env['CSQ_E2E_URL'];

const OBJECTIVE = `Another Computer Science lesson. You sit down. Your AI tutor says hello, because it always says hello. At the front of the room, your teacher slurps his coffee and scrolls through Reddit with the peaceful expression of a man who has outsourced his job.

Then he looks at the shelf behind his desk. It is empty. No rubber ducks. No resin ducks. No wooden ducks on their little wheels. Not even the one in wellies that nobody was allowed to touch.

"Which of you," the teacher says, "stole my collection?"

You put up your hand and answer. It is the wrong answer. You know that before you finish it.

The classroom folds along its grid lines. The whiteboard becomes a wall of humming cable. Your AI tutor is still smiling.

Ready to find a way out?`;
const CONTROLS =
  'Use plain commands: look, examine, take and a direction such as east. Talk to someone and choose what to say, or type help for the full list.';

const noConsoleErrors: () => readonly string[] = () => [];

async function boot(page: Page): Promise<void> {
  await page.goto(APP_URL ?? './');
}

async function openSession(page: Page, button: 'New Game' | 'Continue') {
  await boot(page);
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('.workspace')).toBeVisible();
}

// The overlay is dismissed only after the first published batch, so the room
// entry is the first transcript line and nothing pre-seeds the log before it.
async function expectFirstRoomLine(page: Page): Promise<void> {
  const lines = await transcript(page);
  expect(lines[0]).toContain(START_ROOM_TITLE);
  expect(lines.join('\n')).toContain('Exits:');
}

// The five chrome siblings the title overlay must keep unreachable
// (application-and-ui.md §7.1; matrix E2E-3 to E2E-5).
const CHROME_SELECTORS = [
  '.titlebar',
  '.tab-bar',
  '#help-panel',
  '.workspace',
  '.window-footer',
] as const;

interface FocusState {
  readonly label: string;
  readonly body: boolean;
  readonly overlay: boolean;
  readonly chrome: readonly string[];
}

function describeFocus(page: Page): Promise<FocusState> {
  return page.evaluate((selectors) => {
    const active = document.activeElement;
    if (active === null) {
      return { label: 'none', body: false, overlay: false, chrome: [] };
    }
    const overlay = document.querySelector('.title-overlay');
    const classes =
      typeof active.className === 'string' ? active.className.trim() : '';
    const classSuffix =
      classes === '' ? '' : `.${classes.replaceAll(/\s+/gu, '.')}`;
    const idSuffix = active.id === '' ? '' : `#${active.id}`;
    return {
      label: `${active.tagName.toLowerCase()}${idSuffix}${classSuffix}`,
      body: active === document.body,
      overlay: overlay?.contains(active) ?? false,
      chrome: selectors.filter((selector) =>
        document.querySelector(selector)?.contains(active),
      ),
    };
  }, CHROME_SELECTORS);
}

// Bounded keyboard traversal: every focused element is the overlay or BODY,
// never one of the chrome siblings. Returns how many presses reached the
// overlay so the caller can prove focus actually moved.
async function expectFocusContainedInOverlay(
  page: Page,
  key: 'Tab' | 'Shift+Tab',
  presses: number,
): Promise<number> {
  let overlayHits = 0;
  for (let press = 1; press <= presses; press += 1) {
    await page.keyboard.press(key);
    const focus = await describeFocus(page);
    if (focus.overlay) overlayHits += 1;
    expect(focus.chrome, `${key} ${press}: ${focus.label}`).toEqual([]);
    expect(
      focus.overlay || focus.body,
      `${key} ${press}: ${focus.label} is outside the title overlay`,
    ).toBe(true);
  }
  return overlayHits;
}

// A real pointer click at the toggle's centre: inertness and the overlay must
// stop the event before the toggle's click listener runs (matrix E2E-6).
async function clickThemeToggle(page: Page): Promise<void> {
  const box = await page
    .getByRole('button', { name: 'Dark mode' })
    .boundingBox();
  if (box === null) throw new Error('Theme toggle has no layout box');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

test.describe('onboarding', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('ENG1-ONBOARD-01 — clean boot exposes copy slots and disabled Continue', async ({
    page,
  }) => {
    await boot(page);

    await expect(page.locator('.window')).toBeVisible();
    await expect(page.locator('.title-overlay h1')).toHaveText('CompSciQuest');
    await expect(page.locator('.title-objective')).toHaveText(OBJECTIVE);
    // The approved objective keeps its paragraph breaks, so assert the literal
    // text rather than the whitespace-normalised matcher alone.
    expect(await page.locator('.title-objective').textContent()).toBe(
      OBJECTIVE,
    );
    await expect(page.locator('.title-controls')).toHaveText(CONTROLS);
    await expect(page.locator('.title-help-prompt')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'New Game' })).toBeEnabled();
    await expect(page.locator('.workspace')).toBeHidden();

    // The log is empty at boot: the overlay carries the copy, not the log.
    expect(await transcript(page)).toEqual([]);
    await expect(page.locator('.output-log')).toHaveAttribute('role', 'log');
    await expect(page.locator('.output-log')).toHaveAttribute(
      'aria-live',
      'polite',
    );
  });

  test('ENG1-ONBOARD-01 — New Game dismisses the overlay and opens on the room line', async ({
    page,
  }) => {
    await boot(page);
    await expect(page.locator('.title-overlay')).toBeVisible();
    expect(await transcript(page)).toEqual([]);

    await page.getByRole('button', { name: 'New Game' }).click();

    await expect(page.locator('.title-overlay')).toHaveCount(0);
    await expect(page.locator('.workspace')).toBeVisible();
    await expectFirstRoomLine(page);
    const lines = await transcript(page);
    expect(lines).not.toContain(OBJECTIVE);
    expect(lines).not.toContain(CONTROLS);
  });

  test('ENG1-ONBOARD-01 — Continue reopens the first room line after reload', async ({
    page,
  }) => {
    await openSession(page, 'New Game');
    await page.getByRole('textbox', { name: 'Command' }).fill('save');
    await page.getByRole('textbox', { name: 'Command' }).press('Enter');
    expect(await transcript(page)).toContain('> save');

    const saved = await readStorage(page, SAVE_KEY);
    expect(saved).not.toBeNull();
    const envelope = JSON.parse(saved as string) as {
      version: number;
      savedAt: string;
    };
    expect(envelope.version).toBe(1);
    expect(envelope.savedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    await boot(page);
    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.locator('.title-overlay')).toHaveCount(0);
    await expect(page.locator('.workspace')).toBeVisible();
    await expectFirstRoomLine(page);
    expect(await readStorage(page, SAVE_KEY)).toBe(saved);
  });

  test('ENG1-ONBOARD-01 — a crafted valid save reaches the same first line through Continue', async ({
    page,
  }) => {
    const saved = makeSave();
    await seedStorage(page, { save: saved });
    await boot(page);

    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.locator('.title-overlay')).toHaveCount(0);
    await expect(page.locator('.workspace')).toBeVisible();
    await expectFirstRoomLine(page);
    expect(await readStorage(page, SAVE_KEY)).toBe(saved);
  });

  test('E2E-3 to E2E-5 — Tab and Shift+Tab never reach the background chrome', async ({
    page,
  }) => {
    await boot(page);
    await expect(page.locator('.title-overlay')).toBeVisible();

    // Continue is disabled on a clean boot, so the only focusable control is
    // New Game; focus otherwise rests on BODY.
    const tabHits = await expectFocusContainedInOverlay(page, 'Tab', 12);
    expect(tabHits, 'Tab reached the overlay controls').toBeGreaterThan(0);
    const shiftTabHits = await expectFocusContainedInOverlay(
      page,
      'Shift+Tab',
      10,
    );
    expect(
      shiftTabHits,
      'Shift+Tab reached the overlay controls',
    ).toBeGreaterThan(0);
  });

  test('E2E-6 — pointer clicks cannot reach the theme toggle behind the overlay', async ({
    page,
  }) => {
    await boot(page);

    await clickThemeToggle(page);
    await clickThemeToggle(page);

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(
      page.getByRole('button', { name: 'Dark mode' }),
    ).toHaveAttribute('aria-pressed', 'false');
    expect(await readStorage(page, THEME_KEY)).toBeNull();
  });

  test('E2E-6 — a stored theme preference is untouched while the overlay is up', async ({
    page,
  }) => {
    await seedTheme(page, 'dark');
    await boot(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await clickThemeToggle(page);

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(
      page.getByRole('button', { name: 'Dark mode' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(await readStorage(page, THEME_KEY)).toBe('dark');
  });

  test('E2E-7 — after New Game the theme toggle is focusable and persists a click', async ({
    page,
  }) => {
    await boot(page);
    await page.getByRole('button', { name: 'New Game' }).click();
    await expect(page.locator('.title-overlay')).toHaveCount(0);
    await expect(page.locator('.workspace')).toBeVisible();

    const toggle = page.getByRole('button', { name: 'Dark mode' });
    // Removing the overlay leaves the sequential focus starting point where
    // the New Game button was, so a bare Tab would skip past the titlebar.
    // Click a blank edge of the titlebar to reset focus without following the
    // home link, which would reload the landing overlay. The home link is now
    // the first focusable element, so tab past it to reach the toggle.
    await page.locator('.titlebar').click({ position: { x: 2, y: 2 } });
    await page.keyboard.press('Tab');
    await expect(page.locator('.app-home')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(toggle).toBeFocused();

    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(await readStorage(page, THEME_KEY)).toBe('dark');

    // Restore the storage this test writes.
    await page.evaluate((key) => localStorage.removeItem(key), THEME_KEY);
  });
});
