// Deterministic fixtures for the browser flows. Position and room records are
// derived from the committed authored catalogues so they pass
// SaveManager.validate()'s content-reference checks after C1 regeneration;
// items, NPCs, quizzes and spec topics stay empty. No real clock/random value.
import { expect, type Locator, type Page } from 'playwright/test';
import {
  QUARANTINE_KEY,
  SAVE_KEY,
  type SlotBank,
} from '../src/application/SaveManager';
import { areas } from '../src/content/authored/areas';
import { questions } from '../src/content/authored/questions';
import { quizzes } from '../src/content/authored/quizzes';
import { rooms } from '../src/content/authored/rooms';
import { worlds } from '../src/content/authored/worlds';

export const THEME_KEY = 'compsciquest:theme:v1';

export function slotRow(page: Page, bank: SlotBank, slot: number): Locator {
  const label = bank === 'manual' ? 'Manual' : 'Auto';
  return page
    .locator('.slots-row')
    .filter({ hasText: `${label} slot ${slot}:` })
    .first();
}

export const SAVED_AT = '2026-11-24T12:06:00.000Z';

export interface StateSeed {
  readonly position?: {
    readonly worldId: string;
    readonly areaId: string;
    readonly roomId: string;
  };
  readonly earnedScore?: number;
  readonly lives?: number;
  readonly status?: 'playing' | 'won' | 'lost';
  readonly turn?: number;
  readonly counters?: Readonly<Record<string, number>>;
  // Preconditions declared by accepted cards (for example the ward's
  // tutorial-complete gate on the hub's teaching sockets) are part of a valid
  // v1 save and must be seedable without weakening any browser assertion.
  readonly flags?: Readonly<Record<string, boolean>>;
}

export interface StorageSeed {
  readonly save?: string | null;
  readonly quarantine?: string | null;
}

function firstEntry<T>(entries: readonly T[], label: string): T {
  const entry = entries[0];
  if (entry === undefined)
    throw new Error(`Authored ${label} catalogue is empty`);
  return entry;
}

function requireById<T extends { id: string }>(
  entries: readonly T[],
  id: string,
  label: string,
): T {
  const found = entries.find((entry) => entry.id === id);
  if (found === undefined)
    throw new Error(`Authored ${label} '${id}' not found`);
  return found;
}

// Start location comes from the world's startAreaId and that area's
// startRoomId, resolved by ID rather than array position (walkthrough.md §2
// boot chain). The authored bundles are the only source of these IDs.
const authoredWorld = firstEntry(worlds, 'worlds');
const authoredArea = requireById(
  areas,
  authoredWorld.startAreaId,
  'start area',
);
const authoredStartRoom = requireById(
  rooms,
  authoredArea.startRoomId,
  'start room',
);

export const START_POSITION = {
  worldId: authoredWorld.id,
  areaId: authoredArea.id,
  roomId: authoredStartRoom.id,
};

export const START_ROOM_TITLE = authoredStartRoom.title;
export const START_AREA_NAME = authoredArea.name;

// A second real room id from the authored start room's exits keeps the
// multi-room fixture valid without pinning any generated content ID.
const adjacentRoomId = authoredStartRoom.exits[0]?.targetRoomId;

// A complete, schema-valid v1 state using real authored IDs for every
// reference-checked field; items, NPCs, quizzes and topics stay empty.
export function makeState(seed: StateSeed = {}): Record<string, unknown> {
  const roomIds = [
    authoredStartRoom.id,
    ...(adjacentRoomId === undefined ? [] : [adjacentRoomId]),
  ];
  return {
    player: {
      position: seed.position ?? START_POSITION,
      inventory: [],
      lives: seed.lives ?? 3,
    },
    rooms: Object.fromEntries(roomIds.map((id) => [id, { inventory: [] }])),
    npcs: {},
    hazards: {},
    puzzles: {},
    hints: {},
    quiz: { questionIds: [], index: 0, correctCount: 0, answers: [] },
    quizAttempts: {},
    flags: seed.flags ?? {},
    progress: [
      {
        worldId: authoredWorld.id,
        areaId: authoredArea.id,
        visitedRooms: [authoredStartRoom.id],
        completedTopics: [],
        earnedScore: seed.earnedScore ?? 0,
        maxScore: 0,
      },
    ],
    turn: seed.turn ?? 0,
    status: seed.status ?? 'playing',
    schedule: [],
    rngSeed: 1,
    counters: seed.counters ?? {},
  };
}

