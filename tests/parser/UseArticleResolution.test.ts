// Acceptance for the leading-article forms of `use` under article policy A
// (parser-prose-surface.md §2; rows W7F-07, W7F-08, W7F-09 and P-30).
// resolveGameCommand strips exactly one leading article per noun phrase at the
// command seam for every content-noun verb; NameResolver and the scenery
// fallback never strip. The rows pin the resolved Command shapes
// (application-and-ui.md §5.2; npcs.md §3): the article forms resolve to
// exactly the same command as the article-less forms, a doubled article stays
// verbatim and unresolved, an unresolvable phrase stays unknown, and `take`
// accepts one leading article exactly like `use` (P-30). Fixtures come from
// tests/fixtures/useSeamFixtures.ts; no authored YAML, real storage, wall
// clock, Math.random, network or production file is used.

import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { GameState } from '../../src/core/GameState';
import {
  BELL_ID,
  BELL_ROOM_ID,
  LANTERN_ID,
  MALLET_ID,
  ORB_ID,
  bellItem,
  lanternItem,
  malletItem,
  orbItem,
  useSeamBundle,
  useSeamState,
} from '../fixtures/useSeamFixtures';

// One deterministic room holding the bell, orb and lantern with the mallet
// carried, so every noun phrase below resolves against exactly one visible
// candidate (aliases unique within their scope; npcs.md §3).
function articleBundle(): ContentBundle {
  return useSeamBundle([bellItem(), orbItem(), lanternItem(), malletItem()]);
}

function articleState(): GameState {
  return useSeamState({
    roomId: BELL_ROOM_ID,
    inventory: [MALLET_ID],
    roomInventory: [BELL_ID, ORB_ID, LANTERN_ID],
  });
}

describe('leading-article use resolution — bare form (application-and-ui.md §5.2; npcs.md §3)', () => {
  it('W7F-07: "use the practice bell" resolves to the same bare use command as "use practice bell"', () => {
    const state = articleState();
    const bundle = articleBundle();

    // Harness guard: the article-less reference resolves to the bell command.
    const bare = resolveGameCommand('use practice bell', state, bundle);
    expect(bare).toEqual({ kind: 'use', itemId: BELL_ID });

    expect(resolveGameCommand('use the practice bell', state, bundle)).toEqual(
      bare,
    );
  });

  it('W7F-07: "use a/an <item>" resolves to the same bare use command as the article-less phrase', () => {
    const state = articleState();
    const bundle = articleBundle();

    const bareLantern = resolveGameCommand('use lantern', state, bundle);
    expect(bareLantern).toEqual({ kind: 'use', itemId: LANTERN_ID });
    expect(resolveGameCommand('use a lantern', state, bundle)).toEqual(
      bareLantern,
    );

    const bareOrb = resolveGameCommand('use orb', state, bundle);
    expect(bareOrb).toEqual({ kind: 'use', itemId: ORB_ID });
    expect(resolveGameCommand('use an orb', state, bundle)).toEqual(bareOrb);
  });

  it('W7F-07: the last-word short form resolves through a leading article unchanged', () => {
    const state = articleState();
    const bundle = articleBundle();

    const bareShort = resolveGameCommand('use bell', state, bundle);
    expect(bareShort).toEqual({ kind: 'use', itemId: BELL_ID });
    expect(resolveGameCommand('use the bell', state, bundle)).toEqual(
      bareShort,
    );
  });
});

