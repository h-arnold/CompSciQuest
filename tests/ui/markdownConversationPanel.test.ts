// MD-UI-08 / UI-CONVPROMPT-01 — the conversation panel owns only
// "Talking with X."; FS5-01 (plan UI: bracketed prompt, superseding the old
// application-and-ui.md §6.1/§7.2 transcript row) makes topic-suggested
// render no transcript line, so the authored prompt reaches the player only
// as the menu label and as ConversationView.prompt metadata (§7.2).
// FS6-01 to FS6-04 and FS6-06 (plan UI: menu chrome) — when conversation
// options are present and no quiz is active, the panel adds exactly one
// plain hint line after the options; it is absent with no conversation,
// during a quiz, and with zero options. FS6-05 is resolved by slice order:
// only the final one-line form is observable.
// Canonical graph nodes: ConversationPanel.refresh(), formatEvent(),
// appendMarkdownBlock(), GameViewData. Only injected fakes are used: no
// real DOM, storage, clock or random source.
import { afterEach, expect, it } from 'vitest';
import { ConversationPanel } from '../../src/ui/ConversationPanel';
import { formatEvent } from '../../src/ui/formatEvent';
import { HintPanel } from '../../src/ui/HintPanel';
import { makeBundle } from '../fixtures/persistence';
import {
  FakeElement,
  descendants,
  installFakeDocument,
  makeViewData,
  restoreDocument,
} from '../fixtures/ui';

afterEach(() => {
  restoreDocument();
});

function fake(element: HTMLElement): FakeElement {
  return element as unknown as FakeElement;
}

function nodesOf(root: FakeElement): readonly FakeElement[] {
  return [root, ...descendants(root)];
}

function hasTag(root: FakeElement, tag: string): boolean {
  return nodesOf(root).some((node) => node.tagName === tag);
}

function assertNoHtmlWrites(root: FakeElement): void {
  for (const node of nodesOf(root)) {
    expect(node.innerHTMLWrites).toEqual([]);
  }
}

const MENU_HINT = 'Type a number and press Enter, or click a line.';

function hintNodes(root: FakeElement): FakeElement[] {
  return nodesOf(root).filter((node) => node.textContent === MENU_HINT);
}

function occurrenceCount(text: string): number {
  return text.split(MENU_HINT).length - 1;
}

function conversationView(
  options: readonly { index: number; label: string }[],
) {
  return { actorId: 'npc-stub', actorName: 'AI', options };
}

const QUIZ_VIEW = {
  quizId: 'quiz-stub',
  prompt: 'Which type?',
  options: ['first option', 'second option'],
  questionNumber: 1,
  questionCount: 5,
  passMark: 2,
  remainingWrong: 3,
};

it('MD-UI-08: conversation and hint text use block Markdown without extra entries', () => {
  installFakeDocument();
  const conversation = new ConversationPanel();
  const prompt = '**Ask** about sorting.';
  conversation.refresh(
    makeViewData({
      conversation: {
        actorId: 'npc-stub',
        actorName: 'AI',
        prompt,
        options: [],
      },
    }),
  );
  const conversationElement = fake(conversation.element);
  expect(conversationElement.hidden).toBe(false);
  // UI-CONVPROMPT-01 / FS5-03: the panel renders only its single
  // "Talking with X." block; the suggested prompt is menu-label and view
  // metadata only (FS5-01) and must not be rendered here or in the transcript.
  expect(conversationElement.children).toHaveLength(1);
  expect(hasTag(conversationElement, 'P')).toBe(true);
  expect(hasTag(conversationElement, 'STRONG')).toBe(false);
  expect(conversationElement.textContent).toBe('Talking with AI.');
  expect(conversationElement.textContent).not.toContain('Ask about sorting.');
  expect(conversationElement.textContent).not.toContain('**Ask**');

  // FS5-01: topic-suggested is suppressed at render time; it yields no
  // transcript line at all (canonical pin: FS5-01 in tests/turn/formatEvent.test.ts).
  const suggested = formatEvent(
    { type: 'topic-suggested', actorId: 'npc-stub', text: prompt },
    makeBundle(),
  );
  expect(suggested).toEqual([]);

  const hint = new HintPanel();
  hint.refresh(
    makeViewData({
      hints: [{ hintId: 'hint-stub', level: 1, text: 'Try **this** next.' }],
    }),
  );
  const hintElement = fake(hint.element);
  expect(hintElement.hidden).toBe(false);
  expect(hintElement.children).toHaveLength(1);
  expect(hasTag(hintElement, 'STRONG')).toBe(true);
  expect(hintElement.textContent).toBe('Hint 1: Try this next.');
  expect(hintElement.textContent).not.toContain('**this**');
  assertNoHtmlWrites(conversationElement);
  assertNoHtmlWrites(hintElement);
});

