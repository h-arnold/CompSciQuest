// Red tests for the quest-entry-state slice (matrix QR-ENTRY-03 to
// QR-ENTRY-14; quests.md section 6 negation limit and same-step producer
// rule, section 8 items 1 and 5, section 9 precedence). Lead decisions pin
// the GAP rows: negated atoms print nowhere in Entry state (QR-ENTRY-09),
// puzzle-requirement unproduced lines are dropped (QR-ENTRY-10), targeted
// row set-actor-state effects are exit-only (QR-ENTRY-11), and a step
// refing a lock item with a key item in its initial room traces the
// unlocked and open flags with the lock item as source (QR-ENTRY-13/14).
// Everything runs through runCli with the in-memory ContentIo fake.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  ACTOR,
  AREA_ID,
  ITEM_CACHE,
  ROOM_HALL,
  SPEC_TOPIC,
  STATE_READY,
  STATE_RECRUITED,
  stdoutOf,
  type Data,
  type RenderRun,
} from '../fixtures/questRender';
import {
  ITEM_NEGATED,
  PUZZLE_CONSUMER,
  PUZZLE_NEGATED,
  PUZZLE_PRODUCER,
  TOPIC_LEARN,
  blockUnder,
  entryQuest,
  lineWith,
  r2Io,
  sectionOf,
} from '../fixtures/questRenderR2';
import {
  ENTRY_DIAL_FLAG,
  ENTRY_MIXED_FLAG,
  ENTRY_NEGATED_FLAG,
  ENTRY_NEGATED_SECOND,
  ENTRY_OWN_FLAG,
  ENTRY_REQ_FLAGS,
  ENTRY_TOPIC_FLAG,
  ITEM_ENTRY_BLOCK,
  ITEM_ENTRY_CABINET,
  ITEM_ENTRY_CABINET_KEY,
  ITEM_ENTRY_CONTENTS,
  ITEM_ENTRY_POSTER,
  PUZZLE_ENTRY_DIAL,
  PUZZLE_ENTRY_MIXED,
  PUZZLE_ENTRY_OWN,
  PUZZLE_ENTRY_REQ,
  TOPIC_ENTRY_MIXED,
  TOPIC_ENTRY_NEGATED,
  TOPIC_ENTRY_OWN,
  TOPIC_ENTRY_POSITIVE,
  entryStateIo,
} from '../fixtures/questRenderEntryState';

