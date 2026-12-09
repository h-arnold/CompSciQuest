// Red-first acceptance for the generic targeted-use seam (TUF-01 to TUF-04).
// Every collaborator is injected: the synthetic bundle, state and command are
// built in memory, the verb handler is the canonical USE path and effects are
// applied through the existing EffectApplier. No authored card, real storage,
// wall clock, Math.random or network is used.

import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Command } from '../../src/core/commands/Command';
import { getCommandHandler } from '../../src/core/commands/verbs/index';
import type { Effect } from '../../src/core/effects/Effect';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { GameState } from '../../src/core/GameState';
import {
  catalogueOf,
  FakeRandom,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from '../fixtures/persistence';
import { makeTurnContext } from '../fixtures/parser';
import { scopedAliases } from '../fixtures/aliases';

const TOOL_ID = 'item-tool';
const TARGET_ID = 'item-fixture';
const SPARE_TARGET_ID = 'item-spare';
const MATCH_ROOM = 'room-alpha';
const OTHER_ROOM = 'room-beta';
const ARMOUR_FLAG = 'flag-alpha';
const GATE_FLAG = 'flag-gate';
const ROW_MESSAGE = 'The synthetic tool engages.';

interface TargetedUseRow {
  readonly targetId: string;
  readonly roomId: string;
  readonly requires?: readonly string[];
  readonly effects: readonly Effect[];
}

const SET_FLAG: Effect = {
  kind: 'set-flag',
  flag: ARMOUR_FLAG,
  value: true,
};
const ROW_TEXT: Effect = { kind: 'message', text: ROW_MESSAGE };

// Read the optional field structurally. A missing field becomes a failed
// assertion below, never a TypeScript property error or an import error.
function targetedUsesOf(
  item: ItemDefinition | undefined,
): readonly TargetedUseRow[] | undefined {
  const candidate: unknown = item;
  if (typeof candidate !== 'object' || candidate === null) return undefined;
  const raw: unknown = (candidate as Record<string, unknown>)['targetedUses'];
  return Array.isArray(raw) ? (raw as readonly TargetedUseRow[]) : undefined;
}

// Build a synthetic card carrying the field without requiring the canonical
// ItemDefinition type to know about it yet.
function withTargetedUses(
  item: ItemDefinition,
  rows: readonly TargetedUseRow[],
): ItemDefinition {
  const candidate: unknown = { ...item, targetedUses: rows };
  return candidate as ItemDefinition;
}

function syntheticBundle(rows: readonly TargetedUseRow[]): ContentBundle {
  const base = makeBundle();
  const tool = withTargetedUses(
    {
      id: TOOL_ID,
      name: 'Synthetic tool',
      aliases: scopedAliases('tool'),
      portable: true,
      description: 'A synthetic tool.',
      initialRoom: MATCH_ROOM,
    },
    rows,
  );
  const fixture: ItemDefinition = {
    id: TARGET_ID,
    name: 'Synthetic fixture',
    aliases: scopedAliases('fixture'),
    portable: false,
    description: 'A synthetic fixture.',
    initialRoom: MATCH_ROOM,
  };
  const spare: ItemDefinition = {
    id: SPARE_TARGET_ID,
    name: 'Synthetic spare',
    aliases: scopedAliases('spare'),
    portable: false,
    description: 'A synthetic spare.',
    initialRoom: MATCH_ROOM,
  };
  return {
    ...base,
    items: catalogueOf([tool, fixture, spare]),
    rooms: catalogueOf(
      [MATCH_ROOM, OTHER_ROOM].map((id) => ({
        id,
        title: `Room ${id}`,
        description: `A synthetic ${id}.`,
        exits: [],
        entryEffects: [],
        score: 0,
      })),
    ),
  };
}

function syntheticState(
  roomId: string,
  flags: Readonly<Record<string, boolean>> = {},
): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId,
        },
        inventory: [TOOL_ID],
        lives: 3,
      },
      rooms: {
        [MATCH_ROOM]: { inventory: [TARGET_ID, SPARE_TARGET_ID] },
        [OTHER_ROOM]: { inventory: [TARGET_ID, SPARE_TARGET_ID] },
      },
      flags: { ...flags },
    }),
  );
}

interface UseObservation {
  readonly effects: readonly Effect[];
  readonly flag: boolean | undefined;
  readonly messages: readonly string[];
}

