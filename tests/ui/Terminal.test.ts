// Red tests for the command-bar Enter button seam (first-steps-guidance
// step 7, branch matrix FS7-01/02/03/04/06/08/09/10/13).
// Direct Terminal construction under the fake document is the lowest
// reliable seam; Browser QA/E2E later owns FS7-05/07/11/12.
import { afterEach, describe, expect, it } from 'vitest';
import { Terminal } from '../../src/ui/Terminal';
import {
  installFakeDocument,
  restoreDocument,
  type FakeElement,
} from '../fixtures/ui';

afterEach(() => {
  restoreDocument();
});

interface Harness {
  readonly terminal: Terminal;
  readonly root: FakeElement;
  readonly input: FakeElement;
  readonly commands: string[];
}

function makeTerminal(): Harness {
  installFakeDocument();
  const commands: string[] = [];
  const terminal = new Terminal((raw) => {
    commands.push(raw);
  });
  const root = terminal.element as unknown as FakeElement;
  const input = root.querySelector('input');
  expect(input, 'the Terminal input must be mounted').not.toBeNull();
  return { terminal, root, input: input ?? root, commands };
}

function enterButton(root: FakeElement): FakeElement {
  const button = root
    .querySelectorAll('button')
    .find((candidate) => candidate.textContent.trim() === 'Enter');
  expect(
    button,
    'Terminal must own an Enter button (first-steps-guidance step 7)',
  ).toBeDefined();
  return button ?? root;
}

function type(input: FakeElement, value: string): void {
  input.value = value;
  input.dispatch('input');
}

function pressKey(input: FakeElement, key: string, value?: string): void {
  if (value !== undefined) {
    input.value = value;
  }
  input.dispatch('keydown', { key });
}

// Terminal.submit() is the plan-proposed public seam (FS7-09 recorded
// reading). Assert its existence before calling so the red failure names
// the missing seam rather than a downstream TypeError.
function submitDirect(terminal: Terminal): void {
  const seam = terminal as unknown as { submit?: () => void };
  expect(
    seam.submit,
    'Terminal.submit() must be the public seam shared by Enter and the button (FS7-09)',
  ).toBeTypeOf('function');
  seam.submit?.call(terminal);
}

// Terminal.setText(command) is the pinned click-to-fill seam (FS8-45,
// first-steps-guidance#accessibility). Assert its existence before calling
// so the red failure names the missing seam, as with submitDirect above.
function setTextDirect(terminal: Terminal, command: string): void {
  const seam = terminal as unknown as { setText?: (text: string) => void };
  expect(
    seam.setText,
    'Terminal.setText(command) must be the click-to-fill seam (FS8-45)',
  ).toBeTypeOf('function');
  seam.setText?.call(terminal, command);
}

