// TAKE-RETAKE-05..07 and 12..14: a group-take claim survives save and restore,
// a legacy save without the field is repaired on restore, and a present record
// stays authoritative. GameStateDto declares the claim record as optional, but
// the legacy and exact envelopes are read from the serialised state as a local
// shape, and an absent field means no claims. No authored bundle, real storage,
// wall clock, Math.random, network or file system is used.
import { describe, expect, it } from 'vitest';
import type { Game } from '../../src/application/Game';
import type { SaveDto } from '../../src/application/SaveDto';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { GameState, GameStateDto } from '../../src/core/GameState';
import {
  QUARANTINE_KEY,
  SAVE_KEY,
  slotKey,
} from '../../src/application/SaveManager';
import {
  booleBundle,
  booleState,
  ownerOf,
  runBooleCommand,
} from '../fixtures/booleHarness';
import {
  booleItems,
  PUDDING_BLOCKED,
  PUDDING_ID,
  ROOM_BACK_STAIRS,
  SOUP_BLOCKED,
  SOUP_ID,
  TAKEN,
  XOR_ONE_DISH,
} from '../fixtures/booleProducers';
import { commandsOf } from '../fixtures/commandReference';
import { loadVerbTable } from '../fixtures/parser';
import {
  FIXED_ISO,
  FixedClock,
  MemoryStorage,
  SEED,
  asRuntime,
  catalogueOf,
  envelopeText,
  loadGame,
  loadSaveManager,
  makeBundle,
  makeGameDependencies,
  makeStateDto,
  roundTripThroughJson,
} from '../fixtures/persistence';

const GROUP_FLAG = XOR_ONE_DISH;
const CLAIM_ROOM = ROOM_BACK_STAIRS;
// storage-schema.md §2 owns the slot key format; the raw legacy text is seeded
// directly because a re-saved slot would carry the (empty) claim record and
// bypass the restore-time repair this row tests.
const SLOT_KEY = slotKey('manual', 1);

// The claim room is declared so SaveManager.validate accepts the stub position
// and room key (storage-schema.md §8.1 reference checks).
function studyBundle(
  items: readonly ItemDefinition[] = booleItems('soup'),
): ContentBundle {
  return {
    ...booleBundle(items),
    rooms: catalogueOf([
      ...makeBundle().rooms.all,
      {
        id: CLAIM_ROOM,
        title: 'Back stairs',
        description: 'The back stairs of the study.',
        exits: [],
        entryEffects: [],
        score: 0,
      },
    ]),
  };
}

// The claim record as the save carries it: read from the serialised state as a
// local shape for the legacy and exact envelopes. An absent field means no
// claims.
interface ClaimCarrier {
  readonly claimedGroupTakes?: unknown;
}

function claimRecordOf(dto: unknown): Record<string, readonly string[]> {
  const { claimedGroupTakes } = dto as ClaimCarrier;
  return (
    (claimedGroupTakes as Record<string, readonly string[]> | undefined) ?? {}
  );
}

function persistedRecordOf(
  state: GameState,
): Record<string, readonly string[]> {
  const dto = roundTripThroughJson(asRuntime(state).toDto());
  return claimRecordOf(dto);
}

function parseEnvelope(text: string): SaveDto {
  return JSON.parse(text) as SaveDto;
}

// The stub DTO with the default lamp removed: the injected bundle declares
// only the group items, so an undeclared lamp would be invalid-content.
function validStubDto(): GameStateDto {
  return makeStateDto({
    player: {
      position: {
        worldId: 'world-stub',
        areaId: 'area-stub',
        roomId: 'room-stub-start',
      },
      inventory: [],
      lives: 3,
    },
  });
}

// A v1 save written before the field existed: no `claimedGroupTakes` key.
function legacyText(options: {
  readonly flag: boolean;
  readonly roomInventory: readonly string[];
  readonly claimedGroupTakes?: unknown;
}): string {
  const state: Record<string, unknown> = {
    ...makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: CLAIM_ROOM,
        },
        inventory: [],
        lives: 3,
      },
      rooms: { [CLAIM_ROOM]: { inventory: [...options.roomInventory] } },
      flags: options.flag ? { [GROUP_FLAG]: true } : {},
    }),
  };
  if ('claimedGroupTakes' in options) {
    state['claimedGroupTakes'] = options.claimedGroupTakes;
  }
  return envelopeText(state);
}

