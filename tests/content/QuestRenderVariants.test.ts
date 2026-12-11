// Red tests for variant printing, selection display and wrapped prose
// (matrix QR-VAR-01..04, QR-VAR-05..16, QR-FMT-02..05, QR-FMT-09,
// QR-FMT-11, QR-FMT-17, QR-FMT-18, QR-FMT-20). Everything runs through
// runCli with the in-memory ContentIo fake: no real card set, filesystem,
// clock or network. Pinned shapes are the lead shapes in the
// quest-render-format brief (variant headers, Default label, other-variants
// line, wrap width 100).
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
  allConditionQuest,
  artefactsQuest,
  clearedFlagQuest,
  defaultlessQuest,
  headingBefore,
  ITEM_ALL,
  ITEM_DEFAULTLESS,
  ITEM_KNOWLEDGE,
  ITEM_MULTI,
  ITEM_NEGATED,
  ITEM_PLATE,
  ITEM_SELECT,
  ITEM_VARIANT,
  knowledgeQuest,
  multiSelectedQuest,
  negatedQuest,
  r2Io,
  ROOM_GALLERY,
  roomSelectionQuest,
  SCENERY_CARD,
  scenerySelectionQuest,
  sectionOf,
  segmentBetween,
  selectionQuest,
  variantBlockOf,
} from '../fixtures/questRenderR2';
import {
  r2bIo,
  TOPIC_ORDER_A,
  topicSelectionQuest,
} from '../fixtures/questRenderR2b';

function render(quests: readonly Data[], flags: readonly string[] = []) {
  return runCli(['render', AREA_ID, ...flags], r2Io(quests));
}

function renderR2b(quests: readonly Data[]) {
  return runCli(['render', AREA_ID], r2bIo(quests));
}

