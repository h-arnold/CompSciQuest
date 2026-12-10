// Red tests for the R2a artefact printers: rooms, exits, scenery and items
// (matrix QR-ART-01..03). Everything runs through runCli with the in-memory
// ContentIo fake: no real card set, filesystem, clock or network.
import { describe, expect, it } from 'vitest';
import * as variantValidation from '../../src/content/VariantTextValidation';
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
  ITEM_CACHE,
  ITEM_CONTAINER,
  ITEM_KEY,
  ITEM_LOCKED,
  ITEM_PLATE,
  r2Io,
  ROOM_GALLERY,
  ROOM_HALL,
  SCENERY_CARD,
  sectionOf,
} from '../fixtures/questRenderR2';

function render(quests: readonly Data[]) {
  return runCli(['render', AREA_ID], r2Io(quests));
}

function expectOk(run: RenderRun): string {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

describe('quest render artefact printers (quests.md §6, §8, P §5.6)', () => {
  it('QR-ART-01: rooms print description variants and exits with preconditions, blockedText and stateText', () => {
    const out = expectOk(render([artefactsQuest()]));
    const gallery = sectionOf(out, ROOM_GALLERY);

    expect(gallery).toContain('Variant Gallery');
    // Variants in authored order, default last under its own heading.
    expect(gallery).toContain('The cases are labelled.');
    expect(gallery).toContain('The plate glints.');
    expect(gallery.indexOf('The cases are labelled.')).toBeLessThan(
      gallery.indexOf('The plate glints.'),
    );
    expect(gallery.indexOf('The plate glints.')).toBeLessThan(
      gallery.indexOf('Default'),
    );
    expect(gallery.indexOf('Default')).toBeLessThan(
      gallery.indexOf('A gallery where'),
    );

    // Exit: direction, target name and ID, humanised nested preconditions,
    // denial prose and every stateText entry, in that order.
    const positions = [
      gallery.indexOf('north'),
      gallery.indexOf(`Binary Hall (${ROOM_HALL})`),
      gallery.indexOf('gallery-open'),
      gallery.indexOf('The north door is barred.'),
      gallery.indexOf('Locked until the bins are labelled'),
      gallery.indexOf('Ajar after the quiz'),
    ];
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual(
      positions.toSorted((left, right) => left - right),
    );
    const gateLine =
      gallery.split('\n').find((line) => line.includes('gallery-open')) ?? '';
    expect(gateLine).toContain('(');
    expect(gateLine).toContain(')');
    expect(gallery).toContain(ITEM_CACHE);
  });

  it('QR-ART-02: VARIANT_TEXT_FIELDS is exported for the printers', () => {
    const module = variantValidation as unknown as Record<string, unknown>;

    expect(
      module['VARIANT_TEXT_FIELDS'],
      'VARIANT_TEXT_FIELDS must be exported from src/content/VariantTextValidation.ts (P §5.6)',
    ).toBeDefined();
    expect(module['VARIANT_TEXT_FIELDS']).toMatchObject({
      room: expect.any(Array),
      item: expect.any(Array),
      scenery: expect.any(Array),
      topic: expect.any(Array),
    });
  });

  it('QR-ART-02: items print every covered text field, the lock summary and full targeted rows', () => {
    const out = expectOk(render([artefactsQuest()]));

    const coveredItemTexts = [
      'The variant plate rests here.',
      'The labelled variant plate shines.',
      'You refuse the variant plate.',
      'You refuse the labelled plate.',
      'The variant plate unlocks.',
      'The labelled plate unlocks.',
      'The variant plate turns.',
      'The labelled plate turns.',
      'The variant plate sticks.',
      'The labelled plate sticks.',
      'The variant plate hums.',
      'The labelled plate hums.',
      'The variant plate buzzes.',
      'The labelled plate buzzes.',
    ];
    for (const text of coveredItemTexts) expect(out).toContain(text);

    // Lock summary: the fixture is locked and names its unlocker.
    const locked = sectionOf(out, ITEM_LOCKED);
    expect(locked).toMatch(/locked/iu);
    expect(locked).toContain('brass key');
    expect(locked).toContain(ITEM_KEY);

    // targetedUses row in full: target, room, requires and effects.
    expect(out).toContain('register cache');
    expect(out).toContain(ITEM_CACHE);
    expect(out).toContain('bins-labelled');
    expect(out).toContain('plate-aligned');

    // Wildcard targetedPuts row on the container: room and effects.
    const container = sectionOf(out, ITEM_CONTAINER);
    expect(container).toContain(`Variant Gallery (${ROOM_GALLERY})`);
    expect(container).toContain('bin-filled');
  });

  it('QR-ART-03: scenery prints owning room, aliases and variants, and its raw put row reaches the step', () => {
    const out = expectOk(render([artefactsQuest()]));
    const scenery = sectionOf(out, SCENERY_CARD);

    expect(scenery).toContain(`Variant Gallery (${ROOM_GALLERY})`);
    expect(scenery).toContain('gallery card');
    expect(scenery).toContain('A card of gallery rules.');
    expect(scenery).toContain('The gallery card is annotated.');
    // sceneryOf() drops card targetedPuts rows, so only the index overlay can
    // make this row's effect reachable from the refed scenery.
    expect(out).toContain('card-filed');
  });

  it('QR-ART-01: entity markers resolve to name and ID and unknown markers stay raw', () => {
    const out = expectOk(render([artefactsQuest()]));
    const gallery = sectionOf(out, ROOM_GALLERY);

    expect(gallery).toContain(`sort plate (${ITEM_PLATE})`);
    expect(gallery).toContain(`the archivist (${ACTOR})`);
    expect(gallery).toContain('${item:item-missing}');
    expect(gallery).toContain('*Plain emphasis* stays.');
  });
});
