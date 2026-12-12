// Phase-4 seam from application-and-ui.md §8 / shared-rules.md §2. Explicit
// `hint` commands and automatic threshold hints both deliver through the
// injected applier; this module never writes score, puzzle or quiz state.
import type { ContentBundle } from '../../content/ContentBundle';
import type { Effect } from '../effects/Effect';
import type { EffectApplier } from '../effects/EffectApplier';
import type { GameEvent } from '../events/GameEvent';
import type { GameState } from '../GameState';
import type { ConditionEvaluator } from '../rules/ConditionEvaluator';
import type { HintLevel, HintSequence } from './HintSequence';
import type { TurnContext } from '../TurnContext';

export interface HintSystem {
  react(
    context: TurnContext,
    events: readonly GameEvent[],
  ): readonly GameEvent[];
}

export interface HintSystemDependencies {
  readonly bundle: ContentBundle;
  readonly evaluator: ConditionEvaluator;
  readonly applier: EffectApplier;
}

const NO_CONTEXT = 'No hints available here.';
const EXHAUSTED = 'There is nothing more to suggest just now.';
const NOT_YET =
  'Not yet. The loom has not given you enough to offer a hint. Keep at your counts and ask again.';

export function hintCooldownMessage(remainingTurns: number): string {
  // `remainingTurns` is the true remaining cooldown window: cooldownTurns
  // minus elapsed turns since the last shown level. The blocked request
  // itself consumed a turn, so the wait named is one fewer ordinary command,
  // never fewer than one.
  const remaining = Math.max(1, remainingTurns - 1);
  const commands =
    remaining === 1
      ? 'one more ordinary command'
      : `${remaining} more ordinary commands`;
  return `Think about it for a moment. That request used a turn, so ask this hint again after ${commands}.`;
}

// Resolution order: the ladder whose id is the target first, then ladders
// naming it in `targets` in declaration order. `shouldAccept` lets a caller
// skip a candidate without owning that order (hints.md §3).
function sequenceForTarget(
  bundle: ContentBundle,
  targetId: string,
  shouldAccept: (sequence: HintSequence) => boolean = () => true,
): HintSequence | undefined {
  const idMatch = bundle.hints.getById(targetId);
  const candidates =
    idMatch === undefined ? bundle.hints.all : [idMatch, ...bundle.hints.all];
  return candidates.find(
    (sequence) =>
      (sequence.id === targetId || sequence.targets.includes(targetId)) &&
      shouldAccept(sequence),
  );
}

function sequenceForQuiz(
  bundle: ContentBundle,
  quizId: string,
): HintSequence | undefined {
  const declared = bundle.quizzes.getById(quizId)?.hintSequenceId;
  const byDeclaration =
    declared === undefined ? undefined : bundle.hints.getById(declared);
  return byDeclaration ?? sequenceForTarget(bundle, quizId);
}

function sequenceForPuzzle(
  bundle: ContentBundle,
  puzzleId: string,
): HintSequence | undefined {
  const puzzle = bundle.puzzles.getById(puzzleId);
  const declared = puzzle?.hintSequenceId;
  const byDeclaration =
    declared === undefined ? undefined : bundle.hints.getById(declared);
  return byDeclaration ?? sequenceForTarget(bundle, puzzleId);
}

interface HintCandidate {
  readonly sequence: HintSequence;
  readonly counter: number;
  readonly available: boolean;
  readonly roomTargeted: boolean;
}

// A ladder with a level left to show outranks one whose levels are all shown,
// so exhaustion never shadows usable help. Between equally available ladders an
// explicit room target outranks the topic-only fallback, then the larger stuck
// counter wins, and bundle declaration order breaks ties (hints.md §3).
function shouldReplace(
  chosen: HintCandidate | undefined,
  candidate: HintCandidate,
): boolean {
  if (chosen === undefined) return true;
  if (candidate.available !== chosen.available) return candidate.available;
  if (candidate.roomTargeted !== chosen.roomTargeted)
    return candidate.roomTargeted;
  return candidate.counter > chosen.counter;
}

