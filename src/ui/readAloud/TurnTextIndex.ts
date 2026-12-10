// Turn text index for read aloud (docs/feature-plans/read-aloud.md, "Text
// indexing and word highlighting"). It concatenates the rendered text nodes of
// a turn into the exact spoken string, records each text node's offset while
// building it, and maps a raw boundary offset back to a DOM range. Block
// elements become separators so adjacent roots and blocks never run together.
import type { SpokenRange } from './ports';

const ELEMENT_NODE = 1;
const TEXT_NODE = 3;
const BLOCK_TAGS: ReadonlySet<string> = new Set([
  'P',
  'DIV',
  'LI',
  'TR',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'BLOCKQUOTE',
  'PRE',
  'TABLE',
  'UL',
  'OL',
  'HR',
]);
const CELL_TAGS: ReadonlySet<string> = new Set(['TD', 'TH']);
const WHITESPACE = /\s/u;

interface TextSegment {
  readonly node: Text;
  readonly start: number;
  readonly end: number;
}

interface DomPosition {
  readonly node: Text;
  readonly offset: number;
}

function isWhitespace(char: string | undefined): boolean {
  return char !== undefined && WHITESPACE.test(char);
}

// Builds the spoken string and the text-node segments it came from. Separators
// are held until the next text node, so runs of them collapse to one newline.
class TurnTextBuilder {
  private readonly parts: string[] = [];
  private pending: ' ' | '\n' | undefined;
  private length = 0;
  readonly segments: TextSegment[] = [];

  private walk(node: Node): void {
    if (node.nodeType === TEXT_NODE) {
      this.appendText(node as Text);
      return;
    }
    if (node.nodeType === ELEMENT_NODE) {
      this.walkElement(node as Element);
    }
  }

  private walkElement(element: Element): void {
    const tag = element.tagName.toUpperCase();
    if (tag === 'BR') {
      this.separate('\n');
      return;
    }
    const isBlock = BLOCK_TAGS.has(tag);
    const isCell = CELL_TAGS.has(tag);
    if (isBlock) {
      this.separate('\n');
    }
    if (isCell) {
      this.separate(' ');
    }
    for (const child of element.childNodes) {
      this.walk(child);
    }
    if (isCell) {
      this.separate(' ');
    }
    if (isBlock) {
      this.separate('\n');
    }
  }

  private appendText(node: Text): void {
    if (node.data.length === 0) {
      return;
    }
    this.flush();
    const start = this.length;
    this.parts.push(node.data);
    this.length += node.data.length;
    this.segments.push({ node, start, end: this.length });
  }

  private separate(separator: ' ' | '\n'): void {
    // A newline dominates a space and repeats collapse into one.
    if (this.pending !== '\n') {
      this.pending = separator;
    }
  }

  private flush(): void {
    const pending = this.pending;
    this.pending = undefined;
    if (pending === undefined || this.length === 0) {
      return;
    }
    this.parts.push(pending);
    this.length += pending.length;
  }

  get text(): string {
    return this.parts.join('');
  }

  addRoot(root: Node): void {
    this.separate('\n');
    this.walk(root);
  }
}

export class TurnTextIndex {
  private readonly text: string;
  private readonly segments: readonly TextSegment[];

  constructor(roots: readonly Node[]) {
    const builder = new TurnTextBuilder();
    for (const root of roots) {
      builder.addRoot(root);
    }
    this.text = builder.text;
    this.segments = builder.segments;
  }

  private clamp(offset: number): number {
    return Number.isFinite(offset)
      ? Math.min(Math.max(0, Math.trunc(offset)), this.text.length)
      : 0;
  }

  private skipWhitespace(from: number): number {
    let index = from;
    while (index < this.text.length && isWhitespace(this.text[index])) {
      index += 1;
    }
    return index;
  }

  private wordEnd(start: number): number {
    let index = start;
    while (index < this.text.length && !isWhitespace(this.text[index])) {
      index += 1;
    }
    return index;
  }

  private startPosition(offset: number, first: TextSegment): DomPosition {
    for (const segment of this.segments) {
      if (offset < segment.end) {
        return {
          node: segment.node,
          offset: Math.max(0, offset - segment.start),
        };
      }
    }
    const last = this.segments.at(-1) ?? first;
    return { node: last.node, offset: last.end - last.start };
  }

  private endPosition(offset: number, first: TextSegment): DomPosition {
    let position: DomPosition = { node: first.node, offset: 0 };
    for (const segment of this.segments) {
      if (segment.start < offset) {
        position = {
          node: segment.node,
          offset: Math.min(offset, segment.end) - segment.start,
        };
      }
    }
    return position;
  }

  get spokenText(): string {
    return this.text;
  }

  // Derives the word around a raw boundary offset. Whitespace is skipped
  // forwards, punctuation stays part of the word, and offsets that land in a
  // separator clamp to the nearest text node.
  wordAt(offset: number): SpokenRange | undefined {
    const first = this.segments[0];
    if (first === undefined) {
      return undefined;
    }
    const start = this.skipWhitespace(this.clamp(offset));
    if (start >= this.text.length) {
      return undefined;
    }
    const end = this.wordEnd(start);
    const from = this.startPosition(start, first);
    const to = this.endPosition(end, first);
    return {
      startNode: from.node,
      startOffset: from.offset,
      endNode: to.node,
      endOffset: to.offset,
    };
  }
}
