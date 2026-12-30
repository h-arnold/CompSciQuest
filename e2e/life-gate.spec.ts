// E2E-62-01/E2E-62-02 — browser evidence for the area-completion lives
// rule (application-and-ui.md §3.2): entering or re-entering an area never
// heals, and completing an area restores lives once, on the transition,
// rendering the marked sentence of §6.1. Saves are crafted from a live
// New Game save so only real authored IDs and real DTO shapes are used;
// the quiz flags and completed topics are the canonical persisted facts.
// Behaviour was confirmed in the running app first (qa-report.md for
// issue-62-area-win-lives); these specs pin that confirmed sequence.
import { expect, test, type Page } from 'playwright/test';
import { SAVE_KEY } from '../src/application/SaveManager';
import { actors } from '../src/content/authored/actors';
import { areas } from '../src/content/authored/areas';
import { conversationTopics } from '../src/content/authored/conversation-topics';
import { quizzes } from '../src/content/authored/quizzes';
import { rooms } from '../src/content/authored/rooms';
import { specTopics } from '../src/content/authored/spec-topics';
import { worlds } from '../src/content/authored/worlds';
import {
  passAuthoredQuiz,
  readStorage,
  seedStorage,
  startNewGame,
  submit,
  transcript,
  watchConsole,
} from './helpers';

const WORLD = worlds[0]?.id ?? '';
const ENTRANCE_HALL_ROOM = 'room-entrance-hall';
const GARDEN_GATE_ROOM = 'room-1-6-concourse';
const BOOLE_AREA = 'area-1-6-logical-operators';
const RELAY_HALL_ROOM = 'room-relay-hall';
const RELAY_AREA = 'area-1-2-1-data-representation';
// The driven final quiz: its conversation lesson is active in the Relay
// Hall on room presence alone, so the real menu-to-quiz path is short.
const FINAL_QUIZ_ID = 'quiz-relay-types';

function requireArea(id: string): (typeof areas)[number] {
  const area = areas.find((entry) => entry.id === id);
  if (area === undefined) throw new Error(`Authored area '${id}' is missing`);
  return area;
}

function requireById<T extends { readonly id: string }>(
  entries: readonly T[],
  id: string,
  label: string,
): T {
  const found = entries.find((entry) => entry.id === id);
  if (found === undefined)
    throw new Error(`Authored ${label} '${id}' is missing`);
  return found;
}

// The Relay Tower win set, derived the way WinSet derives it: covered
// topics with evidence mapped to the area, and quizzes with questions on
// those topics as the gating set. The crafted completion save holds every
// member except the final quiz and its topic.
const relayArea = requireArea(RELAY_AREA);
const relayWinTopics = specTopics.filter(
  (topic) =>
    topic.status === 'covered' &&
    topic.evidence.trim() !== '' &&
    topic.roomIds.some((roomId) => relayArea.roomIds.includes(roomId)),
);
const relayGatingQuizzes = quizzes.filter(
  (quiz) =>
    quiz.questionIds.length > 0 &&
    relayWinTopics.some((topic) => topic.id === quiz.topicId),
);
const finalQuiz = requireById(quizzes, FINAL_QUIZ_ID, 'quiz');
const finalTopicId = finalQuiz.topicId;

interface SaveState {
  player: {
    position: { worldId: string; areaId: string; roomId: string };
    inventory: string[];
    lives: number;
  };
  rooms: Record<string, { inventory: string[] }>;
  npcs: Record<string, unknown>;
  hazards: Record<string, unknown>;
  flags: Record<string, boolean>;
  puzzles: Record<string, { phase: string }>;
  hints: Record<string, unknown>;
  quiz: {
    questionIds: string[];
    index: number;
    correctCount: number;
    answers: string[];
  };
  quizAttempts: Record<string, number>;
  progress: {
    worldId: string;
    areaId: string;
    visitedRooms: string[];
    completedTopics: string[];
    earnedScore: number;
    maxScore: number;
  }[];
  turn: number;
  status: string;
  schedule: unknown[];
  rngSeed: number;
  counters: Record<string, number>;
  [key: string]: unknown;
}

