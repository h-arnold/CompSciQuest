// Transcript channel (application-and-ui.md §6.1, §7.1). It offers a plain
// append path and a Markdown block path; formatting lives in formatEvent.ts.
import {
  appendMarkdownBlock,
  appendPlain as appendPlainLine,
} from './appendMarkdown';

// Allows for sub-pixel rounding in the browser's scroll range.
const PIN_TOLERANCE_PX = 2;

export class OutputLog {
  private followsTurnStart = true;
  private turnStart: Element | undefined;
  private appliedScrollTop: number | undefined;
  readonly element: HTMLElement;

  constructor() {
    this.element = document.createElement('div');
    this.element.className = 'output-log';
    // Announce each appended line to assistive technology (§7.1). The log role
    // gives the transcript its semantic shape; polite live updates read output
    // without interrupting the player. No content parsing happens here.
    this.element.setAttribute('role', 'log');
    this.element.setAttribute('aria-live', 'polite');
    // Scrollable region: deliberate tab stop (application-and-ui.md §7.1).
    this.element.tabIndex = 0;
    // A player scroll that leaves the position the log last set means the
    // player is reading rather than following. Comparing against that position
    // keeps the log's own scroll writes from counting as a departure.
    this.element.addEventListener('scroll', () => {
      this.followsTurnStart = this.isAtAppliedPosition();
    });
    // Reflow is CSS-driven (application-and-ui.md §7.1). The element's own
    // document view is the resize source; DOM fakes without a view add no
    // listener, so the viewport policy stays inert under those fakes.
    this.element.ownerDocument?.defaultView?.addEventListener('resize', () => {
      if (this.followsTurnStart) {
        this.scrollToTurnStart(this.turnStart);
      }
    });
  }

  private isAtAppliedPosition(): boolean {
    return (
      this.appliedScrollTop !== undefined &&
      Math.abs(this.element.scrollTop - this.appliedScrollTop) <=
        PIN_TOLERANCE_PX
    );
  }

  private maxScrollTop(): number {
    return Math.max(0, this.element.scrollHeight - this.element.clientHeight);
  }

  private applyScrollTop(scrollTop: number): void {
    this.element.scrollTop = scrollTop;
    this.appliedScrollTop = this.element.scrollTop;
    this.followsTurnStart = true;
  }

  // The offset that places `anchor` at the top of the panel, clear of the
  // border and padding. Undefined when the anchor has left the log or the
  // document has no view, so the caller falls back to the latest line.
  private anchorOffset(anchor: Element): number | undefined {
    if (!this.element.contains(anchor)) {
      return undefined;
    }
    const view = this.element.ownerDocument?.defaultView;
    if (view === null || view === undefined) {
      return undefined;
    }
    // Computed padding resolves to a pixel length, so only the unit suffix is
    // left to drop before the arithmetic.
    const paddingTop = Number(
      view.getComputedStyle(this.element).paddingTop.replace('px', ''),
    );
    const inset =
      this.element.clientTop + (Number.isFinite(paddingTop) ? paddingTop : 0);
    const anchorTop = anchor.getBoundingClientRect().top;
    const panelTop = this.element.getBoundingClientRect().top;
    return this.element.scrollTop + anchorTop - panelTop - inset;
  }

  append(lines: readonly string[]): HTMLElement | undefined {
    return this.appendPlain(lines);
  }

  appendPlain(lines: readonly string[]): HTMLElement | undefined {
    let first: HTMLElement | undefined;
    for (const line of lines) {
      const appended = appendPlainLine(this.element, line);
      first ??= appended;
    }
    return first;
  }

  // Returns every wrapper in line order: the read-aloud turn index reads the
  // exact rendered text nodes, so the caller needs all of them, not just the
  // first.
  appendMarkdown(lines: readonly string[]): readonly HTMLElement[] {
    return lines.map((line) => appendMarkdownBlock(this.element, line));
  }

  clear(): void {
    this.element.textContent = '';
    this.turnStart = undefined;
  }

  scrollToLatest(): void {
    this.turnStart = undefined;
    this.applyScrollTop(this.maxScrollTop());
  }

  // Puts the first line of a turn at the top of the panel so a long response is
  // read downwards from where it starts. A turn shorter than the panel has no
  // such offset inside the scroll range, so it clamps to the bottom instead.
  scrollToTurnStart(anchor: Element | undefined): void {
    const offset = anchor === undefined ? undefined : this.anchorOffset(anchor);
    if (anchor === undefined || offset === undefined) {
      this.scrollToLatest();
      return;
    }
    this.turnStart = anchor;
    this.applyScrollTop(Math.min(Math.max(offset, 0), this.maxScrollTop()));
  }
}
