// P-01..P-19: the one shared name matcher (parser-prose-surface.md §1).
// These cases were written red-first, before NameMatching.ts existed. Every
// case loads `resolveName` through the dynamic seam in tests/fixtures/seams.ts,
// the red-first harness that turns a missing module or export into a named
// failure, never a collection error. Candidates are in-memory literals; no
// authored YAML, storage, clock, random source or network is read.
import { describe, expect, it } from 'vitest';
import { loadNameMatching, type NameCandidate } from '../fixtures/parser';

// The phase table is a rule, not an array order, so precedence cases pass the
// weaker candidate first and still expect the stronger one.
function object(id: string, ...names: string[]): NameCandidate {
  return { id, kind: 'object', names };
}

function scenery(id: string, ...names: string[]): NameCandidate {
  return { id, kind: 'scenery', names };
}

describe('full-name and head-noun matching (parser-prose-surface.md §1)', () => {
  it('P-01: an exact full alias resolves the owner that declares it', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('brass key', [object('item-brass-key', 'brass key')]),
    ).toBe('item-brass-key');
  });

  it('P-02: one head-noun match resolves, two stay unresolved', async () => {
    const resolveName = await loadNameMatching();

    expect(resolveName('key', [object('item-brass-key', 'brass key')])).toBe(
      'item-brass-key',
    );
    expect(
      resolveName('key', [
        object('item-brass-key', 'brass key'),
        object('item-silver-key', 'silver key'),
      ]),
    ).toBeUndefined();
  });

  it('P-03: a multiword phrase never matches by head noun', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('old key', [object('item-brass-key', 'brass key')]),
    ).toBeUndefined();
  });
});

describe('plural equivalence on the final word (parser-prose-surface.md §1)', () => {
  it('P-04: a singular typed word matches a plural alias', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('shade card', [object('item-shade', 'shade cards')]),
    ).toBe('item-shade');
  });

  it('P-05: a plural typed word matches a singular alias', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('shade cards', [object('item-shade', 'shade card')]),
    ).toBe('item-shade');
  });

  it('P-06: glass and glasses are equivalent in both directions', async () => {
    const resolveName = await loadNameMatching();

    expect(resolveName('glass', [object('item-glass', 'glasses')])).toBe(
      'item-glass',
    );
    expect(resolveName('glasses', [object('item-glass', 'glass')])).toBe(
      'item-glass',
    );
  });

  it('P-07: story and stories are equivalent in both directions', async () => {
    const resolveName = await loadNameMatching();

    expect(resolveName('story', [object('item-story', 'stories')])).toBe(
      'item-story',
    );
    expect(resolveName('stories', [object('item-story', 'story')])).toBe(
      'item-story',
    );
  });

  it('P-08: the accepted len/lens over-match resolves', async () => {
    const resolveName = await loadNameMatching();

    // `len` is the plural of `lens` under the best-effort rule with no
    // dictionary. The over-match is accepted by design: it only creates
    // ambiguity when another candidate matches, and the resolver never guesses.
    expect(resolveName('len', [object('item-lens', 'lens')])).toBe('item-lens');
  });
});

describe('phase precedence and ambiguity (parser-prose-surface.md §1)', () => {
  it('P-09: two candidates in one plural phase resolve to nothing', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('cards', [
        object('item-card-a', 'card'),
        object('item-card-b', 'card'),
      ]),
    ).toBeUndefined();
  });

  it('P-10: exact full beats plural-equivalent full', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('card', [
        object('item-cards', 'cards'),
        object('item-card', 'card'),
      ]),
    ).toBe('item-card');
  });

  it('P-11: object exact full beats scenery exact full', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('frame', [
        scenery('scenery-frame', 'frame'),
        object('item-frame', 'frame'),
      ]),
    ).toBe('item-frame');
  });

  it('P-12: scenery exact full beats scenery exact head', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('frame', [
        scenery('scenery-sample-frame', 'plate frame'),
        scenery('scenery-frame', 'frame'),
      ]),
    ).toBe('scenery-frame');
  });

  it('P-13: scenery exact head beats object exact head', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('frame', [
        object('item-exit-frame', 'exit frame'),
        scenery('scenery-sample-frame', 'plate frame'),
      ]),
    ).toBe('scenery-sample-frame');
  });

  it('P-14: object exact head beats object plural full', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('key', [
        object('item-keys', 'keys'),
        object('item-brass-key', 'brass key'),
      ]),
    ).toBe('item-brass-key');
  });

  it('P-15: object plural full beats scenery plural full', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('cards', [
        scenery('scenery-card', 'card'),
        object('item-card', 'card'),
      ]),
    ).toBe('item-card');
  });

  it('P-16: scenery plural full beats scenery plural head', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('cards', [
        scenery('scenery-sample-card', 'shade card'),
        scenery('scenery-card', 'card'),
      ]),
    ).toBe('scenery-card');
  });

  it('P-17: scenery plural head beats object plural head', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('cards', [
        object('item-step-card', 'step card'),
        scenery('scenery-sample-card', 'shade card'),
      ]),
    ).toBe('scenery-sample-card');
  });

  it('P-18: an ambiguous scenery phase does not fall through to an object head match', async () => {
    const resolveName = await loadNameMatching();

    expect(
      resolveName('card', [
        scenery('scenery-card-a', 'card'),
        scenery('scenery-card-b', 'card'),
        object('item-step-card', 'step card'),
      ]),
    ).toBeUndefined();
  });

  it('P-19: an owner with both forms is one candidate, not ambiguous against itself', async () => {
    const resolveName = await loadNameMatching();

    expect(resolveName('card', [object('item-card', 'card', 'cards')])).toBe(
      'item-card',
    );
    expect(resolveName('cards', [object('item-card', 'card', 'cards')])).toBe(
      'item-card',
    );
  });
});
