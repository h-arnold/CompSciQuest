// Event formatting contract from application-and-ui.md §6.1: player-facing
// events yield lines, but internal bookkeeping and non-gain scores are
// silent. Exits and numbered options are still shown. FS5-01 supersedes the
// old §6.1 topic-suggested row: the formatter returns no transcript line for
// it (plan UI: bracketed prompt), while the event and Game bookkeeping stay.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../../src/core/events/GameEvent';
import { makeBundle } from '../fixtures/persistence';
import { loadFormatEvent } from '../fixtures/turn';

const EVENTS: readonly GameEvent[] = [
  { type: 'message', text: 'A plain message.' },
  {
    type: 'room-entered',
    room: {
      id: 'room-stub-start',
      title: 'Stub Hall',
      description: 'A small hall.',
      locations: [
        {
          direction: 'north',
          state: 'open',
          name: 'North Room',
          emoji: '🔓',
        },
        {
          direction: 'west',
          state: 'open',
          name: 'West Room',
          emoji: '🔓',
        },
      ],
    },
  },
  {
    type: 'score-changed',
    delta: 2,
    total: 5,
    reason: 'stub award',
  },
  { type: 'topic-completed', topicId: 'topic-1' },
  { type: 'lives-changed', lives: 2 },
  { type: 'game-over', reason: 'lives exhausted', finalScore: 5 },
  { type: 'game-won', finalScore: 5 },
  { type: 'conversation-started', actorId: 'npc-1' },
  { type: 'npc-spoke', actorId: 'npc-1', text: 'Hello there.' },
  { type: 'conversation-ended', actorId: 'npc-1', reason: 'left room' },
  { type: 'topic-suggested', actorId: 'npc-1', text: 'Ask about loops.' },
  { type: 'hazard-triggered', hazardId: 'hazard-1', reason: 'test hazard' },
  { type: 'puzzle-activated', puzzleId: 'puzzle-1' },
  { type: 'puzzle-solved', puzzleId: 'puzzle-1', topicId: 'topic-1' },
  { type: 'quiz-started', quizId: 'quiz-1', actorId: 'npc-1' },
  {
    type: 'question-asked',
    quizId: 'quiz-1',
    questionId: 'question-1',
    prompt: 'Which structure repeats?',
    options: ['A loop', 'A list'],
  },
  {
    type: 'answer-evaluated',
    quizId: 'quiz-1',
    questionId: 'question-1',
    correct: true,
    explanation: 'A loop repeats.',
  },
  {
    type: 'quiz-ended',
    quizId: 'quiz-1',
    passed: true,
    reason: 'pass mark reached',
  },
  { type: 'hint-shown', hintId: 'hint-1', level: 1, text: 'Try the door.' },
  { type: 'hint-penalty-applied', hintId: 'hint-1', delta: -1 },
  { type: 'flag-changed', flag: 'open:door-1', value: true },
  {
    type: 'item-moved',
    itemId: 'lamp',
    fromOwnerId: 'player',
    toOwnerId: 'room-stub-north',
  },
  { type: 'actor-state-changed', actorId: 'npc-1', stateId: 'idle' },
  { type: 'knowledge-gained', actorId: 'npc-1', topicId: 'topic-1' },
  { type: 'node-entered', actorId: 'npc-1', nodeId: 'node-1' },
  { type: 'node-exited', actorId: 'npc-1' },
  {
    type: 'scheduled',
    eventId: 'fuse-1',
    kind: 'fuse',
    remainingTurns: 2,
  },
];

// Canonical GameEvent internal-state group: these must stay in view data, not
// in the player-facing transcript.
// The six non-bookkeeping kinds are owned by ENG8-LOGID-01.
const INTERNAL_STATE_TYPES = new Set<GameEvent['type']>([
  'quiz-started',
  'quiz-ended',
  'hazard-triggered',
  'conversation-started',
  'conversation-ended',
  'hint-penalty-applied',
  'flag-changed',
  'item-moved',
  'actor-state-changed',
  'knowledge-gained',
  'node-entered',
  'node-exited',
  'scheduled',
]);

// These have their own replacements on later branches (Activation and
// SuccessIds coverage); this slice asserts no wording for them.
const SIBLING_OWNED_TYPES = new Set<GameEvent['type']>([
  'puzzle-activated',
  'puzzle-solved',
]);

const NO_GAIN_SCORES: readonly Extract<
  GameEvent,
  { readonly type: 'score-changed' }
