// P-01 to P-07 — typed slot aliases through the shared pure MetaAction parser.
// Canonical contract: application-and-ui.md §4.1. The parser is loaded by name
// through the module record so a missing export is a deterministic, named red
// failure rather than a whole-file import error. No storage, clock, random
// source or DOM is used.
import { describe, expect, it } from 'vitest';
import { importModule } from '../fixtures/persistence';

async function parse(raw: string): Promise<unknown> {
  const module = await importModule('../../src/application/MetaAction');
  const parser = module['metaActionOf'];
  expect(
    parser,
    'metaActionOf must be exported from src/application/MetaAction.ts (application-and-ui.md §4.1)',
  ).toBeTypeOf('function');
  return (parser as (input: string) => unknown)(raw);
}

describe('Slot aliases — shared MetaAction parser (application-and-ui.md §4.1)', () => {
  it('P-01: save 1 to save 5 produce save-slot with the typed number in the manual bank', async () => {
    for (let slot = 1; slot <= 5; slot += 1) {
      expect(await parse(`save ${slot}`)).toEqual({
        kind: 'save-slot',
        slot,
      });
    }
  });

  it('P-01: existing meta aliases still parse alongside the new slot variants', async () => {
    expect(await parse('save')).toEqual({ kind: 'save' });
    expect(await parse('load')).toEqual({ kind: 'load' });
    expect(await parse('download')).toEqual({ kind: 'download' });
    expect(await parse('restart')).toEqual({ kind: 'restart' });
    expect(await parse('import {"version":1}')).toEqual({
      kind: 'import',
      text: '{"version":1}',
    });
  });

  it('P-02: load 1 to load 5 produce load-slot with the manual bank', async () => {
    for (let slot = 1; slot <= 5; slot += 1) {
      expect(await parse(`load ${slot}`)).toEqual({
        kind: 'load-slot',
        slot,
        bank: 'manual',
      });
    }
  });

  it('P-03: load auto 1 to load auto 5 produce load-slot with the auto bank', async () => {
    for (let slot = 1; slot <= 5; slot += 1) {
      expect(await parse(`load auto ${slot}`)).toEqual({
        kind: 'load-slot',
        slot,
        bank: 'auto',
      });
    }
  });

  it('P-04: terminal alias and panel button share one pure, stable classification', async () => {
    // A slot button submits the same raw string through Game.submit as the
    // terminal, so the two routes must resolve to one identical MetaAction.
    // Repeated classification must not depend on earlier calls.
    expect(await parse('save 3')).toEqual({
      kind: 'save-slot',
      slot: 3,
    });
    await parse('load auto 2');
    await parse('save 4');
    expect(await parse('save 3')).toEqual({
      kind: 'save-slot',
      slot: 3,
    });
    expect(await parse('load auto 2')).toEqual({
      kind: 'load-slot',
      slot: 2,
      bank: 'auto',
    });
  });

  it('P-05: out of range slot numbers emit no slot meta action', async () => {
    for (const raw of ['save 0', 'save 6', 'load 0', 'load 6']) {
      expect(await parse(raw)).toBeUndefined();
    }
  });

  it('P-06: non numeric slot tokens emit no slot meta action', async () => {
    for (const raw of ['save abc', 'load abc']) {
      expect(await parse(raw)).toBeUndefined();
    }
  });

  it('P-07: there is no save auto alias', async () => {
    expect(await parse('save auto 1')).toBeUndefined();
    expect(await parse('save auto 5')).toBeUndefined();
  });
});
