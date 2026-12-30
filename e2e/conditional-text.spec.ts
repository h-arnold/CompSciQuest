// Durable E2E pins for the conditional-text mechanism, the authored Boole
// variant sequence, and one regression per fixed W7 playtest bug.
// Matrix: CT-E2E-01, CT-E2E-02, CT-E2E-03 (a)-(h). Routes follow the proved
// browser QA route (.opencode/scratchpad/slices/feature-32/browser-qa-report.md)
// and the W7 report. Every case runs in a fresh context, so telegraphed
// hazards are avoided by muffling the bell before any ring; the Back Stairs
// entry in CT-E2E-02 is protected by carrying the valve key (the hazard's
// condition excludes a key carrier), and the wheel command follows a `look`.
// Assertions are outcome markers on the latest reply only, never
// whole-transcript pins.
import { expect, test, type Page } from 'playwright/test';
import { SAVE_KEY } from '../src/application/SaveManager';
import { areas } from '../src/content/authored/areas';
import {
  expectWorkspace,
  linesSince,
  readStorage,
  SAVED_AT,
  seedStorage,
  startNewGame,
  submit,
  transcriptCount,
  waitForLine,
  watchConsole,
} from './helpers';

const SERVANTS_HALL = "The Servants' Hall";
const MAIN_HALL = 'The Main Hall';
const STUDY = 'The Study';
const PANTRY = 'The Pantry';
const BACK_STAIRS = 'The Back Stairs';
const NOTATION_CABINET = 'The Notation Cabinet';
const PROMPT_PRESS = 'The Prompt Press';
const STUDY_ROOM_ID = 'room-boole-study';
const BOOLE_AREA_ID = 'area-1-6-logical-operators';
const SIGIL_IDS = [
  'item-sigil-dot',
  'item-sigil-plus',
  'item-sigil-negation',
  'item-sigil-xor',
] as const;
const UNKNOWN_REPLY =
  'Nothing here answers to that. Have a look around, or type help for the controls.';

interface LiveState {
  player: {
    position: { worldId: string; areaId: string; roomId: string };
    inventory: string[];
    lives: number;
  };
  rooms: Record<string, { inventory: string[] }>;
  npcs: Record<string, { inventory?: string[] }>;
  flags: Record<string, boolean>;
  progress: Array<{
    worldId: string;
    areaId: string;
    visitedRooms: string[];
    completedTopics: string[];
    earnedScore: number;
    maxScore: number;
  }>;
}

// Submit one ordinary command and return the transcript offset it started at,
// so the caller can assert on that command's latest reply only.
async function act(page: Page, raw: string): Promise<number> {
  const before = await transcriptCount(page);
  await submit(page, raw);
  return before;
}

// Join the lines produced by one command (echo line first), waiting until the
// primary marker has rendered so a fast read cannot race the turn.
async function replySince(
  page: Page,
  before: number,
  marker: string,
): Promise<string> {
  let text = '';
  await expect
    .poll(async () => {
      const lines = await linesSince(page, before);
      text = lines.join('\n');
      return text;
    })
    .toContain(marker);
  return text;
}

async function expectReply(
  page: Page,
  before: number,
  raw: string,
  marker: string,
  absent: readonly string[] = [],
): Promise<string> {
  const text = await replySince(page, before, marker);
  const lines = await linesSince(page, before);
  expect(lines[0], 'command echo').toBe(`> ${raw}`);
  for (const forbidden of absent) {
    expect(text, `reply must not contain: ${forbidden}`).not.toContain(
      forbidden,
    );
  }
  return text;
}

// Proved ordinary route from New Game: east, in, north, down.
async function startInServantsHall(page: Page): Promise<void> {
  await startNewGame(page);
  await submit(page, 'east');
  await submit(page, 'in');
  await submit(page, 'north');
  await waitForLine(page, MAIN_HALL);
  await submit(page, 'down');
  await waitForLine(page, SERVANTS_HALL);
}

async function startInPantry(page: Page): Promise<void> {
  await startInServantsHall(page);
  await submit(page, 'east');
  await waitForLine(page, PANTRY);
}

async function startInStudy(page: Page): Promise<void> {
  await startInServantsHall(page);
  await submit(page, 'north');
  await waitForLine(page, MAIN_HALL);
  await submit(page, 'north');
  await waitForLine(page, STUDY);
}