it('FS6-01: one hint line follows the options when a conversation with options is open and no quiz is active', () => {
  installFakeDocument();
  const panel = new ConversationPanel();
  panel.refresh(
    makeViewData({
      conversation: conversationView([
        { index: 1, label: 'Ask about sorting.' },
        { index: 2, label: 'Ask about loops.' },
      ]),
    }),
  );
  const element = fake(panel.element);
  expect(element.hidden).toBe(false);
  expect(element.textContent).toContain('Talking with AI.');
  expect(element.textContent).toContain('Ask about sorting.');
  expect(element.textContent).toContain('Ask about loops.');
  expect(occurrenceCount(element.textContent)).toBe(1);
  expect(element.textContent.indexOf(MENU_HINT)).toBeGreaterThan(
    element.textContent.indexOf('Ask about loops.'),
  );
  const lists = descendants(element).filter((node) => node.tagName === 'OL');
  expect(
    lists.some((list) => list.textContent.includes('Ask about loops.')),
  ).toBe(true);
  for (const list of lists) {
    expect(list.textContent).not.toContain(MENU_HINT);
  }
  expect(hintNodes(element).length).toBeGreaterThan(0);
  for (const node of hintNodes(element)) {
    expect(node.getAttribute('aria-live')).toBeUndefined();
  }
  assertNoHtmlWrites(element);
});

it('FS6-02: hint is absent when no conversation is open because the panel is hidden', () => {
  installFakeDocument();
  const panel = new ConversationPanel();
  panel.refresh(
    makeViewData({
      conversation: conversationView([{ index: 1, label: 'Ask about loops.' }]),
    }),
  );
  panel.refresh(makeViewData());
  const element = fake(panel.element);
  expect(element.hidden).toBe(true);
  expect(element.textContent).not.toContain(MENU_HINT);
  expect(hintNodes(element)).toEqual([]);
});

it('FS6-03: no hint during a quiz while the Talking chrome remains', () => {
  installFakeDocument();
  const panel = new ConversationPanel();
  panel.refresh(
    makeViewData({
      conversation: conversationView([]),
      activeQuiz: QUIZ_VIEW,
    }),
  );
  const element = fake(panel.element);
  expect(element.hidden).toBe(false);
  expect(element.textContent).toContain('Talking with AI.');
  expect(element.textContent).not.toContain(MENU_HINT);
  expect(hintNodes(element)).toEqual([]);
  expect(hasTag(element, 'OL')).toBe(false);
});

it('FS6-04: hint paragraph has no aria-live attribute and no code element', () => {
  installFakeDocument();
  const panel = new ConversationPanel();
  panel.refresh(
    makeViewData({
      conversation: conversationView([{ index: 1, label: 'Ask about loops.' }]),
    }),
  );
  const element = fake(panel.element);
  expect(hintNodes(element).length).toBeGreaterThan(0);
  for (const node of hintNodes(element)) {
    expect(node.getAttribute('aria-live')).toBeUndefined();
    expect(hasTag(node, 'CODE')).toBe(false);
  }
  expect(hasTag(element, 'CODE')).toBe(false);
});

it('FS6-06: zero options outside a quiz shows no hint', () => {
  installFakeDocument();
  const panel = new ConversationPanel();
  panel.refresh(makeViewData({ conversation: conversationView([]) }));
  const element = fake(panel.element);
  expect(element.hidden).toBe(false);
  expect(element.textContent).toContain('Talking with AI.');
  expect(element.textContent).not.toContain(MENU_HINT);
  expect(hintNodes(element)).toEqual([]);
});
