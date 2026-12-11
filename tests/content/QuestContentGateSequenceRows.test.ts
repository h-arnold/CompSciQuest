// Red tests for the quests.md §9 `quest-content` gate (slice
// quest-content-gate F0): QG-23 to QG-31 sequence exemptions and targeted rows.
// Revision B: genuine-site narrowing (proposed reading pending user decision)
// leaves QG-23..QG-31 contradiction logic intact; PIN 3 warnings are pinned
// separately in QuestContentGatePinsUnprovable.test.ts.
// Shared parsed-card harness:
// tests/fixtures/questContentGate.ts. Assertions pin gate, level, entry
// and message tokens only (content-toolchain.md §4; testing.md).
import { describe, expect, it } from 'vitest';
import {
  ROOMS_PATH,
  parseRecords,
  recordAt,
  collectionOf,
  findingsWithQuest,
  matchingFindings,
  levelOf,
  textOf,
  expectError,
  expectNoError,
  expectNoTokens,
  expectNoWarning,
  flagSetCondition,
  setFlagEffect,
  puzzleRecord,
  stepRecord,
  groupedStepRecord,
  chainRecord,
  groupRecord,
  itemRecord,
  bayRoom,
  targetedUseRow,
  targetedPutRow,
  addPuzzle,
  addItem,
  addRoom,
  addQuizFailFlag,
  sequenceQuest,
  sequenceFindings,
  expectSequence,
  puzzlePair,
  flagPair,
  type Mutate,
} from '../fixtures/questContentGate';
const targetedRowMutate27: Mutate = (c) => {
  const useRow = targetedUseRow(
    'item-register-cache',
    ['row-flag27'],
    [setFlagEffect('row-done27')],
    'room-binary-hall',
  );
  addItem(c, itemRecord('item-use27', `,"targetedUses":[${useRow}]`));
  addPuzzle(
    c,
    puzzleRecord('puzzle-producer', '', setFlagEffect('row-flag27')),
  );
  addPuzzle(c, puzzleRecord('puzzle-consumer', flagSetCondition('row-done27')));
};
const putMutate27: Mutate = (c) => {
  addItem(c, itemRecord('item-put27'));
  const putRow = targetedPutRow('item-put27', 'room-binary-hall', [
    setFlagEffect('put-flag27'),
  ]);
  addItem(c, itemRecord('item-target27', `,"targetedPuts":[${putRow}]`));
  addPuzzle(c, puzzleRecord('puzzle-consumer', flagSetCondition('put-flag27')));
};
const rowMutate31 =
  (roomId: string, requires: string, effect: string): Mutate =>
  (c) => {
    const row = targetedUseRow(
      'item-register-cache',
      [requires],
      [setFlagEffect(effect)],
      roomId,
    );
    recordAt(collectionOf(c, ROOMS_PATH, 'items'), 0)['targetedUses'] =
      parseRecords(`[${row}]`);
  };
