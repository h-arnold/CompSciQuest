// FG-01 to FG-05: the flag-graph gate proves every consumed flag has a live
// producer. Cards are built from the shared conforming fixture by string
// substitution, so each case changes exactly one flag reference; no YAML card
// under docs/content is read and nothing is written.

import { describe, expect, it } from 'vitest';
import {
  HAZARDS_PATH,
  PUZZLES_PATH,
  QUIZZES_PATH,
  ROOMS_PATH,
  cardText,
  conformingCardSet,
  findingText,
  loadValidation,
  withCard,
  type CardSet,
  type Finding,
} from '../fixtures/contentToolchain';
import { XOR_ONE_DISH } from '../fixtures/booleProducers';

const ORPHAN = 'flag-orphan';
const ENGINE_LOCK = 'door-unlocked:item-register-cache';

function flagFindings(findings: readonly Finding[]): string {
  return findingText(
    findings.filter((finding) => finding.gate === 'flag-graph'),
  );
}

async function findingsOf(cards: CardSet): Promise<readonly Finding[]> {
  const { validateCommand } = await loadValidation();
  return validateCommand(cards).findings;
}

describe('flag-graph gate (content-toolchain.md §4)', () => {
  it('FG-01: a required flag with no producer is named in a flag-graph finding', async () => {
    const cards = conformingCardSet();
    const puzzles = cardText(cards, PUZZLES_PATH).replace(
      'flag: bins-labelled',
      'flag: flag-orphan',
    );
    const findings = await findingsOf(withCard(cards, PUZZLES_PATH, puzzles));
    const text = flagFindings(findings);
    expect(text).toContain('flag-graph');
    expect(text).toContain(ORPHAN);
  });

  it('FG-02: a set-flag producer in another card satisfies the requirement', async () => {
    const cards = conformingCardSet();
    const puzzles = cardText(cards, PUZZLES_PATH).replace(
      'flag: bins-labelled',
      'flag: flag-orphan',
    );
    const quizzes = cardText(cards, QUIZZES_PATH).replace(
      '- { kind: set-flag, flag: quiz-passed:quiz-data-types, value: true }',
      '- { kind: set-flag, flag: quiz-passed:quiz-data-types, value: true }\n      - { kind: set-flag, flag: flag-orphan, value: true }',
    );
    const findings = await findingsOf(
      withCard(withCard(cards, PUZZLES_PATH, puzzles), QUIZZES_PATH, quizzes),
    );
    expect(flagFindings(findings)).not.toContain(ORPHAN);
  });

  it('FG-03: engine-verb lock flags count as produced without a card writer', async () => {
    const cards = conformingCardSet();
    const hazards = cardText(cards, HAZARDS_PATH).replace(
      'flag: cooling-fitted',
      'flag: door-unlocked:item-register-cache',
    );
    const findings = await findingsOf(withCard(cards, HAZARDS_PATH, hazards));
    expect(flagFindings(findings)).not.toContain(ENGINE_LOCK);
  });

  it('FG-04: a targetedUses requires flag with no producer is a finding', async () => {
    const cards = conformingCardSet();
    const rooms = cardText(cards, ROOMS_PATH).replace(
      '    initialRoom: room-binary-hall\n',
      '    initialRoom: room-binary-hall\n    targetedUses:\n      - targetId: item-register-cache\n        roomId: room-binary-hall\n        requires: [flag-orphan-requires]\n        effects:\n          - { kind: set-flag, flag: flag-produced, value: true }\n',
    );
    const findings = await findingsOf(withCard(cards, ROOMS_PATH, rooms));
    const text = flagFindings(findings);
    expect(text).toContain('flag-orphan-requires');
    expect(text).not.toContain('flag-produced');
  });

  it('FG-05: the conforming card set raises no flag-graph finding', async () => {
    const findings = await findingsOf(conformingCardSet());
    expect(flagFindings(findings)).toBe('');
  });

  it('BSP-GATE-01: the one-course take flag is a live producer for a puzzle requirement', async () => {
    const cards = conformingCardSet();
    const puzzles = cardText(cards, PUZZLES_PATH).replace(
      'flag: bins-labelled',
      () => `flag: ${XOR_ONE_DISH}`,
    );
    const findings = await findingsOf(withCard(cards, PUZZLES_PATH, puzzles));
    expect(flagFindings(findings)).not.toContain(XOR_ONE_DISH);
  });
});
