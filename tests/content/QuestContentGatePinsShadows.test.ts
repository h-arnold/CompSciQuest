// Expansion red tests for the quest-content gate (slice
// quest-content-gate F0 revision B): PIN 5 auto-fire shadow QG-74 and PIN 6
// show-fallback shadow QG-75. Severities are the proposed reading pending
// user decision (warning at every status; the step-cabinet-block ward
// warning is likewise a proposed classification). Assertions pin step,
// topic/actor/item and quiz/default tokens only. Harness:
// tests/fixtures/questContentGate.ts.
import { describe, expect, it } from 'vitest';
import {
  addItem,
  addTopic,
  expectNoTokens,
  expectTokens,
  findingsWithTokens,
  itemRecord,
  parseRecord,
  sequenceFindings,
  stepRecord,
  topicRecord,
  withOutline,
  type Data,
  type Mutate,
} from '../fixtures/questContentGate';

function quizTopic(effects: string): Data {
  return topicRecord('topic-audit74', `,"effects":[${effects}]`);
}
function auditStep(
  outline: string,
  references = '{"topics":["topic-audit74"]}',
): Data {
  return withOutline(stepRecord('step-audit74', references), outline);
}
const arrive74 = (): Data =>
  withOutline(
    stepRecord('step-arrive74', '{"items":["item-register-cache"]}'),
    'Arrive for the first beat.',
  );

const ACTOR_PLATE_REFS =
  '{"actors":["npc-archivist"],"items":["item-plate75"]}';
function makePlate(): Data {
  const item = itemRecord('item-plate75');
  item['name'] = 'brass plate';
  item['aliases'] = ['plate'];
  return item;
}
function topicWithMatch(
  id: string,
  match: string,
  actorId = 'npc-archivist',
): Data {
  const topic = topicRecord(id);
  topic['actorId'] = actorId;
  topic['match'] = parseRecord(match);
  return topic;
}
function defaultTopic75(id: string): Data {
  return topicWithMatch(id, '{"kind":"askTell","objectIds":[]}');
}
function showStep75(outline: string, references: string): Data {
  return withOutline(stepRecord('step-show75', references), outline);
}

