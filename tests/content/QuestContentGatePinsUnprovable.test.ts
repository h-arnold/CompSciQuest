// Expansion red tests for the quest-content gate (slice
// quest-content-gate F0 revision B): PIN 3 unprovable consumed conditions,
// QG-67 to QG-69. Severities are the proposed reading pending user decision
// (warning at every status). Genuine sites only: refed puzzle requirements,
// refed topic isActive trees, dependsOn (contradictions only, not here).
// Assertions pin step, site artefact and condition/item/counter tokens only.
// Harness: tests/fixtures/questContentGate.ts.
import { describe, expect, it } from 'vitest';
import {
  NPCS_PATH,
  addHintSequence,
  addItem,
  addPuzzle,
  addRoom,
  addTopic,
  bayRoom,
  collectionOf,
  expectNoTokens,
  expectTokens,
  findingsWithTokens,
  flagSetCondition,
  itemRecord,
  parseRecord,
  puzzleRecord,
  recordAt,
  sequenceFindings,
  setFlagEffect,
  stepRecord,
  targetedPutRow,
  topicRecord,
  groupedStepRecord,
  chainRecord,
  groupRecord,
  withOutline,
  type Data,
  type Mutate,
} from '../fixtures/questContentGate';

const arrive = (): Data =>
  withOutline(
    stepRecord('step-arrive67', '{"items":["item-register-cache"]}'),
    'Arrive for the first beat.',
  );
function negTopic(id: string, condition: string): Data {
  return topicRecord(id, `,"isActive":${condition}`);
}
const notOf = (inner: string): string => `{"kind":"not","of":${inner}}`;

