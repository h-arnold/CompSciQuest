// Terminal theme shell (THEME-01…14). The shipped window has a Game, Help,
// Saves tab strip with Game leftmost and selected by default, a light/dark
// theme preference in its own storage key, and the save controls in the Saves
// tab. Assertions use the generated helpText() and computed styles from the
// running app, so no copy or palette value is invented here.
import { readFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from 'playwright/test';
import { SAVE_KEY } from '../src/application/SaveManager';
import { helpText } from '../src/core/commands/CommandTable';
import { THEME_KEY } from '../src/ui/ThemeToggle';
import { instructionFields } from '../tests/fixtures/instruction';
import {
  expectBoldOnly,
  helpStyles,
  readingStyles,
} from './dark-emphasis-helpers';
import {
  readStorage,
  seedStorage,
  seedTheme,
  selectSavesTab,
  slotRow,
  startNewGame,
  submit,
  transcript,
  watchConsole,
} from './helpers';

const TABS = ['Game', 'Help', 'Saves'] as const;
type TabName = (typeof TABS)[number];
const PANELS: Readonly<Record<TabName, string>> = {
  Game: '#game-panel',
  Help: '#help-panel',
  Saves: '#saves-panel',
};
const PAGES_LINK = 'https://h-arnold.github.io/CompSciQuest/';

interface ThemeStyles {
  readonly theme: string | undefined;
  readonly background: string;
  readonly foreground: string;
  readonly accent: string;
  readonly font: string;
  readonly buttonFont: string;
  readonly inputFont: string;
}

async function themeStyles(page: Page): Promise<ThemeStyles> {
  return page.evaluate(() => {
    const root = document.documentElement;
    const body = getComputedStyle(document.body);
    const button = document.querySelector('.titlebar button');
    const input = document.querySelector('input');
    return {
      theme: root.dataset['theme'],
      background: body.backgroundColor,
      foreground: body.color,
      accent: getComputedStyle(root).getPropertyValue('--accent').trim(),
      font: getComputedStyle(root).fontFamily,
      buttonFont: button === null ? '' : getComputedStyle(button).fontFamily,
      inputFont: input === null ? '' : getComputedStyle(input).fontFamily,
    };
  });
}

interface FocusRing {
  readonly style: string;
  readonly width: string;
  readonly colour: string;
  readonly offset: string;
}

async function focusRingOf(locator: Locator): Promise<FocusRing> {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      style: style.outlineStyle,
      width: style.outlineWidth,
      colour: style.outlineColor,
      offset: style.outlineOffset,
    };
  });
}

// Keyboard focus drives :focus-visible, so reach the target with real Tab
// presses rather than locator.focus() (which can leave the ring unmatched).
async function focusWithKeyboard(page: Page, locator: Locator): Promise<void> {
  await page.evaluate(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement) active.blur();
  });
  for (let attempt = 0; attempt < 30; attempt += 1) {
    await page.keyboard.press('Tab');
    if (await locator.evaluate((element) => element === document.activeElement))
      return;
  }
  throw new Error('Keyboard focus never reached the target control');
}

async function expectActiveTab(page: Page, active: TabName): Promise<void> {
  for (const name of TABS) {
    const tab = page.getByRole('tab', { name, exact: true });
    await expect(tab).toHaveAttribute('aria-selected', String(name === active));
    await expect(tab).toHaveAttribute('tabindex', name === active ? '0' : '-1');
    await expect(tab).toHaveAttribute('aria-controls', PANELS[name].slice(1));
  }
  for (const name of TABS) {
    const panel = page.locator(PANELS[name]);
    await expect(panel).toHaveAttribute('role', 'tabpanel');
    await expect(panel).toHaveAttribute(
      'aria-labelledby',
      `tab-${name.toLowerCase()}`,
    );
    if (name === active) {
      await expect(panel).toBeVisible();
      await expect(panel).not.toHaveAttribute('hidden', '');
    } else {
      await expect(panel).toHaveAttribute('hidden', '');
      await expect(panel).toBeHidden();
    }
  }
  const aside = page.locator('.workspace > aside');
  const score = page.locator('.score-panel');
  if (active === 'Help') {
    await expect(aside).toBeHidden();
    await expect(score).toBeHidden();
  } else {
    await expect(aside).toBeVisible();
    if (active === 'Game') await expect(score).toBeVisible();
    else await expect(score).toBeHidden();
  }
}

