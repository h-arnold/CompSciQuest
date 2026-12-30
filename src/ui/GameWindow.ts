// Window chrome and single mount point for all views (application-and-ui.md
// §2, §7.1). Panels are created once and toggled, never destroyed during a turn.
import type { Clock } from '../application/Clock';
import type { Game } from '../application/Game';
import { metaActionOf, type MetaAction } from '../application/MetaAction';
import type { LoadResult } from '../application/SaveDto';
import type { SlotBank } from '../application/SaveManager';
import type { ContentBundle } from '../content/ContentBundle';
import type { EventBus } from '../core/events/EventBus';
import type { GameEvent } from '../core/events/GameEvent';
import type { StorageAdapter } from '../storage/StorageAdapter';
import logoUrl from '../assets/favicon.svg';
import { appendMarkdownInline } from './appendMarkdown';
import { CommandReferencePanel } from './CommandReferencePanel';
import { ConversationPanel } from './ConversationPanel';
import { formatEvent } from './formatEvent';
import { HelpPanel } from './HelpPanel';
import { HintPanel } from './HintPanel';
import { loadFailureMessage } from './loadFailureMessage';
import { OutputLog } from './OutputLog';
import { QuizPanel } from './QuizPanel';
import { ReadAloud } from './readAloud/ReadAloud';
import type { HighlightPort, SpeechPort } from './readAloud/ports';
import { SaveControls, type SaveActions } from './SaveControls';
import { ScorePanel } from './ScorePanel';
import { SlotsPanel } from './SlotsPanel';
import { TabBar } from './TabBar';
import { Terminal } from './Terminal';
import { TitleScreen } from './TitleScreen';

export interface GameWindowDependencies {
  readonly game: Game;
  readonly bundle: ContentBundle;
  readonly bus: EventBus;
  readonly storage: StorageAdapter;
  readonly clock: Clock;
  readonly loadResult: LoadResult;
  readonly downloadFile: (filename: string, text: string) => void;
  readonly openSaveFile: () => Promise<string>;
  readonly speech: SpeechPort;
  readonly highlight: HighlightPort;
  readonly themeToggle?: HTMLElement;
}

export class GameWindow {
  private readonly game: Game;
  private readonly bundle: ContentBundle;
  private readonly loadResult: LoadResult;
  private readonly actions: SaveActions;
  private readonly outputLog = new OutputLog();
  private readonly readAloud: ReadAloud;
  // Wrappers appended since the last turn reset, in reading order. The index
  // that reads them is owned by ReadAloud, never by this window.
  private readonly turnRendered: HTMLElement[] = [];
  private readonly conversationPanel = new ConversationPanel((index) => {
    this.handleCommand(String(index));
    this.terminal.focus();
  });
  private readonly quizPanel = new QuizPanel();
  private readonly terminal = new Terminal((raw) => {
    this.handleCommand(raw);
  });
  private readonly commandReferencePanel = new CommandReferencePanel(
    (command) => {
      this.terminal.setText(command);
    },
  );
  private activeTabId = 'tab-game';
  private commandReferenceEmpty = true;
  private readonly hintPanel = new HintPanel();
  private readonly helpPanel = new HelpPanel();
  private readonly scorePanel: ScorePanel;
  private readonly slotsPanel: SlotsPanel;
  private readonly workspace: HTMLElement;
  private readonly gamePanel: HTMLElement;
  private readonly main: HTMLElement;
  private readonly aside: HTMLElement;
  private readonly savesPanel: HTMLElement;
  private readonly tabBar: TabBar;
  private readonly footer: HTMLElement;
  private readonly statusElement: HTMLElement;
  private readonly titleScreen: TitleScreen;
  // Chrome that sits behind the modal title overlay (application-and-ui.md §7.1).
  private readonly chrome: readonly HTMLElement[];
  private overlayDismissed = false;
  private publishCount = 0;
  // First line of the turn in progress. Batches published during the turn keep
  // the panel on that line; output from outside a turn keeps the latest line.
  private turnStart: HTMLElement | undefined;
  // Scoped to the synchronous import batch. The restored room event is the
  // only signal that a restore succeeded before its notice is published.
  private pendingImport = false;
  readonly element: HTMLElement;

