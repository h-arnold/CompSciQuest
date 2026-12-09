// UN-01..UN-10, UN-12 (runtime half), UN-14 and UN-17: the generated unlock nudge.
// A bare `unlock <target>` speaks the target item's authored `unlockNudge` when
// it declares a non-blank one, otherwise the static fallback
// (application-and-ui.md §5.1/§5.2; areas.md N5). Every object is an in-memory
// fixture: no authored YAML, real storage, wall clock, random source or network.
// UN-14 and UN-17 read the committed catalogue through the authored fixture.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { Command } from '../../src/core/commands/Command';
import { UNKNOWN_COMMAND_MESSAGE } from '../../src/core/commands/verbs/worldHandlers';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState } from '../../src/core/GameState';
import type { TurnContext } from '../../src/core/TurnContext';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import { scopedAliases } from '../fixtures/aliases';
import { authoredBundle, authoredState } from '../fixtures/authored';
import { loadVerbTable, type VerbTableLike } from '../fixtures/parser';
import {
  catalogueOf,
  makeRuntimeState,
  makeStateDto,
} from '../fixtures/persistence';
import {
  messageTexts,
  stateSnapshot,
  W7_AREA_ID,
  W7_CABINET_ID,
  W7_ROOM_ID,
  W7_WORLD_ID,
  w7UnlockBundle,
  w7UnlockContext,
  w7UnlockState,
} from '../fixtures/wardW7Infrastructure';

// The content-approved fallback (application-and-ui.md §5.1).
const STATIC_NUDGE = 'That lock wants a key in hand. Try the key first.';
// Deliberately mixed case and Markdown so UN-09 can prove nothing transforms it.
const AUTHORED_NUDGE =
  'Mind the Capitals: `Practice Key` turns it.  Two spaces stay.';
const TWIN_ALIAS = 'twin widget';
const TWIN_A_ID = 'item-twin-a';
const TWIN_B_ID = 'item-twin-b';

function withCabinetField(field: Record<string, unknown>): ContentBundle {
  const bundle = w7UnlockBundle();
  return {
    ...bundle,
    items: catalogueOf(
      bundle.items.all.map((item): ItemDefinition =>
        item.id === W7_CABINET_ID ? { ...item, ...field } : item,
      ),
    ),
  };
}

function roomState(roomInventory: readonly string[]): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: W7_WORLD_ID,
          areaId: W7_AREA_ID,
          roomId: W7_ROOM_ID,
        },
        inventory: [],
        lives: 3,
      },
      rooms: { [W7_ROOM_ID]: { inventory: [...roomInventory] } },
      flags: {},
    }),
  );
}

function handleRaw(
  table: VerbTableLike,
  raw: string,
  state: GameState,
  bundle: ContentBundle,
): readonly Effect[] {
  const command: Command = resolveGameCommand(raw, state, bundle);
  const context: TurnContext = { ...w7UnlockContext(state), bundle, command };
  const handler = table.getCommandHandler(command);
  expect(
    handler,
    `the command resolved from '${raw}' must have a verb handler`,
  ).toBeTypeOf('function');
  return handler?.(command, context) ?? [];
}

function expectSingleMessage(effects: readonly Effect[], text: string): void {
  expect(effects).toEqual([{ kind: 'message', text }]);
}

// The plain unknown path: no reply on the command and the fixed in-voice line.
async function expectPlainUnknownTurn(
  raw: string,
  state: GameState,
  bundle: ContentBundle,
): Promise<void> {
  const table = await loadVerbTable();
  const before = stateSnapshot(state);
  expect(
    resolveGameCommand(raw, state, bundle),
    `'${raw}' must keep the plain unknown reply`,
  ).toEqual({ kind: 'unknown', raw });
  expectSingleMessage(
    handleRaw(table, raw, state, bundle),
    UNKNOWN_COMMAND_MESSAGE,
  );
  expect(stateSnapshot(state)).toBe(before);
}