// Whether a ladder is reachable from a room: a ladder naming a room
// registered in bundle.rooms is reachable only from those rooms; a ladder
// naming no registered room is reachable from a room mapping one of its
// spec topics (hints.md §3 step 3). Shared by sequenceForRoom and the
// automatic puzzle loop so all call sites apply the same test.
function isReachableFromRoom(
  bundle: ContentBundle,
  sequence: HintSequence,
  roomId: string,
): boolean {
  const roomTargets = sequence.targets.filter(
    (targetId) => bundle.rooms.getById(targetId) !== undefined,
  );
  return roomTargets.length > 0
    ? roomTargets.includes(roomId)
    : bundle.specTopics
        .getByRoomId(roomId)
        .some((topic) => sequence.targets.includes(topic.id));
}

// A fallback ladder bound to a solved puzzle is skipped (hints.md §3). A
// puzzle binds a ladder when its hintSequenceId is the ladder id or the
// ladder targets the puzzle id; any one solved binding is enough. An
// unsolved, active or absent puzzle record leaves the ladder eligible.
function isBoundToSolvedPuzzle(
  bundle: ContentBundle,
  sequence: HintSequence,
  state: GameState,
): boolean {
  return bundle.puzzles.all.some(
    (puzzle) =>
      (puzzle.hintSequenceId === sequence.id ||
        sequence.targets.includes(puzzle.id)) &&
      state.puzzles[puzzle.id]?.phase === 'solved',
  );
}

// Within a topic the id-match ladder is tried first, as
// sequenceForTarget resolved getById before targets, then
// targets-matching ladders in declaration order excluding it. A
// candidate failing the predicate does not end the topic; the next
// candidate is tried, and only a topic with no passing candidate
// moves on to the next topic. A candidate bound to a solved puzzle is
// skipped like any other failure (hints.md §3).
function sequenceForTopic(
  bundle: ContentBundle,
  topicId: string,
  roomId: string,
  state: GameState,
): HintSequence | undefined {
  const idMatch = bundle.hints.getById(topicId);
  const targetsMatches = bundle.hints.all.filter(
    (candidate) =>
      candidate.id !== topicId && candidate.targets.includes(topicId),
  );
  const candidates =
    idMatch === undefined ? targetsMatches : [idMatch, ...targetsMatches];
  return candidates.find(
    (candidate) =>
      isReachableFromRoom(bundle, candidate, roomId) &&
      !isBoundToSolvedPuzzle(bundle, candidate, state),
  );
}

// Several ladders may share one spec topic. Within the room context only an
// active stalled puzzle whose ladder is reachable from this room competes.
// An explicit room target outranks a topic-only ladder, then the largest
// stuck counter names the ladder for the work in hand; the topic lookup is
// the final fallback (hints.md §2, §3 and §4). Bundle declaration order
// breaks ties so state insertion order cannot decide.
function sequenceForRoom(
  bundle: ContentBundle,
  roomId: string,
  state: GameState,
): HintSequence | undefined {
  let chosen: HintCandidate | undefined;
  for (const puzzle of bundle.puzzles.all) {
    const record = state.puzzles[puzzle.id];
    if (record?.phase !== 'active') continue;
    const sequence = sequenceForTarget(bundle, puzzle.id);
    if (sequence === undefined) continue;
    const roomTargeted = sequence.targets.includes(roomId);
    // A puzzle left active in another area must not compete for this room.
    if (!isReachableFromRoom(bundle, sequence, roomId)) continue;
    const counter = state.counters[`turns-since:${puzzle.id}`] ?? 0;
    const shown = new Set(state.hints[sequence.id]?.levelsShown);
    const available = sequence.levels.some((level) => !shown.has(level.level));
    const candidate: HintCandidate = {
      sequence,
      counter,
      available,
      roomTargeted,
    };
    if (shouldReplace(chosen, candidate)) chosen = candidate;
  }
  if (chosen !== undefined) return chosen.sequence;
  // The direct fallback reuses sequenceForTarget's order and skips a ladder
  // bound to a solved puzzle (hints.md §3).
  const direct = sequenceForTarget(
    bundle,
    roomId,
    (sequence) => !isBoundToSolvedPuzzle(bundle, sequence, state),
  );
  if (direct !== undefined) return direct;
  for (const topic of bundle.specTopics.getByRoomId(roomId)) {
    const sequence = sequenceForTopic(bundle, topic.id, roomId, state);
    if (sequence !== undefined) return sequence;
  }
  return undefined;
}

