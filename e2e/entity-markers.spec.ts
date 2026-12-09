// Entity affordance markers in generated room descriptions. Names come from
// the generated catalogues and styles are read from the running DOM, so no
// palette value or content name is invented here.
import { expect, test } from 'playwright/test';
import { actors } from '../src/content/authored/actors';
import { items } from '../src/content/authored/items';
import { entityMarkerStyles } from './dark-emphasis-helpers';
import { seedStorage, startNewGame, submit, watchConsole } from './helpers';

test.describe('entity affordance markers', () => {
  let errors: () => readonly string[];

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors during a marker flow').toEqual([]);
  });

  test('EM-02-01 — entity affordances use fixed classes and themed computed styles', async ({
    page,
  }) => {
    await startNewGame(page);
    await submit(page, 'south');
    await expect(page.locator('.output-log h2').last()).toHaveText(
      'Intake Bay',
    );

    // The helper reads the first span of each kind in the current room entry,
    // so these lookups must name the first NPC and first item in Intake Bay.
    const actorName =
      actors.find((entry) => entry.id === 'npc-the-ai')?.displayName ?? '';
    const itemName =
      items.find((entry) => entry.id === 'item-assistance-lyrics-sheet')
        ?.name ?? '';
    expect(actorName, 'generated actor name').not.toBe('');
    expect(itemName, 'generated item name').not.toBe('');
    // The first NPC marker opens the room description, so formatEvent()
    // sentence-capitalises the visible name; the item marker stays mid-sentence.
    const renderedActorName = actorName.replace(/^./u, (letter) =>
      letter.toUpperCase(),
    );

    const light = await entityMarkerStyles(page);
    expect(light.map((style) => style.kind)).toEqual(['npc', 'item']);
    for (const style of light) {
      expect(style.className).toBe(`entity-${style.kind}`);
      expect(style.hasStyleAttribute, 'no content-derived style').toBe(false);
      expect(style.childCount, 'the name is a text node').toBe(0);
      expect(style.colour).toBe('rgb(26, 79, 138)');
      expect(style.fontStyle).toBe('italic');
      expect(style.line).toBe('none');
      expect(style.background).toBe('rgba(0, 0, 0, 0)');
    }
    expect(light.find((style) => style.kind === 'npc')?.weight).toBe('700');
    expect(light.find((style) => style.kind === 'item')?.weight).toBe('400');
    expect(light.find((style) => style.kind === 'npc')?.text).toBe(
      renderedActorName,
    );
    expect(light.find((style) => style.kind === 'item')?.text).toBe(itemName);

    await page.getByRole('button', { name: 'Dark mode' }).click();
    const dark = await entityMarkerStyles(page);
    expect(dark.map((style) => style.kind)).toEqual(['npc', 'item']);
    for (const style of dark) {
      expect(style.colour).toBe('rgb(79, 240, 255)');
      expect(style.fontStyle).toBe('italic');
    }
    const darkNpc = dark.find((style) => style.kind === 'npc');
    const darkItem = dark.find((style) => style.kind === 'item');
    expect(darkNpc?.weight).toBe('700');
    expect(darkNpc?.line).toContain('underline');
    expect(darkItem?.weight).toBe('400');
    expect(darkItem?.line).toBe('none');

    const transcriptText =
      (await page.locator('.output-log').textContent()) ?? '';
    expect(transcriptText).not.toContain('${npc:');
    expect(transcriptText).not.toContain('${item:');
  });
});
