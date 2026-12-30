// Toolbar and speech lifecycle for read aloud (docs/feature-plans/read-aloud.md,
// "Player-facing behaviour", "Controls and accessibility" and "Wiring"). The
// speech and highlight ports are injected, so a fake can drive the whole
// lifecycle. This module owns the play/stop state, the auto-read preference and
// the mapping from a speech boundary to a highlighted word. Nothing runs at
// import time.
import type { StorageAdapter } from '../../storage/StorageAdapter';
import { storedValue } from '../storedValue';
import { TurnTextIndex } from './TurnTextIndex';
import type { HighlightPort, SpeechPort } from './ports';

export const AUTO_READ_KEY = 'compsciquest:read-aloud:v1';
const AUTO_READ_ON = 'on';
const AUTO_READ_OFF = 'off';
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const PLAY_LABEL = 'Read last response aloud';
const STOP_LABEL = 'Stop reading aloud';
const BUTTON_TAG = 'button';
const BUTTON_TYPE = 'button';
const TYPE_ATTRIBUTE = 'type';
const CLASS_ATTRIBUTE = 'class';
const ARIA_LABEL = 'aria-label';
const ARIA_PRESSED = 'aria-pressed';
const PLAY_CLASS = 'read-aloud-play';
const SPEAKING_CLASS = 'is-speaking';

export interface ReadAloudDependencies {
  readonly speech: SpeechPort;
  readonly highlight: HighlightPort;
  readonly storage: StorageAdapter;
}

export class ReadAloud {
  private readonly speech: SpeechPort;
  private readonly highlight: HighlightPort;
  private readonly storage: StorageAdapter;
  private readonly playButton: HTMLButtonElement;
  private readonly autoReadButton: HTMLButtonElement;
  private index: TurnTextIndex | undefined;
  private autoRead: boolean;
  private isSpeaking = false;
  readonly element: HTMLElement;

  constructor(dependencies: ReadAloudDependencies) {
    this.speech = dependencies.speech;
    this.highlight = dependencies.highlight;
    this.storage = dependencies.storage;
    // A read failure means off and a write failure keeps the session choice,
    // so the guarded helper owns both (storedValue; storage-schema.md §2).
    this.autoRead =
      storedValue.read(this.storage, AUTO_READ_KEY, AUTO_READ_OFF) ===
      AUTO_READ_ON;
    this.playButton = this.createPlayButton();
    this.autoReadButton = this.createAutoReadButton();
    this.element = this.createToolbar();
  }

  private createToolbar(): HTMLElement {
    const toolbar = document.createElement('div');
    toolbar.className = 'transcript-toolbar';
    toolbar.setAttribute('role', 'group');
    toolbar.setAttribute('aria-label', 'Read aloud');
    // A hidden toolbar, never a disabled control, when speech is unavailable.
    toolbar.hidden = !this.speech.supported;
    toolbar.append(this.playButton, this.autoReadButton);
    return toolbar;
  }

  private createPlayButton(): HTMLButtonElement {
    const button = document.createElement(BUTTON_TAG);
    button.setAttribute(TYPE_ATTRIBUTE, BUTTON_TYPE);
    button.setAttribute(CLASS_ATTRIBUTE, PLAY_CLASS);
    button.setAttribute(ARIA_LABEL, PLAY_LABEL);
    button.append(this.createSpeakerIcon());
    button.addEventListener('click', () => {
      this.togglePlay();
    });
    return button;
  }

  // Decorative speaker icon. createElementNS is required: createElement('svg')
  // produces an HTML unknown element (docs/feature-plans/read-aloud.md,
  // "Controls and accessibility").
  private createSpeakerIcon(): SVGSVGElement {
    const svg = document.createElementNS(SVG_NAMESPACE, 'svg') as SVGSVGElement;
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('class', 'read-aloud-icon');
    const body = document.createElementNS(SVG_NAMESPACE, 'path');
    body.setAttribute('d', 'M2 6h2.2L7 3.6v8.8L4.2 10H2z');
    body.setAttribute('fill', 'currentColor');
    const nearWave = document.createElementNS(SVG_NAMESPACE, 'path');
    nearWave.setAttribute('d', 'M9 5.6a3.4 3.4 0 0 1 0 4.8');
    const farWave = document.createElementNS(SVG_NAMESPACE, 'path');
    farWave.setAttribute('d', 'M11 3.4a6.2 6.2 0 0 1 0 9.2');
    for (const wave of [nearWave, farWave]) {
      wave.setAttribute('fill', 'none');
      wave.setAttribute('stroke', 'currentColor');
      wave.setAttribute('stroke-width', '1.5');
      wave.setAttribute('stroke-linecap', 'round');
    }
    svg.append(body, nearWave, farWave);
    return svg;
  }

  private createAutoReadButton(): HTMLButtonElement {
    const button = document.createElement(BUTTON_TAG);
    button.setAttribute(TYPE_ATTRIBUTE, BUTTON_TYPE);
    button.className = 'auto-read-toggle';
    button.textContent = 'Auto-read';
    button.setAttribute(ARIA_PRESSED, String(this.autoRead));
    button.addEventListener('click', () => {
      this.toggleAutoRead();
    });
    return button;
  }

  private setSpeaking(isSpeaking: boolean): void {
    this.isSpeaking = isSpeaking;
    this.playButton.setAttribute(
      ARIA_LABEL,
      isSpeaking ? STOP_LABEL : PLAY_LABEL,
    );
    this.playButton.setAttribute(
      CLASS_ATTRIBUTE,
      isSpeaking ? `${PLAY_CLASS} ${SPEAKING_CLASS}` : PLAY_CLASS,
    );
  }

  private toggleAutoRead(): void {
    this.autoRead = !this.autoRead;
    storedValue.write(
      this.storage,
      AUTO_READ_KEY,
      this.autoRead ? AUTO_READ_ON : AUTO_READ_OFF,
    );
    this.autoReadButton.setAttribute(ARIA_PRESSED, String(this.autoRead));
  }

  private togglePlay(): void {
    if (this.isSpeaking) {
      this.stop();
      return;
    }
    this.speakTurn();
  }

  private showBoundary(index: TurnTextIndex, charIndex: number): void {
    const range = index.wordAt(charIndex);
    if (range !== undefined) {
      this.highlight.show(range);
    }
  }

  private speakTurn(): void {
    const index = this.index;
    // An empty turn never enters the stop state: there is no chunk to end, so
    // nothing is spoken and the button returns to its idle name.
    if (
      index === undefined ||
      index.spokenText.trim().length === 0 ||
      !this.speech.supported
    ) {
      this.setSpeaking(false);
      return;
    }
    this.setSpeaking(true);
    this.speech.speak(index.spokenText, {
      onBoundary: (boundary) => {
        this.showBoundary(index, boundary.charIndex);
      },
      onFinished: () => {
        this.highlight.clear();
        this.setSpeaking(false);
      },
    });
  }

  // Points the toolbar at the wrappers rendered since the last reset. A new
  // turn always stops the previous speech and clears its highlight.
  setTurn(roots: readonly Node[]): void {
    this.stop();
    this.index = roots.length === 0 ? undefined : new TurnTextIndex(roots);
  }

  autoPlay(): void {
    if (this.autoRead) {
      this.speakTurn();
    }
  }

  stop(): void {
    this.speech.stop();
    this.highlight.clear();
    this.setSpeaking(false);
  }

  clearTurn(): void {
    this.stop();
    this.index = undefined;
  }
}
