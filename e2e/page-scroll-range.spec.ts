// UI-04 — test-only characterisation of the approved desktop page-scroll
// range at 1280x720. Ruling: .opencode/scratchpad/content/assistance-ward/
// pass5-user-decisions.md section "UI-04 ruling and exact triage shapes —
// 2026-12-30" (L266-268): at 1280x720 (>= 48rem, so the desktop layout
// applies) the Game and Help tabs keep documentHeight 722 with a 2px page
// scroll range, and #app owns that outcome. The .window height and border
// rules stay unchanged and no production code change is authorised. This
// spec pins only the approved 720/722/2 values, never .window computed
// height or border values, and never Saves behaviour (UI-03). Matrix ID in
// test names.
import { expect, test, type Page } from 'playwright/test';
import {
  seedStorage,
  selectGameTab,
  selectTab,
  startNewGame,
  watchConsole,
} from './helpers';

const VIEWPORT = { width: 1280, height: 720 };

interface PageScrollProbe {
  readonly viewportHeight: number;
  readonly documentHeight: number;
  readonly scrollRange: number;
  readonly appBottom: number;
}

async function probePageScrollRange(page: Page): Promise<PageScrollProbe> {
  return page.evaluate(() => {
    const documentHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
    );
    const viewportHeight = window.innerHeight;
    const scrollRange = Math.max(0, documentHeight - viewportHeight);
    const app = document.querySelector('#app');
    if (!app) {
      throw new Error('UI-04 requires the #app root element');
    }
    const appBottom = app.getBoundingClientRect().bottom + window.scrollY;
    return { viewportHeight, documentHeight, scrollRange, appBottom };
  });
}

const noConsoleErrors: () => readonly string[] = () => [];

test.describe('UI-04 desktop page scroll range at 1280x720', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
    await page.setViewportSize(VIEWPORT);
  });

  test.afterEach(() => {
    expect(errors(), 'UI-04 no console errors').toEqual([]);
  });

  test('UI-04 — Game tab keeps documentHeight 722 and scrollRange 2 at 1280x720', async ({
    page,
  }) => {
    await startNewGame(page);
    await selectGameTab(page);

    const probe = await probePageScrollRange(page);

    expect
      .soft(
        probe.viewportHeight,
        'UI-04 the Game tab viewport height is 720 at 1280x720',
      )
      .toBe(720);
    expect
      .soft(
        probe.documentHeight,
        'UI-04 the Game tab document height is the approved 722',
      )
      .toBe(722);
    expect
      .soft(
        probe.scrollRange,
        'UI-04 the Game tab page scroll range is the approved 2px',
      )
      .toBe(2);
    expect
      .soft(
        probe.appBottom,
        'UI-04 the #app bottom edge is 722 on the Game tab (ruled owner)',
      )
      .toBe(722);
  });

  test('UI-04 — Help tab keeps documentHeight 722 and scrollRange 2 at 1280x720', async ({
    page,
  }) => {
    await startNewGame(page);
    await selectTab(page, 'Help');

    const probe = await probePageScrollRange(page);

    expect
      .soft(
        probe.viewportHeight,
        'UI-04 the Help tab viewport height is 720 at 1280x720',
      )
      .toBe(720);
    expect
      .soft(
        probe.documentHeight,
        'UI-04 the Help tab document height is the approved 722',
      )
      .toBe(722);
    expect
      .soft(
        probe.scrollRange,
        'UI-04 the Help tab page scroll range is the approved 2px',
      )
      .toBe(2);
    expect
      .soft(
        probe.appBottom,
        'UI-04 the #app bottom edge is 722 on the Help tab (ruled owner)',
      )
      .toBe(722);
  });
});
