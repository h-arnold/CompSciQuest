// Browser coverage for ENG11-SIDEBAR-STATE-01.
// The sidebar renders only the area matching GameViewData.position, with that
// area's reconciled totals; title/status lines remain and citations
// never appear. Playwright's configured baseURL is used by default; CSQ_E2E_URL
// may point a local repro at another server.
import { expect, test, type Page } from 'playwright/test';
import { QUARANTINE_KEY, SAVE_KEY } from '../src/application/SaveManager';
import { areas } from '../src/content/authored/areas';
import { specTopics } from '../src/content/authored/spec-topics';
import { worlds } from '../src/content/authored/worlds';
import { makeSave } from './helpers';

const csqUrl = process.env['CSQ_E2E_URL'];
if (csqUrl !== undefined) test.use({ baseURL: csqUrl });

const worldId = worlds[0]?.id;
if (worldId === undefined) throw new Error('No authored world');

const SHOTS = '.opencode/scratchpad/slices/sidebar-state/screenshots';

function authoredArea(areaId: string) {
  const area = areas.find((candidate) => candidate.id === areaId);
  if (area === undefined) throw new Error(`Unknown authored area ${areaId}`);
  return area;
}

function areaHeaders(): string[] {
  return areas.map((area) => `Area: ${area.name}`);
}

function headerFor(areaId: string): string {
  const area = authoredArea(areaId);
  return `Area: ${area.name}`;
}

// Restore refreshes each progress row's maxScore from the bundle: the sum of
// maxScore over the spec topics mapped to the area (SaveManager restore,
// storage-schema §7). Derive the expectation the same way instead of pinning
// a budget that authored content can change.
function authoredAreaMaxScore(areaId: string): number {
  const area = authoredArea(areaId);
  return specTopics
    .filter((topic) =>
      topic.roomIds.some((roomId) => area.roomIds.includes(roomId)),
    )
    .reduce((sum, topic) => sum + topic.maxScore, 0);
}

function consoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => {
    errors.push(String(error));
  });
  return errors;
}

async function panelLines(page: Page): Promise<string[]> {
  return page.locator('.score-panel-details > div').allTextContents();
}

// Exactly one area card: the current one. No stale card, no stale per-area
// totals, and headline score/lives are the current view-data values.
// Every accepted crossing now visits one room and keeps the area's three
// lives, so those two view-data values are fixed by the authored topology.
const CURRENT_VISITED = 1;
const CURRENT_LIVES = 3;

async function expectCurrentCard(
  page: Page,
  areaId: string,
  earned: number,
  max: number,
  rooms: number,
  headlineScore: number,
): Promise<void> {
  const lines = await panelLines(page);
  const headers = areaHeaders();
  const shown = lines.filter((line) => headers.includes(line));
  expect(shown).toEqual([headerFor(areaId)]);
  expect(lines[0]).toBe(`Total score: ${headlineScore}`);
  expect(lines[1]).toBe(`Lives: ${CURRENT_LIVES}`);
  expect(
    lines.filter((line) => line === `Area score: ${earned} / ${max}`),
  ).toHaveLength(1);
  expect(lines.filter((line) => line.startsWith('Rooms visited:'))).toEqual([
    `Rooms visited: ${CURRENT_VISITED} / ${rooms}`,
  ]);
  for (const other of areas) {
    if (other.id === areaId) continue;
    expect(lines.some((line) => line.endsWith(`: ${other.name}`))).toBe(false);
  }
}

function noCitation(text: string): void {
  expect(text).not.toMatch(/wjec-unit1\.md/iu);
  expect(text).not.toMatch(/\bL\d{2,}\b/u);
  expect(text).not.toMatch(/\b1\.\d\.\d\b/u);
}

async function submit(page: Page, raw: string): Promise<void> {
  const command = page.getByRole('textbox', { name: 'Command' });
  await command.fill(raw);
  await command.press('Enter');
  await expect(
    page.locator('.output-log > div', { hasText: `> ${raw}` }).last(),
  ).toBeVisible();
}

