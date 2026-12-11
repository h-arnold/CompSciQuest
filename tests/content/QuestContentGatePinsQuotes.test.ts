// Expansion red tests for the quest-content gate (slice
// quest-content-gate F0 revision B): PIN 2 prompt-quote fidelity, QG-64 to
// QG-66. Severities are the proposed reading pending user decision (error at
// every status). Assertions pin entry, verbatim span core and normalised
// prompt tokens only. Harness: tests/fixtures/questContentGate.ts.
import { describe, expect, it } from 'vitest';
import {
  HINTS_PATH,
  ROOMS_PATH,
  addHintSequence,
  addRoom,
  addTopic,
  bayRoom,
  chainAt,
  collectionOf,
  entriesOf,
  expectNoTokens,
  expectTokens,
  findingsWithQuest,
  findingsWithTokens,
  flagSetCondition,
  groupOfQuest,
  modifiedGroupedQuest,
  modifiedQuest,
  parseRecord,
  recordAt,
  recordsOf,
  referencesOf,
  topicRecord,
  type Data,
  type Mutate,
} from '../fixtures/questContentGate';

const PROMPT_RAW =
  '(You could ask the archivist about the long sorted samples today.)';
const PROMPT =
  'You could ask the archivist about the long sorted samples today.';
const CORE = 'You could ask the archivist about';
const DOT_SPAN = `${CORE}...`;
const ELLIPSIS = '…';
const ELLIPSIS_SPAN = `${CORE}${ELLIPSIS}`;
const CURLY_OPEN = '“';
const CURLY_CLOSE = '”';
const ROOM = 'room-binary-hall';
const BAY = 'room-sort-bay';
const ROOM_QUOTE_WHEN = parseRecord(flagSetCondition('room-quote-flag'));

