// Canonical persisted shape from storage-schema.md §3.1; sub-DTOs from §3.2.
import type { ContentBundle } from '../content/ContentBundle';
import { loadContent } from '../content/index';
import type { Position } from '../types/domain';
import type { AreaProgress } from './AreaProgress';
import type { HazardStateDto } from './HazardStateDto';
import type { HintStateDto } from './HintStateDto';
import type { NpcStateDto } from './NpcStateDto';
import type { PuzzleStateDto } from './PuzzleStateDto';
import type { QuizStateDto } from './QuizStateDto';
import type { RoomStateDto } from './RoomStateDto';
import type { SessionStatus } from './SessionStatus';
import type { ScheduledEvent } from './scheduling/ScheduledEvent';

export interface GameStateDto {
  readonly player: {
    readonly position: Position;
    readonly inventory: readonly string[];
    readonly lives: number;
  };
  readonly rooms: Readonly<Record<string, RoomStateDto>>;
  readonly npcs: Readonly<Record<string, NpcStateDto>>;
  readonly hazards: Readonly<Record<string, HazardStateDto>>;
  readonly puzzles: Readonly<Record<string, PuzzleStateDto>>;
  readonly hints: Readonly<Record<string, HintStateDto>>;
  readonly quiz: QuizStateDto;
  readonly quizAttempts: Readonly<Record<string, number>>;
  readonly flags: Readonly<Record<string, boolean>>;
  readonly progress: readonly AreaProgress[];
  readonly turn: number;
  readonly status: SessionStatus;
  readonly schedule: readonly ScheduledEvent[];
  readonly rngSeed: number; // unsigned 32-bit PRNG state
  readonly counters: Readonly<Record<string, number>>;
}
// `score` is deliberately absent: it is derived from progress[].earnedScore
// at restore (storage-schema.md §3.1, §7).

// Runtime only conversation owner. It is absent from GameStateDto so no save,
// import or export can carry a stale speaker (storage-schema.md §3.2).
export interface ConversationSession {
  readonly actorId: string;
}

// Runtime view of state: same data plus the derived score and the current
// conversation. createInitial() starts at turn 0 (skeleton-decisions.md,
// S-GAP-01).
export type GameState = GameStateDto & {
  readonly score: number;
  readonly conversation?: ConversationSession;
};

export type { AreaProgress } from './AreaProgress';
export type { HazardStateDto } from './HazardStateDto';
export type { HintStateDto } from './HintStateDto';
export type { NpcStateDto } from './NpcStateDto';
export type { PuzzlePhase, PuzzleStateDto } from './PuzzleStateDto';
export type { QuizStateDto } from './QuizStateDto';
export type { RoomStateDto } from './RoomStateDto';
export type { SessionStatus } from './SessionStatus';

// Runtime counterpart of the DTO. The toDto() method returns the state shape
// only, so a derived score can never leak into a persisted envelope
// (storage-schema.md §3.1, architecture.md §7).
export interface RuntimeGameState extends GameState {
  toDto(): GameStateDto;
}

function stateToDto(state: GameStateDto): GameStateDto {
  return {
    player: state.player,
    rooms: state.rooms,
    npcs: state.npcs,
    hazards: state.hazards,
    puzzles: state.puzzles,
    hints: state.hints,
    quiz: state.quiz,
    quizAttempts: state.quizAttempts,
    flags: state.flags,
    progress: state.progress,
    turn: state.turn,
    status: state.status,
    schedule: state.schedule,
    rngSeed: state.rngSeed,
    counters: state.counters,
  };
}

