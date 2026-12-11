// View builders from application-and-ui.md §7.2 and architecture.md §5. They
// read state and the bundle only; the UI never builds or scores these views.
import type { ContentBundle } from '../../content/ContentBundle';
import type { ItemDefinition } from '../../content/ItemDefinition';
import type { GameState } from '../../core/GameState';
import type { World } from '../../core/World';
import { itemVisibility } from '../../core/commands/ItemVisibility';
import {
  sceneryDisplayName,
  sceneryInRoom,
  takeInteraction,
} from '../../core/commands/InteractionRules';
import { resolveItemText } from '../../core/commands/ItemText';
import { isPutAllowed } from '../../core/commands/verbs/itemHandlers';
import {
  fixtureOf,
  isOpenable,
  isUnlocked,
  visibleContainerName,
} from '../../core/commands/verbs/shared';
import { displayNameOf, withArticle } from '../../core/displayNames';
import type { GameEvent } from '../../core/events/GameEvent';
import type { HintSequence } from '../../core/hints/HintSequence';
import { buildRoomSummary } from '../../core/locations/index';
import { isActorOutOfRoom } from '../../core/npcs/TopicSelection';
import { activeTopicsFor } from '../../core/npcs/TopicMenu';
import { neutralContext } from '../../core/rules/ConditionContext';
import {
  createConditionEvaluator,
  type ConditionEvaluator,
} from '../../core/rules/ConditionEvaluator';
import type { TurnContext } from '../../core/TurnContext';
import {
  WARD_COMPLETE_LABEL,
  type AreaProgressView,
  type CommandReferenceEntry,
  type CommandReferenceView,
  type HintView,
  type QuizView,
  type SpecTopicView,
} from '../GameViewData';

export function initialBatch(
  state: GameState,
  bundle: ContentBundle,
  world: World,
): readonly GameEvent[] {
  const roomId = state.player.position.roomId;
  const room = bundle.rooms.getById(roomId);
  if (!room) {
    return [{ type: 'message', text: 'The adventure begins.' }];
  }
  return [
    {
      type: 'room-entered',
      room: buildRoomSummary({ roomId, state, bundle, world }),
    },
  ];
}

export function areaViews(
  state: GameState,
  bundle: ContentBundle,
): readonly AreaProgressView[] {
  return state.progress.map((entry) => {
    const world = bundle.worlds.getById(entry.worldId);
    const area = bundle.areas.all.find(
      (candidate) =>
        candidate.worldId === entry.worldId && candidate.id === entry.areaId,
    );
    const topics: SpecTopicView[] = [];
    for (const topicId of entry.completedTopics) {
      const topic = bundle.specTopics.getById(topicId);
      if (!topic) continue;
      topics.push({
        id: topic.id,
        title: topic.title,
        specReference: topic.specReference,
        status: topic.status,
        complete: true,
        // Display only: the non-assessed topic stays `in progress`.
        ...(state.flags['tutorial-complete'] === true &&
          topic.status === 'in progress' &&
          topic.maxScore === 0 && { label: WARD_COMPLETE_LABEL }),
      });
    }
    return {
      worldId: entry.worldId,
      areaId: entry.areaId,
      worldName: world?.name ?? entry.worldId,
      areaName: area?.name ?? entry.areaId,
      earnedScore: entry.earnedScore,
      maxScore: entry.maxScore,
      visitedRoomCount: Math.min(
        entry.visitedRooms.length,
        area?.roomIds.length ?? 0,
      ),
      roomCount: area?.roomIds.length ?? 0,
      topics,
    };
  });
}

