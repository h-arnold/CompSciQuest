// Strict audit tests for QG-76 to QG-85. User decision 2026-12-11
// (D9 settled): all ten strict proposals, error-level quest-content
// at every status unless a row says otherwise (QG-85 reviewed/
// approved). Each test FAILS red against current silent/draft/drop
// behaviour for the asserted reason, with a clean paired control.
// QG-80 (revision D, left untouched) already pins the QG-09 error.
// Revisit clause: if strictness causes authoring problems further
// down the line, revisit and relax by deliberate change, not drift.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  QUESTS_PATH,
  baseCards,
  blankTeachingQuest,
  blankTitledQuest,
  chainAt,
  conformingIo,
  conformingWithQuestData,
  crossAreaQuest,
  entriesOf,
  expectError,
  expectNoTokens,
  expectWarning,
  findingsWithQuest,
  findingsWithTokens,
  groupOfQuest,
  groupedQuest,
  loadValidation,
  matchingFindings,
  misplacedQuest,
  modifiedGroupedQuest,
  modifiedQuest,
  parseRecord,
  parseRecords,
  parsedCard,
  puzzleRecord,
  questEnvelopeData,
  questFindings,
  questLine,
  questsJson,
  rawQuestCard,
  recordAt,
  referencesOf,
  stepAt,
  strayQuest,
  validQuest,
  withSteps,
  type Data,
  type Finding,
} from '../fixtures/questContentGate';

async function commandFindings(data: Data) {
  const { validateCommand } = await loadValidation();
  return validateCommand(conformingWithQuestData(data));
}
const shapeFindings = (all: readonly Finding[]) =>
  all.filter((f) => f.gate === 'shape');
const questWithoutFinalPuzzle = (): Data =>
  modifiedQuest((q) => {
    referencesOf(recordAt(entriesOf(q), 2))['puzzles'] = [];
  });

