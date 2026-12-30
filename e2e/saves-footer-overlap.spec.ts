import { expect, test, type Locator, type Page } from 'playwright/test';
import {
  seedStorage,
  selectSavesTab,
  slotRow,
  startNewGame,
  watchConsole,
} from './helpers';

const VIEWPORT = { width: 1280, height: 720 };
const BANKS = ['manual', 'auto'] as const;
const SLOT_NUMBERS = [1, 2, 3, 4, 5] as const;
const TOLERANCE_PX = 1;

interface Rect {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
  readonly width: number;
  readonly height: number;
}

interface NamedRect extends Rect {
  readonly name: string;
}

interface InitialGeometry {
  readonly viewportHeight: number;
  readonly documentHeight: number;
  readonly scrollRange: number;
  readonly footer: Rect;
  readonly savesPanel: Rect;
  readonly rows: readonly NamedRect[];
}

interface PanelScrollProbe {
  readonly before: number;
  readonly after: number;
  readonly range: number;
  readonly overflowY: string;
}

interface RowScrollGeometry {
  readonly name: string;
  readonly targetScrollY: number;
  readonly actualScrollY: number;
  readonly viewportHeight: number;
  readonly row: Rect;
  readonly footer: Rect;
  readonly panelScrollTop: number;
}

function hasIntersection(first: Rect, second: Rect): boolean {
  const horizontal =
    Math.min(first.right, second.right) - Math.max(first.left, second.left);
  const vertical =
    Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top);
  return horizontal > TOLERANCE_PX && vertical > TOLERANCE_PX;
}

async function readInitialGeometry(page: Page): Promise<InitialGeometry> {
  return page.evaluate(() => {
    const root = document.documentElement;
    const footer = document.querySelector('.window-footer');
    const panel = document.querySelector('#saves-panel');
    if (!(footer instanceof HTMLElement) || !(panel instanceof HTMLElement)) {
      throw new TypeError('UI-03 requires the Saves panel and window footer');
    }
    const box = (element: Element): Rect => {
      const rect = element.getBoundingClientRect();
      return {
        top: rect.top + window.scrollY,
        right: rect.right + window.scrollX,
        bottom: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
        height: rect.height,
      };
    };
    const documentHeight = Math.max(
      root.scrollHeight,
      document.body.scrollHeight,
    );
    return {
      viewportHeight: window.innerHeight,
      documentHeight,
      scrollRange: Math.max(0, documentHeight - window.innerHeight),
      footer: box(footer),
      savesPanel: box(panel),
      rows: [...document.querySelectorAll('.slots-row')].map((row, index) => ({
        ...box(row),
        name:
          row.querySelector('div')?.textContent?.trim() ?? `row ${index + 1}`,
      })),
    };
  });
}

async function probePanelScroll(page: Page): Promise<PanelScrollProbe> {
  return page.locator('#saves-panel').evaluate((panel) => {
    const before = panel.scrollTop;
    panel.scrollTop = panel.scrollHeight;
    const after = panel.scrollTop;
    panel.scrollTop = before;
    return {
      before,
      after,
      range: panel.scrollHeight - panel.clientHeight,
      overflowY: getComputedStyle(panel).overflowY,
    };
  });
}

async function scrollRowIntoPageView(
  row: Locator,
  name: string,
): Promise<RowScrollGeometry> {
  return row.evaluate((element, rowName) => {
    const root = document.documentElement;
    const footer = document.querySelector('.window-footer');
    const panel = document.querySelector('#saves-panel');
    if (!(footer instanceof HTMLElement) || !(panel instanceof HTMLElement)) {
      throw new TypeError('UI-03 requires the Saves panel and window footer');
    }
    const documentHeight = Math.max(
      root.scrollHeight,
      document.body.scrollHeight,
    );
    const maximumScrollY = Math.max(0, documentHeight - window.innerHeight);
    const before = element.getBoundingClientRect();
    const documentTop = before.top + window.scrollY;
    const centredTop =
      documentTop - Math.max(0, (window.innerHeight - before.height) / 2);
    const targetScrollY = Math.min(maximumScrollY, Math.max(0, centredTop));
    window.scrollTo(0, targetScrollY);
    const rowRect = element.getBoundingClientRect();
    const footerRect = footer.getBoundingClientRect();
    return {
      name: rowName,
      targetScrollY,
      actualScrollY: window.scrollY,
      viewportHeight: window.innerHeight,
      row: {
        top: rowRect.top,
        right: rowRect.right,
        bottom: rowRect.bottom,
        left: rowRect.left,
        width: rowRect.width,
        height: rowRect.height,
      },
      footer: {
        top: footerRect.top,
        right: footerRect.right,
        bottom: footerRect.bottom,
        left: footerRect.left,
        width: footerRect.width,
        height: footerRect.height,
      },
      panelScrollTop: panel.scrollTop,
    };
  }, name);
}

