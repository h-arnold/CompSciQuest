// Red tests for the quests.md §9 `quest-content` gate (slice
// quest-content-gate F0): QG-50 to QG-59 warnings, renderer agreement and generation. Shared parsed-card harness:
// tests/fixtures/questContentGate.ts. Assertions pin gate, level, entry
// and message tokens only (content-toolchain.md §4; testing.md).
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  MemoryContentIo,
  NPCS_PATH,
  PUZZLES_PATH,
  QUESTS_PATH,
  ROOMS_PATH,
  conformingCardSet,
  loadCli,
  loadGenerator,
  loadSchema,
  loadValidation,
  parsedCard,
  parsedSet,
  GATE,
  parseRecord,
  parseRecords,
  recordAt,
  referencesOf,
  collectionOf,
  baseCards,
  questFindings,
  questCard,
  findingsWithQuest,
  levelOf,
  matchingFindings,
  expectWarning,
  expectNoError,
  expectNoWarning,
  expectNoTokens,
  expectTokens,
  findingsWithTokens,
  validQuest,
  entriesOf,
  groupOfQuest,
  chainAt,
  modifiedQuest,
  modifiedGroupedQuest,
  flagSetCondition,
  puzzleRecord,
  stepRecord,
  groupedStepRecord,
  chainRecord,
  groupRecord,
  topicRecord,
  itemRecord,
  addRecord,
  addItem,
  addTopic,
  addRoom,
  withSteps,
  conformingIo,
  questsJson,
  questLine,
  type Data,
  type Mutate,
} from '../fixtures/questContentGate';
function checkAgreement55(q: Data, token: string): void {
  const io = conformingIo(questsJson([q]));
  const r = runCli(['render', AREA_ID], io);
  expect(r.exitCode).toBe(1);
  expect(r.stdout).toEqual([]);
  expect(questLine(r.stderr, token)).toBeDefined();
  const v = runCli(['validate'], conformingIo(questsJson([q])));
  expect(v.exitCode).toBe(1);
  expect(questLine(v.stderr, token)).toBeDefined();
}
function checkAgreement56(q: Data, token: string): void {
  const r = runCli(['render', AREA_ID], conformingIo(questsJson([q])));
  expect(r.exitCode).toBe(1);
  expect(questLine(r.stderr, token)).toBeDefined();
  const v = runCli(['validate'], conformingIo(questsJson([q])));
  expect(v.exitCode).toBe(1);
  expect(questLine(v.stderr, token)).toBeDefined();
}
function clueTokens54(id: string): readonly string[] {
  return [id, 'has no effectively earlier clue ref'];
}
describe('QG-50 to QG-54 warnings (quests.md §9)', () => {
  it('QG-50: unrefed own-area repeatables warn; refed and other-area do not', async () => {
    const mutate: Mutate = (c) => {
      addItem(c, itemRecord('item-extra-50'));
      addTopic(c, topicRecord('topic-extra-50'));
      addRoom(
        c,
        parseRecord(
          '{"id":"room-extra-50","title":"Extra Room","description":"Extra.","exits":[],"score":0}',
        ),
      );
      addRecord(
        c,
        NPCS_PATH,
        'actors',
        parseRecord(
          '{"id":"npc-extra-50","aliases":["extra"],"initialStateId":"actorstate-extra-50"}',
        ),
      );
      addRecord(
        c,
        NPCS_PATH,
        'actorStates',
        parseRecord('{"id":"actorstate-extra-50","stateDesc":"Extra."}'),
      );
      addRecord(
        c,
        NPCS_PATH,
        'conversationNodes',
        parseRecord(
          '{"id":"node-extra-50","actorId":"npc-extra-50","isSticky":false,"topicIds":["topic-extra-50"],"defaultTopicId":"topic-extra-50"}',
        ),
      );
      recordAt(collectionOf(c, ROOMS_PATH, 'rooms'), 0)['scenery'] =
        parseRecords(
          '[{"id":"scenery-extra-50","aliases":["extra scenery"],"description":"Extra scenery."}]',
        );
    };
    const f = await findingsWithQuest(validQuest(), 'reviewed', mutate);
    for (const id of [
      'item-extra-50',
      'topic-extra-50',
      'room-extra-50',
      'npc-extra-50',
      'actorstate-extra-50',
      'node-extra-50',
      'scenery-extra-50',
    ])
      expectWarning(f, id);
    expectWarning(
      await findingsWithQuest(validQuest(), 'draft', mutate),
      'topic-extra-50',
    );
    const refed = modifiedQuest((q) => {
      referencesOf(recordAt(entriesOf(q), 0))['topics'] = [
        'topic-data-types',
        'topic-extra-50',
      ];
    });
    expectNoWarning(
      await findingsWithQuest(refed, 'reviewed', mutate),
      'topic-extra-50',
    );
    const cards = await baseCards();
    const other = parsedCard('other-area/rooms.yaml', {
      kind: 'area',
      areaId: 'other-area',
      items: [itemRecord('item-other-50')],
    });
    const otherFindings = await questFindings([
      ...cards,
      other,
      questCard(validQuest()),
    ]);
    expectNoWarning(otherFindings, 'item-other-50');
    const cf = await questFindings([
      ...cards,
      other,
      questCard(
        modifiedQuest((q) => {
          referencesOf(recordAt(entriesOf(q), 0))['items'] = [
            'item-register-cache',
            'item-other-50',
          ];
        }),
      ),
    ]);
    expectNoError(cf, 'item-other-50');
    expect(matchingFindings(cf, 'item-other-50', 'warning')).toEqual([]);
  });
  it('QG-51: outlines warn only past 240 root and 120 step characters', async () => {
    // Scoped to the outline-length warning (`<kind> outline is N
    // characters (over <limit>)`): filler first-step outlines earn a
    // QG-71 movement warning naming step-start, which is not this rule.
    const rootTokens = [
      'quest-test',
      'root outline is',
      'characters (over 240)',
    ] as const;
    const stepTokens = [
      'step-start',
      'step outline is',
      'characters (over 120)',
    ] as const;
    expectNoTokens(
      await findingsWithQuest(
        modifiedQuest((q) => {
          q['outline'] = 'x'.repeat(240);
        }),
      ),
      rootTokens,
      'warning',
    );
    expectTokens(
      await findingsWithQuest(
        modifiedQuest((q) => {
          q['outline'] = 'x'.repeat(241);
        }),
      ),
      rootTokens,
      'warning',
    );
    expectNoTokens(
      await findingsWithQuest(
        modifiedQuest((q) => {
          recordAt(entriesOf(q), 0)['outline'] = 'y'.repeat(120);
        }),
      ),
      stepTokens,
      'warning',
    );
    expectTokens(
      await findingsWithQuest(
        modifiedQuest((q) => {
          recordAt(entriesOf(q), 0)['outline'] = 'y'.repeat(121);
        }),
      ),
      stepTokens,
      'warning',
    );
    // Audit pin 11 (amends QG-51): length is the raw parsed authored
    // scalar, untrimmed. Trailing spaces count, so 238 letters plus two
    // spaces is 240 (silent) and 239 plus two is 241 (warns); the same
    // rule holds at the 120 step boundary. Exact thresholds remain GAP
    // D2; this pins measurement only.
    expectNoTokens(
      await findingsWithQuest(
        modifiedQuest((q) => {
          q['outline'] = `${'x'.repeat(238)}  `;
        }),
      ),
      rootTokens,
      'warning',
    );
    expectTokens(
      await findingsWithQuest(
        modifiedQuest((q) => {
          q['outline'] = `${'x'.repeat(239)}  `;
        }),
      ),
      rootTokens,
      'warning',
    );
    expectNoTokens(
      await findingsWithQuest(
        modifiedQuest((q) => {
          recordAt(entriesOf(q), 0)['outline'] = `${'y'.repeat(118)}  `;
        }),
      ),
      stepTokens,
      'warning',
    );
    expectTokens(
      await findingsWithQuest(
        modifiedQuest((q) => {
          recordAt(entriesOf(q), 0)['outline'] = `${'y'.repeat(119)}  `;
        }),
      ),
      stepTokens,
      'warning',
    );
    const gf = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        groupOfQuest(q)['outline'] = 'z'.repeat(121);
        chainAt(groupOfQuest(q), 0)['outline'] = 'z'.repeat(121);
      }),
    );
    expect(
      findingsWithTokens(
        gf,
        ['group-test', 'group outline is', 'characters (over 120)'],
        'warning',
      ),
    ).not.toEqual([]);
    expect(
      findingsWithTokens(
        gf,
        ['chain-one', 'chain outline is', 'characters (over 120)'],
        'warning',
      ),
    ).not.toEqual([]);
  });
  it('QG-52: a quest with no midpoint-tagged step warns at the quest entry', async () => {
    const f = matchingFindings(
      await findingsWithQuest(
        modifiedQuest((q) => {
          recordAt(entriesOf(q), 1)['narrativePoint'] = 'startingPoint';
        }),
      ),
      'midpoint',
      'warning',
    );
    expect(f.some((x) => x.entry === 'quest-test')).toBe(true);
    expectNoWarning(await findingsWithQuest(validQuest()), 'midpoint');
    const midChainOne = chainRecord(
      'chain-one',
      groupedStepRecord('step-g1', '{}'),
    );
    const midChainTwo = chainRecord(
      'chain-two',
      groupedStepRecord('step-g2', '{}'),
    );
    const grouped = withSteps(validQuest(), [
      groupRecord('group-mid', [midChainOne, midChainTwo], 'midpoint'),
      stepRecord('step-final', '{"puzzles":["puzzle-sort-types"]}', 'payoff'),
    ]);
    const gf = matchingFindings(
      await findingsWithQuest(grouped),
      'midpoint',
      'warning',
    );
    expect(gf.filter((x) => x.entry === 'quest-test')).toEqual([]);
  });
  it('QG-53: a final step not tagged payoff warns at the quest entry', async () => {
    const f = matchingFindings(
      await findingsWithQuest(
        modifiedQuest((q) => {
          recordAt(entriesOf(q), 2)['narrativePoint'] = 'midpoint';
        }),
      ),
      'payoff',
      'warning',
    );
    expect(f.some((x) => x.entry === 'quest-test')).toBe(true);
    expectNoWarning(await findingsWithQuest(validQuest()), 'payoff');
    const closing = (point: string): Data => {
      const closingChainOne = chainRecord(
        'chain-one',
        groupedStepRecord('step-g1', '{"puzzles":["puzzle-sort-types"]}'),
      );
      const closingChainTwo = chainRecord(
        'chain-two',
        groupedStepRecord('step-g2', '{}'),
      );
      return withSteps(validQuest(), [
        stepRecord('step-start', '{"quizzes":["quiz-data-types"]}'),
        groupRecord('group-last53', [closingChainOne, closingChainTwo], point),
      ]);
    };
    expectWarning(await findingsWithQuest(closing('midpoint')), 'payoff');
    expectNoWarning(await findingsWithQuest(closing('payoff')), 'payoff');
  });
  it('QG-54: a puzzle step without an effectively earlier clue ref warns', async () => {
    // Scoped to the clue-route warning (`puzzle step '<id>' has no
    // effectively earlier clue ref ...`): first steps earn a QG-71
    // movement warning naming them, which is not this rule.
    const bare = withSteps(validQuest(), [
      stepRecord('step-start', '{"quizzes":["quiz-data-types"]}'),
      stepRecord(
        'step-puzzle54',
        '{"puzzles":["puzzle-sort-types"]}',
        'midpoint',
      ),
      stepRecord('step-final', '{"items":["item-register-cache"]}', 'payoff'),
    ]);
    expect(
      findingsWithTokens(
        await findingsWithQuest(bare, 'draft'),
        clueTokens54('step-puzzle54'),
        'warning',
      ),
    ).not.toEqual([]);
    const sameChainOne = chainRecord('chain-one', [
      groupedStepRecord('step-clue', '{"items":["item-register-cache"]}'),
      groupedStepRecord('step-puzzle54', '{"puzzles":["puzzle-sort-types"]}'),
    ]);
    const sameChainTwo = chainRecord(
      'chain-two',
      groupedStepRecord('step-dummy', '{}'),
    );
    const sameChain = withSteps(validQuest(), [
      groupRecord('group-54', [sameChainOne, sameChainTwo]),
      stepRecord('step-final', '{"quizzes":["quiz-data-types"]}', 'payoff'),
    ]);
    expectNoTokens(
      await findingsWithQuest(sameChain, 'draft'),
      clueTokens54('step-puzzle54'),
      'warning',
    );
    const siblingChainOne = chainRecord(
      'chain-one',
      groupedStepRecord('step-clue', '{"items":["item-register-cache"]}'),
    );
    const siblingChainTwo = chainRecord(
      'chain-two',
      groupedStepRecord('step-puzzle54', '{"puzzles":["puzzle-sort-types"]}'),
    );
    const sibling = withSteps(validQuest(), [
      groupRecord('group-54', [siblingChainOne, siblingChainTwo]),
      stepRecord('step-final', '{"quizzes":["quiz-data-types"]}', 'payoff'),
    ]);
    expectTokens(
      await findingsWithQuest(sibling, 'draft'),
      clueTokens54('step-puzzle54'),
      'warning',
    );
    const ownClue = withSteps(validQuest(), [
      stepRecord('step-start', '{"quizzes":["quiz-data-types"]}'),
      stepRecord(
        'step-puzzle54',
        '{"items":["item-register-cache"],"puzzles":["puzzle-sort-types"]}',
        'midpoint',
      ),
      stepRecord('step-final', '{"items":["item-register-cache"]}', 'payoff'),
    ]);
    expectTokens(
      await findingsWithQuest(ownClue, 'draft'),
      clueTokens54('step-puzzle54'),
      'warning',
    );
    const quizOnly = withSteps(validQuest(), [
      stepRecord('step-quiz54', '{"quizzes":["quiz-data-types"]}'),
      stepRecord('step-final', '{"puzzles":["puzzle-sort-types"]}', 'payoff'),
    ]);
    expectNoTokens(
      await findingsWithQuest(quizOnly, 'draft'),
      clueTokens54('step-quiz54'),
      'warning',
    );
  });
});
describe('QG-55 to QG-59 renderer agreement and generation (§8-§9)', () => {
  it('QG-55: render and validate agree on unresolved and wrong-kind refs', async () => {
    checkAgreement55(
      modifiedQuest((q) => {
        referencesOf(recordAt(entriesOf(q), 0))['items'] = ['item-missing-55'];
      }),
      'item-missing-55',
    );
    checkAgreement55(
      modifiedQuest((q) => {
        referencesOf(recordAt(entriesOf(q), 0))['items'] = [
          'puzzle-sort-types',
        ];
      }),
      'puzzle-sort-types',
    );
  });
  it('QG-56: render and validate agree on blank title and undeclared room', async () => {
    checkAgreement56(
      modifiedQuest((q) => {
        q['title'] = '';
      }),
      'quest-test',
    );
    checkAgreement56(
      modifiedQuest((q) => {
        recordAt(entriesOf(q), 0)['room'] = 'room-missing-56';
      }),
      'room-missing-56',
    );
  });
  it('QG-57: the gate errors where the render only prints the unproduced atom', async () => {
    const puzzlesText = JSON.stringify({
      kind: 'puzzle',
      areaId: AREA_ID,
      status: 'draft',
      topicIds: ['data-types'],
      puzzles: [
        puzzleRecord(
          'puzzle-sort-types',
          flagSetCondition('bins-labelled'),
          '{"kind":"complete-topic","topicId":"data-types"}',
        ),
        puzzleRecord(
          'puzzle-producer',
          '',
          '{"kind":"set-actor-state","actorId":"npc-archivist","stateId":"actorstate-ready"}',
        ),
      ],
    });
    const chain57One = chainRecord(
      'chain-one',
      groupedStepRecord(
        'step-cons57',
        '{"actors":["npc-archivist"],"actorStates":["actorstate-ready"]}',
      ),
    );
    const chain57Two = chainRecord(
      'chain-two',
      groupedStepRecord('step-prod57', '{"puzzles":["puzzle-producer"]}'),
    );
    const quest = withSteps(validQuest(), [
      groupRecord('group-57', [chain57One, chain57Two]),
    ]);
    quest['completesWith'] = 'puzzle-producer';
    const makeIo = (): MemoryContentIo => {
      const files = conformingCardSet().files.map((f) =>
        f.path === PUZZLES_PATH
          ? { path: f.path, text: puzzlesText }
          : { ...f },
      );
      files.push({ path: QUESTS_PATH, text: questsJson([quest]) });
      return new MemoryContentIo(files);
    };
    const render = runCli(['render', AREA_ID], makeIo());
    expect(render.exitCode).toBe(0);
    expect(render.stdout.join('\n')).toContain(
      'no effectively earlier producer',
    );
    expect(questLine(render.stderr, 'actorstate-ready')).toBeUndefined();
    const { coverageOptions } = await loadCli();
    const io = makeIo();
    const v = runCli(['validate'], io, coverageOptions(io));
    expect(v.exitCode).toBe(1);
    expect(questLine(v.stderr, 'actorstate-ready')).toBeDefined();
  });
  it('QG-58: a ward-shaped reviewed quest has zero quest-content errors', async () => {
    const pupilChainOne = chainRecord(
      'chain-pupil-one',
      groupedStepRecord(
        'step-p1',
        '{"items":["item-register-cache"],"topics":["topic-data-types"],"actors":["npc-archivist"],"actorStates":["actorstate-ready"],"nodes":["node-data-types"]}',
      ),
    );
    const pupilChainTwo = chainRecord(
      'chain-pupil-two',
      groupedStepRecord(
        'step-p2',
        '{"items":["item-register-cache"],"hazards":["hazard-overheat"],"hints":["hint-sort-types"]}',
      ),
    );
    const quest = withSteps(validQuest(), [
      groupRecord('group-pupils', [pupilChainOne, pupilChainTwo]),
      stepRecord('step-audit', '{"quizzes":["quiz-data-types"]}', 'midpoint'),
      stepRecord(
        'step-payoff58',
        '{"puzzles":["puzzle-sort-types"]}',
        'payoff',
      ),
    ]);
    const f = await findingsWithQuest(quest, 'reviewed', (c) => {
      addTopic(c, topicRecord('topic-extra-58a'));
      addTopic(c, topicRecord('topic-extra-58b'));
    });
    expect(f.filter((x) => levelOf(x) === 'error')).toEqual([]);
    expectWarning(f, 'topic-extra-58a');
    expectWarning(f, 'topic-extra-58b');
  });
  it('QG-59: generation emits nothing for quests; a quest error blocks via validation', async () => {
    const { GATE_IDS } = await loadValidation();
    expect([...GATE_IDS]).toContain(GATE);
    const { parseCardSet } = await loadSchema();
    const { generateContent } = await loadGenerator();
    const parsed = parseCardSet(conformingCardSet());
    const cards = Object.entries(parsed.parsed).map(([p, d]) =>
      parsedCard(p, structuredClone(d)),
    );
    const base = generateContent(parsedSet(...cards));
    expect(base.ok).toBe(true);
    const validCard = questCard(validQuest());
    const withQ = generateContent(parsedSet(...cards, validCard));
    expect(withQ.ok).toBe(true);
    expect(withQ.files).toEqual(base.files);
    const joined = withQ.files.map((f) => `${f.path}\n${f.text}`).join('\n');
    expect(joined).not.toContain(GATE);
    const brokenQuest = modifiedQuest((q) => {
      q['title'] = '';
    });
    const brokenCard = questCard(brokenQuest);
    const blocked = generateContent(parsedSet(...cards, brokenCard));
    expect(blocked.ok).toBe(false);
    expect(
      blocked.findings.some((x) => x.gate === GATE && levelOf(x) === 'error'),
    ).toBe(true);
  });
});