export function makeSave(
  seed: StateSeed = {},
  savedAt: string = SAVED_AT,
): string {
  return JSON.stringify({
    version: 1,
    savedAt,
    state: makeState(seed),
  });
}

export function makeQuarantine(raw: string, reason = 'invalid-json'): string {
  return JSON.stringify({
    quarantinedAt: SAVED_AT,
    reason,
    raw,
  });
}

// Each addInitScript is one-shot per tab (sessionStorage survives reload), so
// a seed is installed before the first boot and never overwrites a save written
// later. A distinct flag per call lets a test-specific seed supersede the
// default empty seed installed by beforeEach: scripts run in registration
// order, so the last registered seed wins on the first navigation only. Counts
// are keyed by page in a WeakMap so no module-scope variable is reassigned from
// inside a function.
const seedCounts = new WeakMap<Page, number>();

export async function seedStorage(
  page: Page,
  seed: StorageSeed = {},
): Promise<void> {
  const nextCount = (seedCounts.get(page) ?? 0) + 1;
  seedCounts.set(page, nextCount);
  const flag = `__csq_seeded_${nextCount}`;
  await page.addInitScript(
    ({ save, quarantine, saveKey, quarantineKey, seedFlag }) => {
      if (sessionStorage.getItem(seedFlag) === '1') return;
      sessionStorage.setItem(seedFlag, '1');
      localStorage.removeItem(saveKey);
      localStorage.removeItem(quarantineKey);
      if (typeof save === 'string') localStorage.setItem(saveKey, save);
      if (typeof quarantine === 'string') {
        localStorage.setItem(quarantineKey, quarantine);
      }
    },
    {
      save: seed.save ?? undefined,
      quarantine: seed.quarantine ?? undefined,
      saveKey: SAVE_KEY,
      quarantineKey: QUARANTINE_KEY,
      seedFlag: flag,
    },
  );
}

export async function readStorage(
  page: Page,
  key: string,
): Promise<string | null> {
  return page.evaluate((storageKey) => localStorage.getItem(storageKey), key);
}

export function transcript(page: Page): Promise<string[]> {
  return page.locator('.output-log > div').allTextContents();
}

export async function transcriptCount(page: Page): Promise<number> {
  const lines = await transcript(page);
  return lines.length;
}

export async function linesSince(page: Page, count: number): Promise<string[]> {
  const lines = await transcript(page);
  return lines.slice(count);
}

export async function statusText(page: Page): Promise<string> {
  return (await page.locator('.save-status').textContent()) ?? '';
}

export async function expectWorkspace(page: Page): Promise<void> {
  await expect(page.locator('.workspace')).toBeVisible();
}

// The terminal theme moves the save controls into the Saves tab and leaves the
// Command input inside the Game tab. Browser flows select the owning tab before
// driving either control; tabs are selected in the confirmed Game, Help, Saves
// DOM order. These helpers keep that setup in one place.
export async function selectTab(page: Page, name: 'Game' | 'Help' | 'Saves') {
  await page.getByRole('tab', { name, exact: true }).click();
}

export async function selectSavesTab(page: Page): Promise<void> {
  await selectTab(page, 'Saves');
}

export async function selectGameTab(page: Page): Promise<void> {
  await selectTab(page, 'Game');
}

// One-shot theme seed for a fresh context. The flag lives in sessionStorage so
// a later toggle and reload keep the player's choice instead of being reset.
export async function seedTheme(
  page: Page,
  theme: 'light' | 'dark',
): Promise<void> {
  await page.addInitScript(
    ({ key, value }) => {
      const flag = '__csq_theme_seeded';
      if (sessionStorage.getItem(flag) === '1') return;
      sessionStorage.setItem(flag, '1');
      localStorage.setItem(key, value);
    },
    { key: THEME_KEY, value: theme },
  );
}

export async function startNewGame(page: Page): Promise<void> {
  await page.goto('./');
  await page.getByRole('button', { name: 'New Game' }).click();
  await expectWorkspace(page);
}

// Continue from the full live New Game state with an accepted-card route
// precondition (the ward calibration mark) added, so authored room inventories
// and NPC states remain intact for longer routes.
export async function startFromLiveSave(
  page: Page,
  flags: Readonly<Record<string, boolean>>,
): Promise<void> {
  await startNewGame(page);
  await submit(page, 'save');
  const raw = await readStorage(page, SAVE_KEY);
  if (raw === null) throw new Error('New Game did not write a save');
  const save = JSON.parse(raw) as {
    state: { flags: Record<string, boolean> };
  };
  save.state.flags = { ...save.state.flags, ...flags };
  await seedStorage(page, { save: JSON.stringify(save) });
  await page.goto('./');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expectWorkspace(page);
}