describe('QG-74 to QG-75 shadow pins (proposed reading pending user decision)', () => {
  it('QG-74: a refed start-quiz topic with menu-choice wording warns naming step, topic and quiz', async () => {
    const startQuiz =
      '{"kind":"start-quiz","quizId":"quiz-data-types","actorId":"npc-archivist"}';
    const outlines: readonly string[] = [
      'Choose the audit from the menu.',
      'Choosing the audit begins it.',
      'Pick the audit line.',
      'Picking the audit line begins it.',
      'Open the menu line for the audit.',
    ];
    for (const outline of outlines) {
      const f = await sequenceFindings(
        [arrive74(), auditStep(outline)],
        (c) => {
          addTopic(c, quizTopic(startQuiz));
        },
        'draft',
      );
      expect(
        findingsWithTokens(
          f,
          ['step-audit74', 'topic-audit74', 'quiz-data-types'],
          'warning',
        ),
      ).not.toEqual([]);
    }
    const noWording = await sequenceFindings(
      [arrive74(), auditStep('Pass the audit with three correct answers.')],
      (c) => {
        addTopic(c, quizTopic(startQuiz));
      },
      'draft',
    );
    expectNoTokens(
      noWording,
      ['step-audit74', 'topic-audit74', 'quiz-data-types'],
      'warning',
    );
    const noStartQuiz = await sequenceFindings(
      [arrive74(), auditStep('Choose the audit from the menu.')],
      (c) => {
        addTopic(
          c,
          quizTopic('{"kind":"set-flag","flag":"audit74-flag","value":true}'),
        );
      },
      'draft',
    );
    expectNoTokens(noStartQuiz, ['step-audit74', 'topic-audit74'], 'warning');
    const notRefedTopics = await sequenceFindings(
      [
        arrive74(),
        auditStep(
          'Choose the audit from the menu.',
          '{"nodes":["node-data-types"]}',
        ),
      ],
      (c) => {
        addTopic(c, quizTopic(startQuiz));
      },
      'draft',
    );
    expectNoTokens(
      notRefedTopics,
      ['step-audit74', 'topic-audit74', 'quiz-data-types'],
      'warning',
    );
  });
  it('QG-75: show wording with a refed actor and named item warns naming the first default topic', async () => {
    const baseMutate =
      (extra: Mutate): Mutate =>
      (c) => {
        addItem(c, makePlate());
        extra(c);
      };
    const warned = await sequenceFindings(
      [showStep75('Show the brass plate to the archivist.', ACTOR_PLATE_REFS)],
      baseMutate((c) => {
        addTopic(c, defaultTopic75('topic-default75a'));
        addTopic(c, defaultTopic75('topic-default75z'));
      }),
      'draft',
    );
    expect(
      findingsWithTokens(
        warned,
        ['step-show75', 'npc-archivist', 'item-plate75', 'topic-default75a'],
        'warning',
      ),
    ).not.toEqual([]);
    // Scoped to the PIN 6 show warning (step + actor + item + fallback
    // topic in one finding): topic-default75z legitimately warns unrefed
    // under QG-50, which names no step/actor/item, so it is not this rule.
    expectNoTokens(
      warned,
      ['step-show75', 'npc-archivist', 'item-plate75', 'topic-default75z'],
      'warning',
    );
    const aliasWarned = await sequenceFindings(
      [showStep75('Show the plate to the archivist.', ACTOR_PLATE_REFS)],
      baseMutate((c) => {
        addTopic(c, defaultTopic75('topic-default75a'));
      }),
      'draft',
    );
    expectTokens(
      aliasWarned,
      ['step-show75', 'npc-archivist', 'item-plate75', 'topic-default75a'],
      'warning',
    );
    const noDefault = await sequenceFindings(
      [showStep75('Show the brass plate to the archivist.', ACTOR_PLATE_REFS)],
      baseMutate(() => {}),
      'reviewed',
    );
    expectTokens(
      noDefault,
      ['step-show75', 'npc-archivist', 'item-plate75', 'no default topic'],
      'warning',
    );
    const handlingMutates: readonly Mutate[] = [
      (c) => {
        addTopic(
          c,
          topicWithMatch(
            'topic-handling75',
            '{"kind":"show","itemIds":["item-plate75"]}',
          ),
        );
        addTopic(c, defaultTopic75('topic-default75a'));
      },
      (c) => {
        addTopic(
          c,
          topicWithMatch(
            'topic-handling75',
            '{"kind":"askTell","objectIds":["item-plate75"]}',
          ),
        );
        addTopic(c, defaultTopic75('topic-default75a'));
      },
      (c) => {
        addTopic(
          c,
          topicWithMatch(
            'topic-handling75',
            '{"kind":"ask","objectIds":["item-plate75"]}',
          ),
        );
      },
      (c) => {
        addTopic(
          c,
          topicWithMatch(
            'topic-handling75',
            '{"kind":"tell","objectIds":["item-plate75"]}',
          ),
        );
      },
    ];
    for (const mutate of handlingMutates) {
      const f = await sequenceFindings(
        [
          showStep75(
            'Show the brass plate to the archivist.',
            ACTOR_PLATE_REFS,
          ),
        ],
        baseMutate(mutate),
        'draft',
      );
      expectNoTokens(
        f,
        ['step-show75', 'npc-archivist', 'item-plate75'],
        'warning',
      );
    }
    const giveOnly = await sequenceFindings(
      [showStep75('Show the brass plate to the archivist.', ACTOR_PLATE_REFS)],
      baseMutate((c) => {
        addTopic(
          c,
          topicWithMatch(
            'topic-give75',
            '{"kind":"give","itemIds":["item-plate75"]}',
          ),
        );
        addTopic(c, defaultTopic75('topic-default75a'));
      }),
      'draft',
    );
    expectTokens(
      giveOnly,
      ['step-show75', 'npc-archivist', 'item-plate75', 'topic-default75a'],
      'warning',
    );
    const actorless = await sequenceFindings(
      [showStep75('Show the brass plate to the archivist.', ACTOR_PLATE_REFS)],
      baseMutate((c) => {
        addTopic(
          c,
          topicWithMatch(
            'topic-actorless75',
            '{"kind":"show","itemIds":["item-plate75"]}',
            '',
          ),
        );
        addTopic(c, defaultTopic75('topic-default75a'));
      }),
      'draft',
    );
    expectTokens(
      actorless,
      ['step-show75', 'npc-archivist', 'item-plate75', 'topic-default75a'],
      'warning',
    );
  });
  it('QG-75: actorless, itemless, wordless and fallback forms follow the pinned trigger', async () => {
    const plate = itemRecord('item-plate75');
    plate['name'] = 'brass plate';
    plate['aliases'] = ['plate'];
    const other = itemRecord('item-other75');
    other['name'] = 'copper cup';
    other['aliases'] = ['cup'];
    const defaultTopic = topicRecord('topic-default75a');
    defaultTopic['match'] = parseRecord('{"kind":"askTell","objectIds":[]}');
    const handling = topicRecord('topic-handling75');
    handling['match'] = parseRecord(
      '{"kind":"askTell","objectIds":["item-plate75"]}',
    );
    const withBoth: Mutate = (c) => {
      addItem(c, structuredClone(plate));
      addItem(c, structuredClone(other));
      addTopic(c, structuredClone(defaultTopic));
    };
    const actorItem =
      '{"actors":["npc-archivist"],"items":["item-plate75","item-other75"]}';
    const noActor = await sequenceFindings(
      [
        showStep75(
          'Show the brass plate to someone.',
          '{"items":["item-plate75"]}',
        ),
      ],
      withBoth,
      'draft',
    );
    expectNoTokens(
      noActor,
      ['step-show75', 'item-plate75', 'topic-default75a'],
      'warning',
    );
    const noItem = await sequenceFindings(
      [
        showStep75(
          'Show what you hold to the archivist.',
          '{"actors":["npc-archivist"]}',
        ),
      ],
      withBoth,
      'draft',
    );
    expectNoTokens(
      noItem,
      ['step-show75', 'npc-archivist', 'topic-default75a'],
      'warning',
    );
    const noShowWord = await sequenceFindings(
      [showStep75('Present the brass plate to the archivist.', actorItem)],
      withBoth,
      'draft',
    );
    expectNoTokens(
      noShowWord,
      ['step-show75', 'npc-archivist', 'item-plate75'],
      'warning',
    );
    const showcase = await sequenceFindings(
      [showStep75('Showcase the brass plate to the archivist.', actorItem)],
      withBoth,
      'draft',
    );
    expectNoTokens(
      showcase,
      ['step-show75', 'npc-archivist', 'item-plate75'],
      'warning',
    );
    const fallback = await sequenceFindings(
      [showStep75('Show what you hold to the archivist.', actorItem)],
      withBoth,
      'draft',
    );
    expect(
      findingsWithTokens(
        fallback,
        [
          'step-show75',
          'npc-archivist',
          'item-plate75',
          'item-other75',
          'topic-default75a',
        ],
        'warning',
      ),
    ).not.toEqual([]);
    const fallbackHandled: Mutate = (c) => {
      withBoth(c);
      addTopic(c, structuredClone(handling));
    };
    const fallbackSilent = await sequenceFindings(
      [showStep75('Show what you hold to the archivist.', actorItem)],
      fallbackHandled,
      'draft',
    );
    expectNoTokens(
      fallbackSilent,
      ['step-show75', 'npc-archivist', 'item-plate75'],
      'warning',
    );
    const namedHandled = await sequenceFindings(
      [showStep75('Show the brass plate to the archivist.', actorItem)],
      fallbackHandled,
      'draft',
    );
    expectNoTokens(
      namedHandled,
      ['step-show75', 'npc-archivist', 'item-plate75'],
      'warning',
    );
  });
});
