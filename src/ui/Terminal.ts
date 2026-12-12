// Bounded command history and input, owned by this file (DOM placement in
// application-and-ui.md §7.1). The Terminal
// owns only input, history and the Enter button; echoing, meta interception
// and batch rendering are supplied by GameWindow as one callback.
const HISTORY_LIMIT = 50;

export class Terminal {
  private readonly input: HTMLInputElement;
  private readonly enterButton: HTMLButtonElement;
  private readonly onCommand: (raw: string) => void;
  private readonly history: string[] = [];
  private cursor = 0;
  readonly element: HTMLElement;

  constructor(onCommand: (raw: string) => void) {
    this.onCommand = onCommand;
    this.element = document.createElement('div');
    this.element.className = 'terminal';
    this.input = document.createElement('input');
    this.input.setAttribute('aria-label', 'Command');
    this.input.addEventListener('keydown', (event) => {
      this.handleKey(event);
    });
    this.input.addEventListener('input', () => {
      this.syncEnterButton();
    });
    this.enterButton = document.createElement('button');
    this.enterButton.setAttribute('type', 'button');
    this.enterButton.className = 'terminal-enter';
    this.enterButton.textContent = 'Enter';
    this.enterButton.disabled = true;
    this.enterButton.addEventListener('click', () => {
      this.submit();
    });
    this.element.append(this.input, this.enterButton);
  }

  private syncEnterButton(): void {
    this.enterButton.disabled = this.input.value.trim() === '';
  }

  private handleKey(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.submit();
      return;
    }
    if (event.key === 'ArrowUp') {
      this.cursor = Math.max(0, this.cursor - 1);
      const entry = this.history[this.cursor];
      if (entry !== undefined) {
        this.input.value = entry;
      }
      this.syncEnterButton();
      return;
    }
    if (event.key !== 'ArrowDown') {
      return;
    }
    this.cursor = Math.min(this.history.length, this.cursor + 1);
    this.input.value = this.history[this.cursor] ?? '';
    this.syncEnterButton();
  }

  // Return focus to the input, for example after a menu click rebuilds the
  // panel buttons during render.
  focus(): void {
    this.input.focus();
  }

  // Click-to-fill seam: replace the draft, reset history recall to the end
  // and focus the input without submitting anything.
  setText(command: string): void {
    this.input.value = command;
    this.cursor = this.history.length;
    this.syncEnterButton();
    this.input.focus();
  }

  submit(): void {
    const raw = this.input.value;
    this.input.value = '';
    this.history.push(raw);
    if (this.history.length > HISTORY_LIMIT) {
      this.history.shift();
    }
    this.cursor = this.history.length;
    this.syncEnterButton();
    this.onCommand(raw);
    this.input.focus();
  }
}
