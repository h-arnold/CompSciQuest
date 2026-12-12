// Topic attribution fixtures for the quest renderer default render
// (matrix QR-ATT-*, quests.md §8 intended shape). The R2b base set already
// owns the order topics and their node; this module adds one topic per
// `ResponseStrategy` kind plus the malformed, task-list and dedupe shapes the
// attribution rows name, and names the response prose the rows assert. Every
// card is a declared in-memory literal: no file system, clock or randomness.
import type { MemoryContentIo } from './contentToolchain';
import { NPCS_PATH, type Data } from './questRender';
import { ACTOR, r2bIo } from './questRenderR2b';

// Quest IDs.
export const MIXED_QUEST = 'quest-attrib-mixed';
export const SINGLE_ABSENT_QUEST = 'quest-attrib-single-absent';
export const UNKNOWN_KIND_QUEST = 'quest-attrib-unknown-kind';
export const TASK_QUEST = 'quest-attrib-task';
export const DEDUPE_QUEST = 'quest-attrib-dedupe';
export const MIXED_STEP = 'step-attrib-mixed';

// Topics with one per-kind scenario; the rotating one has three responses.
export const TOPIC_ROTATING = 'topic-attrib-rotating';
export const TOPIC_SEQUENCE = 'topic-attrib-sequence';
export const TOPIC_ONCE = 'topic-attrib-once';
export const TOPIC_ONCE_SINGLE = 'topic-attrib-once-single';

// Malformed data: absent `strategy` (decision 1) and an unknown kind
// (decision 2), each with several entries and one with a single entry.
export const TOPIC_ABSENT = 'topic-attrib-absent';
export const TOPIC_UNKNOWN = 'topic-attrib-unknown';
export const TOPIC_UNKNOWN_SINGLE = 'topic-attrib-unknown-single';

// Task-list prompt (decision 5), the long prompt that must wrap, and the
// dedupe topic that returns at a later step.
export const TOPIC_TASK = 'topic-attrib-task';
export const TOPIC_WRAP = 'topic-attrib-wrap';
export const TOPIC_DUP = 'topic-attrib-dup';
export const TOPIC_NEXT = 'topic-attrib-next';

// The R2b response texts the re-pinned rows assert.
export const FIRST_RESPONSE = 'The first response.';
export const SECOND_RESPONSE = 'The second response.';
export const CLOSING_RESPONSE = 'The closing response.';
export const GATED_FIRST_RESPONSE = 'The gated first response.';
export const BARE_FIRST_RESPONSE = 'Bare first response.';
export const BARE_SECOND_RESPONSE = 'Bare second response.';

// The unknown kind never enters the ResponseStrategy union, so the render
// must print the raw word rather than map it to a known strategy.
export const UNKNOWN_KIND = 'banner';
export const KNOWN_KINDS = ['rotating', 'sequence', 'once'] as const;

// A prompt longer than the 100-column action line, so the wrap is forced.
export const LONG_PROMPT =
  '(You know what the right answer is, Priya. You know what the right ' +
  'answer is, and you have known it ever since the dispatch office emptied, ' +
  'so say it out loud before the gauges settle again, because the archive ' +
  'only listens while the needle is still, and the needle will not stay ' +
  'still for very long.)';

// A Markdown task-list prompt, printed verbatim per decision 5.
export const LONG_TASK_PROMPT =
  '- [ ] (You follow the cable past the cooling rack and into the secondary ' +
  'archive, where the punch cards are stored out of order and the shelves ' +
  'have not been relabelled since the last audit.)';

function topicOf(
  id: string,
  prompt: string,
  responses: readonly unknown[],
  strategy?: unknown,
): Data {
  const record: Data = {
    id,
    actorId: ACTOR,
    responses,
    effects: [],
    prompt,
  };
  if (strategy !== undefined) record['strategy'] = strategy;
  return record;
}

function attributionTopics(): readonly Data[] {
  return [
    topicOf(
      TOPIC_ROTATING,
      '(Why has the cycle stalled?)',
      [
        'The cycle stalls on the second register.',
        'The second register waits for a run.',
        'A run starts once the door closes.',
      ],
      { kind: 'rotating' },
    ),
    topicOf(
      TOPIC_SEQUENCE,
      '(Which number comes next?)',
      ['Count the columns from zero.', 'Then count the rows from one.'],
      { kind: 'sequence' },
    ),
    topicOf(
      TOPIC_ONCE,
      '(What do you need from me, Priya?)',
      [
        'I need the register cache.',
        'I need the sorting plate.',
        'I need the quiz answer.',
      ],
      { kind: 'once' },
    ),
    topicOf(
      TOPIC_ONCE_SINGLE,
      '(Priya, do you know the right answer?)',
      ['I know the right answer.'],
      { kind: 'once' },
    ),
    // No `strategy` key at all: malformed data, decided reading in QR-ATT-12.
    topicOf(TOPIC_ABSENT, '(Does the archive hold the answer?)', [
      'The archive holds one answer.',
      'The archive holds a second answer.',
      'The archive holds a third answer.',
    ]),
    topicOf(
      TOPIC_UNKNOWN,
      '(Why does the banner never fall?)',
      ['The banner is a warning.', 'The banner is a label.'],
      { kind: UNKNOWN_KIND },
    ),
    topicOf(
      TOPIC_UNKNOWN_SINGLE,
      '(Is the banner a warning?)',
      ['The banner is a warning.'],
      { kind: UNKNOWN_KIND },
    ),
    topicOf(TOPIC_TASK, LONG_TASK_PROMPT, ['The cable runs to the archive.'], {
      kind: 'once',
    }),
    topicOf(
      TOPIC_WRAP,
      LONG_PROMPT,
      ['The right answer is stored in the cache.'],
      { kind: 'once' },
    ),
    topicOf(
      TOPIC_DUP,
      '(Where did the cache end up?)',
      ['The cache sits under the bench.'],
      { kind: 'once' },
    ),
    topicOf(
      TOPIC_NEXT,
      '(Who keeps the archive index?)',
      ['The index is kept by the archivist.'],
      { kind: 'once' },
    ),
  ];
}

