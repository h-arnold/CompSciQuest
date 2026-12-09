// Deterministic in-memory fixtures for conditional-text variant validation
// (feature-32 S2a; conditional-text.md §Content pipeline, §Validation).
// Cards are declared literals in the ParsedCardSet shape the gates already
// consume; no YAML card under docs/content is read and nothing is written.
// The card set declares every catalogue class a variant `when` can name, so
// resolution cases change exactly one identifier.
import {
  parsedCard,
  parsedSet,
  type Finding,
  type ParsedCardSet,
} from './contentToolchain';
import type { ContentProblem } from './content';

export type Data = Record<string, unknown>;

export const VARIANT_ROOMS_PATH = 'zone-alpha/rooms.yaml';
export const VARIANT_NPCS_PATH = 'zone-alpha/npcs.yaml';
export const VARIANT_SPEC_PATH = 'spec-topics.yaml';
export const VARIANT_SECOND_ROOMS_PATH = 'zone-alpha/elsewhere.yaml';

export const ROOM_ID = 'room-alpha';
export const OTHER_ROOM_ID = 'room-beta';
export const ITEM_ID = 'item-alpha';
export const OTHER_ITEM_ID = 'item-beta';
export const ACTOR_ID = 'npc-alpha';
export const WORLD_ID = 'world-alpha';
export const AREA_ID = 'area-alpha';
export const OTHER_WORLD_ID = 'world-other';
export const OTHER_AREA_ID = 'area-other';
export const SPEC_TOPIC_ID = 'data-types';
export const DECLARED_ORPHAN_TOPIC_ID = 'declared-orphan-topic';
export const CONVERSATION_TOPIC_ID = 'topic-conversation-alpha';
export const PRODUCED_FLAG = 'flag-alpha';

export function variant(when: unknown, text = 'Variant text.'): Data {
  return { when, text };
}

export function block(
  variants: readonly Data[],
  defaultText = 'Base text.',
): Data {
  return { default: defaultText, variants };
}

export function flagSet(flag = PRODUCED_FLAG): Data {
  return { kind: 'flag-set', flag };
}

export interface VariantCardOptions {
  readonly description?: unknown;
  readonly exits?: unknown;
  readonly itemOverrides?: Data;
  readonly conversationEffects?: unknown;
  readonly topicResponses?: readonly unknown[];
}

function itemEntry(overrides: Data = {}): Data {
  return {
    id: ITEM_ID,
    name: 'Alpha item',
    aliases: ['alpha'],
    portable: true,
    description: 'Alpha item text.',
    initialRoom: ROOM_ID,
    ...overrides,
  };
}

function alphaRoom(options: VariantCardOptions): Data {
  return {
    id: ROOM_ID,
    title: 'Room Alpha',
    description: options.description ?? 'Base room text.',
    exits: options.exits ?? [
      { direction: 'east', targetRoomId: OTHER_ROOM_ID },
    ],
    // `flag-alpha` has a live producer, so flag-graph stays silent unless a
    // test deliberately consumes an unproduced flag.
    entryEffects: [{ kind: 'set-flag', flag: PRODUCED_FLAG, value: true }],
    score: 0,
  };
}

function betaRoom(): Data {
  return {
    id: OTHER_ROOM_ID,
    title: 'Room Beta',
    description: 'Other room text.',
    exits: [{ direction: 'west', targetRoomId: ROOM_ID }],
    score: 0,
  };
}

