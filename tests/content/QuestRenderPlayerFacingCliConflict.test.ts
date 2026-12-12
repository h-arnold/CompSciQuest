// PF-04 conflict-with-out evidence for the player-facing quest renderer
// (slice quest-render-player-facing). A grammar error wins over a supplied
// --out: exit 1, empty stdout, exactly the updated usage line on stderr and no
// file written, in both flag orders for both conflicting flags. Everything runs
// through runCli with the in-memory ContentIo fake: no real card set,
// filesystem, clock or network.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import type { MemoryContentIo } from '../fixtures/contentToolchain';
import {
  CLI_AREA_ID,
  UPDATED_RENDER_USAGE,
  cliRenderIo,
} from '../fixtures/questRenderPlayerFacingCli';

const CONFLICT_OUT_PATH = '/virtual/root/conflict/render.md';

function conflict(...flags: readonly string[]): readonly string[] {
  return ['render', CLI_AREA_ID, '--player-facing', ...flags];
}

const conflictCases: [string, readonly string[]][] = [
  [
    '--refs-only before --out',
    conflict('--refs-only', '--out', CONFLICT_OUT_PATH),
  ],
  [
    '--out before --refs-only',
    conflict('--out', CONFLICT_OUT_PATH, '--refs-only'),
  ],
  [
    '--outline-only before --out',
    conflict('--outline-only', '--out', CONFLICT_OUT_PATH),
  ],
  [
    '--out before --outline-only',
    conflict('--out', CONFLICT_OUT_PATH, '--outline-only'),
  ],
];

describe('content:render player-facing conflict with --out (quests.md §8 Player-facing mode — Flag grammar, PF-04)', () => {
  it.each(conflictCases)(
    'PF-04: %s exits 1 with the usage line on stderr and writes no --out file',
    (_label, argv) => {
      const io: MemoryContentIo = cliRenderIo();
      const result = runCli(argv, io);

      expect(result.exitCode).toBe(1);
      expect(result.stdout).toEqual([]);
      expect(result.stderr).toEqual([UPDATED_RENDER_USAGE]);
      expect(io.writes).toEqual([]);
      expect(io.exists(CONFLICT_OUT_PATH)).toBe(false);
    },
  );
});
