// Speech synthesis adapter for read aloud (docs/feature-plans/read-aloud.md,
// "Speech"). The synthesiser and utterance constructor are injected so a fake
// can drive it. Long text is chunked privately, boundary offsets stay absolute,
// and callbacks from a cancelled utterance are ignored through a generation
// guard. It never reads the global voices list and never throws when speech is
// unavailable.
import type { SpeechHandlers, SpeechPort, WordBoundary } from './ports';

// Chrome can truncate very long utterances, so text is split into chunks of
// about this size, preferring sentence boundaries and then whitespace.
const MAX_CHUNK_LENGTH = 180;
const SENTENCE_END = /[.!?]/u;
const WHITESPACE = /\s/u;

type UtteranceConstructor = new (text: string) => SpeechSynthesisUtterance;

interface BrowserSpeechOptions {
  readonly synthesis?: SpeechSynthesis | undefined;
  readonly Utterance?: UtteranceConstructor | undefined;
}

interface SpeechChunk {
  readonly text: string;
  readonly start: number;
}

function isWhitespace(char: string | undefined): boolean {
  return char !== undefined && WHITESPACE.test(char);
}

// Last index in (start, limit] that ends a sentence: a terminator followed by
// whitespace. The whitespace itself starts the next chunk.
function sentenceCut(text: string, start: number, limit: number): number {
  for (let index = limit; index > start; index -= 1) {
    const previous = text[index - 1];
    if (
      previous !== undefined &&
      SENTENCE_END.test(previous) &&
      isWhitespace(text[index])
    ) {
      return index;
    }
  }
  return -1;
}

// Last whitespace index in (start, limit], so the chunk ends just before it.
function whitespaceCut(text: string, start: number, limit: number): number {
  for (let index = limit; index > start; index -= 1) {
    if (isWhitespace(text[index])) {
      return index;
    }
  }
  return -1;
}

function chunkText(text: string): readonly SpeechChunk[] {
  const chunks: SpeechChunk[] = [];
  let start = 0;
  while (start < text.length) {
    while (start < text.length && isWhitespace(text[start])) {
      start += 1;
    }
    if (start >= text.length) {
      break;
    }
    const limit = Math.min(start + MAX_CHUNK_LENGTH, text.length);
    let end = limit;
    if (limit < text.length) {
      const sentence = sentenceCut(text, start, limit);
      const cut =
        sentence > start ? sentence : whitespaceCut(text, start, limit);
      if (cut > start) {
        end = cut;
      }
    }
    chunks.push({ text: text.slice(start, end), start });
    start = end;
  }
  return chunks;
}

export class BrowserSpeech implements SpeechPort {
  private readonly synthesis: SpeechSynthesis | undefined;
  private readonly Utterance: UtteranceConstructor | undefined;
  private generation = 0;
  private chunks: readonly SpeechChunk[] = [];
  private chunkIndex = 0;
  private handlers: SpeechHandlers = {};
  readonly supported: boolean;

  constructor(options: BrowserSpeechOptions) {
    this.synthesis = options.synthesis;
    this.Utterance = options.Utterance;
    this.supported =
      this.synthesis !== undefined && this.Utterance !== undefined;
  }

  private reset(): void {
    this.generation += 1;
    this.chunks = [];
    this.chunkIndex = 0;
    this.handlers = {};
  }

  private finish(): void {
    const onFinished = this.handlers.onFinished;
    this.reset();
    onFinished?.();
  }

  private speakCurrentChunk(): void {
    const chunk = this.chunks[this.chunkIndex];
    const Utterance = this.Utterance;
    if (chunk === undefined || Utterance === undefined) {
      this.finish();
      return;
    }
    const generation = this.generation;
    const utterance = new Utterance(chunk.text);
    utterance.lang = 'en-GB';
    utterance.addEventListener('boundary', (event) => {
      this.handleBoundary(generation, chunk, event);
    });
    utterance.addEventListener('end', () => {
      if (generation !== this.generation) {
        return;
      }
      this.chunkIndex += 1;
      if (this.chunkIndex < this.chunks.length) {
        this.speakCurrentChunk();
      } else {
        this.finish();
      }
    });
    utterance.addEventListener('error', () => {
      if (generation !== this.generation) {
        return;
      }
      this.finish();
    });
    this.synthesis?.speak(utterance);
  }

  private handleBoundary(
    generation: number,
    chunk: SpeechChunk,
    event: SpeechSynthesisEvent,
  ): void {
    if (generation !== this.generation || event.name !== 'word') {
      return;
    }
    const charIndex = event.charIndex;
    // charLength is deliberately never read: it is the characters left after
    // charIndex, not the word length.
    if (charIndex < 0 || charIndex >= chunk.text.length) {
      return;
    }
    const boundary: WordBoundary = { charIndex: chunk.start + charIndex };
    this.handlers.onBoundary?.(boundary);
  }

  speak(text: string, handlers: SpeechHandlers = {}): void {
    if (!this.supported) {
      return;
    }
    // Supersede any current utterance before cancelling it: a synchronous
    // callback from cancel() must not advance the old chain.
    this.reset();
    this.synthesis?.cancel();
    const chunks = chunkText(text);
    if (chunks.length === 0) {
      return;
    }
    this.chunks = chunks;
    this.chunkIndex = 0;
    this.handlers = handlers;
    this.speakCurrentChunk();
  }

  stop(): void {
    this.reset();
    this.synthesis?.cancel();
  }
}
