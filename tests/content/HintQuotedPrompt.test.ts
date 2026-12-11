// Red tests for the hint-content quoted-prompt allowance.
// docs/developer/hints.md §9 and §4 and H2 forbid a level revealing the
// answer; docs/developer/content-toolchain.md §4 names the `hint-content`
// gate. The allowance under test is exact-prompt structural matching: a
// span in straight double quotes, case-preserved, equal in full to the
// parenthesis-stripped authored prompt of a topic in the same card set
// (`conversationTopics` plus nested `conversationNodes[].topics[]`). All
// cards are in-memory fixtures with invented ids and words. HGQP-14 to
// HGQP-16 are GAP normalisation sub-cases and are deliberately not pinned
// here. HGQP-12 and HGQP-13 are the existing regression suites in
// ContentGates.test.ts (CT-GATE-08) and HintUnlockCondition.test.ts and
// are not duplicated here.
import { describe, expect, it } from 'vitest';
import { checkHint } from '../../tools/content/gates/hint.ts';
import {
  HINTS_PATH,
  NPCS_PATH,
  PUZZLES_PATH,
  QUIZZES_PATH,
  ROOMS_PATH,
  SPEC_TOPICS_PATH,
  parsedCard,
  parsedSet,
} from '../fixtures/contentToolchain';

type Data = Record<string, unknown>;

const HINT_ID = 'hint-wren-settled';
const HINT_B_ID = 'hint-wren-unquoted';
const TARGET_PUZZLE_ID = 'puzzle-wren-sort';
const QUIZ_ID = 'quiz-wren-check';
const ROOM_ID = 'room-wren-hall';
const SPEC_TOPIC_ID = 'wren-settled-topic';
const TOPIC_ID = 'topic-wren-settled';
const AUTHORED_PROMPT = '(Tell Wren the answer is settled.)';
const QUOTED_PROMPT_TEXT = 'Then choose "Tell Wren the answer is settled."';
const UNQUOTED_PROMPT_TEXT = 'Tell Wren the answer is settled.';
const NEUTRAL_TEXT = 'Consider the step before this one.';
const ANSWER_MESSAGE = 'a hint level must not reveal the answer';

function counter(key: string, value: number): Data {
  return { kind: 'counter-at-least', key, value };
}

function level(number: number, text: string): Data {
  const key =
    number % 2 === 1
      ? 'hints-shown:hint-wren-settled'
      : 'failed-attempts:quiz-wren-check';
  return { level: number, text, unlock: counter(key, number) };
}

function twoLevels(firstText: string): readonly Data[] {
  return [level(1, firstText), level(2, NEUTRAL_TEXT)];
}

function sequence(
  id: string,
  targets: readonly string[],
  levels: readonly Data[],
): Data {
  return { id, targets: [...targets], levels: [...levels] };
}

function hintCard(sequences: readonly Data[]) {
  return parsedCard(HINTS_PATH, {
    kind: 'hint',
    hintSequences: [...sequences],
  });
}

function npcTopLevelCard(prompt: string) {
  return parsedCard(NPCS_PATH, {
    kind: 'npc',
    conversationTopics: [{ id: TOPIC_ID, prompt }],
  });
}

function npcNestedCard(prompt: string) {
  return parsedCard(NPCS_PATH, {
    kind: 'npc',
    conversationTopics: [],
    conversationNodes: [
      {
        id: 'node-wren-nested',
        topics: [{ id: TOPIC_ID, prompt }],
      },
    ],
  });
}

function puzzleCard() {
  return parsedCard(PUZZLES_PATH, {
    kind: 'puzzle',
    puzzles: [{ id: TARGET_PUZZLE_ID }],
  });
}

function standardSequence(firstText: string) {
  return sequence(HINT_ID, [TARGET_PUZZLE_ID], twoLevels(firstText));
}

function standardCards(firstText: string, prompt: string = AUTHORED_PROMPT) {
  return parsedSet(
    hintCard([standardSequence(firstText)]),
    npcTopLevelCard(prompt),
    puzzleCard(),
  );
}

function answerFinding(entry: string) {
  return {
    path: HINTS_PATH,
    entry,
    message: ANSWER_MESSAGE,
    gate: 'hint-content',
  };
}