>[] = [
  {
    type: 'score-changed',
    delta: 0,
    total: 5,
    reason: 'room:room-stub-start',
  },
  { type: 'score-changed', delta: -1, total: 4, reason: 'hint:hint-1' },
];

describe('formatEvent', () => {
  it('MD-STATUS-01: room-entered yields exactly heading, real blank entry, description and exits', async () => {
    const formatEvent = await loadFormatEvent();
    const bundle = makeBundle();

    expect(formatEvent(EVENTS[1]!, bundle)).toEqual([
      '## Stub Hall',
      '',
      'A small hall.',
      'Exits:',
      '🔓**North:** North Room',
      '🔓**West:** West Room',
    ]);
  });

  it('regression: roomDescription message with structured lines preserves internal newlines', async () => {
    const formatEvent = await loadFormatEvent();
    const bundle = makeBundle();
    const lines = [
      '## Stub Hall',
      '',
      'First paragraph.\n\nSecond paragraph.',
      'Exits:',
      '🔓**North:** North Room',
    ];

    expect(
      formatEvent(
        {
          type: 'message',
          text: lines.join('\n'),
          roomDescription: true,
          lines,
        },
        bundle,
      ),
    ).toEqual(lines);
  });

  it('W7C-18: the game-over line uses a colon and a full stop, not an em dash', async () => {
    const formatEvent = await loadFormatEvent();

    expect(
      formatEvent(
        { type: 'game-over', reason: 'lives exhausted', finalScore: 5 },
        makeBundle(),
      ),
    ).toEqual(['Game over: lives exhausted. Final score: 5.']);
  });

  it('FS5-01: topic-suggested returns no transcript line', async () => {
    const formatEvent = await loadFormatEvent();
    const bundle = makeBundle();

    expect(
      formatEvent(
        { type: 'topic-suggested', actorId: 'npc-1', text: 'Ask about loops.' },
        bundle,
      ),
    ).toEqual([]);
  });

  it('FS5-05: surrounding npc-spoke and message lines keep their order with no blank or placeholder for topic-suggested', async () => {
    const formatEvent = await loadFormatEvent();
    const bundle = makeBundle();
    const batch: readonly GameEvent[] = [
      { type: 'npc-spoke', actorId: 'npc-1', text: 'Hello there.' },
      { type: 'topic-suggested', actorId: 'npc-1', text: 'Ask about loops.' },
      { type: 'message', text: 'A plain message.' },
    ];

    expect(batch.flatMap((event) => formatEvent(event, bundle))).toEqual([
      'Hello there.',
      'A plain message.',
    ]);
  });

  it('P-TURN-11 (ENG5-SCOREGAIN-01): player-facing events yield lines; internal bookkeeping and non-gain scores stay silent', async () => {
    const formatEvent = await loadFormatEvent();
    const bundle = makeBundle();

    // FS5-01: topic-suggested is render-suppressed, so it is neither a
    // player-facing line here nor internal-state bookkeeping; FS5-01 and
    // FS5-05 above own its silent result.
    const playerFacing = EVENTS.filter(
      (event) =>
        event.type !== 'score-changed' &&
        event.type !== 'topic-suggested' &&
        !INTERNAL_STATE_TYPES.has(event.type) &&
        !SIBLING_OWNED_TYPES.has(event.type),
    );
    for (const event of playerFacing) {
      expect(
        formatEvent(event, bundle).length,
        `${event.type} must render a line`,
      ).toBeGreaterThan(0);
    }

    const silentEvents = EVENTS.filter((entry) =>
      INTERNAL_STATE_TYPES.has(entry.type),
    );
    for (const event of silentEvents) {
      expect(
        formatEvent(event, bundle),
        `${event.type} must render no lines`,
      ).toEqual([]);
    }

    for (const event of NO_GAIN_SCORES) {
      expect(
        formatEvent(event, bundle),
        `score-changed with delta ${event.delta} must render no lines`,
      ).toEqual([]);
    }

    const roomLines = formatEvent(EVENTS[1]!, bundle).join('\n');
    expect(roomLines).toContain('Stub Hall');
    expect(roomLines).toContain('A small hall.');
    expect(roomLines).toContain('Exits:');
    expect(roomLines).toContain('**North:** North Room');
    expect(roomLines).toContain('**West:** West Room');

    const questionLines = formatEvent(EVENTS[15]!, bundle).join('\n');
    expect(questionLines).toContain('1. A loop');
    expect(questionLines).toContain('2. A list');
  });
});