  constructor(dependencies: GameWindowDependencies) {
    this.game = dependencies.game;
    this.bundle = dependencies.bundle;
    this.loadResult = dependencies.loadResult;

    this.element = document.createElement('div');
    this.element.className = 'window';

    const titlebar = document.createElement('div');
    titlebar.className = 'titlebar';
    const home = document.createElement('a');
    home.className = 'app-home';
    home.href = './';
    const logo = document.createElement('img');
    logo.className = 'app-logo';
    logo.src = logoUrl;
    logo.alt = '';
    const title = document.createElement('span');
    title.className = 'app-title';
    title.textContent = 'CompSciQuest';
    home.append(logo, title);
    this.statusElement = document.createElement('span');
    this.statusElement.className = 'save-status';
    titlebar.append(home, this.statusElement);
    if (dependencies.themeToggle !== undefined) {
      titlebar.append(dependencies.themeToggle);
    }

    this.actions = this.makeActions(dependencies.openSaveFile);
    this.readAloud = new ReadAloud({
      speech: dependencies.speech,
      highlight: dependencies.highlight,
      storage: dependencies.storage,
    });
    this.scorePanel = new ScorePanel(this.game);
    this.slotsPanel = new SlotsPanel(this.actions);
    this.gamePanel = document.createElement('div');
    this.gamePanel.id = 'game-panel';
    this.main = document.createElement('main');
    this.gamePanel.append(this.main);
    this.savesPanel = document.createElement('div');
    this.savesPanel.id = 'saves-panel';
    this.savesPanel.append(
      new SaveControls(this.actions).element,
      this.slotsPanel.element,
    );
    this.aside = document.createElement('aside');
    this.workspace = document.createElement('div');
    this.workspace.className = 'workspace';
    this.workspace.hidden = true;
    this.mountWorkspace();
    this.watchCommandReferencePlacement();

    this.tabBar = new TabBar(
      [
        { id: 'tab-game', label: 'Game', panel: this.gamePanel },
        { id: 'tab-help', label: 'Help', panel: this.helpPanel.element },
        { id: 'tab-saves', label: 'Saves', panel: this.savesPanel },
      ],
      'tab-game',
      (id) => {
        this.activeTabId = id;
        this.aside.hidden = id === 'tab-help';
        this.workspace.hidden = !this.overlayDismissed || id === 'tab-help';
        this.scorePanel.element.hidden = id !== 'tab-game';
        this.applyCommandReferenceVisibility();
      },
    );

    this.footer = document.createElement('footer');
    this.footer.className = 'window-footer';
    this.footer.append(
      this.footerLink(
        'Licences',
        'https://github.com/h-arnold/CompSciQuest/blob/main/NOTICE',
      ),
      this.footerLink(
        'Source code',
        'https://github.com/h-arnold/CompSciQuest',
      ),
    );

    this.titleScreen = new TitleScreen(
      this.loadResult.ok,
      () => {
        this.continueGame();
      },
      () => {
        this.newGame();
      },
    );
    this.element.append(
      titlebar,
      this.tabBar.element,
      this.helpPanel.element,
      this.workspace,
      this.titleScreen.element,
      this.footer,
    );
    this.chrome = [
      titlebar,
      this.tabBar.element,
      this.helpPanel.element,
      this.workspace,
      this.footer,
    ];
    // The title overlay is modal from boot: nothing behind it is reachable by
    // pointer or keyboard until the first published batch dismisses it.
    this.setChromeInert(true);

    dependencies.bus.subscribe((event) => {
      this.publishCount += 1;
      // The bus delivers each event of the import batch synchronously. Clear
      // once on its restored room event, before the notice is rendered. A
      // failed import publishes only a message and keeps the old transcript.
      if (this.pendingImport && event.type === 'room-entered') {
        this.pendingImport = false;
        this.resetTurnState();
        this.outputLog.clear();
      }
      this.renderBatch([event]);
      this.dismissOverlayAfterFirstBatch();
    });
    this.refreshPanels();
  }

