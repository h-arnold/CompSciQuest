// W6 content handoff: the accepted card set, the thirteen canonical coverage
// headings and the authored quiz/hint wiring. No file is written and no wall
// clock, randomness, network or browser storage is consulted.
import { describe, expect, it } from 'vitest';
import { authoredBundle } from '../fixtures/authored';
import {
  COVERAGE_TOPIC_IDS,
  LOCAL_FIXTURE_COVERAGE_TOPIC_IDS,
} from '../fixtures/content';
import { AREA_ID } from '../fixtures/contentToolchain';
import { zone1CardSet } from '../fixtures/zone1';

describe('accepted content handoff (HANDOFF §3, §7)', () => {
  it('W6H-CARDS-01: the handoff declares all thirty-four accepted card files', () => {
    expect(zone1CardSet().files.map((file) => file.path)).toEqual([
      `${AREA_ID}/hazards.yaml`,
      `${AREA_ID}/hints.yaml`,
      `${AREA_ID}/npcs.yaml`,
      `${AREA_ID}/puzzles.yaml`,
      `${AREA_ID}/quizzes.yaml`,
      `${AREA_ID}/rooms.yaml`,
      '1-2-concourse/npcs.yaml',
      '1-2-concourse/rooms.yaml',
      '1-4-concourse/npcs.yaml',
      '1-4-concourse/rooms.yaml',
      '1-4-programming-constructs/hazards.yaml',
      '1-4-programming-constructs/hints.yaml',
      '1-4-programming-constructs/npcs.yaml',
      '1-4-programming-constructs/puzzles.yaml',
      '1-4-programming-constructs/quizzes.yaml',
      '1-4-programming-constructs/rooms.yaml',
      '1-6-concourse/rooms.yaml',
      '1-6-logical-operators/hazards.yaml',
      '1-6-logical-operators/hints.yaml',
      '1-6-logical-operators/npcs.yaml',
      '1-6-logical-operators/puzzles.yaml',
      '1-6-logical-operators/quizzes.yaml',
      '1-6-logical-operators/rooms.yaml',
      'assistance-ward/hazards.yaml',
      'assistance-ward/hints.yaml',
      'assistance-ward/npcs.yaml',
      'assistance-ward/puzzles.yaml',
      'assistance-ward/quizzes.yaml',
      'assistance-ward/rooms.yaml',
      'entry-interface/npcs.yaml',
      'entry-interface/rooms.yaml',
      'network-hub/npcs.yaml',
      'network-hub/rooms.yaml',
      'spec-topics.yaml',
    ]);
  });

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
    // cards under docs/content/1-6-logical-operators/ and walkthrough.md §8.4.
    expect(authoredBundle.quizzes.all).toHaveLength(22);
    expect(authoredBundle.hints.all).toHaveLength(29);
    for (const quiz of authoredBundle.quizzes.all) {
      expect(authoredBundle.quizzes.getById(quiz.id)).toBe(quiz);
    }
    for (const hint of authoredBundle.hints.all) {
      expect(authoredBundle.hints.getById(hint.id)).toBe(hint);
    }
  });
});