function expectOk(run: RenderRun): string {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

const SELECTED = 'selected at this step';
const SELECTED_HEADER = '**Variant — selected at this step**';
const VARIANT_HEADER = '**Variant**';

function mustSection(section: string): string {
  expect(section).not.toBe('');
  return section;
}

function collapse(text: string): string {
  return text.replaceAll(/\s+/gu, ' ').trim();
}

describe('quest render variants (quests.md §6, §8, P §5.9)', () => {
  it('QR-VAR-01/QR-FMT-04/QR-FMT-05: variants print in authored order, default last under its bold label with blank lines around variant blocks, and plain strings verbatim', () => {
    const out = expectOk(render([artefactsQuest()]));
    const gallery = mustSection(sectionOf(out, ROOM_GALLERY));
    expect(gallery.split('\n', 1)[0]).toBe(
      `**Variant Gallery (${ROOM_GALLERY})**`,
    );

    const first = gallery.indexOf('The cases are labelled.');
    const second = gallery.indexOf('The plate glints.');
    const defaultHeading = gallery.indexOf('**Default**');
    const defaultText = gallery.indexOf('A gallery where');
    expect(first).toBeGreaterThanOrEqual(0);
    expect(second).toBeGreaterThan(first);
    expect(defaultHeading).toBeGreaterThan(second);
    expect(defaultText).toBeGreaterThan(defaultHeading);

    const item = mustSection(sectionOf(out, ITEM_VARIANT));
    expect(item.indexOf('The labelled plate turns.')).toBeLessThan(
      item.indexOf('The variant plate turns.'),
    );

    expect(out).toContain('A note with a line.\n\nAnd a second paragraph.');

    const galleryLines = gallery.split('\n');
    const defaultAt = galleryLines.indexOf('**Default**');
    expect(galleryLines[defaultAt + 1]).toBe('');
    const casesAt = galleryLines.indexOf('The cases are labelled.');
    expect(galleryLines[casesAt + 1]).toBe('');
    expect(galleryLines[casesAt + 2]).toBe(VARIANT_HEADER);
    const itemLines = item.split('\n');
    // Authored order: bins-labelled variant, then quiz-failed variant, then
    // the default. Each text is followed by a blank line, so the labelled
    // text is followed by the next **Variant** header, not **Default**.
    const shinesAt = itemLines.indexOf('The labelled variant plate shines.');
    expect(itemLines[shinesAt + 1]).toBe('');
    expect(itemLines[shinesAt + 2]).toBe(VARIANT_HEADER);
    expect(itemLines[shinesAt + 3]).toBe('When:');
    expect(itemLines[shinesAt + 4]).toBe('- flag `quiz-failed` set');
    const markedAt = itemLines.indexOf('The quiz failure is marked.');
    expect(markedAt).toBeGreaterThan(shinesAt);
    expect(itemLines[markedAt - 1]).toBe('');
    expect(itemLines[markedAt + 1]).toBe('');
    expect(itemLines[markedAt + 2]).toBe('**Default**');
    const restsAt = itemLines.indexOf('The variant plate rests here.');
    expect(itemLines[restsAt + 1]).toBe('');
    expect(itemLines[restsAt + 2]).toBe('**Refusal**');
  });

  it('QR-VAR-02/QR-FMT-03: only an effectively earlier producer selects with the marker first in its header; selected-only display drops the rest', () => {
    const out = expectOk(render([selectionQuest()]));

    const consumeItem = mustSection(
      sectionOf(sectionOf(out, 'step-select-consume'), ITEM_SELECT),
    );
    expect(
      headingBefore(consumeItem, 'The sibling flag selects this plate.'),
    ).toBe(SELECTED_HEADER);
    expect(
      consumeItem.split('\n').filter((line) => line.includes(SELECTED)),
    ).toHaveLength(1);
    expect(
      variantBlockOf(consumeItem, 'The sibling flag selects this plate.')[1],
    ).toBe('When:');
    // First appearance with one selected variant: the other conditioned
    // texts and the default do not print (P3, QR-VAR-06).
    expect(consumeItem).not.toContain('The same-step flag selects this plate.');
    expect(consumeItem).not.toContain('The counter selects this plate.');
    expect(consumeItem).not.toContain('A plain select plate.');

    // Sibling-chain producers do not select, so the repeat appearance is a
    // no-selection repeat: default plus the other-variants line only.
    const siblingItem = mustSection(
      sectionOf(sectionOf(out, 'step-select-sibling'), ITEM_SELECT),
    );
    expect(siblingItem).not.toContain('The sibling flag selects this plate.');
    expect(siblingItem).toContain('A plain select plate.');
    expect(siblingItem).toContain('Other variants at first appearance:');

    // A same-step producer never selects its own step (repeat, unselected).
    const sameItem = mustSection(
      sectionOf(sectionOf(out, 'step-select-same'), ITEM_SELECT),
    );
    expect(sameItem).not.toContain('The same-step flag selects this plate.');
    expect(sameItem).not.toContain('The sibling flag selects this plate.');
    expect(sameItem).toContain('A plain select plate.');
  });

  it('QR-VAR-02: a cleared flag does not select a later variant', () => {
    const out = expectOk(render([clearedFlagQuest()]));
    const checkItem = mustSection(
      sectionOf(sectionOf(out, 'step-flag-check'), ITEM_VARIANT),
    );

    expect(checkItem).toContain('The labelled variant plate shines.');
    expect(headingBefore(checkItem, 'The labelled variant plate shines.')).toBe(
      VARIANT_HEADER,
    );
    expect(checkItem).toContain('The variant plate rests here.');
  });

  it('QR-VAR-03: item and npc markers resolve to name and ID and unknown markers stay raw', () => {
    const rendered = expectOk(render([artefactsQuest()]));
    const out = collapse(rendered);

    expect(out).toContain(`sort plate (${ITEM_PLATE})`);
    expect(out).toContain(`the archivist (${ACTOR})`);
    expect(out).toContain('${item:item-missing}');
    expect(out).toContain('*Plain emphasis* stays.');
  });

  it('QR-VAR-04: learn-topic produces npc-knows while a plain topic effect produces none', () => {
    const out = expectOk(render([knowledgeQuest()]));

    const plainItem = mustSection(
      sectionOf(sectionOf(out, 'step-check-plain'), ITEM_KNOWLEDGE),
    );
    expect(plainItem).toContain('The token knowledge is marked.');
    expect(headingBefore(plainItem, 'The token knowledge is marked.')).toBe(
      VARIANT_HEADER,
    );
    expect(plainItem).toContain('A plain knowledge plate.');

    const learnItem = mustSection(
      sectionOf(sectionOf(out, 'step-check-learn'), ITEM_KNOWLEDGE),
    );
    expect(learnItem).toContain('The token knowledge is marked.');
    expect(headingBefore(learnItem, 'The token knowledge is marked.')).toBe(
      SELECTED_HEADER,
    );
    expect(learnItem).not.toContain('A plain knowledge plate.');
    expect(sectionOf(out, ITEM_KNOWLEDGE)).not.toBe('');
  });

  it('QR-FMT-02: variant headers carry a When bullet list; all() splits and flattens, any/not stay whole', () => {
    const out = expectOk(render([artefactsQuest()]));
    const gallery = mustSection(sectionOf(out, ROOM_GALLERY));
    expect(variantBlockOf(gallery, 'The cases are labelled.')).toEqual([
      VARIANT_HEADER,
      'When:',
      '- flag `bins-labelled` set',
      '',
      'The cases are labelled.',
    ]);

    const allOut = expectOk(render([allConditionQuest()]));
    const item = mustSection(sectionOf(allOut, ITEM_ALL));
    expect(variantBlockOf(item, 'The all-composite plate aligns.')).toEqual([
      VARIANT_HEADER,
      'When:',
      '- flag `all-a` set',
      '- flag `all-b` set',
      '',
      'The all-composite plate aligns.',
    ]);
    expect(variantBlockOf(item, 'The nested-all plate aligns.')).toEqual([
      VARIANT_HEADER,
      'When:',
      '- flag `nest-a` set',
      '- flag `nest-b` set',
      '- flag `nest-c` set',
      '',
      'The nested-all plate aligns.',
    ]);
    expect(variantBlockOf(item, 'The any-composite plate aligns.')).toEqual([
      VARIANT_HEADER,
      'When:',
      '- any(flag `any-a` set, flag `any-b` set)',
      '',
      'The any-composite plate aligns.',
    ]);
    expect(variantBlockOf(item, 'The not-composite plate aligns.')).toEqual([
      VARIANT_HEADER,
      'When:',
      '- not(flag `not-a` set)',
      '',
      'The not-composite plate aligns.',
    ]);
  });

  it('QR-FMT-09/QR-FMT-11: item description, refusal and unlock text print once under their bold labels; absent fields print no label', () => {
    const out = expectOk(render([artefactsQuest()]));
    const item = mustSection(sectionOf(out, ITEM_VARIANT));
    expect(item.split('\n').indexOf('**Description**')).toBeLessThan(
      item.split('\n').indexOf('**Refusal**'),
    );
    const description = segmentBetween(item, '**Description**', [
      '**Refusal**',
    ]);
    expect(description).not.toBe('');
    expect(description).toContain('The labelled variant plate shines.');
    expect(description).toContain('The variant plate rests here.');
    const refusal = segmentBetween(item, '**Refusal**', ['**Unlock text**']);
    expect(refusal).not.toBe('');
    expect(refusal).toContain('You refuse the labelled plate.');
    expect(refusal).toContain('You refuse the variant plate.');

    const unlock = segmentBetween(item, '**Unlock text**', [
      '**Use text (success)**',
    ]);
    expect(unlock).not.toBe('');
    expect(unlock).toContain('The labelled plate unlocks.');
    expect(unlock).toContain('The variant plate unlocks.');

    const key = mustSection(sectionOf(out, 'item-brass-key'));
    expect(key).toContain('**Description**');
    expect(key).not.toContain('**Refusal**');
  });

  it('QR-FMT-17: interaction text prints under separate success and blocked labels', () => {
    const out = expectOk(render([artefactsQuest()]));
    const item = mustSection(sectionOf(out, ITEM_VARIANT));
    const success = segmentBetween(item, '**Interaction text (success)**', [
      '**Interaction text (blocked)**',
    ]);
    expect(success).not.toBe('');
    expect(success).toContain('The labelled plate hums.');
    expect(success).toContain('The variant plate hums.');
    const blocked = segmentBetween(item, '**Interaction text (blocked)**', [
      '**Targeted uses**',
    ]);
    expect(blocked).not.toBe('');
    expect(blocked).toContain('The labelled plate buzzes.');
    expect(blocked).toContain('The variant plate buzzes.');

    const plain = mustSection(sectionOf(out, 'item-plain-note'));
    expect(plain).not.toContain('**Interaction text (success)**');
    expect(plain).not.toContain('**Interaction text (blocked)**');
  });

  it('QR-VAR-05/QR-VAR-06/QR-VAR-11: one selected variant prints alone at first and later appearances, with no-selection controls printing the default', () => {
    const out = expectOk(render([knowledgeQuest()]));
    const learnItem = mustSection(
      sectionOf(sectionOf(out, 'step-check-learn'), ITEM_KNOWLEDGE),
    );
    expect(learnItem).toContain('The token knowledge is marked.');
    expect(headingBefore(learnItem, 'The token knowledge is marked.')).toBe(
      SELECTED_HEADER,
    );
    expect(learnItem).not.toContain('A plain knowledge plate.');

    const plainItem = mustSection(
      sectionOf(sectionOf(out, 'step-check-plain'), ITEM_KNOWLEDGE),
    );
    expect(plainItem).toContain('A plain knowledge plate.');

    const selectOut = expectOk(render([selectionQuest()]));
    const consumeItem = mustSection(
      sectionOf(sectionOf(selectOut, 'step-select-consume'), ITEM_SELECT),
    );
    expect(consumeItem).toContain('The sibling flag selects this plate.');
    expect(consumeItem).not.toContain('The same-step flag selects this plate.');
    expect(consumeItem).not.toContain('The counter selects this plate.');
    expect(consumeItem).not.toContain('A plain select plate.');
    const siblingItem = mustSection(
      sectionOf(sectionOf(selectOut, 'step-select-sibling'), ITEM_SELECT),
    );
    expect(siblingItem).toContain('A plain select plate.');
  });

  it('QR-VAR-07: a first appearance with no selection prints every variant and the default', () => {
    const out = expectOk(render([artefactsQuest()]));
    const gallery = mustSection(sectionOf(out, ROOM_GALLERY));
    expect(gallery).toContain('The cases are labelled.');
    expect(gallery).toContain('The plate glints.');
    expect(headingBefore(gallery, 'The plate glints.')).toBe(VARIANT_HEADER);
    expect(gallery).toContain('A gallery where');
    const item = mustSection(sectionOf(out, ITEM_VARIANT));
    expect(item).toContain('The labelled variant plate shines.');
    expect(item).toContain('The variant plate rests here.');

    const bareOut = expectOk(render([defaultlessQuest()]));
    const bare = mustSection(
      sectionOf(sectionOf(bareOut, 'step-defaultless-first'), ITEM_DEFAULTLESS),
    );
    expect(bare).toContain('The defaultless variant shines.');
    expect(bare).toContain('The other defaultless variant shines.');
    expect(bare.split('\n')).not.toContain('**Default**');
    expect(bare).not.toContain('Other variants at first appearance:');
  });

  it('QR-VAR-08: a no-selection repeat prints the default and one other-variants line, with no variant text', () => {
    const out = expectOk(render([selectionQuest()]));
    const siblingItem = mustSection(
      sectionOf(sectionOf(out, 'step-select-sibling'), ITEM_SELECT),
    );
    expect(siblingItem).toContain('A plain select plate.');
    expect(siblingItem).not.toContain('The sibling flag selects this plate.');
    expect(siblingItem).not.toContain('The same-step flag selects this plate.');
    expect(siblingItem).not.toContain('The counter selects this plate.');
    const otherLines = siblingItem
      .split('\n')
      .filter((line) => line.startsWith('Other variants at first appearance:'));
    expect(otherLines).toEqual([
      'Other variants at first appearance: flag `flag-sibling` set; ' +
        'flag `flag-same` set; counter `failed-attempts` at least 1',
    ]);
  });

  it('QR-VAR-09/QR-VAR-10: a slice prints only a selected variant, and every variant plus the default when none is selected', () => {
    const sliced = expectOk(
      render([selectionQuest()], ['--step', 'step-select-consume']),
    );
    const item = mustSection(sectionOf(sliced, ITEM_SELECT));
    expect(item).toContain('The sibling flag selects this plate.');
    expect(headingBefore(item, 'The sibling flag selects this plate.')).toBe(
      SELECTED_HEADER,
    );
    expect(item).not.toContain('The same-step flag selects this plate.');
    expect(item).not.toContain('The counter selects this plate.');
    expect(item).not.toContain('A plain select plate.');

    const learnSliced = expectOk(
      render([knowledgeQuest()], ['--step', 'step-check-learn']),
    );
    const learnItem = mustSection(sectionOf(learnSliced, ITEM_KNOWLEDGE));
    expect(learnItem).toContain('The token knowledge is marked.');
    expect(learnItem).not.toContain('A plain knowledge plate.');

    const plainSliced = expectOk(
      render([knowledgeQuest()], ['--step', 'step-check-plain']),
    );
    const plainItem = mustSection(sectionOf(plainSliced, ITEM_KNOWLEDGE));
    expect(plainItem).toContain('The token knowledge is marked.');
    expect(headingBefore(plainItem, 'The token knowledge is marked.')).toBe(
      VARIANT_HEADER,
    );
    expect(plainItem).toContain('A plain knowledge plate.');
  });

  it('QR-VAR-12: selected-only display applies per covered field for room, item, scenery and topic owners', () => {
    const roomOut = expectOk(render([roomSelectionQuest()]));
    const room = mustSection(
      sectionOf(sectionOf(roomOut, 'step-room-select-consume'), ROOM_GALLERY),
    );
    expect(headingBefore(room, 'The cases are labelled.')).toBe(
      SELECTED_HEADER,
    );
    expect(room).not.toContain('The plate glints.');
    expect(room).not.toContain('A gallery where');

    const sceneryOut = expectOk(render([scenerySelectionQuest()]));
    const scenery = mustSection(
      sectionOf(sectionOf(sceneryOut, 'step-scenery-consume'), SCENERY_CARD),
    );
    expect(headingBefore(scenery, 'The gallery card is annotated.')).toBe(
      SELECTED_HEADER,
    );
    expect(scenery).not.toContain('A card of gallery rules.');

    const topicOut = expectOk(renderR2b([topicSelectionQuest()]));
    const topic = mustSection(
      sectionOf(sectionOf(topicOut, 'step-topic-consume'), TOPIC_ORDER_A),
    );
    expect(headingBefore(topic, 'The gated first response.')).toBe(
      SELECTED_HEADER,
    );
    expect(topic).not.toContain('The first response.');
  });

  it('QR-VAR-13: multiple selected variants on one field all print in full; unselected and default are suppressed', () => {
    const out = expectOk(render([multiSelectedQuest()]));
    const consume = mustSection(
      sectionOf(sectionOf(out, 'step-multi-consume'), ITEM_MULTI),
    );
    expect(headingBefore(consume, 'The multi-a plate shines.')).toBe(
      SELECTED_HEADER,
    );
    expect(headingBefore(consume, 'The multi-b plate shines.')).toBe(
      SELECTED_HEADER,
    );
    expect(consume).not.toContain('The multi-c plate stays plain.');
    expect(consume).not.toContain('A plain multi plate.');

    const repeat = mustSection(
      sectionOf(sectionOf(out, 'step-multi-repeat'), ITEM_MULTI),
    );
    expect(repeat).toContain('The multi-a plate shines.');
    expect(repeat).toContain('The multi-b plate shines.');
    expect(repeat).not.toContain('A plain multi plate.');
  });

  it('QR-VAR-14: a defaultless block prints an empty Default label on a no-selection repeat and variants only on first appearance and slice', () => {
    const out = expectOk(render([defaultlessQuest()]));
    const repeat = mustSection(
      sectionOf(sectionOf(out, 'step-defaultless-repeat'), ITEM_DEFAULTLESS),
    );
    expect(repeat).not.toContain('The defaultless variant shines.');
    expect(repeat).not.toContain('The other defaultless variant shines.');
    const lines = repeat.split('\n');
    const defaultAt = lines.indexOf('**Default**');
    expect(defaultAt).toBeGreaterThanOrEqual(0);
    const otherAt = lines.findIndex((line) =>
      line.startsWith('Other variants at first appearance:'),
    );
    expect(otherAt).toBeGreaterThan(defaultAt);
    expect(lines.slice(defaultAt + 1, otherAt).every((l) => l === '')).toBe(
      true,
    );
    expect(lines[otherAt]).toBe(
      'Other variants at first appearance: flag `defaultless-gate` set; ' +
        'flag `defaultless-other` set',
    );

    const sliced = expectOk(
      render([defaultlessQuest()], ['--step', 'step-defaultless-repeat']),
    );
    const sliceItem = mustSection(sectionOf(sliced, ITEM_DEFAULTLESS));
    expect(sliceItem).toContain('The defaultless variant shines.');
    expect(sliceItem).toContain('The other defaultless variant shines.');
    expect(sliceItem.split('\n')).not.toContain('**Default**');
    expect(sliceItem).not.toContain('Other variants at first appearance:');
  });

  it('QR-VAR-15: negation and counter variants stay unselected and follow the no-selection branch', () => {
    const out = expectOk(render([negatedQuest()]));
    const consume = mustSection(
      sectionOf(sectionOf(out, 'step-negated-consume'), ITEM_NEGATED),
    );
    expect(consume).toContain('The negated plate shines.');
    expect(headingBefore(consume, 'The negated plate shines.')).toBe(
      VARIANT_HEADER,
    );
    expect(consume).toContain('The counter plate shines.');
    expect(headingBefore(consume, 'The counter plate shines.')).toBe(
      VARIANT_HEADER,
    );
    expect(consume).toContain('A plain negated plate.');

    const repeat = mustSection(
      sectionOf(sectionOf(out, 'step-negated-repeat'), ITEM_NEGATED),
    );
    expect(repeat).not.toContain('The negated plate shines.');
    expect(repeat).not.toContain('The counter plate shines.');
    expect(repeat).toContain('A plain negated plate.');
    expect(repeat).toContain(
      'Other variants at first appearance: all(flag `neg-a` set, ' +
        'not(flag `neg-b` set)); counter `failed-attempts` at least 1',
    );
  });
});
