// Browser checks for the committed, generated authored content bundle.
// The shared Playwright config owns test-time server startup and baseURL.
// No YAML is fetched at runtime: the catalogues are TS modules.
import { readFile } from 'node:fs/promises';
import { selectSavesTab } from './helpers';
import { expect, test, type Page } from 'playwright/test';
import type { ConditionalText } from '../src/content/ConditionalText';
import { actors } from '../src/content/authored/actors';
import { areas } from '../src/content/authored/areas';
import { items } from '../src/content/authored/items';
import { rooms } from '../src/content/authored/rooms';
import { worlds } from '../src/content/authored/worlds';

// Canonical storage keys from docs/developer/storage-schema.md §2 and §9.
const SAVE_KEY = 'compsciquest:save:v1';
const QUARANTINE_KEY = 'compsciquest:save:v1:corrupt';

const world = worlds[0];
// The boot area is the world's startAreaId (walkthrough.md §2), not areas[0].
const area = areas.find((entry) => entry.id === world?.startAreaId);
const startRoom = rooms.find((room) => room.id === area?.startRoomId);
if (startRoom === undefined) throw new Error('Generated start room is missing');

const START_POSITION = {
  worldId: world?.id,
  areaId: area?.id,
  roomId: startRoom.id,
};

async function clearStorage(page: Page): Promise<void> {
  await page.addInitScript(
    ({ saveKey, quarantineKey }) => {
      localStorage.removeItem(saveKey);
      localStorage.removeItem(quarantineKey);
    },
    { saveKey: SAVE_KEY, quarantineKey: QUARANTINE_KEY },
  );
}

async function enterGeneratedGame(page: Page): Promise<void> {
  await page.goto('./');
  await page.getByRole('button', { name: 'New Game' }).click();
  await expect(page.locator('.workspace')).toBeVisible();
}

async function transcript(page: Page): Promise<string[]> {
  return page.locator('.output-log > div').allTextContents();
}

async function submitCommand(page: Page, raw: string): Promise<void> {
  const input = page.getByRole('textbox', { name: 'Command' });
  await input.fill(raw);
  await input.press('Enter');
}

const AUTHOR_MARKER = /\$\{(npc|item):([^}]*)\}/gu;
const SENTENCE_END = /[.!?]\s+$/u;

function capitaliseFirst(text: string): string {
  const first = text[0];
  return first === undefined ? text : `${first.toUpperCase()}${text.slice(1)}`;
}

// Mirror formatEvent()'s visibleName(): actor displayName then first alias,
// item name. The catalogues are generated, so no visible name is invented here.
function visibleName(kind: string, id: string): string | undefined {
  if (kind === 'npc') {
    const actor = actors.find((entry) => entry.id === id);
    const name = actor?.displayName ?? actor?.aliases[0]?.name;
    return name === undefined || name === '' ? undefined : name;
  }
  const name = items.find((entry) => entry.id === id)?.name;
  return name === undefined || name === '' ? undefined : name;
}

// Entity markers resolve to canonical names before the Markdown lexer runs.
// Capitalisation applies at offset zero or after sentence-ending punctuation
// and whitespace, exactly as in formatEvent(). Unresolved markers stay literal.
function resolveMarkers(description: string): string {
  return description.replaceAll(
    AUTHOR_MARKER,
    (marker: string, kind: string, id: string, offset: number): string => {
      const name = visibleName(kind, id);
      if (name === undefined) return marker;
      const isSentenceStart =
        offset === 0 || SENTENCE_END.test(description.slice(0, offset));
      return isSentenceStart ? capitaliseFirst(name) : name;
    },
  );
}