describe('Terminal Enter button seam (docs/feature-plans/first-steps-guidance.md step 7)', () => {
  it('FS7-01: Enter submits the raw value once, clears, and resets the history cursor', () => {
    const { input, commands } = makeTerminal();

    pressKey(input, 'Enter', 'look');
    expect(commands).toEqual(['look']);
    expect(input.value).toBe('');
    // Focus returns to the input after a typed-Enter submit, so the next
    // command can be typed without clicking back in (FS7-07).
    expect(input.focused).toBe(true);

    pressKey(input, 'ArrowUp');
    expect(input.value).toBe('look');

    pressKey(input, 'Enter', 'south');
    expect(commands).toEqual(['look', 'south']);
    expect(input.value).toBe('');

    // Cursor reset on submit: ArrowUp recalls the newest entry, not the
    // older entry the cursor was sitting on before the second submit.
    pressKey(input, 'ArrowUp');
    expect(input.value).toBe('south');
    pressKey(input, 'ArrowDown');
    expect(input.value).toBe('');
  });

  it('FS7-02: button click calls submit once with the same effects as Enter', () => {
    const { root, input, commands } = makeTerminal();
    const button = enterButton(root);

    type(input, 'look');
    expect(button.disabled).toBe(false);

    button.click();
    expect(commands).toEqual(['look']);
    expect(input.value).toBe('');
    // Same submit seam as Enter: focus returns to the input (FS7-07).
    expect(input.focused).toBe(true);

    pressKey(input, 'ArrowUp');
    expect(input.value).toBe('look');
  });

  it('FS7-03: Enter button is disabled while empty and enabled once text is present, driven by input events', () => {
    const { root, input, commands } = makeTerminal();
    const button = enterButton(root);

    expect(button.disabled).toBe(true);

    type(input, 'look');
    expect(button.disabled).toBe(false);

    type(input, '');
    expect(button.disabled).toBe(true);
    expect(commands).toEqual([]);

    // History recall is another way text becomes present: ArrowUp writes
    // the recalled value programmatically and fires no `input` event, so
    // the button can only become enabled if recall resyncs it (FS7-10
    // predicate: disabled iff the value is blank/whitespace-only).
    type(input, 'look');
    pressKey(input, 'Enter');
    expect(commands).toEqual(['look']);
    expect(input.value).toBe('');

    pressKey(input, 'ArrowUp');
    expect(input.value).toBe('look');
    expect(button.disabled).toBe(false);
  });

  it('FS7-04: Enter button stays disabled for whitespace only and returns to disabled when text is deleted back to whitespace', () => {
    const { root, input, commands } = makeTerminal();
    const button = enterButton(root);

    type(input, ' '.repeat(3));
    expect(button.disabled).toBe(true);

    type(input, '   look');
    expect(button.disabled).toBe(false);

    type(input, ' '.repeat(3));
    expect(button.disabled).toBe(true);
    expect(commands).toEqual([]);
  });

  it('FS7-06: Enter in the input reaches only the input path, so submit runs exactly once with no button double-fire', () => {
    const { root, input, commands } = makeTerminal();
    enterButton(root);

    type(input, 'look');
    pressKey(input, 'Enter');
    expect(commands).toEqual(['look']);
    expect(input.value).toBe('');
  });

  it('FS7-08: typed Enter in an empty input preserves current behaviour through the seam', () => {
    const { input, commands } = makeTerminal();

    pressKey(input, 'Enter', 'look');
    pressKey(input, 'Enter', '');

    expect(commands).toEqual(['look', '']);
    expect(input.value).toBe('');

    // The raw empty value was pushed to history: ArrowUp recalls it
    // first, then the previous command.
    pressKey(input, 'ArrowUp');
    expect(input.value).toBe('');
    pressKey(input, 'ArrowUp');
    expect(input.value).toBe('look');
  });

  it('FS7-09: submit() preserves the raw whitespace value; the guard lives only in the button disabled state', () => {
    const { terminal, root, input, commands } = makeTerminal();
    const button = enterButton(root);

    type(input, ' '.repeat(3));
    expect(button.disabled).toBe(true);

    submitDirect(terminal);
    expect(commands).toEqual([' '.repeat(3)]);
    expect(input.value).toBe('');

    pressKey(input, 'ArrowUp');
    expect(input.value).toBe(' '.repeat(3));
  });

  it('FS7-10: after submit() clears the input programmatically the Enter button is disabled again', () => {
    const { terminal, root, input, commands } = makeTerminal();
    const button = enterButton(root);

    type(input, 'look');
    expect(button.disabled).toBe(false);

    submitDirect(terminal);
    expect(commands).toEqual(['look']);
    expect(input.value).toBe('');
    expect(button.disabled).toBe(true);

    // ArrowDown is another programmatic write: it sets the value back to
    // empty without an `input` event. The preceding ArrowUp recall leaves
    // the button enabled (pinned in FS7-03), so this assertion can only
    // pass if ArrowDown resyncs the button to disabled.
    pressKey(input, 'ArrowUp');
    expect(input.value).toBe('look');

    pressKey(input, 'ArrowDown');
    expect(input.value).toBe('');
    expect(button.disabled).toBe(true);
  });

  it('FS7-13: submit at the fifty-entry history boundary drops the oldest, resets the cursor, and ArrowUp recalls the newest first', () => {
    const { input, commands } = makeTerminal();

    for (let index = 1; index <= 50; index += 1) {
      pressKey(input, 'Enter', `cmd-${index}`);
    }
    // Move the cursor away from the end so the reset is observable.
    pressKey(input, 'ArrowUp');
    pressKey(input, 'ArrowUp');
    expect(input.value).toBe('cmd-49');

    pressKey(input, 'Enter', 'cmd-51');
    expect(commands).toHaveLength(51);
    expect(commands.at(-1)).toBe('cmd-51');
    expect(input.value).toBe('');

    pressKey(input, 'ArrowUp');
    expect(input.value).toBe('cmd-51');

    for (let index = 0; index < 49; index += 1) {
      pressKey(input, 'ArrowUp');
    }
    expect(input.value).toBe('cmd-2');

    // cmd-1 was dropped at the cap: ArrowUp cannot go further back.
    pressKey(input, 'ArrowUp');
    expect(input.value).toBe('cmd-2');
  });
});

describe('Terminal.setText click-to-fill seam (FS8-45/48/49)', () => {
  it('FS8-45: setText fills the input and focuses it, submitting nothing', () => {
    const { terminal, input, commands } = makeTerminal();

    setTextDirect(terminal, 'examine brass lamp');

    expect(input.value).toBe('examine brass lamp');
    expect(input.focused).toBe(true);
    expect(commands).toEqual([]);
  });

  it('FS8-48: setText replaces the whole draft, resets the history cursor to the end, and submits nothing', () => {
    const { terminal, input, commands } = makeTerminal();

    pressKey(input, 'Enter', 'north');
    pressKey(input, 'Enter', 'south');
    expect(commands).toEqual(['north', 'south']);

    // An existing draft with the cursor parked mid-history.
    pressKey(input, 'ArrowUp');
    pressKey(input, 'ArrowUp');
    expect(input.value).toBe('north');

    setTextDirect(terminal, 'look');

    expect(input.value).toBe('look');
    expect(input.focused).toBe(true);
    expect(commands).toEqual(['north', 'south']);

    // Cursor reset to the end: ArrowUp recalls the newest entry first,
    // not the entry the cursor sat on before the fill.
    pressKey(input, 'ArrowUp');
    expect(input.value).toBe('south');
  });

  it('FS8-49: setText syncs the Enter button from the filled value in both directions', () => {
    const { terminal, root, input, commands } = makeTerminal();
    const button = enterButton(root);
    expect(button.disabled).toBe(true);

    setTextDirect(terminal, 'look');
    expect(input.value).toBe('look');
    expect(button.disabled).toBe(false);
    expect(commands).toEqual([]);

    setTextDirect(terminal, ' '.repeat(3));
    expect(input.value).toBe(' '.repeat(3));
    expect(button.disabled).toBe(true);
    expect(commands).toEqual([]);

    setTextDirect(terminal, '');
    expect(button.disabled).toBe(true);
    expect(commands).toEqual([]);
  });
});
