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

const SELECTED_HEADER = '**Variant — selected at this step**';
const VARIANT_HEADER = '**Variant**';

describe('quest render facts (quests.md §6, §8, P §5.5)', () => {
  it('QR-ENTRY-01: entry state lists consumed atoms with their producing step and artefact, or no producer', () => {
    const out = expectOk(render([entryQuest()]));
    const consumer = sectionOf(out, 'step-entry-consumer');
    const entry = blockUnder(consumer, 'Entry state');

    expect(entry).not.toBe('');
    // Entry state is item 1, before the artefact entries. F8: the puzzle
    // carries no name, so its bold lead-in is the bare ID.
    const consumerLines = consumer.split('\n');
    const entryLine = consumerLines.indexOf('**Entry state**');
    const puzzleLine = consumerLines.indexOf(`**${PUZZLE_CONSUMER}**`);
    expect(entryLine).toBeGreaterThanOrEqual(0);
    expect(puzzleLine).toBeGreaterThanOrEqual(0);
    expect(entryLine).toBeLessThan(puzzleLine);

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

    // QR-ENTRY-04/QR-ENTRY-05 supersede the old produced pins here: the
    // negated has-item requirement and the negated topic isActive flag
    // print nowhere in Entry state, in either positive shape.
    expect(entry).not.toContain(ITEM_CACHE);
    expect(entry).not.toContain('data-types-known');
    // QR-ENTRY-10 supersedes the master-set unproduced pin: a positive
    // puzzle-requirement atom with no producer prints nothing.
    expect(lineWith(entry, 'master-set')).toBe('');

    // A refed actor state is a consumed non-flag atom.
    expect(lineWith(entry, 'actorstate-ready')).not.toBe('');
  });

  it('QR-ENTRY-02: room entryEffects feed only effectively later steps', () => {
    const out = expectOk(render([roomEntryQuest()]));
    const first = sectionOf(out, 'step-room-first');
    const second = sectionOf(out, 'step-room-second');

    expect(first).toContain('The bay entry is marked.');
    expect(headingBefore(first, 'The bay entry is marked.')).toBe(
      VARIANT_HEADER,
    );
    expect(blockUnder(first, 'Entry state')).not.toContain('bay-entered');

    expect(headingBefore(second, 'The bay entry is marked.')).toBe(
      SELECTED_HEADER,
    );
    const secondEntry = blockUnder(second, 'Entry state');
    expect(secondEntry).not.toBe('');
    expect(secondEntry).toContain('bay-entered');
    expect(lineWith(secondEntry, 'bay-entered')).toContain('step-room-first');
  });

  it('QR-ENTRY-02: node onEnterEffects are attributed to the refing step and feed only later steps', () => {
    const out = expectOk(render([nodeEntryQuest()]));
    const first = sectionOf(out, 'step-node-first');
    const second = sectionOf(out, 'step-node-second');

    expect(first).toContain('The token knowledge is marked.');
    expect(first).toContain('The types knowledge is marked.');
    expect(headingBefore(first, 'The token knowledge is marked.')).toBe(
      VARIANT_HEADER,
    );

    expect(headingBefore(second, 'The token knowledge is marked.')).toBe(
      SELECTED_HEADER,
    );
    // NODE_SELF learns the types topic in the same step, so it never
    // selects it; at this selected repeat the unselected types text and
    // the default do not print (P3).
    const secondItem = sectionOf(second, 'item-node-plate');
    expect(secondItem).not.toBe('');
    expect(secondItem).not.toContain('The types knowledge is marked.');
    expect(secondItem).not.toContain('A plain node plate.');

    const secondEntry = blockUnder(second, 'Entry state');
    expect(secondEntry).not.toBe('');
    const tokenLine = lineWith(secondEntry, TOPIC_TOKEN);
    expect(tokenLine).toContain('step-node-first');
    expect(tokenLine).not.toContain('step-node-second');
  });

  it('QR-EXIT-01: exit state prints only this step’s puzzle, quiz and targeted-row effects at the step block level', () => {
    const out = expectOk(render([exitQuest()]));
    const grouped = sectionOf(out, 'step-exit-producer');

    // Bold block label at grouped and ungrouped steps alike (P1 demotion).
    expect(grouped.split('\n')).toContain('**Exit state**');
    expect(grouped).not.toMatch(/^#{1,6} Exit state$/m);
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
    expect(grouped.indexOf('**Exit state**')).toBeGreaterThan(
      grouped.indexOf(`**${PUZZLE}**`),
    );

    const plain = sectionOf(out, 'step-exit-plain');
    expect(plain).not.toBe('');
    expect(plain.split('\n')).toContain('**Exit state**');
    expect(plain).not.toMatch(/^#{1,6} Exit state$/m);

    // A quiz onFail effect prints but never feeds a later entry variant:
    // at this no-selection repeat the quiz-failure variant text is absent
    // and the description default prints instead (P3).
    const after = sectionOf(out, 'step-exit-after');
    const afterItem = sectionOf(after, ITEM_VARIANT);
    expect(afterItem).not.toBe('');
    expect(afterItem).not.toContain('The quiz failure is marked.');
    expect(afterItem).toContain('The variant plate rests here.');
    const afterExit = blockUnder(after, 'Exit state');
    expect(afterExit).not.toBe('');
    expect(afterExit).toContain('plate-bayed');
    expect(afterExit).not.toContain('topic-opened');
    expect(afterExit).not.toContain('bay-entered');
    const afterEntry = blockUnder(after, 'Entry state');
    // QR-ENTRY-09: this step's only baseline entry line was the negated
    // TOPIC_TYPES atom, now omitted, so no Entry state lines print here.
    // Every Exit state assertion above is unchanged.
    expect(afterEntry).toBe('');
    expect(afterEntry).not.toContain('quiz-failed');
  });

  it('QR-ENTRY-05: a negated topic isActive atom is not listed in Entry state (supersedes the QR-ENTRY-01 pin)', () => {
    const out = expectOk(render([entryQuest()]));
    const consumer = sectionOf(out, 'step-entry-consumer');
    const entry = blockUnder(consumer, 'Entry state');

    expect(entry).not.toBe('');
    // TOPIC_TYPES.isActive is `not { flag-set data-types-known }`: the
    // negated atom prints nowhere in Entry state (QR-ENTRY-09 decided
    // omit), even though an earlier step produces the flag.
    expect(entry).not.toContain('data-types-known');
    expect(entry).not.toContain('not(');
    // The negation still prints where the condition itself prints.
    expect(consumer).toContain('not(flag `data-types-known` set)');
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
  it('QR-CREDIT-01/QR-UNCH-03: a targetedUses row credits only the first refing step whose entry facts satisfy its requires (F1)', () => {
    const out = expectOk(render([creditUseQuest()]));
    const examine = sectionOf(out, 'step-examine-variant');
    const produce = sectionOf(out, 'step-produce-variant');
    const use = sectionOf(out, 'step-use-variant');
    expect(examine).not.toBe('');
    expect(produce).not.toBe('');
    expect(use).not.toBe('');

    // Examination is the first appearance with no selection: every variant
    // prints unselected (the QR-VAR-07 baseline), but the row earns no USE
    // line and no exit effect before its requirement exists.
    const examineItem = sectionOf(examine, ITEM_VARIANT);
    expect(examineItem).not.toBe('');
    expect(examineItem).toContain('The labelled variant plate shines.');
    expect(
      headingBefore(examineItem, 'The labelled variant plate shines.'),
    ).toBe(VARIANT_HEADER);
    expect(blockUnder(examine, 'Actions')).not.toContain('plate-aligned');
    expect(blockUnder(examine, 'Exit state')).not.toContain('plate-aligned');

    // The producing step is a no-selection repeat (same-step producers do
    // not select, quests.md section 6): conditioned variant texts are
    // absent, the default and other-variants line print, and the row is
    // not credited because its entry facts do not yet satisfy `requires`.
    const produceItem = sectionOf(produce, ITEM_VARIANT);
    expect(produceItem).not.toBe('');
    expect(produceItem).not.toContain('The labelled variant plate shines.');
    expect(produceItem).toContain('The variant plate rests here.');
    expect(produceItem).toContain(
      'Other variants at first appearance: flag `bins-labelled` set',
    );
    expect(blockUnder(produce, 'Actions')).not.toContain('plate-aligned');
    expect(blockUnder(produce, 'Exit state')).not.toContain('plate-aligned');

    // The use step: the row credits here, its effects print in the exit
    // state, the entry state names the earlier producing step, and the
    // selected variant prints alone.
    const useItem = sectionOf(use, ITEM_VARIANT);
    expect(useItem).not.toBe('');
    expect(useItem).toContain('The labelled variant plate shines.');
    expect(useItem).not.toContain('The variant plate rests here.');
    const useActions = blockUnder(use, 'Actions');
    expect(useActions).not.toBe('');
    expect(useActions).toContain('plate-aligned');
    expect(useActions).toMatch(/USE\b/);
    const useExit = blockUnder(use, 'Exit state');
    expect(useExit).not.toBe('');
    expect(useExit).toContain('plate-aligned');
    const useEntry = blockUnder(use, 'Entry state');
    expect(useEntry).not.toBe('');
    expect(lineWith(useEntry, 'bins-labelled')).toContain(
      'step-produce-variant',
    );
    expect(headingBefore(useItem, 'The labelled variant plate shines.')).toBe(
      SELECTED_HEADER,
    );
  });

  it('QR-CREDIT-03/QR-UNCH-04: a shared initial state names the actor each step refs (F2)', () => {
    const out = expectOk(renderR2b([sharedStateQuest()]));
    const archivistSection = sectionOf(out, 'step-shared-archivist');
    const envoySection = sectionOf(out, 'step-shared-envoy');
    expect(archivistSection).not.toBe('');
    expect(envoySection).not.toBe('');
    expect(archivistSection.split('\n')).toContain('**Actors**');
    const archivistEntry = blockUnder(archivistSection, 'Entry state');
    const envoyEntry = blockUnder(envoySection, 'Entry state');
    expect(archivistEntry).not.toBe('');
    expect(envoyEntry).not.toBe('');

    expect(lineWith(archivistEntry, STATE_READY)).toContain(ACTOR);
    const envoyLine = lineWith(envoyEntry, STATE_READY);
    expect(envoyLine).toContain(ACTOR_ALIASED);
    expect(envoyLine).not.toContain(ACTOR);
  });

  it('QR-EXIT-02/QR-UNCH-07: quiz exit-state and artefact effects are labelled by branch (F9)', () => {
    const out = expectOk(render([exitQuest()]));
    const producer = sectionOf(out, 'step-exit-producer');
    expect(producer).not.toBe('');
    const exit = blockUnder(producer, 'Exit state');
    expect(exit).not.toBe('');
    const passLine = lineWith(exit, `quiz-passed:${QUIZ}`);
    const failLine = lineWith(exit, 'quiz-failed');

    expect(passLine).not.toBe('');
    expect(failLine).not.toBe('');
    expect(passLine).toContain('On pass');
    expect(failLine).toContain('On fail');
    expect(exit.indexOf(passLine)).toBeLessThan(exit.indexOf(failLine));

    // The quiz artefact entry keeps both labelled branches (the slice from
    // its bare-ID lead-in to the Exit state label is the quiz entry plus
    // its nested question labels).
    const quizAt = producer.indexOf(`**${QUIZ}**`);
    const exitAt = producer.indexOf('**Exit state**');
    expect(quizAt).toBeGreaterThanOrEqual(0);
    expect(exitAt).toBeGreaterThan(quizAt);
    const quizEntry = producer.slice(quizAt, exitAt);
    expect(quizEntry).toContain('On pass');
    expect(quizEntry).toContain('On fail');
    expect(quizEntry.indexOf('On pass')).toBeLessThan(
      quizEntry.indexOf('On fail'),
    );
  });
});

describe('quest render format: demoted block labels and bullet blocks (P1, P2)', () => {
  it('QR-FMT-07: entry state, actions and exit state are bold labels never headings at grouped and ungrouped steps', () => {
    const out = expectOk(render([exitQuest()]));
    const grouped = sectionOf(out, 'step-exit-producer');
    expect(grouped).not.toBe('');
    for (const label of ['**Actions**', '**Exit state**']) {
      expect(grouped.split('\n')).toContain(label);
      expect(grouped).not.toMatch(
        new RegExp(`^#{1,6} ${label.slice(2, -2)}$`, 'm'),
      );
    }
    expect(blockUnder(grouped, 'Actions')).not.toBe('');
    // QR-ENTRY-09/QR-ENTRY-10: this step's baseline entry lines were a
    // negated topic atom and unproduced puzzle-requirement atoms, now
    // omitted, so no Entry state label prints at the grouped step. The
    // bold-not-heading Entry coverage moves to a step that still has
    // entry lines (entryQuest consumer, as in QR-FMT-15 below).
    expect(grouped.split('\n')).not.toContain('**Entry state**');

    const plain = sectionOf(out, 'step-exit-plain');
    expect(plain).not.toBe('');
    expect(plain.split('\n')).toContain('**Exit state**');
    expect(plain).not.toMatch(/^#{1,6} Exit state$/m);

    const entryOut = expectOk(render([entryQuest()]));
    const consumer = sectionOf(entryOut, 'step-entry-consumer');
    expect(consumer).not.toBe('');
    expect(blockUnder(consumer, 'Entry state')).not.toBe('');
    expect(consumer.split('\n')).toContain('**Entry state**');
    expect(consumer).not.toMatch(/^#{1,6} Entry state$/m);
  });

  it('QR-FMT-15: entry and exit state stay producer-first and branch-ordered bullet lists under their bold labels', () => {
    const entryOut = expectOk(render([entryQuest()]));
    const consumer = sectionOf(entryOut, 'step-entry-consumer');
    expect(consumer.split('\n')).toContain('**Entry state**');
    const entry = blockUnder(consumer, 'Entry state');
    expect(entry).not.toBe('');
    const produced = lineWith(entry, 'bins-labelled');
    expect(produced.startsWith('- produced by step-entry-producer')).toBe(true);
    expect(produced.indexOf('step-entry-producer')).toBeLessThan(
      produced.indexOf('bins-labelled'),
    );
    // QR-ENTRY-10: the unproduced master-set puzzle-requirement atom
    // prints nothing; only produced atoms appear in Entry state here.
    expect(lineWith(entry, 'master-set')).toBe('');
    expect(entry).not.toContain('master-set');

    const exitOut = expectOk(render([exitQuest()]));
    const exit = blockUnder(
      sectionOf(exitOut, 'step-exit-producer'),
      'Exit state',
    );
    expect(exit).not.toBe('');
    const exitLines = exit.split('\n').filter((line) => line !== '');
    expect(exitLines.every((line) => line.startsWith('- '))).toBe(true);
    expect(exit.indexOf('On pass')).toBeLessThan(exit.indexOf('On fail'));
    expect(exitLines.some((line) => line.startsWith('- On pass:'))).toBe(true);
    expect(exitLines.some((line) => line.startsWith('- On fail:'))).toBe(true);
  });
});
