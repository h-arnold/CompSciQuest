// Slot test fixtures. Keys are canonical in storage-schema.md §2; the typed
// seam mirrors the SaveManager slot API promised by §10. No real storage, clock
// or random source is used anywhere in this folder.
import type { LoadResult } from '../../src/application/SaveDto';
import type {
  SaveManager,
  SlotBank,
  SlotSummary,
} from '../../src/application/SaveManager';
import type { GameStateDto } from '../../src/core/GameState';
import type { Random } from '../../src/core/Random';
import {
  FixedClock,
  MemoryStorage,
  type SaveManagerDependencies,
  loadSaveManager,
  makeBundle,
} from './persistence';

export const manualKey = (slot: number): string =>
  `compsciquest:slot:v1:manual:${slot}`;
export const autoKey = (slot: number): string =>
  `compsciquest:slot:v1:auto:${slot}`;
export const CURSOR_KEY = 'compsciquest:slot:v1:auto:cursor';

// The three slot DTO types are owned by src/application/SaveManager.ts. The
// fixture re-exports them so existing imports from this path keep working.
export type {
  SlotBank,
  SlotStatus,
  SlotSummary,
} from '../../src/application/SaveManager';

// The local interface types the loadSlotsManager cast and the no op stubs.
export interface SlotsSaveManager extends SaveManager {
  saveSlot(bank: SlotBank, slot: number, state: GameStateDto): void;
  loadSlot(bank: SlotBank, slot: number): LoadResult;
  slotSummaries(): readonly SlotSummary[];
}

// Structural scaffolding for the hand built SaveManager fakes in tests/**. The
// stubs keep those fakes assignable to the slot API and leave every existing
// assertion untouched.
export const FAILED_SLOT_LOAD: LoadResult = {
  ok: false,
  reason: 'invalid-json',
};

export const EMPTY_SLOT_SUMMARIES: readonly SlotSummary[] = [];

function ignoreSlotWrite(): void {
  // Intentionally empty.
}

export const noOpSlotStubs: Pick<
  SlotsSaveManager,
  'saveSlot' | 'loadSlot' | 'slotSummaries'
> = {
  saveSlot: ignoreSlotWrite,
  loadSlot: () => FAILED_SLOT_LOAD,
  slotSummaries: () => EMPTY_SLOT_SUMMARIES,
};

export function slotDependencies(
  storage: MemoryStorage = new MemoryStorage(),
  clock: FixedClock = new FixedClock(),
  bundle = makeBundle(),
): SaveManagerDependencies {
  return { storage, clock, bundle };
}

export async function loadSlotsManager(
  dependencies: SaveManagerDependencies,
): Promise<SlotsSaveManager> {
  const manager = await loadSaveManager(dependencies);
  return manager as SlotsSaveManager;
}

export function storedManualEnvelope(
  storage: MemoryStorage,
  slot: number,
): unknown {
  return JSON.parse(storage.read(manualKey(slot)) ?? 'null') as unknown;
}

export function storedAutoEnvelope(
  storage: MemoryStorage,
  slot: number,
): unknown {
  return JSON.parse(storage.read(autoKey(slot)) ?? 'null') as unknown;
}

// Deterministic and seed driven without pinning the production LCG constants.
// Two instances given the same seed always yield the same drawn sequence.
export class SequenceRandom implements Random {
  private value: number;

  constructor(seed: number) {
    this.value = seed >>> 0;
  }

  get seed(): number {
    return this.value;
  }

  setSeed(seed: number): void {
    this.value = seed >>> 0;
  }

  nextInt(maxExclusive: number): number {
    const drawn = this.value % maxExclusive;
    this.value = (this.value + 1) >>> 0;
    return drawn;
  }
}
