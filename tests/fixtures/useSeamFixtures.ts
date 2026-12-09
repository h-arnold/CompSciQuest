// Deterministic fixtures for the plain-`use` seam and the leading-article
// `use` rows (slice w7-followups, W7F-04..W7F-10). Every object is an
// in-memory test literal: no authored YAML, real storage, wall clock,
// Math.random, network or file system.
//
// The bell and dial item ids pair with the engine-constant AUTHORED_USES rows
// (src/core/commands/interactionTables.ts) so those real rows are driven; the
// rows' room ids and the dial's prerequisite flags are read from the table
// itself so the fixtures can never drift from what the runtime matches. Every
// other item id is local and matches no engine interaction row.
import type { AuthoredUseInteraction } from '../../src/core/commands/interactionTables';
import { AUTHORED_USES } from '../../src/core/commands/interactionTables';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { GameState } from '../../src/core/GameState';
import {
  catalogueOf,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from './persistence';
import { scopedAliases } from './aliases';

// Engine row ids from the AUTHORED_USES table (interactionTables.ts L75-92).
export const BELL_ID = 'item-assistance-practice-bell';
export const DIAL_ID = 'item-assistance-calibration-dial';

function authoredUseRow(itemId: string): AuthoredUseInteraction {
  const row = AUTHORED_USES.find((entry) => entry.itemId === itemId);
  if (row === undefined) {
    throw new Error(`The engine AUTHORED_USES table must contain '${itemId}'.`);
  }
  return row;
}

// The rooms the engine rows match against, read from the table itself.
export const BELL_ROOM_ID: string = authoredUseRow(BELL_ID).roomId;
export const DIAL_ROOM_ID: string = authoredUseRow(DIAL_ID).roomId;

// The dial row's prerequisite flags, read from the table so the declined-row
// fixtures always hold exactly the flags the runtime checks.
export function dialRequiredFlags(): readonly string[] {
  return authoredUseRow(DIAL_ID).requires ?? [];
}

// Local room and item ids that match no AUTHORED_USES, USE_INTERACTIONS or
// PUT_INTERACTIONS row.
export const USE_SEAM_ROOM_ID = 'room-w7f-use-study';
export const CRYSTAL_ID = 'item-w7f-use-crystal';
export const PEBBLE_ID = 'item-w7f-plain-pebble';
export const MALLET_ID = 'item-w7f-use-mallet';
export const ORB_ID = 'item-w7f-use-orb';
export const LANTERN_ID = 'item-w7f-use-lantern';
export const PRISM_ID = 'item-w7f-target-prism';

// A second local room: one of the prism's targeted-use rows points here, so
// that row can never match a use taken in the use-seam room.
export const USE_SEAM_ANNEX_ROOM_ID = 'room-w7f-use-annex';

// Declared fixture copy: tests compare against these constants and never
// transcribe the strings inline.
export const BELL_DESCRIPTION = 'The practice bell waits on its stand.';
export const CRYSTAL_SUCCESS = 'The practice crystal hums once and settles.';
export const PRISM_SUCCESS = 'The practice prism glimmers and holds.';
export const DIAL_SUCCESS = 'The dial clicks round to the ward mark.';
export const DIAL_BLOCKED = 'The dial holds fast; a mark is still missing.';

export function bellItem(): ItemDefinition {
  return {
    id: BELL_ID,
    name: 'Practice bell',
    aliases: scopedAliases('practice bell', 'demo bell'),
    portable: true,
    description: BELL_DESCRIPTION,
    initialRoom: BELL_ROOM_ID,
  };
}

export function crystalItem(): ItemDefinition {
  return {
    id: CRYSTAL_ID,
    name: 'Practice crystal',
    aliases: scopedAliases('practice crystal', 'crystal'),
    portable: true,
    description: 'A small practice crystal.',
    initialRoom: USE_SEAM_ROOM_ID,
    useText: { success: CRYSTAL_SUCCESS },
  };
}

// Carries BOTH `useText` and `targetedUses` rows addressing other targets
// (W7F-04 sub-case, docs-review finding 3, slice w7-followups). Each row
// points elsewhere — one at a different room, one at a different target in
// the use-seam room — so neither can match a bare `use`. A row that ever
// fired would set a flag and fail the tests' unchanged-state assertions.
export function prismItem(): ItemDefinition {
  return {
    id: PRISM_ID,
    name: 'Practice prism',
    aliases: scopedAliases('practice prism', 'prism'),
    portable: true,
    description: 'A small practice prism.',
    initialRoom: USE_SEAM_ROOM_ID,
    useText: { success: PRISM_SUCCESS },
    targetedUses: [
      {
        roomId: USE_SEAM_ANNEX_ROOM_ID,
        targetId: MALLET_ID,
        effects: [
          { kind: 'set-flag', flag: 'w7f-prism-targeted', value: true },
        ],
      },
      {
        roomId: USE_SEAM_ROOM_ID,
        targetId: ORB_ID,
        effects: [
          { kind: 'set-flag', flag: 'w7f-prism-targeted', value: true },
        ],
      },
    ],
  };
}

export function pebbleItem(): ItemDefinition {
  return {
    id: PEBBLE_ID,
    name: 'Plain pebble',
    aliases: scopedAliases('plain pebble', 'pebble'),
    portable: true,
    description: 'A plain pebble.',
    initialRoom: USE_SEAM_ROOM_ID,
  };
}

export function malletItem(): ItemDefinition {
  return {
    id: MALLET_ID,
    name: 'Practice mallet',
    aliases: scopedAliases('practice mallet', 'mallet'),
    portable: true,
    description: 'A small practice mallet.',
    initialRoom: USE_SEAM_ROOM_ID,
  };
}

export function orbItem(): ItemDefinition {
  return {
    id: ORB_ID,
    name: 'Orb',
    aliases: scopedAliases('orb'),
    portable: true,
    description: 'A small orb.',
    initialRoom: USE_SEAM_ROOM_ID,
  };
}

export function lanternItem(): ItemDefinition {
  return {
    id: LANTERN_ID,
    name: 'Lantern',
    aliases: scopedAliases('lantern'),
    portable: true,
    description: 'A small lantern.',
    initialRoom: USE_SEAM_ROOM_ID,
  };
}

// The dial variant under test: `useText` present or absent per row. With no
// `blocked` prose the declined row (W7F-06b) must contribute nothing.
export function dialItem(useText: ItemDefinition['useText']): ItemDefinition {
  return {
    id: DIAL_ID,
    name: 'Calibration dial',
    aliases: scopedAliases('assistance dial', 'calibration dial'),
    portable: true,
    description: 'The calibration dial sits beside the ward plate.',
    initialRoom: DIAL_ROOM_ID,
    ...(useText !== undefined && { useText }),
  };
}

export function dialPrerequisiteFlags(
  missing: readonly string[] = [],
): Record<string, boolean> {
  return Object.fromEntries(
    dialRequiredFlags()
      .filter((flag) => !missing.includes(flag))
      .map((flag) => [flag, true]),
  );
}

export function useSeamBundle(items: readonly ItemDefinition[]): ContentBundle {
  const base = makeBundle();
  return {
    ...base,
    items: catalogueOf(items),
  };
}

export function useSeamState(options: {
  readonly roomId: string;
  readonly inventory?: readonly string[];
  readonly roomInventory?: readonly string[];
  readonly flags?: Readonly<Record<string, boolean>>;
}): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: options.roomId,
        },
        inventory: [...(options.inventory ?? [])],
        lives: 3,
      },
      rooms: {
        [options.roomId]: { inventory: [...(options.roomInventory ?? [])] },
      },
      flags: { ...options.flags },
    }),
  );
}