// CT-E2E-03 (h) fixture: the Prompt Press is reached with the four sigils
// through the Notation Cabinet, with the five records still incomplete. The
// sigils are carried in a crafted valid save built by editing the live New
// Game state (the seedFromLiveSave pattern in relay-tower-browser.spec.ts);
// the movement north through the cabinet stays on ordinary commands.
async function startInStudyWithSigils(page: Page): Promise<void> {
  const area = areas.find((entry) => entry.id === BOOLE_AREA_ID);
  if (area === undefined || !area.roomIds.includes(STUDY_ROOM_ID)) {
    throw new Error(`Authored Boole area lacks ${STUDY_ROOM_ID}`);
  }
  await startNewGame(page);
  await submit(page, 'save');
  const raw = await readStorage(page, SAVE_KEY);
  if (raw === null) throw new Error('New Game did not write a live save');
  const { state } = JSON.parse(raw) as { state: LiveState };
  const worldId = state.player.position.worldId;
  state.player.position = {
    worldId,
    areaId: BOOLE_AREA_ID,
    roomId: STUDY_ROOM_ID,
  };
  state.player.inventory = [...SIGIL_IDS];
  state.player.lives = 3;
  state.flags = { ...state.flags, 'tutorial-complete': true };
  for (const room of Object.values(state.rooms)) {
    room.inventory = room.inventory.filter(
      (id) => !(SIGIL_IDS as readonly string[]).includes(id),
    );
  }
  for (const npc of Object.values(state.npcs)) {
    if (Array.isArray(npc.inventory)) {
      npc.inventory = npc.inventory.filter(
        (id) => !(SIGIL_IDS as readonly string[]).includes(id),
      );
    }
  }
  state.progress = [
    {
      worldId,
      areaId: BOOLE_AREA_ID,
      visitedRooms: [STUDY_ROOM_ID],
      completedTopics: [],
      earnedScore: 0,
      maxScore: 0,
    },
  ];
  await seedStorage(page, {
    save: JSON.stringify({ version: 1, savedAt: SAVED_AT, state }),
  });
  await page.goto('./');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expectWorkspace(page);
  await waitForLine(page, STUDY);
}

function noErrors(): readonly string[] {
  return [];
}

async function muffleBell(page: Page): Promise<void> {
  await submit(page, 'take tea towel');
  await submit(page, 'use tea towel on hand bell');
}

