// Canonical API contract from storage-schema.md §10 (interface plus runtime
// factory). The factory keeps storage, clock and catalogues injectable.
import type { ContentBundle } from '../content/ContentBundle';
import { flagsSetBy } from '../core/commands/TopicFlags';
import { createFromDto } from '../core/GameState';
import type { GameState, GameStateDto } from '../core/GameState';
import { isWon } from '../core/lifecycle/Session';
import type { SessionStatus } from '../core/SessionStatus';
import type { StorageAdapter } from '../storage/StorageAdapter';
import type { Position } from '../types/domain';
import type { Clock } from './Clock';
import type { QuarantineDto } from './QuarantineDto';
import { saveDirectiveFields } from './saveDirective';
import type { LoadFailureReason, LoadResult, SaveDto } from './SaveDto';
import { SCHEMA_VERSION } from './schema';

export const SAVE_KEY = 'compsciquest:save:v1';
export const QUARANTINE_KEY = 'compsciquest:save:v1:corrupt';
const SLOT_KEY_ROOT = 'compsciquest:slot:v1';
export const CURSOR_KEY = `${SLOT_KEY_ROOT}:auto:cursor`;
const FIRST_SLOT = 1;
const LAST_SLOT = 5;
const SLOT_BANKS = ['manual', 'auto'] as const;
// The unified fixture state pair (storage-schema.md §3.3, §8.1). Every key
// under these prefixes must name a declared item; older prefixes are ignored.
const LOCK_FLAG_PREFIXES = ['open:', 'unlocked:'] as const;
const ENTITY_RECORD_KEYS = [
  'rooms',
  'npcs',
  'hazards',
  'puzzles',
  'hints',
] as const;
const PUZZLE_PHASES = new Set(['unsolved', 'active', 'solved']);
const SESSION_STATUSES = new Set(['playing', 'won', 'lost']);

export interface SaveManagerDependencies {
  readonly storage: StorageAdapter;
  readonly clock: Clock;
  readonly bundle: ContentBundle;
}

// Slot contracts from storage-schema.md §2 and §10.
export type SlotBank = 'manual' | 'auto';
export type SlotStatus = 'empty' | 'valid' | 'invalid';

export interface SlotSummary {
  readonly bank: SlotBank;
  readonly number: number;
  readonly status: SlotStatus;
  readonly savedAt?: string;
  readonly position?: Position;
  readonly turn?: number;
}

export interface SaveManager {
  buildDto(state: GameStateDto): SaveDto;
  save(state: GameStateDto): void;
  load(): LoadResult;
  validate(text: string): LoadResult;
  restore(dto: SaveDto): GameState;
  saveSlot(bank: SlotBank, slot: number, state: GameStateDto): void;
  loadSlot(bank: SlotBank, slot: number): LoadResult;
  slotSummaries(): readonly SlotSummary[];
}

export function slotKey(bank: SlotBank, slot: number): string {
  return `${SLOT_KEY_ROOT}:${bank}:${slot}`;
}

function assertSlotNumber(slot: number): void {
  if (!Number.isSafeInteger(slot) || slot < FIRST_SLOT || slot > LAST_SLOT) {
    throw new RangeError('Slot must be an integer from 1 to 5');
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function valuesOf(value: unknown): readonly unknown[] {
  return isRecord(value) ? Object.values(value) : [];
}

function isStringArray(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) && value.every((entry) => typeof entry === 'string')
  );
}

function isNumberArray(value: unknown): value is readonly number[] {
  return (
    Array.isArray(value) && value.every((entry) => typeof entry === 'number')
  );
}

function isNumberRecord(
  value: unknown,
): value is Readonly<Record<string, number>> {
  return (
    isRecord(value) &&
    Object.values(value).every((entry) => typeof entry === 'number')
  );
}

function isBooleanRecord(
  value: unknown,
): value is Readonly<Record<string, boolean>> {
  return (
    isRecord(value) &&
    Object.values(value).every((entry) => typeof entry === 'boolean')
  );
}

