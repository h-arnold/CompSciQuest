// QNO-01..QNO-08, QNO-11, QNO-13a..13c: combat.md §4 accepts `answer N`, a bare
// `N` and exact option text. QNO-09 and QNO-10 (conversation panel precedence)
// are covered by tests/parser/ConversationCommands.test.ts::P-03. N is the
// 1-based number shown beside each option (§3 step 4), so a
// purely numeric token must select that displayed number even when another
// option's TEXT is the same digits. Exact option text still resolves when it is
// not purely numeric. An unsafe integer cannot name any displayed option, so it
// falls back to exact text and then to the quiz's out-of-range reply
// (QNO-13a..13c). The reproduced case is q-and-01 in
// docs/content/1-6-logical-operators/quizzes.yaml: options
// ['0', '1', '1, because B is 1 and one of us is enough'] are displayed as
// 1. 0, 2. 1, 3. 1, because..., so typing 1 must select option 1, not option 2.
// Resolution is observed only through the returned Command
// (application-and-ui.md §5); the fixtures are in-memory only.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Command } from '../../src/core/commands/Command';
import type { GameState } from '../../src/core/GameState';
import { OUT_OF_RANGE } from '../../src/core/combat/QuizSystem';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  messageTexts,
  readSave,
} from '../fixtures/authored';
import { catalogueOf } from '../fixtures/persistence';
import { makeParserBundle, makeParserState } from '../fixtures/parser';
import { loadSeam } from '../fixtures/seams';

type GameCommandResolver = (
  raw: string,
  state: GameState,
  bundle: ContentBundle,
) => Command;

const QUIZ_ID = 'quiz-stub';
const QUESTION_ID = 'question-stub';
// The q-and-01 options: option 1 text is '0', option 2 text is '1'.
const Q_AND_01_OPTIONS: readonly string[] = [
  '0',
  '1',
  '1, because B is 1 and one of us is enough',
];
// Beyond Number.MAX_SAFE_INTEGER the token cannot be a displayed option number.
const HUGE = '99999999999999999999';
const AUTHORED_QUIZ_ID = 'quiz-relay-types';

function loadResolver(): Promise<GameCommandResolver> {
  return loadSeam<GameCommandResolver>(
    '../../src/application/commandResolution',
    'resolveGameCommand',
    'combat.md §4 (answer N, bare N, exact option text); §3 step 4 (1-based)',
  );
}

function quizBundle(
  options: readonly string[] = Q_AND_01_OPTIONS,
): ContentBundle {
  const base = makeParserBundle();
  return {
    ...base,
    quizzes: catalogueOf([
      {
        id: QUIZ_ID,
        actorId: 'npc-1',
        topicId: 'topic-1',
        score: 0,
        questionIds: [QUESTION_ID],
        passMark: 1,
        onPass: [],
        onFail: [],
      },
    ]),
    questions: catalogueOf([
      {
        id: QUESTION_ID,
        prompt: 'Choose the answer.',
        options,
        correctOptionIds: [0],
        explanation: 'B is 1 and one of us is enough.',
      },
    ]),
  };
}

function activeQuizState(): GameState {
  return makeParserState({
    quiz: {
      activeQuizId: QUIZ_ID,
      questionIds: [QUESTION_ID],
      index: 0,
      correctCount: 0,
      answers: [],
    },
  });
}

// The same stub question inside the authored world, so QNO-13c can run the
// token through the real game pipeline (QuizSystem owns the out-of-range reply).
function authoredQuizBundle(options: readonly string[]): ContentBundle {
  const quiz = authoredBundle.quizzes.getById(AUTHORED_QUIZ_ID);
  if (quiz === undefined) {
    throw new Error(`The authored quiz '${AUTHORED_QUIZ_ID}' is missing.`);
  }
  return {
    ...authoredBundle,
    quizzes: catalogueOf([
      { ...quiz, questionIds: [QUESTION_ID], passMark: 1 },
    ]),
    questions: quizBundle(options).questions,
  };
}

function snapshot(state: GameState): string {
  return JSON.stringify(state);
}

