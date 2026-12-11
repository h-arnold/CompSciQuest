// UI-local ports for read aloud (docs/feature-plans/read-aloud.md, "Speech"
// and "Text indexing and word highlighting"). The adapters stay replaceable so
// a fake synthesiser, registry or document can drive them without a browser.

export interface WordBoundary {
  readonly charIndex: number;
}

export interface SpeechHandlers {
  readonly onBoundary?: (boundary: WordBoundary) => void;
  // Natural completion or an error, never after stop().
  readonly onFinished?: () => void;
}

export interface SpeechPort {
  readonly supported: boolean;
  speak(text: string, handlers?: SpeechHandlers): void;
  stop(): void;
}

// The DOM range of one spoken word: start and end text nodes with offsets into
// each node's data. A word may span text nodes.
export interface SpokenRange {
  readonly startNode: Text;
  readonly startOffset: number;
  readonly endNode: Text;
  readonly endOffset: number;
}

export interface HighlightPort {
  readonly supported: boolean;
  show(range: SpokenRange): void;
  clear(): void;
}
