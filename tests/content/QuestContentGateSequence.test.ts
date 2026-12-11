// Red tests for the quests.md §9 `quest-content` gate (slice
// quest-content-gate F0): QG-15 to QG-22 sequence precedence and producers.
// Revision B: QG-21/QG-22 follow the genuine-site inventory (proposed reading
// pending user decision); variant, lock and quiz-self sites are silent there.
// Shared parsed-card harness:
// tests/fixtures/questContentGate.ts. Assertions pin gate, level, entry
// and message tokens only (content-toolchain.md §4; testing.md).
import { describe, expect, it } from 'vitest';
import {
  NPCS_PATH,
  QUIZZES_PATH,
  ROOMS_PATH,
  parseRecord,
  parseRecords,
  recordsOf,
  recordAt,
  collectionOf,
  expectError,
  expectNoTokens,
  findingsWithTokens,
  matchingFindings,
  flagSetCondition,
  variantBlock,
  setFlagEffect,
  puzzleRecord,
  stepRecord,
  groupedStepRecord,
  chainRecord,
  groupRecord,
  topicRecord,
  itemRecord,
  bayRoom,
  targetedUseRow,
  addRecord,
  addPuzzle,
  addItem,
  addTopic,
  addRoom,
  sequenceFindings,
  expectSequence,
  puzzlePair,
  flagPair,
  type Mutate,
  type Data,
} from '../fixtures/questContentGate';
describe('QG-15 to QG-31 sequence contradictions (quests.md §9)', () => {
  it('QG-15: same-chain, earlier-entry and completed-group producers precede', async () => {
    const { mutate } = flagPair();
    const dummy = chainRecord(
      'chain-two',
      groupedStepRecord('step-dummy', '{"items":["item-register-cache"]}'),
    );
    const producerGroupedStep = groupedStepRecord(
      'step-prod',
      '{"puzzles":["puzzle-producer"]}',
    );
    const consumerGroupedStep = groupedStepRecord(
      'step-cons',
      '{"puzzles":["puzzle-consumer"]}',
    );
    await expectSequence(
      [
        groupRecord('group-seq', [
          chainRecord('chain-one', [producerGroupedStep, consumerGroupedStep]),
          dummy,
        ]),
      ],
      mutate,
      'seq-flag',
      false,
    );
    const producerEntry = stepRecord(
      'step-prod',
      '{"puzzles":["puzzle-producer"]}',
    );
    const cons = stepRecord('step-cons', '{"puzzles":["puzzle-consumer"]}');
    await expectSequence([producerEntry, cons], mutate, 'seq-flag', false);
    const findings = await sequenceFindings(
      [
        groupRecord('group-seq', [
          chainRecord('chain-one', producerGroupedStep),
          dummy,
        ]),
        cons,
      ],
      mutate,
    );
    expect(matchingFindings(findings, 'seq-flag', 'error')).toEqual([]);
  });
  it('QG-15: sibling-chain producers never precede in either authored order', async () => {
    const { mutate } = flagPair();
    const cj = chainRecord(
      'chain-cons',
      groupedStepRecord('step-cons', '{"puzzles":["puzzle-consumer"]}'),
    );
    const pj = chainRecord(
      'chain-prod',
      groupedStepRecord('step-prod', '{"puzzles":["puzzle-producer"]}'),
    );
    await expectSequence(
      [groupRecord('group-seq', [cj, pj])],
      mutate,
      'seq-flag',
      true,
    );
    const findings = await sequenceFindings(
      [groupRecord('group-seq', [pj, cj])],
      mutate,
    );
    expect(matchingFindings(findings, 'seq-flag', 'error')).not.toEqual([]);
  });
  it('QG-16: flag-set and dependsOn consumptions contradict non-preceding producers', async () => {
    const p1 = flagPair();
    expectError(
      await sequenceFindings(
        [p1.consumerStep, p1.producerStep],
        p1.mutate,
        'reviewed',
      ),
      'seq-flag',
    );
    const dependencyPair = puzzlePair('', '', '["puzzle-producer"]');
    const findings = await sequenceFindings(
      [dependencyPair.consumerStep, dependencyPair.producerStep],
      dependencyPair.mutate,
    );
    expect(matchingFindings(findings, 'puzzle-producer', 'error')).not.toEqual(
      [],
    );
  });
  it('QG-17: quiz-passed and puzzle-solved consumptions contradict', async () => {
    const qp = puzzlePair('', flagSetCondition('quiz-passed:quiz-data-types'));
    await expectSequence(
      [
        qp.consumerStep,
        stepRecord('step-quiz', '{"quizzes":["quiz-data-types"]}'),
      ],
      qp.mutate,
      'quiz-passed',
      true,
    );
    const sp = puzzlePair(
      '',
      '{"kind":"puzzle-solved","puzzleId":"puzzle-producer"}',
    );
    const findings = await sequenceFindings(
      [sp.consumerStep, sp.producerStep],
      sp.mutate,
    );
    expect(matchingFindings(findings, 'puzzle-producer', 'error')).not.toEqual(
      [],
    );
  });
  it('QG-18: has-item contradicts a puzzle grant only, not quiz or topic grants', async () => {
    const grant = '{"kind":"grant-item","itemId":"item-granted"}';
    const p = puzzlePair(grant, '{"kind":"has-item","itemId":"item-granted"}');
    const both: Mutate = (c) => {
      p.mutate(c);
      addItem(c, itemRecord('item-granted'));
    };
    await expectSequence(
      [p.consumerStep, p.producerStep],
      both,
      'item-granted',
      true,
    );
    await expectSequence(
      [
        p.consumerStep,
        stepRecord('step-quiz', '{"quizzes":["quiz-data-types"]}'),
      ],
      (c) => {
        both(c);
        const quiz = recordAt(collectionOf(c, QUIZZES_PATH, 'quizzes'), 0);
        quiz['onPass'] = [...recordsOf(quiz['onPass']), parseRecord(grant)];
      },
      'item-granted',
      false,
    );
    const findings = await sequenceFindings(
      [
        p.consumerStep,
        stepRecord('step-topic', '{"topics":["topic-granter"]}'),
      ],
      (c) => {
        both(c);
        addTopic(c, topicRecord('topic-granter', `,"effects":[${grant}]`));
      },
    );
    expect(matchingFindings(findings, 'item-granted', 'error')).toEqual([]);
  });
  it('QG-19: npc-knows and topic-complete consumptions contradict', async () => {
    const kn = puzzlePair(
      '',
      '{"kind":"npc-knows","actorId":"npc-archivist","topicId":"topic-data-types"}',
    );
    const learn = `,"effects":[{"kind":"learn-topic","actorId":"npc-archivist","topicId":"topic-data-types"}]`;
    await expectSequence(
      [kn.consumerStep, stepRecord('step-learn', '{"topics":["topic-learn"]}')],
      (c) => {
        kn.mutate(c);
        addTopic(c, topicRecord('topic-learn', learn));
      },
      'topic-data-types',
      true,
    );
    const cp = puzzlePair(
      '',
      '{"kind":"topic-complete","topicId":"data-types"}',
    );
    const findings = await sequenceFindings(
      [
        cp.consumerStep,
        stepRecord('step-sort', '{"puzzles":["puzzle-sort-types"]}'),
      ],
      cp.mutate,
    );
    expect(matchingFindings(findings, 'data-types', 'error')).not.toEqual([]);
  });
  it('QG-20: actor-state consumptions contradict puzzle producers, not credited rows', async () => {
    const eff =
      '{"kind":"set-actor-state","actorId":"npc-archivist","stateId":"actorstate-ready"}';
    const requirements =
      '{"kind":"actor-state","actorId":"npc-archivist","stateId":"actorstate-ready"}';
    const p = puzzlePair(eff, requirements);
    await expectSequence(
      [p.consumerStep, p.producerStep],
      p.mutate,
      'actorstate-ready',
      true,
    );
    const rec =
      '{"kind":"set-actor-state","actorId":"npc-archivist","stateId":"actorstate-recruited"}';
    const rp = puzzlePair(rec, '');
    const refedSteps = [
      stepRecord(
        'step-cons',
        '{"puzzles":["puzzle-consumer"],"actors":["npc-archivist"],"actorStates":["actorstate-recruited"]}',
      ),
      rp.producerStep,
    ];
    await expectSequence(
      refedSteps,
      (c) => {
        rp.mutate(c);
        addRecord(
          c,
          NPCS_PATH,
          'actorStates',
          parseRecord('{"id":"actorstate-recruited","stateDesc":"Recruited."}'),
        );
      },
      'actorstate-recruited',
      true,
    );
    const rowSteps = [
      stepRecord(
        'step-cons',
        '{"actors":["npc-archivist"],"actorStates":["actorstate-ready"]}',
      ),
      stepRecord('step-row', '{"items":["item-register-cache"]}'),
    ];
    const findings = await sequenceFindings(rowSteps, (c) => {
      recordAt(collectionOf(c, ROOMS_PATH, 'items'), 0)['targetedUses'] =
        parseRecords(
          `[${targetedUseRow('item-register-cache', [], [eff], 'room-binary-hall')}]`,
        );
    });
    expect(matchingFindings(findings, 'actorstate-ready', 'error')).toEqual([]);
  });
  it('QG-21: genuine sites contradict; variant, lock and quiz-self sites stay silent (revised)', async () => {
    // Severities in this revision are the proposed reading pending user decision.
    const ap3 = puzzlePair(setFlagEffect('site-flag'), '');
    await expectSequence(
      [
        stepRecord('step-cons', '{"topics":["topic-consumer"]}'),
        ap3.producerStep,
      ],
      (c) => {
        ap3.mutate(c);
        addTopic(
          c,
          topicRecord(
            'topic-consumer',
            `,"isActive":${flagSetCondition('site-flag')}`,
          ),
        );
      },
      'site-flag',
      true,
    );
    const gp21 = flagPair('genuine21-flag');
    await expectSequence(
      [gp21.consumerStep, gp21.producerStep],
      gp21.mutate,
      'genuine21-flag',
      true,
    );
    const stateEff21 =
      '{"kind":"set-actor-state","actorId":"npc-archivist","stateId":"actorstate-recruited21"}';
    const sp21 = puzzlePair(stateEff21, '');
    await expectSequence(
      [
        stepRecord(
          'step-cons',
          '{"actors":["npc-archivist"],"actorStates":["actorstate-recruited21"]}',
        ),
        sp21.producerStep,
      ],
      (c) => {
        sp21.mutate(c);
        addRecord(
          c,
          NPCS_PATH,
          'actorStates',
          parseRecord(
            '{"id":"actorstate-recruited21","stateDesc":"Recruited."}',
          ),
        );
      },
      'actorstate-recruited21',
      true,
    );
    const cases: {
      flag: string;
      mutate: Mutate;
      references: string;
      extra?: string;
    }[] = [
      {
        flag: 'var-room-flag',
        references: '{}',
        extra: ',"room":"room-sort-bay"',
        mutate: (c) =>
          addRoom(
            c,
            bayRoom(`,"description":${variantBlock('var-room-flag')}`),
          ),
      },
      {
        flag: 'var-item-flag',
        references: '{"items":["item-var"]}',
        mutate: (c) =>
          addItem(
            c,
            parseRecord(
              `{"id":"item-var","name":"item-var","aliases":["item-var"],"portable":true,"description":${variantBlock('var-item-flag')},"initialRoom":"room-binary-hall"}`,
            ),
          ),
      },
      {
        flag: 'var-scenery-flag',
        references: '{"scenery":["scenery-var"]}',
        mutate: (c) => {
          recordAt(collectionOf(c, ROOMS_PATH, 'rooms'), 0)['scenery'] =
            parseRecords(
              `[{"id":"scenery-var","aliases":["var scenery"],"description":${variantBlock('var-scenery-flag')}}]`,
            );
        },
      },
      {
        flag: 'var-topic-flag',
        references: '{"topics":["topic-var"]}',
        mutate: (c) =>
          addTopic(
            c,
            parseRecord(
              `{"id":"topic-var","actorId":"npc-archivist","match":{"kind":"askTell","objectIds":["data-types"]},"responses":[${variantBlock('var-topic-flag')}],"strategy":{"kind":"once"},"effects":[],"prompt":"(You could ask.)"}`,
            ),
          ),
      },
    ];
    for (const entry of cases) {
      const pp = puzzlePair(setFlagEffect(entry.flag), '');
      const steps = [
        stepRecord(
          'step-cons',
          entry.references,
          'startingPoint',
          entry.extra ?? '',
        ),
        pp.producerStep,
      ];
      // Revised QG-21/QG-72: variant-when consumption is not a genuine site.
      await expectSequence(
        steps,
        (c) => {
          pp.mutate(c);
          entry.mutate(c);
        },
        entry.flag,
        false,
      );
    }
    const negVariant = await sequenceFindings(
      [
        stepRecord(
          'step-cons',
          '{"rooms":["room-sort-bay"]}',
          'startingPoint',
          ',"room":"room-sort-bay"',
        ),
      ],
      (c) => {
        const room = bayRoom();
        room['description'] = {
          default: 'Plain text.',
          variants: [
            {
              when: {
                kind: 'not',
                of: { kind: 'flag-set', flag: 'var-neg21-flag' },
              },
              text: 'Variant text.',
            },
          ],
        };
        addRoom(c, room);
      },
    );
    expectNoTokens(negVariant, ['var-neg21-flag'], 'error');
    expectNoTokens(negVariant, ['step-cons', 'var-neg21-flag'], 'warning');
    const findings = await sequenceFindings(
      [
        stepRecord('step-cons', '{"items":["item-locked"]}'),
        stepRecord('step-lock', '{"items":["item-locked","item-key"]}'),
      ],
      (c) => {
        addItem(c, itemRecord('item-key'));
        addItem(
          c,
          itemRecord(
            'item-locked',
            ',"fixture":"container","unlockedBy":["item-key"]',
          ),
        );
      },
    );
    // Revised QG-21/QG-72: lock-flag consumption is not a genuine site.
    expect(matchingFindings(findings, 'unlocked:item-locked', 'error')).toEqual(
      [],
    );
    expect(matchingFindings(findings, 'open:item-locked', 'error')).toEqual([]);
    expectNoTokens(findings, ['step-cons', 'unlocked:item-locked'], 'warning');
    const quizSelf = await sequenceFindings(
      [stepRecord('step-cons', '{"quizzes":["quiz-data-types"]}')],
      undefined,
    );
    expect(findingsWithTokens(quizSelf, ['quiz-passed'], 'error')).toEqual([]);
    expectNoTokens(quizSelf, ['step-cons', 'quiz-data-types'], 'warning');
  });
  it('QG-22: every producer kind satisfies a consumer it effectively precedes', async () => {
    const cons = stepRecord('step-cons', '{"puzzles":["puzzle-consumer"]}');
    const knows =
      '{"kind":"npc-knows","actorId":"npc-archivist","topicId":"topic-data-types"}';
    const learnEff = `,"effects":[{"kind":"learn-topic","actorId":"npc-archivist","topicId":"topic-data-types"}]`;
    const both2 =
      (a: Data, b: Data): Mutate =>
      (c) => {
        addPuzzle(c, a);
        addPuzzle(c, b);
      };
    const cases: { token: string; mutate: Mutate; steps: Data[] }[] = [
      {
        token: 'p22-flag',
        steps: [
          stepRecord('step-prod', '{"puzzles":["puzzle-producer"]}'),
          cons,
        ],
        mutate: both2(
          puzzleRecord('puzzle-producer', '', setFlagEffect('p22-flag')),
          puzzleRecord('puzzle-consumer', flagSetCondition('p22-flag')),
        ),
      },
      {
        token: 'cooling-fitted',
        steps: [
          stepRecord('step-prod', '{"quizzes":["quiz-data-types"]}'),
          cons,
        ],
        mutate: (c) =>
          addPuzzle(
            c,
            puzzleRecord('puzzle-consumer', flagSetCondition('cooling-fitted')),
          ),
      },
      {
        token: 'topic-data-types',
        steps: [stepRecord('step-prod', '{"topics":["topic-learn22"]}'), cons],
        mutate: (c) => {
          addPuzzle(c, puzzleRecord('puzzle-consumer', knows));
          addTopic(c, topicRecord('topic-learn22', learnEff));
        },
      },
      {
        token: 'node-flag22',
        steps: [stepRecord('step-prod', '{"nodes":["node-data-types"]}'), cons],
        mutate: (c) => {
          addPuzzle(
            c,
            puzzleRecord('puzzle-consumer', flagSetCondition('node-flag22')),
          );
          recordAt(collectionOf(c, NPCS_PATH, 'conversationNodes'), 0)[
            'onEnterEffects'
          ] = parseRecords(`[${setFlagEffect('node-flag22')}]`);
        },
      },
      {
        token: 'room-flag22',
        mutate: (c) => {
          addPuzzle(
            c,
            puzzleRecord('puzzle-consumer', flagSetCondition('room-flag22')),
          );
          addRoom(
            c,
            bayRoom(`,"entryEffects":[${setFlagEffect('room-flag22')}]`),
          );
        },
        steps: [
          stepRecord(
            'step-enter',
            '{"items":["item-register-cache"]}',
            'startingPoint',
            ',"room":"room-sort-bay"',
          ),
          stepRecord(
            'step-cons',
            '{"puzzles":["puzzle-consumer"]}',
            'startingPoint',
            ',"room":"room-sort-bay"',
          ),
        ],
      },
      {
        // Revised QG-22: a genuine flag-set requirement for the lock flag is
        // satisfied by the lock producer; lock consumption itself is silent.
        token: 'unlocked:item-locked22',
        mutate: (c) => {
          addPuzzle(
            c,
            puzzleRecord(
              'puzzle-consumer',
              flagSetCondition('unlocked:item-locked22'),
            ),
          );
          addItem(c, itemRecord('item-key22'));
          addItem(
            c,
            itemRecord('item-locked22', ',"unlockedBy":["item-key22"]'),
          );
        },
        steps: [
          stepRecord('step-lock', '{"items":["item-locked22","item-key22"]}'),
          stepRecord(
            'step-cons',
            '{"puzzles":["puzzle-consumer"],"items":["item-locked22"]}',
          ),
        ],
      },
      {
        token: 'row-flag22',
        mutate: (c) => {
          addPuzzle(
            c,
            puzzleRecord('puzzle-consumer', flagSetCondition('row-flag22')),
          );
          const row22 = targetedUseRow(
            'item-register-cache',
            [],
            [setFlagEffect('row-flag22')],
            'room-binary-hall',
          );
          addItem(c, itemRecord('item-row22', `,"targetedUses":[${row22}]`));
        },
        steps: [stepRecord('step-prod', '{"items":["item-row22"]}'), cons],
      },
    ];
    for (const entry of cases) {
      const findings = await sequenceFindings(entry.steps, entry.mutate);
      expect(matchingFindings(findings, entry.token, 'error')).toEqual([]);
    }
  });
});