const noConsoleErrors: () => readonly string[] = () => [];

test.describe('UI-03 Saves footer overlap', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
    await page.setViewportSize(VIEWPORT);
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('UI-03 — desktop Saves page scrolls every slot row clear of the footer', async ({
    page,
  }) => {
    await startNewGame(page);
    await selectSavesTab(page);
    await expect(page.locator('#saves-panel')).toBeVisible();
    await expect(page.locator('.window-footer')).toBeVisible();
    await expect(page.locator('.slots-row')).toHaveCount(10);
    for (const bank of BANKS) {
      for (const slot of SLOT_NUMBERS) {
        await expect(slotRow(page, bank, slot)).toHaveCount(1);
      }
    }

    const initial = await readInitialGeometry(page);
    const panelScroll = await probePanelScroll(page);
    const contentBottom = Math.max(
      initial.savesPanel.bottom,
      ...initial.rows.map((row) => row.bottom),
    );
    const overlappingRows = initial.rows
      .filter((row) => hasIntersection(row, initial.footer))
      .map((row) => row.name);
    const initialDetails = JSON.stringify({
      ...initial,
      contentBottom,
      panelScroll,
    });

    expect
      .soft(
        initial.documentHeight,
        'UI-03 the page grows when the Saves content exceeds the viewport',
      )
      .toBeGreaterThan(initial.viewportHeight);
    expect
      .soft(initial.scrollRange, 'UI-03 the page owns the scroll range')
      .toBeGreaterThan(0);
    expect
      .soft(
        initial.footer.top,
        `UI-03 the footer follows all Saves content in document coordinates: ${initialDetails}`,
      )
      .toBeGreaterThanOrEqual(contentBottom - TOLERANCE_PX);
    expect
      .soft(
        overlappingRows,
        `UI-03 no manual or auto row intersects .window-footer: ${initialDetails}`,
      )
      .toEqual([]);

    expect
      .soft(panelScroll.before, 'UI-03 the Saves panel starts at scrollTop 0')
      .toBe(0);
    expect
      .soft(
        panelScroll.after,
        'UI-03 the Saves panel does not scroll independently',
      )
      .toBe(panelScroll.before);

    const scrollResults: RowScrollGeometry[] = [];
    for (const bank of BANKS) {
      for (const slot of SLOT_NUMBERS) {
        const name = `${bank === 'manual' ? 'Manual' : 'Auto'} slot ${slot}`;
        const result = await scrollRowIntoPageView(
          slotRow(page, bank, slot),
          name,
        );
        scrollResults.push(result);
        expect
          .soft(
            Math.abs(result.actualScrollY - result.targetScrollY),
            `${name} reaches its page scroll target`,
          )
          .toBeLessThanOrEqual(TOLERANCE_PX);
        expect
          .soft(
            result.row.top,
            `${name} is fully reachable at the top of the page viewport`,
          )
          .toBeGreaterThanOrEqual(-TOLERANCE_PX);
        expect
          .soft(
            result.row.bottom,
            `${name} is fully reachable at the bottom of the page viewport`,
          )
          .toBeLessThanOrEqual(result.viewportHeight + TOLERANCE_PX);
        expect
          .soft(
            hasIntersection(result.row, result.footer),
            `${name} is not covered by the footer after page scrolling: ${JSON.stringify(result)}`,
          )
          .toBe(false);
        expect
          .soft(
            result.panelScrollTop,
            `${name} leaves the Saves panel scrollTop at 0`,
          )
          .toBe(0);
      }
    }
    expect
      .soft(
        scrollResults.some((result) => result.actualScrollY > TOLERANCE_PX),
        'UI-03 page scrolling moves the window through the Saves content',
      )
      .toBe(true);
  });
});

// UI-03 boundary regression, red-first under docs/developer/testing.md
// §Sequencing (known-bug fix with a clear reproduction). The authorised
// contract (pass5-user-decisions.md section UI-03 review findings scope,
// 2026-12-30) makes 48rem the exclusive boundary: at exactly 48rem the
// desktop layout applies, below it the narrow layout applies, and exactly one
// layout applies at every width. Markers are behavioural: the computed
// .workspace column count, the mounted CommandReferencePanel parent and the
// #app padding rule in effect. Every rem value derives from the computed root
// font size, the rem source of truth, never from a hard-coded pixel value.

