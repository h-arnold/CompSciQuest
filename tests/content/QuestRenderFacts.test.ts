// Red tests for R2a entry-state and exit-state facts (matrix QR-ENTRY-01,
// QR-ENTRY-02, QR-EXIT-01). Everything runs through runCli with the in-memory
// ContentIo fake: no real card set, filesystem, clock or network.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  ACTOR,
  AREA_ID,
  ITEM_CACHE,
  ROOM_HALL,
  SPEC_TOPIC,
  STATE_READY,
  stdoutOf,
  type Data,
  type RenderRun,
} from '../fixtures/questRender';
import { ACTOR_ALIASED, r2bIo } from '../fixtures/questRenderR2b';
import {
  ITEM_VARIANT,
  PUZZLE,
  PUZZLE_CONSUMER,
  PUZZLE_PRODUCER,
  PUZZLE_SAME,
  QUIZ,
  ROOM_GALLERY,
  TOPIC_TOKEN,
  blockUnder,
  entryQuest,
  exitQuest,
  headingBefore,
  lineWith,
  nodeEntryQuest,
  r2Io,
  roomEntryQuest,
  sectionOf,
} from '../fixtures/questRenderR2';

function render(quests: readonly Data[]) {
  return runCli(['render', AREA_ID], r2Io(quests));
}

function renderR2b(quests: readonly Data[]) {
  return runCli(['render', AREA_ID], r2bIo(quests));
}