function expectOk(run: RenderRun): string {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

function renderEntry(quests: readonly Data[]): string {
  return expectOk(runCli(['render', AREA_ID], entryStateIo(quests)));
}

function renderR2(quests: readonly Data[]): string {
  return expectOk(runCli(['render', AREA_ID], r2Io(quests)));
}

function step(id: string, narrativePoint: string, references: Data): Data {
  return {
    id,
    outline: `Beat ${id}.`,
    narrativePoint,
    room: ROOM_HALL,
    refs: references,
  };
}

function quest(
  id: string,
  steps: readonly Data[],
  completesWith: string,
): Data {
  return {
    id,
    title: `The ${id} quest`,
    premise: 'The premise of the entry quest.',
    goal: 'The goal of the entry quest.',
    outline: 'The outline of the entry quest.',
    startingPoint: 'The start.',
    midpoint: 'The middle.',
    payoff: 'The end.',
    room: ROOM_HALL,
    specTopics: [SPEC_TOPIC],
    teaching: 'data-types, AO1 taught.',
    completesWith,
    steps,
  };
}

function entryOf(output: string, stepId: string): string {
  const section = sectionOf(output, stepId);
  expect(section, `${stepId} section must render`).not.toBe('');
  return blockUnder(section, 'Entry state');
}

function linesContaining(block: string, token: string): string[] {
  return block.split('\n').filter((line) => line.includes(token));
}

function cabinetQuest(): Data {
  return quest(
    'quest-entry-cabinet',
    [
      step('step-cabinet-before', 'startingPoint', {
        items: [ITEM_ENTRY_CABINET],
      }),
      step('step-cabinet-key', 'startingPoint', {
        items: [ITEM_ENTRY_CABINET_KEY, ITEM_ENTRY_CABINET],
      }),
      step('step-cabinet-block', 'midpoint', {
        items: [ITEM_ENTRY_CABINET, ITEM_ENTRY_BLOCK],
      }),
      step('step-cabinet-contents', 'payoff', {
        items: [ITEM_ENTRY_CABINET, ITEM_ENTRY_CONTENTS],
        puzzles: [PUZZLE_PRODUCER],
      }),
    ],
    PUZZLE_PRODUCER,
  );
}

const UNLOCKED_FLAG = `unlocked:${ITEM_ENTRY_CABINET}`;
const OPEN_FLAG = `open:${ITEM_ENTRY_CABINET}`;

describe('quest render entry state misreports (D1 negated and own-step atoms)', () => {
  it('QR-ENTRY-03: a negated topic isActive flag with no earlier producer prints no positive entry line', () => {
    const out = renderEntry([
      quest(
        'quest-entry-negated-topic',
        [
          step('step-entry-negated-topic', 'startingPoint', {
            topics: [TOPIC_ENTRY_NEGATED],
            puzzles: [PUZZLE_PRODUCER],
          }),
        ],
        PUZZLE_PRODUCER,
      ),
    ]);
    const section = sectionOf(out, 'step-entry-negated-topic');
    const entry = blockUnder(section, 'Entry state');

    // Neither the produced-by shape nor the unproduced shape may print.
    expect(entry).not.toContain(ENTRY_NEGATED_FLAG);
    expect(entry).not.toContain(ENTRY_NEGATED_SECOND);
    // The negation still prints at the consumed-condition site (the topic
    // meta line), and the positive in-room line is unchanged.
    expect(section).toContain(
      'Active when: all(in room Binary Hall (room-binary-hall), ' +
        'not(flag `entry-negated-flag` set), ' +
        'not(flag `entry-negated-second` set))',
    );
    expect(entry.split('\n')).toContain(
      '- in room Binary Hall (room-binary-hall) ' +
        '(no effectively earlier producer)',
    );
  });

  it('QR-ENTRY-04: a negated puzzle requirement prints no produced-by holding line', () => {
    const out = renderR2([entryQuest()]);
    const consumer = sectionOf(out, 'step-entry-consumer');
    const entry = blockUnder(consumer, 'Entry state');

    expect(entry).not.toBe('');
    expect(entry).not.toContain(ITEM_CACHE);
    expect(entry).not.toContain('holding register cache');
    // Positive requirements keep their produced-by lines.
    expect(entry.split('\n')).toContain(
      '- produced by step-entry-producer (puzzle-producer): ' +
        'flag `bins-labelled` set',
    );
    // The negation remains visible in the puzzle requirements printed
    // under the artefact entry, not in Entry state.
    const puzzle = sectionOf(consumer, PUZZLE_CONSUMER);
    expect(puzzle).not.toBe('');
    expect(puzzle).toContain(
      'not(holding register cache (item-register-cache))',
    );
  });

  it('QR-ENTRY-05: negated atoms are not credited; a positive occurrence of the same atom prints once', () => {
    // Only-negated occurrences with an earlier producer: no entry line.
    const consumer = sectionOf(renderR2([entryQuest()]), 'step-entry-consumer');
    const consumerEntry = blockUnder(consumer, 'Entry state');
    expect(consumerEntry).not.toContain('data-types-known');
    expect(consumerEntry).not.toContain(ITEM_CACHE);

    // The same atom positively in a topic isActive and negated in a
    // puzzle requirement at one step: exactly one produced-by line.
    const mixedOut = renderEntry([
      quest(
        'quest-entry-mixed',
        [
          step('step-entry-mixed-produce', 'startingPoint', {
            puzzles: [PUZZLE_ENTRY_REQ],
          }),
          step('step-entry-mixed-consume', 'payoff', {
            puzzles: [PUZZLE_ENTRY_MIXED],
            topics: [TOPIC_ENTRY_MIXED],
          }),
        ],
        PUZZLE_ENTRY_MIXED,
      ),
    ]);
    const mixedSection = sectionOf(mixedOut, 'step-entry-mixed-consume');
    const mixedEntry = blockUnder(mixedSection, 'Entry state');
    const mixedLines = linesContaining(mixedEntry, ENTRY_MIXED_FLAG);
    expect(mixedLines).toHaveLength(1);
    expect(mixedLines[0]).toBe(
      '- produced by step-entry-mixed-produce (puzzle-entry-requirements): ' +
        'flag `entry-mixed-flag` set',
    );
    expect(mixedSection).toContain('not(flag `entry-mixed-flag` set)');

    // Variant When tree: all(neg-a, not(neg-b)) with both flags produced
    // earlier. The positive atom prints; the negated atom prints nowhere
    // in Entry state, and its negation stays in the variant When bullet.
    const variantOut = renderEntry([
      quest(
        'quest-entry-negated-variant',
        [
          step('step-entry-negated-variant-produce', 'startingPoint', {
            puzzles: [PUZZLE_NEGATED, PUZZLE_ENTRY_REQ],
          }),
          step('step-entry-negated-variant-consume', 'payoff', {
            items: [ITEM_NEGATED],
            puzzles: [PUZZLE_PRODUCER],
          }),
        ],
        PUZZLE_PRODUCER,
      ),
    ]);
    const variantSection = sectionOf(
      variantOut,
      'step-entry-negated-variant-consume',
    );
    const variantEntry = blockUnder(variantSection, 'Entry state');
    expect(variantEntry).not.toContain('neg-b');
    expect(linesContaining(variantEntry, 'neg-a')).toHaveLength(1);
    expect(variantSection).toContain('not(flag `neg-b` set)');
  });

  it('QR-ENTRY-06: an own-step targeted-row actor state is not an entry requirement; it stays the exit outcome', () => {
    const out = renderEntry([
      quest(
        'quest-entry-poster',
        [
          step('step-entry-poster-produce', 'startingPoint', {
            puzzles: [PUZZLE_PRODUCER],
          }),
          step('step-entry-poster', 'payoff', {
            items: [ITEM_ENTRY_POSTER],
            actors: [ACTOR],
            actorStates: [STATE_RECRUITED],
            topics: [TOPIC_LEARN],
            puzzles: [PUZZLE_PRODUCER],
          }),
        ],
        PUZZLE_PRODUCER,
      ),
    ]);
    const section = sectionOf(out, 'step-entry-poster');
    const entry = blockUnder(section, 'Entry state');
    const exit = blockUnder(section, 'Exit state');

    expect(entry.split('\n')).toContain(
      '- produced by step-entry-poster-produce (puzzle-producer): ' +
        'flag `bins-labelled` set',
    );
    expect(entry).not.toContain(STATE_RECRUITED);
    expect(exit.split('\n')).toContain(
      '- sets the archivist (npc-archivist) to state actorstate-recruited',
    );
    expect(sectionOf(section, STATE_RECRUITED)).not.toBe('');
  });

  it('QR-ENTRY-07: puzzle requirements produced earlier print; the own-step dial flag prints nothing', () => {
    const out = renderEntry([
      quest(
        'quest-entry-dial',
        [
          step('step-entry-dial-produce', 'startingPoint', {
            puzzles: [PUZZLE_ENTRY_REQ],
          }),
          step('step-entry-dial-consume', 'payoff', {
            puzzles: [PUZZLE_ENTRY_DIAL],
          }),
        ],
        PUZZLE_ENTRY_DIAL,
      ),
    ]);
    const section = sectionOf(out, 'step-entry-dial-consume');
    const entry = blockUnder(section, 'Entry state');

    for (const flag of ENTRY_REQ_FLAGS) {
      expect(entry.split('\n')).toContain(
        `- produced by step-entry-dial-produce ` +
          `(puzzle-entry-requirements): flag \`${flag}\` set`,
      );
    }
    expect(entry).not.toContain(ENTRY_DIAL_FLAG);
    const puzzle = sectionOf(section, PUZZLE_ENTRY_DIAL);
    expect(puzzle).toContain('flag `entry-dial-calibrated` set');
  });

  it('QR-ENTRY-08: own-step producers do not print at their own step but may print from the next step', () => {
    const out = renderEntry([
      quest(
        'quest-entry-own',
        [
          step('step-entry-own', 'startingPoint', {
            puzzles: [PUZZLE_ENTRY_OWN, PUZZLE_PRODUCER],
            topics: [TOPIC_ENTRY_OWN],
            items: [ITEM_ENTRY_POSTER],
            actors: [ACTOR],
            actorStates: [STATE_RECRUITED],
          }),
          step('step-entry-own-after', 'payoff', {
            topics: [TOPIC_ENTRY_OWN],
            puzzles: [PUZZLE_PRODUCER],
          }),
        ],
        PUZZLE_PRODUCER,
      ),
    ]);
    const ownSection = sectionOf(out, 'step-entry-own');
    const ownEntry = blockUnder(ownSection, 'Entry state');
    const ownExit = blockUnder(ownSection, 'Exit state');

    // The puzzle-produced flag consumed by the same step topic is already
    // suppressed by the own-step set; the row actor-state case is the
    // broken instance this slice must fix (see also QR-ENTRY-06/07).
    expect(ownEntry).not.toContain(ENTRY_OWN_FLAG);
    expect(ownEntry).not.toContain(STATE_RECRUITED);
    // Exit wording is effectText (`sets flag ...`), not the entry
    // atomText form (`flag ... set`); the own-step outcome stays exit-only.
    expect(ownExit).toContain('sets flag `entry-own-flag`');
    expect(ownExit).toContain(
      'sets the archivist (npc-archivist) to state actorstate-recruited',
    );
    const afterEntry = entryOf(out, 'step-entry-own-after');
    expect(afterEntry.split('\n')).toContain(
      '- produced by step-entry-own (puzzle-entry-own): ' +
        'flag `entry-own-flag` set',
    );
  });

  it('QR-ENTRY-09: negated atoms print nowhere in the Entry state block in any form', () => {
    const out = renderR2([entryQuest()]);
    const section = sectionOf(out, 'step-entry-consumer');
    const entry = blockUnder(section, 'Entry state');

    expect(entry).not.toBe('');
    // DECIDED omit: no produced-by line, no unproduced line, and no
    // dedicated negated bullet in Entry state.
    expect(entry).not.toContain('data-types-known');
    expect(entry).not.toContain('not(');
    // The negation remains only where the condition itself prints.
    expect(section).toContain('not(flag `data-types-known` set)');
  });

  it('QR-ENTRY-10: unproduced puzzle-requirement atoms print nothing; topic and actor-state unproduced lines stay', () => {
    const out = renderEntry([
      quest(
        'quest-entry-dial-unproduced',
        [
          step('step-entry-dial-produce', 'startingPoint', {
            puzzles: [PUZZLE_ENTRY_REQ],
          }),
          step('step-entry-dial-consume', 'payoff', {
            puzzles: [PUZZLE_ENTRY_DIAL],
            topics: [TOPIC_ENTRY_POSITIVE],
            actorStates: [STATE_READY],
          }),
        ],
        PUZZLE_ENTRY_DIAL,
      ),
    ]);
    const entry = entryOf(out, 'step-entry-dial-consume');

    // DECIDED drop for puzzle-requirement atoms only; this also
    // supersedes the master-set unproduced pin updated in
    // QuestRenderFacts.test.ts (QR-ENTRY-01 and QR-FMT-15).
    expect(entry).not.toContain(ENTRY_DIAL_FLAG);
    expect(entry.split('\n')).toContain(
      `- flag \`${ENTRY_TOPIC_FLAG}\` set (no effectively earlier producer)`,
    );
    expect(lineWith(entry, STATE_READY)).toContain(
      '(no effectively earlier producer)',
    );
  });

  it('QR-ENTRY-11: a targeted-row actor-state effect is exit-only and feeds no later produced-by line', () => {
    const out = renderEntry([
      quest(
        'quest-entry-poster-traced',
        [
          step('step-entry-poster-produce', 'startingPoint', {
            puzzles: [PUZZLE_PRODUCER],
          }),
          step('step-entry-poster', 'midpoint', {
            items: [ITEM_ENTRY_POSTER],
            actors: [ACTOR],
            actorStates: [STATE_RECRUITED],
            topics: [TOPIC_LEARN],
          }),
          step('step-entry-poster-after', 'payoff', {
            actors: [ACTOR],
            actorStates: [STATE_RECRUITED],
            puzzles: [PUZZLE_PRODUCER],
          }),
        ],
        PUZZLE_PRODUCER,
      ),
    ]);
    const posterSection = sectionOf(out, 'step-entry-poster');
    const posterEntry = blockUnder(posterSection, 'Entry state');
    const posterExit = blockUnder(posterSection, 'Exit state');

    // Own-step suppression only (DECIDED exit-only): the row effect
    // appears in Exit state, not as an entry requirement.
    expect(posterEntry).not.toContain(STATE_RECRUITED);
    expect(posterExit.split('\n')).toContain(
      '- sets the archivist (npc-archivist) to state actorstate-recruited',
    );
    // No later-step produced-by line credits the poster step either.
    const afterEntry = entryOf(out, 'step-entry-poster-after');
    for (const line of linesContaining(afterEntry, STATE_RECRUITED)) {
      expect(line).not.toContain('produced by step-entry-poster');
    }
  });
});

describe('quest render entry state cabinet boundary (D2)', () => {
  it('QR-ENTRY-12: neither cabinet flag prints at or before the unlock step; later lines credit only that step', () => {
    const out = renderEntry([cabinetQuest()]);

    expect(entryOf(out, 'step-cabinet-before')).not.toContain(UNLOCKED_FLAG);
    expect(entryOf(out, 'step-cabinet-before')).not.toContain(OPEN_FLAG);
    expect(entryOf(out, 'step-cabinet-key')).not.toContain(UNLOCKED_FLAG);
    expect(entryOf(out, 'step-cabinet-key')).not.toContain(OPEN_FLAG);

    for (const stepId of ['step-cabinet-block', 'step-cabinet-contents']) {
      const entry = entryOf(out, stepId);
      for (const flag of [UNLOCKED_FLAG, OPEN_FLAG]) {
        const lines = linesContaining(entry, flag);
        expect(lines, `${stepId} must list ${flag}`).toHaveLength(1);
        expect(lines[0]).toContain('produced by step-cabinet-key');
        expect(lines[0]).not.toContain('step-cabinet-before');
      }
    }
  });

  it('QR-ENTRY-13: the unlocked flag is traced from the key step to following lock steps', () => {
    const out = renderEntry([cabinetQuest()]);
    const expected =
      `- produced by step-cabinet-key (${ITEM_ENTRY_CABINET}): ` +
      `flag \`${UNLOCKED_FLAG}\` set`;

    expect(entryOf(out, 'step-cabinet-before')).not.toContain(UNLOCKED_FLAG);
    expect(entryOf(out, 'step-cabinet-key')).not.toContain(UNLOCKED_FLAG);
    expect(entryOf(out, 'step-cabinet-block').split('\n')).toContain(expected);
    expect(entryOf(out, 'step-cabinet-contents').split('\n')).toContain(
      expected,
    );
  });

  it('QR-ENTRY-14: the open flag is traced from the key step to following container steps', () => {
    const out = renderEntry([cabinetQuest()]);
    const expected =
      `- produced by step-cabinet-key (${ITEM_ENTRY_CABINET}): ` +
      `flag \`${OPEN_FLAG}\` set`;

    expect(entryOf(out, 'step-cabinet-before')).not.toContain(OPEN_FLAG);
    expect(entryOf(out, 'step-cabinet-key')).not.toContain(OPEN_FLAG);
    expect(entryOf(out, 'step-cabinet-block').split('\n')).toContain(expected);
    expect(entryOf(out, 'step-cabinet-contents').split('\n')).toContain(
      expected,
    );
  });
});