interface Craft {
  readonly roomId: string;
  readonly areaId: string;
  readonly lives: number;
  readonly flags: Readonly<Record<string, boolean>>;
  readonly progress: SaveState['progress'];
}

// Craft a save from the live template the way the confirmed QA flows did:
// position and lives set, flags and progress rows replaced, no quiz
// active. Nothing is edited again after Continue.
function saveAt(state: SaveState, craft: Craft): string {
  return JSON.stringify({
    version: 1,
    savedAt: '2026-11-24T12:06:00.000Z',
    state: {
      ...state,
      player: {
        ...state.player,
        position: {
          worldId: WORLD,
          areaId: craft.areaId,
          roomId: craft.roomId,
        },
        lives: craft.lives,
      },
      flags: { ...craft.flags },
      progress: craft.progress,
      quiz: { questionIds: [], index: 0, correctCount: 0, answers: [] },
      quizAttempts: {},
    },
  });
}

async function liveSave(page: Page): Promise<SaveState> {
  await startNewGame(page);
  await submit(page, 'save');
  await expect.poll(() => readStorage(page, SAVE_KEY)).not.toBeNull();
  const raw = await readStorage(page, SAVE_KEY);
  if (raw === null) throw new Error('New Game did not write a save');
  return (JSON.parse(raw) as { state: SaveState }).state;
}

async function continueFrom(page: Page, raw: string): Promise<void> {
  await seedStorage(page, { save: raw });
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.workspace')).toBeVisible();
}

async function command(page: Page, raw: string): Promise<string[]> {
  const before = await page.locator('.output-log > div').count();
  await submit(page, raw);
  await page.waitForFunction(
    ({ text, count }) =>
      [...document.querySelectorAll('.output-log > div')]
        .slice(count)
        .some((line) => line.textContent === `> ${text}`),
    { text: raw, count: before },
  );
  const lines = await transcript(page);
  return lines.slice(before);
}

async function savedState(page: Page): Promise<SaveState> {
  await command(page, 'save');
  const raw = await readStorage(page, SAVE_KEY);
  if (raw === null) throw new Error('Save was not written after the crossing');
  return (JSON.parse(raw) as { state: SaveState }).state;
}

// The conversation option that starts the final quiz, and the number to
// type for it, both derived from the authored bundles: the topic whose
// effect starts the quiz, and the rendered menu order.
async function chooseQuizLesson(page: Page): Promise<void> {
  const actor = requireById(actors, finalQuiz.actorId, 'actor');
  const alias = actor.aliases[0]?.name;
  if (alias === undefined)
    throw new Error(`Authored actor '${actor.id}' has no alias`);
  const lesson = conversationTopics.find((topic) =>
    topic.effects.some(
      (effect) =>
        effect.kind === 'start-quiz' && effect.quizId === FINAL_QUIZ_ID,
    ),
  );
  const prompt = lesson?.prompt;
  if (prompt === undefined)
    throw new Error(`No authored conversation topic starts ${FINAL_QUIZ_ID}`);
  const label = prompt.replaceAll(/^\(|\)$/gu, '');

  await submit(page, `talk-to ${alias}`);
  const options = await page
    .locator('.conversation-options button')
    .allTextContents();
  const index = options.findIndex((text) => text.trim() === label);
  if (index === -1)
    throw new Error(
      `Quiz lesson '${label}' is not in the conversation menu; present options: ${JSON.stringify(options)}`,
    );
  await submit(page, String(index + 1));
  await expect(page.locator('.quiz-panel')).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await seedStorage(page);
});

