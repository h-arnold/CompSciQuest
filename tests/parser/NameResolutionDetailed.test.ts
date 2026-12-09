// NS-06: the tri-state matcher (docs/feature-plans/scoped-names-and-variants.md
// §3.3). `resolveNameDetailed` lives next to the PHASES table in
// NameMatching.ts and `resolveName` stays a thin wrapper over it, so the phase
// table is written once. The exact tri-state shape below is the contract these
// tests pin: `none`, `ambiguous` or `winner` with the owner ID.
// Candidates are in-memory literals; no authored YAML, storage, clock, random
// source or network is read.
import { describe, expect, it } from 'vitest';
import type { NameCandidate } from '../fixtures/parser';
import { loadNameMatching } from '../fixtures/parser';
import { loadSeam } from '../fixtures/seams';

export type DetailedResolution =
  | { readonly kind: 'none' }
  | { readonly kind: 'ambiguous' }
  | { readonly kind: 'winner'; readonly id: string };

type ResolveNameDetailed = (
  phrase: string,
  candidates: readonly NameCandidate[],
) => DetailedResolution;

function loadResolveNameDetailed(): Promise<ResolveNameDetailed> {
  return loadSeam<ResolveNameDetailed>(
    '../../src/core/commands/NameMatching',
    'resolveNameDetailed',
    'plan §3.3 — the tri-state resolution next to PHASES',
  );
}

function object(id: string, ...names: string[]): NameCandidate {
  return { id, kind: 'object', names };
}

function scenery(id: string, ...names: string[]): NameCandidate {
  return { id, kind: 'scenery', names };
}

describe('NS-06: tri-state name matching (plan §3.3)', () => {
  it('NS-06: no match, one winner and an ambiguous phase are three distinct outcomes', async () => {
    const resolveNameDetailed = await loadResolveNameDetailed();

    expect(
      resolveNameDetailed('orb', [object('item-key', 'key')]),
      'a phrase no candidate matches is "none"',
    ).toEqual({ kind: 'none' });

    expect(
      resolveNameDetailed('key', [object('item-key', 'key')]),
      'one owner in the strongest phase is the winner',
    ).toEqual({ kind: 'winner', id: 'item-key' });

    expect(
      resolveNameDetailed('key', [
        object('item-card-a', 'key'),
        object('item-card-b', 'key'),
      ]),
      'two owners sharing the strongest phase are ambiguous',
    ).toEqual({ kind: 'ambiguous' });

    expect(
      resolveNameDetailed('frame', [
        scenery('scenery-frame-a', 'frame'),
        scenery('scenery-frame-b', 'frame'),
        object('item-exit-frame', 'exit frame'),
      ]),
      'an ambiguous stronger phase is never replaced by a weaker one',
    ).toEqual({ kind: 'ambiguous' });
  });

  it('NS-06: resolveName keeps returning the winner or undefined exactly as before', async () => {
    const resolveNameDetailed = await loadResolveNameDetailed();
    const resolveName = await loadNameMatching();

    const cases: readonly {
      readonly phrase: string;
      readonly candidates: readonly NameCandidate[];
      readonly detail: DetailedResolution;
    }[] = [
      {
        phrase: 'brass key',
        candidates: [object('item-brass-key', 'brass key')],
        detail: { kind: 'winner', id: 'item-brass-key' },
      },
      {
        phrase: 'key',
        candidates: [object('item-brass-key', 'brass key')],
        detail: { kind: 'winner', id: 'item-brass-key' },
      },
      {
        phrase: 'key',
        candidates: [
          object('item-brass-key', 'brass key'),
          object('item-silver-key', 'silver key'),
        ],
        detail: { kind: 'ambiguous' },
      },
      {
        phrase: 'frame',
        candidates: [
          scenery('scenery-frame', 'frame'),
          object('item-frame', 'frame'),
        ],
        detail: { kind: 'winner', id: 'item-frame' },
      },
      {
        phrase: 'orb',
        candidates: [object('item-key', 'key')],
        detail: { kind: 'none' },
      },
    ];

    for (const { phrase, candidates, detail } of cases) {
      expect(resolveNameDetailed(phrase, candidates), phrase).toEqual(detail);
      expect(resolveName(phrase, candidates), phrase).toBe(
        detail.kind === 'winner' ? detail.id : undefined,
      );
    }
  });
});
