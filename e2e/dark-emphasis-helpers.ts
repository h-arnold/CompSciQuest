// Computed-style probes for the dark transcript emphasis regression. The app
// owns every value; these helpers only read what the running DOM computes.
import { type Page } from 'playwright/test';

export interface ReadingStyles {
  readonly theme: string | undefined;
  readonly normal: string;
  readonly bold: string;
  readonly weight: string;
  readonly line: string;
  readonly deco: string;
  readonly background: string;
  readonly padding: string;
  readonly border: string;
  readonly overflow: string;
  readonly width: number;
  readonly scrollWidth: number;
  readonly height: number;
  readonly scrollHeight: number;
  readonly blankKeepsHeight: boolean;
  readonly accent: string;
}

export async function readingStyles(page: Page): Promise<ReadingStyles> {
  return page.evaluate(() => {
    const log = document.querySelector('.output-log');
    const strong = log?.querySelector('strong');
    if (!(log instanceof HTMLElement) || !(strong instanceof HTMLElement))
      throw new TypeError('missing transcript log or bold span');
    const normal = getComputedStyle(log.querySelector('p') ?? log);
    const s = getComputedStyle(strong);
    return {
      theme: document.documentElement.dataset['theme'],
      normal: normal.color,
      bold: s.color,
      weight: s.fontWeight,
      line: s.textDecorationLine,
      deco: s.textDecorationColor,
      background: s.backgroundColor,
      padding: s.padding,
      border: s.borderWidth,
      overflow: getComputedStyle(log).overflowY,
      width: log.clientWidth,
      scrollWidth: log.scrollWidth,
      height: log.clientHeight,
      scrollHeight: log.scrollHeight,
      blankKeepsHeight: [...log.children].some(
        (child) =>
          child.children.length === 0 &&
          (child.textContent ?? '').trim() === '' &&
          child.getBoundingClientRect().height > 0,
      ),
      accent: getComputedStyle(document.documentElement)
        .getPropertyValue('--accent')
        .trim(),
    };
  });
}

export interface HelpStyles {
  readonly weight: string;
  readonly line: string;
  readonly linkColour: string;
  readonly linkLine: string;
}

export async function helpStyles(page: Page): Promise<HelpStyles> {
  return page.evaluate(() => {
    const label = document.querySelector('#help-panel p > strong');
    const link = document.querySelector('#help-panel a');
    if (!(label instanceof HTMLElement) || !(link instanceof HTMLElement))
      throw new TypeError('missing Help bold label or link');
    return {
      weight: getComputedStyle(label).fontWeight,
      line: getComputedStyle(label).textDecorationLine,
      linkColour: getComputedStyle(link).color,
      linkLine: getComputedStyle(link).textDecorationLine,
    };
  });
}
