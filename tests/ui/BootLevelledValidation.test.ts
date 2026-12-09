// GAP-TC-04: boot receives levelled problems from validateContent, logs
// warnings and throws only on errors (application-and-ui.md §3.3; the user
// decision of 2026-12-08 recorded in the branch matrix). The DOM and every
// collaborator are in-memory fakes; no real document, storage or clock exists.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadBootstrap, restoreDocument, runBootstrap } from '../fixtures/ui';
import { makeBootSetup } from '../fixtures/uiSetup';
import type { ContentProblem, ValidateContent } from '../fixtures/content';

afterEach(() => {
  restoreDocument();
  vi.restoreAllMocks();
});

function levelled(problems: readonly ContentProblem[]): ValidateContent {
  return () => problems;
}

describe('GAP-TC-04: boot is levelled', () => {
  it('GAP-TC-04: a warning-only result does not stop boot, an error-level one does', async () => {
    const bootstrap = await loadBootstrap();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const warningSetup = makeBootSetup({
      validate: levelled([
        { level: 'warning', message: 'Scoped alias shadow warning' },
      ]),
    });
    const booted = await runBootstrap(bootstrap, warningSetup.dependencies);
    expect(
      booted.game,
      'boot continues after a warning and builds the game window',
    ).toBe(warningSetup.game);
    expect(warningSetup.page.body.querySelector('.window')).not.toBeNull();
    expect(
      warn,
      'the warning is logged through console.warn with its marker',
    ).toHaveBeenCalledWith('Content warning: Scoped alias shadow warning');

    restoreDocument();
    warn.mockClear();

    const errorSetup = makeBootSetup({
      validate: levelled([
        { level: 'error', message: 'Undeclared room in alias scope' },
      ]),
    });
    await expect(
      runBootstrap(bootstrap, errorSetup.dependencies),
    ).rejects.toThrow('Undeclared room in alias scope');
    expect(
      errorSetup.page.body.querySelector('.window'),
      'nothing renders when an error-level problem fails boot',
    ).toBeNull();
    expect(
      warn,
      'an error throws instead of being logged as a warning',
    ).not.toHaveBeenCalled();
  });
});