interface LayoutProbe {
  readonly rootFontSizePx: number;
  readonly gridTemplateColumns: string;
  readonly workspaceColumnCount: number;
  readonly panelInAside: boolean;
  readonly panelInMain: boolean;
  readonly appPaddingTopPx: number;
}

interface LayoutMarkers {
  readonly twoColumns: boolean;
  readonly oneColumn: boolean;
  readonly panelInAside: boolean;
  readonly panelInMain: boolean;
  readonly narrowPadding: boolean;
}

interface CssLayout {
  readonly desktop: boolean;
  readonly narrow: boolean;
}

const BOUNDARY_REM = 48;
const PROBE_HEIGHT = 720;
const PADDING_TOLERANCE_PX = 0.01;

async function readRootFontSizePx(page: Page): Promise<number> {
  const value = await page.evaluate(() =>
    Number(
      getComputedStyle(document.documentElement).fontSize.replace('px', ''),
    ),
  );
  if (!Number.isFinite(value) || value <= 0) {
    throw new TypeError('UI-03 boundary derivation requires a root font size');
  }
  return value;
}

function boundaryWidthPx(rootFontSizePx: number): number {
  // 48rem in pixels; viewport widths are integers, so round to the nearest.
  return Math.round(BOUNDARY_REM * rootFontSizePx);
}

async function probeLayout(page: Page): Promise<LayoutProbe> {
  return page.evaluate(() => {
    const workspace = document.querySelector('.workspace');
    const panel = document.querySelector('.command-reference-panel');
    const app = document.querySelector('#app');
    if (
      !(workspace instanceof HTMLElement) ||
      !(panel instanceof HTMLElement) ||
      !(app instanceof HTMLElement)
    ) {
      throw new TypeError(
        'UI-03 boundary probe requires .workspace, .command-reference-panel and #app',
      );
    }
    const rootFontSizePx = Number(
      getComputedStyle(document.documentElement).fontSize.replace('px', ''),
    );
    if (!Number.isFinite(rootFontSizePx) || rootFontSizePx <= 0) {
      throw new TypeError('UI-03 boundary probe requires a root font size');
    }
    // Count top-level tracks so a specified minmax() stays a single track.
    const gridTemplateColumns =
      getComputedStyle(workspace).gridTemplateColumns.trim();
    let depth = 0;
    let workspaceColumnCount = 1;
    for (const character of gridTemplateColumns) {
      if (character === '(') {
        depth += 1;
      } else if (character === ')') {
        depth -= 1;
      } else if (character === ' ' && depth === 0) {
        workspaceColumnCount += 1;
      }
    }
    return {
      rootFontSizePx,
      gridTemplateColumns,
      workspaceColumnCount,
      panelInAside: panel.closest('aside') !== null,
      panelInMain: panel.closest('main') !== null,
      appPaddingTopPx: Number(
        getComputedStyle(app).paddingTop.replace('px', ''),
      ),
    };
  });
}

// The narrow block compacts #app to 1rem of top padding while the base rule
// keeps 2rem, so the computed padding shows which rule is in effect. The 1rem
// comparison value derives from the computed root font size.
function isNarrowPaddingInEffect(probe: LayoutProbe): boolean {
  const compactedTopPx = probe.rootFontSizePx;
  return (
    Math.abs(probe.appPaddingTopPx - compactedTopPx) <= PADDING_TOLERANCE_PX
  );
}

function readLayoutMarkers(probe: LayoutProbe): LayoutMarkers {
  return {
    twoColumns: probe.workspaceColumnCount === 2,
    oneColumn: probe.workspaceColumnCount === 1,
    panelInAside: probe.panelInAside,
    panelInMain: probe.panelInMain,
    narrowPadding: isNarrowPaddingInEffect(probe),
  };
}

function cssLayoutApplies(probe: LayoutProbe): CssLayout {
  const markers = readLayoutMarkers(probe);
  return {
    desktop: markers.twoColumns && !markers.narrowPadding,
    narrow: markers.oneColumn && markers.narrowPadding,
  };
}

function hasDesktopMarkers(probe: LayoutProbe): boolean {
  const markers = readLayoutMarkers(probe);
  return (
    markers.twoColumns &&
    markers.panelInAside &&
    !markers.panelInMain &&
    !markers.narrowPadding
  );
}

function hasNarrowMarkers(probe: LayoutProbe): boolean {
  const markers = readLayoutMarkers(probe);
  return (
    markers.oneColumn &&
    markers.panelInMain &&
    !markers.panelInAside &&
    markers.narrowPadding
  );
}