describe('hint-content quoted exact prompt (hints.md §9, content-toolchain.md §4)', () => {
  it('HGQP-01: quoted exact prompt passes', () => {
    const cards = standardCards(QUOTED_PROMPT_TEXT);
    const before = JSON.stringify(cards);

    expect(checkHint(cards)).toEqual([]);
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('HGQP-02: unquoted same words fail', () => {
    const cards = standardCards(UNQUOTED_PROMPT_TEXT);
    const before = JSON.stringify(cards);

    expect(checkHint(cards)).toEqual([answerFinding(HINT_ID)]);
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('HGQP-03: quoted non-prompt fails', () => {
    const cards = standardCards('The note says "The answer is integer."');
    const before = JSON.stringify(cards);

    expect(checkHint(cards)).toEqual([answerFinding(HINT_ID)]);
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('HGQP-04: mixed level fails', () => {
    const cards = standardCards(
      'Then choose "Tell Wren the answer is settled." Then note the answer is integer.',
    );
    const before = JSON.stringify(cards);

    expect(checkHint(cards)).toEqual([answerFinding(HINT_ID)]);
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('HGQP-05: assessed context fails', () => {
    const assessedSequence = sequence(
      HINT_ID,
      [QUIZ_ID],
      twoLevels('The correct answer is integer.'),
    );
    const cards = parsedSet(
      hintCard([assessedSequence]),
      npcTopLevelCard(AUTHORED_PROMPT),
      parsedCard(QUIZZES_PATH, {
        kind: 'quiz',
        quizzes: [{ id: QUIZ_ID }],
      }),
    );
    const before = JSON.stringify(cards);

    expect(checkHint(cards)).toEqual([answerFinding(HINT_ID)]);
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('HGQP-06: non-assessed context fails', () => {
    const nonAssessedSequence = sequence(
      HINT_ID,
      [ROOM_ID, SPEC_TOPIC_ID],
      twoLevels('The correct answer is integer.'),
    );
    const cards = parsedSet(
      hintCard([nonAssessedSequence]),
      npcTopLevelCard(AUTHORED_PROMPT),
      parsedCard(ROOMS_PATH, {
        kind: 'area',
        rooms: [{ id: ROOM_ID }],
      }),
      parsedCard(SPEC_TOPICS_PATH, {
        kind: 'spec-topics',
        topics: [{ id: SPEC_TOPIC_ID }],
      }),
    );
    const before = JSON.stringify(cards);

    expect(checkHint(cards)).toEqual([answerFinding(HINT_ID)]);
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('HGQP-07: nested node topic prompt passes', () => {
    const cards = parsedSet(
      hintCard([standardSequence(QUOTED_PROMPT_TEXT)]),
      npcNestedCard(AUTHORED_PROMPT),
      puzzleCard(),
    );
    const before = JSON.stringify(cards);

    expect(checkHint(cards)).toEqual([]);
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('HGQP-08: quoted prompt-shaped words with no matching topic fail', () => {
    // Ward-shaped words are input only: the card set holds no authored
    // topic whose stripped prompt equals the quoted text.
    const cards = standardCards(
      '"You\'re a good person, Priya. You know what the right answer is."',
    );
    const before = JSON.stringify(cards);

    expect(checkHint(cards)).toEqual([answerFinding(HINT_ID)]);
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('HGQP-09: per-level scoping reports only the unquoted hint', () => {
    const quotedSequence = standardSequence(QUOTED_PROMPT_TEXT);
    const unquotedSequence = sequence(
      HINT_B_ID,
      [TARGET_PUZZLE_ID],
      twoLevels(UNQUOTED_PROMPT_TEXT),
    );
    const cards = parsedSet(
      hintCard([quotedSequence, unquotedSequence]),
      npcTopLevelCard(AUTHORED_PROMPT),
      puzzleCard(),
    );
    const before = JSON.stringify(cards);

    expect(checkHint(cards)).toEqual([answerFinding(HINT_B_ID)]);
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('HGQP-10: pattern alternatives unquoted each fail', () => {
    const levels = [
      level(1, 'Guard the answer well.'),
      level(2, 'The answer is settled.'),
      level(3, 'Pick the correct option now.'),
      level(4, 'That correct answer waits.'),
    ];
    const fourLevelSequence = sequence(HINT_ID, [TARGET_PUZZLE_ID], levels);
    const cards = parsedSet(
      hintCard([fourLevelSequence]),
      npcTopLevelCard(AUTHORED_PROMPT),
      puzzleCard(),
    );
    const before = JSON.stringify(cards);

    const findings = checkHint(cards);
    expect(findings).toHaveLength(4);
    for (const finding of findings) {
      expect(finding).toEqual(answerFinding(HINT_ID));
    }
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('HGQP-11: quoted partial prompt fails', () => {
    const cards = standardCards(
      QUOTED_PROMPT_TEXT,
      '(Alpha beta. Tell Wren the answer is settled.)',
    );
    const before = JSON.stringify(cards);

    expect(checkHint(cards)).toEqual([answerFinding(HINT_ID)]);
    expect(JSON.stringify(cards)).toBe(before);
  });
});