describe('leading-article use resolution — prepositioned form (application-and-ui.md §5.2)', () => {
  it('W7F-08: article forms of "use <item> on <target>" resolve to the same command as the bare form', () => {
    const state = articleState();
    const bundle = articleBundle();
    const expected = { kind: 'use', itemId: MALLET_ID, targetId: BELL_ID };

    // Harness guard: the article-less reference resolves both phrases.
    expect(
      resolveGameCommand('use mallet on practice bell', state, bundle),
    ).toEqual(expected);

    expect(
      resolveGameCommand('use the mallet on the practice bell', state, bundle),
    ).toEqual(expected);
    expect(
      resolveGameCommand(
        'use the mallet with the practice bell',
        state,
        bundle,
      ),
    ).toEqual(expected);
    expect(
      resolveGameCommand(
        'use the mallet using the practice bell',
        state,
        bundle,
      ),
    ).toEqual(expected);
  });

  it('W7F-08: exactly one leading article is dropped per phrase and a still-unresolvable phrase stays unknown', () => {
    const state = articleState();
    const bundle = articleBundle();

    // A doubled article leaves a phrase that no longer resolves: only one
    // leading article token is dropped.
    expect(
      resolveGameCommand(
        'use the the mallet on the practice bell',
        state,
        bundle,
      ),
    ).toEqual({
      kind: 'unknown',
      raw: 'use the the mallet on the practice bell',
    });

    // An unresolvable item phrase stays the unknown command with its raw
    // input, exactly as today.
    expect(
      resolveGameCommand(
        'use the frobnitz on the practice bell',
        state,
        bundle,
      ),
    ).toEqual({
      kind: 'unknown',
      raw: 'use the frobnitz on the practice bell',
    });
  });

  it('W7F-08: the article alone ("use the") strips to an empty item phrase and stays the unknown command', () => {
    // W7F-08 sub-case ("a phrase that still does not resolve stays unknown
    // exactly as today"), pinned for code-reviewer finding 2 (slice
    // w7-followups): stripping the lone article leaves an empty item phrase
    // that never resolves — no crash, no partial resolution.
    const state = articleState();
    const bundle = articleBundle();

    expect(resolveGameCommand('use the', state, bundle)).toEqual({
      kind: 'unknown',
      raw: 'use the',
    });
  });

  it('W7F-08: an empty item half before the preposition stays the unknown command', () => {
    // W7F-08 sub-case ("a phrase that still does not resolve stays unknown
    // exactly as today"), pinned for code-reviewer finding 2 (slice
    // w7-followups): with the item half empty before the preposition, the
    // phrase never resolves — no crash, no partial resolution.
    const state = articleState();
    const bundle = articleBundle();

    expect(resolveGameCommand('use on the bell', state, bundle)).toEqual({
      kind: 'unknown',
      raw: 'use on the bell',
    });
    expect(resolveGameCommand('use the on the bell', state, bundle)).toEqual({
      kind: 'unknown',
      raw: 'use the on the bell',
    });
  });
});

describe('leading-article use resolution — verbatim no-regression (application-and-ui.md §5.2)', () => {
  it('W7F-09 / P-30: policy A gives every content-noun verb one leading article, not only use', () => {
    const state = articleState();
    const bundle = articleBundle();

    // Article-less forms keep today's exact command shapes.
    expect(resolveGameCommand('use practice bell', state, bundle)).toEqual({
      kind: 'use',
      itemId: BELL_ID,
    });
    expect(
      resolveGameCommand('use mallet on practice bell', state, bundle),
    ).toEqual({ kind: 'use', itemId: MALLET_ID, targetId: BELL_ID });

    // P-30: the old W7F-09 scope check ("no other verb gains article
    // acceptance") is re-recorded under policy A, which makes the opposite the
    // contract: `take` accepts one leading article exactly like `use`. The
    // lantern's name carries no article, so only the typed article can appear.
    expect(resolveGameCommand('take lantern', state, bundle)).toEqual({
      kind: 'take',
      itemId: LANTERN_ID,
    });
    expect(resolveGameCommand('take the lantern', state, bundle)).toEqual({
      kind: 'take',
      itemId: LANTERN_ID,
    });

    // Post-policy-A scope statement: acceptance is the seam rule for every
    // content-noun verb, and it is exactly one article. A doubled article
    // stays verbatim and unresolved rather than being stripped twice.
    expect(resolveGameCommand('take the the lantern', state, bundle)).toEqual({
      kind: 'unknown',
      raw: 'take the the lantern',
    });
  });
});
