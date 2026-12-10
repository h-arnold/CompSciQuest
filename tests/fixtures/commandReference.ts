// Deterministic in-memory fixtures for the FS8 command-reference builder
// (branch matrix FS8-01..FS8-34). Bundle and state come from the shared
// persistence owners; every item, actor, topic, puzzle and quiz below is a
// small declared literal. No authored YAML, real storage, wall clock,
// Math.random, network or file system is used.
import type { ActorDefinition } from '../../src/content/ActorDefinition';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { GameState, QuizStateDto } from '../../src/core/GameState';
import type { NpcStateDto } from '../../src/core/NpcStateDto';
import type { ConversationTopic } from '../../src/core/npcs/ConversationTopic';
import type { Puzzle } from '../../src/core/puzzles/Puzzle';
import type { Quiz } from '../../src/core/combat/Quiz';
import type { QuizQuestion } from '../../src/core/combat/QuizQuestion';
import type { Condition } from '../../src/core/rules/Condition';
import type { SessionStatus } from '../../src/core/SessionStatus';
import type { CommandReferenceView } from '../../src/application/GameViewData';
import { scopedAliases } from './aliases';
import { topic } from './npcs';
import {
  catalogueOf,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from './persistence';
import { loadSeam } from './seams';

export const REF_ROOM = 'room-stub-start';
export const REF_OTHER_ROOM = 'room-stub-north';

export const LAMP_ID = 'item-ref-lamp';
export const SLAB_ID = 'item-ref-slab';
export const BOX_ID = 'item-ref-box';
export const BOX2_ID = 'item-ref-box2';
export const DOOR_ID = 'item-ref-door';
export const HAT_ID = 'item-ref-hat';
export const CAT_ID = 'item-ref-cat';
export const ORB_ID = 'item-ref-orb';
export const ARTICLE_LAMP_ID = 'item-ref-article-lamp';

export const GUIDE_ID = 'npc-ref-guide';
export const AI_ID = 'npc-ref-ai';
export const OUTSIDER_ID = 'npc-ref-outsider';
export const NOALIAS_ID = 'npc-ref-noalias';

export const REF_QUIZ_ID = 'quiz-ref-1';
export const REF_QUESTION_ID = 'question-ref-1';
export const REF_QUESTION_OPTIONS: readonly string[] = [
  'one',
  'two',
  'three',
  'four',
];

export const REF_ALWAYS: Condition = {
  kind: 'not',
  of: { kind: 'flag-set', flag: 'ref-never-set' },
};

export function referenceItem(
  id: string,
  name: string,
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return {
    id,
    name,
    aliases: scopedAliases(name.toLowerCase()),
    portable: true,
    description: `${name} description.`,
    initialRoom: REF_ROOM,
    ...overrides,
  };
}

export function brassLamp(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return referenceItem(LAMP_ID, 'brass lamp', overrides);
}

export function stoneSlab(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return referenceItem(SLAB_ID, 'stone slab', {
    portable: false,
    ...overrides,
  });
}

export function woodenBox(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return referenceItem(BOX_ID, 'wooden box', {
    portable: false,
    fixture: 'container',
    lockable: false,
    ...overrides,
  });
}

export function ironBox(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return referenceItem(BOX2_ID, 'iron box', {
    portable: false,
    fixture: 'container',
    lockable: false,
    ...overrides,
  });
}

export function oakDoor(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return referenceItem(DOOR_ID, 'oak door', {
    portable: false,
    fixture: 'door',
    lockable: false,
    ...overrides,
  });
}

export function stripedHat(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return referenceItem(HAT_ID, 'striped hat', overrides);
}

export function closetCat(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return referenceItem(CAT_ID, 'closet cat', {
    portable: false,
    targetedPuts: [{ itemId: HAT_ID, roomId: REF_ROOM }],
    ...overrides,
  });
}

export function guideActor(
  overrides: Partial<ActorDefinition> = {},
): ActorDefinition {
  return {
    id: GUIDE_ID,
    aliases: scopedAliases('guide'),
    initialStateId: 'idle',
    ...overrides,
  };
}

export function aiActor(
  overrides: Partial<ActorDefinition> = {},
): ActorDefinition {
  return {
    id: AI_ID,
    aliases: scopedAliases('ai'),
    displayName: 'AI',
    initialStateId: 'idle',
    ...overrides,
  };
}

export function outsiderActor(
  overrides: Partial<ActorDefinition> = {},
): ActorDefinition {
  return {
    id: OUTSIDER_ID,
    aliases: scopedAliases('outsider'),
    initialStateId: 'idle',
    ...overrides,
  };
}

export function noAliasActor(
  overrides: Partial<ActorDefinition> = {},
): ActorDefinition {
  return {
    id: NOALIAS_ID,
    aliases: scopedAliases(),
    initialStateId: 'idle',
    ...overrides,
  };
}

// Clearly in-room: the mandatory `in-room` evidence matches the player's room.
export function guideInRoomTopic(): ConversationTopic {
  return topic({
    id: 'topic-ref-guide-in-room',
    actorId: GUIDE_ID,
    isActive: { kind: 'in-room', roomId: REF_ROOM },
    responses: ['The guide is here.'],
  });
}

// Clearly in-room for the acronym actor (FS8-25).
export function aiInRoomTopic(): ConversationTopic {
  return topic({
    id: 'topic-ref-ai-in-room',
    actorId: AI_ID,
    isActive: { kind: 'in-room', roomId: REF_ROOM },
    responses: ['The AI is here.'],
  });
}

// Clearly in-room for the outsider actor (actor-heavy FS8-29 scenes).
export function outsiderInRoomTopic(): ConversationTopic {
  return topic({
    id: 'topic-ref-outsider-in-room',
    actorId: OUTSIDER_ID,
    isActive: { kind: 'in-room', roomId: REF_ROOM },
    responses: ['The outsider is here.'],
  });
}

// Clearly out-of-room: mandatory `in-room` evidence for the other room is
// unmet here and no matching room evidence exists, so the record in
// TopicSelection.ts:210 (isActorOutOfRoom) decides absence.
export function outsiderTopic(): ConversationTopic {
  return topic({
    id: 'topic-ref-outsider-elsewhere',
    actorId: OUTSIDER_ID,
    match: { kind: 'ask', objectIds: ['item-ref-elsewhere-object'] },
    isActive: {
      kind: 'all',
      of: [{ kind: 'in-room', roomId: REF_OTHER_ROOM }],
    },
    responses: ['The outsider is elsewhere.'],
  });
}

// One always-active standing topic for an actor, for conversation-size cases.
export function conversationTopic(
  id: string,
  actorId: string,
): ConversationTopic {
  return topic({
    id,
    actorId,
    isActive: REF_ALWAYS,
    match: { kind: 'askTell', objectIds: [`object-${id}`] },
    responses: [`Reply for ${id}.`],
    prompt: `(Prompt for ${id}.)`,
  });
}

export function referenceNpc(
  overrides: Partial<NpcStateDto> = {},
): NpcStateDto {
  return {
    stateId: 'idle',
    knownTopics: [],
    inventory: [],
    topicUses: {},
    ...overrides,
  };
}

export function referenceQuestion(): QuizQuestion {
  return {
    id: REF_QUESTION_ID,
    prompt: 'Fixture question?',
    options: REF_QUESTION_OPTIONS,
    correctOptionIds: [0],
    explanation: 'Fixture explanation.',
  };
}

export function referenceQuiz(): Quiz {
  return {
    id: REF_QUIZ_ID,
    actorId: GUIDE_ID,
    topicId: 'topic-1',
    score: 0,
    questionIds: [REF_QUESTION_ID],
    passMark: 1,
    onPass: [],
    onFail: [],
  };
}

export function referenceQuizState(): QuizStateDto {
  return {
    activeQuizId: REF_QUIZ_ID,
    questionIds: [REF_QUESTION_ID],
    index: 0,
    correctCount: 0,
    answers: [],
  };
}

// An unsolved puzzle still requiring the carried hat by a has-item gate, the
// protection shape putRefusal consults (PuzzleItemProtection.ts).
export function hatPuzzle(): Puzzle {
  return {
    id: 'puzzle-ref-hat',
    requirements: [{ kind: 'has-item', itemId: HAT_ID }],
    onSolve: [],
    score: 0,
    dependsOn: [],
  };
}

export function defaultReferenceItems(): readonly ItemDefinition[] {
  return [
    brassLamp(),
    stoneSlab(),
    woodenBox(),
    ironBox(),
    oakDoor(),
    stripedHat(),
    closetCat(),
    referenceItem(ORB_ID, 'ORB'),
  ];
}

export function defaultReferenceActors(): readonly ActorDefinition[] {
  return [guideActor(), aiActor(), outsiderActor(), noAliasActor()];
}

export function defaultReferenceTopics(): readonly ConversationTopic[] {
  return [guideInRoomTopic(), aiInRoomTopic(), outsiderTopic()];
}

export interface ReferenceBundleOptions {
  readonly items?: readonly ItemDefinition[];
  readonly actors?: readonly ActorDefinition[];
  readonly topics?: readonly ConversationTopic[];
  readonly puzzles?: readonly Puzzle[];
  readonly questions?: readonly QuizQuestion[];
  readonly quizzes?: readonly Quiz[];
}

export function referenceBundle(
  options: ReferenceBundleOptions = {},
): ContentBundle {
  return {
    ...makeBundle(),
    items: catalogueOf(options.items ?? defaultReferenceItems()),
    actors: catalogueOf(options.actors ?? defaultReferenceActors()),
    conversationTopics: catalogueOf(options.topics ?? defaultReferenceTopics()),
    puzzles: catalogueOf(options.puzzles ?? []),
    questions: catalogueOf(options.questions ?? [referenceQuestion()]),
    quizzes: catalogueOf(options.quizzes ?? [referenceQuiz()]),
  };
}

export interface ReferenceStateOptions {
  readonly roomId?: string;
  readonly inventory?: readonly string[];
  readonly roomInventory?: Readonly<Record<string, readonly string[]>>;
  // Extra live owners keyed by fixture or room id (fixture-held contents).
  readonly rooms?: Readonly<Record<string, readonly string[]>>;
  readonly flags?: Readonly<Record<string, boolean>>;
  readonly npcs?: GameState['npcs'];
  readonly puzzles?: GameState['puzzles'];
  readonly status?: SessionStatus;
  readonly quiz?: QuizStateDto;
}

export function defaultReferenceNpcs(): GameState['npcs'] {
  return {
    [GUIDE_ID]: referenceNpc(),
    [AI_ID]: referenceNpc(),
    [OUTSIDER_ID]: referenceNpc(),
  };
}

export function referenceState(options: ReferenceStateOptions = {}): GameState {
  const roomId = options.roomId ?? REF_ROOM;
  const rooms: Record<string, { inventory: string[] }> = {
    [REF_ROOM]: { inventory: [] },
    [REF_OTHER_ROOM]: { inventory: [] },
  };
  const roomEntries = Object.entries(options.roomInventory ?? {});
  for (const [id, inventory] of roomEntries) {
    rooms[id] = { inventory: [...inventory] };
  }
  const ownerEntries = Object.entries(options.rooms ?? {});
  for (const [id, inventory] of ownerEntries) {
    rooms[id] = { inventory: [...inventory] };
  }
  rooms[roomId] ??= { inventory: [] };
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: { worldId: 'world-stub', areaId: 'area-stub', roomId },
        inventory: [...(options.inventory ?? [])],
        lives: 3,
      },
      rooms,
      npcs: options.npcs ?? defaultReferenceNpcs(),
      flags: { ...options.flags },
      ...(options.puzzles !== undefined && { puzzles: options.puzzles }),
      ...(options.status !== undefined && { status: options.status }),
      ...(options.quiz !== undefined && { quiz: options.quiz }),
    }),
  );
}