async function openSavesAt(page: Page, width: number): Promise<LayoutProbe> {
  await page.setViewportSize({ width, height: PROBE_HEIGHT });
  await startNewGame(page);
  await selectSavesTab(page);
  await expect(slotRow(page, 'manual', 1)).toHaveCount(1);
  await expect(slotRow(page, 'auto', 1)).toHaveCount(1);
  return probeLayout(page);
}

const DESKTOP_MARKERS: LayoutMarkers = {
  twoColumns: true,
  oneColumn: false,
  panelInAside: true,
  panelInMain: false,
  narrowPadding: false,
};

const NARROW_MARKERS: LayoutMarkers = {
  twoColumns: false,
  oneColumn: true,
  panelInAside: false,
  panelInMain: true,
  narrowPadding: true,
};

test.describe('UI-03 layout boundary at 48rem', () => {
  let errors: () => readonly string[] = noConsoleErrors;
  let rootFontSizePx = 16;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
    // Read the rem source of truth on the real app page before choosing a
    // probe width; startNewGame then mounts fresh at that width.
    await page.goto('./');
    rootFontSizePx = await readRootFontSizePx(page);
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('UI-03 boundary — at exactly 48rem the desktop layout applies and the narrow layout does not', async ({
    page,
  }) => {
    const boundary = boundaryWidthPx(rootFontSizePx);
    const probe = await openSavesAt(page, boundary);
    const context = `at exactly 48rem (${boundary}px)`;
    expect(
      readLayoutMarkers(probe),
      `UI-03 ${context} — layout markers: ${JSON.stringify(probe)}`,
    ).toEqual(DESKTOP_MARKERS);
    expect(
      hasNarrowMarkers(probe),
      `UI-03 ${context} — narrow markers hold: ${JSON.stringify(probe)}`,
    ).toBe(false);
  });

  test('UI-03 boundary — one pixel below 48rem the narrow layout applies and the desktop layout does not', async ({
    page,
  }) => {
    const boundary = boundaryWidthPx(rootFontSizePx);
    const width = boundary - 1;
    const probe = await openSavesAt(page, width);
    const context = `one pixel below 48rem (${width}px, boundary ${boundary}px)`;
    expect(
      readLayoutMarkers(probe),
      `UI-03 ${context} — layout markers: ${JSON.stringify(probe)}`,
    ).toEqual(NARROW_MARKERS);
    expect(
      hasDesktopMarkers(probe),
      `UI-03 ${context} — desktop markers hold: ${JSON.stringify(probe)}`,
    ).toBe(false);
  });

  test('UI-03 boundary — one pixel above 48rem the desktop layout applies and the narrow layout does not', async ({
    page,
  }) => {
    const boundary = boundaryWidthPx(rootFontSizePx);
    const width = boundary + 1;
    const probe = await openSavesAt(page, width);
    const context = `one pixel above 48rem (${width}px, boundary ${boundary}px)`;
    expect(
      readLayoutMarkers(probe),
      `UI-03 ${context} — layout markers: ${JSON.stringify(probe)}`,
    ).toEqual(DESKTOP_MARKERS);
    expect(
      hasNarrowMarkers(probe),
      `UI-03 ${context} — narrow markers hold: ${JSON.stringify(probe)}`,
    ).toBe(false);
  });

  test('UI-03 boundary — the reported 1280x720 case keeps the desktop layout and not the narrow layout', async ({
    page,
  }) => {
    const probe = await openSavesAt(page, 1280);
    const context = 'at the reported 1280x720 case';
    expect(
      readLayoutMarkers(probe),
      `UI-03 ${context} — layout markers: ${JSON.stringify(probe)}`,
    ).toEqual(DESKTOP_MARKERS);
    expect(
      hasNarrowMarkers(probe),
      `UI-03 ${context} — narrow markers hold: ${JSON.stringify(probe)}`,
    ).toBe(false);
  });

  test('UI-03 boundary — exactly one layout applies at every probed width and the panel placement agrees with it', async ({
    page,
  }) => {
    const boundary = boundaryWidthPx(rootFontSizePx);
    const widths = [390, boundary - 1, boundary, boundary + 1, 1280];
    for (const width of widths) {
      const probe = await openSavesAt(page, width);
      const css = cssLayoutApplies(probe);
      const context = `at ${width}px (48rem boundary ${boundary}px)`;
      expect(
        {
          exactlyOneLayout:
            hasDesktopMarkers(probe) !== hasNarrowMarkers(probe),
          panelAgreesWithCss:
            probe.panelInAside === css.desktop &&
            probe.panelInMain === css.narrow,
        },
        `UI-03 ${context} — ${JSON.stringify(probe)}`,
      ).toEqual({ exactlyOneLayout: true, panelAgreesWithCss: true });
    }
  });
});