test('E2E-62-01 — looping south and north across the Garden Gate boundary never restores lives', async ({
  page,
}) => {
  const errors = watchConsole(page);
  const template = await liveSave(page);
  const raw = saveAt(template, {
    roomId: ENTRANCE_HALL_ROOM,
    areaId: BOOLE_AREA,
    lives: 2,
    flags: {},
    progress: template.progress.map((row) => ({
      ...row,
      completedTopics: [],
    })),
  });
  await continueFrom(page, raw);
  await expect(page.locator('.score-panel')).toContainText('Lives: 2');

  const entranceHall = requireById(rooms, ENTRANCE_HALL_ROOM, 'room');
  const gardenGate = requireById(rooms, GARDEN_GATE_ROOM, 'room');
  const booleArea = requireArea(BOOLE_AREA);
  expect(entranceHall.title).not.toBe(booleArea.name);

  const south = await command(page, 'south');
  expect(south).toContain('> south');
  expect(south).toContain('The Garden Gate');
  // §6.1: an exit names the destination room title, not its area.
  expect(
    south.some((line) => line.includes(`North: ${entranceHall.title}`)),
  ).toBe(true);
  expect(south.some((line) => line.includes(`North: ${booleArea.name}`))).toBe(
    false,
  );
  expect(south.filter((line) => line.startsWith('Lives: '))).toEqual([]);
  await expect(page.locator('.score-panel')).toContainText('Lives: 2');

  const north = await command(page, 'north');
  expect(north).toContain('> north');
  // Accepted BME card title for room-entrance-hall (rooms.yaml).
  expect(north).toContain('The Main Hall');
  expect(
    north.some((line) => line.includes(`South: ${gardenGate.title}`)),
  ).toBe(true);
  expect(north.filter((line) => line.startsWith('Lives: '))).toEqual([]);
  await expect(page.locator('.score-panel')).toContainText('Lives: 2');

  const state = await savedState(page);
  expect(state.player.lives).toBe(2);
  expect(state.player.position).toEqual({
    worldId: WORLD,
    areaId: BOOLE_AREA,
    roomId: ENTRANCE_HALL_ROOM,
  });
  expect(errors()).toEqual([]);
});

test('E2E-62-02 — passing the last Relay Tower gating quiz restores lives with the completion sentence', async ({
  page,
}) => {
  const errors = watchConsole(page);
  expect(relayWinTopics.length).toBeGreaterThan(1);
  expect(relayGatingQuizzes.length).toBe(relayWinTopics.length);
  const template = await liveSave(page);
  const otherTopicIds = relayWinTopics
    .map((topic) => topic.id)
    .filter((id) => id !== finalTopicId);
  const otherQuizFlags = Object.fromEntries(
    relayGatingQuizzes
      .filter((quiz) => quiz.id !== FINAL_QUIZ_ID)
      .map((quiz) => [`quiz-passed:${quiz.id}`, true]),
  );
  const raw = saveAt(template, {
    roomId: RELAY_HALL_ROOM,
    areaId: RELAY_AREA,
    lives: 2,
    flags: otherQuizFlags,
    progress: [
      {
        worldId: WORLD,
        areaId: RELAY_AREA,
        visitedRooms: [RELAY_HALL_ROOM],
        completedTopics: otherTopicIds,
        earnedScore: 0,
        maxScore: 0,
      },
    ],
  });
  await continueFrom(page, raw);
  await expect(page.locator('.score-panel')).toContainText('Lives: 2');

  await chooseQuizLesson(page);
  await passAuthoredQuiz(page, FINAL_QUIZ_ID);
  await expect(page.locator('.quiz-panel')).toBeHidden();

  const lines = await transcript(page);
  const restore = 'Completing this area restores your lives to 3.';
  expect(lines.filter((line) => line.includes(restore))).toHaveLength(1);
  expect(lines.filter((line) => line === 'Lives: 3.')).toEqual([]);
  expect(lines.filter((line) => line.startsWith('Lives: '))).toEqual([]);
  await expect(page.locator('.score-panel')).toContainText('Lives: 3');

  const state = await savedState(page);
  expect(state.player.lives).toBe(3);
  expect(state.flags[`quiz-passed:${FINAL_QUIZ_ID}`]).toBe(true);
  expect(errors()).toEqual([]);
});
