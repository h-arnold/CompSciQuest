// ARIA tab strip for the windowed shell (application-and-ui.md §7.1). The bar
// owns panel visibility and roving focus. It holds no game state or rules.
interface TabSpec {
  readonly id: string;
  readonly label: string;
  readonly panel: HTMLElement;
}

interface TabEntry {
  readonly id: string;
  readonly button: HTMLButtonElement;
  readonly panel: HTMLElement;
}

type SelectHandler = (id: string) => void;

export class TabBar {
  private readonly tabs: readonly TabEntry[];
  private readonly onSelect: SelectHandler | undefined;
  readonly element: HTMLElement;

  constructor(
    specs: readonly TabSpec[],
    defaultId: string,
    onSelect?: SelectHandler,
  ) {
    this.onSelect = onSelect;
    this.element = document.createElement('div');
    this.element.className = 'tab-bar';
    this.element.setAttribute('role', 'tablist');
    this.element.setAttribute('aria-label', 'Game views');

    this.tabs = specs.map((spec) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = spec.id;
      button.textContent = spec.label;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', spec.panel.id);
      spec.panel.setAttribute('role', 'tabpanel');
      spec.panel.setAttribute('aria-labelledby', spec.id);
      button.addEventListener('click', () => {
        this.select(spec.id, true);
      });
      button.addEventListener('keydown', (event) => {
        this.handleKeydown(event, spec.id);
      });
      this.element.append(button);
      return { id: spec.id, button, panel: spec.panel };
    });
    this.select(defaultId, false);
  }

  private handleKeydown(event: KeyboardEvent, currentId: string): void {
    const index = this.tabs.findIndex((tab) => tab.id === currentId);
    if (index === -1) {
      return;
    }
    const last = this.tabs.length - 1;
    let target: number;
    switch (event.key) {
      case 'ArrowRight': {
        target = index === last ? 0 : index + 1;
        break;
      }
      case 'ArrowLeft': {
        target = index === 0 ? last : index - 1;
        break;
      }
      case 'Home': {
        target = 0;
        break;
      }
      case 'End': {
        target = last;
        break;
      }
      default: {
        return;
      }
    }
    event.preventDefault?.();
    const next = this.tabs[target];
    if (next !== undefined) {
      this.select(next.id, true);
    }
  }

  select(id: string, shouldFocus: boolean): void {
    for (const tab of this.tabs) {
      const isActive = tab.id === id;
      tab.button.setAttribute('aria-selected', String(isActive));
      tab.button.tabIndex = isActive ? 0 : -1;
      tab.panel.hidden = !isActive;
    }
    this.onSelect?.(id);
    if (!shouldFocus) {
      return;
    }
    const active = this.tabs.find((tab) => tab.id === id);
    active?.button.focus?.();
  }
}
