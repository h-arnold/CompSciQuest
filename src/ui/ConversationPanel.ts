// Inline conversation panel (application-and-ui.md §7.1, §7.2). It presents the
// active conversation supplied by view data; it resolves no topics itself.
import type { GameViewData } from '../application/GameViewData';
import { appendMarkdownBlock } from './appendMarkdown';

export class ConversationPanel {
  readonly element: HTMLElement;

  constructor() {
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
    // no casing of its own. The suggested prompt is owned by the transcript.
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
      item.append(document.createTextNode(option.label));
      list.append(item);
    }
    this.element.append(list);
  }
}
