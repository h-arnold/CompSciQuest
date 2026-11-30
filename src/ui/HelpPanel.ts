// Read only help tab (application-and-ui.md §6.1, §7.1). The copy has exactly
// one source, helpText(), and reaches the DOM through the allowlisted Markdown
// renderer shared with the transcript. No help text is rewritten here.
import { helpText } from '../core/commands/CommandTable';
import { appendMarkdownBlock } from './appendMarkdown';

export class HelpPanel {
  readonly element: HTMLElement;

  constructor() {
    this.element = document.createElement('div');
    this.element.id = 'help-panel';
    this.element.className = 'help-panel';
    appendMarkdownBlock(this.element, helpText());
  }
}
