// RS-02, RS-03, RS-04, ROOM-SCENERY-03 and SCENERY-VARIANT-01: room scenery as
// a bundle field (scoped-names-and-variants.md §5; application-and-ui.md §3.2,
// §5.2, §5.4). Card scenery is a declared in-memory literal; the legacy table
// still exists at this commit, so RS-03 pins the merge by ID. No authored YAML,
// browser storage, wall clock, Math.random or network is read.
import { describe, expect, it } from 'vitest';
import type { ConditionalText } from '../../src/content/ConditionalText';
import type { Command } from '../../src/core/commands/Command';
import {
  describeScenery,
  isSceneryVisible,
  resolveScenery,
  sceneryCandidates,
  sceneryDisplayName,
  sceneryInRoom,
} from '../../src/core/commands/InteractionRules';
import { takeHandler } from '../../src/core/commands/verbs/itemHandlers';
import { roomScope, scopedAlias } from '../fixtures/nameScoping';
import {
  sceneryBundle,
  sceneryContext,
  sceneryState,
} from '../fixtures/scenery';

const ROOM_ID = 'room-scenery-alpha';
const OTHER_ROOM_ID = 'room-scenery-beta';
const SCENERY_ID = 'scenery-alpha-rail';
const OTHER_SCENERY_ID = 'scenery-beta-rail';
const SCENERY_LINE = 'That is part of the room. It stays where it is.';

function commandOf(kind: 'take' | 'drop', itemId: string): Command {
  switch (kind) {
    case 'take': {
      return { kind: 'take', itemId };
    }
    case 'drop': {
      return { kind: 'drop', itemId };
    }
  }
}

function twoRoomBundle() {
  return sceneryBundle([
    {
      id: ROOM_ID,
      scenery: [
        {
          id: SCENERY_ID,
          aliases: [scopedAlias('brass rail', roomScope(ROOM_ID))],
          description: 'The brass rail runs the hall.',
        },
      ],
    },
    {
      id: OTHER_ROOM_ID,
      scenery: [
        {
          id: OTHER_SCENERY_ID,
          aliases: [scopedAlias('brass rail', roomScope(OTHER_ROOM_ID))],
          description: 'A rail in the other room.',
        },
      ],
    },
  ]);
}

describe('room scenery reads the bundle (plan §5)', () => {
  it('RS-02: the runtime scenery helpers read the bundle and agree on the current room scenery', () => {
    const bundle = twoRoomBundle();
    const state = sceneryState(ROOM_ID);
    const context = sceneryContext({ bundle, state });

    expect(
      sceneryCandidates(bundle, ROOM_ID).map((candidate) => candidate.id),
    ).toEqual([SCENERY_ID]);
    expect(resolveScenery('brass rail', state, bundle)).toBe(SCENERY_ID);
    expect(isSceneryVisible(context, SCENERY_ID)).toBe(true);
    expect(isSceneryVisible(context, OTHER_SCENERY_ID)).toBe(false);
    expect(describeScenery(context, SCENERY_ID)).toBe(
      'The brass rail runs the hall.',
    );
    expect(sceneryDisplayName(context, SCENERY_ID)).toBe('brass rail');
  });

  it('RS-02: sceneryInRoom lists the same current-room entries as sceneryCandidates', () => {
    const bundle = twoRoomBundle();

    expect(sceneryInRoom(bundle, ROOM_ID).map((entry) => entry.id)).toEqual(
      sceneryCandidates(bundle, ROOM_ID).map((candidate) => candidate.id),
    );
  });

  it('RS-03: sceneryDisplayName comes from the card entry, not the code-owned table', () => {
    // scenery-section-lights still exists in SCENERY.ts and calls itself
    // 'section lights'; the card entry is the canonical owner.
    const legacyId = 'scenery-section-lights';
    const bundle = sceneryBundle([
      {
        id: 'room-warp-walk',
        scenery: [
          {
            id: legacyId,
            aliases: [scopedAlias('glass lights', roomScope('room-warp-walk'))],
            description: 'The glass sections catch the loom light.',
          },
        ],
      },
    ]);
    const context = sceneryContext({
      bundle,
      state: sceneryState('room-warp-walk'),
    });

    expect(sceneryDisplayName(context, legacyId)).toBe('glass lights');
  });

  it("ROOM-SCENERY-03: the same alias declared in two rooms resolves each room's own scenery ID", () => {
    const bundle = sceneryBundle([
      {
        id: ROOM_ID,
        scenery: [
          {
            id: 'scenery-alpha-stand',
            aliases: [scopedAlias('stand', roomScope(ROOM_ID))],
            description: 'A stand in the alpha room.',
          },
        ],
      },
      {
        id: OTHER_ROOM_ID,
        scenery: [
          {
            id: 'scenery-beta-stand',
            aliases: [scopedAlias('stand', roomScope(OTHER_ROOM_ID))],
            description: 'A stand in the beta room.',
          },
        ],
      },
    ]);

    expect(resolveScenery('stand', sceneryState(ROOM_ID), bundle)).toBe(
      'scenery-alpha-stand',
    );
    expect(resolveScenery('stand', sceneryState(OTHER_ROOM_ID), bundle)).toBe(
      'scenery-beta-stand',
    );
  });

  it('SCENERY-VARIANT-01: describeScenery selects the first matching variant, else the default', () => {
    const description: ConditionalText = {
      default: 'The rail is still.',
      variants: [
        {
          when: { kind: 'flag-set', flag: 'relay-powered' },
          text: 'The rail hums.',
        },
        {
          when: { kind: 'flag-set', flag: 'relay-powered' },
          text: 'The rail roars.',
        },
      ],
    };
    const bundle = sceneryBundle([
      {
        id: ROOM_ID,
        scenery: [
          {
            id: SCENERY_ID,
            aliases: [scopedAlias('rail', roomScope(ROOM_ID))],
            description,
          },
        ],
      },
    ]);

    const powered = sceneryContext({
      bundle,
      state: sceneryState(ROOM_ID, { 'relay-powered': true }),
    });
    expect(describeScenery(powered, SCENERY_ID)).toBe('The rail hums.');

    const still = sceneryContext({ bundle, state: sceneryState(ROOM_ID) });
    expect(describeScenery(still, SCENERY_ID)).toBe('The rail is still.');
  });

  it.each(['take', 'drop'] as const)(
    'RS-04: %s on visible scenery answers the fixed line with no transfer and no take-group claim',
    (kind) => {
      // The scenery shares an ID with a TAKE_INTERACTIONS row, so a scenery
      // check placed after the take gate would claim the XOR group flag.
      const bundle = sceneryBundle([
        {
          id: 'room-back-stairs',
          scenery: [
            {
              id: 'item-soup',
              aliases: [scopedAlias('soup', roomScope('room-back-stairs'))],
              description: 'The soup is painted on the tray.',
            },
          ],
        },
      ]);
      const state = sceneryState('room-back-stairs');
      const before = JSON.stringify(state);
      const command = commandOf(kind, 'item-soup');
      const effects = takeHandler(
        command,
        sceneryContext({ bundle, state, command }),
      );

      expect(effects).toEqual([{ kind: 'message', text: SCENERY_LINE }]);
      expect(JSON.stringify(state)).toBe(before);
      expect(state.flags['xor-one-dish']).toBeUndefined();
    },
  );
});
