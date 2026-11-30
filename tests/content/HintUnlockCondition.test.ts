// Red tests for the hint-content unlock gate with nested Condition unions.
// docs/developer/shared-rules.md §3 permits `counter-at-least` leaves inside
// `{ kind: 'any' | 'all', of: [...] }`. docs/developer/hints.md §9 and §8.1 and
// docs/developer/content-toolchain.md §4 require the gate to accept every
// agreed counter key in those nested shapes. All cards below are in-memory
// fixtures; no YAML card, generated file or real storage is touched.
import { describe, expect, it } from 'vitest';
import { checkHint } from '../../tools/content/gates/hint.ts';
import {
  HINTS_PATH,
  PUZZLES_PATH,
  findingText,
  loadValidation,
  parsedCard,
  parsedSet,
  type Finding,
} from '../fixtures/contentToolchain';

type Data = Record<string, unknown>;

const TARGET_ID = 'puzzle-sort-types';
const AGREED_HINT_KEY = 'hints-shown:hint-sort-types';
const AGREED_QUIZ_KEY = 'failed-attempts:quiz-data-types';
const AGREED_PUZZLE_KEY = 'turns-since:puzzle-sort-types';
const INVENTED_KEY = 'invented-prefix:hint-sort-types';
const INVALID_KEY_MESSAGE = `unlock key '' is not an agreed counter key`;
const FIRST_TEXT = 'Look for the label on the first bin.';
const SECOND_TEXT = 'Match each sample to its type bin.';

function counter(key: string, value: number): Data {
  return { kind: 'counter-at-least', key, value };
}

function anyOf(...of: readonly Data[]): Data {
  return { kind: 'any', of };
}

function allOf(...of: readonly Data[]): Data {
  return { kind: 'all', of };
}

function level(number: number, unlock: Data, text: string): Data {
  return { level: number, text, unlock };
}

function cardsFor(levels: readonly Data[]): ReturnType<typeof parsedSet> {
  return parsedSet(
    parsedCard(HINTS_PATH, {
      kind: 'hint',
      hintSequences: [
        {
          id: 'hint-sort-types',
          targets: [TARGET_ID],
          levels: [...levels],
        },
      ],
    }),
    parsedCard(PUZZLES_PATH, {
      kind: 'puzzle',
      puzzles: [{ id: TARGET_ID }],
    }),
  );
}

function hintContent(findings: readonly Finding[]): readonly Finding[] {
  return findings.filter((finding) => finding.gate === 'hint-content');
}

describe('hint-content unlock Conditions (shared-rules.md §3, hints.md §9)', () => {
  it('C-HINT-UNLOCK-01: a flat counter-at-least unlock with an agreed key passes (control)', async () => {
    const { validateCards } = await loadValidation();
    const cards = cardsFor([
      level(1, counter(AGREED_HINT_KEY, 1), FIRST_TEXT),
      level(2, counter(AGREED_QUIZ_KEY, 2), SECOND_TEXT),
    ]);
    const before = JSON.stringify(cards);

    const findings = hintContent(validateCards(cards));
    expect(findings).toEqual([]);

    // Control: this shape already passed before the nested-unlock fix.
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('C-HINT-UNLOCK-02: a nested any of two agreed counter keys passes', async () => {
    const { validateCards } = await loadValidation();
    const unlock = anyOf(
      counter(AGREED_HINT_KEY, 1),
      counter(AGREED_QUIZ_KEY, 2),
    );
    const cards = cardsFor([
      level(1, unlock, FIRST_TEXT),
      level(2, counter(AGREED_QUIZ_KEY, 2), SECOND_TEXT),
    ]);

    const findings = hintContent(validateCards(cards));
    expect(findings).toEqual([]);
  });

  it('C-HINT-UNLOCK-03: a nested all of agreed counter keys passes', async () => {
    const { validateCards } = await loadValidation();
    const unlock = allOf(
      counter(AGREED_HINT_KEY, 1),
      counter(AGREED_PUZZLE_KEY, 3),
      counter(AGREED_QUIZ_KEY, 2),
    );
    const cards = cardsFor([
      level(1, unlock, FIRST_TEXT),
      level(2, counter(AGREED_QUIZ_KEY, 2), SECOND_TEXT),
    ]);

    const findings = hintContent(validateCards(cards));
    expect(findings).toEqual([]);
  });

  it('C-HINT-UNLOCK-04: an any containing an invented-prefix key reports that key', async () => {
    const { validateCards } = await loadValidation();
    const unlock = anyOf(counter(AGREED_HINT_KEY, 1), counter(INVENTED_KEY, 2));
    const cards = cardsFor([
      level(1, unlock, FIRST_TEXT),
      level(2, counter(AGREED_QUIZ_KEY, 2), SECOND_TEXT),
    ]);
    const before = JSON.stringify(cards);

    const findings = hintContent(validateCards(cards));
    expect(findings).toHaveLength(1);
    expect(findings[0]?.message).toBe(
      `unlock key '${INVENTED_KEY}' is not an agreed counter key`,
    );
    expect(findingText(findings)).toContain(INVENTED_KEY);

    expect(JSON.stringify(cards)).toBe(before);
  });

  it('C-HINT-UNLOCK-05: an empty any reports the agreed invalid-key finding on that level only', async () => {
    const { validateCards } = await loadValidation();
    const validUnlock = anyOf(
      counter(AGREED_HINT_KEY, 1),
      counter(AGREED_QUIZ_KEY, 2),
    );
    const cards = cardsFor([
      level(1, anyOf(), FIRST_TEXT),
      level(2, validUnlock, SECOND_TEXT),
    ]);
    const before = JSON.stringify(cards);

    const findings = hintContent(validateCards(cards));
    expect(findings).toHaveLength(1);
    expect(findings[0]?.message).toBe(INVALID_KEY_MESSAGE);
    expect(findings[0]?.entry).toBe('hint-sort-types');
    expect(findingText(findings)).toContain(INVALID_KEY_MESSAGE);

    expect(JSON.stringify(cards)).toBe(before);
  });

  it('C-HINT-UNLOCK-06: a three-rung ladder with a nested any on level 1 passes checkHint', async () => {
    const firstUnlock = anyOf(
      counter(AGREED_HINT_KEY, 1),
      counter(AGREED_QUIZ_KEY, 2),
    );
    const lastUnlock = allOf(
      counter(AGREED_HINT_KEY, 2),
      counter(AGREED_PUZZLE_KEY, 3),
    );
    const cards = cardsFor([
      level(1, firstUnlock, 'Name the stalled step in this room.'),
      level(
        2,
        counter(AGREED_QUIZ_KEY, 2),
        'Compare what is visible with the earlier demonstration.',
      ),
      level(3, lastUnlock, 'Match the label to the next action.'),
    ]);
    const before = JSON.stringify(cards);

    expect(checkHint(cards)).toEqual([]);
    expect(JSON.stringify(cards)).toBe(before);
  });
});
