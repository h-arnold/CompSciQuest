// Highlight adapter for read aloud (docs/feature-plans/read-aloud.md, "Text
// indexing and word highlighting"). It uses the CSS Custom Highlight API with
// an injected document and registry; the registry is CSS.highlights, never the
// CSS namespace object. When the API is absent speech still runs and no
// highlight appears.
import type { HighlightPort, SpokenRange } from './ports';

const HIGHLIGHT_NAME = 'compsciquest-spoken';

interface BrowserHighlightOptions {
  readonly document: Document;
  readonly registry: HighlightRegistry | undefined;
}

export class BrowserHighlight implements HighlightPort {
  private readonly document: Document;
  private readonly registry: HighlightRegistry | undefined;
  readonly supported: boolean;

  constructor(options: BrowserHighlightOptions) {
    this.document = options.document;
    this.registry = options.registry;
    this.supported = this.canHighlight();
  }

  private canHighlight(): boolean {
    const registry = this.registry;
    return (
      registry !== undefined &&
      typeof registry.set === 'function' &&
      typeof registry.delete === 'function' &&
      typeof Highlight === 'function' &&
      typeof this.document.createRange === 'function'
    );
  }

  show(range: SpokenRange): void {
    const registry = this.registry;
    if (registry === undefined || !this.supported) {
      return;
    }
    const domRange = this.document.createRange();
    domRange.setStart(range.startNode, range.startOffset);
    domRange.setEnd(range.endNode, range.endOffset);
    registry.set(HIGHLIGHT_NAME, new Highlight(domRange));
  }

  clear(): void {
    if (!this.supported) {
      return;
    }
    this.registry?.delete(HIGHLIGHT_NAME);
  }
}
