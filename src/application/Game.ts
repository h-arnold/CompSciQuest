// Canonical façade from application-and-ui.md §4. The façade owns the turn
// counter and the event buffer; it never computes game rules or scores itself.
import type { ContentBundle } from '../content/ContentBundle';
import { collectionTally } from '../core/collection/CollectionTally';
import { createFromDto, createInitial } from '../core/GameState';
import type { GameState } from '../core/GameState';
import type { Command } from '../core/commands/Command';
import { getCommandHandler } from '../core/commands/verbs/index';
import { displayNameOf } from '../core/displayNames';
import type { Effect } from '../core/effects/Effect';
import { createEffectApplier } from '../core/effects/EffectApplier';
import type { EventBus } from '../core/events/EventBus';
import type { GameEvent } from '../core/events/GameEvent';
import { createSession } from '../core/lifecycle/Session';
import type { Session } from '../core/lifecycle/Session';
import type { Random } from '../core/Random';
import { createHazardSystem } from '../core/hazards/HazardSystem';
import { createDialogueSystem } from '../core/npcs/DialogueSystem';
import { conversationOf } from '../core/npcs/ConversationFlow';
import { activeTopicsFor } from '../core/npcs/TopicMenu';
import { createPuzzleSystem } from '../core/puzzles/PuzzleSystem';
import { createQuizSystem } from '../core/combat/QuizSystem';
import { createHintSystem } from '../core/hints/HintSystem';
import { createConditionEvaluator } from '../core/rules/ConditionEvaluator';
import { createRuleEngine } from '../core/rules/RuleEngine';
import { createWorld } from '../core/World';
import { createScheduler } from '../core/scheduling/Scheduler';
import { createScoreTracker } from '../core/scoring/ScoreTracker';
import type { ScoreTracker } from '../core/scoring/ScoreTracker';
import type { TurnContext } from '../core/TurnContext';
import type { StorageAdapter } from '../storage/StorageAdapter';
import type { Clock } from './Clock';
import type { GameViewData } from './GameViewData';
import { metaActionOf, type MetaAction } from './MetaAction';
import {
  areaViews,
  commandReferenceView,
  hintViews,
  initialBatch,
  quizView,
} from './game/viewBuilders';
import {
  createComposedReaction,
  type ComposedReaction,
} from './ComposedReaction';
import type { LoadResult, SaveDto } from './SaveDto';
import type { SaveManager, SlotBank } from './SaveManager';
import { resolveGameCommand } from './commandResolution';

export interface Game {
  submit(raw: string): readonly GameEvent[];
  newGame(): void;
  continueGame(dto: SaveDto): void;
  restart(): void;
  getViewData(): GameViewData;
  save(): void;
  download(): void;
  importSave(text: string): LoadResult;
}

export interface GameDependencies {
  readonly saveManager: SaveManager;
  readonly storage: StorageAdapter;
  readonly clock: Clock;
  readonly bundle: ContentBundle;
  readonly random: Random;
  readonly bus: EventBus;
  readonly downloadFile: (filename: string, text: string) => void;
  readonly initialState?: GameState;
  // Documented phase seams (shared-rules.md §2, application-and-ui.md §8).
  readonly resolve?: (raw: string) => Command;
  readonly check?: (command: Command, state: GameState) => readonly string[];
  readonly dispatch?: (
    command: Command,
    context: TurnContext,
  ) => readonly Effect[];
  readonly apply?: (effect: Effect) => readonly GameEvent[];
  readonly react?: (
    context: TurnContext,
    events: readonly GameEvent[],
  ) => readonly GameEvent[];
  readonly score?: ScoreTracker;
  readonly session?: Session;
  readonly clearViews?: () => void;
}

// Shared-rules.md §7: the port's current seed is the persisted PRNG state. A
// bare test fake omits both optional members and stays deterministic.
function adoptSeed(random: Random, state: GameState): void {
  if (typeof random.setSeed === 'function') random.setSeed(state.rngSeed);
}