describe('bare unlock nudge (application-and-ui.md §5.1/§5.2; areas.md N5)', () => {
  it('UN-01: bare unlock of one visible nudge item speaks its unlockNudge', async () => {
    const table = await loadVerbTable();
    const bundle = withCabinetField({ unlockNudge: AUTHORED_NUDGE });

    for (const raw of [
      'unlock practice cabinet',
      'unlock the practice cabinet',
    ]) {
      for (const alreadyUnlocked of [false, true]) {
        const base = w7UnlockState(false);
        const state: GameState = alreadyUnlocked
          ? {
              ...base,
              flags: { ...base.flags, [`unlocked:${W7_CABINET_ID}`]: true },
            }
          : base;
        const before = stateSnapshot(state);

        expect(
          resolveGameCommand(raw, state, bundle),
          `${raw} with unlocked: ${String(alreadyUnlocked)}`,
        ).toEqual({ kind: 'unknown', raw, reply: AUTHORED_NUDGE });
        expectSingleMessage(
          handleRaw(table, raw, state, bundle),
          AUTHORED_NUDGE,
        );
        expect(stateSnapshot(state)).toBe(before);
      }
    }
  });

  it('UN-02: a resolved item without unlockNudge keeps the static fallback', async () => {
    const table = await loadVerbTable();
    const state = w7UnlockState(false);
    const before = stateSnapshot(state);
    const raw = 'unlock practice cabinet';

    expect(resolveGameCommand(raw, state, w7UnlockBundle())).toEqual({
      kind: 'unknown',
      raw,
      reply: STATIC_NUDGE,
    });
    expectSingleMessage(
      handleRaw(table, raw, state, w7UnlockBundle()),
      STATIC_NUDGE,
    );
    expect(stateSnapshot(state)).toBe(before);
  });

  it('UN-03: an unknown word or a declared but invisible item keeps the plain unknown reply', async () => {
    const bundle = w7UnlockBundle();
    const state = roomState([]);

    for (const raw of ['unlock nonsense', 'unlock practice cabinet']) {
      await expectPlainUnknownTurn(raw, state, bundle);
    }
  });

  it('UN-04: an ambiguous name phase keeps the plain unknown reply instead of guessing', async () => {
    const base = w7UnlockBundle();
    const bundle: ContentBundle = {
      ...base,
      items: catalogueOf([
        ...base.items.all,
        {
          id: TWIN_A_ID,
          name: 'Twin widget A',
          aliases: scopedAliases(TWIN_ALIAS),
          portable: true,
          description: 'One twin.',
          initialRoom: W7_ROOM_ID,
        },
        {
          id: TWIN_B_ID,
          name: 'Twin widget B',
          aliases: scopedAliases(TWIN_ALIAS),
          portable: true,
          description: 'The other twin.',
          initialRoom: W7_ROOM_ID,
        },
      ]),
    };
    const state = roomState([TWIN_A_ID, TWIN_B_ID]);

    await expectPlainUnknownTurn(`unlock ${TWIN_ALIAS}`, state, bundle);
  });

  it('UN-05: an incomplete preposition pair keeps the plain unknown reply', async () => {
    const state = w7UnlockState(true);
    for (const raw of [
      'unlock with practice cabinet',
      'unlock practice key with',
    ]) {
      await expectPlainUnknownTurn(raw, state, w7UnlockBundle());
    }
  });

  it('UN-06: bare unlock with no target keeps the plain unknown reply', async () => {
    await expectPlainUnknownTurn(
      'unlock',
      w7UnlockState(true),
      w7UnlockBundle(),
    );
  });

  it('UN-07: the pair forms never speak a nudge and keep the handler replies', async () => {
    const table = await loadVerbTable();
    const nudged = withCabinetField({ unlockNudge: AUTHORED_NUDGE });

    for (const raw of [
      'unlock practice key practice cabinet',
      'unlock practice key with practice cabinet',
    ]) {
      const texts = messageTexts(
        handleRaw(table, raw, w7UnlockState(true), nudged),
      );
      expect(texts, raw).toEqual(['You unlock it.']);
      expect(texts, raw).not.toContain(AUTHORED_NUDGE);
    }

    const withUnlockText = withCabinetField({
      unlockNudge: AUTHORED_NUDGE,
      unlockText: 'The cabinet clicks open.',
    });
    const carriedKey = w7UnlockState(true);
    expect(
      messageTexts(
        handleRaw(
          table,
          'unlock practice key with practice cabinet',
          carriedKey,
          withUnlockText,
        ),
      ),
    ).toEqual(['The cabinet clicks open.']);

    const unlockedBase = w7UnlockState(true);
    const unlockedState: GameState = {
      ...unlockedBase,
      flags: { ...unlockedBase.flags, [`unlocked:${W7_CABINET_ID}`]: true },
    };
    expect(
      messageTexts(
        handleRaw(
          table,
          'unlock practice key with practice cabinet',
          unlockedState,
          nudged,
        ),
      ),
    ).toEqual(['It is already unlocked.']);

    const refusing = withCabinetField({
      unlockNudge: AUTHORED_NUDGE,
      unlockedBy: ['item-other-key'],
    });
    const refusal = messageTexts(
      handleRaw(
        table,
        'unlock practice key with practice cabinet',
        w7UnlockState(true),
        refusing,
      ),
    );
    expect(refusal).toHaveLength(1);
    expect(refusal[0]).toContain('only turns for');
    expect(refusal).not.toContain(AUTHORED_NUDGE);
  });

  it('UN-08: the nudge is feedback only for both the per-item and fallback text', async () => {
    const table = await loadVerbTable();
    const cases = [
      {
        bundle: withCabinetField({ unlockNudge: AUTHORED_NUDGE }),
        text: AUTHORED_NUDGE,
      },
      { bundle: w7UnlockBundle(), text: STATIC_NUDGE },
    ];

    for (const { bundle, text } of cases) {
      const state = w7UnlockState(false);
      const before = stateSnapshot(state);
      const effects = handleRaw(
        table,
        'unlock practice cabinet',
        state,
        bundle,
      );

      expect(
        effects.map((effect) => effect.kind),
        text,
      ).toEqual(['message']);
      expect(
        effects.filter((effect) => effect.kind === 'set-flag'),
        'the nudge must not set a flag',
      ).toEqual([]);
      expect(
        effects.filter((effect) => effect.kind === 'transfer-item'),
        'the nudge must not move an item',
      ).toEqual([]);
      expectSingleMessage(effects, text);
      expect(stateSnapshot(state)).toBe(before);
    }
  });

  it('UN-09: the authored nudge is spoken byte-for-byte', async () => {
    const table = await loadVerbTable();
    const bundle = withCabinetField({ unlockNudge: AUTHORED_NUDGE });
    const state = w7UnlockState(false);
    const raw = 'unlock practice cabinet';

    expect(resolveGameCommand(raw, state, bundle)).toEqual({
      kind: 'unknown',
      raw,
      reply: AUTHORED_NUDGE,
    });
    expect(handleRaw(table, raw, state, bundle)).toEqual([
      { kind: 'message', text: AUTHORED_NUDGE },
    ]);
  });

  it('UN-10: a resolvable non-item target keeps the static fallback', () => {
    const actorState = authoredState({
      roomId: 'room-assistance-demonstration',
    });
    expect(
      resolveGameCommand('unlock mateo', actorState, authoredBundle),
    ).toEqual({ kind: 'unknown', raw: 'unlock mateo', reply: STATIC_NUDGE });

    const sceneryState = authoredState({ roomId: 'room-threading-order' });
    expect(
      resolveGameCommand('unlock shade cards', sceneryState, authoredBundle),
    ).toEqual({
      kind: 'unknown',
      raw: 'unlock shade cards',
      reply: STATIC_NUDGE,
    });
  });

  it('UN-12: a blank authored nudge is absent, so the bare unlock speaks the static fallback', async () => {
    const table = await loadVerbTable();
    for (const blank of ['', ' '.repeat(3)]) {
      const bundle = withCabinetField({ unlockNudge: blank });
      const state = w7UnlockState(false);
      const raw = 'unlock practice cabinet';

      expect(resolveGameCommand(raw, state, bundle)).toEqual({
        kind: 'unknown',
        raw,
        reply: STATIC_NUDGE,
      });
      expectSingleMessage(handleRaw(table, raw, state, bundle), STATIC_NUDGE);
    }
  });
});