test.describe('Conditional text mechanism, Boole sequence and W7 regressions', () => {
  let errors: () => readonly string[] = noErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('CT-E2E-01 — one room transition and one item transition through ordinary commands', async ({
    page,
  }) => {
    await startInServantsHall(page);

    // Room variant, base side: the cold range on entry and on look.
    const coldLook = await act(page, 'look');
    await expectReply(page, coldLook, 'look', 'range gone cold', [
      'a blue flame burns beneath the kettle',
    ]);

    // Item base side via examine: the marker is unique to the bell
    // description body (absent from the echo and the useText lines), so the
    // poll waits for the examine reply body itself and this pins that
    // examine renders the description before muffling, not the muffled use
    // text. Variant selection is pinned by the muffled use below.
    const examined = await act(page, 'examine hand bell');
    await expectReply(
      page,
      examined,
      'examine hand bell',
      'scrap of red cloth thin enough',
      ['note is swallowed whole'],
    );

    await muffleBell(page);

    // Item variant, selected side: the muffled use text.
    const rung = await act(page, 'use hand bell');
    await expectReply(page, rung, 'use hand bell', 'note is swallowed whole');

    // Room variant, selected side: lighting one burner switches the prose.
    await submit(page, 'use left burner on kettle');
    const litLook = await act(page, 'look');
    await expectReply(
      page,
      litLook,
      'look',
      'a blue flame burns beneath the kettle',
      ['range gone cold'],
    );
  });

  test('CT-E2E-02 — authored Boole variant sequence end-to-end', async ({
    page,
  }) => {
    await startInServantsHall(page);

    // Cold servants' hall, then the bell muffled with the tea towel.
    const cold = await act(page, 'look');
    await expectReply(page, cold, 'look', 'range gone cold');
    await muffleBell(page);
    const rung = await act(page, 'ring bell');
    await expectReply(page, rung, 'ring bell', 'note is swallowed whole');

    // The towel lashed to the chute: the swallowed outcome stands alone.
    await submit(page, 'use tea towel on rubbish chute');
    const rungAgain = await act(page, 'use hand bell');
    await expectReply(
      page,
      rungAgain,
      'use hand bell',
      'note is swallowed whole',
      ['has been muffled with the tea towel'],
    );

    // Carried valve key is no longer placed in the room prose.
    await submit(page, 'take valve key');
    const servantsLook = await act(page, 'look');
    await expectReply(
      page,
      servantsLook,
      'look',
      "belong to the scrubbed table's morning order",
      ['hangs from a nail', 'hangs on a nail'],
    );

    // One burner lit: the room variant and OR's examine text.
    await submit(page, 'use left burner on kettle');
    const litLook = await act(page, 'look');
    await expectReply(
      page,
      litLook,
      'look',
      'a blue flame burns beneath the kettle',
      ['range gone cold'],
    );
    const orExamined = await act(page, 'examine OR');
    await expectReply(
      page,
      orExamined,
      'examine OR',
      'kettle sits beside her on the range',
      ['kettle is cold'],
    );

    // Pantry safe: opening the safe switches the safe description.
    await submit(page, 'east');
    await waitForLine(page, PANTRY);
    await submit(page, 'use lever A');
    await submit(page, 'use check plate');
    const safeExamined = await act(page, 'examine safe');
    await expectReply(
      page,
      safeExamined,
      'examine safe',
      'door swung out on its hinge',
    );

    // Back Stairs: hot entry, then cooled boiler and turned sign.
    await submit(page, 'west');
    await submit(page, 'up');
    await waitForLine(page, BACK_STAIRS);
    const hotLook = await act(page, 'look');
    await expectReply(page, hotLook, 'look', 'well into the red');
    await submit(page, 'use valve key on brass valve');
    await submit(page, 'use sign');
    const cooledLook = await act(page, 'look');
    await expectReply(
      page,
      cooledLook,
      'look',
      'has come down out of the red',
      ['well into the red'],
    );
    const cooledText = await replySince(
      page,
      cooledLook,
      'has come down out of the red',
    );
    expect(cooledText).toContain('sign shows CLOSED');

    // Study: the testimony sheet points at the operators.
    await submit(page, 'down');
    await waitForLine(page, SERVANTS_HALL);
    await submit(page, 'north');
    await waitForLine(page, MAIN_HALL);
    await submit(page, 'north');
    await waitForLine(page, STUDY);
    const sheet = await act(page, 'examine testimony sheet');
    await expectReply(
      page,
      sheet,
      'examine testimony sheet',
      'Take the black seal to the operators',
    );
  });

  test('CT-E2E-03 (a) F1 — ring bell after muffling gives the swallowed outcome, not a rejection', async ({
    page,
  }) => {
    await startInServantsHall(page);
    await muffleBell(page);
    const rung = await act(page, 'ring bell');
    await expectReply(page, rung, 'ring bell', 'note is swallowed whole', [
      UNKNOWN_REPLY,
      'Nothing here answers to that',
    ]);
  });

  test('CT-E2E-03 (b) F2 — bell rung after the towel is lashed to the chute reports only the swallowed outcome', async ({
    page,
  }) => {
    await startInServantsHall(page);
    await muffleBell(page);
    await submit(page, 'use tea towel on rubbish chute');
    const rung = await act(page, 'use hand bell');
    await expectReply(page, rung, 'use hand bell', 'note is swallowed whole', [
      'has been muffled with the tea towel',
    ]);
  });

  test('CT-E2E-03 (c) F3 — carried valve key is not placed by room prose in the Servants Hall or Main Hall', async ({
    page,
  }) => {
    await startInServantsHall(page);
    await submit(page, 'take valve key');
    const servantsLook = await act(page, 'look');
    await expectReply(
      page,
      servantsLook,
      'look',
      "belong to the scrubbed table's morning order",
      ['hangs from a nail', 'hangs on a nail'],
    );
    await submit(page, 'north');
    await waitForLine(page, MAIN_HALL);
    const hallLook = await act(page, 'look');
    await expectReply(page, hallLook, 'look', MAIN_HALL, [
      'hangs from a nail',
      'hangs on a nail',
    ]);
  });

  test('CT-E2E-03 (d) F4 — both burners lit: room wording stays true and claims no exactly-one burner', async ({
    page,
  }) => {
    await startInServantsHall(page);
    await submit(page, 'use left burner on kettle');
    await submit(page, 'use right burner on kettle');
    const looked = await act(page, 'look');
    await expectReply(
      page,
      looked,
      'look',
      'a blue flame burns beneath the kettle',
      ['One of the left burner and the right burner burns'],
    );
  });

  test('CT-E2E-03 (e) F5 — lit burner: examine OR no longer asserts a cold kettle', async ({
    page,
  }) => {
    await startInServantsHall(page);
    await submit(page, 'use left burner on kettle');
    const examined = await act(page, 'examine OR');
    await expectReply(
      page,
      examined,
      'examine OR',
      'kettle sits beside her on the range',
      ['kettle is cold'],
    );
  });

  test('CT-E2E-03 (f) F7 — pantry safe open: examine safe shows the open-door variant', async ({
    page,
  }) => {
    await startInPantry(page);
    await submit(page, 'use lever A');
    await submit(page, 'use check plate');
    const examined = await act(page, 'examine safe');
    await expectReply(
      page,
      examined,
      'examine safe',
      'door swung out on its hinge',
    );
  });

  test('CT-E2E-03 (g) F8 — testimony sheet directs the player to take the black seal to the operators', async ({
    page,
  }) => {
    await startInStudy(page);
    const examined = await act(page, 'examine testimony sheet');
    await expectReply(
      page,
      examined,
      'examine testimony sheet',
      'Take the black seal to the operators',
    );
  });

  test('CT-E2E-03 (h) F9 — early press gives the diagnostic refusal naming records, places and settings', async ({
    page,
  }) => {
    await startInStudyWithSigils(page);
    await submit(page, 'north');
    await waitForLine(page, NOTATION_CABINET);
    await submit(page, 'north');
    await waitForLine(page, PROMPT_PRESS);
    const pressed = await act(page, 'use press handle on prompt press');
    const refusal = await expectReply(
      page,
      pressed,
      'use press handle on prompt press',
      'Five household records hold the press shut',
    );
    expect(refusal).toContain('in the study for the testimony quiz');
    expect(refusal).toContain('check each record where it lives');
  });
});