// Restore factory: derives the runtime total and refreshes no content-derived
// values here — SaveManager owns the content lookup (storage-schema.md §7).
// stateToDto enumerates persisted keys, so a restored state opens with no
// conversation even if a caller supplies one on the incoming object.
export function createFromDto(dto: GameStateDto): RuntimeGameState {
  const state = stateToDto(dto);
  // `score` is a live derivation, never a snapshot: ScoreTracker rewrites
  // AreaProgress.earnedScore, and Session must see the final total in the same
  // turn (application-and-ui.md §11; storage-schema.md §7).
  const runtime: RuntimeGameState = {
    ...state,
    get score(): number {
      return runtime.progress.reduce(
        (total, entry) => total + entry.earnedScore,
        0,
      );
    },
    toDto(): GameStateDto {
      return stateToDto(runtime);
    },
  };
  // A runtime state already has live collaborators bound to its mutable
  // substates. When one is normalised again, share the conversation and quiz
  // fields only, so a session or quiz opened through the derived state is
  // visible on the live state without copying counters such as the turn.
  // A plain DTO gets no session.
  if ('score' in dto) {
    const source = dto as GameState;
    Object.defineProperties(runtime, {
      conversation: {
        configurable: true,
        enumerable: true,
        get: (): ConversationSession | undefined => source.conversation,
        set: (value: ConversationSession | undefined): void => {
          Reflect.set(source, 'conversation', value);
        },
      },
      quiz: {
        configurable: true,
        enumerable: true,
        get: () => source.quiz,
        set: (value: GameStateDto['quiz']): void => {
          Reflect.set(source, 'quiz', value);
        },
      },
    });
  }
  return runtime;
}

// The start is resolved by ID from the supplied bundle, never by array
// position. The no-argument form uses the committed generated bundle; the
// parameter stays injectable. The first command advances turn 0 to 1.
export function createInitial(
  bundle: ContentBundle = loadContent(),
): RuntimeGameState {
  const world = bundle.worlds.all[0];
  if (world === undefined) {
    throw new Error('Content must declare a start world.');
  }
  const area = bundle.areas.getById(world.startAreaId);
  if (area === undefined) {
    throw new Error(`World '${world.id}' has no area '${world.startAreaId}'.`);
  }
  const room = bundle.rooms.getById(area.startRoomId);
  if (room === undefined) {
    throw new Error(`Area '${area.id}' has no room '${area.startRoomId}'.`);
  }
  const topics = bundle.specTopics.getByAreaId(world.id, area.id);
  // unified-locking §2.2/§6.3: a fixture authored `locked: false` starts
  // unlocked. Only the unlocked flag is seeded; open stays absent.
  const initialFlags: Record<string, boolean> = {};
  for (const item of bundle.items.all) {
    if (item.locked === false) initialFlags[`unlocked:${item.id}`] = true;
  }
  const roomState: Record<string, { inventory: string[] }> = Object.fromEntries(
    bundle.rooms.all.map((entry) => [entry.id, { inventory: [] as string[] }]),
  );
  // storage-schema.md §3.3(1): a declared non-portable fixture owns its
  // initial contents through a rooms entry keyed by the fixture's item ID.
  // Seed those owners before assigning items so an item lands in the single
  // owner its card declares.
  const fixtures = new Set(
    bundle.items.all
      .filter((item) => item.portable === false)
      .map((item) => item.id),
  );
  for (const item of bundle.items.all) {
    // Seed only fixtures that actually own an authored item, so a bundle with
    // no fixture-owned items keeps exactly its declared rooms in state.
    if (
      fixtures.has(item.initialRoom) &&
      roomState[item.initialRoom] === undefined
    ) {
      roomState[item.initialRoom] = { inventory: [] };
    }
  }
  for (const item of bundle.items.all) {
    const owner = roomState[item.initialRoom];
    if (owner !== undefined) owner.inventory.push(item.id);
  }
  // Every actor starts in its declared initial state (npcs.md §4/§6); a new
  // game must have the NPC records that conversation and quizzes address.
  const npcState: Record<string, NpcStateDto> = Object.fromEntries(
    bundle.actors.all.map((actor) => [
      actor.id,
      {
        stateId: actor.initialStateId,
        knownTopics: [],
        inventory: [],
        topicUses: {},
      },
    ]),
  );
  return createFromDto({
    player: {
      position: { worldId: world.id, areaId: area.id, roomId: room.id },
      inventory: [],
      lives: world.lives,
    },
    rooms: roomState,
    npcs: npcState,
    hazards: {},
    puzzles: {},
    hints: {},
    quiz: { questionIds: [], index: 0, correctCount: 0, answers: [] },
    quizAttempts: {},
    flags: initialFlags,
    progress: [
      {
        worldId: world.id,
        areaId: area.id,
        visitedRooms: [room.id],
        completedTopics: [],
        earnedScore: 0,
        maxScore: topics.reduce((total, topic) => total + topic.maxScore, 0),
      },
    ],
    turn: 0,
    status: 'playing',
    schedule: [],
    rngSeed: 0,
    counters: {},
  });
}
