// W6 content handoff: the accepted card set, the thirteen canonical coverage
// headings and the authored quiz/hint wiring. No file is written and no wall
// clock, randomness, network or browser storage is consulted.
import { describe, expect, it } from 'vitest';
import { authoredBundle } from '../fixtures/authored';
import {
  COVERAGE_TOPIC_IDS,
  LOCAL_FIXTURE_COVERAGE_TOPIC_IDS,
} from '../fixtures/content';
describe('accepted content handoff (HANDOFF §3, §7)', () => {
  it('W6H-COVERAGE-01: all thirteen canonical headings are injected, and the local fixture only extends them', () => {
    const canonicalIds = [
      'switch-to-bit',
      'data-types',
      'number-conversion',
      'character-representation',
      'graphics-representation',
      'sound-representation',
      'data-storage-units',
      'data-compression',
      'tutorial-mechanics',
      'ai-ethics-and-implications',
      'algorithms-and-pseudocode',
      'programming-constructs',
      'logical-operators',
    ];
    expect(COVERAGE_TOPIC_IDS).toEqual(canonicalIds);
    expect(LOCAL_FIXTURE_COVERAGE_TOPIC_IDS).toEqual([
      ...canonicalIds,
      'topic-1',
    ]);
  });

  it('W6H-QUIZWIRE-01: every accepted quiz and hint ladder resolves by ID', () => {
    // Regenerated from the accepted cards, not invented: see
    // docs/content/assistance-ward/hints.yaml, the Boole Study quiz and hint
    // cards under docs/content/1-6-logical-operators/ and walkthrough.md §8.
    expect(authoredBundle.quizzes.all).toHaveLength(16);
    expect(authoredBundle.hints.all).toHaveLength(22);
    for (const quiz of authoredBundle.quizzes.all) {
      expect(authoredBundle.quizzes.getById(quiz.id)).toBe(quiz);
    }
    for (const hint of authoredBundle.hints.all) {
      expect(authoredBundle.hints.getById(hint.id)).toBe(hint);
    }
  });
});
