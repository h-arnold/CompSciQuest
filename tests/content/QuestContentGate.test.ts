// Red tests for the quests.md §9 `quest-content` gate (slice
// quest-content-gate F0): QG-01 wiring and QG-02 to QG-14 structure. Shared parsed-card harness:
// tests/fixtures/questContentGate.ts. Assertions pin gate, level, entry
// and message tokens only (content-toolchain.md §4; testing.md).
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  QUESTS_PATH,
  conformingCardSet,
  loadCli,
  loadValidation,
  parsedCard,
  parsedSet,
  GATE,
  parseRecord,
  recordAt,
  referencesOf,
  baseCards,
  questFindings,
  questCard,
  findingsWithQuest,
  levelOf,
  textOf,
  matchingFindings,
  expectError,
  expectNoError,
  validQuest,
  entriesOf,
  groupOfQuest,
  chainAt,
  stepAt,
  groupedQuest,
  modifiedQuest,
  modifiedGroupedQuest,
  stepRecord,
  groupedStepRecord,
  chainRecord,
  groupRecord,
  withSteps,
  conformingIo,
  questsJson,
  questLine,
  type Finding,
  type Data,
} from '../fixtures/questContentGate';
describe('QG-01 wiring (quests.md §9; content-toolchain.md §4)', () => {
  it('QG-01: the tenth gate reports a blank title as an error finding', async () => {
    const f = await findingsWithQuest(
      modifiedQuest((q) => {
        q['title'] = '';
      }),
    );
    const [finding] = matchingFindings(f, 'quest-test', 'error');
    expect(finding?.path).toBe(QUESTS_PATH);
    expect(levelOf(finding as Finding)).toBe('error');
  });
  it('QG-01: a quests-free conforming set is unchanged without the flag', async () => {
    const { GATE_IDS, validateCommand } = await loadValidation();
    expect([...GATE_IDS]).toContain(GATE);
    const clean = validateCommand(conformingCardSet());
    expect(clean.findings.filter((x) => x.gate === GATE)).toEqual([]);
    expect(clean.exitCode).toBe(0);
    const quest = modifiedQuest((q) => {
      q['title'] = '';
    });
    const io = conformingIo(questsJson([quest]));
    const run = runCli(['validate'], io);
    expect(run.exitCode).toBe(1);
    expect(questLine(run.stderr, 'quest-test')).toBeDefined();
  });
  it('QG-01: a warning-only draft quest never blocks content:validate', async () => {
    const { coverageOptions } = await loadCli();
    const q = modifiedQuest((x) => {
      delete x['teaching'];
    });
    const io = conformingIo(questsJson([q], 'draft'));
    const run = runCli(['validate'], io, coverageOptions(io));
    expect(run.exitCode).toBe(0);
    const line = questLine(run.stderr, 'teaching');
    expect(line).toBeDefined();
    expect(line).toContain('warning: ');
  });
});
describe('QG-02 to QG-14 every-status errors (quests.md §9)', () => {
  const fields = [
    'title',
    'premise',
    'goal',
    'outline',
    'startingPoint',
    'midpoint',
    'payoff',
    'room',
  ];
  it.each(fields)(
    'QG-02: blank root %s errors at reviewed and at draft',
    async (field) => {
      for (const status of ['reviewed', 'draft'] as const) {
        const f = await findingsWithQuest(
          modifiedQuest((q) => {
            q[field] = ' '.repeat(3);
          }),
          status,
        );
        expectError(f, 'quest-test');
        expect(matchingFindings(f, `'${field}'`, 'error')).not.toEqual([]);
      }
    },
  );
  it('QG-02: a missing root field errors like a blank one', async () => {
    const quest = modifiedQuest((q) => {
      delete q['premise'];
    });
    const f = await findingsWithQuest(quest);
    expect(matchingFindings(f, "'premise'", 'error')).not.toEqual([]);
  });
  it('QG-03: blank outlines and missing or invalid narrative points error', async () => {
    const cases: [() => Data, string, string?][] = [
      [
        () =>
          modifiedGroupedQuest((q) => {
            groupOfQuest(q)['outline'] = '';
          }),
        'group-test',
      ],
      [
        () =>
          modifiedGroupedQuest((q) => {
            chainAt(groupOfQuest(q), 0)['outline'] = ' ';
          }),
        'chain-one',
      ],
      [
        () =>
          modifiedGroupedQuest((q) => {
            stepAt(chainAt(groupOfQuest(q), 1), 0)['outline'] = '';
          }),
        'step-b1',
      ],
      [
        () =>
          modifiedGroupedQuest((q) => {
            delete groupOfQuest(q)['narrativePoint'];
          }),
        'narrativePoint',
        'draft',
      ],
      [
        () =>
          modifiedQuest((q) => {
            delete recordAt(entriesOf(q), 0)['narrativePoint'];
          }),
        'step-start',
      ],
      [
        () =>
          modifiedGroupedQuest((q) => {
            groupOfQuest(q)['narrativePoint'] = 'middle';
          }),
        'middle',
        'draft',
      ],
    ];
    for (const [make, token, status] of cases) {
      expectError(await findingsWithQuest(make(), status), token);
    }
    const ok = await findingsWithQuest(groupedQuest());
    expectNoError(ok, 'step-a1');
    expect(matchingFindings(ok, 'narrativePoint', 'error')).toEqual([]);
  });
  it('QG-04: depth violations error per node and later siblings still check', async () => {
    const nested = modifiedGroupedQuest((q) => {
      chainAt(groupOfQuest(q), 0)['chains'] = [
        parseRecord(
          '{"id":"chain-inner","outline":"Inner.","steps":[{"id":"step-inner","outline":"Beat.","refs":{}}]}',
        ),
      ];
      recordAt(entriesOf(q), 1)['outline'] = '';
    });
    const nf = await findingsWithQuest(nested);
    expectError(nf, 'chain-one');
    expectError(nf, 'step-final');
    const stray = withSteps(validQuest(), [
      parseRecord(
        '{"id":"chain-stray","outline":"Stray.","steps":[{"id":"step-stray","outline":"Beat.","refs":{"items":["item-register-cache"]}}]}',
      ),
    ]);
    expectError(await findingsWithQuest(stray), 'chain-stray');
    expectError(
      await findingsWithQuest(
        modifiedGroupedQuest((q) => {
          groupOfQuest(q)['chains'] = [chainAt(groupOfQuest(q), 0)];
        }),
      ),
      'group-test',
    );
    expectError(
      await findingsWithQuest(
        modifiedGroupedQuest((q) => {
          chainAt(groupOfQuest(q), 0)['steps'] = [];
        }),
      ),
      'chain-one',
    );
    const stepChildFindings = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        stepAt(chainAt(groupOfQuest(q), 0), 0)['steps'] = [
          groupedStepRecord('step-nested', '{}'),
        ];
      }),
    );
    expect(matchingFindings(stepChildFindings, 'step-a1', 'error')).not.toEqual(
      [],
    );
  });
  it('QG-05: decreasing narrative points error and equal points pass', async () => {
    const dec = withSteps(validQuest(), [
      stepRecord('step-first', '{"items":["item-register-cache"]}', 'payoff'),
      stepRecord('step-then-start', '{"items":["item-register-cache"]}'),
    ]);
    expectError(await findingsWithQuest(dec), 'step-then-start');
    const eq = withSteps(validQuest(), [
      stepRecord('step-one-eq', '{"items":["item-register-cache"]}'),
      stepRecord('step-two-eq', '{"quizzes":["quiz-data-types"]}'),
      stepRecord('step-final', '{"puzzles":["puzzle-sort-types"]}', 'payoff'),
    ]);
    expectNoError(await findingsWithQuest(eq), 'step-two-eq');
    const lateChainOne = chainRecord(
      'chain-one',
      groupedStepRecord('step-g1', '{}'),
    );
    const lateChainTwo = chainRecord(
      'chain-two',
      groupedStepRecord('step-g2', '{}'),
    );
    const gd = withSteps(validQuest(), [
      stepRecord('step-first', '{"items":["item-register-cache"]}', 'payoff'),
      groupRecord('group-late', [lateChainOne, lateChainTwo]),
    ]);
    const gdFindings = await findingsWithQuest(gd);
    expect(matchingFindings(gdFindings, 'group-late', 'error')).not.toEqual([]);
  });
  it('QG-06: a differing inherited narrativePoint errors; repeating it passes', async () => {
    expectError(
      await findingsWithQuest(
        modifiedGroupedQuest((q) => {
          chainAt(groupOfQuest(q), 0)['narrativePoint'] = 'payoff';
        }),
      ),
      'chain-one',
    );
    expectError(
      await findingsWithQuest(
        modifiedGroupedQuest((q) => {
          stepAt(chainAt(groupOfQuest(q), 0), 0)['narrativePoint'] = 'midpoint';
        }),
        'draft',
      ),
      'step-a1',
    );
    const f = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        chainAt(groupOfQuest(q), 0)['narrativePoint'] = 'startingPoint';
        stepAt(chainAt(groupOfQuest(q), 0), 0)['narrativePoint'] =
          'startingPoint';
      }),
    );
    expectNoError(f, 'step-a1');
    expect(matchingFindings(f, 'chain-one', 'error')).toEqual([]);
  });
  const slots = [
    'rooms',
    'items',
    'scenery',
    'actors',
    'actorStates',
    'topics',
    'nodes',
    'puzzles',
    'quizzes',
    'hazards',
    'hints',
  ];
  it.each(slots)(
    'QG-07: an unresolved %s ref errors naming slot and ID',
    async (slot) => {
      const f = await findingsWithQuest(
        modifiedQuest((q) => {
          referencesOf(recordAt(entriesOf(q), 0))[slot] = [`missing-${slot}`];
        }),
        'draft',
      );
      expectError(f, 'step-start');
      expect(
        matchingFindings(f, `missing-${slot}`, 'error')[0]?.message,
      ).toContain(slot);
    },
  );
  it('QG-08: empty slots pass but wrong-kind refs error naming slot and kind', async () => {
    expectNoError(
      await findingsWithQuest(
        modifiedQuest((q) => {
          referencesOf(recordAt(entriesOf(q), 0))['items'] = [];
        }),
        'draft',
      ),
      'does not resolve',
    );
    const cases: [string, string][] = [
      ['items', 'puzzle-sort-types'],
      ['puzzles', 'item-register-cache'],
      ['rooms', 'item-register-cache'],
      ['topics', 'npc-archivist'],
    ];
    for (const [slot, id] of cases) {
      const f = await findingsWithQuest(
        modifiedQuest((q) => {
          referencesOf(recordAt(entriesOf(q), 0))[slot] = [id];
        }),
        'draft',
      );
      const named = matchingFindings(f, id, 'error').filter(
        (x) => x.entry === 'step-start',
      );
      expect(named.length, `${slot} ref ${id}`).toBeGreaterThan(0);
      expect(named[0]?.message).toContain(slot);
    }
    const f = await findingsWithQuest(
      modifiedQuest((q) => {
        referencesOf(recordAt(entriesOf(q), 0))['puzzles'] = ['q-data-types-1'];
      }),
      'draft',
    );
    const named = matchingFindings(f, 'q-data-types-1', 'error').filter(
      (x) => x.entry === 'step-start',
    );
    expect(named.length, 'a question ID in puzzles must error').toBeGreaterThan(
      0,
    );
  });
  it('QG-09: unresolved and missing specTopics error', async () => {
    const f = await findingsWithQuest(
      modifiedQuest((q) => {
        q['specTopics'] = ['spec-missing-09'];
      }),
      'draft',
    );
    expectError(f, 'quest-test');
    expectError(f, 'spec-missing-09');
    const mf = await findingsWithQuest(
      modifiedQuest((q) => {
        delete q['specTopics'];
      }),
    );
    expectError(mf, 'quest-test');
    expect(matchingFindings(mf, 'specTopics', 'error')).not.toEqual([]);
    // SPECIFIED empty half (audit amendment): the row trigger reads
    // "absent or empty", so an explicit empty list errors here. The audit
    // re-rows the empty half as GAP QG-80 (D9); this assertion stays RED
    // as the settled-row exception (see red-report-audit.md).
    const ef = await findingsWithQuest(
      modifiedQuest((q) => {
        q['specTopics'] = [];
      }),
    );
    expectError(ef, 'quest-test');
    expect(matchingFindings(ef, 'specTopics', 'error')).not.toEqual([]);
  });
  it('QG-10: an undeclared room errors once at its declaring node', async () => {
    const cases: [() => Data, string, string][] = [
      [
        () =>
          modifiedQuest((q) => {
            q['room'] = 'room-missing-root';
          }),
        'room-missing-root',
        'draft',
      ],
      [
        () =>
          modifiedGroupedQuest((q) => {
            groupOfQuest(q)['room'] = 'room-missing-group';
          }),
        'group-test',
        'reviewed',
      ],
      [
        () =>
          modifiedQuest((q) => {
            recordAt(entriesOf(q), 0)['room'] = 'room-missing-step';
          }),
        'step-start',
        'reviewed',
      ],
    ];
    for (const [make, token, status] of cases) {
      expectError(await findingsWithQuest(make(), status), token);
    }
    const cf = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        chainAt(groupOfQuest(q), 1)['room'] = 'room-missing-chain';
      }),
    );
    expectError(cf, 'chain-two');
    expect(matchingFindings(cf, 'room-missing-chain', 'error')).toHaveLength(1);
  });
  it('QG-11: quest and group hazard lists error on bad IDs', async () => {
    const qf2 = await findingsWithQuest(
      modifiedQuest((q) => {
        q['hazards'] = ['hazard-missing-11'];
      }),
      'draft',
    );
    expectError(qf2, 'quest-test');
    expectError(qf2, 'hazard-missing-11');
    const gf = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        groupOfQuest(q)['hazards'] = ['item-register-cache'];
      }),
    );
    expectError(gf, 'group-test');
    expect(matchingFindings(gf, 'item-register-cache', 'error')).not.toEqual(
      [],
    );
  });
  it('QG-12: duplicated IDs error within one file and across areas', async () => {
    const within = modifiedQuest((q) => {
      entriesOf(q).push(
        stepRecord('step-mid', '{"items":["item-register-cache"]}', 'payoff'),
      );
    });
    expect(
      matchingFindings(await findingsWithQuest(within), 'step-mid', 'error')
        .length,
    ).toBeGreaterThan(0);
    const cards = await baseCards();
    const f = await questFindings([
      ...cards,
      questCard(validQuest()),
      parsedCard('other-area/quests.yaml', {
        kind: 'quest',
        areaId: 'other-area',
        status: 'reviewed',
        quests: [validQuest()],
      }),
    ]);
    expect(matchingFindings(f, 'quest-test', 'error').length).toBeGreaterThan(
      0,
    );
  });
  it('QG-13: a node ID without its kind prefix errors', async () => {
    const cases: [string, (q: Data) => void][] = [
      [
        'wrong-quest',
        (q) => {
          q['id'] = 'wrong-quest';
        },
      ],
      [
        'wrong-group',
        (q) => {
          groupOfQuest(q)['id'] = 'wrong-group';
        },
      ],
      [
        'wrong-chain',
        (q) => {
          chainAt(groupOfQuest(q), 0)['id'] = 'wrong-chain';
        },
      ],
      [
        'wrong-step',
        (q) => {
          recordAt(entriesOf(q), 0)['id'] = 'wrong-step';
        },
      ],
    ];
    for (const [badId, mutate] of cases) {
      const q =
        badId === 'wrong-quest' || badId === 'wrong-step'
          ? modifiedQuest(mutate)
          : modifiedGroupedQuest(mutate);
      const cards = await baseCards();
      const { validateCards } = await loadValidation();
      const f = validateCards(parsedSet(...cards, questCard(q)));
      expect(
        f.filter((x) => levelOf(x) === 'error' && textOf(x).includes(badId)),
      ).not.toEqual([]);
    }
  });
  it('QG-14: blank group, chain, step and quest IDs error at every status', async () => {
    const cases: [() => Data, string][] = [
      [
        () =>
          modifiedQuest((q) => {
            recordAt(entriesOf(q), 0)['id'] = '';
          }),
        'draft',
      ],
      [
        () =>
          modifiedGroupedQuest((q) => {
            groupOfQuest(q)['id'] = '';
          }),
        'reviewed',
      ],
      [
        () =>
          modifiedGroupedQuest((q) => {
            delete chainAt(groupOfQuest(q), 0)['id'];
          }),
        'draft',
      ],
      [
        () =>
          modifiedQuest((q) => {
            q['id'] = '';
          }),
        'reviewed',
      ],
    ];
    for (const [make, status] of cases) {
      const findings = await findingsWithQuest(make(), status);
      expect(matchingFindings(findings, "'id'", 'error')).not.toEqual([]);
    }
  });
});