function observeUse(
  rows: readonly TargetedUseRow[],
  options: {
    readonly roomId: string;
    readonly targetId: string;
    readonly flags?: Readonly<Record<string, boolean>>;
  },
): UseObservation {
  const bundle = syntheticBundle(rows);
  const state = syntheticState(options.roomId, options.flags);
  const command: Command = {
    kind: 'use',
    itemId: TOOL_ID,
    targetId: options.targetId,
  };
  const handler = getCommandHandler(command);
  if (handler === undefined) {
    throw new Error('The USE verb must resolve to a command handler.');
  }
  const effects = handler(command, makeTurnContext({ state, bundle, command }));

  // Reuse the canonical set-flag writer; no new effect kind is introduced.
  const applier = createEffectApplier(state, { random: new FakeRandom() });
  for (const effect of effects) applier.apply(effect);

  return {
    effects,
    flag: state.flags[ARMOUR_FLAG],
    messages: effects.flatMap((effect) =>
      effect.kind === 'message' ? [effect.text] : [],
    ),
  };
}

function matchingRow(requires: readonly string[] = []): TargetedUseRow {
  return {
    targetId: TARGET_ID,
    roomId: MATCH_ROOM,
    requires,
    effects: [SET_FLAG, ROW_TEXT],
  };
}

describe('generic targeted USE rows (TUF-01 to TUF-04)', () => {
  it('TUF-01: matching room and target sets the named flag before any fixed table outcome', () => {
    const row = matchingRow();
    expect(
      targetedUsesOf(syntheticBundle([row]).items.getById(TOOL_ID)),
      'the synthetic card under test must carry the optional field',
    ).toEqual([row]);
    const seen = observeUse([row], {
      roomId: MATCH_ROOM,
      targetId: TARGET_ID,
    });

    expect(seen.effects).toContainEqual(SET_FLAG);
    expect(
      seen.effects[0],
      'the authored set-flag effect must precede every fixed table outcome',
    ).toEqual(SET_FLAG);
    expect(seen.effects).toContainEqual(ROW_TEXT);
    expect(seen.flag).toBe(true);
  });

  it('TUF-02: a wrong target emits no authored flag effect and leaves the flag unset', () => {
    const row = matchingRow();
    const matched = observeUse([row], {
      roomId: MATCH_ROOM,
      targetId: TARGET_ID,
    });
    expect(
      matched.effects,
      'control: the matching target must fire the authored row',
    ).toContainEqual(SET_FLAG);

    const wrong = observeUse([row], {
      roomId: MATCH_ROOM,
      targetId: SPARE_TARGET_ID,
    });
    expect(wrong.effects).not.toContainEqual(SET_FLAG);
    expect(wrong.effects).not.toContainEqual(ROW_TEXT);
    expect(wrong.flag).not.toBe(true);
  });

  it('TUF-03: a wrong room emits no authored flag effect and leaves the flag unset', () => {
    const row = matchingRow();
    const matched = observeUse([row], {
      roomId: MATCH_ROOM,
      targetId: TARGET_ID,
    });
    expect(
      matched.effects,
      'control: the matching room must fire the authored row',
    ).toContainEqual(SET_FLAG);

    const wrong = observeUse([row], {
      roomId: OTHER_ROOM,
      targetId: TARGET_ID,
    });
    expect(wrong.effects).not.toContainEqual(SET_FLAG);
    expect(wrong.effects).not.toContainEqual(ROW_TEXT);
    expect(wrong.flag).not.toBe(true);
  });

  it('TUF-04: an unmet prerequisite contributes no effects at all, including no partial effect', () => {
    const row = matchingRow([GATE_FLAG]);
    const satisfied = observeUse([row], {
      roomId: MATCH_ROOM,
      targetId: TARGET_ID,
      flags: { [GATE_FLAG]: true },
    });
    expect(
      satisfied.effects,
      'control: a satisfied prerequisite must fire the whole authored row',
    ).toEqual([SET_FLAG, ROW_TEXT]);

    const blocked = observeUse([row], {
      roomId: MATCH_ROOM,
      targetId: TARGET_ID,
      flags: {},
    });
    expect(blocked.effects).not.toContainEqual(SET_FLAG);
    expect(
      blocked.effects,
      'no partial effect may survive an unmet prerequisite',
    ).not.toContainEqual(ROW_TEXT);
    expect(blocked.flag).not.toBe(true);
  });
});
