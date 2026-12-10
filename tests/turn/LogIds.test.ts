// ENG8-LOGID-01 — internal IDs must not leak into the player-facing log.
// Authority: all internal-state lines are suppressed in formatEvent;
// src/core/events/GameEvent.ts is the canonical event union.
// Every collaborator is injected; no clock, storage, random source or DOM.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../../src/core/events/GameEvent';
import { makeBundle } from '../fixtures/persistence';
import { loadFormatEvent } from '../fixtures/turn';

// The six event kinds owned by this slice. Their payloads use internal
// developer identifiers verbatim.
const INTERNAL_STATE_EVENTS: readonly GameEvent[] = [
  {
    type: 'quiz-started',
    quizId: 'quiz-example',
    actorId: 'npc-example',
  },
  {
    type: 'quiz-ended',
    quizId: 'quiz-example',
    passed: false,
    reason: 'the quiz was failed',
  },
  {
    type: 'hazard-triggered',
    hazardId: 'hazard-overheated',
    reason: 'overheated',
  },
  { type: 'conversation-started', actorId: 'npc-example' },
  {
    type: 'conversation-ended',
    actorId: 'npc-example',
    reason: 'left room',
  },
  { type: 'hint-penalty-applied', hintId: 'hint-example', delta: -1 },
];

// Player-facing controls retained by the settled decision. Wording owned by
// sibling event tests (ScoreGain score wording, AnswerFeedback prefix,
// Activation/SuccessIds puzzle and topic messages) is deliberately not
// asserted here. FS5-01 removes topic-suggested from this set: it is
// render-suppressed (canonical pin in tests/turn/formatEvent.test.ts).
const PLAYER_FACING_EVENTS: readonly GameEvent[] = [
  { type: 'message', text: 'A narrow corridor hums.' },
  {
    type: 'npc-spoke',
    actorId: 'npc-example',
    text: 'The pattern repeats.',
  },
  {
    type: 'hint-shown',
    hintId: 'hint-example',
    level: 1,
    text: 'Try the switch.',
  },
  {
    type: 'answer-evaluated',
    quizId: 'quiz-example',
    questionId: 'question-loops',
    correct: true,
    explanation: 'A loop repeats.',
  },
  {
    type: 'room-entered',
    room: {
      id: 'room-example',
      title: 'Example Room',
      description: 'A room of ticking switches.',
      locations: [
        {
          direction: 'north',
          state: 'open',
          name: 'North Room',
          emoji: '🔓',
        },
      ],
    },
  },
  {
    type: 'question-asked',
    quizId: 'quiz-example',
    questionId: 'question-loops',
    prompt: 'Which structure repeats?',
    options: ['A loop', 'A list'],
  },
  {
    type: 'score-changed',
    delta: 2,
    total: 5,
    reason: 'room:room-example',
  },
  { type: 'topic-completed', topicId: 'topic-1' },
  { type: 'lives-changed', lives: 2 },
  { type: 'game-over', reason: 'lives exhausted', finalScore: 5 },
  { type: 'game-won', finalScore: 9 },
];

// Bookkeeping events with the other two verbatim leaked identifiers.
const LEAKED_BOOKKEEPING_EVENTS: readonly GameEvent[] = [
  {
    type: 'node-entered',
    actorId: 'npc-example',
    nodeId: 'node-example-demonstration',
  },
  {
    type: 'actor-state-changed',
    actorId: 'npc-example',
    stateId: 'actorstate-example-witnessing',
  },
];

const INTERNAL_ID =
  /\b(?:node|actorstate|quiz|hazard|puzzle|npc|hint|question|room|item|flag|scheduled|event)-[a-z0-9-]+/i;

describe('formatEvent — ENG8-LOGID-01', () => {
  for (const event of INTERNAL_STATE_EVENTS) {
    it(`ENG8-LOGID-01: ${event.type} emits no player-facing transcript line`, async () => {
      const formatEvent = await loadFormatEvent();
      const bundle = makeBundle();

      expect(
        formatEvent(event, bundle),
        `${event.type} must emit no transcript line`,
      ).toEqual([]);
    });
  }

  it('ENG8-LOGID-01: player-facing controls still render their genuine game text', async () => {
    const formatEvent = await loadFormatEvent();
    const bundle = makeBundle();

    for (const event of PLAYER_FACING_EVENTS) {
      expect(
        formatEvent(event, bundle).length,
        `${event.type} must render player-facing text`,
      ).toBeGreaterThan(0);
    }

    // Text carried by the event itself is the contract, not formatter wording.
    const rendered = PLAYER_FACING_EVENTS.flatMap((event) =>
      formatEvent(event, bundle),
    ).join('\n');
    for (const text of [
      'A narrow corridor hums.',
      'The pattern repeats.',
      'Try the switch.',
      'A loop repeats.',
      'Example Room',
      'A room of ticking switches.',
      'Exits:',
      'Which structure repeats?',
      '1. A loop',
      '2. A list',
    ]) {
      expect(rendered, `${text} must appear in player-facing output`).toContain(
        text,
      );
    }
  });

  it('ENG8-LOGID-01: a mixed batch interleaving internal and player-facing events leaks no internal IDs', async () => {
    const formatEvent = await loadFormatEvent();
    const bundle = makeBundle();
    const mixed: readonly GameEvent[] = [
      INTERNAL_STATE_EVENTS[0]!,
      PLAYER_FACING_EVENTS[0]!,
      LEAKED_BOOKKEEPING_EVENTS[0]!,
      INTERNAL_STATE_EVENTS[1]!,
      PLAYER_FACING_EVENTS[1]!,
      LEAKED_BOOKKEEPING_EVENTS[1]!,
      INTERNAL_STATE_EVENTS[2]!,
      // FS5-01: indices shifted after topic-suggested left PLAYER_FACING_EVENTS
      // (room-entered is now [4], hint-shown [2], question-asked [5], score [6]).
      PLAYER_FACING_EVENTS[4]!,
      INTERNAL_STATE_EVENTS[3]!,
      PLAYER_FACING_EVENTS[2]!,
      INTERNAL_STATE_EVENTS[4]!,
      PLAYER_FACING_EVENTS[5]!,
      INTERNAL_STATE_EVENTS[5]!,
      PLAYER_FACING_EVENTS[6]!,
    ];

    const renderedLines = mixed.flatMap((event) => formatEvent(event, bundle));
    const allLines = renderedLines.join('\n');

    for (const event of INTERNAL_STATE_EVENTS) {
      expect(
        formatEvent(event, bundle),
        `${event.type} must stay silent in a mixed batch`,
      ).toEqual([]);
    }
    expect(allLines).not.toMatch(INTERNAL_ID);
    for (const leak of [
      'Quiz quiz-example started.',
      'Quiz quiz-example failed:',
      'node-example-demonstration',
      'actorstate-example-witnessing',
    ]) {
      expect(allLines, `${leak} must not reach the log`).not.toContain(leak);
    }
    for (const text of [
      'A narrow corridor hums.',
      'The pattern repeats.',
      'Try the switch.',
      'Example Room',
      'Which structure repeats?',
    ]) {
      expect(allLines, `${text} must remain in the log`).toContain(text);
    }
  });
});
