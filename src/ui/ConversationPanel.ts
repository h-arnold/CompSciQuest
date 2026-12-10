// Inline conversation panel (application-and-ui.md §7.1, §7.2). It presents the
// active conversation supplied by view data; it resolves no topics itself.
import type { GameViewData } from '../application/GameViewData';
import { appendMarkdownBlock } from './appendMarkdown';

export class ConversationPanel {
  private readonly onSelect: ((index: number) => void) | undefined;
  readonly element: HTMLElement;

  constructor(onSelect?: (index: number) => void) {
    this.onSelect = onSelect;
    this.element = document.createElement('div');
    this.element.className = 'conversation-panel';
    this.element.setAttribute('role', 'region');
    this.element.setAttribute('aria-label', 'Conversation');
    this.element.hidden = true;
  }

  refresh(data: GameViewData): void {
    const conversation = data.conversation;
    this.element.hidden = conversation === undefined;
    this.element.textContent = '';
    if (conversation === undefined) {
      return;
    }
    // View data already carries the shared display name (§5.3); the panel adds
    // no casing of its own. The suggested prompt is metadata only: it renders
    // in neither the transcript nor this panel (§6.1).
    appendMarkdownBlock(
      this.element,
      `Talking with ${conversation.actorName}.`,
    );
    if (conversation.options.length === 0) {
      return;
    }
    const list = document.createElement('ol');
    list.className = 'conversation-options';
    for (const option of conversation.options) {
      const item = document.createElement('li');
      // application-and-ui.md §7.1: the CSS decimal marker supplies the
      // ordinal. The button only carries the menuLabel text and submits that
      // option's one-based index through the supplied command seam.
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = option.label;
      button.addEventListener('click', () => {
        this.onSelect?.(option.index);
      });
      item.append(button);
      list.append(item);
    }
    this.element.append(list);
    const hint = document.createElement('p');
    hint.textContent = 'Type a number and press Enter, or click a line.';
    this.element.append(hint);
  }
}