function resolveContext(
  context: TurnContext,
  dependencies: HintSystemDependencies,
  commandTargetId: string | undefined,
): HintSequence | undefined {
  const { bundle } = dependencies;
  if (commandTargetId !== undefined) {
    return sequenceForTarget(bundle, commandTargetId);
  }
  const quizId = context.state.quiz.activeQuizId;
  if (quizId !== undefined) {
    const quizSequence = sequenceForQuiz(bundle, quizId);
    if (quizSequence !== undefined) return quizSequence;
  }
  return sequenceForRoom(
    bundle,
    context.state.player.position.roomId,
    context.state,
  );
}

type NextLevel =
  | { readonly kind: 'level'; readonly level: HintLevel }
  | { readonly kind: 'locked' }
  | { readonly kind: 'exhausted' };

function nextLevel(
  sequence: HintSequence,
  state: GameState,
  context: TurnContext,
  evaluator: ConditionEvaluator,
): NextLevel {
  const shown = new Set(state.hints[sequence.id]?.levelsShown);
  // Authored hint levels are declared in ascending order (hints.md §2).
  for (const level of sequence.levels) {
    if (shown.has(level.level)) continue;
    // Independent unlock conditions must not skip a lower unshown level.
    return evaluator.evaluate(level.unlock, state, context)
      ? { kind: 'level', level }
      : { kind: 'locked' };
  }
  return { kind: 'exhausted' };
}

function wasShownThisTurn(
  state: GameState,
  hintId: string,
  turn: number,
): boolean {
  return state.hints[hintId]?.lastShownTurn === turn;
}

function applyMessage(
  applier: EffectApplier,
  text: string,
): readonly GameEvent[] {
  return applier.apply({ kind: 'message', text });
}

function applyLevel(
  sequence: HintSequence,
  level: HintLevel,
  applier: EffectApplier,
): readonly GameEvent[] {
  const effect: Effect = {
    kind: 'show-hint',
    hintId: sequence.id,
    level: level.level,
    text: level.text,
  };
  return applier.apply(effect);
}

// A second phase-4 pass in the same turn must not repeat an explicit reply.
// The mark lives on the HintSystem instance so both passes share it, and the
// turn stamp keeps it from leaking into the next turn.
interface ReplyMarks {
  readonly repliedTurn: WeakMap<GameState, number>;
}

function activeCooldown(
  context: TurnContext,
  sequence: HintSequence,
): number | undefined {
  const lastShownTurn = context.state.hints[sequence.id]?.lastShownTurn;
  if (lastShownTurn === undefined || sequence.cooldownTurns === undefined) {
    return undefined;
  }
  const elapsed = context.turn - lastShownTurn;
  return elapsed < sequence.cooldownTurns
    ? sequence.cooldownTurns - elapsed
    : undefined;
}

function levelReply(
  context: TurnContext,
  dependencies: HintSystemDependencies,
  sequence: HintSequence,
): readonly GameEvent[] {
  const next = nextLevel(
    sequence,
    context.state,
    context,
    dependencies.evaluator,
  );
  if (next.kind === 'level') {
    return applyLevel(sequence, next.level, dependencies.applier);
  }
  const text = next.kind === 'locked' ? NOT_YET : EXHAUSTED;
  return applyMessage(dependencies.applier, text);
}

function sequenceReply(
  context: TurnContext,
  dependencies: HintSystemDependencies,
  sequence: HintSequence,
): readonly GameEvent[] {
  if (wasShownThisTurn(context.state, sequence.id, context.turn)) return [];
  const cooldown = activeCooldown(context, sequence);
  return cooldown === undefined
    ? levelReply(context, dependencies, sequence)
    : applyMessage(dependencies.applier, hintCooldownMessage(cooldown));
}