  private footerLink(label: string, href: string): HTMLAnchorElement {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  private mountWorkspace(): void {
    this.main.append(
      this.readAloud.element,
      this.outputLog.element,
      this.conversationPanel.element,
      this.quizPanel.element,
      this.hintPanel.element,
      this.terminal.element,
    );
    this.aside.append(this.scorePanel.element, this.savesPanel);
    this.workspace.append(this.gamePanel, this.aside);
    this.placeCommandReferencePanel(this.isNarrowViewport());
  }

  private narrowViewportQuery(): MediaQueryList | undefined {
    return typeof matchMedia === 'function'
      ? matchMedia('(width < 48rem)')
      : undefined;
  }

  private isNarrowViewport(): boolean {
    return this.narrowViewportQuery()?.matches ?? false;
  }

  // The single mounted panel moves between the aside (wide) and main, after
  // the terminal (narrow); remove plus ordered appends give the same order
  // in the real DOM and in the fake test DOM, which has no insertBefore.
  private placeCommandReferencePanel(isNarrow: boolean): void {
    const panel = this.commandReferencePanel.element;
    panel.remove();
    if (isNarrow) {
      this.main.append(panel);
    } else {
      this.savesPanel.remove();
      this.aside.append(panel, this.savesPanel);
    }
  }

  private watchCommandReferencePlacement(): void {
    const query = this.narrowViewportQuery();
    if (query === undefined) {
      return;
    }
    const onChange = (): void => {
      this.placeCommandReferencePanel(query.matches);
    };
    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', onChange);
    } else if (typeof query.addListener === 'function') {
      query.addListener(onChange);
    }
  }

  private applyCommandReferenceVisibility(): void {
    this.commandReferencePanel.element.hidden =
      this.activeTabId !== 'tab-game' || this.commandReferenceEmpty;
  }

  private makeActions(openSaveFile: () => Promise<string>): SaveActions {
    const setStatus = (message: string): void => {
      this.statusElement.textContent = message;
    };
    // One lifecycle for every synchronous meta action, whether it came from a
    // SaveControls button, a slot button or a typed alias: stop speech, drop
    // the previous turn's wrappers, run, then point the play button at the new
    // output. It never auto-reads (docs/feature-plans/read-aloud.md, "Wiring").
    const runMetaAction = (action: () => void): void => {
      this.readAloud.stop();
      this.turnRendered.length = 0;
      action();
      this.readAloud.setTurn(this.turnRendered);
    };
    const submitMeta = (command: string): void => {
      runMetaAction(() => {
        this.game.submit(command);
      });
    };
    return {
      setStatus,
      save: () => {
        submitMeta('save');
      },
      saveSlot: (slot: number) => {
        submitMeta(`save ${slot}`);
      },
      load: () => {
        submitMeta('load');
      },
      loadSlot: (bank: SlotBank, slot: number) => {
        submitMeta(bank === 'auto' ? `load auto ${slot}` : `load ${slot}`);
      },
      download: () => {
        submitMeta('download');
      },
      // Async lifecycle of its own: the picker may be cancelled, and a failed
      // import keeps the old transcript. Only a success clears it, through the
      // pending-import branch of the bus subscription.
      openImport: async (): Promise<void> => {
        this.readAloud.stop();
        let text: string;
        try {
          text = await openSaveFile();
        } catch {
          setStatus(loadFailureMessage('invalid-json'));
          return;
        }
        this.turnRendered.length = 0;
        this.pendingImport = true;
        try {
          const result = this.game.importSave(text);
          setStatus(
            result.ok ? 'Game imported.' : loadFailureMessage(result.reason),
          );
        } finally {
          this.pendingImport = false;
        }
        this.readAloud.setTurn(this.turnRendered);
      },
      restart: () => {
        runMetaAction(() => {
          // application-and-ui.md §4 and §6.1: restart clears the transcript
          // so the fresh batch renders into an empty log. Turn state goes
          // first, so nothing from the old transcript stays readable.
          this.resetTurnState();
          this.outputLog.clear();
          this.game.restart();
        });
      },
    };
  }

  // The opening batch updates the play button but never auto-plays
  // (docs/feature-plans/read-aloud.md, "Wiring").
  private continueGame(): void {
    if (this.loadResult.ok) {
      this.game.continueGame(this.loadResult.dto);
    }
    this.readAloud.setTurn(this.turnRendered);
  }

  private newGame(): void {
    this.game.newGame();
    this.readAloud.setTurn(this.turnRendered);
  }

  private resetTurnState(): void {
    this.turnRendered.length = 0;
    this.readAloud.clearTurn();
  }