describe('persisted group claims', () => {
  it('TAKE-RETAKE-05: a claimed group take survives save and restore and the dropped item is retaken', async () => {
    const table = await loadVerbTable();
    const bundle = studyBundle();
    const state = booleState({
      roomId: CLAIM_ROOM,
      roomInventory: { [CLAIM_ROOM]: [SOUP_ID] },
    });
    expect(runBooleCommand(table, 'take soup', state, bundle).messages).toEqual(
      [TAKEN],
    );
    expect(runBooleCommand(table, 'drop soup', state, bundle).messages).toEqual(
      ['Dropped.'],
    );

    const storage = new MemoryStorage();
    const manager = await loadSaveManager({
      storage,
      clock: new FixedClock(),
      bundle,
    });
    manager.save(state);
    const loaded = manager.load();
    expect(loaded).toMatchObject({ ok: true, dto: { savedAt: FIXED_ISO } });
    if (!loaded.ok) throw new Error('the saved text must validate');
    // Re-validation keeps the envelope's savedAt: nothing restamps it.
    expect(manager.validate(storage.read(SAVE_KEY) ?? '')).toMatchObject({
      ok: true,
      dto: { savedAt: FIXED_ISO },
    });

    const restored = asRuntime(manager.restore(loaded.dto));
    const restoredDto = roundTripThroughJson(restored.toDto());
    expect(claimRecordOf(restoredDto)).toEqual({ [SOUP_ID]: [CLAIM_ROOM] });
    expect(restoredDto.rngSeed).toBe(SEED);
    expect(restoredDto).not.toHaveProperty('score');

    const retake = runBooleCommand(table, 'take soup', restored, bundle);

    expect(retake.messages).toEqual([TAKEN]);
    expect(retake.messages).not.toContain(SOUP_BLOCKED);
    // storage-schema.md §3.3 invariant 1: exactly one owner list holds it.
    expect(ownerOf(restored, SOUP_ID)).toBe('player');
    expect(restored.rooms[CLAIM_ROOM]?.inventory).not.toContain(SOUP_ID);
    expect(
      restored.player.inventory.filter((itemId) => itemId === SOUP_ID),
    ).toHaveLength(1);
    expect(restored.flags[GROUP_FLAG]).toBe(true);
    expect(persistedRecordOf(restored)[SOUP_ID]).toHaveLength(1);
  });

  it('TAKE-RETAKE-06: a legacy save with the flag set is repaired on restore while a false flag derives nothing', async () => {
    const table = await loadVerbTable();
    const bundle = studyBundle();
    const manager = await loadSaveManager({
      storage: new MemoryStorage(),
      clock: new FixedClock(),
      bundle,
    });

    const claimedLegacy = legacyText({
      flag: true,
      roomInventory: [SOUP_ID],
    });
    const repaired = asRuntime(manager.restore(parseEnvelope(claimedLegacy)));
    expect(persistedRecordOf(repaired)).toEqual({
      [SOUP_ID]: [CLAIM_ROOM],
    });
    const retake = runBooleCommand(table, 'take soup', repaired, bundle);
    expect(retake.messages).toEqual([TAKEN]);
    expect(retake.messages).not.toContain(SOUP_BLOCKED);
    expect(retake.effects.map((effect) => String(effect.kind))).not.toContain(
      'claim-group-take',
    );

    const unclaimedLegacy = legacyText({
      flag: false,
      roomInventory: [SOUP_ID],
    });
    const fresh = asRuntime(manager.restore(parseEnvelope(unclaimedLegacy)));
    expect(persistedRecordOf(fresh)).toEqual({});
    const firstTake = runBooleCommand(table, 'take soup', fresh, bundle);
    expect(firstTake.messages).toEqual([TAKEN]);
    expect(firstTake.changedFlags).toEqual([GROUP_FLAG]);
    expect(firstTake.effects.map((effect) => String(effect.kind))).toContain(
      'claim-group-take',
    );
    expect(persistedRecordOf(fresh)).toEqual({
      [SOUP_ID]: [CLAIM_ROOM],
    });
  });

  it('TAKE-RETAKE-07: legacy repair marks every item whose group flag is set, widening the retake exception to a never-claimed sibling', async () => {
    const table = await loadVerbTable();
    const bundle = studyBundle(booleItems('soup', 'pudding'));
    const manager = await loadSaveManager({
      storage: new MemoryStorage(),
      clock: new FixedClock(),
      bundle,
    });
    const siblingLegacy = legacyText({
      flag: true,
      roomInventory: [PUDDING_ID],
    });
    const restored = asRuntime(manager.restore(parseEnvelope(siblingLegacy)));

    // Accepted consequence of the repair: the flag alone cannot name the
    // claimer, so both rows sharing it are recorded.
    expect(persistedRecordOf(restored)).toEqual({
      [SOUP_ID]: [CLAIM_ROOM],
      [PUDDING_ID]: [CLAIM_ROOM],
    });
    const pudding = runBooleCommand(table, 'take pudding', restored, bundle);
    expect(pudding.messages).toEqual([TAKEN]);
    expect(pudding.messages).not.toContain(PUDDING_BLOCKED);
  });

  it('TAKE-RETAKE-12: validation accepts an absent and a well-formed claim record', async () => {
    const bundle = studyBundle();
    const manager = await loadSaveManager({
      storage: new MemoryStorage(),
      clock: new FixedClock(),
      bundle,
    });
    const exact = { [SOUP_ID]: [CLAIM_ROOM] };

    const absent = manager.validate(envelopeText(validStubDto()));
    expect(absent.ok).toBe(true);
    if (!absent.ok) throw new Error('the absent record must validate');
    expect(absent.dto.state).not.toHaveProperty('claimedGroupTakes');

    const present = manager.validate(
      envelopeText({ ...validStubDto(), claimedGroupTakes: exact }),
    );
    expect(present.ok).toBe(true);
    if (!present.ok) throw new Error('the well-formed record must validate');
    expect(claimRecordOf(present.dto.state)).toEqual(exact);

    // Restore reads the absent field as an empty record.
    const absentRestored = asRuntime(manager.restore(absent.dto));
    expect(claimRecordOf(absentRestored.toDto())).toEqual({});
  });

  it('TAKE-RETAKE-13: a malformed claim record is invalid-shape and a failed import leaves the live save and quarantine untouched', async () => {
    const bundle = studyBundle();
    const manager = await loadSaveManager({
      storage: new MemoryStorage(),
      clock: new FixedClock(),
      bundle,
    });
    const malformed: readonly unknown[] = [
      42,
      { [SOUP_ID]: CLAIM_ROOM },
      { [SOUP_ID]: [1] },
      [{ [SOUP_ID]: [CLAIM_ROOM] }],
    ];
    for (const claimedGroupTakes of malformed) {
      const text = envelopeText({ ...validStubDto(), claimedGroupTakes });
      expect(manager.validate(text)).toEqual({
        ok: false,
        reason: 'invalid-shape',
      });
    }

    const live = envelopeText(validStubDto());
    const quarantine = JSON.stringify({
      quarantinedAt: FIXED_ISO,
      reason: 'invalid-json',
      raw: '{ old bad save',
    });
    const seeded = new MemoryStorage({
      [SAVE_KEY]: live,
      [QUARANTINE_KEY]: quarantine,
    });
    const saveManager = await loadSaveManager({
      storage: seeded,
      clock: new FixedClock(),
      bundle,
    });
    const game = await loadGame(
      makeGameDependencies({ storage: seeded, saveManager }),
    );
    const before = seeded.snapshot();

    const result = game.importSave(
      envelopeText({ ...validStubDto(), claimedGroupTakes: 42 }),
    );

    expect(result).toEqual({ ok: false, reason: 'invalid-shape' });
    expect(seeded.snapshot()).toEqual(before);
  });

  it('TAKE-RETAKE-14: every load, slot-load, import and continue path applies the same repair and writes no key', async () => {
    const table = await loadVerbTable();
    const bundle = studyBundle();
    const legacy = legacyText({ flag: true, roomInventory: [SOUP_ID] });
    const legacyEnvelope = parseEnvelope(legacy);

    // SaveManager.restore directly.
    const directManager = await loadSaveManager({
      storage: new MemoryStorage(),
      clock: new FixedClock(),
      bundle,
    });
    const direct = asRuntime(directManager.restore(legacyEnvelope));
    expect(persistedRecordOf(direct)).toEqual({
      [SOUP_ID]: [CLAIM_ROOM],
    });
    expect(
      runBooleCommand(table, 'take soup', direct, bundle).messages,
    ).toEqual([TAKEN]);

    const assertPath = async (
      storage: MemoryStorage,
      runPath: (game: Game) => void,
    ): Promise<void> => {
      const manager = await loadSaveManager({
        storage,
        clock: new FixedClock(),
        bundle,
      });
      const game = await loadGame(
        makeGameDependencies({ storage, saveManager: manager, bundle }),
      );
      const before = storage.snapshot();

      runPath(game);

      // restore writes no storage key (storage-schema.md §7).
      expect(storage.snapshot()).toEqual(before);
      const reference = game.getViewData().commandReference;
      expect(reference === undefined ? [] : commandsOf(reference)).toContain(
        'take ',
      );
      const events = game.submit('take soup');
      const messages = events.flatMap((event) =>
        event.type === 'message' ? [event.text] : [],
      );
      expect(messages).toContain(TAKEN);
      expect(messages).not.toContain(SOUP_BLOCKED);
    };

    // load meta action.
    await assertPath(new MemoryStorage({ [SAVE_KEY]: legacy }), (game) => {
      game.submit('load');
    });

    // load-slot meta action (manual slot 1).
    await assertPath(new MemoryStorage({ [SLOT_KEY]: legacy }), (game) => {
      game.submit('load 1');
    });

    // import: the file's savedAt is preserved, never restamped.
    let importedSavedAt: string | undefined;
    await assertPath(new MemoryStorage(), (game) => {
      const result = game.importSave(legacy);
      importedSavedAt = result.ok ? result.dto.savedAt : undefined;
    });
    expect(importedSavedAt).toBe(FIXED_ISO);

    // continueGame.
    await assertPath(new MemoryStorage(), (game) => {
      game.continueGame(legacyEnvelope);
    });
  });
});