// State snapshot for builder-purity and negative-case assertions.
export function referenceSnapshot(state: GameState): string {
  return JSON.stringify({
    player: state.player,
    rooms: state.rooms,
    npcs: state.npcs,
    flags: state.flags,
    puzzles: state.puzzles,
    quiz: state.quiz,
    progress: state.progress,
    status: state.status,
    turn: state.turn,
  });
}

// The pinned builder signature (FS8-01): commandReferenceView(state, bundle,
// { conversationActorId?, quizActive }) in src/application/game/viewBuilders.ts.
// Loaded through the shared seam loader so a missing builder fails each test
// on the named export, never on a raw import error.
export type CommandReferenceBuilder = (
  state: GameState,
  bundle: ContentBundle,
  options: {
    readonly conversationActorId?: string;
    readonly quizActive: boolean;
  },
) => CommandReferenceView;

export function loadCommandReferenceBuilder(): Promise<CommandReferenceBuilder> {
  return loadSeam<CommandReferenceBuilder>(
    '../../src/application/game/viewBuilders',
    'commandReferenceView',
    'branch matrix FS8-01 pins commandReferenceView(state, bundle, { conversationActorId?, quizActive }) in src/application/game/viewBuilders.ts',
  );
}

export async function buildReference(
  state: GameState,
  bundle: ContentBundle,
  options: {
    readonly conversationActorId?: string;
    readonly quizActive?: boolean;
  } = {},
): Promise<CommandReferenceView> {
  const build = await loadCommandReferenceBuilder();
  return build(state, bundle, { quizActive: false, ...options });
}

export function commandsOf(view: CommandReferenceView): readonly string[] {
  return view.groups.flatMap((group) =>
    group.entries.map((entry) => entry.command),
  );
}

export function groupCommands(
  view: CommandReferenceView,
  heading: string,
): readonly string[] {
  const group = view.groups.find((entry) => entry.heading === heading);
  return group?.entries.map((entry) => entry.command) ?? [];
}

export function entryOf(view: CommandReferenceView, command: string) {
  return view.groups
    .flatMap((group) => group.entries)
    .find((entry) => entry.command === command);
}

// The room core offered in every live plain-room context (FS8-04).
export const REF_CORE = ['look', 'inventory', 'help'] as const;