export async function submit(page: Page, raw: string): Promise<void> {
  // A typed command always belongs to the Game tab, which owns the Command
  // input. Selecting it here lets a flow move between the Saves tab buttons
  // and typed commands without either control being hidden.
  await selectGameTab(page);
  await page.getByRole('textbox', { name: 'Command' }).fill(raw);
  await page.getByRole('textbox', { name: 'Command' }).press('Enter');
}

export async function waitForLine(page: Page, text: string): Promise<void> {
  await expect(
    page.locator('.output-log > div', { hasText: text }).first(),
  ).toBeVisible();
}

export function scorePanel(page: Page): Locator {
  return page.locator('.score-panel');
}

export function commandReferencePanel(page: Page): Locator {
  return page.locator('.command-reference-panel');
}

export function commandInput(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Command' });
}

// Sidebar entry commands in rendered DOM order, read from the `<code>`
// element each entry button carries (FS8-41/44).
export async function commandReferenceCodes(page: Page): Promise<string[]> {
  const codes = await page
    .locator('.command-reference-panel button code')
    .allTextContents();
  return codes.map((code) => code.trim());
}

// The entry button whose `<code>` text is exactly `command`. Matching the
// code element (not the whole button text) keeps names with descriptions
// from colliding; the thrown error lists the codes that were present.
export async function commandReferenceEntry(
  page: Page,
  command: string,
): Promise<Locator> {
  const buttons = page.locator('.command-reference-panel button');
  const count = await buttons.count();
  for (let index = 0; index < count; index += 1) {
    const button = buttons.nth(index);
    const codeText = await button.locator('code').textContent();
    const code = codeText?.trim();
    if (code === command) return button;
  }
  const present = await commandReferenceCodes(page);
  throw new Error(
    `Command reference entry '${command}' is not present; present codes: ${JSON.stringify(present)}`,
  );
}

export async function clickEnterButton(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Enter', exact: true }).click();
}

// The one-line chrome hint under a conversation menu (FS6-01). Single
// owner for the exact generated copy so specs cannot drift apart.
export const CHROME_HINT = 'Type a number and press Enter, or click a line.';

export function authoredQuizQuestionIds(quizId: string): string[] {
  const quiz = quizzes.find((entry) => entry.id === quizId);
  if (quiz === undefined)
    throw new Error(`Authored quiz '${quizId}' is missing`);
  return [...quiz.questionIds];
}

// A Markdown separator row is a line whose non-empty pipe cells are all
// `---` cells (an optional leading or trailing colon is alignment syntax).
function isMarkdownSeparatorRow(line: string): boolean {
  const cells = line
    .split('|')
    .map((cell) => cell.trim())
    .filter((cell) => cell !== '');
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/u.test(cell));
}

// The single normalisation applied to both the displayed prompt and the
// authored prompt: drop Markdown separator rows, remove `|` characters,
// collapse every whitespace run to one space, and trim.
function normaliseQuizText(text: string): string {
  return text
    .split('\n')
    .filter((line) => !isMarkdownSeparatorRow(line))
    .join('\n')
    .replaceAll('|', '')
    .replaceAll(/\s+/gu, ' ')
    .trim();
}