describe('real authored bundle (UN-14, UN-17, application-and-ui.md §5.1)', () => {
  it('UN-14: exactly one generated item carries a non-blank unlockNudge, the practice cabinet', () => {
    const nudged = authoredBundle.items.all.filter(
      (item) =>
        item.unlockNudge !== undefined && item.unlockNudge.trim() !== '',
    );

    expect(
      nudged.map((item) => item.id),
      'only item-assistance-practice-cabinet may gain unlockNudge in this slice',
    ).toEqual(['item-assistance-practice-cabinet']);
  });

  it('UN-17: bare unlock of the practice cabinet speaks its authored nudge', async () => {
    const table = await loadVerbTable();
    const state = authoredState({ roomId: 'room-assistance-demonstration' });
    const cabinet = authoredBundle.items.getById(
      'item-assistance-practice-cabinet',
    );
    const record =
      typeof cabinet === 'object' && cabinet !== null
        ? (cabinet as unknown as Record<string, unknown>)
        : undefined;
    const nudge = record?.['unlockNudge'];

    expect(
      nudge,
      'item-assistance-practice-cabinet must author unlockNudge (UN-16)',
    ).toBeTypeOf('string');
    const texts = messageTexts(
      handleRaw(table, 'unlock practice cabinet', state, authoredBundle),
    );
    expect(texts).toEqual([nudge]);
    expect(texts).not.toEqual([STATIC_NUDGE]);
  });
});