function isStringArrayRecord(
  value: unknown,
): value is Readonly<Record<string, readonly string[]>> {
  return isRecord(value) && Object.values(value).every(isStringArray);
}

function hasValidPlayer(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const position = value['position'];
  return (
    isRecord(position) &&
    typeof position['worldId'] === 'string' &&
    typeof position['areaId'] === 'string' &&
    typeof position['roomId'] === 'string' &&
    isStringArray(value['inventory']) &&
    typeof value['lives'] === 'number'
  );
}

function hasOptionalNumber(
  value: Record<string, unknown>,
  key: string,
): boolean {
  const candidate = value[key];
  return candidate === undefined || typeof candidate === 'number';
}

function hasValidNpcs(value: unknown): boolean {
  return valuesOf(value).every(
    (npc) =>
      isRecord(npc) &&
      typeof npc['stateId'] === 'string' &&
      isStringArray(npc['knownTopics']) &&
      isStringArray(npc['inventory']) &&
      isNumberRecord(npc['topicUses']) &&
      (npc['activeNodeId'] === undefined ||
        typeof npc['activeNodeId'] === 'string'),
  );
}

function hasValidHazards(value: unknown): boolean {
  return valuesOf(value).every(
    (hazard) =>
      isRecord(hazard) &&
      typeof hazard['timesFired'] === 'number' &&
      hasOptionalNumber(hazard, 'lastFiredTurn'),
  );
}

function hasValidPuzzles(value: unknown): boolean {
  return valuesOf(value).every(
    (puzzle) => isRecord(puzzle) && PUZZLE_PHASES.has(String(puzzle['phase'])),
  );
}

function hasValidHints(value: unknown): boolean {
  return valuesOf(value).every(
    (hint) =>
      isRecord(hint) &&
      isNumberArray(hint['levelsShown']) &&
      hasOptionalNumber(hint, 'lastShownTurn'),
  );
}

function hasValidProgress(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.every(
      (entry) =>
        isRecord(entry) &&
        typeof entry['worldId'] === 'string' &&
        typeof entry['areaId'] === 'string' &&
        isStringArray(entry['visitedRooms']) &&
        isStringArray(entry['completedTopics']) &&
        typeof entry['earnedScore'] === 'number' &&
        typeof entry['maxScore'] === 'number',
    )
  );
}

function hasValidSchedule(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.every(
      (event) =>
        isRecord(event) &&
        typeof event['id'] === 'string' &&
        ['fuse', 'daemon'].includes(String(event['kind'])) &&
        typeof event['remainingTurns'] === 'number' &&
        hasOptionalNumber(event, 'repeatEveryTurns') &&
        isRecord(event['effect']),
    )
  );
}

function hasValidQuiz(value: unknown): boolean {
  return (
    isRecord(value) &&
    isStringArray(value['questionIds']) &&
    typeof value['index'] === 'number' &&
    typeof value['correctCount'] === 'number' &&
    isNumberArray(value['answers']) &&
    (value['activeQuizId'] === undefined ||
      typeof value['activeQuizId'] === 'string')
  );
}

function hasValidShape(value: unknown): value is GameStateDto {
  return (
    isRecord(value) &&
    hasValidPlayer(value['player']) &&
    ENTITY_RECORD_KEYS.every((key) => isRecord(value[key])) &&
    valuesOf(value['rooms']).every(
      (room) => isRecord(room) && isStringArray(room['inventory']),
    ) &&
    hasValidNpcs(value['npcs']) &&
    hasValidHazards(value['hazards']) &&
    hasValidPuzzles(value['puzzles']) &&
    hasValidHints(value['hints']) &&
    hasValidQuiz(value['quiz']) &&
    isNumberRecord(value['quizAttempts']) &&
    isBooleanRecord(value['flags']) &&
    // Additive v1 field: absent is the default, and a present record must be
    // item ID -> string array (storage-schema.md §8.1).
    (value['claimedGroupTakes'] === undefined ||
      isStringArrayRecord(value['claimedGroupTakes'])) &&
    isNumberRecord(value['counters']) &&
    hasValidProgress(value['progress']) &&
    typeof value['turn'] === 'number' &&
    typeof value['rngSeed'] === 'number' &&
    SESSION_STATUSES.has(String(value['status'])) &&
    hasValidSchedule(value['schedule'])
  );
}

