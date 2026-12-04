// Theme preference for the shipped static site. The choice lives under its own
// storage key, apart from game saves and the JSON export. Reads and writes are
// guarded so absent or failing browser storage still leaves a usable light
// default. Nothing runs at import time.
import type { StorageAdapter } from '../storage/StorageAdapter';

const THEME_KEY = 'compsciquest:theme:v1';

type Theme = 'light' | 'dark';

function readTheme(storage: StorageAdapter): Theme {
  try {
    return storage.read(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export class ThemeToggle {
  private readonly storage: StorageAdapter;
  private readonly root: HTMLElement;
  private theme: Theme;
  readonly element: HTMLElement;

  constructor(storage: StorageAdapter, root: HTMLElement) {
    this.storage = storage;
    this.root = root;
    this.theme = readTheme(storage);
    this.apply();

    this.element = document.createElement('button');
    this.element.setAttribute('type', 'button');
    this.element.className = 'theme-toggle';
    this.element.textContent = 'Dark mode';
    this.element.setAttribute('aria-pressed', String(this.theme === 'dark'));
    this.element.addEventListener('click', () => {
      this.theme = this.theme === 'dark' ? 'light' : 'dark';
      this.apply();
      try {
        this.storage.write(THEME_KEY, this.theme);
      } catch {
        // The choice still applies for this session when storage is unavailable.
      }
      this.element.setAttribute('aria-pressed', String(this.theme === 'dark'));
    });
  }

  private apply(): void {
    this.root.dataset['theme'] = this.theme;
  }
}
