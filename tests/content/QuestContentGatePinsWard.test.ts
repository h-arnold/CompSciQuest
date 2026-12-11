// Expansion red tests for the quest-content gate (slice
// quest-content-gate F0 revision B): sequence-site revision control QG-72
// and ward-shaped integration QG-73. Severities and classifications are the
// proposed reading pending user decision, including the genuine-site
// inventory and the single PIN 6 ward warning. Assertions pin gate, level
// and row tokens only. Harness: tests/fixtures/questContentGate.ts.
import { describe, expect, it } from 'vitest';
import {
  HINTS_PATH,
  ROOMS_PATH,
  addItem,
  addPuzzle,
  addRoom,
  addTopic,
  bayRoom,
  collectionOf,
  expectNoTokens,
  expectTokens,
  findingsWithTokens,
  findingsWithQuest,
  flagSetCondition,
  itemRecord,
  levelOf,
  parseRecord,
  puzzleRecord,
  recordAt,
  recordsOf,
  sequenceFindings,
  setFlagEffect,
  stepRecord,
  groupedStepRecord,
  chainRecord,
  groupRecord,
  targetedUseRow,
  topicRecord,
  validQuest,
  withOutline,
  withSteps,
  type Data,
  type Mutate,
} from '../fixtures/questContentGate';

const FLAG72 = 'control72-flag';
function variantFlagRoom(): ReturnType<typeof bayRoom> {
  const room = bayRoom();
  room['description'] = {
    default: 'Plain text.',
    variants: [
      { when: parseRecord(flagSetCondition(FLAG72)), text: 'Variant text.' },
    ],
  };
  return room;
}
function lockMutate(c: Parameters<Mutate>[0]): void {
  addItem(c, itemRecord('item-key72'));
  addItem(
    c,
    itemRecord(
      'item-locked72',
      ',"fixture":"container","unlockedBy":["item-key72"]',
    ),
  );
}

function wardStep(
  id: string,
  references: string,
  outline: string,
  point = 'startingPoint',
): Data {
  return withOutline(stepRecord(id, references, point), outline);
}
function wardGrouped(id: string, references: string, outline: string): Data {
  return withOutline(groupedStepRecord(id, references), outline);
}