// The DOM-only renderer consumes emphasis markers and inline-code backticks,
// turns list lines into list items and concatenates paragraph nodes without a
// separator, so derive the expected transcript text from the authored
// description in the same way before comparing. A conditional-text block
// contributes its default, as in the Vitest readers.
function renderedDescription(description: ConditionalText): string {
  const text =
    typeof description === 'string' ? description : description.default;
  return resolveMarkers(text)
    .replaceAll(/\*{1,3}|`/gu, '')
    .split(/\n{2,}/u)
    .map((block) => {
      const lines = block
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line !== '');
      // A Markdown list renders one <li> per line, and textContent concatenates
      // the items with no separator.
      const isList =
        lines.length > 0 && lines.every((line) => line.startsWith('- '));
      return isList
        ? lines.map((line) => line.slice(2).trim()).join('')
        : lines.join(' ');
    })
    .join('');
}

test.describe('generated zone-1 content', () => {
  let yamlRequests: string[] = [];
  let consoleErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    yamlRequests = [];
    consoleErrors = [];
    page.on('request', (request) => {
      // The compiled site must never ask the network for a YAML source card.
      if (/\.ya?ml(?:$|\?)/iu.test(request.url())) {
        yamlRequests.push(request.url());
      }
    });
    page.on('console', (message) => {
      // A missing favicon is a static-asset concern owned by the UI slice; it is
      // reported separately and is not caused by the content toolchain.
      if (
        message.type() !== 'error' ||
        message.location().url.includes('favicon.ico')
      ) {
        return;
      }
      consoleErrors.push(`${message.text()} @ ${message.location().url}`);
    });
    page.on('pageerror', (error) => {
      consoleErrors.push(String(error));
    });
    await clearStorage(page);
  });

  test.afterEach(() => {
    expect(yamlRequests, 'no YAML or YML request').toEqual([]);
    expect(consoleErrors, 'no application console error').toEqual([]);
  });

  test('E2E-CONTENT-01 — committed generated bundle defines the world start position and start room', async () => {
    // The counts are deliberately not pinned: a generated catalogue may grow
    // without changing the boot contract this spec verifies.
    expect(world?.id).toBe('world-wjec-gcse-computer-science-2025-spec');
    expect(world?.startAreaId).toBe('area-entry-interface');
    expect(area?.id).toBe('area-entry-interface');
    expect(area?.startRoomId).toBe('room-arrival');
    expect(area?.lives).toBe(3);
    expect(rooms.some((room) => room.id === 'room-stub-start')).toBe(false);
    expect(startRoom.title).toBe('The Arrival Bay');
  });

  test('E2E-CONTENT-02 — boot and the first game view use the bundled generated text', async ({
    page,
  }) => {
    await page.goto('./');
    await expect(page.locator('.title-overlay h1')).toHaveText('CompSciQuest');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'New Game' })).toBeEnabled();

    await page.getByRole('button', { name: 'New Game' }).click();
    await expect(page.locator('.workspace')).toBeVisible();
    const output = (await page.locator('.output-log').textContent()) ?? '';
    const lines = await transcript(page);
    expect(lines).toContain(startRoom.title);
    expect(output).toContain(renderedDescription(startRoom.description));
    expect(output).toContain('Exits:');
    // Authored arrival prose, not a stub string. The opening sentence is
    // derived from the generated card, because the full rendered description
    // is already asserted above and a pinned phrase would go stale whenever
    // the prose is regenerated.
    const [arrivalOpening = ''] = renderedDescription(
      startRoom.description,
    ).split('. ', 2);
    expect(arrivalOpening).not.toBe('');
    expect(output).toContain(arrivalOpening);
    await expect(page.locator('.score-panel')).toContainText('Total score: 0');
    await expect(page.locator('.score-panel')).toContainText('Lives: 3');
    await expect(page.locator('.score-panel')).toContainText(
      'Rooms visited: 1 / 1',
    );
    expect(yamlRequests).toEqual([]);
  });

  test('E2E-CONTENT-03 — a command is echoed, advances the turn and keeps the generated view', async ({
    page,
  }) => {
    await enterGeneratedGame(page);

    await submitCommand(page, 'look');
    expect(await transcript(page)).toContain('> look');
    expect((await page.locator('.output-log').textContent()) ?? '').toContain(
      renderedDescription(startRoom.description),
    );

    await selectSavesTab(page);
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    const raw = await page.evaluate(
      (key) => localStorage.getItem(key),
      SAVE_KEY,
    );
    expect(raw).not.toBeNull();
    const envelope = JSON.parse(raw as string) as {
      state: { turn: number };
    };
    expect(envelope.state.turn).toBe(1);
    await expect(page.locator('.score-panel')).toContainText('Total score: 0');
    await expect(page.locator('.score-panel')).toContainText('Lives: 3');
  });

  test('E2E-CONTENT-04 — export carries the generated start position and import restores it', async ({
    page,
  }) => {
    await enterGeneratedGame(page);

    const pending = page.waitForEvent('download');
    await selectSavesTab(page);
    await page.getByRole('button', { name: 'Download', exact: true }).click();
    const download = await pending;
    const path = await download.path();
    expect(path, 'download has a local path').not.toBeNull();
    const text = await readFile(path as string, 'utf8');
    const envelope = JSON.parse(text) as {
      version: number;
      savedAt: string;
      state: {
        turn: number;
        player: { position: typeof START_POSITION; lives: number };
      };
    };
    expect(envelope.version).toBe(1);
    expect(envelope.savedAt).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/u);
    expect(envelope.state.turn).toBe(0);
    expect(envelope.state.player.lives).toBe(3);
    expect(envelope.state.player.position).toEqual(START_POSITION);

    const chooser = page.waitForEvent('filechooser');
    await selectSavesTab(page);
    await page.getByRole('button', { name: 'Import', exact: true }).click();
    const fileChooser = await chooser;
    await fileChooser.setFiles({
      name: 'generated-save.json',
      mimeType: 'application/json',
      buffer: Buffer.from(text),
    });
    await expect(page.locator('.save-status')).toHaveText('Game imported.');
    expect(await transcript(page)).toContain('Game imported.');
    const restored = (await page.locator('.output-log').textContent()) ?? '';
    expect(restored).toContain(startRoom.title);
    expect(restored).toContain(renderedDescription(startRoom.description));
    await expect(page.locator('.score-panel')).toContainText('Total score: 0');
    await expect(page.locator('.score-panel')).toContainText('Lives: 3');
  });

  test('E2E-CONTENT-05 — entity spans stay in room descriptions, not echoes or ordinary output', async ({
    page,
  }) => {
    await enterGeneratedGame(page);
    await submitCommand(page, 'look');

    const echo = await page.evaluate(() => {
      const log = document.querySelector('.output-log');
      if (!(log instanceof HTMLElement)) {
        throw new TypeError('missing transcript log');
      }
      const node = [...log.children].find(
        (child) => child.textContent === '> look',
      );
      if (!(node instanceof HTMLElement)) {
        throw new TypeError('missing plain command echo');
      }
      return {
        text: node.textContent,
        childElements: node.childElementCount,
        entitySpans: node.querySelectorAll('.entity-npc, .entity-item').length,
      };
    });
    expect(echo).toEqual({
      text: '> look',
      childElements: 0,
      entitySpans: 0,
    });

    await submitCommand(page, 'south');
    await expect(page.locator('.output-log h2').last()).toHaveText(
      'Intake Bay',
    );
    const entitySpans = '.output-log .entity-npc, .output-log .entity-item';
    const inRoom = await page.locator(entitySpans).count();
    expect(inRoom, 'the room description carries entity spans').toBeGreaterThan(
      0,
    );

    const lyricsSheet = items.find(
      (entry) => entry.id === 'item-assistance-lyrics-sheet',
    );
    if (lyricsSheet === undefined) {
      throw new Error('Generated lyrics sheet is missing');
    }
    await submitCommand(page, `examine ${lyricsSheet.name}`);
    await expect(page.locator('.output-log')).toContainText(
      renderedDescription(lyricsSheet.description),
    );
    await submitCommand(page, 'hint');
    await expect(page.locator('.output-log')).toContainText(
      'If the ward is complete',
    );
    expect(
      await page.locator(entitySpans).count(),
      'ordinary output adds no entity span',
    ).toBe(inRoom);

    const output = (await page.locator('.output-log').textContent()) ?? '';
    expect(output).not.toContain('${npc:');
    expect(output).not.toContain('${item:');
  });
});
