// Inline conversation panel (application-and-ui.md §7.1, §7.2). It presents the
// active conversation supplied by view data; it resolves no topics itself.
import type { GameViewData } from '../application/GameViewData';
import { appendMarkdownBlock } from './appendMarkdown';

export class ConversationPanel {
  readonly element: HTMLElement;

  constructor() {
    this.element = document.createElement('div');
    this.element.className = 'conversation-panel';
    this.element.hidden = true;
  }

  refresh(data: GameViewData): void {
    const conversation = data.conversation;
    this.element.hidden = conversation === undefined;
    this.element.textContent = '';
    if (conversation === undefined) {
      return;
    }
    appendMarkdownBlock(
      this.element,
      `Talking with ${conversation.actorName}.`,
    );
    if (conversation.prompt !== undefined) {
      appendMarkdownBlock(this.element, conversation.prompt);
    }
  }
}