function explicitHint(
  context: TurnContext,
  dependencies: HintSystemDependencies,
  marks: ReplyMarks,
): readonly GameEvent[] {
  const command = context.command;
  if (
    command.kind !== 'hint' ||
    marks.repliedTurn.get(context.state) === context.turn
  ) {
    return [];
  }
  const sequence = resolveContext(context, dependencies, command.targetId);
  const reply =
    sequence === undefined
      ? applyMessage(dependencies.applier, NO_CONTEXT)
      : sequenceReply(context, dependencies, sequence);
  if (reply.length > 0) marks.repliedTurn.set(context.state, context.turn);
  return reply;
}

function autoCandidates(
  context: TurnContext,
  dependencies: HintSystemDependencies,
  events: readonly GameEvent[],
): readonly HintSequence[] {
  const { bundle } = dependencies;
  const { state } = context;
  const candidates: HintSequence[] = [];
  const seenIds = new Set<string>();
  const consider = (
    sequence: HintSequence | undefined,
    counterKey: string,
    isTriggered: boolean,
  ): void => {
    if (
      !isTriggered ||
      sequence === undefined ||
      sequence.autoOfferAfter === undefined ||
      seenIds.has(sequence.id)
    ) {
      return;
    }
    const count = state.counters[counterKey] ?? 0;
    if (count < sequence.autoOfferAfter) return;
    seenIds.add(sequence.id);
    candidates.push(sequence);
  };

  // A quiz offers only on a turn whose batch carries a new wrong answer
  // (hints.md §4); later turns with no wrong answer offer nothing.
  for (const event of events) {
    if (event.type !== 'answer-evaluated' || event.correct) continue;
    consider(
      sequenceForQuiz(bundle, event.quizId),
      `failed-attempts:${event.quizId}`,
      true,
    );
  }
  // A puzzle offers once, on the turn its stuck-turn counter reaches the
  // threshold, and only when its ladder is reachable from the current room
  // (hints.md §3 step 3, §4). Reachability is judged on that exact turn
  // only, so a ladder unreachable at equality is missed, not deferred; a
  // counter above the threshold never triggers again.
  const roomId = state.player.position.roomId;
  for (const [puzzleId, record] of Object.entries(state.puzzles)) {
    if (record.phase !== 'active') continue;
    const counterKey = `turns-since:${puzzleId}`;
    const sequence = sequenceForPuzzle(bundle, puzzleId);
    if (
      sequence === undefined ||
      !isReachableFromRoom(bundle, sequence, roomId)
    ) {
      continue;
    }
    const isTriggered =
      sequence.autoOfferAfter !== undefined &&
      (state.counters[counterKey] ?? 0) === sequence.autoOfferAfter;
    consider(sequence, counterKey, isTriggered);
  }
  return candidates;
}

function automaticHints(
  context: TurnContext,
  dependencies: HintSystemDependencies,
  events: readonly GameEvent[],
): readonly GameEvent[] {
  if (context.command.kind === 'hint') return [];
  const emitted: GameEvent[] = [];
  for (const sequence of autoCandidates(context, dependencies, events)) {
    if (wasShownThisTurn(context.state, sequence.id, context.turn)) continue;
    const next = nextLevel(
      sequence,
      context.state,
      context,
      dependencies.evaluator,
    );
    if (next.kind !== 'level') continue;
    for (const event of applyLevel(
      sequence,
      next.level,
      dependencies.applier,
    )) {
      emitted.push(event);
    }
  }
  return emitted;
}

export function createHintSystem(
  dependencies: HintSystemDependencies,
): HintSystem {
  const marks: ReplyMarks = { repliedTurn: new WeakMap() };
  return {
    react(context, events): readonly GameEvent[] {
      return [
        ...explicitHint(context, dependencies, marks),
        ...automaticHints(context, dependencies, events),
      ];
    },
  };
}
