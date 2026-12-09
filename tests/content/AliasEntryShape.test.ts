// TC-01: one alias entry shape for items, actors and scenery
// (docs/feature-plans/scoped-names-and-variants.md §4.3; content-toolchain.md §2).
// A plain string or `{ name, scope }` is accepted for every owner; a malformed
// entry is one shape finding naming the owner, and the adapter never throws.
// Cards are in-memory literals: no authored YAML, storage, clock or randomness.
import { describe, expect, it } from 'vitest';
import { bundleOf } from '../../tools/content/adapt';
import { parseCardSet } from '../../tools/content/schema.ts';
import {
  NPCS_PATH,
  ROOMS_PATH,
  parsedCard,
  parsedSet,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';

const ROOM_ID = 'room-alpha';
const OTHER_ROOM_ID = 'room-beta';
const ITEM_ID = 'item-alpha';
const ACTOR_ID = 'npc-alpha';
const SCENERY_ID = 'scenery-alpha-rail';

// Every form the alias entry shape accepts: a plain string plus each scope
// shorthand (world, area, one room ID, a room-ID list).
const ACCEPTED_ALIASES: readonly unknown[] = [
  'plain',
  { name: 'world name', scope: 'world' },
  { name: 'area name', scope: 'area' },
  { name: 'room name', scope: ROOM_ID },
  { name: 'rooms name', scope: [ROOM_ID, OTHER_ROOM_ID] },
];

// One malformed entry per rejected branch of the same shape.
const MALFORMED_ALIASES: readonly (readonly [string, unknown])[] = [
  ['a number', 42],
  ['a non-string name', { name: 42 }],
  ['a non-scope scope', { name: 'bad scope', scope: 42 }],
  ['an unknown scope kind', { name: 'bad kind', scope: { kind: 'weird' } }],
];

interface OwnerCase {
  readonly label: string;
  readonly path: string;
  readonly ownerId: string;
  readonly card: (aliases: readonly unknown[]) => ParsedCardSet;
  readonly adaptedAliases: (cards: ParsedCardSet) => readonly unknown[];
}

function itemCard(aliases: readonly unknown[]): ParsedCardSet {
  return parsedSet(
    parsedCard(ROOMS_PATH, {
      kind: 'area',
      items: [
        {
          id: ITEM_ID,
          name: 'Alpha item',
          aliases,
          portable: true,
          description: 'Alpha item text.',
          initialRoom: ROOM_ID,
        },
      ],
    }),
  );
}

function actorCard(aliases: readonly unknown[]): ParsedCardSet {
  return parsedSet(
    parsedCard(NPCS_PATH, {
      kind: 'npc',
      actors: [
        {
          id: ACTOR_ID,
          aliases,
          initialStateId: 'actorstate-ready',
        },
      ],
    }),
  );
}

function sceneryCard(aliases: readonly unknown[]): ParsedCardSet {
  return parsedSet(
    parsedCard(ROOMS_PATH, {
      kind: 'area',
      rooms: [
        {
          id: ROOM_ID,
          title: 'Room Alpha',
          description: 'Base room text.',
          exits: [],
          score: 0,
          scenery: [{ id: SCENERY_ID, aliases, description: 'A brass rail.' }],
        },
      ],
    }),
  );
}

const OWNERS: readonly OwnerCase[] = [
  {
    label: 'item',
    path: ROOMS_PATH,
    ownerId: ITEM_ID,
    card: itemCard,
    adaptedAliases: (cards) =>
      bundleOf(cards).items.getById(ITEM_ID)?.aliases ?? [],
  },
  {
    label: 'actor',
    path: NPCS_PATH,
    ownerId: ACTOR_ID,
    card: actorCard,
    adaptedAliases: (cards) =>
      bundleOf(cards).actors.getById(ACTOR_ID)?.aliases ?? [],
  },
  {
    label: 'scenery',
    path: ROOMS_PATH,
    ownerId: SCENERY_ID,
    card: sceneryCard,
    adaptedAliases: (cards) =>
      bundleOf(cards).rooms.getById(ROOM_ID)?.scenery?.[0]?.aliases ?? [],
  },
];

interface MalformedCase extends OwnerCase {
  readonly malformed: string;
  readonly entry: unknown;
}

const MALFORMED_CASES: readonly MalformedCase[] = OWNERS.flatMap((owner) =>
  MALFORMED_ALIASES.map(([malformed, entry]) => ({
    ...owner,
    malformed,
    entry,
  })),
);

function asCardSet(cards: ParsedCardSet): {
  readonly files: readonly { readonly path: string; readonly text: string }[];
} {
  return {
    files: cards.cards.map((card) => ({
      path: card.path,
      // YAML is a superset of JSON: a declared literal is the card text.
      text: JSON.stringify(card.data),
    })),
  };
}

describe('one alias entry shape for every owner (plan §4.3)', () => {
  it.each(OWNERS)(
    'TC-01: the $label owner accepts a plain string and every scoped object form',
    ({ card }) => {
      const result = parseCardSet(asCardSet(card(ACCEPTED_ALIASES)));

      expect(result.findings).toEqual([]);
    },
  );

  it.each(MALFORMED_CASES)(
    'TC-01: the $label owner rejects $malformed and names the owner',
    ({ card, path, ownerId, entry }) => {
      const result = parseCardSet(asCardSet(card([entry])));
      const findings = result.findings.filter(
        (finding) => finding.gate === 'shape',
      );

      expect(findings, 'one malformed entry yields one finding').toHaveLength(
        1,
      );
      const [finding] = findings;
      expect(finding?.path, 'the finding names the owning card').toBe(path);
      expect(finding?.entry, 'the finding names the owning entry').toBe(
        ownerId,
      );
      expect(finding?.message, 'the finding names the aliases field').toContain(
        'aliases',
      );
    },
  );

  it.each(OWNERS)(
    'TC-01: the adapter skips malformed $label aliases without throwing',
    ({ card, adaptedAliases }) => {
      const malformedOnly = MALFORMED_ALIASES.map(([, entry]) => entry);

      expect(() => bundleOf(card(malformedOnly))).not.toThrow();
      expect(adaptedAliases(card(malformedOnly))).toEqual([]);
    },
  );
});
