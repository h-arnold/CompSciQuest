// Sidebar command reference (first-steps-guidance §UI: command reference).
// It renders view data only: it computes no entries, resolves no names and
// submits nothing; a click only fills the terminal input through the
// supplied callback.
import type { GameViewData } from '../application/GameViewData';

const HEADING_ID = 'command-reference-heading';

export class CommandReferencePanel {
  private readonly onFill: (command: string) => void;
  private readonly heading: HTMLElement;
  private readonly body: HTMLElement;
  readonly element: HTMLElement;

  constructor(onFill: (command: string) => void) {
    this.onFill = onFill;
    this.element = document.createElement('div');
    this.element.className = 'command-reference-panel';
    this.element.setAttribute('role', 'region');
    this.element.setAttribute('aria-labelledby', HEADING_ID);
    this.heading = document.createElement('h2');
    this.heading.id = HEADING_ID;
    this.heading.textContent = 'Commands';
    this.body = document.createElement('div');
    this.element.append(this.heading, this.body);
    this.element.hidden = true;
  }

  refresh(data: GameViewData): void {
    const view = data.commandReference;
    const groups = (view?.groups ?? []).filter(
      (group) => group.entries.length > 0,
    );
    this.body.textContent = '';
    this.element.hidden = groups.length === 0;
    if (groups.length === 0) {
      return;
    }
    for (const group of groups) {
      for (const entry of group.entries) {
        const button = document.createElement('button');
        button.type = 'button';
        const code = document.createElement('code');
        code.textContent = entry.command;
        button.append(code);
        button.addEventListener('click', () => {
          this.onFill(entry.command);
        });
        this.body.append(button);
      }
    }
  }
}