describe('QG-76 to QG-85 strict audit readings (user decision 2026-12-11, D9 settled)', () => {
  // User decision 2026-12-11 (D9 settled) (QG-76): one error per stray field at every status.
  it('QG-76: stray premise, goal, arc points, order and requires error per stray field', async () => {
    const fields = [
      'premise',
      'goal',
      'startingPoint',
      'midpoint',
      'payoff',
      'order',
      'requires',
    ];
    const nodes: [string, 'group' | 'chain' | 'step'][] = [
      ['group-test', 'group'],
      ['chain-one', 'chain'],
      ['step-a1', 'step'],
    ];
    for (const status of ['draft', 'reviewed'])
      for (const [nodeId, kind] of nodes)
        for (const field of fields) {
          const f = await findingsWithQuest(strayQuest(kind, field), status);
          expect(
            findingsWithTokens(f, [nodeId, `'${field}'`], 'error'),
            `${status} ${nodeId} '${field}'`,
          ).toHaveLength(1);
        }
    const clean = await findingsWithQuest(groupedQuest(), 'draft');
    for (const [nodeId] of nodes)
      for (const field of fields)
        expectNoTokens(clean, [nodeId, `'${field}'`], 'error');
  });

  // User decision 2026-12-11 (D9 settled) (QG-77): one error per misplaced filled field; no home
  // credit and no resolve-check from the misplaced slot.
  it('QG-77: misplaced refs, hazards and completesWith error per filled field and earn no home or resolve credit', async () => {
    const cases: [Data, string, string, string][] = [
      [
        misplacedQuest('root-refs', 'puzzle-sort-types'),
        'quest-test',
        'refs',
        'puzzle-sort-types',
      ],
      [
        misplacedQuest('group-refs', 'puzzle-sort-types'),
        'group-test',
        'refs',
        'puzzle-sort-types',
      ],
      [
        misplacedQuest('chain-refs', 'puzzle-sort-types'),
        'chain-one',
        'refs',
        'puzzle-sort-types',
      ],
      [
        misplacedQuest('chain-hazards', 'hazard-overheat'),
        'chain-one',
        'hazards',
        'hazard-overheat',
      ],
      [
        misplacedQuest('step-hazards', 'hazard-overheat'),
        'step-start',
        'hazards',
        'hazard-overheat',
      ],
      [
        misplacedQuest('group-completesWith', 'puzzle-sort-types'),
        'group-test',
        'completesWith',
        'puzzle-sort-types',
      ],
      [
        misplacedQuest('chain-completesWith', 'puzzle-sort-types'),
        'chain-two',
        'completesWith',
        'puzzle-sort-types',
      ],
      [
        misplacedQuest('step-completesWith', 'puzzle-sort-types'),
        'step-a1',
        'completesWith',
        'puzzle-sort-types',
      ],
    ];
    for (const status of ['draft', 'reviewed'])
      for (const [quest, nodeId, field, value] of cases) {
        const f = await findingsWithQuest(quest, status);
        expect(
          findingsWithTokens(f, [nodeId, `'${field}'`], 'error'),
          `${status} ${nodeId} '${field}'`,
        ).toHaveLength(1);
        expectNoTokens(f, [value, 'more than one']);
        if (field === 'refs')
          expectNoTokens(
            f,
            ['puzzles ref', value, 'does not resolve'],
            'error',
          );
        else if (field === 'hazards')
          expectNoTokens(f, ['hazard', value, 'does not resolve'], 'error');
      }
    // No-home credit: group refs naming the puzzle do not home it.
    const uncounted = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        groupOfQuest(q)['refs'] = { puzzles: ['puzzle-sort-types'] };
        referencesOf(recordAt(entriesOf(q), 1))['puzzles'] = [];
      }),
    );
    expect(
      findingsWithTokens(uncounted, ['group-test', `'refs'`], 'error'),
    ).toHaveLength(1);
    expect(
      findingsWithTokens(
        uncounted,
        ['puzzle-sort-types', 'refed nowhere'],
        'error',
      ),
    ).not.toEqual([]);
    expectNoTokens(
      uncounted,
      ['puzzles ref', 'puzzle-sort-types', 'does not resolve'],
      'error',
    );
    // No resolve-check: misplaced refs naming a missing puzzle earn
    // the misplacement error, not an unresolved-ref error.
    const unchecked = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        groupOfQuest(q)['refs'] = { puzzles: ['missing-77group'] };
      }),
    );
    expect(
      findingsWithTokens(unchecked, ['group-test', `'refs'`], 'error'),
    ).toHaveLength(1);
    expectNoTokens(
      unchecked,
      ['puzzles ref', 'missing-77group', 'does not resolve'],
      'error',
    );
    const control = await findingsWithQuest(groupedQuest());
    expectNoTokens(control, ['puzzle-sort-types', 'refed nowhere'], 'error');
    expectNoTokens(control, ['group-test', `'refs'`], 'error');
  });

  // User decision 2026-12-11 (D9 settled) (QG-78): missing status is one envelope error naming
  // the card; bogus status is schema-only, gate treats it as draft.
  it('QG-78: absent status errors naming the card; bogus status is schema-only with draft warning', async () => {
    const cards = await baseCards();
    const absent = questEnvelopeData([blankTeachingQuest()]);
    delete absent['status'];
    const absentGate = await questFindings([...cards, rawQuestCard(absent)]);
    expect(
      findingsWithTokens(absentGate, [QUESTS_PATH, `'status'`], 'error'),
      'missing status envelope error naming card',
    ).toHaveLength(1);
    const draftGate = await findingsWithQuest(blankTeachingQuest(), 'draft');
    expectWarning(draftGate, 'teaching');
    expectNoTokens(draftGate, [QUESTS_PATH, `'status'`], 'error');
    expect(matchingFindings(draftGate, 'teaching', 'error')).toEqual([]);
    const bogus = questEnvelopeData([blankTeachingQuest()], {
      status: 'bogus',
    });
    const bogusCommand = await commandFindings(bogus);
    const shape = shapeFindings(bogusCommand.findings).filter((f) =>
      f.message.includes('status'),
    );
    expect(shape, 'shape finding naming status').not.toEqual([]);
    expect(bogusCommand.exitCode).toBe(1);
    const bogusGate = bogusCommand.findings.filter(
      (f) => f.gate === 'quest-content',
    );
    expectWarning(bogusGate, 'teaching');
    expectNoTokens(bogusGate, [QUESTS_PATH, `'status'`], 'error');
    expect(matchingFindings(bogusGate, 'teaching', 'error')).toEqual([]);
  });

  // User decision 2026-12-11 (D9 settled) (QG-79): missing or mismatched areaId errors; matching
  // areaId is the clean control.
  it('QG-79: absent areaId errors; mismatched areaId errors; matching areaId is clean', async () => {
    const cards = await baseCards();
    const absent = questEnvelopeData([validQuest()]);
    delete absent['areaId'];
    const absentGate = await questFindings([...cards, rawQuestCard(absent)]);
    expect(
      findingsWithTokens(absentGate, [QUESTS_PATH, `'areaId'`], 'error'),
    ).toHaveLength(1);
    const mismatch = questEnvelopeData([validQuest()], { areaId: 'area-b' });
    const mismatchGate = await questFindings([
      ...cards,
      rawQuestCard(mismatch),
    ]);
    expect(
      findingsWithTokens(mismatchGate, [QUESTS_PATH, `'areaId'`], 'error'),
    ).toHaveLength(1);
    const clean = await findingsWithQuest(validQuest());
    expectNoTokens(clean, [QUESTS_PATH, `'areaId'`], 'error');
    expectNoTokens(clean, ['areaId'], 'error');
  });

  // GAP-decision-needed D9 label kept for severity classification only:
  // lead resolved QG-09 vs QG-80 in favour of QG-09 (SPECIFIED row), so
  // QG-09 governs meanwhile. `checkSpecTopics` now reports authored
  // empty `[]` exactly as absent/non-array (`missing 'specTopics'`) in
  // the shared walk, gating at every status and surfacing in the
  // renderer walk alike. Pairs with the QG-09 empty half in
  // QuestContentGate.test.ts.
  it('QG-80: explicit specTopics [] errors missing specTopics at every status', async () => {
    const emptyQuest = (): Data =>
      modifiedQuest((q) => {
        q['specTopics'] = [];
      });
    for (const status of ['draft', 'reviewed', 'approved']) {
      const f = await findingsWithQuest(emptyQuest(), status);
      expect(
        findingsWithTokens(f, ['quest-test', "missing 'specTopics'"], 'error'),
      ).not.toEqual([]);
    }
    // Renderer walk (no status): same shared check surfaces via render.
    const renderedText = questsJson([emptyQuest()]);
    const renderedIo = conformingIo(renderedText);
    const rendered = runCli(['render', AREA_ID], renderedIo);
    expect(rendered.exitCode).toBe(1);
    expect(questLine(rendered.stderr, "missing 'specTopics'")).toBeDefined();
    // Paired controls: absent key errors the same way, one resolving ID
    // does not.
    const absent = await findingsWithQuest(
      modifiedQuest((q) => {
        delete q['specTopics'];
      }),
    );
    expectError(absent, 'specTopics');
    expectNoTokens(await findingsWithQuest(validQuest()), ['specTopics']);
  });

  // User decision 2026-12-11 (D9 settled) (QG-81): missing quests key is one envelope error
  // distinct from authored []; [] controls unchanged.
  it('QG-81: missing quests key errors distinct from authored empty list', async () => {
    const cards = await baseCards();
    const noKey = questEnvelopeData([]);
    delete noKey['quests'];
    const noKeyGate = await questFindings([...cards, rawQuestCard(noKey)]);
    expect(
      findingsWithTokens(noKeyGate, [QUESTS_PATH, `'quests'`], 'error'),
    ).toHaveLength(1);
    const emptyGate = await questFindings([
      ...cards,
      rawQuestCard(questEnvelopeData([])),
    ]);
    expect(
      findingsWithTokens(
        emptyGate,
        ['puzzle-sort-types', 'refed nowhere'],
        'error',
      ),
    ).not.toEqual([]);
    expectNoTokens(emptyGate, [QUESTS_PATH, `'quests'`], 'error');
    const emptyDraft = await questFindings([
      ...cards,
      rawQuestCard(questEnvelopeData([], { status: 'draft' })),
    ]);
    expect(
      findingsWithTokens(
        emptyDraft,
        ['puzzle-sort-types', 'refed nowhere'],
        'warning',
      ),
    ).not.toEqual([]);
    expect(matchingFindings(emptyDraft, 'refed nowhere', 'error')).toEqual([]);
    expectNoTokens(emptyDraft, [QUESTS_PATH, `'quests'`], 'error');
    const scalar = questEnvelopeData([], { quests: 'bogus-81' });
    const scalarCommand = await commandFindings(scalar);
    expect(
      shapeFindings(scalarCommand.findings).filter((f) =>
        f.message.includes('quests'),
      ),
    ).not.toEqual([]);
  });

  // User decision 2026-12-11 (D9 settled) (QG-82): one error per malformed entry; finite number
  // keeps its pinned stringify-then-unresolved behaviour.
  it('QG-82: malformed ref entries and bare-string slots error per entry; finite numbers stringify then fail to resolve', async () => {
    const drops: [string, (q: Data) => void][] = [
      [
        'object entry',
        (q) => {
          referencesOf(recordAt(entriesOf(q), 0))['puzzles'] = [
            { id: 'puzzle-sort-types' },
          ];
        },
      ],
      [
        'boolean entry',
        (q) => {
          referencesOf(recordAt(entriesOf(q), 0))['puzzles'] = [true];
        },
      ],
      [
        'null entry',
        (q) => {
          referencesOf(recordAt(entriesOf(q), 0))['puzzles'] =
            parseRecords('[null]');
        },
      ],
      [
        'bare-string slot',
        (q) => {
          referencesOf(recordAt(entriesOf(q), 0))['puzzles'] =
            'puzzle-sort-types';
        },
      ],
    ];
    for (const [label, mutate] of drops) {
      const f = await findingsWithQuest(modifiedQuest(mutate), 'draft');
      expect(
        findingsWithTokens(f, ['step-start', 'puzzles'], 'error'),
        `malformed ${label} at draft`,
      ).toHaveLength(1);
    }
    const uncounted = await findingsWithQuest(
      modifiedQuest((q) => {
        referencesOf(recordAt(entriesOf(q), 0))['puzzles'] = [
          { id: 'puzzle-sort-types' },
        ];
        referencesOf(recordAt(entriesOf(q), 2))['puzzles'] = [];
      }),
      'draft',
    );
    expect(
      findingsWithTokens(uncounted, ['step-start', 'puzzles'], 'error'),
    ).toHaveLength(1);
    expect(
      findingsWithTokens(
        uncounted,
        ['puzzle-sort-types', 'refed nowhere'],
        'warning',
      ),
    ).not.toEqual([]);
    const numeric = await findingsWithQuest(
      modifiedQuest((q) => {
        referencesOf(recordAt(entriesOf(q), 0))['puzzles'] = [987_654];
      }),
      'draft',
    );
    expectError(numeric, '987654');
    expect(
      findingsWithTokens(
        numeric,
        ['puzzles ref', '987654', 'does not resolve'],
        'error',
      ),
    ).not.toEqual([]);
    const normal = await findingsWithQuest(
      modifiedQuest((q) => {
        referencesOf(recordAt(entriesOf(q), 0))['puzzles'] = [
          'puzzle-sort-types',
        ];
      }),
      'draft',
    );
    expectNoTokens(normal, [`puzzles ref 'puzzle-sort-types'`]);
  });

  // User decision 2026-12-11 (D9 settled) (QG-83): present blank node title errors per node;
  // omitted title stays silent; root title is QG-02.
  it('QG-83: present blank group, chain and step titles error per node; omitted titles are silent', async () => {
    for (const status of ['draft', 'reviewed']) {
      const f = await findingsWithQuest(blankTitledQuest(), status);
      for (const nodeId of ['group-test', 'chain-one', 'step-a1'])
        expect(
          findingsWithTokens(f, [nodeId, `'title'`], 'error'),
          `${status} blank title ${nodeId}`,
        ).toHaveLength(1);
    }
    expectNoTokens(await findingsWithQuest(groupedQuest()), [`'title'`]);
    expectError(
      await findingsWithQuest(
        modifiedQuest((q) => {
          q['title'] = ' ';
        }),
      ),
      `'title'`,
    );
  });

  // User decision 2026-12-11 (D9 settled) (QG-84a): depth error at the group-shaped node; later
  // sibling still checked.
  it('QG-84a: group-shaped entry without chains earns a depth error; later sibling still checked', async () => {
    const q = withSteps(validQuest(), [
      parseRecord(
        '{"id":"group-test84","narrativePoint":"startingPoint","outline":"Group beat."}',
      ),
      parseRecord(
        '{"id":"step-final","narrativePoint":"payoff","outline":"","refs":{"puzzles":["puzzle-sort-types"]}}',
      ),
    ]);
    const f = await findingsWithQuest(q);
    expect(
      findingsWithTokens(f, ['group-test84', 'chains'], 'error'),
    ).toHaveLength(1);
    // Rev 5: exactly one finding at this entry (no step-prefix one).
    const atGroup = f.filter((x) => x.entry === 'group-test84');
    expect(atGroup, 'one finding at group-test84').toHaveLength(1);
    expect(atGroup[0]?.gate).toBe('quest-content');
    expect(atGroup[0]?.message).toContain("'chains'");
    expectNoTokens(f, ['group-test84', "must start with 'step-'"], 'error');
    expectError(f, 'step-final');
    expectNoTokens(
      await findingsWithQuest(groupedQuest()),
      ['group-test', 'chains'],
      'error',
    );
  });

  // User decision 2026-12-11 (D9 settled) (QG-84b): depth error at the node with both arrays;
  // dropped subtree stays unchecked by the walk.
  it('QG-84b: node with both chains and steps earns a depth error at that node', async () => {
    const f = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        groupOfQuest(q)['steps'] = [
          parseRecord(
            '{"id":"step-dropped-84","outline":"Beat.","refs":{"puzzles":["missing-84b"]}}',
          ),
        ];
        stepAt(chainAt(groupOfQuest(q), 0), 0)['outline'] = '';
      }),
    );
    expect(
      findingsWithTokens(f, ['group-test', 'steps'], 'error'),
    ).toHaveLength(1);
    expectError(f, 'step-a1');
    expectNoTokens(f, ['missing-84b']);
  });

  // User decision 2026-12-11 (D9 settled) (QG-84c): depth error at the inner chain; later
  // sibling still checked.
  it('QG-84c: chain inside chain steps carrying its own steps earns a depth error', async () => {
    const f = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        const steps = chainAt(groupOfQuest(q), 0)['steps'] as Data[];
        steps.unshift(
          parseRecord(
            '{"id":"chain-inner","outline":"Inner.","steps":[{"id":"step-deep","outline":"Beat.","refs":{"puzzles":["missing-84c"]}}]}',
          ),
        );
        stepAt(chainAt(groupOfQuest(q), 0), 2)['outline'] = '';
      }),
    );
    expect(
      findingsWithTokens(f, ['chain-inner', 'steps'], 'error'),
    ).toHaveLength(1);
    // Rev 5: exactly one finding at this entry (no step-prefix one).
    const atInner = f.filter((x) => x.entry === 'chain-inner');
    expect(atInner, 'one finding at chain-inner').toHaveLength(1);
    expect(atInner[0]?.gate).toBe('quest-content');
    expect(atInner[0]?.message).toContain("'steps'");
    expectNoTokens(f, ['chain-inner', "must start with 'step-'"], 'error');
    expectError(f, 'step-a2');
    expectNoTokens(f, ['missing-84c']);
  });

  // User decision 2026-12-11 (D9 settled) (QG-84d): one finding per non-record list entry.
  it('QG-84d: non-record steps and chains entries earn one finding per entry', async () => {
    const f = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        (chainAt(groupOfQuest(q), 0)['steps'] as unknown[]).push(
          'bogus-84d',
          42,
        );
        (groupOfQuest(q)['chains'] as unknown[]).push('bogus-chain-84d');
        stepAt(chainAt(groupOfQuest(q), 0), 1)['outline'] = '';
      }),
    );
    expect(
      findingsWithTokens(f, ['chain-one', 'steps'], 'error'),
      'one finding per non-record steps entry',
    ).toHaveLength(2);
    expect(
      findingsWithTokens(f, ['group-test', 'chains'], 'error'),
    ).toHaveLength(1);
    expectError(f, 'step-a2');
    const clean = await findingsWithQuest(groupedQuest());
    expectNoTokens(clean, ['chain-one', 'steps'], 'error');
    expectNoTokens(clean, ['group-test', 'chains'], 'error');
  });

  // User decision 2026-12-11 (D9 settled) (QG-85): cross-area double-ref errors at reviewed/
  // approved; draft must not error; own-area nowhere unchanged.
  it('QG-85: cross-area primary double-ref errors at reviewed and approved; refed once is clean', async () => {
    const cards = await baseCards();
    const areaB = parsedCard('area-b/puzzles.yaml', {
      kind: 'puzzle',
      areaId: 'area-b',
      status: 'draft',
      puzzles: [puzzleRecord('puzzle-b-x')],
    });
    for (const status of ['reviewed', 'approved']) {
      const crossCard = rawQuestCard(
        questEnvelopeData([crossAreaQuest()], { status }),
      );
      const cross = await questFindings([...cards, areaB, crossCard]);
      expect(
        findingsWithTokens(cross, ['puzzle-b-x', 'more than one'], 'error'),
        `cross-area double-ref at ${status}`,
      ).toHaveLength(1);
    }
    const draftCard = rawQuestCard(
      questEnvelopeData([crossAreaQuest()], { status: 'draft' }),
    );
    const draft = await questFindings([...cards, areaB, draftCard]);
    expect(
      findingsWithTokens(draft, ['puzzle-b-x', 'more than one'], 'error'),
    ).toEqual([]);
    const onceCard = rawQuestCard(questEnvelopeData([crossAreaQuest(1)]));
    const once = await questFindings([...cards, areaB, onceCard]);
    expectNoTokens(once, ['puzzle-b-x'], 'error');
    const own = await findingsWithQuest(
      modifiedQuest((q) => {
        referencesOf(recordAt(entriesOf(q), 0))['puzzles'] = [
          'puzzle-sort-types',
        ];
        referencesOf(recordAt(entriesOf(q), 1))['puzzles'] = [
          'puzzle-sort-types',
        ];
      }),
    );
    expect(
      findingsWithTokens(own, ['puzzle-sort-types', 'more than one'], 'error'),
    ).not.toEqual([]);
    expectError(
      await findingsWithQuest(questWithoutFinalPuzzle()),
      'puzzle-sort-types',
    );
  });
});
