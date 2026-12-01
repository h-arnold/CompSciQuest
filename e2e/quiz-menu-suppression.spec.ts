// Browser coverage for DM-VIEW-2. While a quiz is active the conversation panel
// keeps its Talking with chrome but exposes no numbered menu. The suppression
// follows the persisted activeQuizId, so it also applies when a crafted save
// carries an id without any resolvable question.
import { expect, test, type Page } from 'playwright/test';
import type { QuizStateDto } from '../src/core/QuizStateDto';
import { quizzes } from '../src/content/authored/quizzes';
import {
  expectWorkspace,
  makeState,
  SAVED_AT,
  seedStorage,
  watchConsole,
} from './helpers';

const AI_ID = 'npc-the-ai';
const QUIZ_ID = 'quiz-assistance-orientation';

const authoredQuiz = quizzes.find((entry) => entry.id === QUIZ_ID);
if (authoredQuiz === undefined) {
  throw new Error(`Generated authored quiz '${QUIZ_ID}' is missing`);
}

function talkingSave(quiz: QuizStateDto): string {
  return JSON.stringify({
    version: 1,
    savedAt: SAVED_AT,
    state: {
      ...makeState(),
      npcs: {
        [AI_ID]: {
          stateId: 'talking',
          knownTopics: [],
          inventory: [],
          topicUses: {},
        },
      },
      quiz,
    },
  });
}

async function continueFromSave(page: Page, save: string): Promise<void> {
  await seedStorage(page, { save });
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expectWorkspace(page);
}

function conversationRegion(page: Page) {
  return page.getByRole('region', { name: 'Conversation' });
}

function quizPanel(page: Page) {
  return page.locator('.quiz-panel');
}

async function expectTalkingChrome(page: Page): Promise<void> {
  const region = conversationRegion(page);
  await expect(region).toBeVisible();
  await expect(region.locator('p').first()).toHaveText('Talking with the AI.');
}

test.describe('DM-VIEW-2 conversation menu suppressed during a quiz', () => {
  let errors: () => readonly string[];

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors during the flow').toEqual([]);
  });

  test('an active quiz hides the menu but keeps the talking chrome', async ({
    page,
  }) => {
    await continueFromSave(
      page,
      talkingSave({
        activeQuizId: QUIZ_ID,
        questionIds: [...authoredQuiz.questionIds],
        index: 0,
        correctCount: 0,
        answers: [],
      }),
    );

    await expectTalkingChrome(page);
    expect(
      await conversationRegion(page).locator('ol.conversation-options').count(),
    ).toBe(0);
    expect(await conversationRegion(page).locator('ol').count()).toBe(0);

    await expect(quizPanel(page)).toBeVisible();
    await expect(quizPanel(page).locator('> p').first()).toContainText(
      `Question 1 of ${authoredQuiz.questionIds.length}`,
    );
  });

  test('no quiz leaves the numbered conversation menu in place', async ({
    page,
  }) => {
    await continueFromSave(
      page,
      talkingSave({
        questionIds: [],
        index: 0,
        correctCount: 0,
        answers: [],
      }),
    );

    await expectTalkingChrome(page);
    const options = conversationRegion(page).locator('ol.conversation-options');
    await expect(options).toHaveCount(1);
    await expect(options.locator('> li')).toHaveCount(4);
    await expect(quizPanel(page)).toBeHidden();
  });

  test('an active id with no questions still suppresses the menu', async ({
    page,
  }) => {
    await continueFromSave(
      page,
      talkingSave({
        activeQuizId: QUIZ_ID,
        questionIds: [],
        index: 0,
        correctCount: 0,
        answers: [],
      }),
    );

    await expectTalkingChrome(page);
    expect(
      await conversationRegion(page).locator('ol.conversation-options').count(),
    ).toBe(0);
    expect(await conversationRegion(page).locator('ol').count()).toBe(0);
    await expect(quizPanel(page)).toBeHidden();
  });
});
