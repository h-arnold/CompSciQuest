// Shared in-memory harness for slot behaviour at the Game façade. Every
// collaborator is injected; no real storage, clock, random source or DOM is
// used (architecture.md §9, storage-schema.md §10 to §12).
import type { Game } from '../../src/application/Game';
import type { GameViewData } from '../../src/application/GameViewData';
import type { LoadResult, SaveDto } from '../../src/application/SaveDto';
import type {
  SaveManager,
  SlotBank,
  SlotSummary,
} from '../../src/application/SaveManager';
import type { GameState, GameStateDto } from '../../src/core/GameState';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { Session } from '../../src/core/lifecycle/Session';
import type { ScoreTracker } from '../../src/core/scoring/ScoreTracker';
import type { Position } from '../../src/types/domain';
import {
  FIXED_ISO,
  SEED,
  loadSaveManager,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
  MemoryStorage,
} from './persistence';
import {
  loadGameWithPhases,
  makeTurnDependencies,
  MemoryBus,
  phaseFakes,
  type TurnGameDependencies,
} from './turn';
import { SequenceRandom } from './slots';

export const START: Position = {
  worldId: 'world-stub',
  areaId: 'area-stub',
  roomId: 'room-stub-start',
};
export const ROTATED_SEED = 987_654_321;

export interface SaveSnapshot {
  readonly dto: GameStateDto;
  readonly trace: readonly string[];
}

export interface SlotWrite {
  readonly bank: SlotBank;
  readonly slot: number;
  readonly dto: GameStateDto;
  readonly trace: readonly string[];
}

export interface SlotLoad {
  readonly bank: SlotBank;
  readonly slot: number;
  readonly trace: readonly string[];
}

// Delegates every real operation to the canonical SaveManager, so storage
// effects are genuine, while recording the exact DTO, bank and number handed
// to each seam at the moment it is called.
export class RecordingSaveManager implements SaveManager {
  private readonly inner: SaveManager;
  private readonly trace: readonly string[];
  readonly saves: SaveSnapshot[] = [];
  readonly slotWrites: SlotWrite[] = [];
  readonly slotLoads: SlotLoad[] = [];

  constructor(inner: SaveManager, trace: readonly string[]) {
    this.inner = inner;
    this.trace = trace;
  }

  buildDto(state: GameStateDto): SaveDto {
    return this.inner.buildDto(state);
  }

  save(state: GameStateDto): void {
    this.saves.push({ dto: structuredClone(state), trace: [...this.trace] });
    this.inner.save(state);
  }

  load(): LoadResult {
    return this.inner.load();
  }

  validate(text: string): LoadResult {
    return this.inner.validate(text);
  }

  restore(dto: SaveDto): GameState {
    return this.inner.restore(dto);
  }

  saveSlot(bank: SlotBank, slot: number, state: GameStateDto): void {
    this.slotWrites.push({
      bank,
      slot,
      dto: structuredClone(state),
      trace: [...this.trace],
    });
    this.inner.saveSlot(bank, slot, state);
  }

  loadSlot(bank: SlotBank, slot: number): LoadResult {
    this.slotLoads.push({ bank, slot, trace: [...this.trace] });
    return this.inner.loadSlot(bank, slot);
  }

  slotSummaries(): readonly SlotSummary[] {
    return this.inner.slotSummaries();
  }
}

export function makeState(
  options: {
    readonly turn?: number;
    readonly status?: 'playing' | 'won' | 'lost';
    readonly position?: Position;
  } = {},
): GameState {
  const base = makeStateDto();
  return makeRuntimeState({
    ...base,
    turn: options.turn ?? 0,
    status: options.status ?? 'playing',
    player: { ...base.player, position: options.position ?? START },
  });
}

export function moveTo(state: GameState, position: Position): void {
  Object.assign(state.player, { position });
}

export function movingDispatch(
  calls: string[],
  positionOf: () => Position,
): NonNullable<TurnGameDependencies['dispatch']> {
  return (_command, context) => {
    calls.push('execute');
    moveTo(context.state, positionOf());
    return [{ kind: 'message', text: 'moved' }];
  };
}

export function messageTexts(events: readonly GameEvent[]): readonly string[] {
  return events.flatMap((event) =>
    event.type === 'message' ? [event.text] : [],
  );
}

export function hasEndEvent(events: readonly GameEvent[]): boolean {
  return events.some(
    (event) => event.type === 'game-won' || event.type === 'game-over',
  );
}

export interface Setup {
  readonly game: Game;
  readonly state: GameState;
  readonly storage: MemoryStorage;
  readonly recorder: RecordingSaveManager;
  readonly bus: MemoryBus;
  readonly calls: string[];
  readonly random: SequenceRandom;
}

export async function makeSetup(
  options: {
    readonly state?: GameState;
    readonly storageEntries?: Readonly<Record<string, string>>;
    readonly calls?: string[];
    readonly phases?: Partial<TurnGameDependencies>;
    readonly score?: ScoreTracker;
    readonly session?: Session;
  } = {},
): Promise<Setup> {
  const calls = options.calls ?? [];
  const storage = new MemoryStorage(options.storageEntries ?? {});
  const clock = { now: () => FIXED_ISO };
  const bundle = makeBundle();
  const inner = await loadSaveManager({ storage, clock, bundle });
  const recorder = new RecordingSaveManager(inner, calls);
  const state = options.state ?? makeState();
  const bus = new MemoryBus(calls);
  const random = new SequenceRandom(SEED);
  const dependencies: TurnGameDependencies = makeTurnDependencies(calls, {
    ...phaseFakes(calls),
    initialState: state,
    saveManager: recorder,
    storage,
    clock,
    bundle,
    random,
    bus,
    ...options.phases,
    ...(options.score && { score: options.score }),
    ...(options.session && { session: options.session }),
  });
  const game = await loadGameWithPhases(dependencies);
  return { game, state, storage, recorder, bus, calls, random };
}

export function changedKeys(
  before: Readonly<Record<string, string>>,
  storage: MemoryStorage,
): readonly string[] {
  const after = storage.snapshot();
  return Object.keys(after).filter((key) => after[key] !== before[key]);
}

// The slots field is optional on GameViewData until the façade supplies it.
export function viewSlots(game: Game): readonly SlotSummary[] | undefined {
  const view = game.getViewData() as GameViewData & {
    readonly slots?: readonly SlotSummary[];
  };
  return view.slots;
}