// Progress rows for six areas in one valid v1 save; only the current renders.
// Scores/totals are deliberately distinct so a stale card cannot pass by
// coincidence with the current card.
const PROGRESS = [
  {
    areaId: 'area-entry-interface',
    roomIds: ['room-arrival'],
    earnedScore: 0,
    maxScore: 0,
    completedTopics: [],
  },
  {
    areaId: 'area-network-hub',
    roomIds: ['room-network-hub'],
    earnedScore: 0,
    maxScore: 0,
    completedTopics: [],
  },
  {
    areaId: 'area-1-2-1-data-representation',
    // Group 4: the retired teaching rooms are now the Relay Tower gallery and hall.
    roomIds: ['room-switch-gallery', 'room-relay-hall'],
    earnedScore: 2,
    maxScore: 24,
    completedTopics: ['data-types'],
  },
  {
    areaId: 'area-1-4-concourse',
    roomIds: ['room-1-4-concourse'],
    earnedScore: 0,
    maxScore: 0,
    completedTopics: [],
  },
  {
    areaId: 'area-1-6-concourse',
    roomIds: ['room-1-6-concourse'],
    earnedScore: 0,
    maxScore: 0,
    completedTopics: [],
  },
  {
    areaId: 'area-1-6-logical-operators',
    roomIds: ['room-entrance-hall'],
    earnedScore: 5,
    // Bundle budget is 20 today; restore refreshes this input from the
    // bundle regardless, and expectations below derive it the same way.
    maxScore: 20,
    completedTopics: ['logical-operators'],
  },
] as const;

const TOTAL_SCORE = PROGRESS.reduce((sum, row) => sum + row.earnedScore, 0);

function saveWithCurrentArea(areaId: string, roomId: string): string {
  return JSON.stringify({
    version: 1,
    savedAt: '2026-11-26T12:00:00.000Z',
    state: {
      player: {
        position: { worldId, areaId, roomId },
        inventory: [],
        lives: 3,
      },
      rooms: Object.fromEntries(
        PROGRESS.flatMap((row) =>
          row.roomIds.map((id) => [id, { inventory: [] }]),
        ),
      ),
      npcs: {},
      hazards: {},
      puzzles: {},
      hints: {},
      quiz: { questionIds: [], index: 0, correctCount: 0, answers: [] },
      quizAttempts: {},
      flags: {},
      progress: PROGRESS.map((row) => ({
        worldId,
        areaId: row.areaId,
        visitedRooms: [...row.roomIds],
        completedTopics: [...row.completedTopics],
        earnedScore: row.earnedScore,
        maxScore: row.maxScore,
      })),
      turn: 12,
      status: 'playing',
      schedule: [],
      rngSeed: 1,
      counters: {},
    },
  });
}

async function seed(page: Page, save?: string): Promise<void> {
  await page.addInitScript(
    ({ saveKey, quarantineKey, seeded }) => {
      localStorage.removeItem(saveKey);
      localStorage.removeItem(quarantineKey);
      if (seeded !== undefined) localStorage.setItem(saveKey, seeded);
    },
    { saveKey: SAVE_KEY, quarantineKey: QUARANTINE_KEY, seeded: save },
  );
}