describe('QG-67 to QG-69 unprovable conditions (proposed reading pending user decision)', () => {
  it('QG-67: negated genuine-site atoms with no trace producer warn once per step, site and atom', async () => {
    const flag = 'neg67-flag';
    const dup = `{"kind":"all","of":[${notOf(flagSetCondition(flag))},${notOf(flagSetCondition(flag))}]}`;
    const f = await sequenceFindings(
      [arrive(), stepRecord('step-cons67', '{"topics":["topic-neg67"]}')],
      (c) => {
        addTopic(c, negTopic('topic-neg67', dup));
      },
      'draft',
    );
    expectTokens(f, ['step-cons67', 'topic-neg67', flag], 'warning');
    expect(
      findingsWithTokens(f, ['step-cons67', 'topic-neg67', flag], 'warning'),
    ).toHaveLength(1);
    expectNoTokens(f, ['step-cons67', 'topic-neg67', flag], 'error');
    const puzzleFlag = 'neg67-puzzle-flag';
    const negPuzzleCondition = notOf(flagSetCondition(puzzleFlag));
    const pf = await sequenceFindings(
      [arrive(), stepRecord('step-cons67p', '{"puzzles":["puzzle-consumer"]}')],
      (c) => {
        addPuzzle(c, puzzleRecord('puzzle-consumer', negPuzzleCondition));
      },
      'reviewed',
    );
    expectTokens(
      pf,
      ['step-cons67p', 'puzzle-consumer', puzzleFlag],
      'warning',
    );
    const kinds: readonly (readonly [string, string, string])[] = [
      ['has-item', '{"kind":"has-item","itemId":"item-neg67"}', 'item-neg67'],
      [
        'topic-complete',
        '{"kind":"topic-complete","topicId":"neg67-complete"}',
        'neg67-complete',
      ],
      [
        'npc-knows',
        '{"kind":"npc-knows","actorId":"npc-archivist","topicId":"neg67-knows"}',
        'neg67-knows',
      ],
      [
        'actor-state',
        '{"kind":"actor-state","actorId":"npc-archivist","stateId":"neg67-state"}',
        'neg67-state',
      ],
      [
        'puzzle-solved',
        '{"kind":"puzzle-solved","puzzleId":"puzzle-neg67"}',
        'puzzle-neg67',
      ],
      [
        'quiz-passed',
        '{"kind":"quiz-passed","quizId":"quiz-neg67"}',
        'quiz-neg67',
      ],
    ];
    for (const [kind, condition, token] of kinds) {
      const negatedKind = notOf(condition);
      const kf = await sequenceFindings(
        [arrive(), stepRecord('step-kind67', '{"topics":["topic-kind67"]}')],
        (c) => {
          addTopic(c, negTopic('topic-kind67', negatedKind));
          if (kind === 'has-item') addItem(c, itemRecord('item-neg67'));
        },
        'draft',
      );
      expectTokens(kf, ['step-kind67', 'topic-kind67', token], 'warning');
    }
    // Even negation depth is positive parity, so no PIN 3 warning.
    const evenCondition = notOf(notOf(flagSetCondition('neg67-even-flag')));
    const even = await sequenceFindings(
      [arrive(), stepRecord('step-even67', '{"topics":["topic-even67"]}')],
      (c) => {
        addTopic(c, negTopic('topic-even67', evenCondition));
      },
      'draft',
    );
    expectNoTokens(
      even,
      ['step-even67', 'topic-even67', 'neg67-even-flag'],
      'warning',
    );
  });
  it('QG-67: later, sibling, own-step and earlier trace producers silence the warning', async () => {
    const flag = 'neg67-held';
    const negHeldCondition = notOf(flagSetCondition(flag));
    const mutate: Mutate = (c) => {
      addTopic(c, negTopic('topic-held67', negHeldCondition));
      addPuzzle(c, puzzleRecord('puzzle-producer', '', setFlagEffect(flag)));
    };
    const later = await sequenceFindings(
      [
        arrive(),
        stepRecord('step-cons67', '{"topics":["topic-held67"]}'),
        stepRecord('step-prod67', '{"puzzles":["puzzle-producer"]}'),
      ],
      mutate,
      'draft',
    );
    expectNoTokens(later, ['step-cons67', 'topic-held67', flag], 'warning');
    expect(
      findingsWithTokens(
        later,
        ['step-cons67', 'topic-held67', flag],
        'warning',
      ),
    ).toEqual([]);
    const earlier = await sequenceFindings(
      [
        arrive(),
        stepRecord('step-prod67', '{"puzzles":["puzzle-producer"]}'),
        stepRecord('step-cons67', '{"topics":["topic-held67"]}'),
      ],
      mutate,
      'draft',
    );
    expectNoTokens(earlier, ['step-cons67', 'topic-held67', flag], 'warning');
    const own = await sequenceFindings(
      [
        arrive(),
        stepRecord(
          'step-own67',
          '{"topics":["topic-held67"],"puzzles":["puzzle-producer"]}',
        ),
      ],
      mutate,
      'draft',
    );
    expectNoTokens(own, ['step-own67', 'topic-held67', flag], 'warning');
    const siblingConsumer = withOutline(
      groupedStepRecord('step-sibcons67', '{"topics":["topic-held67"]}'),
      'Beat.',
    );
    const siblingConsChain = chainRecord('chain-cons67', siblingConsumer);
    const siblingProductionChain = chainRecord(
      'chain-prod67',
      groupedStepRecord('step-sibprod67', '{"puzzles":["puzzle-producer"]}'),
    );
    const siblingGroup = groupRecord('group-67', [
      siblingConsChain,
      siblingProductionChain,
    ]);
    const sibling = await sequenceFindings(
      [arrive(), siblingGroup],
      mutate,
      'draft',
    );
    expectNoTokens(
      sibling,
      ['step-sibcons67', 'topic-held67', flag],
      'warning',
    );
  });
  it('QG-67: excluded kinds, variant sites and node-embedded topics stay silent', async () => {
    const excluded: readonly (readonly [string, string])[] = [
      ['{"kind":"in-room","roomId":"room-binary-hall"}', 'room-binary-hall'],
      [
        '{"kind":"visited-room","roomId":"room-binary-hall"}',
        'room-binary-hall',
      ],
      [
        '{"kind":"in-node","actorId":"npc-archivist","nodeId":"node-data-types"}',
        'node-data-types',
      ],
      ['{"kind":"item-open","itemId":"item-excl67-open"}', 'item-excl67-open'],
      [
        '{"kind":"item-unlocked","itemId":"item-excl67-unlocked"}',
        'item-excl67-unlocked',
      ],
    ];
    for (const [condition, token] of excluded) {
      const negatedExcluded = notOf(condition);
      const f = await sequenceFindings(
        [arrive(), stepRecord('step-excl67', '{"topics":["topic-excl67"]}')],
        (c) => {
          addTopic(c, negTopic('topic-excl67', negatedExcluded));
        },
        'draft',
      );
      expectNoTokens(f, ['step-excl67', 'topic-excl67', token], 'warning');
      expect(
        findingsWithTokens(
          f,
          ['step-excl67', 'topic-excl67', token],
          'warning',
        ),
      ).toEqual([]);
    }
    const variantRoom = bayRoom();
    const negVariableWhen = parseRecord(
      notOf(flagSetCondition('neg67-var-flag')),
    );
    variantRoom['description'] = {
      default: 'Plain text.',
      variants: [{ when: negVariableWhen, text: 'Variant text.' }],
    };
    const vf = await sequenceFindings(
      [
        arrive(),
        stepRecord(
          'step-var67',
          '{"rooms":["room-sort-bay"]}',
          'startingPoint',
          ',"room":"room-sort-bay"',
        ),
      ],
      (c) => {
        addRoom(c, variantRoom);
      },
      'draft',
    );
    expectNoTokens(vf, ['step-var67', 'neg67-var-flag'], 'warning');
    expectNoTokens(vf, ['step-var67', 'neg67-var-flag'], 'error');
    const negNodeCondition = notOf(flagSetCondition('neg67-node-flag'));
    const nodeTopic = await sequenceFindings(
      [arrive(), stepRecord('step-node67', '{"nodes":["node-data-types"]}')],
      (c) => {
        addTopic(c, negTopic('topic-node67', negNodeCondition));
        const node = recordAt(
          collectionOf(c, NPCS_PATH, 'conversationNodes'),
          0,
        );
        const ids = node['topicIds'];
        if (Array.isArray(ids)) ids.push('topic-node67');
      },
      'draft',
    );
    expectNoTokens(
      nodeTopic,
      ['step-node67', 'topic-node67', 'neg67-node-flag'],
      'warning',
    );
  });
  it('QG-68: transfer-only has-item warns; any traced-capable grant anywhere silences it', async () => {
    const item = 'item-68';
    const transfer = `{"kind":"transfer-item","itemId":"${item}","fromOwnerId":"player","toOwnerId":"npc-archivist"}`;
    const putRow68 = targetedPutRow('item-68', 'room-binary-hall', [transfer]);
    const transferMutate: Mutate = (c) => {
      addItem(c, itemRecord(item));
      addItem(c, itemRecord('item-target68', `,"targetedPuts":[${putRow68}]`));
      addPuzzle(
        c,
        puzzleRecord(
          'puzzle-consumer',
          `{"kind":"has-item","itemId":"${item}"}`,
        ),
      );
    };
    const consumer = stepRecord(
      'step-cons68',
      '{"puzzles":["puzzle-consumer"]}',
    );
    const warned = await sequenceFindings(
      [withOutline(consumer, 'Arrive and face the consumer beat.')],
      transferMutate,
      'draft',
    );
    expectTokens(warned, ['step-cons68', 'puzzle-consumer', item], 'warning');
    expect(
      findingsWithTokens(
        warned,
        ['step-cons68', 'puzzle-consumer', item],
        'warning',
      ),
    ).toHaveLength(1);
    expectNoTokens(warned, ['step-cons68', 'puzzle-consumer', item], 'error');
    const grant = `{"kind":"grant-item","itemId":"${item}"}`;
    const grantMutate: Mutate = (c) => {
      transferMutate(c);
      addPuzzle(c, puzzleRecord('puzzle-producer', '', grant));
    };
    const earlier = await sequenceFindings(
      [
        arrive(),
        stepRecord('step-prod68', '{"puzzles":["puzzle-producer"]}'),
        consumer,
      ],
      grantMutate,
      'draft',
    );
    expectNoTokens(
      earlier,
      ['step-cons68', 'puzzle-consumer', item],
      'warning',
    );
    expectNoTokens(earlier, ['step-cons68', 'puzzle-consumer', item], 'error');
    // A later refed grant is contradiction territory, with no second warning.
    const later = await sequenceFindings(
      [consumer, stepRecord('step-prod68', '{"puzzles":["puzzle-producer"]}')],
      grantMutate,
      'draft',
    );
    expectTokens(later, ['step-cons68', 'puzzle-consumer', item], 'error');
    expectNoTokens(later, ['step-cons68', 'puzzle-consumer', item], 'warning');
    // An unrefed traced-capable grant anywhere in the card set also silences.
    const unrefedGrant = await sequenceFindings(
      [withOutline(consumer, 'Arrive and face the consumer beat.')],
      grantMutate,
      'draft',
    );
    expectNoTokens(
      unrefedGrant,
      ['step-cons68', 'puzzle-consumer', item],
      'warning',
    );
    expectNoTokens(
      unrefedGrant,
      ['step-cons68', 'puzzle-consumer', item],
      'error',
    );
    // No transfer anywhere means no PIN 3 warning.
    const noTransfer = await sequenceFindings(
      [withOutline(consumer, 'Arrive and face the consumer beat.')],
      (c) => {
        addItem(c, itemRecord(item));
        addPuzzle(
          c,
          puzzleRecord(
            'puzzle-consumer',
            `{"kind":"has-item","itemId":"${item}"}`,
          ),
        );
      },
      'draft',
    );
    expectNoTokens(
      noTransfer,
      ['step-cons68', 'puzzle-consumer', item],
      'warning',
    );
    // Variant-when has-item is not a genuine site.
    const variantRoom = bayRoom();
    variantRoom['description'] = {
      default: 'Plain text.',
      variants: [
        {
          when: parseRecord(`{"kind":"has-item","itemId":"${item}"}`),
          text: 'Variant text.',
        },
      ],
    };
    const variantFindings = await sequenceFindings(
      [
        arrive(),
        stepRecord(
          'step-var68',
          '{"rooms":["room-sort-bay"]}',
          'startingPoint',
          ',"room":"room-sort-bay"',
        ),
      ],
      (c) => {
        transferMutate(c);
        addRoom(c, variantRoom);
      },
      'draft',
    );
    expectNoTokens(variantFindings, ['step-var68', item], 'warning');
    expectNoTokens(variantFindings, ['step-var68', item], 'error');
  });
  it('QG-69: counter-at-least at genuine sites warns deduped; hint unlock and variant sites stay silent', async () => {
    const key = 'turns-since:counter69';
    const counter = `{"kind":"counter-at-least","key":"${key}","value":7}`;
    const topicFound = await sequenceFindings(
      [arrive(), stepRecord('step-cons69', '{"topics":["topic-counter69"]}')],
      (c) => {
        addTopic(c, negTopic('topic-counter69', counter));
      },
      'draft',
    );
    expectTokens(
      topicFound,
      ['step-cons69', 'topic-counter69', key, '7'],
      'warning',
    );
    expectNoTokens(
      topicFound,
      ['step-cons69', 'topic-counter69', key],
      'error',
    );
    const dupCounter = `{"kind":"all","of":[${counter},${counter}]}`;
    const deduped = await sequenceFindings(
      [arrive(), stepRecord('step-cons69', '{"topics":["topic-counter69"]}')],
      (c) => {
        addTopic(c, negTopic('topic-counter69', dupCounter));
      },
      'draft',
    );
    expect(
      findingsWithTokens(
        deduped,
        ['step-cons69', 'topic-counter69', key],
        'warning',
      ),
    ).toHaveLength(1);
    const puzzleFound = await sequenceFindings(
      [
        withOutline(
          stepRecord('step-puzz69', '{"puzzles":["puzzle-consumer"]}'),
          'Arrive and face the puzzle beat.',
        ),
      ],
      (c) => {
        addPuzzle(c, puzzleRecord('puzzle-consumer', notOf(counter)));
      },
      'reviewed',
    );
    expectTokens(
      puzzleFound,
      ['step-puzz69', 'puzzle-consumer', key, '7'],
      'warning',
    );
    const hintKey = 'turns-since:hint-counter69';
    const hintSilent = await sequenceFindings(
      [arrive(), stepRecord('step-hint69', '{"hints":["hint-counter69"]}')],
      (c) => {
        addHintSequence(c, {
          id: 'hint-counter69',
          targets: ['data-types'],
          levels: [
            {
              level: 1,
              text: 'First hint text.',
              unlock: { kind: 'counter-at-least', key: hintKey, value: 1 },
            },
            {
              level: 2,
              text: 'Second hint text.',
              unlock: { kind: 'counter-at-least', key: hintKey, value: 2 },
            },
          ],
          cooldownTurns: 2,
        });
      },
      'draft',
    );
    expectNoTokens(
      hintSilent,
      ['step-hint69', 'hint-counter69', hintKey],
      'warning',
    );
    const variantRoom = bayRoom();
    variantRoom['description'] = {
      default: 'Plain text.',
      variants: [{ when: parseRecord(counter), text: 'Variant text.' }],
    };
    const variantSilent = await sequenceFindings(
      [
        arrive(),
        stepRecord(
          'step-var69',
          '{"rooms":["room-sort-bay"]}',
          'startingPoint',
          ',"room":"room-sort-bay"',
        ),
      ],
      (c) => {
        addRoom(c, variantRoom);
      },
      'draft',
    );
    expectNoTokens(variantSilent, ['step-var69', key], 'warning');
  });
});