describe('QG-72 to QG-73 sequence revision and ward integration (proposed reading pending user decision)', () => {
  it('QG-72: variant-only and lock-only consumption stay silent while the genuine-site twin contradicts', async () => {
    const variantSteps = [
      withOutline(
        stepRecord(
          'step-var72',
          '{"rooms":["room-sort-bay"]}',
          'startingPoint',
          ',"room":"room-sort-bay"',
        ),
        'Arrive in the bay for the beat.',
      ),
      stepRecord('step-prod72', '{"puzzles":["puzzle-producer"]}'),
    ];
    const variantFindings = await sequenceFindings(
      variantSteps,
      (c) => {
        addRoom(c, variantFlagRoom());
        addPuzzle(
          c,
          puzzleRecord('puzzle-producer', '', setFlagEffect(FLAG72)),
        );
      },
      'draft',
    );
    expectNoTokens(variantFindings, ['step-var72', FLAG72], 'error');
    expect(
      findingsWithTokens(variantFindings, ['step-var72', FLAG72], 'error'),
    ).toEqual([]);
    expectNoTokens(variantFindings, ['step-var72', FLAG72], 'warning');
    // The same atom at a genuine puzzle-requirement site contradicts.
    const genuineFindings = await sequenceFindings(
      [
        stepRecord('step-cons72', '{"puzzles":["puzzle-consumer"]}'),
        stepRecord('step-prod72', '{"puzzles":["puzzle-producer"]}'),
      ],
      (c) => {
        addPuzzle(
          c,
          puzzleRecord('puzzle-producer', '', setFlagEffect(FLAG72)),
        );
        addPuzzle(c, puzzleRecord('puzzle-consumer', flagSetCondition(FLAG72)));
      },
      'draft',
    );
    expectTokens(genuineFindings, ['step-cons72', FLAG72], 'error');
    const lockFindings = await sequenceFindings(
      [
        withOutline(
          stepRecord('step-lockcons72', '{"items":["item-locked72"]}'),
          'Arrive at the locked item beat.',
        ),
        stepRecord('step-lock72', '{"items":["item-locked72","item-key72"]}'),
      ],
      lockMutate,
      'draft',
    );
    expectNoTokens(lockFindings, ['unlocked:item-locked72'], 'error');
    expectNoTokens(lockFindings, ['open:item-locked72'], 'error');
    expectNoTokens(
      lockFindings,
      ['step-lockcons72', 'unlocked:item-locked72'],
      'warning',
    );
    const quizFindings = await sequenceFindings(
      [stepRecord('step-quiz72', '{"quizzes":["quiz-data-types"]}')],
      undefined,
      'draft',
    );
    expectNoTokens(quizFindings, ['quiz-passed'], 'error');
    expectNoTokens(quizFindings, ['step-quiz72', 'quiz-data-types'], 'warning');
    // Sibling-chain variant consumption is silent too.
    const siblingVariableStep = withOutline(
      groupedStepRecord('step-sibvar72', '{"rooms":["room-sort-bay"]}'),
      'Beat in the bay.',
    );
    const siblingVariableChain = chainRecord(
      'chain-var72',
      siblingVariableStep,
    );
    const siblingProductionChain = chainRecord(
      'chain-prod72',
      groupedStepRecord('step-sibprod72', '{"puzzles":["puzzle-producer"]}'),
    );
    const siblingGroup = groupRecord('group-72', [
      siblingVariableChain,
      siblingProductionChain,
    ]);
    const siblingFindings = await sequenceFindings(
      [siblingGroup],
      (c) => {
        const room = variantFlagRoom();
        const negatedWhen = parseRecord(
          `{"kind":"not","of":${flagSetCondition(FLAG72)}}`,
        );
        room['description'] = {
          default: 'Plain text.',
          variants: [{ when: negatedWhen, text: 'Variant text.' }],
        };
        addRoom(c, room);
        addPuzzle(
          c,
          puzzleRecord('puzzle-producer', '', setFlagEffect(FLAG72)),
        );
      },
      'draft',
    );
    expectNoTokens(siblingFindings, ['step-sibvar72', FLAG72], 'error');
    expectNoTokens(siblingFindings, ['step-sibvar72', FLAG72], 'warning');
  });
  it('QG-73: a synthetic ward-shaped reviewed quest has zero errors, one PIN 6 warning and no PIN 3/4/5 warnings', async () => {
    const prompt =
      'You could ask the archivist about the long sorted ward samples today.';
    const plate = itemRecord('item-plate73');
    plate['name'] = 'brass plate';
    plate['aliases'] = ['plate'];
    const gated = itemRecord(
      'item-gated73',
      `,"useText":{"success":"It works.","blocked":"Not yet."},"targetedUses":[${targetedUseRow('item-register-cache', ['ward73-held'], [setFlagEffect('ward73-done')], 'room-binary-hall')}]`,
    );
    const menuTopic73 = topicRecord('topic-menu73');
    menuTopic73['prompt'] = `(${prompt})`;
    const auditTopic73 = topicRecord(
      'topic-audit73',
      ',"effects":[{"kind":"start-quiz","quizId":"quiz-data-types","actorId":"npc-archivist"}]',
    );
    const defaultTopic73 = topicRecord('topic-default73');
    defaultTopic73['match'] = parseRecord('{"kind":"askTell","objectIds":[]}');
    const mutate: Mutate = (c) => {
      addPuzzle(
        c,
        puzzleRecord('puzzle-producer73', '', setFlagEffect('ward73-held')),
      );
      addItem(c, gated);
      addItem(c, plate);
      addTopic(c, menuTopic73);
      addTopic(c, auditTopic73);
      addTopic(c, defaultTopic73);
      recordAt(collectionOf(c, ROOMS_PATH, 'rooms'), 0)['description'] =
        `The archivist says "${prompt}" in the hall.`;
      const levels = recordsOf(
        recordAt(collectionOf(c, HINTS_PATH, 'hintSequences'), 0)['levels'],
      );
      recordAt(levels, 0)['text'] = `Remember: "${prompt}" today.`;
    };
    const wardGroup = groupRecord('group-ward73', [
      chainRecord('chain-one73', [
        wardGrouped(
          'step-menu73',
          '{"topics":["topic-menu73"],"nodes":["node-data-types"]}',
          `Ask "${prompt}" then say bye.`,
        ),
        wardGrouped(
          'step-typed73',
          '{"items":["item-register-cache"]}',
          'Take the register cache from the desk.',
        ),
      ]),
      chainRecord('chain-two73', [
        wardGrouped(
          'step-clue73',
          '{"hazards":["hazard-overheat"],"hints":["hint-sort-types"],"topics":["topic-data-types"],"actors":["npc-archivist"],"actorStates":["actorstate-ready"]}',
          'Note the warm cartridge, the hint and the ready state.',
        ),
      ]),
    ]);
    const quest = withSteps(validQuest(), [
      wardStep(
        'step-arrive73',
        '{"items":["item-register-cache"]}',
        'Go south and arrive in the hall for the first beat.',
      ),
      wardStep(
        'step-producer73',
        '{"puzzles":["puzzle-producer73"]}',
        'Beat the producer puzzle at the desk.',
      ),
      wardStep(
        'step-candidate73',
        '{"items":["item-gated73"]}',
        'Examine the gated item at the desk.',
      ),
      wardGroup,
      wardStep(
        'step-audit73',
        '{"topics":["topic-audit73"],"quizzes":["quiz-data-types"]}',
        'Pass the orientation audit with three correct answers.',
        'midpoint',
      ),
      wardStep(
        'step-show73',
        '{"actors":["npc-archivist"],"items":["item-plate73"],"topics":["topic-default73"]}',
        'Show the brass plate to the archivist.',
        'midpoint',
      ),
      wardStep(
        'step-final73',
        '{"puzzles":["puzzle-sort-types"]}',
        'Sort the samples into their labelled bins.',
        'payoff',
      ),
    ]);
    const f = await findingsWithQuest(quest, 'reviewed', mutate);
    expect(f.filter((entry) => levelOf(entry) === 'error')).toEqual([]);
    expectTokens(
      f,
      ['step-show73', 'npc-archivist', 'item-plate73', 'topic-default73'],
      'warning',
    );
    // No PIN 3 warning (negated topic-data-types flag has a trace producer).
    expectNoTokens(
      f,
      ['step-clue73', 'topic-data-types', 'data-types-known'],
      'warning',
    );
    // No PIN 4 warnings.
    expectNoTokens(f, ['step-menu73', 'step-typed73'], 'warning');
    expectNoTokens(f, ['step-clue73', 'step-audit73'], 'warning');
    expectNoTokens(f, ['step-audit73', 'step-show73'], 'warning');
    expectNoTokens(f, ['step-show73', 'step-final73'], 'warning');
    expectNoTokens(f, ['step-arrive73', 'room-binary-hall'], 'warning');
    // No PIN 5 warning.
    expectNoTokens(
      f,
      ['step-audit73', 'topic-audit73', 'quiz-data-types'],
      'warning',
    );
  });
});
