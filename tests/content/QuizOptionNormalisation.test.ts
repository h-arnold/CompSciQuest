// GEN-QOPT-01 / GEN-QOPT-02. Deterministic quiz option normalisation contracts
// for the content toolchain (content-toolchain.md §5). Every card record below
// is an in-memory ParsedCardSet literal. No committed generated file, YAML card
// file, clock, randomness, network, browser storage or real file system is
// touched. The assertions exercise the generator and the canonical adapter
// seams directly, not quiz runtime behaviour.
import { describe, expect, it } from 'vitest';
import { bundleOf } from '../../tools/content/adapt.ts';
import { generateContent } from '../../tools/content/generate.ts';
import type { ContentBundle } from '../../src/content/ContentBundle.ts';
import {
  generatedFile,
  parsedCard,
  parsedSet,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';

const QUIZ_ID = 'quiz-probe';
const TOPIC_ID = 'data-types';
const QUESTIONS_PATH = 'src/content/authored/questions.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Read the emitted questions catalogue from the in-memory generation result.
// This is the same generated text the build commits, but it is never written to
// disk and never imported from src/content/authored.
function emittedQuestions(text: string): readonly Record<string, unknown>[] {
  const start = text.indexOf(' = [');
  expect(
    start,
    'the questions catalogue must be emitted as a readonly array literal',
  ).toBeGreaterThan(-1);
  const end = text.lastIndexOf('];');
  expect(
    end,
    'the questions catalogue must close its array literal',
  ).toBeGreaterThan(start);
  const value: unknown = JSON.parse(text.slice(start + 3, end + 1));
  expect(
    Array.isArray(value),
    'the emitted catalogue body must be a JSON array of entries',
  ).toBe(true);
  return (Array.isArray(value) ? value : []).filter(isRecord);
}

function emittedQuestion(text: string, id: string): Record<string, unknown> {
  const found = emittedQuestions(text).find((entry) => entry['id'] === id);
  expect(
    found,
    `question ${id} must be emitted by generateContent()`,
  ).toBeDefined();
  return found ?? {};
}

function optionList(value: unknown): readonly unknown[] {
  expect(
    Array.isArray(value),
    'an emitted question must carry an options array',
  ).toBe(true);
  return Array.isArray(value) ? value : [];
}

function bundledQuestion(
  bundle: ContentBundle,
  id: string,
): ContentBundle['questions']['all'][number] {
  const found = bundle.questions.all.find((question) => question.id === id);
  expect(
    found,
    `question ${id} must be present in the canonical bundle`,
  ).toBeDefined();
  return found ?? bundle.questions.all[0]!;
}

// A second question keeps the quiz gate satisfied: it requires at least one
// AO1 and one AO2 question. It is never asserted on in either test.
function ao2Question(): Record<string, unknown> {
  return {
    id: 'q-probe-ao2',
    prompt: 'Which type holds text?',
    options: ['string', 'character'],
    correctOptionIds: [0],
    explanation: 'A string holds a sequence of characters.',
    authoring: { assessmentObjective: 'AO2', difficulty: 'easy' },
  };
}

function probeCards(target: Record<string, unknown>): ParsedCardSet {
  const second = ao2Question();
  return parsedSet(
    parsedCard('probe/quizzes.yaml', {
      kind: 'quiz',
      areaId: 'probe',
      status: 'draft',
      topicIds: [TOPIC_ID],
      quizzes: [
        {
          id: QUIZ_ID,
          actorId: 'npc-probe',
          topicId: TOPIC_ID,
          score: 1,
          questionIds: [target['id'], second['id']],
          passMark: 1,
          onPass: [
            { kind: 'complete-topic', topicId: TOPIC_ID },
            {
              kind: 'set-flag',
              flag: `quiz-passed:${QUIZ_ID}`,
              value: true,
            },
          ],
          onFail: [
            {
              kind: 'change-lives',
              delta: -1,
              reason: 'A wrong answer costs a life.',
            },
          ],
        },
      ],
      questions: [target, second],
    }),
    parsedCard('spec-topics.yaml', {
      kind: 'spec-topics',
      status: 'draft',
      topics: [
        {
          id: TOPIC_ID,
          title: 'Data types',
          specReference: '1.2.1',
          codeLocation: 'src/content/authored/rooms.ts',
          status: 'covered',
          evidence: 'The probe topic.',
          roomIds: [],
          maxScore: 1,
        },
      ],
    }),
  );
}

describe('quiz option normalisation (content-toolchain.md §5)', () => {
  it('GEN-QOPT-01: numeric YAML option scalars are emitted as strings and agree with the canonical bundle', () => {
    // Numeric YAML scalars arrive in the parsed card as numbers. The canonical
    // destination is their string form, with declaration order and indices
    // preserved (combat.md §2, shared-rules.md §5).
    const authored = [101_001, 100_110, 100_101, 100_100];
    const cards = probeCards({
      id: 'q-relay-con-1',
      prompt: 'Which binary value is forty one?',
      options: authored,
      correctOptionIds: [1],
      explanation: 'Binary 101001 is forty one.',
      authoring: { assessmentObjective: 'AO1', difficulty: 'easy' },
    });

    const result = generateContent(cards, {});
    expect(
      result.findings,
      'the probe card set must pass every generation gate before emission',
    ).toEqual([]);
    expect(result.ok, 'generation must succeed for the probe card set').toBe(
      true,
    );

    const emitted = emittedQuestion(
      generatedFile(result.files, QUESTIONS_PATH),
      'q-relay-con-1',
    );
    const options = optionList(emitted['options']);
    expect(
      options,
      'no authored numeric option may be dropped or filtered',
    ).toHaveLength(authored.length);

    const nonStrings = options
      .map((option, index) => ({ option, index }))
      .filter(({ option }) => typeof option !== 'string')
      .map(
        ({ option, index }) =>
          `index ${index}: ${String(option)} (${typeof option})`,
      );
    expect(
      nonStrings,
      'each numeric YAML scalar must be emitted as its string form, so 101001 becomes "101001"',
    ).toEqual([]);

    expect(
      options,
      'every authored option must survive at the same declaration index with its digits preserved',
    ).toEqual(authored.map(String));
    expect(
      emitted['correctOptionIds'],
      'correctOptionIds must keep the authored zero based index',
    ).toEqual([1]);

    const bundled = bundledQuestion(bundleOf(cards), 'q-relay-con-1');
    expect(
      bundled.options,
      'the canonical bundle must carry the same stringified options as the generated file, with none dropped',
    ).toEqual(options);
  });

  it('GEN-QOPT-02: single entry map options are emitted as strings preserving key and value text', () => {
    // A single entry YAML map arrives in the parsed card as an object. The
    // canonical requirements pin a non empty string that keeps both authored
    // substrings at the same index. The exact separator is deliberately not
    // asserted because content-toolchain.md §5 does not settle it.
    const authored = [
      { Boolean: 'logical comparisons or conditions' },
      { character: 'a single number, letter or symbol' },
      { string: 'a sequence of characters' },
      { integer: 'whole numbers, positive and negative' },
    ];
    const cards = probeCards({
      id: 'q-relay-cha-4',
      prompt: 'Match each data type to its meaning.',
      options: authored,
      correctOptionIds: [0],
      explanation: 'A Boolean describes a logical condition.',
      authoring: { assessmentObjective: 'AO1', difficulty: 'easy' },
    });

    const result = generateContent(cards, {});
    expect(
      result.findings,
      'the probe card set must pass every generation gate before emission',
    ).toEqual([]);
    expect(result.ok, 'generation must succeed for the probe card set').toBe(
      true,
    );

    const emitted = emittedQuestion(
      generatedFile(result.files, QUESTIONS_PATH),
      'q-relay-cha-4',
    );
    const options = optionList(emitted['options']);
    expect(
      options,
      'no authored map option may be dropped or filtered',
    ).toHaveLength(authored.length);

    const nonStrings = options
      .map((option, index) => ({ option, index }))
      .filter(({ option }) => typeof option !== 'string')
      .map(
        ({ option, index }) =>
          `index ${index}: ${JSON.stringify(option)} (${typeof option})`,
      );
    expect(
      nonStrings,
      'each single entry map option must be emitted as a non empty string',
    ).toEqual([]);

    const missingText = authored
      .map((map, index) => {
        const key = Object.keys(map)[0] ?? '';
        const value = Object.values(map)[0] ?? '';
        const option = options[index];
        if (typeof option !== 'string' || option.length === 0) {
          return `index ${index}: emitted option is not a non empty string`;
        }
        const problems: string[] = [];
        if (!option.includes(key)) {
          problems.push(`authored key "${key}" is absent`);
        }
        if (!option.includes(value)) {
          problems.push(`authored value "${value}" is absent`);
        }
        return problems.length === 0
          ? ''
          : `index ${index}: ${problems.join(', ')}`;
      })
      .filter((message) => message.length > 0);
    expect(
      missingText,
      'each emitted option must keep its authored key and value text at the same index and in order; the exact separator is deliberately not asserted',
    ).toEqual([]);
    expect(
      emitted['correctOptionIds'],
      'correctOptionIds must keep the authored zero based index',
    ).toEqual([0]);

    const bundled = bundledQuestion(bundleOf(cards), 'q-relay-cha-4');
    expect(
      bundled.options,
      'the canonical bundle must carry the same rendered options as the generated file, with none dropped',
    ).toEqual(options);
  });
});
