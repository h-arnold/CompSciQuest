// NS-07/NS-08/GAP-NS-01: one alias-entry parser for items, actors and scenery
// (docs/feature-plans/scoped-names-and-variants.md §3.1, D4). Every entry
// becomes exactly one canonical ScopedAlias `{ name, scope }`; a plain string
// takes the caller's default scope, and an explicit scope overrides it.
// In-memory literals only: no authored YAML, storage, clock, random or network.
import { describe, expect, it } from 'vitest';
import {
  areaScope,
  loadParseAliasEntry,
  roomScope,
  worldScope,
} from '../fixtures/nameScoping';

const HALL = 'room-relay-hall';

describe('NS-07: every authored alias form becomes one canonical ScopedAlias', () => {
  const cases: readonly {
    readonly label: string;
    readonly entry: unknown;
    readonly expected: unknown;
  }[] = [
    {
      label: '{ name, scope: world }',
      entry: { name: 'lamp', scope: 'world' },
      expected: { name: 'lamp', scope: { kind: 'world' } },
    },
    {
      label: '{ name, scope: area }',
      entry: { name: 'warden', scope: 'area' },
      expected: { name: 'warden', scope: { kind: 'area' } },
    },
    {
      label: '{ name, scope: room-id }',
      entry: { name: 'warden', scope: HALL },
      expected: { name: 'warden', scope: { kind: 'room', roomIds: [HALL] } },
    },
    {
      label: '{ name, scope: [room-a, room-b] }',
      entry: { name: 'warden', scope: ['room-a', 'room-b'] },
      expected: {
        name: 'warden',
        scope: { kind: 'room', roomIds: ['room-a', 'room-b'] },
      },
    },
  ];

  it.each(cases)('NS-07: $label parses once', async ({ entry, expected }) => {
    const parseAliasEntry = await loadParseAliasEntry();

    expect(parseAliasEntry(entry, worldScope())).toEqual(expected);
  });
});

describe('NS-08: item and actor defaults and overrides', () => {
  it('NS-08: a plain item or actor alias defaults to world scope', async () => {
    const parseAliasEntry = await loadParseAliasEntry();

    expect(parseAliasEntry('lamp', worldScope())).toEqual({
      name: 'lamp',
      scope: { kind: 'world' },
    });
    expect(parseAliasEntry('guide', worldScope())).toEqual({
      name: 'guide',
      scope: { kind: 'world' },
    });
  });

  it('NS-08: an explicit scope overrides the world default', async () => {
    const parseAliasEntry = await loadParseAliasEntry();

    expect(
      parseAliasEntry({ name: 'lamp', scope: HALL }, worldScope()),
    ).toEqual({
      name: 'lamp',
      scope: { kind: 'room', roomIds: [HALL] },
    });
    expect(
      parseAliasEntry({ name: 'lamp', scope: 'area' }, worldScope()),
    ).toEqual({ name: 'lamp', scope: areaScope() });
  });
});

describe('GAP-NS-01: scenery defaults to its owning room', () => {
  it('GAP-NS-01: a plain scenery alias takes the owning room as its default scope', async () => {
    const parseAliasEntry = await loadParseAliasEntry();

    expect(parseAliasEntry('rail', roomScope(HALL))).toEqual({
      name: 'rail',
      scope: { kind: 'room', roomIds: [HALL] },
    });
  });

  it('GAP-NS-01: an explicit scenery scope overrides the room default', async () => {
    const parseAliasEntry = await loadParseAliasEntry();

    expect(
      parseAliasEntry({ name: 'rail', scope: 'world' }, roomScope(HALL)),
    ).toEqual({
      name: 'rail',
      scope: { kind: 'world' },
    });
  });
});