export function quizView(
  state: GameState,
  bundle: ContentBundle,
): QuizView | undefined {
  const quizId = state.quiz.activeQuizId;
  if (quizId === undefined) return undefined;
  const questionId = state.quiz.questionIds[state.quiz.index];
  const question =
    questionId === undefined ? undefined : bundle.questions.getById(questionId);
  if (question === undefined) return undefined;
  const quiz = bundle.quizzes.getById(quizId);
  if (quiz === undefined) return undefined;
  const questionCount = state.quiz.questionIds.length;
  return {
    quizId,
    prompt: question.prompt,
    options: question.options,
    questionNumber: state.quiz.index + 1,
    questionCount,
    passMark: quiz.passMark,
    remainingWrong: Math.max(
      0,
      questionCount -
        quiz.passMark -
        (state.quiz.answers.length - state.quiz.correctCount),
    ),
  };
}

// A ladder stops appearing in the view once its own target puzzle is solved
// or its own target quiz is passed (application-and-ui.md §7.2). Other
// displayed ladders stay. This only filters HintView entries; persisted hint
// records and counters are never touched.
function isLadderComplete(
  state: GameState,
  bundle: ContentBundle,
  sequence: HintSequence,
): boolean {
  const puzzleSolved = sequence.targets.some(
    (targetId) =>
      bundle.puzzles.getById(targetId) !== undefined &&
      state.puzzles[targetId]?.phase === 'solved',
  );
  if (puzzleSolved) return true;

  // A quiz declares its ladder through hintSequenceId, or the ladder names the
  // quiz id itself. Only those quizzes' pass flags hide this ladder.
  const ownQuizIds = new Set(
    bundle.quizzes.all
      .filter((quiz) => quiz.hintSequenceId === sequence.id)
      .map((quiz) => quiz.id),
  );
  for (const targetId of sequence.targets) {
    if (bundle.quizzes.getById(targetId) !== undefined) {
      ownQuizIds.add(targetId);
    }
  }
  if (ownQuizIds.size > 0) {
    return [...ownQuizIds].some(
      (quizId) => state.flags[`quiz-passed:${quizId}`] === true,
    );
  }

  // Relay ladders target a spec topic instead of naming a quiz. That fallback
  // applies only where exactly one quiz and one ladder own the topic, so a
  // quiz for a shared topic cannot hide an unrelated ladder.
  return sequence.targets.some((targetId) => {
    const quizzes = bundle.quizzes.all.filter(
      (quiz) => quiz.topicId === targetId,
    );
    const ladders = bundle.hints.all.filter((ladder) =>
      ladder.targets.includes(targetId),
    );
    const quiz = quizzes[0];
    return (
      quizzes.length === 1 &&
      ladders.length === 1 &&
      quiz !== undefined &&
      state.flags[`quiz-passed:${quiz.id}`] === true
    );
  });
}

export function hintViews(
  state: GameState,
  bundle: ContentBundle,
): readonly HintView[] {
  const views: Array<HintView & { readonly shownTurn: number }> = [];
  for (const [hintId, record] of Object.entries(state.hints)) {
    const level = record.levelsShown.at(-1);
    if (level === undefined) continue;
    const sequence = bundle.hints.getById(hintId);
    if (sequence === undefined || isLadderComplete(state, bundle, sequence)) {
      continue;
    }
    const definition = sequence.levels.find((entry) => entry.level === level);
    if (definition === undefined) continue;
    views.push({
      hintId,
      level,
      text: definition.text,
      shownTurn: record.lastShownTurn ?? 0,
    });
  }
  views.sort((left, right) => left.shownTurn - right.shownTurn);
  return views.map(({ hintId, level, text }) => ({ hintId, level, text }));
}

function referenceEntry(
  command: string,
  description: string,
): CommandReferenceEntry {
  return { command, description };
}

function hereCoreEntries(shouldIncludeLook: boolean): CommandReferenceEntry[] {
  const entries: CommandReferenceEntry[] = [];
  if (shouldIncludeLook) {
    entries.push(referenceEntry('look', 'see the room again'));
  }
  entries.push(referenceEntry('inventory', 'see what you are carrying'));
  return entries;
}

