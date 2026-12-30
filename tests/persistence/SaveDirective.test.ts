// PD-SAVE-01 envelope contracts (S-PDSAVE-01..08). The one-liner under test is
// single-sourced in tools/enhancement/instruction.txt; tests derive it lazily
// from tests/fixtures/instruction.ts and never pin a literal copy.
// Canonical contracts: docs/developer/storage-schema.md §§2, 3.1, 8.1, 10, 11.
import { describe, expect, it } from 'vitest';
import {
  CURSOR_KEY,
  QUARANTINE_KEY,
  SAVE_KEY,
  slotKey,
} from '../../src/application/SaveManager';
import {
  FIXED_ISO,
  FixedClock,
  MemoryStorage,
  envelopeText,
  loadGame,
  loadSaveManager,
  makeBundle,
  makeEnvelope,
  makeGameDependencies,
  makeRuntimeState,
  makeStateDto,
} from '../fixtures/persistence';
import {
  instructionFields,
  readInstructionText,
} from '../fixtures/instruction';
import { loadSlotsManager, slotDependencies } from '../fixtures/slots';

const DIRECTIVE_KEYS = ['context', 'guidance', 'notes'] as const;
const byName = (a: string, b: string): number => a.localeCompare(b);
const ENVELOPE_KEYS = [
  ...DIRECTIVE_KEYS,
  'savedAt',
  'state',
  'version',
].toSorted(byName);

function manager(storage: MemoryStorage = new MemoryStorage()) {
  return loadSaveManager({
    storage,
    clock: new FixedClock(),
    bundle: makeBundle(),
  });
}

