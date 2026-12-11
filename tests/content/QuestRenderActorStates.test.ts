// Red tests for SD-05/SD-06 (specialdesc-removal slice; quests.md §6, §8;
// UD 2026-12-11). These live apart from QuestRenderArtefacts.test.ts, which
// sat at the 600-line cap before this slice. Everything runs through runCli
// with an in-memory ContentIo fake except the direct slotLabel pins, whose
// matrix contract is stated in terms of that resolver.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import { slotLabel } from '../../tools/content/render/artefacts/labels';
import { MemoryContentIo } from '../fixtures/contentToolchain';
import {
  AREA_ID,
  NPCS_PATH,
  STATE_READY,
  stdoutOf,
  type Data,
  type RenderRun,
} from '../fixtures/questRender';
import { sectionOf } from '../fixtures/questRenderR2';
import { actorsQuest, r2bIo } from '../fixtures/questRenderR2b';

function expectOk(run: RenderRun): string {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

// SD-05 deliberate remainder: the renderer input below carries a stray
// `specialDesc` key on every actor state. The printers are total over
// malformed catalogue data, so the stray key must print nothing.
function strayActorStateIo(): MemoryContentIo {
  const base = r2bIo([actorsQuest()]);
  return new MemoryContentIo(
    base.listFiles('').map((path) => {
      if (path !== NPCS_PATH) return { path, text: base.contentOf(path) };
      const data = JSON.parse(base.contentOf(path)) as Data;
      const states = data['actorStates'] as Data[];
      for (const [index, state] of states.entries()) {
        state['specialDesc'] = `Stray special text ${index + 1}.`;
      }
      return { path, text: JSON.stringify(data) };
    }),
  );
}

describe('quest render actor states (quests.md §6, §8)', () => {
  it('SD-05: refed actor states print stateDesc only in ref order and a stray specialDesc key prints nothing', () => {
    const out = expectOk(runCli(['render', AREA_ID], strayActorStateIo()));
    const grouped = sectionOf(out, 'step-actor-print');
    expect(grouped).not.toBe('');
    expect(grouped.indexOf('Recruited.')).toBeGreaterThanOrEqual(0);
    expect(grouped.indexOf('Ready to explain.')).toBeGreaterThan(
      grouped.indexOf('Recruited.'),
    );
    expect(grouped).not.toContain('Stray special text');
  });

  // SD-06 deliberate remainder: the entry data below carries a stray
  // `specialDesc` key. It must never be consulted as a label source.
  it('SD-06: actorStates slot label is stateDesc when non-blank, else the bare id, and never consults specialDesc', () => {
    const entryWith = (data: Data) => ({
      id: STATE_READY,
      data,
      cardPath: NPCS_PATH,
    });

    expect(
      slotLabel(
        'actorStates',
        STATE_READY,
        entryWith({
          stateDesc: 'Ready to explain.',
          specialDesc: 'Stray special text 1.',
        }),
      ),
    ).toBe('Ready to explain.');
    expect(
      slotLabel(
        'actorStates',
        STATE_READY,
        entryWith({ stateDesc: '', specialDesc: 'Stray special text 1.' }),
      ),
    ).toBe(STATE_READY);
    expect(
      slotLabel(
        'actorStates',
        STATE_READY,
        entryWith({ specialDesc: 'Stray special text 1.' }),
      ),
    ).toBe(STATE_READY);
    expect(slotLabel('actorStates', STATE_READY, undefined)).toBe(STATE_READY);
  });
});