describe('QG-23 to QG-31 sequence exemptions, targeted rows and requires (quests.md §9)', () => {
  it('QG-23: a quiz onFail effect never satisfies a traced producer elsewhere', async () => {
    const qs = stepRecord('step-quiz', '{"quizzes":["quiz-data-types"]}');
    const cs = stepRecord('step-cons', '{"puzzles":["puzzle-consumer"]}');
    const ps = stepRecord('step-prod', '{"puzzles":["puzzle-producer"]}');
    await expectSequence(
      [qs, cs, ps],
      (c) => {
        addQuizFailFlag(c);
        addPuzzle(
          c,
          puzzleRecord('puzzle-producer', '', setFlagEffect('fail-flag')),
        );
      },
      'fail-flag',
      true,
    );
    const findings = await sequenceFindings([qs, cs], addQuizFailFlag);
    expect(matchingFindings(findings, 'fail-flag', 'error')).toEqual([]);
  });
  it('QG-24: a producer refed by the consuming step itself is exempt', async () => {
    const p = flagPair('own-flag');
    await expectSequence(
      [
        stepRecord(
          'step-own',
          '{"puzzles":["puzzle-producer","puzzle-consumer"]}',
        ),
      ],
      p.mutate,
      'own-flag',
      false,
    );
    const findings = await sequenceFindings(
      [stepRecord('step-quiz', '{"quizzes":["quiz-data-types"]}')],
      undefined,
    );
    // Revised QG-17/QG-24: the synthetic quiz self atom is not a site.
    expect(matchingFindings(findings, 'quiz-passed', 'error')).toEqual([]);
    expectNoWarning(findings, 'quiz-passed');
  });
  it('QG-25: producers with no step ref or no card producer stay silent', async () => {
    const p = flagPair('outside-flag');
    await expectSequence([p.consumerStep], p.mutate, 'outside-flag', false);
    const findings = await sequenceFindings(
      [stepRecord('step-cons', '{"puzzles":["puzzle-consumer"]}')],
      (c) =>
        addPuzzle(
          c,
          puzzleRecord('puzzle-consumer', flagSetCondition('ghost-flag')),
        ),
    );
    expect(matchingFindings(findings, 'ghost-flag', 'error')).toEqual([]);
  });
  it('QG-26: one preceding producer satisfies despite a later producer', async () => {
    const p = flagPair('two-flag');
    const later = stepRecord(
      'step-prod-later',
      '{"puzzles":["puzzle-producer"]}',
    );
    await expectSequence(
      [p.producerStep, p.consumerStep, later],
      p.mutate,
      'two-flag',
      false,
    );
    const dummy = chainRecord(
      'chain-two',
      groupedStepRecord('step-dummy', '{"items":["item-register-cache"]}'),
    );
    const grouped = [
      groupRecord('group-seq', [
        chainRecord(
          'chain-one',
          groupedStepRecord('step-prod', '{"puzzles":["puzzle-producer"]}'),
        ),
        dummy,
      ]),
      p.consumerStep,
      later,
    ];
    const findings = await sequenceFindings(grouped, p.mutate);
    expect(matchingFindings(findings, 'two-flag', 'error')).toEqual([]);
  });
  it('QG-27: a targetedUses row credits the first candidate satisfying requires', async () => {
    const exam = stepRecord('step-exam', '{"items":["item-use27"]}');
    const producerEntry = stepRecord(
      'step-prod',
      '{"puzzles":["puzzle-producer"]}',
    );
    const cons = stepRecord('step-cons', '{"puzzles":["puzzle-consumer"]}');
    const use = stepRecord('step-use', '{"items":["item-use27"]}');
    await expectSequence(
      [exam, cons, producerEntry, use],
      targetedRowMutate27,
      'row-done27',
      true,
    );
    const findings = await sequenceFindings(
      [exam, producerEntry, use, cons],
      targetedRowMutate27,
    );
    expect(matchingFindings(findings, 'row-done27', 'error')).toEqual([]);
  });
  it('QG-27: puts credit their first candidate; a room-mismatched row never credits', async () => {
    const cons = stepRecord('step-cons', '{"puzzles":["puzzle-consumer"]}');
    const put = stepRecord('step-put', '{"items":["item-put27"]}');
    await expectSequence([cons, put], putMutate27, 'put-flag27', true);
    await expectSequence([put, cons], putMutate27, 'put-flag27', false);
    await expectSequence(
      [
        stepRecord('step-cons', '{"puzzles":["puzzle-consumer"]}'),
        stepRecord('step-target', '{"items":["item-target27"]}'),
      ],
      (c) => {
        const wildRow = targetedPutRow(undefined, 'room-binary-hall', [
          setFlagEffect('wild-flag27'),
        ]);
        addItem(c, itemRecord('item-target27', `,"targetedPuts":[${wildRow}]`));
        addPuzzle(
          c,
          puzzleRecord('puzzle-consumer', flagSetCondition('wild-flag27')),
        );
      },
      'wild-flag27',
      true,
    );
    const mSteps = [
      stepRecord('step-cons', '{"puzzles":["puzzle-consumer"]}'),
      stepRecord('step-use', '{"items":["item-mismatch27"]}'),
    ];
    const mf = await sequenceFindings(mSteps, (c) => {
      const mismatchRow = targetedUseRow(
        'item-register-cache',
        ['some-flag27'],
        [setFlagEffect('mismatch-flag27')],
        'room-sort-bay',
      );
      addItem(
        c,
        itemRecord('item-mismatch27', `,"targetedUses":[${mismatchRow}]`),
      );
      addPuzzle(
        c,
        puzzleRecord('puzzle-consumer', flagSetCondition('mismatch-flag27')),
      );
      addRoom(c, bayRoom());
    });
    expect(matchingFindings(mf, 'mismatch-flag27', 'error')).toEqual([]);
    expectNoError(mf, 'some-flag27');
  });
  it('QG-28: a roomless targeted row is never credited and yields no requires finding', async () => {
    const steps = [
      stepRecord('step-cons', '{"puzzles":["puzzle-consumer"]}'),
      stepRecord('step-hall', '{"items":["item-roomless28"]}'),
      stepRecord(
        'step-bay',
        '{"items":["item-roomless28"]}',
        'startingPoint',
        ',"room":"room-sort-bay"',
      ),
    ];
    const f = await sequenceFindings(steps, (c) => {
      const roomlessRow = targetedUseRow(
        'item-register-cache',
        ['never-flag28'],
        [setFlagEffect('roomless-flag28')],
      );
      addItem(
        c,
        itemRecord('item-roomless28', `,"targetedUses":[${roomlessRow}]`),
      );
      addPuzzle(
        c,
        puzzleRecord('puzzle-consumer', flagSetCondition('roomless-flag28')),
      );
      addRoom(c, bayRoom());
    });
    expectNoError(f, 'roomless-flag28');
    expect(matchingFindings(f, 'never-flag28', 'error')).toEqual([]);
  });
  it('QG-29: negated occurrences contribute nothing while positive ones contradict', async () => {
    const p = puzzlePair(
      `${setFlagEffect('neg-flag')},${setFlagEffect('pos-flag')}`,
      `{"kind":"all","of":[{"kind":"not","of":${flagSetCondition('neg-flag')}},${flagSetCondition('pos-flag')}]}`,
    );
    const f = await sequenceFindings(
      [p.consumerStep, p.producerStep],
      p.mutate,
    );
    expectNoError(f, 'neg-flag');
    // Revised QG-29/QG-67: producer exists in the trace, so no PIN 3 warning.
    expectNoTokens(f, ['step-cons', 'neg-flag'], 'warning');
    expectError(f, 'pos-flag');
    const ap4 = puzzlePair(
      setFlagEffect('neg2-flag'),
      `{"kind":"any","of":[{"kind":"not","of":${flagSetCondition('neg2-flag')}}]}`,
    );
    const findings = await sequenceFindings(
      [ap4.consumerStep, ap4.producerStep],
      ap4.mutate,
    );
    expect(matchingFindings(findings, 'neg2-flag', 'error')).toEqual([]);
    expectNoTokens(findings, ['step-cons', 'neg2-flag'], 'warning');
  });
  it('QG-30: counter and transfer-item consumptions create no contradiction at genuine sites (revised)', async () => {
    // PIN 3 warnings for these genuine-site shapes are the proposed reading
    // pending user decision and are pinned in the PinsUnprovable suite; this
    // row asserts only the absence of a contradiction error.
    const cp = puzzlePair(
      '',
      '{"kind":"counter-at-least","key":"turns-since:puzzle-consumer","value":1}',
    );
    await expectSequence(
      [cp.consumerStep, cp.producerStep],
      cp.mutate,
      'turns-since:puzzle-consumer',
      false,
    );
    const tr =
      '{"kind":"transfer-item","itemId":"item-transferred","fromOwnerId":"player","toOwnerId":"npc-archivist"}';
    const tp = puzzlePair(
      tr,
      '{"kind":"has-item","itemId":"item-transferred"}',
    );
    const findings = await sequenceFindings(
      [tp.consumerStep, tp.producerStep],
      (c) => {
        tp.mutate(c);
        addItem(c, itemRecord('item-transferred'));
      },
    );
    expect(matchingFindings(findings, 'item-transferred', 'error')).toEqual([]);
  });
  it('QG-31: candidates with unsatisfiable requires error; satisfied or candidate-free rows do not', async () => {
    const cand = [stepRecord('step-cand', '{"items":["item-register-cache"]}')];
    for (const status of ['draft', 'reviewed'] as const) {
      const f = await findingsWithQuest(
        sequenceQuest(cand),
        status,
        rowMutate31('room-binary-hall', 'flag-never-held31', 'row-flag31'),
      );
      const named = f.filter(
        (x) =>
          levelOf(x) === 'error' &&
          (textOf(x).includes('flag-never-held31') ||
            textOf(x).includes('item-register-cache')),
      );
      expect(
        named.length,
        `unsatisfied requires errors at ${status}`,
      ).toBeGreaterThan(0);
    }
    const satSteps = [
      stepRecord('step-prod', '{"puzzles":["puzzle-producer"]}'),
      ...cand,
    ];
    await expectSequence(
      satSteps,
      (c) => {
        rowMutate31('room-binary-hall', 'flag-never-held31', 'row-flag31')(c);
        addPuzzle(
          c,
          puzzleRecord(
            'puzzle-producer',
            '',
            setFlagEffect('flag-never-held31'),
          ),
        );
      },
      'flag-never-held31',
      false,
    );
    const noCand = await sequenceFindings(cand, (c) => {
      rowMutate31('room-sort-bay', 'flag-nocand31', 'row-flag-nocand31')(c);
      addRoom(c, bayRoom());
    });
    expectNoError(noCand, 'flag-nocand31');
    expectNoError(noCand, 'row-flag-nocand31');
  });
});