function expectOk(run: RenderRun): string {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

const SELECTED = '(selected at this step)';

describe('quest render facts (quests.md §6, §8, P §5.5)', () => {
  it('QR-ENTRY-01: entry state lists consumed atoms with their producing step and artefact, or no producer', () => {
    const out = expectOk(render([entryQuest()]));
    const consumer = sectionOf(out, 'step-entry-consumer');
    const entry = blockUnder(consumer, 'Entry state');

    expect(entry).not.toBe('');
    // Entry state is item 1, before the artefact entries. F8: the puzzle
    // carries no name, so its heading is the bare ID; find that heading
    // line instead of the old `(id)` suffix.
    const consumerLines = consumer.split('\n');
    const entryLine = consumerLines.findIndex((line) =>
      line.includes('Entry state'),
    );
    const puzzleHeadingLine = consumerLines.findIndex(
      (line) => line.startsWith('#') && line.includes(PUZZLE_CONSUMER),
    );
    expect(puzzleHeadingLine).toBeGreaterThanOrEqual(0);
    expect(entryLine).toBeLessThan(puzzleHeadingLine);

    const produced = (token: string) => {
      const line = lineWith(entry, token);
      expect(line, `entry state must list ${token}`).not.toBe('');
      expect(line).toContain('step-entry-producer');
      return line;
    };

    // Each consumed atom is paired with its own producing artefact (Q §8 item
    // 1). The source suffix must not be a union of the step group's sources:
    // the quiz atom names the quiz, and the same-step puzzle names itself.
    const ownSource: ReadonlyArray<readonly [string, string]> = [
      ['bins-labelled', PUZZLE_PRODUCER],
      [PUZZLE_SAME, PUZZLE_SAME],
      [QUIZ, QUIZ],
      [ITEM_CACHE, PUZZLE_PRODUCER],
      ['data-types-known', PUZZLE_PRODUCER],
    ];
    for (const [token, source] of ownSource) {
      expect(produced(token), `${token} must name ${source}`).toContain(source);
    }
    // One line per atom: no atom's line carries another atom's source.
    const sources = new Set(ownSource.map(([, source]) => source));
    for (const [token, source] of ownSource) {
      const line = produced(token);
      for (const other of sources) {
        if (other === source) continue;
        expect(line, `${token} must not name ${other}`).not.toContain(other);
      }
    }

    const unproduced = lineWith(entry, 'master-set');
    expect(unproduced).not.toBe('');
    expect(unproduced).toContain('(no effectively earlier producer)');

    // A refed actor state is a consumed non-flag atom.
    expect(lineWith(entry, 'actorstate-ready')).not.toBe('');
  });

  it('QR-ENTRY-02: room entryEffects feed only effectively later steps', () => {
    const out = expectOk(render([roomEntryQuest()]));
    const first = sectionOf(out, 'step-room-first');
    const second = sectionOf(out, 'step-room-second');

    expect(first).toContain('The bay entry is marked.');
    expect(headingBefore(first, 'The bay entry is marked.')).not.toContain(
      SELECTED,
    );
    expect(blockUnder(first, 'Entry state')).not.toContain('bay-entered');

    expect(headingBefore(second, 'The bay entry is marked.')).toContain(
      SELECTED,
    );
    const secondEntry = blockUnder(second, 'Entry state');
    expect(secondEntry).toContain('bay-entered');
    expect(lineWith(secondEntry, 'bay-entered')).toContain('step-room-first');
  });

  it('QR-ENTRY-02: node onEnterEffects are attributed to the refing step and feed only later steps', () => {
    const out = expectOk(render([nodeEntryQuest()]));
    const first = sectionOf(out, 'step-node-first');
    const second = sectionOf(out, 'step-node-second');

    expect(first).toContain('The token knowledge is marked.');
    expect(first).toContain('The types knowledge is marked.');
    expect(
      headingBefore(first, 'The token knowledge is marked.'),
    ).not.toContain(SELECTED);

    expect(headingBefore(second, 'The token knowledge is marked.')).toContain(
      SELECTED,
    );
    // NODE_SELF learns this topic in the same step, so it never selects it.
    expect(
      headingBefore(second, 'The types knowledge is marked.'),
    ).not.toContain(SELECTED);

    const secondEntry = blockUnder(second, 'Entry state');
    const tokenLine = lineWith(secondEntry, TOPIC_TOKEN);
    expect(tokenLine).toContain('step-node-first');
    expect(tokenLine).not.toContain('step-node-second');
  });

  it('QR-EXIT-01: exit state prints only this step’s puzzle, quiz and targeted-row effects at the step block level', () => {
    const out = expectOk(render([exitQuest()]));
    const grouped = sectionOf(out, 'step-exit-producer');

    // H5 for a grouped step, H3 for an ungrouped one (§5.10).
    expect(grouped).toMatch(/^##### Exit state/m);
    const groupedExit = blockUnder(grouped, 'Exit state');
    expect(groupedExit).not.toBe('');
    expect(groupedExit).toContain('types-sorted');
    expect(groupedExit).toContain('quiz-passed');
    expect(groupedExit).toContain(QUIZ);
    expect(groupedExit).toContain('quiz-failed');
    expect(groupedExit).toContain('A wrong answer costs a life.');
    expect(groupedExit).toContain('plate-aligned');
    expect(groupedExit).toContain('bin-filled');
    // Room entry effects and topic effects are not exit-state producers.
    expect(groupedExit).not.toContain('topic-opened');
    expect(groupedExit).not.toContain('bay-entered');

    // The artefact entries print the same effect lists in full.
    expect(grouped).toContain('types-sorted');
    expect(grouped).toContain('quiz-failed');
    expect(grouped).toContain('A wrong answer costs a life.');
    expect(grouped).toContain('plate-aligned');
    // Exit state is the last step block (Q §8 item 5).
    expect(grouped.indexOf('Exit state')).toBeGreaterThan(
      grouped.indexOf(`(${PUZZLE})`),
    );

    const plain = sectionOf(out, 'step-exit-plain');
    expect(plain).toMatch(/^### Exit state/m);

    // A quiz onFail effect prints but never feeds a later entry variant.
    const after = sectionOf(out, 'step-exit-after');
    expect(after).toContain('The quiz failure is marked.');
    expect(headingBefore(after, 'The quiz failure is marked.')).not.toContain(
      SELECTED,
    );
    const afterExit = blockUnder(after, 'Exit state');
    expect(afterExit).toContain('plate-bayed');
    expect(afterExit).not.toContain('topic-opened');
    expect(afterExit).not.toContain('bay-entered');
    expect(blockUnder(after, 'Entry state')).not.toContain('quiz-failed');
  });

  it('QR-ENTRY-01: a topic condition atom is listed from the topic’s isActive tree', () => {
    const out = expectOk(render([entryQuest()]));
    const entry = blockUnder(
      sectionOf(out, 'step-entry-consumer'),
      'Entry state',
    );

    // TOPIC_TYPES.isActive is `not { flag-set data-types-known }`: the atom
    // can only appear when the walk recurses through the `not` tree.
    const line = lineWith(entry, 'data-types-known');
    expect(line).not.toBe('');
    expect(line).toContain('step-entry-producer');
  });
});

// Ward-shaped production-credit fixtures (F1): the variant plate is refed for
// examination at step-examine-variant, refed again at the step whose puzzle
// sets `bins-labelled`, and only then used. Its gallery targetedUses row
// requires `bins-labelled` and sets `plate-aligned`.
function creditUseQuest(): Data {
  const step = (
    id: string,
    narrativePoint: string,
    references: Data,
  ): Data => ({
    id,
    outline: `Beat ${id}.`,
    narrativePoint,
    room: ROOM_GALLERY,
    refs: references,
  });
  return {
    id: 'quest-credit-use',
    title: 'The Credit Use Quest',
    premise: 'The plate must not align before it is used.',
    goal: 'The plate aligns at the use step only.',
    outline: 'Examine the plate, label the bins, then use the plate.',
    startingPoint: 'The bins are unlabelled.',
    midpoint: 'The puzzle labels the bins.',
    payoff: 'The plate is aligned.',
    room: ROOM_HALL,
    specTopics: [SPEC_TOPIC],
    teaching: 'data-types, AO1 taught.',
    completesWith: PUZZLE_PRODUCER,
    steps: [
      step('step-examine-variant', 'startingPoint', {
        items: [ITEM_VARIANT],
      }),
      step('step-produce-variant', 'midpoint', {
        items: [ITEM_VARIANT],
        puzzles: [PUZZLE_PRODUCER],
      }),
      step('step-use-variant', 'payoff', {
        items: [ITEM_VARIANT],
        puzzles: [PUZZLE_PRODUCER],
      }),
    ],
  };
}

// F2: two actors share one initial state; each step refs its own actor.
function sharedStateQuest(): Data {
  return {
    id: 'quest-shared-state',
    title: 'The Shared State Quest',
    premise: 'Two actors share one ready state.',
    goal: 'Each entry state names the actor the step refs.',
    outline: 'Meet the archivist, then meet the envoy.',
    startingPoint: 'The archivist waits.',
    midpoint: 'The envoy waits too.',
    payoff: 'Both are named correctly.',
    room: ROOM_HALL,
    specTopics: [SPEC_TOPIC],
    teaching: 'data-types, AO1 taught.',
    completesWith: PUZZLE,
    steps: [
      {
        id: 'step-shared-archivist',
        outline: 'Meet the archivist.',
        narrativePoint: 'startingPoint',
        refs: { actors: [ACTOR], actorStates: [STATE_READY] },
      },
      {
        id: 'step-shared-envoy',
        outline: 'Meet the envoy.',
        narrativePoint: 'midpoint',
        refs: {
          actors: [ACTOR_ALIASED],
          actorStates: [STATE_READY],
          puzzles: [PUZZLE],
        },
      },
    ],
  };
}

describe('quest render production credit (F1, F2, F9)', () => {
  it('QR-CREDIT-01: a targetedUses row credits only the first refing step whose entry facts satisfy its requires (F1)', () => {
    const out = expectOk(render([creditUseQuest()]));
    const examine = sectionOf(out, 'step-examine-variant');
    const produce = sectionOf(out, 'step-produce-variant');
    const use = sectionOf(out, 'step-use-variant');

    // Examination before the requirement exists: no USE line, no exit
    // effects, and no early variant selection.
    expect(blockUnder(examine, 'Actions')).not.toContain('plate-aligned');
    expect(blockUnder(examine, 'Exit state')).not.toContain('plate-aligned');
    expect(
      headingBefore(examine, 'The labelled variant plate shines.'),
    ).not.toContain(SELECTED);

    // The producing step itself never selects its own variant (same-step
    // producers do not select, quests.md section 6), and does not credit
    // the row: its entry facts do not yet satisfy `requires`.
    expect(
      headingBefore(produce, 'The labelled variant plate shines.'),
    ).not.toContain(SELECTED);
    expect(blockUnder(produce, 'Actions')).not.toContain('plate-aligned');
    expect(blockUnder(produce, 'Exit state')).not.toContain('plate-aligned');

    // The use step: the row credits here, its effects print in the exit
    // state, the entry state names the earlier producing step, and the
    // variant now annotates as selected.
    const useActions = blockUnder(use, 'Actions');
    expect(useActions).toContain('plate-aligned');
    expect(useActions).toMatch(/USE\b/);
    expect(blockUnder(use, 'Exit state')).toContain('plate-aligned');
    expect(lineWith(blockUnder(use, 'Entry state'), 'bins-labelled')).toContain(
      'step-produce-variant',
    );
    expect(headingBefore(use, 'The labelled variant plate shines.')).toContain(
      SELECTED,
    );
  });

  it('QR-CREDIT-03: a shared initial state names the actor each step refs (F2)', () => {
    const out = expectOk(renderR2b([sharedStateQuest()]));
    const archivistEntry = blockUnder(
      sectionOf(out, 'step-shared-archivist'),
      'Entry state',
    );
    const envoyEntry = blockUnder(
      sectionOf(out, 'step-shared-envoy'),
      'Entry state',
    );

    expect(lineWith(archivistEntry, STATE_READY)).toContain(ACTOR);
    const envoyLine = lineWith(envoyEntry, STATE_READY);
    expect(envoyLine).toContain(ACTOR_ALIASED);
    expect(envoyLine).not.toContain(ACTOR);
  });

  it('QR-EXIT-02: quiz exit-state effects are labelled by branch (F9)', () => {
    const out = expectOk(render([exitQuest()]));
    const exit = blockUnder(sectionOf(out, 'step-exit-producer'), 'Exit state');
    const passLine = lineWith(exit, `quiz-passed:${QUIZ}`);
    const failLine = lineWith(exit, 'quiz-failed');

    expect(passLine).not.toBe('');
    expect(failLine).not.toBe('');
    expect(passLine).toContain('On pass');
    expect(failLine).toContain('On fail');
    expect(exit.indexOf(passLine)).toBeLessThan(exit.indexOf(failLine));
  });
});
