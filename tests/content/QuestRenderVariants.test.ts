// Red tests for R2a variant printing and selection annotation (matrix
// QR-VAR-01..04). Everything runs through runCli with the in-memory ContentIo
// fake: no real card set, filesystem, clock or network.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  stdoutOf,
  type Data,
  type RenderRun,
} from '../fixtures/questRender';
import {
  ACTOR,
  artefactsQuest,
  clearedFlagQuest,
  headingBefore,
  ITEM_KNOWLEDGE,
  ITEM_PLATE,
  ITEM_VARIANT,
  knowledgeQuest,
  r2Io,
  ROOM_GALLERY,
  sectionOf,
  selectionQuest,
} from '../fixtures/questRenderR2';

function render(quests: readonly Data[]) {
  return runCli(['render', AREA_ID], r2Io(quests));
}

function expectOk(run: RenderRun): string {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

const SELECTED = '(selected at this step)';

describe('quest render variants (quests.md §6, §8, P §5.9)', () => {
  it('QR-VAR-01: variants print in authored order, default last, and plain strings verbatim', () => {
    const out = expectOk(render([artefactsQuest()]));
    const gallery = sectionOf(out, ROOM_GALLERY);

    const first = gallery.indexOf('The cases are labelled.');
    const second = gallery.indexOf('The plate glints.');
    const defaultHeading = gallery.indexOf('Default');
    const defaultText = gallery.indexOf('A gallery where');
    expect(first).toBeGreaterThanOrEqual(0);
    expect(second).toBeGreaterThan(first);
    expect(defaultHeading).toBeGreaterThan(second);
    expect(defaultText).toBeGreaterThan(defaultHeading);

    // A covered item field block also prints its variant before its default.
    const item = sectionOf(out, ITEM_VARIANT);
    expect(item.indexOf('The labelled plate turns.')).toBeLessThan(
      item.indexOf('The variant plate turns.'),
    );

    // A plain string field keeps its paragraph break.
    expect(out).toContain('A note with a line.\n\nAnd a second paragraph.');
  });

  it('QR-VAR-02: only an effectively earlier producer annotates selected; sibling, same-step and counter do not', () => {
    const out = expectOk(render([selectionQuest()]));

    const consume = sectionOf(out, 'step-select-consume');
    expect(
      headingBefore(consume, 'The sibling flag selects this plate.'),
    ).toContain(SELECTED);

    const sibling = sectionOf(out, 'step-select-sibling');
    expect(sibling).toContain('The sibling flag selects this plate.');
    expect(
      headingBefore(sibling, 'The sibling flag selects this plate.'),
    ).not.toContain(SELECTED);

    const sameStep = sectionOf(out, 'step-select-same');
    expect(sameStep).toContain('The same-step flag selects this plate.');
    expect(
      headingBefore(sameStep, 'The same-step flag selects this plate.'),
    ).not.toContain(SELECTED);

    // A counter is not settleable by the trace, so it stays unmarked.
    expect(consume).toContain('The counter selects this plate.');
    expect(headingBefore(out, 'The counter selects this plate.')).not.toContain(
      SELECTED,
    );
  });

  it('QR-VAR-02: a cleared flag does not select a later variant', () => {
    const out = expectOk(render([clearedFlagQuest()]));
    const check = sectionOf(out, 'step-flag-check');

    // `step-flag-set` sets bins-labelled, `step-flag-clear` clears it with
    // `set-flag` false (the runtime clears the flag), so the item variant gated
    // on it must stay unannotated at the later step.
    expect(check).toContain('The labelled variant plate shines.');
    expect(
      headingBefore(check, 'The labelled variant plate shines.'),
    ).not.toContain(SELECTED);
  });

  it('QR-VAR-03: item and npc markers resolve to name and ID and unknown markers stay raw', () => {
    const out = expectOk(render([artefactsQuest()]));

    expect(out).toContain(`sort plate (${ITEM_PLATE})`);
    expect(out).toContain(`the archivist (${ACTOR})`);
    expect(out).toContain('${item:item-missing}');
    expect(out).toContain('*Plain emphasis* stays.');
  });

  it('QR-VAR-04: learn-topic produces npc-knows while a plain topic effect produces none', () => {
    const out = expectOk(render([knowledgeQuest()]));

    const plainCheck = sectionOf(out, 'step-check-plain');
    expect(plainCheck).toContain('The token knowledge is marked.');
    expect(
      headingBefore(plainCheck, 'The token knowledge is marked.'),
    ).not.toContain(SELECTED);

    const learnCheck = sectionOf(out, 'step-check-learn');
    expect(learnCheck).toContain('The token knowledge is marked.');
    expect(
      headingBefore(learnCheck, 'The token knowledge is marked.'),
    ).toContain(SELECTED);

    // The consuming item is the same one in both checks.
    expect(sectionOf(out, ITEM_KNOWLEDGE)).not.toBe('');
  });
});