test('ENG11-SIDEBAR-STATE-01: a multi-area save renders one current card with reconciled totals', async ({
  page,
}) => {
  const errors = consoleErrors(page);
  await seed(
    page,
    saveWithCurrentArea('area-1-6-logical-operators', 'room-entrance-hall'),
  );
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.workspace')).toBeVisible();

  const boole = authoredArea('area-1-6-logical-operators');
  await expectCurrentCard(
    page,
    boole.id,
    5,
    authoredAreaMaxScore(boole.id),
    boole.roomIds.length,
    TOTAL_SCORE,
  );
  const topic = specTopics.find(
    (candidate) => candidate.id === 'logical-operators',
  );
  expect(topic).toBeDefined();
  const lines = await panelLines(page);
  expect(lines).toContain(`${topic?.title}: ${topic?.status}`);
  expect(topic?.specReference.length).toBeGreaterThan(0);
  const text = lines.join('\n');
  expect(text).not.toContain(topic?.specReference ?? 'impossible-citation');
  noCitation(text);
  await page.screenshot({ path: `${SHOTS}/17-spec-one-current-card.png` });

  // Moving area replaces the card; old rows must not linger in the sidebar.
  await submit(page, 'south');
  await expectCurrentCard(page, 'area-1-6-concourse', 0, 0, 1, TOTAL_SCORE);
  await page.screenshot({ path: `${SHOTS}/18-spec-after-moving-area.png` });

  await submit(page, 'north');
  await expectCurrentCard(
    page,
    boole.id,
    5,
    authoredAreaMaxScore(boole.id),
    boole.roomIds.length,
    TOTAL_SCORE,
  );
  expect(errors).toEqual([]);
});

test('ENG11-SIDEBAR-STATE-01: ordinary play across five areas keeps only the current card', async ({
  page,
}) => {
  const errors = consoleErrors(page);
  // The accepted hub card gates its east and north teaching sockets on the
  // ward calibration mark. Seed that one precondition in a valid v1 save so
  // the ordinary four-area command sequence below can still be exercised.
  await seed(page, makeSave({ flags: { 'tutorial-complete': true } }));
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.workspace')).toBeVisible();

  const arrival = authoredArea('area-entry-interface');
  await expectCurrentCard(page, arrival.id, 0, 0, arrival.roomIds.length, 0);

  await submit(page, 'east');
  const hub = authoredArea('area-network-hub');
  await expectCurrentCard(page, hub.id, 0, 0, hub.roomIds.length, 0);

  await submit(page, 'east');
  const dome = authoredArea('area-1-2-concourse');
  // The hub's east socket opens into the Lexicon Dome, which is its own area.
  await expectCurrentCard(page, dome.id, 0, 0, dome.roomIds.length, 0);

  await submit(page, 'east');
  const switchyard = authoredArea('area-1-2-1-data-representation');
  // Group 9: hub east is gated only on tutorial-complete and costs no life.
  // Only the dock is visited because no hazard displaces the player.
  await expectCurrentCard(
    page,
    switchyard.id,
    0,
    authoredAreaMaxScore(switchyard.id),
    switchyard.roomIds.length,
    0,
  );

  await submit(page, 'west');
  await expectCurrentCard(page, dome.id, 0, 0, dome.roomIds.length, 0);
  await submit(page, 'west');
  // No lives were lost on this walk, and crossing into the hub restores
  // none: lives restore on area completion only (§3.2, issue-62).
  await expectCurrentCard(page, hub.id, 0, 0, hub.roomIds.length, 0);

  await submit(page, 'north');
  const concourse = authoredArea('area-1-4-concourse');
  await expectCurrentCard(
    page,
    concourse.id,
    0,
    0,
    concourse.roomIds.length,
    0,
  );

  // Four previous areas have progress rows now; none may produce a card.
  await submit(page, 'save');
  const raw = await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY);
  expect(raw).not.toBeNull();
  // The persisted DTO deliberately omits the derived score; the view-data
  // headline is the sum of the saved progress rows (GameState.ts L36–41).
  const state = (
    JSON.parse(raw ?? '{}') as {
      state: {
        player: { lives: number };
        progress: readonly { earnedScore: number }[];
      };
    }
  ).state;
  const derivedScore = state.progress.reduce(
    (sum, row) => sum + row.earnedScore,
    0,
  );
  const lines = await panelLines(page);
  expect(lines[0]).toBe(`Total score: ${derivedScore}`);
  expect(lines[1]).toBe(`Lives: ${state.player.lives}`);
  noCitation(lines.join('\n'));
  expect(errors).toEqual([]);
});