function recordSeed(random: Random, state: GameState): void {
  const { seed } = random;
  if (seed !== undefined) (state as { rngSeed: number }).rngSeed = seed >>> 0;
}

const END_STATE_COMMANDS: ReadonlySet<Command['kind']> = new Set([
  'look',
  'examine',
  'inventory',
  'score',
  'help',
]);

export function menuLabel(prompt: string | undefined): string {
  if (prompt === undefined) return '';
  const stripped = prompt.replaceAll(/[()]/gu, '').trim();
  if (stripped.length <= 60) return stripped;
  const truncated = stripped.slice(0, 60);
  const lastSpace = truncated.lastIndexOf(' ');
  const cut = lastSpace > 0 ? lastSpace : truncated.length;
  return truncated.slice(0, cut) + '…';
}

export function createGame(dependencies: GameDependencies): Game {
  // The single fresh-state seam: every fresh start (including the fallback
  // below and the typed `restart` meta action) constructs state here only.
  const createFreshState = (): GameState => createInitial(dependencies.bundle);
  // The injected runtime state is the one live state object: injected appliers,
  // tracker and session already point at it, and every production system reads
  // and writes it. Restores still pass through createFromDto so the derived
  // score is rebuilt from progress.
  let state: GameState = dependencies.initialState ?? createFreshState();
  adoptSeed(dependencies.random, state);
  const isInjectedScore = dependencies.score !== undefined;
  const isInjectedSession = dependencies.session !== undefined;
  const isInjectedApply = dependencies.apply !== undefined;
  let score: ScoreTracker =
    dependencies.score ??
    createScoreTracker(state, { bundle: dependencies.bundle });
  let session: Session =
    dependencies.session ?? createSession(state, dependencies.bundle);
  const evaluator = createConditionEvaluator();
  const world = createWorld({
    bundle: dependencies.bundle,
    evaluator,
    random: dependencies.random,
  });
  let apply: (effect: Effect) => readonly GameEvent[] =
    dependencies.apply ??
    createEffectApplier(state, {
      random: dependencies.random,
      bundle: dependencies.bundle,
      world,
    }).apply;
  // The current suggestion is view state, not persisted game state. It comes
  // only from the NPC event stream; the panel never computes a prompt itself.
  let conversationPrompt: string | undefined;
  // Transient hint-view state: a new quiz attempt hides hints from the
  // previous attempt, and moving to a different room hides them until a fresh
  // hint-shown. Both are view-only; persisted HintStateDto records, hint
  // penalties, cooldown counters and quiz scoring are never touched.
  let isHintViewSuppressed = false;
  let isHintViewCleared = false;
  let hintViewRoomId: string | undefined;
  const ruleEngine = createRuleEngine({
    bundle: dependencies.bundle,
    evaluator,
    random: dependencies.random,
    world,
  });
  const check =
    dependencies.check ??
    ((command, current) => ruleEngine.check(command, current));
  const quizSystem = createQuizSystem({ bundle: dependencies.bundle });
  const dispatch =
    dependencies.dispatch ??
    ((command, context) => {
      // `answer` is the phase-3 quiz seam (application-and-ui.md §8). `hint`
      // emits nothing here: its delivery runs with the other phase-4 systems so
      // a puzzle solved in the same turn is reported before the hint.
      if (command.kind === 'answer') {
        return quizSystem.handle(command, context.state);
      }
      if (command.kind === 'hint') return [];
      const handler = getCommandHandler(command);
      return handler === undefined ? [] : handler(command, context);
    });

  // Phase 4 is composed per turn so each applier is bound to the live state,
  // including after save/load replaces it. All five systems are real: the hints
  // system delivers explicit requests here so a puzzle solved this turn is
  // reported before its hint.
  const productionReaction = (current: GameState): ComposedReaction => {
    const applier = createEffectApplier(current, {
      random: dependencies.random,
      bundle: dependencies.bundle,
      world,
    });
    return createComposedReaction({
      scheduler: createScheduler({ applier }),
      hazards: createHazardSystem({
        bundle: dependencies.bundle,
        evaluator,
        random: dependencies.random,
        applier,
      }),
      npcs: createDialogueSystem({
        bundle: dependencies.bundle,
        evaluator,
        random: dependencies.random,
        applier,
      }),
      puzzles: createPuzzleSystem({
        bundle: dependencies.bundle,
        evaluator,
        random: dependencies.random,
        applier,
      }),
      hints: createHintSystem({
        bundle: dependencies.bundle,
        evaluator,
        applier,
      }),
    });
  };

  const rebind = (): void => {
    if (!isInjectedScore) {
      score = createScoreTracker(state, { bundle: dependencies.bundle });
    }
    if (!isInjectedSession) {
      session = createSession(state, dependencies.bundle);
    }
    if (!isInjectedApply) {
      apply = createEffectApplier(state, {
        random: dependencies.random,
        bundle: dependencies.bundle,
        world,
      }).apply;
    }
  };

  // Private view-event bookkeeping for the single publish seam. This is not a
  // second event owner: EventBus publishes the batch it is given; submit()
  // filters only topic-completed notices for the transcript after observers
  // have seen the full batch.
  const observeViewEvent = (event: GameEvent): void => {
    switch (event.type) {
      case 'topic-suggested': {
        conversationPrompt = event.text;
        break;
      }
      case 'conversation-ended': {
        conversationPrompt = undefined;
        break;
      }
      case 'quiz-started': {
        isHintViewSuppressed = true;
        break;
      }
      case 'room-entered': {
        if (hintViewRoomId !== undefined && event.room.id !== hintViewRoomId) {
          isHintViewCleared = true;
        }
        break;
      }
      case 'hint-shown': {
        isHintViewSuppressed = false;
        isHintViewCleared = false;
        hintViewRoomId = state.player.position.roomId;
        break;
      }
    }
  };

  const publish = (events: readonly GameEvent[]): readonly GameEvent[] => {
    for (const event of events) observeViewEvent(event);
    dependencies.bus.publish(events);
    return events;
  };

  const replaceState = (
    next: GameState,
    shouldResetSession: boolean,
  ): readonly GameEvent[] => {
    state = next;
    adoptSeed(dependencies.random, state);
    conversationPrompt = undefined;
    // A restored state re-lists persisted hints, so the hint view stays
    // cleared until a fresh hint-shown (application-and-ui.md §7.2).
    isHintViewSuppressed = false;
    isHintViewCleared = true;
    hintViewRoomId = undefined;
    rebind();
    dependencies.clearViews?.();
    if (shouldResetSession) session.newGame();
    return initialBatch(state, dependencies.bundle, world);
  };

  const saveGame = (): void => {
    recordSeed(dependencies.random, state);
    // SaveManager takes a plain DTO: a freshly created runtime state carries a
    // toDto() method and a derived score getter, neither of which is data.
    dependencies.saveManager.save(createFromDto(state).toDto());
  };

  // Fresh starts share one save/publish sequence; callers supply the fresh
  // state so each call site goes through the single construction seam above.
  const startFresh = (fresh: GameState): readonly GameEvent[] => {
    const events = replaceState(fresh, true);
    saveGame();
    return publish(events);
  };

  const downloadGame = (): void => {
    recordSeed(dependencies.random, state);
    const text = JSON.stringify(dependencies.saveManager.buildDto(state));
    const filename = `compsciquest-save-${dependencies.clock.now().replaceAll(/[:.]/gu, '-')}.json`;
    dependencies.downloadFile(filename, text);
  };

  const importGame = (text: string): LoadResult => {
    const result = dependencies.saveManager.validate(text);
    if (result.ok) {
      state = dependencies.saveManager.restore(result.dto);
      adoptSeed(dependencies.random, state);
      conversationPrompt = undefined;
      isHintViewSuppressed = false;
      isHintViewCleared = true;
      hintViewRoomId = undefined;
      rebind();
      dependencies.clearViews?.();
    }
    return result;
  };

  const metaMessage = (text: string): readonly GameEvent[] =>
    publish([{ type: 'message', text }]);

  const loadMeta = (): readonly GameEvent[] => {
    const result = dependencies.saveManager.load();
    if (!result.ok) return metaMessage('No saved game could be loaded.');
    const batch = replaceState(
      dependencies.saveManager.restore(result.dto),
      false,
    );
    return publish([...batch, { type: 'message', text: 'Game loaded.' }]);
  };

  // Slot meta actions (application-and-ui.md §4.1): the manual save writes
  // only its slot key; a slot load validates, restores and writes no key.
  const saveSlotMeta = (slot: number): readonly GameEvent[] => {
    recordSeed(dependencies.random, state);
    dependencies.saveManager.saveSlot(
      'manual',
      slot,
      createFromDto(state).toDto(),
    );
    return metaMessage(`Game saved to slot ${slot}.`);
  };

  const loadSlotMeta = (bank: SlotBank, slot: number): readonly GameEvent[] => {
    const result = dependencies.saveManager.loadSlot(bank, slot);
    if (!result.ok) {
      const isEmpty = dependencies.saveManager
        .slotSummaries()
        .some(
          (summary) =>
            summary.bank === bank &&
            summary.number === slot &&
            summary.status === 'empty',
        );
      return metaMessage(
        isEmpty
          ? `No saved game in slot ${slot}.`
          : 'That slot could not be loaded.',
      );
    }
    const batch = replaceState(
      dependencies.saveManager.restore(result.dto),
      false,
    );
    return publish([
      ...batch,
      { type: 'message', text: `Game loaded from slot ${slot}.` },
    ]);
  };

  const importMeta = (text: string): readonly GameEvent[] => {
    const result = importGame(text);
    return metaMessage(
      result.ok ? 'Game imported.' : 'That save could not be imported.',
    );
  };

  const performMeta = (meta: MetaAction): readonly GameEvent[] => {
    switch (meta.kind) {
      case 'save': {
        saveGame();
        return metaMessage('Game saved.');
      }
      case 'save-slot': {
        return saveSlotMeta(meta.slot);
      }
      case 'load': {
        return loadMeta();
      }
      case 'load-slot': {
        return loadSlotMeta(meta.bank, meta.slot);
      }
      case 'download': {
        downloadGame();
        return metaMessage('Save downloaded.');
      }
      case 'import': {
        return importMeta(meta.text);
      }
      case 'restart': {
        return startFresh(createFreshState());
      }
    }
  };

  const applyAll = (effects: readonly Effect[], events: GameEvent[]): void => {
    for (const effect of effects) {
      for (const event of apply(effect)) {
        events.push(event);
      }
    }
  };

  const runTurn = (
    command: Command,
    context: TurnContext,
  ): readonly GameEvent[] => {
    const events: GameEvent[] = [];
    const violations = check(command, context.state);
    if (violations.length > 0) {
      for (const text of violations) {
        events.push({ type: 'message', text });
      }
      return events;
    }
    applyAll(dispatch(command, context), events);

    // Phase 4: one reaction pass, plus one extra when a reaction produces a
    // state-changing event that can enable another rule. A third pass is never
    // allowed (shared-rules.md §2). Systems return events; Game owns the
    // buffer and the single publication.
    // Compose the five phase-4 systems once per turn: both allowed passes must
    // reuse the same instances so once-per-turn guards stay intact. The
    // injected seam remains a single supplied function.
    const react = dependencies.react ?? productionReaction(context.state);
    const firstPass = react(context, events);
    events.push(...firstPass);
    if (firstPass.some((event) => event.type !== 'message')) {
      events.push(...react(context, events));
    }
    return events;
  };

  return {
    submit(raw: string): readonly GameEvent[] {
      const meta = metaActionOf(raw);
      if (meta !== undefined) return performMeta(meta);

      const command =
        dependencies.resolve?.(raw) ??
        resolveGameCommand(raw, state, dependencies.bundle);
      if (state.status !== 'playing' && !END_STATE_COMMANDS.has(command.kind)) {
        return publish([
          {
            type: 'message',
            text: 'The adventure is over. Start a new game.',
          },
        ]);
      }

      const seenTopics = new Set(
        state.progress.flatMap((progress) => progress.completedTopics),
      );
      // Area arrival comparison starts from the state before the turn
      // (storage-schema.md section 11).
      const { worldId, areaId } = state.player.position;
      (state as { turn: number }).turn += 1;
      const context: TurnContext = {
        turn: state.turn,
        state,
        bundle: dependencies.bundle,
        random: dependencies.random,
        command,
        world,
      };
      const events = runTurn(command, context);
      recordSeed(dependencies.random, state);
      const observed = session.observe(score.observe(events));
      // Only the transcript is filtered; observers saw the full batch.
      const published = observed.filter((event) => {
        if (event.type !== 'topic-completed') return true;
        const isRepeat = seenTopics.has(event.topicId);
        seenTopics.add(event.topicId);
        return !isRepeat;
      });
      // Autosave the final, post-observer state through the single save seam.
      saveGame();
      const { worldId: finalWorldId, areaId: finalAreaId } =
        state.player.position;
      if (finalWorldId !== worldId || finalAreaId !== areaId) {
        dependencies.saveManager.saveSlot(
          'auto',
          1,
          createFromDto(state).toDto(),
        );
      }
      return publish(published);
    },
    newGame(): void {
      startFresh(createFreshState());
    },
    continueGame(dto: SaveDto): void {
      publish(replaceState(dependencies.saveManager.restore(dto), false));
    },
    restart(): void {
      startFresh(createFreshState());
    },
    getViewData(): GameViewData {
      // The runtime session is the only conversation source. Actor states keep
      // authored presentation and cannot resurrect a stale menu after a load.
      const actorId = conversationOf(state)?.actorId;
      const actor =
        actorId === undefined
          ? undefined
          : dependencies.bundle.actors.getById(actorId);
      const topics =
        actorId === undefined
          ? []
          : activeTopicsFor(dependencies.bundle, state, actorId);
      const activeQuiz = quizView(state, dependencies.bundle);
      const roomName = dependencies.bundle.rooms.getById(
        state.player.position.roomId,
      )?.title;
      // While a quiz runs a bare number is read as an answer, so the numbered
      // conversation menu is hidden. The talking chrome and quiz view stay.
      const conversation =
        actorId === undefined
          ? undefined
          : {
              actorId,
              actorName: displayNameOf(
                actor,
                actor?.aliases[0]?.name ?? actorId,
              ),
              ...(conversationPrompt && { prompt: conversationPrompt }),
              options:
                state.quiz.activeQuizId === undefined
                  ? topics.map((topic, index) => ({
                      index: index + 1,
                      label: menuLabel(topic.prompt),
                    }))
                  : [],
            };
      return {
        status: state.status,
        position: state.player.position,
        ...(roomName !== undefined && { roomName }),
        turn: state.turn,
        lives: state.player.lives,
        score: state.score,
        areas: areaViews(state, dependencies.bundle),
        ...(activeQuiz && { activeQuiz }),
        ...(conversation && { conversation }),
        hints:
          isHintViewSuppressed || isHintViewCleared
            ? []
            : hintViews(state, dependencies.bundle),
        ducksCollected: collectionTally.collected(state, dependencies.bundle),
        ducksTotal: collectionTally.total(dependencies.bundle),
        slots: dependencies.saveManager.slotSummaries(),
        commandReference: commandReferenceView(state, dependencies.bundle, {
          ...(actorId !== undefined && { conversationActorId: actorId }),
          quizActive: state.quiz.activeQuizId !== undefined,
        }),
      };
    },
    save(): void {
      saveGame();
    },
    download(): void {
      downloadGame();
    },
    importSave(text: string): LoadResult {
      const result = importGame(text);
      if (result.ok) {
        // A restore emits the restored room before its single confirmation,
        // just like the other meta actions that replace state (§4.1).
        const batch = initialBatch(state, dependencies.bundle, world);
        publish([...batch, { type: 'message', text: 'Game imported.' }]);
      } else {
        publish([
          { type: 'message', text: 'That save could not be imported.' },
        ]);
      }
      return result;
    },
  };
}
