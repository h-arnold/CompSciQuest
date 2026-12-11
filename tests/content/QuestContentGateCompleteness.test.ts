// Red tests for the quests.md §9 `quest-content` gate (slice
// quest-content-gate F0): QG-32 to QG-49 and QG-60 primaries, status and draft downgrades. Shared parsed-card harness:
// tests/fixtures/questContentGate.ts. Assertions pin gate, level, entry
// and message tokens only (content-toolchain.md §4; testing.md).
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  PUZZLES_PATH,
  QUIZZES_PATH,
  loadCli,
  parsedCard,
  recordAt,
  referencesOf,
  cardOf,
  baseCards,
  questFindings,
  questCard,
  findingsWithQuest,
  levelOf,
  textOf,
  matchingFindings,
  expectError,
  expectWarning,
  expectNoError,
  validQuest,
  entriesOf,
  groupOfQuest,
  chainAt,
  stepAt,
  modifiedQuest,
  modifiedGroupedQuest,
  puzzleRecord,
  stepRecord,
  groupedStepRecord,
  chainRecord,
  groupRecord,
  bayRoom,
  addRoom,
  withSteps,
  sequenceFindings,
  flagPair,
  conformingIo,
  questsJson,
  questLine,
  emptyQuestCard,
  questWithInsertedStep,
  defectiveQuest,
  errorEntriesOf,
  type Finding,
  type Data,
} from '../fixtures/questContentGate';
describe('QG-32 to QG-39 primary homes and root rules (quests.md §9)', () => {
  it('QG-32: each primary kind refed nowhere errors at reviewed and approved', async () => {
    const removals: [string, number, string][] = [
      ['puzzle-sort-types', 2, 'puzzles'],
      ['quiz-data-types', 0, 'quizzes'],
      ['hazard-overheat', 1, 'hazards'],
      ['hint-sort-types', 1, 'hints'],
    ];
    for (const [id, index, slot] of removals) {
      for (const status of ['reviewed', 'approved'] as const) {
        expectError(
          await findingsWithQuest(
            modifiedQuest((q) => {
              referencesOf(recordAt(entriesOf(q), index))[slot] = [];
            }),
            status,
          ),
          id,
        );
      }
    }
    const cards = await baseCards();
    const f = await questFindings([
      ...cards,
      parsedCard('other-area/puzzles.yaml', {
        kind: 'puzzle',
        areaId: 'other-area',
        puzzles: [puzzleRecord('puzzle-other-area')],
      }),
      questCard(validQuest()),
    ]);
    expect(matchingFindings(f, 'puzzle-other-area', 'error')).toEqual([]);
  });
  it('QG-33: a primary artefact refed by more than one node errors; same-node repeats pass', async () => {
    expectError(
      await findingsWithQuest(
        modifiedQuest((q) => {
          referencesOf(recordAt(entriesOf(q), 1))['puzzles'] = [
            'puzzle-sort-types',
          ];
        }),
      ),
      'puzzle-sort-types',
    );
    expectError(
      await findingsWithQuest(
        modifiedQuest((q) => {
          q['hazards'] = ['hazard-overheat'];
        }),
      ),
      'hazard-overheat',
    );
    const sameNodeFindings = await findingsWithQuest(
      modifiedQuest((q) => {
        referencesOf(recordAt(entriesOf(q), 2))['puzzles'] = [
          'puzzle-sort-types',
          'puzzle-sort-types',
        ];
      }),
    );
    expect(
      matchingFindings(sameNodeFindings, 'puzzle-sort-types', 'error'),
    ).toEqual([]);
  });
  it('QG-34: completesWith never counts as a home; hazards count at every level', async () => {
    expectNoError(await findingsWithQuest(validQuest()), 'puzzle-sort-types');
    expectError(
      await findingsWithQuest(
        modifiedGroupedQuest((q) => {
          q['hazards'] = ['hazard-overheat'];
          groupOfQuest(q)['hazards'] = ['hazard-overheat'];
        }),
      ),
      'hazard-overheat',
    );
    const groupOnlyFindings = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        groupOfQuest(q)['hazards'] = ['hazard-overheat'];
      }),
    );
    expect(
      matchingFindings(groupOnlyFindings, 'hazard-overheat', 'error'),
    ).not.toEqual([]);
  });
  it('QG-35: completesWith must appear at a final candidate step', async () => {
    const nf = modifiedQuest((q) => {
      referencesOf(recordAt(entriesOf(q), 1))['puzzles'] = [
        'puzzle-sort-types',
      ];
      referencesOf(recordAt(entriesOf(q), 2))['puzzles'] = [];
    });
    expectError(await findingsWithQuest(nf), 'puzzle-sort-types');
    expectNoError(await findingsWithQuest(validQuest()), 'puzzle-sort-types');
    const lastChainOne = chainRecord('chain-one', [
      groupedStepRecord('step-g1', '{"puzzles":["puzzle-sort-types"]}'),
      groupedStepRecord('step-g2', '{"items":["item-register-cache"]}'),
    ]);
    const lastChainTwo = chainRecord(
      'chain-two',
      groupedStepRecord('step-g3', '{"hazards":["hazard-overheat"]}'),
    );
    const lg = withSteps(validQuest(), [
      stepRecord('step-start', '{"quizzes":["quiz-data-types"]}'),
      groupRecord('group-last', [lastChainOne, lastChainTwo], 'payoff'),
    ]);
    expectNoError(await findingsWithQuest(lg), 'puzzle-sort-types');
    const earlyChainOne = chainRecord(
      'chain-one',
      groupedStepRecord('step-g1', '{"puzzles":["puzzle-sort-types"]}'),
    );
    const earlyChainTwo = chainRecord(
      'chain-two',
      groupedStepRecord('step-g2', '{}'),
    );
    const eg = withSteps(validQuest(), [
      groupRecord('group-early', [earlyChainOne, earlyChainTwo]),
      stepRecord('step-final', '{"quizzes":["quiz-data-types"]}', 'payoff'),
    ]);
    const egFindings = await findingsWithQuest(eg);
    expect(
      matchingFindings(egFindings, 'puzzle-sort-types', 'error'),
    ).not.toEqual([]);
  });
  it('QG-36: a zero-entry quest errors on completesWith appearance at reviewed', async () => {
    const zeroFindings = await findingsWithQuest(
      modifiedQuest((q) => {
        q['steps'] = [];
      }),
    );
    expect(
      matchingFindings(zeroFindings, 'puzzle-sort-types', 'error'),
    ).not.toEqual([]);
  });
  it('QG-37: unresolved or wrong-kind completesWith errors at reviewed', async () => {
    expectError(
      await findingsWithQuest(
        modifiedQuest((q) => {
          q['completesWith'] = 'puzzle-missing-37';
        }),
      ),
      'puzzle-missing-37',
    );
    expectError(
      await findingsWithQuest(
        modifiedQuest((q) => {
          q['completesWith'] = 'room-binary-hall';
        }),
        'approved',
      ),
      'room-binary-hall',
    );
    const f = await findingsWithQuest(
      modifiedQuest((q) => {
        q['completesWith'] = 'puzzle-missing-37';
        referencesOf(recordAt(entriesOf(q), 2))['puzzles'] = [
          'puzzle-missing-37',
        ];
      }),
    );
    expect(
      matchingFindings(f, 'puzzle-missing-37', 'error').length,
    ).toBeGreaterThanOrEqual(2);
  });
  it('QG-38: missing or blank teaching errors at reviewed and approved', async () => {
    const f = await findingsWithQuest(
      modifiedQuest((q) => {
        delete q['teaching'];
      }),
    );
    expectError(f, 'quest-test');
    expectError(f, 'teaching');
    expectError(
      await findingsWithQuest(
        modifiedQuest((q) => {
          q['teaching'] = '  ';
        }),
        'approved',
      ),
      'teaching',
    );
    const noClaimFindings = await findingsWithQuest(
      modifiedQuest((q) => {
        q['teaching'] = 'No teaching claim: no assessed beat.';
      }),
    );
    expect(matchingFindings(noClaimFindings, 'teaching', 'error')).toEqual([]);
  });
  it('QG-39: a refs-free step with no room change errors at reviewed', async () => {
    expectError(
      await findingsWithQuest(questWithInsertedStep('step-norefs39')),
      'step-norefs39',
    );
    expectError(
      await findingsWithQuest(
        questWithInsertedStep('step-norefs39', ',"room":"room-binary-hall"'),
      ),
      'step-norefs39',
    );
    expectNoError(
      await findingsWithQuest(
        questWithInsertedStep('step-norefs39', ',"room":"room-sort-bay"'),
        'approved',
        (c) => addRoom(c, bayRoom()),
      ),
      'step-norefs39',
    );
    const grouped = modifiedGroupedQuest((q) => {
      stepAt(chainAt(groupOfQuest(q), 0), 1)['refs'] = {};
    });
    const groupedFindings = await findingsWithQuest(grouped);
    expect(matchingFindings(groupedFindings, 'step-a2', 'error')).not.toEqual(
      [],
    );
  });
});
describe('QG-40 to QG-49 and QG-60 absent files and draft downgrades (§9-§10)', () => {
  it('QG-40: absent quests.yaml warns only with the whole-set flag, never as errors', async () => {
    const cards = await baseCards();
    const frag = await questFindings(cards);
    expect(frag.filter((x) => textOf(x).includes('quests.yaml'))).toEqual([]);
    const whole = await questFindings(cards, {
      requireSpecTopicRegistry: true,
    });
    const absent = whole.filter(
      (x) => levelOf(x) === 'warning' && textOf(x).includes('no quests.yaml'),
    );
    expect(absent).toHaveLength(1);
    expect(textOf(absent[0] as Finding)).toContain(AREA_ID);
    expect(whole.filter((x) => levelOf(x) === 'error')).toEqual([]);
    const { coverageOptions } = await loadCli();
    const io = conformingIo();
    const run = runCli(['validate'], io, coverageOptions(io));
    expect(run.exitCode).toBe(0);
    expect(questLine(run.stderr, 'no quests.yaml')).toBeDefined();
  });
  it('QG-40: spec-topics alone creates no area; an authored empty list is not absent', async () => {
    const cards = await baseCards();
    const specF = await questFindings([cardOf(cards, 'spec-topics.yaml')], {
      requireSpecTopicRegistry: true,
    });
    expect(specF.filter((x) => textOf(x).includes('no quests.yaml'))).toEqual(
      [],
    );
    const emptyF = await questFindings([...cards, emptyQuestCard('draft')], {
      requireSpecTopicRegistry: true,
    });
    expect(emptyF.filter((x) => textOf(x).includes('no quests.yaml'))).toEqual(
      [],
    );
  });
  it('QG-41: an authored empty list at draft warns per primary artefact and exits 0', async () => {
    const f = await questFindings([
      ...(await baseCards()),
      emptyQuestCard('draft'),
    ]);
    for (const id of [
      'puzzle-sort-types',
      'quiz-data-types',
      'hazard-overheat',
      'hint-sort-types',
    ])
      expectWarning(f, id);
    expect(f.filter((x) => levelOf(x) === 'error')).toEqual([]);
    const draftRun = runCli(
      ['validate'],
      conformingIo(questsJson([], 'draft')),
    );
    expect(draftRun.exitCode).toBe(0);
  });
  it('QG-42: an authored empty list at reviewed and approved errors per primary artefact', async () => {
    for (const status of ['reviewed', 'approved'] as const) {
      const f = await questFindings([
        ...(await baseCards()),
        emptyQuestCard(status),
      ]);
      for (const id of [
        'puzzle-sort-types',
        'quiz-data-types',
        'hazard-overheat',
        'hint-sort-types',
      ])
        expectError(f, id);
    }
    const bare = await baseCards();
    cardOf(bare, PUZZLES_PATH).data['puzzles'] = [];
    cardOf(bare, QUIZZES_PATH).data['quizzes'] = [];
    cardOf(bare, `${AREA_ID}/hazards.yaml`).data['hazards'] = [];
    cardOf(bare, `${AREA_ID}/hints.yaml`).data['hintSequences'] = [];
    const f = await questFindings([...bare, emptyQuestCard('reviewed')]);
    expect(f.filter((x) => levelOf(x) === 'error')).toEqual([]);
  });
  it('QG-43: nowhere primaries warn at draft with empty refs', async () => {
    const f = await findingsWithQuest(
      modifiedQuest((q) => {
        for (const entry of entriesOf(q)) entry['refs'] = {};
      }),
      'draft',
    );
    for (const id of [
      'puzzle-sort-types',
      'quiz-data-types',
      'hazard-overheat',
      'hint-sort-types',
    ]) {
      expectWarning(f, id);
      expect(matchingFindings(f, id, 'error')).toEqual([]);
    }
  });
  it('QG-44: a filled unresolved completesWith warns at draft', async () => {
    const f = await findingsWithQuest(
      modifiedQuest((q) => {
        q['completesWith'] = 'puzzle-missing-44';
      }),
      'draft',
    );
    expectWarning(f, 'puzzle-missing-44');
    expectNoError(f, 'puzzle-missing-44');
    const wf = await findingsWithQuest(
      modifiedQuest((q) => {
        q['completesWith'] = 'room-binary-hall';
      }),
      'draft',
    );
    expectWarning(wf, 'room-binary-hall');
    expect(matchingFindings(wf, 'room-binary-hall', 'error')).toEqual([]);
  });
  it('QG-45: missing teaching warns at draft', async () => {
    const f = await findingsWithQuest(
      modifiedQuest((q) => {
        delete q['teaching'];
      }),
      'draft',
    );
    expectWarning(f, 'teaching');
    expect(matchingFindings(f, 'teaching', 'error')).toEqual([]);
  });
  it('QG-46: a doubly refed primary warns at draft', async () => {
    const f = await findingsWithQuest(
      modifiedQuest((q) => {
        referencesOf(recordAt(entriesOf(q), 1))['puzzles'] = [
          'puzzle-sort-types',
        ];
      }),
      'draft',
    );
    expectWarning(f, 'puzzle-sort-types');
    expect(matchingFindings(f, 'puzzle-sort-types', 'error')).toEqual([]);
  });
  it('QG-47: a refs-free step warns at draft and errors at reviewed', async () => {
    const draft = await findingsWithQuest(
      questWithInsertedStep('step-norefs47'),
      'draft',
    );
    expectWarning(draft, 'step-norefs47');
    expectNoError(draft, 'step-norefs47');
    const reviewedFindings = await findingsWithQuest(
      questWithInsertedStep('step-norefs47'),
    );
    expect(
      matchingFindings(reviewedFindings, 'step-norefs47', 'error'),
    ).not.toEqual([]);
  });
  it('QG-48: draft completesWith appearance and blank completesWith warn', async () => {
    const f = await findingsWithQuest(
      modifiedQuest((q) => {
        referencesOf(recordAt(entriesOf(q), 1))['puzzles'] = [
          'puzzle-sort-types',
        ];
        referencesOf(recordAt(entriesOf(q), 2))['puzzles'] = [];
      }),
      'draft',
    );
    expectWarning(f, 'puzzle-sort-types');
    expectNoError(f, 'puzzle-sort-types');
    const bf = await findingsWithQuest(
      modifiedQuest((q) => {
        q['completesWith'] = '';
      }),
      'draft',
    );
    expectWarning(bf, 'completesWith');
    expectNoError(bf, 'completesWith');
    const blankReviewedFindings = await findingsWithQuest(
      modifiedQuest((q) => {
        q['completesWith'] = '';
      }),
    );
    expect(
      matchingFindings(blankReviewedFindings, 'completesWith', 'error'),
    ).not.toEqual([]);
  });
  it('QG-49: filled defects still error at draft; a clean skeleton errors on none', async () => {
    const cases: [() => Data, string][] = [
      [
        () =>
          modifiedQuest((q) => {
            referencesOf(recordAt(entriesOf(q), 0))['items'] = [
              'item-missing-49',
            ];
          }),
        'item-missing-49',
      ],
      [
        () =>
          modifiedQuest((q) => {
            q['specTopics'] = ['spec-missing-49'];
          }),
        'spec-missing-49',
      ],
      [
        () =>
          modifiedQuest((q) => {
            recordAt(entriesOf(q), 0)['room'] = 'room-missing-49';
          }),
        'room-missing-49',
      ],
      [
        () =>
          modifiedQuest((q) => {
            q['premise'] = '';
          }),
        "'premise'",
      ],
      [
        () =>
          modifiedGroupedQuest((q) => {
            groupOfQuest(q)['chains'] = [chainAt(groupOfQuest(q), 0)];
          }),
        'group-test',
      ],
    ];
    for (const [make, token] of cases) {
      expectError(await findingsWithQuest(make(), 'draft'), token);
    }
    const wk = matchingFindings(
      await findingsWithQuest(
        modifiedQuest((q) => {
          referencesOf(recordAt(entriesOf(q), 0))['items'] = [
            'puzzle-sort-types',
          ];
        }),
        'draft',
      ),
      'puzzle-sort-types',
      'error',
    );
    expect(wk.filter((x) => x.entry === 'step-start').length).toBeGreaterThan(
      0,
    );
    const p = flagPair('seq49-flag');
    expectError(
      await sequenceFindings([p.consumerStep, p.producerStep], p.mutate),
      'seq49-flag',
    );
    const skel = modifiedQuest((q) => {
      for (const entry of entriesOf(q)) entry['refs'] = {};
    });
    const skelFindings = await findingsWithQuest(skel, 'draft');
    expect(skelFindings.filter((x) => levelOf(x) === 'error')).toEqual([]);
  });
  it('QG-60: the same defective card warns at draft and errors identically later', async () => {
    const draft = await findingsWithQuest(
      defectiveQuest('puzzle-sort-types'),
      'draft',
    );
    for (const t of ['hint-sort-types', 'teaching', 'puzzle-sort-types']) {
      expectWarning(draft, t);
      expectNoError(draft, t);
    }
    const rev = await findingsWithQuest(defectiveQuest('puzzle-sort-types'));
    const app = await findingsWithQuest(
      defectiveQuest('puzzle-sort-types'),
      'approved',
    );
    for (const t of ['hint-sort-types', 'teaching', 'puzzle-sort-types']) {
      expectError(rev, t);
      expectError(app, t);
    }
    expect(errorEntriesOf(app)).toEqual(errorEntriesOf(rev));
    const ud = await findingsWithQuest(
      defectiveQuest('puzzle-missing-60'),
      'draft',
    );
    expectWarning(ud, 'puzzle-missing-60');
    expectNoError(ud, 'puzzle-missing-60');
    expectError(
      await findingsWithQuest(defectiveQuest('puzzle-missing-60'), 'approved'),
      'puzzle-missing-60',
    );
  });
});
