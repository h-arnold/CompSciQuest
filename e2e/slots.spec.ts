// Slots panel browser contracts for the confirmed manual and auto flows.
// Matrix: E2E-01, E2E-02, E2E-03. E2E-04 has no confirmed bug to pin.
// Copy comes from application-and-ui.md §4.1. Slot keys and cursor behaviour
// come from storage-schema.md §2, §10, §11 and §12.
import { expect, test, type Page } from 'playwright/test';
import { CURSOR_KEY, SAVE_KEY, slotKey } from '../src/application/SaveManager';
import {
  readStorage,
  scorePanel,
  seedStorage,
  selectSavesTab,
  slotRow,
  START_AREA_NAME,
  START_POSITION,
  START_ROOM_TITLE,
  startNewGame,
  submit,
  waitForLine,
  watchConsole,
} from './helpers';

const savedSlot = (slot: number): string => `Game saved to slot ${slot}.`;
const loadedSlot = (slot: number): string => `Game loaded from slot ${slot}.`;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

interface PositionDto {
  readonly worldId: string;
  readonly areaId: string;
  readonly roomId: string;
}

interface SlotEnvelope {
  readonly version: number;
  readonly savedAt: string;
  readonly state: {
    readonly turn: number;
    readonly player: { readonly position: PositionDto };
  };
}

const noConsoleErrors: () => readonly string[] = () => [];

async function readJson<T>(page: Page, key: string): Promise<T> {
  const raw = await readStorage(page, key);
  expect(raw, `${key} holds stored JSON`).not.toBeNull();
  return JSON.parse(raw as string) as T;
}

test.describe('slots panel', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('E2E-01 — typed save 3 then load 3 survives a reload', async ({
    page,
  }) => {
    await startNewGame(page);
    await selectSavesTab(page);

    await submit(page, 'save 3');
    await waitForLine(page, savedSlot(3));
    const row = slotRow(page, 'manual', 3);
    await expect(row).toContainText('Manual slot 3: valid');
    await expect(row).toContainText('Saved at:');
    await expect(row).toContainText('Position:');
    await expect(row).toContainText('Turn:');

    const slot = await readJson<SlotEnvelope>(page, slotKey('manual', 3));
    expect(slot.version).toBe(1);
    expect(slot.savedAt).toMatch(ISO);
    expect(slot.state.turn).toBe(0);
    expect(slot.state.player.position).toEqual(START_POSITION);

    await submit(page, 'load 3');
    await waitForLine(page, loadedSlot(3));

    await page.goto('./');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.locator('.workspace')).toBeVisible();
    await selectSavesTab(page);

    const liveBeforeLoad = await readStorage(page, SAVE_KEY);
    await submit(page, 'load 3');
    await waitForLine(page, loadedSlot(3));

    // A slot load rebinds state and writes no key (§4.1, §11).
    expect(await readStorage(page, SAVE_KEY)).toBe(liveBeforeLoad);
    await expect(page.locator('.output-log h2').last()).toHaveText(
      START_ROOM_TITLE,
    );
    await expect(slotRow(page, 'manual', 3)).toContainText(
      `Saved at: ${slot.savedAt}`,
    );
  });

  test('E2E-02 — slot 1 restores its snapshot while the live save keeps the later state', async ({
    page,
  }) => {
    await startNewGame(page);
    await selectSavesTab(page);

    await submit(page, 'save 1');
    await waitForLine(page, savedSlot(1));
    await expect(slotRow(page, 'manual', 1)).toContainText(
      'Manual slot 1: valid',
    );
    const slot = await readJson<SlotEnvelope>(page, slotKey('manual', 1));
    expect(slot.state.turn).toBe(0);
    expect(slot.state.player.position).toEqual(START_POSITION);

    // The confirmed un-gated exit from the authored start room advances the
    // turn and moves to another area, changing both live state and live save.
    await submit(page, 'east');
    await waitForLine(page, 'The Network Hub');
    const later = await readJson<SlotEnvelope>(page, SAVE_KEY);
    expect(later.state.turn).toBe(1);
    expect(later.state.player.position.areaId).not.toBe(START_POSITION.areaId);
    const liveLater = await readStorage(page, SAVE_KEY);

    await submit(page, 'load 1');
    await waitForLine(page, loadedSlot(1));

    expect(await readStorage(page, SAVE_KEY)).toBe(liveLater);
    await expect(page.locator('.output-log h2').last()).toHaveText(
      START_ROOM_TITLE,
    );
    await expect(scorePanel(page)).toContainText(START_AREA_NAME);
  });

  test('E2E-03 — six area arrivals rotate the auto bank back to row 1', async ({
    page,
  }) => {
    await startNewGame(page);
    await selectSavesTab(page);
    for (let slot = 1; slot <= 5; slot += 1) {
      await expect(slotRow(page, 'auto', slot)).toContainText(
        `Auto slot ${slot}: empty`,
      );
    }

    // Alternating between arrival, the hub and the ward gives five area
    // arrivals. Room moves inside one area are deliberately not replayed.
    for (const direction of ['east', 'south', 'north', 'south', 'north']) {
      await submit(page, direction);
    }
    await expect(slotRow(page, 'auto', 5)).toContainText('Auto slot 5: valid');
    for (let slot = 1; slot <= 5; slot += 1) {
      await expect(slotRow(page, 'auto', slot)).toContainText(
        `Auto slot ${slot}: valid`,
      );
    }

    const before = await Promise.all(
      [1, 2, 3, 4, 5].map((slot) => readStorage(page, slotKey('auto', slot))),
    );
    expect(await readStorage(page, CURSOR_KEY)).toBe('1');
    const first = JSON.parse(before[0] as string) as SlotEnvelope;

    await submit(page, 'south');
    await expect(slotRow(page, 'auto', 1)).toContainText('Auto slot 1: valid');

    const after = await Promise.all(
      [1, 2, 3, 4, 5].map((slot) => readStorage(page, slotKey('auto', slot))),
    );
    const rotated = JSON.parse(after[0] as string) as SlotEnvelope;
    expect(rotated.savedAt).not.toBe(first.savedAt);
    expect(rotated.state.player.position).not.toEqual(
      first.state.player.position,
    );
    for (let index = 1; index < 5; index += 1) {
      expect(after[index]).toBe(before[index]);
    }
    expect(await readStorage(page, CURSOR_KEY)).toBe('2');
  });
});