// The single open/close entry for an item, gated by isOpenable() and
// isUnlocked(). Undefined when the item is not openable or is locked.
function openCloseEntry(
  context: TurnContext,
  item: ItemDefinition,
): CommandReferenceEntry | undefined {
  if (!isOpenable(context, item.id) || !isUnlocked(context, item.id)) {
    return undefined;
  }
  const isOpen = context.state.flags[`open:${item.id}`] === true;
  return referenceEntry(
    `${isOpen ? 'close' : 'open'} ${item.name}`,
    `${isOpen ? 'close' : 'open'} ${withArticle(item.name)}`,
  );
}

function itemReferenceEntries(
  context: TurnContext,
  item: ItemDefinition,
  isCarried: boolean,
): CommandReferenceEntry[] {
  const entries: CommandReferenceEntry[] = [
    referenceEntry(
      `examine ${item.name}`,
      `look closely at ${withArticle(item.name)}`,
    ),
  ];
  if (isCarried) {
    entries.push(
      referenceEntry(`drop ${item.name}`, `drop ${withArticle(item.name)}`),
    );
  } else if (
    item.portable &&
    takeInteraction({ kind: 'take', itemId: item.id }, context)?.blocked ===
      undefined
  ) {
    entries.push(
      referenceEntry(`take ${item.name}`, `pick up ${withArticle(item.name)}`),
    );
  }
  const openClose = openCloseEntry(context, item);
  if (openClose !== undefined) {
    entries.push(openClose);
  }
  const useText = resolveItemText(item, context).useText;
  if (
    useText !== undefined &&
    (useText.success.trim().length > 0 ||
      (useText.blocked?.trim().length ?? 0) > 0)
  ) {
    entries.push(
      referenceEntry(`use ${item.name}`, `use ${withArticle(item.name)}`),
    );
  }
  return entries;
}

function talkToEntries(
  context: TurnContext,
  evaluator: ConditionEvaluator,
  excludeActorId: string | undefined,
): CommandReferenceEntry[] {
  const entries: CommandReferenceEntry[] = [];
  for (const actor of context.bundle.actors.all) {
    if (
      actor.id === excludeActorId ||
      context.state.npcs[actor.id] === undefined
    ) {
      continue;
    }
    const alias = actor.aliases[0]?.name;
    if (alias === undefined || isActorOutOfRoom(context, evaluator, actor.id)) {
      continue;
    }
    entries.push(
      referenceEntry(
        `talk-to ${alias}`,
        `talk to ${displayNameOf(actor, alias)}`,
      ),
    );
  }
  return entries;
}

function putReferenceEntries(
  context: TurnContext,
  visible: ReadonlySet<string>,
): CommandReferenceEntry[] {
  const entries: CommandReferenceEntry[] = [];
  const seen = new Set<string>();
  const carriedIds = context.state.player.inventory.filter(
    (itemId) => context.bundle.items.getById(itemId) !== undefined,
  );
  const consider = (itemId: string, targetId: string): void => {
    const item = context.bundle.items.getById(itemId);
    const target = context.bundle.items.getById(targetId);
    if (item === undefined || target === undefined) return;
    // A targeted put into a container is offered only while it is open;
    // non-container targets are unchanged.
    if (
      fixtureOf(context, targetId) === 'container' &&
      visibleContainerName(context, targetId) === undefined
    ) {
      return;
    }
    const preposition =
      fixtureOf(context, targetId) === 'container' ? 'in' : 'on';
    const commandText = `put ${item.name} ${preposition} ${target.name}`;
    if (
      seen.has(commandText) ||
      !isPutAllowed({ kind: 'put', itemId, targetId }, context)
    ) {
      return;
    }
    seen.add(commandText);
    entries.push(
      referenceEntry(
        commandText,
        `put ${withArticle(item.name)} ${preposition} ${withArticle(target.name)}`,
      ),
    );
  };
  for (const itemId of carriedIds) {
    for (const target of context.bundle.items.all) {
      if (!visible.has(target.id)) continue;
      const rows = target.targetedPuts ?? [];
      const matches = rows.some(
        (row) =>
          row.roomId === context.state.player.position.roomId &&
          (row.itemId === undefined || row.itemId === itemId),
      );
      if (matches) consider(itemId, target.id);
    }
  }
  const openContainers = context.bundle.items.all.filter(
    (target) =>
      visible.has(target.id) &&
      fixtureOf(context, target.id) === 'container' &&
      visibleContainerName(context, target.id) !== undefined,
  );
  if (
    context.state.player.inventory.length === 1 &&
    carriedIds.length === 1 &&
    openContainers.length === 1
  ) {
    const itemId = carriedIds[0];
    const target = openContainers[0];
    if (itemId !== undefined && target !== undefined) {
      consider(itemId, target.id);
    }
  }
  return entries;
}

