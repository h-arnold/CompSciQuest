// Shared speech stub and selectors for the read-aloud browser contracts
// (docs/feature-plans/read-aloud.md, "Testing"). The stub replaces the browser
// speech APIs before the app loads, records every utterance and exposes
// boundary, end and error emitters, so a spec drives the exact event sequence
// a real synthesiser would emit. Selectors live here too, so specs do not
// repeat class bookkeeping.
import { type Locator, type Page } from 'playwright/test';

export const AUTO_READ_KEY = 'compsciquest:read-aloud:v1';

export interface SpeechStubState {
  readonly speakCalls: number;
  readonly cancelCalls: number;
  readonly utteranceCount: number;
}

// The page-side stub installed by installSpeechStub. Methods read and drive
// the fake synthesiser from inside the browser.
export interface SpeechStub {
  texts(): string[];
  boundary(index: number, charIndex: number, name?: string): void;
  end(index: number): void;
  error(index: number): void;
  highlightedText(): string;
  highlightNames(): string[];
  state(): SpeechStubState;
  reset(): void;
}

declare global {
  // The init script installs the stub on the global object, so a `var`
  // declaration is how TypeScript types it (no-var allows ambient ones).
  var __readAloudStub: SpeechStub;
}

export function toolbar(page: Page): Locator {
  return page.locator('.transcript-toolbar');
}

export function playButton(page: Page): Locator {
  return page.locator('.read-aloud-play');
}

export function autoReadToggle(page: Page): Locator {
  return page.locator('.auto-read-toggle');
}

// Installs the fake synthesiser and utterance constructor before the app
// loads. Init scripts run in registration order, so a later call to
// installUnsupportedSpeech overrides these APIs for one test.
export async function installSpeechStub(page: Page): Promise<void> {
  await page.addInitScript(() => {
    type Listener = (event: Record<string, unknown>) => void;
    class FakeUtterance {
      private readonly listeners = new Map<string, Set<Listener>>();
      readonly text: string;
      lang = '';
      constructor(text: string) {
        this.text = text;
      }
      addEventListener(type: string, listener: Listener): void {
        const set = this.listeners.get(type) ?? new Set<Listener>();
        set.add(listener);
        this.listeners.set(type, set);
      }
      removeEventListener(type: string, listener: Listener): void {
        this.listeners.get(type)?.delete(listener);
      }
      emit(type: string, event: Record<string, unknown>): void {
        const listeners = this.listeners.get(type) ?? [];
        for (const listener of listeners) {
          listener(event);
        }
      }
    }
    const utterances: FakeUtterance[] = [];
    let speakCalls = 0;
    let cancelCalls = 0;
    const stub: SpeechStub = {
      texts: () => utterances.map((utterance) => utterance.text),
      boundary: (index, charIndex, name = 'word') => {
        utterances[index]?.emit('boundary', {
          name,
          charIndex,
          charLength: 1,
          elapsedTime: 0,
        });
      },
      end: (index) => {
        utterances[index]?.emit('end', { elapsedTime: 0 });
      },
      error: (index) => {
        utterances[index]?.emit('error', {
          error: 'synthesis-failed',
          elapsedTime: 0,
        });
      },
      // The registry name is inlined: an init script runs in the page and
      // cannot read module-scope constants.
      highlightedText: () =>
        [...(globalThis.CSS?.highlights?.get('compsciquest-spoken') ?? [])]
          .map((range) => range.toString())
          .join('|'),
      highlightNames: () => [...(globalThis.CSS?.highlights?.keys() ?? [])],
      state: () => ({
        speakCalls,
        cancelCalls,
        utteranceCount: utterances.length,
      }),
      reset: () => {
        utterances.length = 0;
        speakCalls = 0;
        cancelCalls = 0;
      },
    };
    const synthesis = {
      speak(utterance: FakeUtterance): void {
        speakCalls += 1;
        utterances.push(utterance);
      },
      cancel(): void {
        cancelCalls += 1;
      },
      pause(): void {},
      resume(): void {},
      getVoices(): [] {
        return [];
      },
      speaking: false,
      pending: false,
      paused: false,
    };
    Object.defineProperties(globalThis, {
      speechSynthesis: { value: synthesis, configurable: true },
      SpeechSynthesisUtterance: { value: FakeUtterance, configurable: true },
      __readAloudStub: { value: stub, configurable: true },
    });
  });
}

// Removes both speech APIs for the hidden-toolbar contract.
export async function installUnsupportedSpeech(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Object.defineProperties(globalThis, {
      speechSynthesis: { value: undefined, configurable: true },
      SpeechSynthesisUtterance: { value: undefined, configurable: true },
    });
  });
}

export function spokenTexts(page: Page): Promise<string[]> {
  return page.evaluate(() => globalThis.__readAloudStub.texts());
}

export function stubState(page: Page): Promise<SpeechStubState> {
  return page.evaluate(() => globalThis.__readAloudStub.state());
}

export function highlightedText(page: Page): Promise<string> {
  return page.evaluate(() => globalThis.__readAloudStub.highlightedText());
}

export function emitBoundary(
  page: Page,
  index: number,
  charIndex: number,
): Promise<void> {
  return page.evaluate(
    ({ chunk, offset }) => {
      globalThis.__readAloudStub.boundary(chunk, offset);
    },
    { chunk: index, offset: charIndex },
  );
}

export function endUtterance(page: Page, index: number): Promise<void> {
  return page.evaluate((chunk) => {
    globalThis.__readAloudStub.end(chunk);
  }, index);
}

export function resetStub(page: Page): Promise<void> {
  return page.evaluate(() => {
    globalThis.__readAloudStub.reset();
  });
}