describe('save directive envelope (PD-SAVE-01)', () => {
  it('S-PDSAVE-01: buildDto emits context, notes and guidance with the verbatim instruction text', async () => {
    const saveManager = await manager();
    const state = makeStateDto();

    const dto = saveManager.buildDto(state);

    // storage-schema.md §2/§3.1: the three fields are additive v1 fields.
    expect(Object.keys(dto).toSorted(byName)).toEqual(ENVELOPE_KEYS);
    const fields = instructionFields();
    expect(dto.context).toBe(fields.context);
    expect(dto.notes).toBe(fields.notes);
    expect(dto.guidance).toBe(fields.guidance);
    expect(dto.version).toBe(1);
    expect(dto.savedAt).toBe(FIXED_ISO);
    expect(dto.state).toEqual(state);
  });

  it('S-PDSAVE-02: save writes the live key once with all three fields and leaves quarantine untouched', async () => {
    const storage = new MemoryStorage();
    const saveManager = await manager(storage);
    const state = makeStateDto();

    saveManager.save(state);

    expect(storage.writes).toHaveLength(1);
    expect(storage.writes[0]?.key).toBe(SAVE_KEY);
    const written = JSON.parse(storage.writes[0]?.json ?? 'null') as Record<
      string,
      unknown
    >;
    expect(Object.keys(written).toSorted(byName)).toEqual(ENVELOPE_KEYS);
    const fields = instructionFields();
    expect(written['context']).toBe(fields.context);
    expect(written['notes']).toBe(fields.notes);
    expect(written['guidance']).toBe(fields.guidance);
    expect(storage.read(QUARANTINE_KEY)).toBeNull();
  });

  it('S-PDSAVE-03: manual and auto slot writes carry the same three fields as the live save', async () => {
    const storage = new MemoryStorage();
    const saveManager = await loadSlotsManager(slotDependencies(storage));
    const state = makeStateDto({ turn: 7 });

    saveManager.saveSlot('manual', 2, state);
    saveManager.saveSlot('auto', 1, state);

    const manual = JSON.parse(
      storage.read(slotKey('manual', 2)) ?? 'null',
    ) as Record<string, unknown>;
    const auto = JSON.parse(
      storage.read(slotKey('auto', 1)) ?? 'null',
    ) as Record<string, unknown>;
    expect(Object.keys(manual).toSorted(byName)).toEqual(ENVELOPE_KEYS);
    expect(Object.keys(auto).toSorted(byName)).toEqual(ENVELOPE_KEYS);
    const fields = instructionFields();
    for (const written of [manual, auto]) {
      expect(written['context']).toBe(fields.context);
      expect(written['notes']).toBe(fields.notes);
      expect(written['guidance']).toBe(fields.guidance);
    }
    expect(storage.read(CURSOR_KEY)).toBe('2');
    expect(storage.read(SAVE_KEY)).toBeNull();
  });

  it('S-PDSAVE-04: download carries the three fields and writes no storage key', async () => {
    const calls: Array<{ readonly filename: string; readonly text: string }> =
      [];
    const storage = new MemoryStorage();
    const saveManager = await manager(storage);
    const initialState = makeRuntimeState(makeStateDto());
    const game = await loadGame(
      makeGameDependencies({
        storage,
        saveManager,
        initialState,
        downloadFile(filename: string, text: string): void {
          calls.push({ filename, text });
        },
      }),
    );

    game.download();

    expect(calls).toHaveLength(1);
    expect(calls[0]?.filename).toMatch(/^compsciquest-save-.+\.json$/u);
    const downloaded = JSON.parse(calls[0]?.text ?? 'null') as Record<
      string,
      unknown
    >;
    expect(Object.keys(downloaded).toSorted(byName)).toEqual(ENVELOPE_KEYS);
    const fields = instructionFields();
    expect(downloaded['context']).toBe(fields.context);
    expect(downloaded['notes']).toBe(fields.notes);
    expect(downloaded['guidance']).toBe(fields.guidance);
    expect(storage.writes).toHaveLength(0);
    expect(storage.snapshot()).toEqual({});
  });

  it('S-PDSAVE-05: validate accepts a save carrying the three fields and returns them', async () => {
    const saveManager = await manager();
    const state = makeStateDto();
    const fields = instructionFields();
    const text = JSON.stringify({
      version: 1,
      savedAt: FIXED_ISO,
      state,
      ...fields,
    });

    const result = saveManager.validate(text);

    if (!result.ok) {
      throw new Error(
        `validate rejected the field-bearing save: ${result.reason}`,
      );
    }
    expect(Object.keys(result.dto).toSorted(byName)).toEqual(ENVELOPE_KEYS);
    expect(result.dto.context).toBe(fields.context);
    expect(result.dto.notes).toBe(fields.notes);
    expect(result.dto.guidance).toBe(fields.guidance);
    expect(result.dto.state).toEqual(state);
  });

  it('S-PDSAVE-06: validate accepts an older save without the fields and normalises its dto', async () => {
    const state = makeStateDto();
    const olderText = JSON.stringify({
      version: 1,
      savedAt: FIXED_ISO,
      state,
    });
    const storage = new MemoryStorage({ [SAVE_KEY]: olderText });
    const saveManager = await manager(storage);

    const result = saveManager.validate(olderText);

    if (!result.ok) {
      throw new Error(`validate rejected the older save: ${result.reason}`);
    }
    expect(Object.keys(result.dto).toSorted(byName)).toEqual(ENVELOPE_KEYS);
    const fields = instructionFields();
    expect(result.dto.context).toBe(fields.context);
    expect(result.dto.notes).toBe(fields.notes);
    expect(result.dto.guidance).toBe(fields.guidance);
    expect(result.dto.state).toEqual(state);
    expect(storage.read(SAVE_KEY)).toBe(olderText);
    expect(storage.writes).toHaveLength(0);
  });

  it('S-PDSAVE-07: generated saveDirective fields match instruction.txt byte for byte', async () => {
    const generated = await import('../../src/application/saveDirective');
    const expected = readInstructionText();

    expect(generated.saveDirectiveFields()).toEqual({
      context: expected,
      notes: expected,
      guidance: expected,
    });
  });

  it('S-PDSAVE-08: shared envelope helpers derive the three canonical fields', () => {
    const expected = {
      version: 1,
      savedAt: FIXED_ISO,
      state: makeStateDto(),
      ...instructionFields(),
    };

    const envelope = envelopeText(makeStateDto());
    expect(makeEnvelope()).toEqual(expected);
    expect(JSON.parse(envelope)).toEqual(expected);
  });
});