function quizReferenceEntries(
  state: GameState,
  bundle: ContentBundle,
): CommandReferenceEntry[] {
  const questionId = state.quiz.questionIds[state.quiz.index];
  const question =
    questionId === undefined ? undefined : bundle.questions.getById(questionId);
  const count = question?.options.length ?? 0;
  if (count === 0) return [];
  return [
    referenceEntry(`1-${count}`, 'answer with a bare number'),
    referenceEntry('answer <n>', 'answer with the answer form'),
  ];
}

function talkingReferenceEntries(
  context: TurnContext,
  evaluator: ConditionEvaluator,
  conversationActorId: string | undefined,
): CommandReferenceEntry[] {
  const entries: CommandReferenceEntry[] = [];
  if (conversationActorId !== undefined) {
    const topicCount = activeTopicsFor(
      context.bundle,
      context.state,
      conversationActorId,
    ).length;
    if (topicCount > 0) {
      entries.push(referenceEntry(`1-${topicCount}`, 'select a line'));
    }
    entries.push(
      referenceEntry('bye', 'end the conversation'),
      referenceEntry('look', 'see the room again'),
    );
  }
  entries.push(...talkToEntries(context, evaluator, conversationActorId));
  return entries;
}

function carriedReferenceEntries(
  context: TurnContext,
): CommandReferenceEntry[] {
  const entries: CommandReferenceEntry[] = [];
  for (const itemId of context.state.player.inventory) {
    const item = context.bundle.items.getById(itemId);
    if (item !== undefined) {
      entries.push(...itemReferenceEntries(context, item, true));
    }
  }
  return entries;
}

function visibleRoomItems(
  context: TurnContext,
  visible: ReadonlySet<string>,
): ItemDefinition[] {
  return context.bundle.items.all.filter(
    (item) =>
      visible.has(item.id) &&
      itemVisibility.ownerOf(context.state, item.id) !== 'player',
  );
}

function roomItemReferenceEntries(
  context: TurnContext,
  visible: ReadonlySet<string>,
): CommandReferenceEntry[] {
  const entries: CommandReferenceEntry[] = [];
  for (const item of visibleRoomItems(context, visible)) {
    entries.push(...itemReferenceEntries(context, item, false));
  }
  return entries;
}

// Room scenery is examinable through the same first alias that engine replies
// use, so the preview offers the exact command the parser accepts here.
function sceneryReferenceEntries(
  context: TurnContext,
): CommandReferenceEntry[] {
  const roomId = context.state.player.position.roomId;
  return sceneryInRoom(context.bundle, roomId).flatMap((entry) => {
    const name = sceneryDisplayName(context, entry.id);
    return name === undefined
      ? []
      : [
          referenceEntry(
            `examine ${name}`,
            `look closely at ${withArticle(name)}`,
          ),
        ];
  });
}