function hasUniqueItemOwnership(state: GameStateDto): boolean {
  const owners = new Set<string>();
  const isNewOwner = (itemId: string): boolean => {
    if (owners.has(itemId)) return false;
    owners.add(itemId);
    return true;
  };
  const inventories: readonly (readonly string[])[] = [
    state.player.inventory,
    ...Object.values(state.npcs).map((npc) => npc.inventory),
    ...Object.values(state.rooms).map((room) => room.inventory),
  ];
  return inventories.every((inventory) =>
    inventory.every((id) => isNewOwner(id)),
  );
}

function hasUniqueProgress(state: GameStateDto): boolean {
  const seen = new Set<string>();
  for (const entry of state.progress) {
    const key = JSON.stringify([entry.worldId, entry.areaId]);
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}

function haveExistingIds(
  ids: readonly string[],
  getById: (id: string) => unknown,
): boolean {
  return ids.every((id) => getById(id) !== undefined);
}

function hasValidPositionReferences(
  state: GameStateDto,
  bundle: ContentBundle,
): boolean {
  const { position } = state.player;
  return (
    bundle.worlds.getById(position.worldId) !== undefined &&
    bundle.areas.getById(position.areaId) !== undefined &&
    bundle.rooms.getById(position.roomId) !== undefined &&
    haveExistingIds(state.player.inventory, (id) => bundle.items.getById(id)) &&
    // transfer-item keys a fixture-held inventory by the fixture's item ID
    // (EffectApplier), so a valid room-state owner is a declared room or item.
    haveExistingIds(
      Object.keys(state.rooms),
      (id) => bundle.rooms.getById(id) ?? bundle.items.getById(id),
    ) &&
    haveExistingIds(Object.keys(state.npcs), (id) =>
      bundle.actors.getById(id),
    ) &&
    Object.values(state.npcs).every((npc) =>
      haveExistingIds(npc.inventory, (id) => bundle.items.getById(id)),
    ) &&
    Object.values(state.rooms).every((room) =>
      haveExistingIds(room.inventory, (id) => bundle.items.getById(id)),
    )
  );
}

function hasValidQuizReferences(
  state: GameStateDto,
  bundle: ContentBundle,
): boolean {
  const quizId = state.quiz.activeQuizId;
  const isValidActiveQuiz =
    quizId === undefined || bundle.quizzes.getById(quizId) !== undefined;
  return (
    haveExistingIds(Object.keys(state.quizAttempts), (id) =>
      bundle.quizzes.getById(id),
    ) &&
    isValidActiveQuiz &&
    haveExistingIds(state.quiz.questionIds, (id) =>
      bundle.questions.getById(id),
    )
  );
}

function hasValidProgressReferences(
  state: GameStateDto,
  bundle: ContentBundle,
): boolean {
  return state.progress.every(
    (entry) =>
      bundle.worlds.getById(entry.worldId) !== undefined &&
      bundle.areas.getById(entry.areaId) !== undefined &&
      haveExistingIds(entry.completedTopics, (id) =>
        bundle.specTopics.getById(id),
      ) &&
      haveExistingIds(entry.visitedRooms, (id) => bundle.rooms.getById(id)),
  );
}

// The unified open/unlock pair is validated symmetrically: each key under
// either prefix carries a non-empty item ID that the bundle declares. Old
// door/container prefixes are unknown extra flags and stay unvalidated
// (storage-schema.md §8.1; unified-locking §8 has no shim).
function hasValidFlagReferences(
  state: GameStateDto,
  bundle: ContentBundle,
): boolean {
  return Object.keys(state.flags).every((flag) => {
    const prefix = LOCK_FLAG_PREFIXES.find((candidate) =>
      flag.startsWith(candidate),
    );
    if (prefix === undefined) return true;
    const itemId = flag.slice(prefix.length);
    return itemId.length > 0 && bundle.items.getById(itemId) !== undefined;
  });
}

function hasValidEntityRecordReferences(
  state: GameStateDto,
  bundle: ContentBundle,
): boolean {
  return (
    haveExistingIds(Object.keys(state.hazards), (id) =>
      bundle.hazards.getById(id),
    ) &&
    haveExistingIds(Object.keys(state.puzzles), (id) =>
      bundle.puzzles.getById(id),
    ) &&
    haveExistingIds(Object.keys(state.hints), (id) => bundle.hints.getById(id))
  );
}

function hasValidReferences(
  state: GameStateDto,
  bundle: ContentBundle,
): boolean {
  return (
    hasValidPositionReferences(state, bundle) &&
    hasValidQuizReferences(state, bundle) &&
    hasValidProgressReferences(state, bundle) &&
    hasValidEntityRecordReferences(state, bundle) &&
    hasValidFlagReferences(state, bundle) &&
    hasUniqueProgress(state) &&
    hasUniqueItemOwnership(state)
  );
}

// Restore cannot observe the events that passed a quiz, so a recorded attempt
// without its `quiz-passed` flag means the player has not won yet. A save with
// no attempts and every covered topic complete is a completed authored run.
function hasUnpassedQuizAttempt(state: GameState): boolean {
  return Object.entries(state.quizAttempts).some(
    ([quizId, attempts]) =>
      attempts > 0 && state.flags[`quiz-passed:${quizId}`] !== true,
  );
}

function refreshMaxima(
  state: GameStateDto,
  bundle: ContentBundle,
): GameStateDto {
  const progress = state.progress.map((entry) => {
    const topics = bundle.specTopics.getByAreaId(entry.worldId, entry.areaId);
    if (topics.length === 0) return entry;
    const maxScore = topics.reduce((total, topic) => total + topic.maxScore, 0);
    return { ...entry, maxScore };
  });
  return { ...state, progress };
}

// A save written before the claim record existed carries only the group flag.
// The flag cannot say which item claimed, so every targetedTakes row whose
// set-flag effects are already true is recorded for its room. This is the
// legacy-save default and may widen the retake exception to a sibling sharing
// the flag in that save, which is accepted. A present record is authoritative
// and is never merged with a derived one (storage-schema.md §7).
function repairClaimedGroupTakes(
  state: GameStateDto,
  bundle: ContentBundle,
): GameStateDto {
  if (state.claimedGroupTakes !== undefined) return state;
  const claims: Record<string, string[]> = {};
  for (const item of bundle.items.all) {
    const rows = item.targetedTakes ?? [];
    for (const row of rows) {
      const claimed = flagsSetBy(row.effects).some(
        (flag) => state.flags[flag] === true,
      );
      if (!claimed) continue;
      const rooms = claims[item.id] ?? [];
      if (!rooms.includes(row.roomId)) rooms.push(row.roomId);
      claims[item.id] = rooms;
    }
  }
  return Object.keys(claims).length === 0
    ? state
    : { ...state, claimedGroupTakes: claims };
}

export function createSaveManager(
  dependencies: SaveManagerDependencies,
): SaveManager {
  const buildDto = (state: GameStateDto): SaveDto => ({
    version: SCHEMA_VERSION,
    savedAt: dependencies.clock.now(),
    // The core factory strips derived fields such as score from the envelope.
    state: createFromDto(state).toDto(),
    ...saveDirectiveFields(),
  });

  const validate = (text: string): LoadResult => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      return { ok: false, reason: 'invalid-json' };
    }
    if (!isRecord(parsed)) return { ok: false, reason: 'invalid-shape' };
    const version = parsed['version'];
    if (typeof version !== 'number')
      return { ok: false, reason: 'invalid-shape' };
    if (version < SCHEMA_VERSION) return { ok: false, reason: 'wrong-version' };
    if (version > SCHEMA_VERSION) return { ok: false, reason: 'newer-version' };
    if (
      typeof parsed['savedAt'] !== 'string' ||
      !hasValidShape(parsed['state'])
    ) {
      return { ok: false, reason: 'invalid-shape' };
    }
    const state = parsed['state'];
    if (!hasValidReferences(state, dependencies.bundle)) {
      return { ok: false, reason: 'invalid-content' };
    }
    return {
      ok: true,
      dto: {
        version: SCHEMA_VERSION,
        savedAt: parsed['savedAt'],
        state,
        ...saveDirectiveFields(),
      },
    };
  };

  const quarantine = (raw: string, reason: LoadFailureReason): void => {
    if (dependencies.storage.read(QUARANTINE_KEY) !== null) return;
    const record: QuarantineDto = {
      quarantinedAt: dependencies.clock.now(),
      reason,
      raw,
    };
    dependencies.storage.write(QUARANTINE_KEY, JSON.stringify(record));
  };

  const nextAutoSlot = (): number => {
    const raw = dependencies.storage.read(CURSOR_KEY);
    const candidate = raw === null ? FIRST_SLOT : Number(raw);
    const position =
      Number.isSafeInteger(candidate) &&
      candidate >= FIRST_SLOT &&
      candidate <= LAST_SLOT
        ? candidate
        : FIRST_SLOT;
    const following = position === LAST_SLOT ? FIRST_SLOT : position + 1;
    dependencies.storage.write(CURSOR_KEY, String(following));
    return position;
  };

  const slotSummaries = (): readonly SlotSummary[] => {
    const summaries: SlotSummary[] = [];
    for (const bank of SLOT_BANKS) {
      for (let number = FIRST_SLOT; number <= LAST_SLOT; number += 1) {
        const raw = dependencies.storage.read(slotKey(bank, number));
        if (raw === null) {
          summaries.push({ bank, number, status: 'empty' });
          continue;
        }
        const result = validate(raw);
        if (!result.ok) {
          summaries.push({ bank, number, status: 'invalid' });
          continue;
        }
        summaries.push({
          bank,
          number,
          status: 'valid',
          savedAt: result.dto.savedAt,
          position: result.dto.state.player.position,
          turn: result.dto.state.turn,
        });
      }
    }
    return summaries;
  };

  return {
    buildDto,
    save(state: GameStateDto): void {
      dependencies.storage.write(SAVE_KEY, JSON.stringify(buildDto(state)));
    },
    load(): LoadResult {
      const raw = dependencies.storage.read(SAVE_KEY);
      if (raw === null) return { ok: false, reason: 'invalid-json' };
      const result = validate(raw);
      if (!result.ok) quarantine(raw, result.reason);
      return result;
    },
    validate,
    saveSlot(bank: SlotBank, slot: number, state: GameStateDto): void {
      assertSlotNumber(slot);
      const position = bank === 'auto' ? nextAutoSlot() : slot;
      dependencies.storage.write(
        slotKey(bank, position),
        JSON.stringify(buildDto(state)),
      );
    },
    loadSlot(bank: SlotBank, slot: number): LoadResult {
      assertSlotNumber(slot);
      const raw = dependencies.storage.read(slotKey(bank, slot));
      return raw === null
        ? { ok: false, reason: 'invalid-json' }
        : validate(raw);
    },
    slotSummaries,
    restore(dto: SaveDto): GameState {
      // Play mutates the runtime's entity and inventory records in place, so
      // the runtime must not alias the caller's DTO: a kept or re-restored
      // save reads the same snapshot (storage-schema.md §7).
      const state = structuredClone(dto.state);
      const restored = createFromDto(
        repairClaimedGroupTakes(
          refreshMaxima(state, dependencies.bundle),
          dependencies.bundle,
        ),
      );
      // Restore derives an already-satisfied win without announcing it; a save
      // that recorded an end state keeps that status (storage-schema.md §7).
      if (
        restored.status === 'playing' &&
        !hasUnpassedQuizAttempt(restored) &&
        isWon(restored, dependencies.bundle)
      ) {
        (restored as { status: SessionStatus }).status = 'won';
      }
      return restored;
    },
  };
}