// The R2b base cards (same area, actor and state) extended with the
// attribution topics, so one render harness serves every row.
export function attributionIo(quests: readonly Data[]): MemoryContentIo {
  const io = r2bIo(quests);
  const card = JSON.parse(io.contentOf(NPCS_PATH)) as Data;
  const topics = card['conversationTopics'];
  if (!Array.isArray(topics)) {
    throw new TypeError('attribution fixture: npcs card has no topics');
  }
  topics.push(...attributionTopics());
  io.writeFile(NPCS_PATH, JSON.stringify(card));
  return io;
}

function stepEntry(
  id: string,
  references: Data,
  narrativePoint = 'startingPoint',
): Data {
  return {
    id,
    outline: `Beat ${id}.`,
    narrativePoint,
    refs: references,
  };
}

// The R2b quest shell: one group with one chain so a group slice is
// available, then the given extra steps at the quest level.
function questOf(
  id: string,
  title: string,
  first: Data,
  extraSteps: readonly Data[],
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
    room: 'room-binary-hall',
    specTopics: ['data-types'],
    teaching: 'data-types, AO1 taught.',
    completesWith: 'quiz-data-types',
    steps: [
      {
        id: `group-${id}`,
        title: `Group ${title}`,
        narrativePoint: 'startingPoint',
        outline: `Group ${id}.`,
        room: 'room-binary-hall',
        chains: [
          { id: `chain-${id}`, outline: `Chain ${id}.`, steps: [first] },
          {
            id: `chain-${id}-idle`,
            outline: `Chain ${id} idle.`,
            steps: [stepEntry(`step-${id}-idle`, {})],
          },
        ],
      },
      ...extraSteps,
    ],
  };
}

// QR-ATT-01..08, QR-ATT-11 and QR-ATT-12: the rotating and sequence ladders,
// the node-embedded R2b order topics, the once ladder and the long wrapping
// prompt, one topic per step. Later steps start at the quest level and step
// back to `startingPoint`, so the narrative-point order check stays quiet.
export function mixedQuest(): Data {
  return questOf(
    MIXED_QUEST,
    'The Mixed Quest',
    stepEntry(MIXED_STEP, {
      topics: [TOPIC_ROTATING, TOPIC_SEQUENCE],
      nodes: ['node-embedded-order-topic'],
    }),
    [
      stepEntry('step-attrib-once', { topics: [TOPIC_ONCE] }),
      stepEntry('step-attrib-wrap', { topics: [TOPIC_WRAP] }),
    ],
  );
}

// QR-ATT-03 and QR-ATT-12: one single-entry topic and one multi-entry topic
// with no `strategy` key at all.
export function singleAndAbsentQuest(): Data {
  return questOf(
    SINGLE_ABSENT_QUEST,
    'The Malformed Quest',
    stepEntry('step-attrib-single', { topics: [TOPIC_ONCE_SINGLE] }),
    [stepEntry('step-attrib-absent', { topics: [TOPIC_ABSENT] })],
  );
}

// QR-ATT-13: an unknown kind with several entries and one with a single.
export function unknownKindQuest(): Data {
  return questOf(
    UNKNOWN_KIND_QUEST,
    'The Unknown Kind Quest',
    stepEntry('step-attrib-unknown', {
      topics: [TOPIC_UNKNOWN, TOPIC_UNKNOWN_SINGLE],
    }),
    [],
  );
}

// QR-ATT-14: the task-list prompt, then the topic whose prose runs into the
// item artefact that follows it in the same step.
export function taskPromptQuest(): Data {
  return questOf(
    TASK_QUEST,
    'The Task Prompt Quest',
    stepEntry('step-attrib-task', {
      topics: [TOPIC_TASK, TOPIC_NEXT],
      items: ['item-register-cache'],
    }),
    [],
  );
}

// QR-ATT-09: the topic prints in full at the first step and reduces to the
// pointer at the later step.
export function dedupeQuest(): Data {
  return questOf(
    DEDUPE_QUEST,
    'The Dedupe Quest',
    stepEntry('step-attrib-first', { topics: [TOPIC_DUP] }),
    [stepEntry('step-attrib-second', { topics: [TOPIC_DUP] }, 'midpoint')],
  );
}
