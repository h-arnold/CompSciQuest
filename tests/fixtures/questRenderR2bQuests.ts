// Quest trees for the R2b renderer red tests. Each builder returns a fresh
// literal so one test can mutate a field without touching another.
import type { Data } from './questRender';
import {
  ACTOR,
  ACTOR_ALIASED,
  ACTOR_NAMELESS,
  HAZARD,
  HAZARD_GROUP,
  HAZARD_QUEST,
  HINT,
  ITEM_CACHE,
  NODE_TYPES,
  PUZZLE,
  PUZZLE_MESSAGE,
  PUZZLE_REQUIRED,
  QUIZ,
  ROOM_BAY,
  ROOM_HALL,
  SCENERY_HANGERS,
  SPEC_TOPIC,
  SPEC_TOPIC_TWO,
  STATE_READY,
  STATE_RECRUITED,
  TOPIC_ORDER_A,
  TOPIC_ORDER_B,
  TOPIC_TYPES,
} from './questRenderR2bIds';

function stepEntry(id: string, references: Data, extra: Data = {}): Data {
  return {
    id,
    outline: `Beat ${id}.`,
    narrativePoint: 'startingPoint',
    refs: references,
    ...extra,
  };
}

function chainEntry(id: string, steps: readonly Data[]): Data {
  return { id, outline: `Chain ${id}.`, steps };
}

function groupEntry(
  id: string,
  title: string,
  chains: readonly Data[],
  extra: Data = {},
): Data {
  return {
    id,
    title,
    narrativePoint: 'startingPoint',
    outline: `Group ${id}.`,
    room: ROOM_HALL,
    chains,
    ...extra,
  };
}

function questOf(
  id: string,
  title: string,
  steps: readonly Data[],
  extra: Data = {},
): Data {
  return {
    id,
    title,
    premise: `The premise of ${title}.`,
    goal: `The goal of ${title}.`,
    outline: `The outline of ${title}.`,
    startingPoint: 'The start.',
    midpoint: 'The middle.',
    payoff: 'The end.',
    room: ROOM_HALL,
    specTopics: [SPEC_TOPIC],
    teaching: 'data-types, AO1 taught.',
    completesWith: QUIZ,
    steps,
    ...extra,
  };
}

function idleChain(id: string): Data {
  return chainEntry(id, [stepEntry(`${id}-step`, {})]);
}

export function actorsQuest(): Data {
  const actorStep = stepEntry('step-actor-print', {
    actors: [ACTOR, ACTOR_ALIASED, ACTOR_NAMELESS],
    actorStates: [STATE_RECRUITED, STATE_READY],
  });
  const group = groupEntry('group-actor', 'Actors at work', [
    chainEntry('chain-actor', [actorStep]),
    idleChain('chain-actor-idle'),
  ]);
  const ungrouped = stepEntry(
    'step-actor-ungrouped',
    { actors: [ACTOR] },
    { narrativePoint: 'midpoint' },
  );
  return questOf('quest-actor-printers', 'The Actor Quest', [group, ungrouped]);
}

export function topicsQuest(): Data {
  const topicStep = stepEntry('step-topic-print', {
    topics: [TOPIC_ORDER_A, TOPIC_ORDER_B],
    nodes: [NODE_TYPES],
  });
  const group = groupEntry('group-topic', 'Topics in order', [
    chainEntry('chain-topic', [topicStep]),
    idleChain('chain-topic-idle'),
  ]);
  return questOf('quest-topic-printers', 'The Topic Quest', [group]);
}

export function proofsQuest(): Data {
  const proofStep = stepEntry('step-proof-print', {
    puzzles: [PUZZLE_REQUIRED, PUZZLE_MESSAGE],
    quizzes: [QUIZ],
  });
  const group = groupEntry('group-proof', 'Proofs at work', [
    chainEntry('chain-proof', [proofStep]),
    idleChain('chain-proof-idle'),
  ]);
  return questOf('quest-proof-printers', 'The Proof Quest', [group]);
}

export function hazardQuest(): Data {
  const hazardStep = stepEntry('step-hazard-print', {
    hazards: [HAZARD],
    hints: [HINT],
  });
  const group = groupEntry(
    'group-hazards',
    'The Hazard Group',
    [chainEntry('chain-hazard', [hazardStep]), idleChain('chain-hazard-idle')],
    { hazards: [HAZARD_GROUP] },
  );
  return questOf('quest-hazard-printers', 'The Hazard Quest', [group], {
    hazards: [HAZARD_QUEST],
  });
}

export function duplicateActorQuest(): Data {
  const first = stepEntry('step-actor-first', { actors: [ACTOR] });
  const second = stepEntry(
    'step-actor-second',
    { actors: [ACTOR] },
    { narrativePoint: 'midpoint' },
  );
  return questOf('quest-actor-dedupe', 'The Actor Dedupe Quest', [
    first,
    second,
  ]);
}

export function allSlotsQuest(): Data {
  const allSlots = stepEntry('step-slots', {
    rooms: [ROOM_BAY],
    items: [ITEM_CACHE],
    scenery: [SCENERY_HANGERS],
    actors: [ACTOR],
    actorStates: [STATE_READY],
    topics: [TOPIC_TYPES],
    nodes: [NODE_TYPES],
    puzzles: [PUZZLE],
    quizzes: [QUIZ],
    hazards: [HAZARD],
    hints: [HINT],
  });
  const group = groupEntry('group-slots', 'Every slot once', [
    chainEntry('chain-slots', [allSlots]),
    idleChain('chain-slots-idle'),
  ]);
  return questOf('quest-all-slots', 'The Every Slot Quest', [group]);
}

export function specTopicsQuest(): Data {
  const step = stepEntry('step-spec-topics', {});
  return questOf('quest-spec-topics', 'The Spec Topic Quest', [step], {
    specTopics: [SPEC_TOPIC, SPEC_TOPIC_TWO],
  });
}