function longTopic(id = 'topic-long64', prompt = PROMPT_RAW): Data {
  const topic = topicRecord(id);
  topic['prompt'] = prompt;
  return topic;
}
function questWithLongTopic(): Data {
  return modifiedQuest((q) => {
    referencesOf(recordAt(entriesOf(q), 0))['topics'] = [
      'topic-data-types',
      'topic-long64',
    ];
  });
}
function roomMutate(description: unknown): Mutate {
  return (c) => {
    addTopic(c, longTopic());
    const room = recordAt(collectionOf(c, ROOMS_PATH, 'rooms'), 0);
    room['description'] = description;
  };
}
function questReferenceBay(): Data {
  return modifiedQuest((q) => {
    const references = referencesOf(recordAt(entriesOf(q), 0));
    references['topics'] = ['topic-data-types', 'topic-long64'];
    references['rooms'] = [BAY];
  });
}
function bayMutateDescription(description: string): Mutate {
  return (c) => {
    addTopic(c, longTopic());
    addRoom(c, bayRoom());
    const bay = recordAt(collectionOf(c, ROOMS_PATH, 'rooms'), 1);
    bay['description'] = description;
  };
}
function level3(text: string): Mutate {
  return (c) => {
    addTopic(c, longTopic());
    const hint = recordAt(collectionOf(c, HINTS_PATH, 'hintSequences'), 0);
    const levels = recordsOf(hint['levels']);
    levels.push({
      level: 3,
      text,
      unlock: {
        kind: 'counter-at-least',
        key: 'turns-since:puzzle-sort-types',
        value: 3,
      },
    });
  };
}
function setLevel1(text: string): Mutate {
  return (c) => {
    addTopic(c, longTopic());
    const hint = recordAt(collectionOf(c, HINTS_PATH, 'hintSequences'), 0);
    const levels = recordsOf(hint['levels']);
    const first = recordAt(levels, 0);
    first['text'] = text;
  };
}
function withPrompt(prompt: string): Mutate {
  return (c) => {
    addTopic(c, longTopic('topic-long66', prompt));
  };
}
function outlineQuest(outline: string): Data {
  return modifiedQuest((q) => {
    const step = recordAt(entriesOf(q), 0);
    step['outline'] = outline;
    referencesOf(step)['topics'] = ['topic-data-types', 'topic-long66'];
  });
}
describe('QG-64 to QG-66 prompt-quote fidelity (proposed reading pending user decision)', () => {
  it('QG-64: traced room descriptions find truncated prompt quotes in default and variant texts', async () => {
    for (const span of [DOT_SPAN, ELLIPSIS_SPAN]) {
      for (const status of ['draft', 'reviewed'] as const) {
        const f = await findingsWithQuest(
          questWithLongTopic(),
          status,
          roomMutate(`He says "${span}" at the desk.`),
        );
        expect(
          findingsWithTokens(f, [ROOM, span, PROMPT], 'error'),
        ).not.toEqual([]);
      }
    }
    const curly = await findingsWithQuest(
      questWithLongTopic(),
      'reviewed',
      roomMutate(`He says ${CURLY_OPEN}${ELLIPSIS_SPAN}${CURLY_CLOSE} softly.`),
    );
    expectTokens(curly, [ROOM, ELLIPSIS_SPAN, PROMPT], 'error');
    const variantDescription: Data = {
      default: 'Plain text.',
      variants: [
        { when: ROOM_QUOTE_WHEN, text: `Alt says "${DOT_SPAN}" here.` },
      ],
    };
    const variantText = await findingsWithQuest(
      questWithLongTopic(),
      'reviewed',
      roomMutate(variantDescription),
    );
    expectTokens(variantText, [ROOM, DOT_SPAN, PROMPT], 'error');
    const blockDescription: Data = {
      default: `He says "${ELLIPSIS_SPAN}" here.`,
      variants: [{ when: ROOM_QUOTE_WHEN, text: 'Plain alt.' }],
    };
    const blockDefault = await findingsWithQuest(
      questWithLongTopic(),
      'reviewed',
      roomMutate(blockDescription),
    );
    expectTokens(blockDefault, [ROOM, ELLIPSIS_SPAN, PROMPT], 'error');
    const exact = await findingsWithQuest(
      questWithLongTopic(),
      'reviewed',
      roomMutate(`He says "${PROMPT}" at the desk.`),
    );
    expectNoTokens(exact, [ROOM, PROMPT], 'error');
    const tracedBay = await findingsWithQuest(
      questReferenceBay(),
      'reviewed',
      bayMutateDescription(`He says "${DOT_SPAN}" at the bay.`),
    );
    expectTokens(tracedBay, [BAY, DOT_SPAN, PROMPT], 'error');
    const untracedBay = await findingsWithQuest(
      questWithLongTopic(),
      'reviewed',
      bayMutateDescription(`He says "${DOT_SPAN}" at the bay.`),
    );
    expectNoTokens(untracedBay, [BAY, DOT_SPAN, PROMPT], 'error');
  });
  it('QG-64: item descriptions and room exit texts are not PIN 2 sites', async () => {
    const itemDesc = await findingsWithQuest(
      questWithLongTopic(),
      'reviewed',
      (c) => {
        addTopic(c, longTopic());
        const item = recordAt(collectionOf(c, ROOMS_PATH, 'items'), 0);
        item['description'] = `It says "${DOT_SPAN}" loudly.`;
      },
    );
    expect(
      findingsWithTokens(
        itemDesc,
        ['item-register-cache', DOT_SPAN, PROMPT],
        'error',
      ),
    ).toEqual([]);
    const exitText = await findingsWithQuest(
      questWithLongTopic(),
      'reviewed',
      (c) => {
        addTopic(c, longTopic());
        const room = recordAt(collectionOf(c, ROOMS_PATH, 'rooms'), 0);
        const exits: Data[] = [
          {
            direction: 'south',
            targetRoomId: ROOM,
            blockedText: `No. "${DOT_SPAN}"`,
          },
        ];
        room['exits'] = exits;
      },
    );
    expectNoTokens(exitText, [ROOM, DOT_SPAN, PROMPT], 'error');
  });
  it('QG-65: refed hint levels find truncated prompt quotes; unrefed, backtick and single-quoted spans stay silent', async () => {
    const found = await findingsWithQuest(
      questWithLongTopic(),
      'reviewed',
      level3(`Ask him: "${DOT_SPAN}" today.`),
    );
    expect(
      findingsWithTokens(
        found,
        ['hint-sort-types', DOT_SPAN, PROMPT, '3'],
        'error',
      ),
    ).not.toEqual([]);
    const draftFound = await findingsWithQuest(
      questWithLongTopic(),
      'draft',
      level3(`Ask him: "${ELLIPSIS_SPAN}" today.`),
    );
    expectTokens(
      draftFound,
      ['hint-sort-types', ELLIPSIS_SPAN, PROMPT],
      'error',
    );
    const exact = await findingsWithQuest(
      questWithLongTopic(),
      'reviewed',
      level3(`Ask him: "${PROMPT}" today.`),
    );
    expectNoTokens(exact, ['hint-sort-types', PROMPT], 'error');
    const unrefed = await findingsWithQuest(
      questWithLongTopic(),
      'reviewed',
      (c) => {
        addTopic(c, longTopic());
        addHintSequence(c, {
          id: 'hint-unrefed65',
          targets: ['data-types'],
          levels: [
            {
              level: 1,
              text: `Ask: "${DOT_SPAN}"`,
              unlock: {
                kind: 'counter-at-least',
                key: 'turns-since:puzzle-sort-types',
                value: 1,
              },
            },
            {
              level: 2,
              text: 'Plain second level.',
              unlock: {
                kind: 'counter-at-least',
                key: 'turns-since:puzzle-sort-types',
                value: 2,
              },
            },
          ],
          cooldownTurns: 2,
        });
      },
    );
    expectNoTokens(unrefed, ['hint-unrefed65', DOT_SPAN, PROMPT], 'error');
    const backtickText = 'Try `' + DOT_SPAN + '` today.';
    const backtick = await findingsWithQuest(
      questWithLongTopic(),
      'reviewed',
      setLevel1(backtickText),
    );
    expectNoTokens(backtick, ['hint-sort-types', DOT_SPAN, PROMPT], 'error');
    const single = await findingsWithQuest(
      questWithLongTopic(),
      'reviewed',
      setLevel1(`Try '${DOT_SPAN}' today.`),
    );
    expectNoTokens(single, ['hint-sort-types', DOT_SPAN, PROMPT], 'error');
  });
  it('QG-66: step outlines find truncated quotes; exact, ordinary, short and non-step outlines stay silent', async () => {
    for (const status of ['draft', 'reviewed'] as const) {
      const f = await findingsWithQuest(
        outlineQuest(`He says "${DOT_SPAN}" and sorts.`),
        status,
        withPrompt(PROMPT_RAW),
      );
      expect(
        findingsWithTokens(f, ['step-start', DOT_SPAN, PROMPT], 'error'),
      ).not.toEqual([]);
    }
    const spaced = await findingsWithQuest(
      outlineQuest(`He says "${CORE} ..." and sorts.`),
      'reviewed',
      withPrompt(PROMPT_RAW),
    );
    expectTokens(spaced, ['step-start', `${CORE} ...`, PROMPT], 'error');
    const exactEllipsis = await findingsWithQuest(
      outlineQuest(`He says "${PROMPT}${ELLIPSIS}" today.`),
      'reviewed',
      withPrompt(PROMPT_RAW),
    );
    expectTokens(
      exactEllipsis,
      ['step-start', `${PROMPT}${ELLIPSIS}`, PROMPT],
      'error',
    );
    const curly = await findingsWithQuest(
      outlineQuest(
        `He says ${CURLY_OPEN}${ELLIPSIS_SPAN}${CURLY_CLOSE} today.`,
      ),
      'reviewed',
      withPrompt(PROMPT_RAW),
    );
    expectTokens(curly, ['step-start', ELLIPSIS_SPAN, PROMPT], 'error');
    const exactCases: readonly string[] = [
      `He says "${PROMPT}" today.`,
      `He says ${CURLY_OPEN}${PROMPT}${CURLY_CLOSE} today.`,
      'He says "This ordinary long quotation matches no authored prompt prefix today."',
      'He says "You could..." today.',
    ];
    for (const outline of exactCases) {
      const f = await findingsWithQuest(
        outlineQuest(outline),
        'reviewed',
        withPrompt(PROMPT_RAW),
      );
      let spanToken = PROMPT;
      if (outline.includes('ordinary')) {
        spanToken =
          'This ordinary long quotation matches no authored prompt prefix today.';
      } else if (outline.includes('You could..."')) {
        spanToken = 'You could...';
      }
      expectNoTokens(f, ['step-start', spanToken], 'error');
    }
    const shortPrompt = 'You could ask about data types.';
    const longerRaw =
      '(You could ask about data types. Tell me more about the sorted samples.)';
    const exactWins = await findingsWithQuest(
      outlineQuest(`He says "${shortPrompt}" today.`),
      'reviewed',
      withPrompt(longerRaw),
    );
    expectNoTokens(exactWins, ['step-start', shortPrompt], 'error');
    const parenRaw = '(Ask (the archivist) about the sorted samples today.)';
    const parenPrompt = 'Ask the archivist about the sorted samples today.';
    const parenFound = await findingsWithQuest(
      outlineQuest('He says "Ask the archivist about..." today.'),
      'reviewed',
      withPrompt(parenRaw),
    );
    expectTokens(
      parenFound,
      ['step-start', 'Ask the archivist about...', parenPrompt],
      'error',
    );
    const groupOutline = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        groupOfQuest(q)['outline'] = `He says "${DOT_SPAN}" here.`;
      }),
      'reviewed',
      (c) => {
        addTopic(c, longTopic());
      },
    );
    expectNoTokens(groupOutline, ['group-test', DOT_SPAN, PROMPT], 'error');
    const chainOutline = await findingsWithQuest(
      modifiedGroupedQuest((q) => {
        const chain = chainAt(groupOfQuest(q), 0);
        chain['outline'] = `He says "${DOT_SPAN}" here.`;
      }),
      'reviewed',
      (c) => {
        addTopic(c, longTopic());
      },
    );
    expectNoTokens(chainOutline, ['chain-one', DOT_SPAN, PROMPT], 'error');
    const rootOutline = await findingsWithQuest(
      modifiedQuest((q) => {
        q['outline'] = `He says "${DOT_SPAN}" here.`;
      }),
      'reviewed',
      (c) => {
        addTopic(c, longTopic());
      },
    );
    expectNoTokens(rootOutline, ['quest-test', DOT_SPAN, PROMPT], 'error');
  });
});