// Questions are shuffled at runtime, so a correct answer is located from the
// displayed prompt and verbatim option text rather than from a question
// number or catalogue position. Single owner of the
// displayed-prompt-to-correct-option derivation, reused by passAuthoredQuiz
// and by specs that answer one displayed question.
//
// The displayed prompt is derived in the page from the prompt blocks only:
// the direct element children of `.quiz-panel`, excluding text nodes (the
// bare `Question N of M: ` chrome), DIVs that are option wrappers (trimmed
// text matching /^\d+\.\s/) and the requirement paragraph (identified by
// aria-live="polite"). A `div.table-scroll` is a prompt block, not an
// option, even when its text starts with a digit. Prompt blocks are
// serialised joined by a newline; a block containing a table serialises
// that table with a space between cells and a newline between rows, and
// any other block serialises as its textContent, so cell texts cannot
// fuse. That serialisation and the authored prompt both pass through
// normaliseQuizText, so a table-first prompt, whose first block is a table
// rather than a paragraph, matches its authored Markdown table. Options
// are the direct DIV children excluding `div.table-scroll` whose trimmed
// text matches /^\d+\.\s/; the returned number is parsed from the matching
// wrapper's own prefix, never from its position among all DIV children.
export async function displayedCorrectAnswer(
  page: Page,
  quizId: string,
): Promise<number> {
  const questionIds = authoredQuizQuestionIds(quizId);
  const displayed = await page.evaluate(() => {
    const panel = document.querySelector('.quiz-panel');
    if (panel === null) return { prompt: '', options: [] as string[] };
    const promptBlocks: string[] = [];
    const options: string[] = [];
    for (const node of panel.childNodes) {
      if (
        !(node instanceof Element) ||
        node.getAttribute('aria-live') === 'polite'
      )
        continue;
      const text = node.textContent ?? '';
      const isTableScroll = node.classList.contains('table-scroll');
      if (
        !isTableScroll &&
        node.tagName === 'DIV' &&
        /^\d+\.\s/u.test(text.trim())
      ) {
        options.push(text);
        continue;
      }
      const table =
        node.tagName === 'TABLE' ? node : node.querySelector('table');
      promptBlocks.push(
        table === null
          ? text
          : [...table.querySelectorAll('tr')]
              .map((row) =>
                [...row.querySelectorAll('th, td')]
                  .map((cell) => cell.textContent ?? '')
                  .join(' '),
              )
              .join('\n'),
      );
    }
    return { prompt: promptBlocks.join('\n'), options };
  });
  const prompt = displayed.prompt;
  const normalisedPrompt = normaliseQuizText(prompt);
  const question = questionIds
    .map((id) => questions.find((entry) => entry.id === id))
    .find(
      (entry) =>
        entry !== undefined &&
        normaliseQuizText(entry.prompt) === normalisedPrompt,
    );
  if (question === undefined) throw new Error(`No question for ${prompt}`);
  const correct = question.correctOptionIds[0];
  if (correct === undefined) throw new Error(`No answer for ${question.id}`);
  const correctText = question.options[correct];
  const shown = displayed.options
    .map((text) => /^(\d+)\.\s(.*)$/su.exec(text.trim()))
    .find((match) => match?.[2] === correctText);
  if (shown?.[1] === undefined)
    throw new Error(`Correct option not displayed for ${prompt}`);
  return Number(shown[1]);
}

export async function passAuthoredQuiz(
  page: Page,
  quizId: string,
): Promise<void> {
  const questionIds = authoredQuizQuestionIds(quizId);
  for (let index = 0; index < questionIds.length; index += 1) {
    const answerNumber = await displayedCorrectAnswer(page, quizId);
    await submit(page, `answer ${answerNumber}`);
  }
  await expect(page.locator('.quiz-panel')).toBeHidden();
}

// Accepted Group 1 seam from the hub: take the dock's winding key, rehearse in
// the gallery, then use the key on the lever before taking the up arch to the
// Relay Hall. The key prevents the one-shot entry hazard.
export async function reachRelayHall(
  page: Page,
  requiresArrivalStep = false,
): Promise<void> {
  if (requiresArrivalStep) {
    await submit(page, 'east');
    await waitForLine(page, 'The Network Hub');
  }
  await submit(page, 'east');
  await waitForLine(page, 'The Relay Dock');
  await submit(page, 'take winding key');
  await waitForLine(page, '> take winding key');
  await submit(page, 'up');
  await waitForLine(page, 'The Switch Gallery');
  // The switch lesson is the engineer's first enumerated standing topic, so
  // open the conversation and pick it by number instead of a typed ask.
  await submit(page, 'talk-to engineer');
  await waitForLine(page, '> talk-to engineer');
  await submit(page, '1');
  await waitForLine(page, '> 1');
  await expect(page.locator('.quiz-panel')).toBeVisible();
  await passAuthoredQuiz(page, 'quiz-relay-prologue');
  await submit(page, 'use winding key on operating lever');
  await submit(page, 'up');
  await waitForLine(page, 'The Relay Hall');
}

// No console errors are permitted during any verified flow.
export function watchConsole(page: Page): () => readonly string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => {
    errors.push(String(error));
  });
  return () => errors;
}

export const DOWNLOAD_NAME =
  /^compsciquest-save-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z\.json$/;