async function logShows(page: Page, text: string): Promise<void> {
  await expect
    .poll(async () => {
      const lines = await transcript(page);
      return lines.includes(text);
    })
    .toBe(true);
}

// storage-schema.md §2: six v1 keys, required three plus context/notes/guidance.
function expectSaveKeys(value: object): void {
  const keys = Object.keys(value).toSorted((a, b) => a.localeCompare(b));
  expect(keys.join(',')).toBe('context,guidance,notes,savedAt,state,version');
  const fields = instructionFields();
  const { context, notes, guidance } = value as Record<string, unknown>;
  expect({ context, notes, guidance }).toEqual(fields);
}

test.describe('terminal theme shell', () => {
  let errors: () => readonly string[];

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors during a theme flow').toEqual([]);
  });

  test('THEME-01 and THEME-14 — Game is default and the first batch dismisses the overlay', async ({
    page,
  }) => {
    await page.goto('./');
    await expect(page.locator('.title-overlay')).toBeVisible();
    await expect(
      page.getByRole('tablist', { name: 'Game views' }),
    ).toBeVisible();
    await expect(page.getByRole('tab')).toHaveText([...TABS]);
    await expect(page.getByRole('tab', { name: 'Game' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(page.locator('.workspace')).toBeHidden();

    await page.getByRole('button', { name: 'New Game' }).click();
    await expect(page.locator('.title-overlay')).toHaveCount(0);
    await expect(page.locator('.workspace')).toBeVisible();
    await expectActiveTab(page, 'Game');
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('.output-log')).toHaveAttribute('role', 'log');
    await expect(page.locator('.output-log')).toHaveAttribute(
      'aria-live',
      'polite',
    );
    const openingLines = await transcript(page);
    expect(
      openingLines.join('\n'),
      'the opening batch is in the transcript',
    ).toContain('Exits:');
  });

  test('THEME-02 — only the selected ARIA panel is visible', async ({
    page,
  }) => {
    await startNewGame(page);
    await expectActiveTab(page, 'Game');

    await page.getByRole('tab', { name: 'Help', exact: true }).click();
    await expectActiveTab(page, 'Help');

    await page.getByRole('tab', { name: 'Saves', exact: true }).click();
    await expectActiveTab(page, 'Saves');

    await page.getByRole('tab', { name: 'Game', exact: true }).click();
    await expectActiveTab(page, 'Game');
  });

  test('THEME-03 — arrow, Home and End keys move focus in Game, Help, Saves order', async ({
    page,
  }) => {
    await startNewGame(page);
    await page.getByRole('tab', { name: 'Game', exact: true }).focus();

    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Help' })).toBeFocused();
    await expectActiveTab(page, 'Help');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Saves' })).toBeFocused();
    await expectActiveTab(page, 'Saves');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Game' })).toBeFocused();
    await expectActiveTab(page, 'Game');

    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('tab', { name: 'Saves' })).toBeFocused();
    await expectActiveTab(page, 'Saves');

    await page.keyboard.press('Home');
    await expect(page.getByRole('tab', { name: 'Game' })).toBeFocused();
    await expectActiveTab(page, 'Game');

    await page.keyboard.press('End');
    await expect(page.getByRole('tab', { name: 'Saves' })).toBeFocused();
    await expectActiveTab(page, 'Saves');
  });

  test('THEME-04 — Help renders the illustrated primer and the exact command reference', async ({
    page,
  }) => {
    await startNewGame(page);
    await page.getByRole('tab', { name: 'Help', exact: true }).click();
    await expect(page.locator('#help-panel')).toBeVisible();

    // The primer adds worked-example code of its own, so scope the generated
    // reference assertions to .help-reference. helpText() still generates the
    // same inline-code list: the legend before the reference has no backticks.
    const expectedCode: readonly string[] = Array.from(
      helpText().matchAll(/`([^`]+)`/gu),
      (match) => match[1] ?? '',
    );
    expect(
      expectedCode.length,
      'generated help has inline-code syntax',
    ).toBeGreaterThan(0);
    await expect(page.locator('.help-reference code')).toHaveText([
      ...expectedCode,
    ]);
    // The legend heading is a primer h2, not a reference paragraph label.
    await expect(page.locator('.help-reference p > strong')).toHaveText([
      'Movement',
      'Looking and handling',
      'People',
      'Progress',
      'Saves',
    ]);

    const link = page.locator('#help-panel a');
    await expect(link, 'one allowlisted footer link').toHaveCount(1);
    await expect(link).toHaveText('CompSciQuest on GitHub Pages');
    await expect(link).toHaveAttribute('href', PAGES_LINK);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(page.locator('#help-panel script')).toHaveCount(0);
    await expect(page.locator('#help-panel figure.help-figure')).toHaveCount(3);
    await expect(page.locator('#help-panel figure img')).toHaveCount(3);
  });

  test('THEME-05 — the Saves tab holds the five buttons and the slot rows', async ({
    page,
  }) => {
    await startNewGame(page);
    await expect(page.locator('.save-controls button').first()).toBeHidden();
    await selectSavesTab(page);

    await expect(page.locator('#saves-panel')).toBeVisible();
    await expect(page.locator('.save-controls button')).toHaveText([
      'Save',
      'Load',
      'Download',
      'Import',
      'Restart',
    ]);
    await expect(page.locator('.slots-row')).toHaveCount(10);
    await expect(page.locator('.slots-row').first()).toContainText(
      'Manual slot 1:',
    );
    await expect(page.locator('.slots-row').last()).toContainText(
      'Auto slot 5:',
    );
    await expect(page.locator('#game-panel')).toBeHidden();
    await expect(page.locator('.score-panel')).toBeHidden();
  });

  test('THEME-06 — Saves tab buttons operate the same save actions', async ({
    page,
  }) => {
    await startNewGame(page);
    await selectSavesTab(page);

    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await logShows(page, 'Game saved.');

    await slotRow(page, 'manual', 1)
      .getByRole('button', { name: 'Save slot 1' })
      .click();
    await logShows(page, 'Game saved to slot 1.');
    await expect(slotRow(page, 'manual', 1)).toContainText(
      'Manual slot 1: valid',
    );

    await slotRow(page, 'manual', 1)
      .getByRole('button', { name: 'Load slot 1' })
      .click();
    await logShows(page, 'Game loaded from slot 1.');

    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download', exact: true }).click();
    const download = await pending;
    const path = await download.path();
    expect(path).not.toBeNull();
    const envelope = JSON.parse(
      await readFile(path as string, 'utf8'),
    ) as Record<string, unknown>;
    expectSaveKeys(envelope);
    expect(envelope['version']).toBe(1);

    const chooser = page.waitForEvent('filechooser');
    await selectSavesTab(page);
    await page.getByRole('button', { name: 'Import', exact: true }).click();
    const chooserHandle = await chooser;
    await chooserHandle.setFiles({
      name: 'save.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(envelope)),
    });
    await expect(page.locator('.save-status')).toHaveText('Game imported.');

    await selectSavesTab(page);
    await page.getByRole('button', { name: 'Restart', exact: true }).click();
    await expect(page.locator('.workspace')).toBeVisible();
    const restartedLines = await transcript(page);
    expect(restartedLines.join('\n')).toContain('Exits:');
  });

  test('THEME-07 to THEME-10 — light and dark palettes, fixed font and focus rings', async ({
    page,
  }) => {
    await startNewGame(page);
    let styles = await themeStyles(page);
    expect(styles.theme).toBe('light');
    expect(styles.background).toBe('rgb(255, 255, 255)');
    expect(styles.foreground).toBe('rgb(0, 0, 0)');
    expect(styles.accent).toBe('#1a4f8a');

    // THEME-09: one fixed-width stack reaches the root, buttons and input.
    expect(styles.font).toContain('ui-monospace');
    expect(styles.font).toContain('monospace');
    expect(styles.buttonFont).toBe(styles.font);
    expect(styles.inputFont).toBe(styles.font);

    // THEME-10: keyboard focus shows the accent ring in the light palette.
    const toggle = page.getByRole('button', { name: 'Dark mode' });
    await focusWithKeyboard(page, toggle);
    expect(await focusRingOf(toggle)).toEqual({
      style: 'solid',
      width: '2px',
      colour: 'rgb(26, 79, 138)',
      offset: '2px',
    });

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    styles = await themeStyles(page);
    expect(styles.theme).toBe('dark');
    expect(styles.background).toBe('rgb(0, 0, 77)');
    expect(styles.foreground).toBe('rgb(255, 255, 255)');
    expect(styles.accent).toBe('#4ff0ff');
    expect(styles.buttonFont).toBe(styles.font);

    const gameTab = page.getByRole('tab', { name: 'Game', exact: true });
    await focusWithKeyboard(page, gameTab);
    expect(await focusRingOf(gameTab)).toEqual({
      style: 'solid',
      width: '2px',
      colour: 'rgb(79, 240, 255)',
      offset: '2px',
    });
  });

  test('THEME-11 and THEME-12 — theme persists across reload and defaults to light', async ({
    page,
  }) => {
    await page.goto('./');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(await readStorage(page, THEME_KEY)).toBeNull();
    await expect(
      page.getByRole('button', { name: 'Dark mode' }),
    ).toHaveAttribute('aria-pressed', 'false');
    const defaultStyles = await themeStyles(page);
    expect(defaultStyles.background).toBe('rgb(255, 255, 255)');

    await page.getByRole('button', { name: 'New Game' }).click();
    await expect(page.locator('.workspace')).toBeVisible();
    const toggle = page.getByRole('button', { name: 'Dark mode' });
    await toggle.click();
    expect(await readStorage(page, THEME_KEY)).toBe('dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(
      page.getByRole('button', { name: 'Dark mode' }),
    ).toHaveAttribute('aria-pressed', 'true');
    const reloadedStyles = await themeStyles(page);
    expect(reloadedStyles.background).toBe('rgb(0, 0, 77)');

    // The preference stays out of the game save and its JSON export. A reload
    // with a valid save shows the title overlay again, so resume first.
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.locator('.workspace')).toBeVisible();
    await selectSavesTab(page);
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    const raw = await readStorage(page, SAVE_KEY);
    expect(raw).not.toBeNull();
    expectSaveKeys(JSON.parse(raw as string) as object);

    await toggle.click();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(await readStorage(page, THEME_KEY)).toBe('light');
  });

  test('THEME-13 — narrow viewport keeps tabs and save controls usable', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await startNewGame(page);
    for (const name of TABS) {
      await expect(page.getByRole('tab', { name, exact: true })).toBeVisible();
    }

    await selectSavesTab(page);
    for (const name of ['Save', 'Load', 'Download', 'Import', 'Restart']) {
      await expect(
        page.getByRole('button', { name, exact: true }),
      ).toBeVisible();
    }
    await expect(page.locator('.slots-row')).toHaveCount(10);
    await expect(page.locator('.slots-row').first()).toBeVisible();
    await slotRow(page, 'manual', 1)
      .getByRole('button', { name: 'Save slot 1' })
      .click();
    await expect(slotRow(page, 'manual', 1)).toContainText(
      'Manual slot 1: valid',
    );

    const lightWidths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(lightWidths.scroll).toBeLessThanOrEqual(lightWidths.client);

    await page.getByRole('button', { name: 'Dark mode' }).click();
    const darkWidths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(darkWidths.scroll).toBeLessThanOrEqual(darkWidths.client);
    await expect(page.locator('.slots-row').first()).toBeVisible();
  });

  test('THEME-08 regression — dark overlay buttons use themed panel, white text and cyan ring', async ({
    page,
  }) => {
    await seedTheme(page, 'dark');
    await page.goto('./');
    await expect(page.locator('.title-overlay')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    const buttons = page.locator('.title-overlay button');
    await expect(buttons).toHaveCount(2);
    const overlayButtons = await buttons.all();
    for (const button of overlayButtons) {
      const colours = await button.evaluate((element) => {
        const style = getComputedStyle(element);
        return { background: style.backgroundColor, text: style.color };
      });
      expect(colours.background, 'themed panel background').toBe(
        'rgb(13, 20, 128)',
      );
      expect(colours.text, 'white label on the panel').toBe(
        'rgb(255, 255, 255)',
      );
    }

    const newGame = page.getByRole('button', { name: 'New Game' });
    await focusWithKeyboard(page, newGame);
    expect(await focusRingOf(newGame)).toEqual({
      style: 'solid',
      width: '2px',
      colour: 'rgb(79, 240, 255)',
      offset: '2px',
    });
  });

  // UI-DARK-EMPHASIS-01 — the dark transcript dims normal prose and gives
  // handleable bold a white underline. The treatment is scoped to .output-log
  // strong so Help labels keep their weight without inheriting the underline.
  test('UI-DARK-EMPHASIS-01 — dark transcript text is off-white and bold is white with a scoped underline', async ({
    page,
  }) => {
    await startNewGame(page);
    await submit(page, 'look');
    // Scenery migrated to a bold-only entity span, not <strong>. The first
    // strong (probed by readingStyles()) is the location-line label.
    const bold = page.locator('.output-log strong').first();
    await expect(bold, 'location-line label').toContainText('East:');
    const scenery = page
      .locator('.output-log .entity-scenery')
      .filter({ hasText: 'attendance record' })
      .first();
    await expect(scenery, 'scenery span').toContainText('attendance record');
    await expect(scenery, 'sole scenery class').toHaveClass('entity-scenery');
    // -03: light mode keeps normal and strong black, bold and un-underlined.
    const light = await readingStyles(page);
    expect(light.theme).toBe('light');
    expect(light.normal).toBe('rgb(0, 0, 0)');
    expect(light.bold).toBe('rgb(0, 0, 0)');
    expect(light.weight).toBe('700');
    expect(light.line).toBe('none');

    // SM-RT-07/D3 (light): bold only, at the normal prose colour pinned above.
    await expectBoldOnly(scenery, 'rgb(0, 0, 0)');

    await page.getByRole('button', { name: 'Dark mode' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const dark = await readingStyles(page);

    // -01: normal transcript prose is softened off-white on the dark background.
    expect(dark.theme).toBe('dark');
    expect(dark.normal).toBe('rgb(217, 222, 247)');

    // -02: transcript strong is pure white, bold and underlined in near-white,
    // with no accent colour and no background tint or geometry of its own.
    expect(dark.bold).toBe('rgb(255, 255, 255)');
    expect(dark.weight).toBe('700');
    expect(dark.line).toContain('underline');
    const channels = dark.deco.match(/[\d.]+/gu)?.map(Number) ?? [];
    expect(channels.length).toBeGreaterThanOrEqual(3);
    expect(channels.slice(0, 3).every((value) => value >= 200)).toBe(true);
    expect(
      Math.max(...channels.slice(0, 3)) - Math.min(...channels.slice(0, 3)),
    ).toBeLessThanOrEqual(20);
    expect(channels[3] ?? 1).toBeGreaterThanOrEqual(0.5);
    expect(dark.background).toBe('rgba(0, 0, 0, 0)');
    expect(dark.padding).toBe('0px');
    expect(dark.border).toBe('0px');
    expect(dark.accent).toBe('#4ff0ff');

    // SM-RT-07/D3 (dark): bold only, at the normal prose colour pinned above.
    await expectBoldOnly(scenery, 'rgb(217, 222, 247)');

    // -04: Help bold labels stay bold but gain no underline; its link keeps the
    // accent colour and underline.
    await page.getByRole('tab', { name: 'Help', exact: true }).click();
    const help = await helpStyles(page);
    expect(help.weight).toBe('700');
    expect(help.line).toBe('none');
    expect(help.linkColour).toBe('rgb(79, 240, 255)');
    expect(help.linkLine).toContain('underline');

    // -05: the decoration adds no geometry or horizontal overflow.
    await page.getByRole('tab', { name: 'Game', exact: true }).click();
    const geometry = await readingStyles(page);
    expect(geometry.overflow).toBe('auto');
    expect(geometry.width).toBe(light.width);
    expect(geometry.scrollWidth).toBe(light.scrollWidth);
    expect(geometry.height).toBe(light.height);
    expect(geometry.scrollHeight).toBe(light.scrollHeight);
    expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.width);
    expect(geometry.blankKeepsHeight).toBe(true);
  });
});
