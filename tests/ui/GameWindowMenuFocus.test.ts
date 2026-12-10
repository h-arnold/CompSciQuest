// FS8-50 focus-return regression (fs10 playtest Finding 2): clicking a
// conversation menu option must still submit its one-based index
// immediately (never click-to-fill) and must return focus to the command
// input, matching a typed numeric pick.
//
// Seam choice: the boot harness in tests/fixtures/ui. ConversationPanel
// alone cannot pin this (it owns no terminal) and Terminal alone cannot
// either (it owns no menu button); GameWindow is the first seam that owns
// both, and loadBootstrap plus makeBootSetup is the established harness
// for it (tests/ui/Views.test.ts, Onboarding.test.ts). The assertion is
// DOM behaviour only: the recording game captures the submitted index
// and the fake input records whether focus() reached it. No Terminal
// focus API is called from the test. FS8-50 itself stays Browser QA
// evidence; this is the permanent Vitest guard for the playtest bug.
import { afterEach, describe, expect, it } from 'vitest';
import {
  findButton,
  findFirstByClass,
  loadBootstrap,
  makeViewData,
  restoreDocument,
  runBootstrap,
} from '../fixtures/ui';
import { makeBootSetup } from '../fixtures/uiSetup';

afterEach(() => {
  restoreDocument();
});

describe('conversation menu click focus return (FS8-50, playtest Finding 2)', () => {
  it('FS8-50: clicking a menu option submits its index and returns focus to the command input', async () => {
    const setup = makeBootSetup({
      viewData: makeViewData({
        conversation: {
          actorId: 'npc-stub',
          actorName: 'AI',
          options: [
            { index: 1, label: 'Ask about sorting.' },
            { index: 2, label: 'Ask about loops.' },
          ],
        },
      }),
    });
    const bootstrap = await loadBootstrap();
    const result = await runBootstrap(bootstrap, setup.dependencies);
    // Dismiss the title overlay as the first published batch does, so the
    // rendered menu is the live one a player clicks.
    setup.bus.publish([{ type: 'message', text: 'A conversation is open.' }]);

    const terminal = findFirstByClass(result.root, 'terminal');
    const input = terminal.querySelector('input');
    expect(input, 'the Terminal input must be mounted').not.toBeNull();
    if (input === null) {
      return;
    }
    expect(input.focused).toBe(false);

    findButton(result.root, 'Ask about loops.').click();

    // Direct submit, as typed: the index reaches the game at once and
    // nothing is left sitting in the input as a click-to-fill draft.
    expect(setup.game.submits).toEqual(['2']);
    expect(input.value).toBe('');
    // Focus returns to the command input for the next typed command.
    expect(
      input.focused,
      'focus must return to the command input after a menu click (FS8-50)',
    ).toBe(true);
  });
});
