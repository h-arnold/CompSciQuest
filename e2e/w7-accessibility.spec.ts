// W7 accessibility evidence, split from the opening walkthrough by domain.
// Covers disabled-state exposure, labels, live transcript, keyboard order,
// visible focus, contrast, narrow reflow and reduced motion.
import { expect, test, type Page } from 'playwright/test';
import { quizzes } from '../src/content/authored/quizzes';
import { startFromLiveSave } from './helpers';

// The terminal theme puts the save controls in the Saves tab. Once that tab is
// selected the Game tab (and its Command input) is hidden, so the keyboard pass
// below walks the Saves panel controls in their confirmed DOM order.
// prettier-ignore
const SAVES_CONTROL_ORDER = [
  'Save', 'Load', 'Download', 'Import', 'Restart',
  ...[1, 2, 3, 4, 5].flatMap((slot) => [`Save slot ${slot}`, `Load slot ${slot}`]),
  ...[1, 2, 3, 4, 5].map((slot) => `Load auto slot ${slot}`),
];

function activeControl(page: Page): Promise<string> {
  return page.evaluate(
    () =>
      document.activeElement?.getAttribute('aria-label') ??
      document.activeElement?.textContent?.trim() ??
      '',
  );
}

function parseColour(value: string): number[] {
  return (value.match(/[\d.]+/gu) ?? []).map(Number);
}