// The open/close entries of the visible room items, as their own cap
// priority tier. The same entries also sit inside roomItemReferenceEntries()
// so Here rendering keeps its original order; cappedReferenceView() counts
// each command once, in this tier.
function openCloseReferenceEntries(
  context: TurnContext,
  visible: ReadonlySet<string>,
): CommandReferenceEntry[] {
  const entries: CommandReferenceEntry[] = [];
  for (const item of visibleRoomItems(context, visible)) {
    const entry = openCloseEntry(context, item);
    if (entry !== undefined) {
      entries.push(entry);
    }
  }
  return entries;
}

interface ReferenceCandidateGroups {
  readonly talking: readonly CommandReferenceEntry[];
  readonly puts: readonly CommandReferenceEntry[];
  readonly openClose: readonly CommandReferenceEntry[];
  readonly carried: readonly CommandReferenceEntry[];
  readonly core: readonly CommandReferenceEntry[];
  readonly roomItems: readonly CommandReferenceEntry[];
  readonly scenery: readonly CommandReferenceEntry[];
}

// Cap priority v3: Talking, then put pairs, then open/close entries, then
// carried items, then the remaining visible-item entries, then the Here
// core. Dedup by command counts each entry once, in its earliest tier, so
// the open/close tier takes precedence over the copies inside roomItems;
// groups still render Talking, Here, Carrying, with open/close inside Here
// as part of roomItems.
function cappedReferenceView(
  candidates: ReferenceCandidateGroups,
): CommandReferenceView {
  const priority: CommandReferenceEntry[] = [];
  const seenCommands = new Set<string>();
  for (const entry of [
    ...candidates.talking,
    ...candidates.puts,
    ...candidates.openClose,
    ...candidates.carried,
    ...candidates.roomItems,
    ...candidates.scenery,
    ...candidates.core,
  ]) {
    if (seenCommands.has(entry.command)) continue;
    seenCommands.add(entry.command);
    priority.push(entry);
  }
  const selected = new Set(priority.slice(0, 6).map((entry) => entry.command));
  const keep = (
    entries: readonly CommandReferenceEntry[],
  ): CommandReferenceEntry[] =>
    entries.filter((entry) => selected.has(entry.command));
  const groups = [
    { heading: 'Talking', entries: keep(candidates.talking) },
    {
      heading: 'Here',
      entries: keep([
        ...candidates.core,
        ...candidates.roomItems,
        ...candidates.scenery,
      ]),
    },
    {
      heading: 'Carrying',
      entries: keep([...candidates.carried, ...candidates.puts]),
    },
  ].filter((group) => group.entries.length > 0);
  return { groups, truncated: priority.length > 6 };
}

// The command reference built from current state only: single-owner core
// predicates decide visibility and eligibility, and the panel renders the
// result verbatim. cappedReferenceView() applies the six-entry cap and
// group order.
export function commandReferenceView(
  state: GameState,
  bundle: ContentBundle,
  options: {
    readonly conversationActorId?: string;
    readonly quizActive: boolean;
  },
): CommandReferenceView {
  if (state.status !== 'playing') {
    return {
      groups: [{ heading: 'Here', entries: hereCoreEntries(true) }],
      truncated: false,
    };
  }
  if (options.quizActive) {
    const entries = quizReferenceEntries(state, bundle);
    return {
      groups: entries.length > 0 ? [{ heading: 'Talking', entries }] : [],
      truncated: false,
    };
  }
  const context = neutralContext(bundle, state);
  const evaluator = createConditionEvaluator();
  const visible = itemVisibility.visibleInRoom(state, bundle);
  return cappedReferenceView({
    talking: talkingReferenceEntries(
      context,
      evaluator,
      options.conversationActorId,
    ),
    puts: putReferenceEntries(context, visible),
    openClose: openCloseReferenceEntries(context, visible),
    carried: carriedReferenceEntries(context),
    core: hereCoreEntries(options.conversationActorId === undefined),
    roomItems: roomItemReferenceEntries(context, visible),
    scenery: sceneryReferenceEntries(context),
  });
}