  private handleCommand(raw: string): void {
    // application-and-ui.md §4.1: the façade and the terminal share one pure
    // classification. A bare `import` is the file picker control with no text.
    this.readAloud.stop();
    this.turnRendered.length = 0;
    const meta = metaActionOf(raw);
    const isImport =
      meta?.kind === 'import' || raw.trim().toLowerCase() === 'import';
    const echo = this.outputLog.appendPlain([`> ${isImport ? 'import' : raw}`]);
    // One scroll per turn, anchored on the echoed command, so a long response is
    // read downwards from where it starts (application-and-ui.md §7.1).
    this.turnStart = echo;
    this.runCommand(meta, raw);
    this.outputLog.scrollToTurnStart(echo);
    this.turnStart = undefined;
  }

  // The whole MetaAction reaches the same SaveActions entry as the buttons, so
  // slot aliases cannot diverge from slot buttons (application-and-ui.md §4.1).
  private runCommand(meta: MetaAction | undefined, raw: string): void {
    if (meta !== undefined) {
      this.dispatchMeta(meta);
      return;
    }
    if (raw.trim().toLowerCase() === 'import') {
      void this.actions.openImport();
      return;
    }
    this.runOrdinary(raw);
  }

  private dispatchMeta(meta: MetaAction): void {
    switch (meta.kind) {
      case 'save': {
        this.actions.save();
        return;
      }
      case 'save-slot': {
        this.actions.saveSlot(meta.slot);
        return;
      }
      case 'load': {
        this.actions.load();
        return;
      }
      case 'load-slot': {
        this.actions.loadSlot(meta.bank, meta.slot);
        return;
      }
      case 'download': {
        this.actions.download();
        return;
      }
      case 'import': {
        void this.actions.openImport();
        return;
      }
      case 'restart': {
        this.actions.restart();
        return;
      }
    }
  }

  private runOrdinary(raw: string): void {
    const before = this.publishCount;
    const events = this.game.submit(raw);
    if (this.publishCount === before) {
      this.renderBatch(events);
    }
    // Completed ordinary commands are the only auto-read source.
    this.readAloud.setTurn(this.turnRendered);
    this.readAloud.autoPlay();
  }

  private renderBatch(events: readonly GameEvent[]): void {
    for (const event of events) {
      const lines = formatEvent(event, this.bundle);
      if (event.type === 'question-asked') {
        this.renderQuestion(lines);
      } else {
        this.turnRendered.push(...this.outputLog.appendMarkdown(lines));
      }
    }
    this.refreshPanels();
    this.outputLog.scrollToTurnStart(this.turnStart);
  }

  // The prompt is transcript prose (block channel). The numbered options are
  // short inline lines whose literal "1. " prefix is the answer cue
  // (application-and-ui.md §6.1, spec §4.5). Every wrapper is collected, and
  // roots are separated by the index, so a quiz prompt and its options are read
  // together without adjacent options running into each other.
  private renderQuestion(lines: readonly string[]): void {
    const prompt = lines[0];
    if (prompt !== undefined) {
      this.turnRendered.push(...this.outputLog.appendMarkdown([prompt]));
    }
    for (const option of lines.slice(1)) {
      this.turnRendered.push(
        appendMarkdownInline(this.outputLog.element, option),
      );
    }
  }

  private refreshPanels(): void {
    const data = this.game.getViewData();
    this.scorePanel.refresh();
    this.slotsPanel.refresh(data);
    this.conversationPanel.refresh(data);
    this.quizPanel.refresh(data);
    this.hintPanel.refresh(data);
    this.commandReferencePanel.refresh(data);
    this.commandReferenceEmpty =
      data.commandReference?.groups.every(
        (group) => group.entries.length === 0,
      ) ?? true;
    this.applyCommandReferenceVisibility();
  }

  // `inert` is the reflected boolean property; the real DOM maps it to the
  // inert attribute, which blocks both pointer and keyboard interaction.
  private setChromeInert(isInert: boolean): void {
    for (const element of this.chrome) {
      element.inert = isInert;
    }
  }

  private dismissOverlayAfterFirstBatch(): void {
    if (this.overlayDismissed) {
      return;
    }
    this.overlayDismissed = true;
    this.titleScreen.element.remove();
    this.setChromeInert(false);
    this.workspace.hidden = this.activeTabId === 'tab-help';
    this.outputLog.scrollToLatest();
  }
}
