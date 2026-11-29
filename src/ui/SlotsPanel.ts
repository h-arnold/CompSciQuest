// Slots sidebar panel (application-and-ui.md §7.1, §7.2). It presents the
// summaries supplied by view data; slot state and storage belong to Game.
import type { GameViewData } from '../application/GameViewData';
import type { SlotSummary } from '../application/SaveManager';
import { appendLine } from './appendLine';
import type { SaveActions } from './SaveControls';

export class SlotsPanel {
  private readonly actions: SaveActions;
  readonly element: HTMLElement;

  constructor(actions: SaveActions) {
    this.actions = actions;
    this.element = document.createElement('div');
    this.element.className = 'slots-panel';
  }

  private renderRow(summary: SlotSummary): void {
    const row = document.createElement('div');
    row.className = 'slots-row';
    const bank = summary.bank === 'manual' ? 'Manual' : 'Auto';
    appendLine(row, `${bank} slot ${summary.number}: ${summary.status}`);
    if (summary.savedAt !== undefined) {
      appendLine(row, `Saved at: ${summary.savedAt}`);
    }
    if (summary.position !== undefined) {
      const position = summary.position;
      appendLine(
        row,
        `Position: ${position.worldId} / ${position.areaId} / ${position.roomId}`,
      );
    }
    if (summary.turn !== undefined) {
      appendLine(row, `Turn: ${summary.turn}`);
    }
    if (summary.bank === 'manual') {
      this.addButton(row, `Save slot ${summary.number}`, () => {
        this.actions.saveSlot(summary.number);
      });
    }
    const bankPart = summary.bank === 'auto' ? 'auto slot ' : 'slot ';
    this.addButton(row, `Load ${bankPart}${summary.number}`, () => {
      this.actions.loadSlot(summary.bank, summary.number);
    });
    this.element.append(row);
  }

  private addButton(
    row: HTMLElement,
    label: string,
    handler: () => void,
  ): void {
    const button = document.createElement('button');
    button.textContent = label;
    button.addEventListener('click', handler);
    row.append(button);
  }

  refresh(data: GameViewData): void {
    this.element.textContent = '';
    const slots = data.slots;
    if (slots === undefined) {
      return;
    }
    for (const summary of slots) {
      this.renderRow(summary);
    }
  }
}
