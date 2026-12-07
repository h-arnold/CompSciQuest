// ENG2-HELP-01: the help verb must emit the generated static command list
// rather than the fixed one-liner (application-and-ui.md §5.2). Only the
// returned effects are observed; the message effects never mutate state.
import { describe, expect, it } from 'vitest';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState } from '../../src/core/GameState';
import { hasCommandToken, loadCommandTable } from '../fixtures/commandTable';
import { CONVERSATION_TOPIC_NOTE_TEXT } from '../fixtures/help';
import { loadVerbTable, makeTurnContext } from '../fixtures/parser';

function stateSnapshot(state: GameState): string {
  return JSON.stringify({
    player: state.player,
    flags: state.flags,
    rooms: state.rooms,
  });
}

function messageTexts(effects: readonly Effect[]): readonly string[] {
  return effects
    .filter(
      (effect): effect is Extract<Effect, { kind: 'message' }> =>
        effect.kind === 'message',
    )
    .map((effect) => effect.text);
}

async function helpMessage(): Promise<string> {
  const table = await loadVerbTable();
  const command: Command = { kind: 'help' };
  const context = makeTurnContext();
  const before = stateSnapshot(context.state);
  const handler = table.getCommandHandler(command);
  expect(handler, 'help must have a handler').toBeTypeOf('function');
  if (!handler) {
    throw new Error('getCommandHandler must return a handler for help');
  }
  const effects = handler(command, context);
  expect(stateSnapshot(context.state), 'help must not change state').toBe(
    before,
  );
  const messages = messageTexts(effects);
  expect(messages.length, 'help must emit a message').toBeGreaterThan(0);
  return messages.join('\n');
}

describe('ENG2-HELP-01 help handler output', () => {
  it('ENG2-HELP-01: the help reply lists every command the fixed one-line reply omitted', async () => {
    const text = await helpMessage();

    for (const token of [
      'use',
      'talk',
      'give',
      'show',
      'bye',
      'answer',
      'hint',
      '?',
    ]) {
      expect(hasCommandToken(text, token), `${token} must appear in help`).toBe(
        true,
      );
    }
    for (const syntax of [
      'use <item> [on <target>]',
      'answer N',
      'hint [target]',
    ]) {
      expect(text, `${syntax} must appear in help`).toContain(syntax);
    }
  });

  it('ENG2-HELP-01: the help reply emits the generated static helpText()', async () => {
    const { helpText } = await loadCommandTable();
    const generated = helpText();
    expect(generated.length).toBeGreaterThan(0);

    const text = await helpMessage();
    expect(
      text.includes(generated),
      'the help message must be the generated static list',
    ).toBe(true);
  });

  it('MD-HELP-03: the help reply shows each reading-the-room legend bullet exactly once', async () => {
    const { helpText } = await loadCommandTable();
    const text = await helpMessage();

    expect(text).toBe(helpText());
    for (const bullet of [
      '- In a room, names in colour mark things you can examine or use and people you can talk to.',
      '- **Bold** marks scenery in a room, or something you can examine or use elsewhere.',
      '- Elsewhere, ***bold italic*** marks someone you can talk to.',
      '- On a location line, *italic* is a note about that way.',
    ]) {
      expect(
        text.split(bullet),
        `${bullet} must appear exactly once`,
      ).toHaveLength(2);
    }
  });
});

// The player-facing help reply must surface the bare
// quiz-number answer forms, because "Help" is one static list of every
// supported command and required syntax.
describe('bare quiz-number forms in the help reply', () => {
  it('ENG9-BAREANSWER-01: the help reply lists the bare quiz number forms 1, 2, …', async () => {
    const text = await helpMessage();

    expect(text, 'the reply must list bare quiz numbers').toContain('1, 2, …');
  });
});

describe('W7C help punctuation and aliases (narrative-principles.md Prime Directive)', () => {
  it('W7C-01/W7C-02/W7C-13: ask, tell and read appear in the help reply', async () => {
    const text = await helpMessage();

    for (const token of ['ask', 'tell', 'read']) {
      expect(hasCommandToken(text, token), `${token} must appear in help`).toBe(
        true,
      );
    }
  });

  it('W7C-14: the answer line joins its detail with a full stop', async () => {
    const text = await helpMessage();

    expect(text).toContain(
      '- `answer N`. Bare quiz numbers 1, 2, … are also accepted.',
    );
    expect(text).not.toContain('\u{2014}');
    expect(text).not.toContain('—');
  });

  it('W7C-15: the go line joins its direction hint with a full stop', async () => {
    const text = await helpMessage();

    expect(text).toContain('`go <direction>`. Or type a direction:');
    expect(text).not.toContain('—');
  });

  it('W7C-26: the help reply carries the conversation note once between People and Progress', async () => {
    const text = await helpMessage();

    expect(
      text.split(CONVERSATION_TOPIC_NOTE_TEXT).length - 1,
      'the conversation note must appear exactly once',
    ).toBe(1);
    expect(text.indexOf(CONVERSATION_TOPIC_NOTE_TEXT)).toBeGreaterThan(
      text.indexOf('**People**'),
    );
    expect(text.indexOf(CONVERSATION_TOPIC_NOTE_TEXT)).toBeLessThan(
      text.indexOf('**Progress**'),
    );
  });
});