describe('QNO numeric quiz options', () => {
  it('QNO-01: bare 1 selects displayed option 1, not the option whose text is 1', async () => {
    const resolve = await loadResolver();
    const state = activeQuizState();
    const bundle = quizBundle();
    const before = snapshot(state);

    expect
      .soft(
        resolve('1', state, bundle),
        'typing 1 must select the displayed option number (combat.md §3 step 4), not option text',
      )
      .toEqual({ kind: 'answer', option: 1 });
    expect
      .soft(
        resolve('1', state, bundle),
        'option 2 has the text 1; the number must win over the text',
      )
      .not.toEqual({ kind: 'answer', option: 2 });
    expect.soft(snapshot(state)).toBe(before);
  });

  it('QNO-02: a bare number above the option count stays an answer for the quiz to reject', async () => {
    const resolve = await loadResolver();
    const state = activeQuizState();
    const options: readonly string[] = [
      'Binary digits',
      'Decimal digits',
      'Hexadecimal digits',
      'Octal digits',
    ];
    const bundle = quizBundle(options);
    const before = snapshot(state);

    expect
      .soft(
        resolve(String(options.length + 1), state, bundle),
        'an out-of-range bare number must reach QuizSystem as an answer, not become unknown',
      )
      .toEqual({ kind: 'answer', option: options.length + 1 });
    expect.soft(snapshot(state)).toBe(before);
  });

  it('QNO-03: bare 0 stays on the 1-based seam as option 0, not option text 0', async () => {
    const resolve = await loadResolver();
    const state = activeQuizState();
    const bundle = quizBundle();
    const before = snapshot(state);

    expect
      .soft(
        resolve('0', state, bundle),
        'the lower out-of-range boundary is the number 0; QuizSystem owns the rejection',
      )
      .toEqual({ kind: 'answer', option: 0 });
    expect
      .soft(
        resolve('0', state, bundle),
        'option 1 has the text 0; the number must win over the text',
      )
      .not.toEqual({ kind: 'answer', option: 1 });
    expect.soft(snapshot(state)).toBe(before);
  });

  it('QNO-04: exact non-numeric option text resolves to its 1-based option number', async () => {
    const resolve = await loadResolver();
    const state = activeQuizState();
    const bundle = quizBundle(['red', 'green', 'blue']);
    const before = snapshot(state);

    expect
      .soft(
        resolve('green', state, bundle),
        'exact option text stays an accepted form (combat.md §4)',
      )
      .toEqual({ kind: 'answer', option: 2 });
    expect.soft(snapshot(state)).toBe(before);
  });

  it('QNO-05: numeric-leading but non-numeric text still resolves by full text', async () => {
    const resolve = await loadResolver();
    const state = activeQuizState();
    const bundle = quizBundle();
    const before = snapshot(state);

    expect
      .soft(
        resolve('1, because B is 1 and one of us is enough', state, bundle),
        'only purely numeric text loses the text form; this option stays selectable',
      )
      .toEqual({ kind: 'answer', option: 3 });
    expect.soft(snapshot(state)).toBe(before);
  });

  it('QNO-06: answer N keeps its 1-based option', async () => {
    const resolve = await loadResolver();
    const state = activeQuizState();
    const bundle = quizBundle();
    const before = snapshot(state);

    expect
      .soft(resolve('answer 2', state, bundle), 'answer N is unchanged')
      .toEqual({ kind: 'answer', option: 2 });
    expect.soft(snapshot(state)).toBe(before);
  });

  it('QNO-07: numeric option text that is out of range is not selectable by text', async () => {
    const resolve = await loadResolver();
    const state = activeQuizState();
    const bundle = quizBundle([
      '101001',
      'Binary digits',
      'Decimal digits',
      'Hexadecimal digits',
    ]);
    const before = snapshot(state);

    expect
      .soft(
        resolve('101001', state, bundle),
        'a purely numeric token is always the displayed number, even when an option text matches',
      )
      .toEqual({ kind: 'answer', option: 101_001 });
    expect
      .soft(
        resolve('101001', state, bundle),
        'option 1 has the text 101001; the number wins and the text is unselectable',
      )
      .not.toEqual({ kind: 'answer', option: 1 });
    expect.soft(snapshot(state)).toBe(before);
  });

  it('QNO-08: with no active quiz a bare number stays unknown', async () => {
    const resolve = await loadResolver();
    const state = makeParserState();
    const bundle = quizBundle();
    const before = snapshot(state);

    expect
      .soft(
        resolve('2', state, bundle),
        'a bare number outside a quiz takes the unknown path (combat.md §4)',
      )
      .toEqual({ kind: 'unknown', raw: '2' });
    expect.soft(snapshot(state)).toBe(before);
  });

  it('QNO-11: answer 1 keeps option 1 when another option text is 1', async () => {
    const resolve = await loadResolver();
    const state = activeQuizState();
    const bundle = quizBundle();
    const before = snapshot(state);

    expect
      .soft(
        resolve('answer 1', state, bundle),
        'the numeric branch of answer N wins over option-text matching',
      )
      .toEqual({ kind: 'answer', option: 1 });
    expect.soft(snapshot(state)).toBe(before);
  });

  it('QNO-13a: an unsafe numeric token still matches exact option text', async () => {
    const resolve = await loadResolver();
    const state = activeQuizState();
    const bundle = quizBundle([HUGE, 'Binary digits', 'Decimal digits']);
    const before = snapshot(state);

    expect(
      Number.isSafeInteger(Number(HUGE)),
      'the fixture token must be beyond Number.MAX_SAFE_INTEGER to be honest',
    ).toBe(false);
    expect
      .soft(
        resolve(HUGE, state, bundle),
        'an unsafe token cannot be a displayed number, so exact text applies',
      )
      .toEqual({ kind: 'answer', option: 1 });
    expect.soft(snapshot(state)).toBe(before);
  });

  it('QNO-13b: an unmatched unsafe token is still handed to the quiz as an answer', async () => {
    const resolve = await loadResolver();
    const state = activeQuizState();
    const bundle = quizBundle(['Binary digits', 'Decimal digits']);
    const before = snapshot(state);

    expect
      .soft(
        resolve(HUGE, state, bundle),
        'the quiz owns the out-of-range rejection; the token must not become unknown',
      )
      .toEqual({ kind: 'answer', option: Number(HUGE) });
    expect.soft(snapshot(state)).toBe(before);
  });

  it('QNO-13c: an unsafe numeric answer gets the quiz out-of-range reply without advancing', () => {
    const { game, storage } = authoredGame({
      bundle: authoredQuizBundle(Q_AND_01_OPTIONS),
      state: authoredState({
        quiz: {
          activeQuizId: AUTHORED_QUIZ_ID,
          questionIds: [QUESTION_ID],
          index: 0,
          correctCount: 0,
          answers: [],
        },
      }),
    });

    const batch = game.submit(HUGE);
    expect
      .soft(
        messageTexts(batch),
        'the quiz owns the out-of-range reply, not the parser',
      )
      .toContain(OUT_OF_RANGE);

    const after = readSave(game, storage).dto.state.quiz;
    expect
      .soft(after.index, 'an out-of-range answer must not advance the question')
      .toBe(0);
    expect
      .soft(after.answers, 'an out-of-range answer must not be recorded')
      .toEqual([]);
  });
});