export function variantRoomCards(
  options: VariantCardOptions = {},
): ParsedCardSet {
  return parsedSet(
    parsedCard(VARIANT_ROOMS_PATH, {
      kind: 'area',
      areaId: 'zone-alpha',
      definition: {
        id: AREA_ID,
        worldId: WORLD_ID,
        name: 'Area Alpha',
        startRoomId: ROOM_ID,
        lives: 3,
      },
      areas: [
        {
          id: OTHER_AREA_ID,
          worldId: OTHER_WORLD_ID,
          name: 'Area Other',
          roomIds: [OTHER_ROOM_ID],
          startRoomId: OTHER_ROOM_ID,
          lives: 3,
        },
      ],
      worlds: [
        {
          id: WORLD_ID,
          name: 'World Alpha',
          areaIds: [AREA_ID],
          startAreaId: AREA_ID,
          lives: 3,
        },
        {
          id: OTHER_WORLD_ID,
          name: 'World Other',
          areaIds: [OTHER_AREA_ID],
          startAreaId: OTHER_AREA_ID,
          lives: 3,
        },
      ],
      rooms: [alphaRoom(options), betaRoom()],
      items: [
        itemEntry(options.itemOverrides),
        {
          id: OTHER_ITEM_ID,
          name: 'Beta item',
          aliases: ['beta'],
          portable: true,
          description: 'Beta item text.',
          initialRoom: OTHER_ROOM_ID,
        },
      ],
    }),
    parsedCard(VARIANT_NPCS_PATH, {
      kind: 'npc',
      areaId: 'zone-alpha',
      actors: [
        {
          id: ACTOR_ID,
          aliases: ['archivist'],
          initialStateId: 'actorstate-ready',
        },
      ],
      actorStates: [
        {
          id: 'actorstate-ready',
          stateDesc: 'Ready to explain.',
          specialDesc: 'An archivist waits.',
        },
        {
          id: 'actorstate-other',
          stateDesc: 'Elsewhere in a conversation.',
          specialDesc: 'Another waited-for figure.',
        },
      ],
      conversationTopics: [
        {
          id: CONVERSATION_TOPIC_ID,
          actorId: ACTOR_ID,
          match: { kind: 'askTell', objectIds: [SPEC_TOPIC_ID] },
          isActive: flagSet(),
          responses: options.topicResponses ?? ['Conversation text.'],
          strategy: { kind: 'once' },
          effects: options.conversationEffects ?? [],
          prompt: '(Ask about data types.)',
        },
      ],
      conversationNodes: [
        {
          id: 'node-alpha',
          actorId: ACTOR_ID,
          isSticky: false,
          topicIds: [CONVERSATION_TOPIC_ID],
          defaultTopicId: CONVERSATION_TOPIC_ID,
        },
      ],
      puzzles: [
        {
          id: 'puzzle-alpha',
          topicId: SPEC_TOPIC_ID,
          score: 0,
          requirements: [],
          onSolve: [],
          dependsOn: [],
        },
      ],
      quizzes: [
        {
          id: 'quiz-alpha',
          actorId: ACTOR_ID,
          topicId: SPEC_TOPIC_ID,
          score: 0,
          questionIds: ['q-alpha-1'],
          passMark: 1,
          onPass: [
            {
              kind: 'set-flag',
              flag: 'quiz-passed:quiz-alpha',
              value: true,
            },
            { kind: 'complete-topic', topicId: SPEC_TOPIC_ID },
          ],
          onFail: [],
        },
      ],
      questions: [
        {
          id: 'q-alpha-1',
          prompt: 'Which type holds text?',
          options: ['string', 'character'],
          correctOptionIds: [0],
          explanation: 'A string holds characters.',
        },
      ],
    }),
    parsedCard(VARIANT_SPEC_PATH, {
      kind: 'spec-topics',
      topics: [
        {
          id: SPEC_TOPIC_ID,
          title: 'Data types',
          specReference: '§1.2.1',
          codeLocation: 'src/content/authored/rooms.ts',
          status: 'covered',
          evidence: 'The alpha room teaches the five types.',
          roomIds: [ROOM_ID],
          maxScore: 10,
        },
        {
          id: DECLARED_ORPHAN_TOPIC_ID,
          title: 'Declared orphan topic',
          specReference: '§1.2.2',
          codeLocation: 'src/content/authored/rooms.ts',
          status: 'covered',
          evidence: 'Declared in the registry only.',
          roomIds: [],
          maxScore: 0,
        },
      ],
    }),
  );
}

// Cards whose owning room lives on a second rooms card, so a finding path
// assertion can tell the owning card from the first card in the set.
export function variantCardsWithSecondRoomCard(
  description: unknown,
): ParsedCardSet {
  const base = variantRoomCards({ description });
  const first = base.cards[0];
  if (first === undefined) return base;
  const rooms = first.data['rooms'];
  const firstRooms = Array.isArray(rooms)
    ? rooms.filter(
        (room) =>
          typeof room === 'object' &&
          room !== null &&
          (room as Data)['id'] === OTHER_ROOM_ID,
      )
    : [];
  return parsedSet(
    parsedCard(first.path, { ...first.data, rooms: firstRooms }),
    parsedCard(VARIANT_SECOND_ROOMS_PATH, {
      kind: 'area',
      areaId: 'zone-alpha',
      rooms: [
        {
          id: ROOM_ID,
          title: 'Room Alpha',
          description,
          exits: [{ direction: 'west', targetRoomId: OTHER_ROOM_ID }],
          score: 0,
        },
      ],
    }),
    ...base.cards.slice(1),
  );
}

export function gateFindings(
  findings: readonly Finding[],
  gate: string,
): readonly Finding[] {
  return findings.filter((finding) => finding.gate === gate);
}

export function mentions(
  findings: readonly Finding[],
  token: string,
): readonly Finding[] {
  return findings.filter(
    (finding) =>
      finding.message.includes(token) ||
      finding.entry.includes(token) ||
      finding.path.includes(token),
  );
}

export function problemsMention(
  problems: readonly ContentProblem[],
  token: string,
): readonly string[] {
  return problems
    .map((problem) => problem.message)
    .filter((message) => message.includes(token));
}