// prettier-ignore
function luminance(rgb: readonly number[]): number {
  const channels = rgb.slice(0, 3).map((channel) => {
    const scaled = channel / 255;
    return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (channels[0] ?? 0) + 0.7152 * (channels[1] ?? 0) + 0.0722 * (channels[2] ?? 0);
}

function contrastRatio(foreground: string, background: string): number {
  const light = luminance(parseColour(foreground));
  const dark = luminance(parseColour(background));
  return (Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05);
}

// prettier-ignore
async function contrastColours(page: import('playwright/test').Page): Promise<Record<string, { foreground: string; background: string }>> {
  return page.evaluate(() => {
    const result: Record<string, { foreground: string; background: string }> =
      {};
    for (const selector of ['.output-log', '.score-panel', 'button']) {
      const element = document.querySelector(selector);
      if (element === null)
        throw new Error(`Missing contrast target ${selector}`);
      const ancestors: Element[] = [];
      let current: Element | null = element;
      while (current !== null) {
        ancestors.push(current);
        current = current.parentElement;
      }
      const background =
        ancestors
          .map((node) => getComputedStyle(node).backgroundColor)
          .find((colour) => {
            const alpha = Number((colour.match(/[\d.]+/gu) ?? []).at(-1));
            return colour !== 'transparent' && alpha !== 0;
          }) ?? 'rgb(255, 255, 255)';
      result[selector] = {
        foreground: getComputedStyle(element).color,
        background,
      };
    }
    return result;
  });
}

// prettier-ignore
test('W7 accessibility — labels, live transcript, keyboard order, focus, contrast, reflow and reduced motion', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
  expect(
    await page.getByRole('button', { name: 'Continue' }).isDisabled(),
  ).toBe(true);
  // Keyboard-only start: the Dark mode toggle precedes the tab strip, and the
  // selected Game tab precedes the overlay's enabled New Game button.
  await page.keyboard.press('Tab');
  expect(await activeControl(page)).toBe('Dark mode');
  await page.keyboard.press('Tab');
  expect(await activeControl(page)).toBe('Game');
  await page.keyboard.press('Tab');
  expect(await activeControl(page)).toBe('New Game');
  await page.keyboard.press('Enter');
  await expect(page.locator('.workspace')).toBeVisible();
  const attributes = await page.evaluate(() => ({
    role: document.querySelector('.output-log')?.getAttribute('role'),
    live: document.querySelector('.output-log')?.getAttribute('aria-live'),
    label: document.querySelector('input')?.getAttribute('aria-label'),
  }));
  expect(attributes).toEqual({ role: 'log', live: 'polite', label: 'Command' });

  // Select the Saves tab so its buttons and slot rows enter the tab order.
  await page.getByRole('tab', { name: 'Saves', exact: true }).click();
  const order: string[] = [];
  for (let index = 0; index < SAVES_CONTROL_ORDER.length; index += 1) {
    await page.keyboard.press('Tab');
    order.push(await activeControl(page));
  }
  expect(order).toEqual(SAVES_CONTROL_ORDER);
  const focus = await page.evaluate(() => {
    const style = getComputedStyle(document.activeElement ?? document.body);
    return { style: style.outlineStyle, width: style.outlineWidth };
  });
  expect(focus.style).not.toBe('none');
  const colours = await contrastColours(page);
  for (const pair of Object.values(colours)) {
    expect(
      contrastRatio(pair.foreground, pair.background),
    ).toBeGreaterThanOrEqual(4.5);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const widths = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(widths.scroll).toBeLessThanOrEqual(widths.client);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const motion = await page.evaluate(() => ({
    matches: matchMedia('(prefers-reduced-motion: reduce)').matches,
    durations: [
      ...document.querySelectorAll('.window, .output-log, button'),
    ].flatMap((element) => {
      const style = getComputedStyle(element);
      return [style.transitionDuration, style.animationDuration];
    }),
  }));
  expect(motion.matches).toBe(true);
  expect(motion.durations.every((duration) => duration === '0s')).toBe(true);
});

// E2E-PASSMARK-A11Y-01..02 — the requirement line is a polite live region while
// an authored quiz is active, and no stale live-region node survives a fresh
// start. Values come from the generated authored quiz, never from prose copy.
function requirementNode(page: Page) {
  return page.locator('.quiz-panel > p[aria-live="polite"]');
}

async function accessibilityCommand(page: Page, raw: string): Promise<void> {
  await page.getByRole('textbox', { name: 'Command' }).fill(raw);
  await page.getByRole('textbox', { name: 'Command' }).press('Enter');
}

async function enterPrologueQuiz(page: Page): Promise<void> {
  await startFromLiveSave(page, { 'tutorial-complete': true });
  await expect(page.locator('.workspace')).toBeVisible();
  // Group 1: hub, dome, dock, winding key, gallery, then the engineer's
  // rehearsal. The Lexicon Dome sits between the hub and the Relay Dock.
  await accessibilityCommand(page, 'east');
  await accessibilityCommand(page, 'east');
  await expect(
    page.locator('.output-log > div', { hasText: 'The Lexicon Dome' }).first(),
  ).toBeVisible();
  await accessibilityCommand(page, 'east');
  await expect(
    page.locator('.output-log > div', { hasText: 'The Relay Dock' }).first(),
  ).toBeVisible();
  await accessibilityCommand(page, 'take winding key');
  await accessibilityCommand(page, 'up');
  await expect(
    page
      .locator('.output-log > div', { hasText: 'The Switch Gallery' })
      .first(),
  ).toBeVisible();
  await accessibilityCommand(page, 'ask engineer about switch to bit');
  await expect(page.locator('.quiz-panel')).toBeVisible();
}

test.describe('ENG30-PASSMARK-A11Y-01 — quiz requirement live region', () => {
  test('E2E-PASSMARK-A11Y-01 — the active quiz requirement is an aria-live polite paragraph with no console errors', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => {
      errors.push(String(error));
    });

    const quiz = quizzes.find((entry) => entry.id === 'quiz-relay-prologue');
    if (quiz === undefined) {
      throw new Error("Authored quiz 'quiz-relay-prologue' is missing");
    }
    await enterPrologueQuiz(page);

    const count = quiz.questionIds.length;
    const node = requirementNode(page);
    await expect(node).toHaveText(
      `Pass mark: ${quiz.passMark} correct of ${count}. Wrong answers allowed: ${count - quiz.passMark}.`,
    );
    await expect(node).toHaveAttribute('aria-live', 'polite');
    expect(await node.locator('*').count(), 'text-only live region').toBe(0);
    await expect(page.locator('.output-log')).toHaveAttribute(
      'aria-live',
      'polite',
    );
    expect(errors, 'no console errors').toEqual([]);
  });

  test('E2E-PASSMARK-A11Y-02 — a fresh start leaves no requirement live region and keeps the transcript one', async ({
    page,
  }) => {
    await enterPrologueQuiz(page);
    await expect(requirementNode(page)).toHaveCount(1);

    await page.reload();
    await page.getByRole('button', { name: 'New Game' }).click();
    await expect(page.locator('.workspace')).toBeVisible();
    await expect(page.locator('.quiz-panel')).toBeHidden();
    await expect(requirementNode(page)).toHaveCount(0);
    await expect(page.locator('.output-log')).toHaveAttribute(
      'aria-live',
      'polite',
    );
  });
});
