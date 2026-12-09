// Red tests for the generated open-time contents line (areas.md §3;
// application-and-ui.md §6.1; narrative-principles.md N10). The exact copy is
// pinned once in fixtures/ducks.ts; no authored card is written and no CLIVE
// card exists in this slice.
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/core/GameState';
import {
  applyEffects,
  BLOCK_ITEM_ID,
  collectedFlag,
  duckBundle,
  DUCK_ITEM_ID,
  DUCK_NAME,
  effectMessages,
  fixtureBundle,
  fixtureItem,
  FIXTURE_ITEM_ID,
  fixtureState,
  KEY_ITEM_ID,
  markedItem,
  openedFlag,
  revealLine,
  runHandler,
  START_ROOM_ID,
  unlockedFlag,
  unmarkedItem,
} from '../fixtures/ducks';
import { scopedAliases } from '../fixtures/aliases';

const DOOR_ID = 'item-door-test';

function openState(held: readonly string[]): GameState {
  const state = fixtureState({ [unlockedFlag(FIXTURE_ITEM_ID)]: true });
  (state.rooms[FIXTURE_ITEM_ID] as { inventory: string[] }).inventory = [
    ...held,
  ];
  return state;
}

function openMessages(
  held: readonly string[],
  bundle = fixtureBundle(),
): string[] {
  return effectMessages(
    runHandler(
      { kind: 'open', targetId: FIXTURE_ITEM_ID },
      openState(held),
      bundle,
    ),
  );
}

// A fixture with no authored contents: fixtureBundle() always declares the
// marked duck as starting inside the cabinet, so an "empty fixture" needs a
// bundle that declares no held item at all.
function emptyFixtureBundle() {
  return duckBundle([fixtureItem()]);
}

describe('generated reveal copy (application-and-ui.md §6.1)', () => {
  it('DUCK-28: opening a fixture emits one engine-generated contents message', () => {
    const messages = openMessages([DUCK_ITEM_ID]);

    expect(
      messages.filter((text) => text.includes('Inside:')),
      'exactly one generated line must announce the contents',
    ).toEqual([revealLine([DUCK_NAME])]);
  });

  it('DUCK-29: the reveal uses item names only, with no IDs or implementation wording', () => {
    const messages = openMessages([DUCK_ITEM_ID]);

    expect(
      messages.some((text) => text.includes(DUCK_NAME)),
      'the line must name the revealed item',
    ).toBe(true);
    expect(messages.join('\n')).not.toContain(DUCK_ITEM_ID);
    expect(
      messages.join('\n').toLowerCase(),
      'the line must stay in voice, not implementation wording',
    ).not.toMatch(/flag|event|effect|entity|owner|id\b/u);
  });

  it('DUCK-29 (unresolved names): an undeclared ID and a blank name are dropped from the bold reveal', () => {
    const UNDECLARED_ID = 'item-undeclared-test';
    const BLANK_NAME_ID = 'item-blank-name-test';
    const bundle = duckBundle([
      fixtureItem(),
      markedItem(),
      unmarkedItem({ id: BLANK_NAME_ID, name: ' '.repeat(3) }),
    ]);
    const state = openState([UNDECLARED_ID, BLANK_NAME_ID, DUCK_ITEM_ID]);
    const messages = effectMessages(
      runHandler({ kind: 'open', targetId: FIXTURE_ITEM_ID }, state, bundle),
    );
    const line = messages.find((text) => text.includes('Inside:')) ?? '';

    expect(line, 'only the declared item may be announced').toBe(
      revealLine([DUCK_NAME]),
    );
    expect(line).toContain(`**${DUCK_NAME}**`);
    expect(line, 'no raw ID may reach the player-facing line').not.toContain(
      UNDECLARED_ID,
    );
    expect(
      line,
      'a blank name must not produce an empty bold pair',
    ).not.toContain('****');
    expect(line.match(/\*\*/gu) ?? []).toHaveLength(2);
  });

  it('DUCK-30: the reveal carries only engine-authored bold emphasis', () => {
    const messages = openMessages([DUCK_ITEM_ID]);
    const line = messages.find((text) => text.includes(DUCK_NAME)) ?? '';

    expect(line, 'a reveal line must be emitted').not.toBe('');
    expect(line).toBe(revealLine([DUCK_NAME]));
    expect(line).toContain(`**${DUCK_NAME}**`);
    expect(
      line.match(/\*\*/gu) ?? [],
      'exactly one bold pair may appear — around the revealed name',
    ).toHaveLength(2);
    expect(
      line.replaceAll(`**${DUCK_NAME}**`, ''),
      'no styling markers beyond the name-wrapping bold may appear',
    ).not.toMatch(/\*|__|#|`|[[\]]/u);
  });

  it('DUCK-31: the exact bold reveal copy is pinned once', () => {
    const messages = openMessages([DUCK_ITEM_ID]);

    expect(revealLine([DUCK_NAME])).toBe('You open it. Inside: **CLIVE**.');
    expect(messages).toContain(revealLine([DUCK_NAME]));
  });

  it('DUCK-32: empty fixtures, close, doors and non-containers emit no contents line', () => {
    expect(openMessages([], emptyFixtureBundle())).toEqual(['You open it.']);

    const closeState = openState([DUCK_ITEM_ID]);
    const closeEffects = runHandler(
      { kind: 'close', targetId: FIXTURE_ITEM_ID },
      closeState,
      fixtureBundle(),
    );
    expect(effectMessages(closeEffects)).toEqual(['You close it.']);

    const bundle = duckBundle([
      fixtureItem({
        id: DOOR_ID,
        name: 'Practice door',
        aliases: scopedAliases('door'),
        fixture: 'door',
      }),
    ]);
    const doorState = fixtureState({
      [`unlocked:${DOOR_ID}`]: true,
    });
    (doorState.rooms[START_ROOM_ID] as { inventory: string[] }).inventory = [
      DOOR_ID,
    ];
    expect(
      effectMessages(
        runHandler({ kind: 'open', targetId: DOOR_ID }, doorState, bundle),
      ).join('\n'),
    ).not.toContain('Inside:');

    const plainState = fixtureState({
      [unlockedFlag(KEY_ITEM_ID)]: true,
    });
    const plainEffects = runHandler(
      { kind: 'open', targetId: KEY_ITEM_ID },
      plainState,
      fixtureBundle(),
    );
    expect(effectMessages(plainEffects).join('\n')).not.toContain('Inside:');
  });

  it('DUCK-33: several newly visible names are bold, comma-separated in stored order', () => {
    const messages = openMessages([DUCK_ITEM_ID, BLOCK_ITEM_ID]);
    const expected = revealLine([DUCK_NAME, 'Practice block']);

    expect(messages).toContain(expected);
    expect(
      messages.some(
        (text) => text.includes(DUCK_ITEM_ID) || text.includes(BLOCK_ITEM_ID),
      ),
      'the line must contain names, never item IDs',
    ).toBe(false);
    const inside = messages.find((text) => text.includes('Inside:')) ?? '';
    expect(inside).toBe(expected);
    expect(inside.indexOf(`**${DUCK_NAME}**`)).toBeLessThan(
      inside.indexOf('**Practice block**'),
    );
  });

  it('DUCK-26 (reveal seam): a closed fixture emits no contents line on examine', () => {
    const messages = effectMessages(
      runHandler(
        { kind: 'examine', targetId: FIXTURE_ITEM_ID },
        fixtureState(),
        fixtureBundle(),
      ),
    );

    expect(messages.join('\n')).not.toContain('Inside:');
    expect(messages.join('\n')).not.toContain(revealLine([DUCK_NAME]));
  });

  it('DUCK-28 (flag seam): the reveal accompanies the open flag', () => {
    const state = openState([DUCK_ITEM_ID]);
    const effects = runHandler(
      { kind: 'open', targetId: FIXTURE_ITEM_ID },
      state,
      fixtureBundle(),
    );

    expect(
      effects.some(
        (effect) =>
          effect.kind === 'set-flag' &&
          effect.flag === openedFlag(FIXTURE_ITEM_ID) &&
          effect.value === true,
      ),
      'the reveal must accompany, not replace, the canonical open flag',
    ).toBe(true);
  });
});

// Everything outside the reveal copy must stay unchanged once the open
// effects are applied (narrative-principles.md N10).
function nonRevealState(state: GameState): string {
  return JSON.stringify({
    score: state.score,
    lives: state.player.lives,
    inventory: state.player.inventory,
    progress: state.progress,
    quiz: state.quiz,
    quizAttempts: state.quizAttempts,
    hints: state.hints,
    puzzles: state.puzzles,
    hazards: state.hazards,
    status: state.status,
    schedule: state.schedule,
  });
}

describe('engine-authored bold reveal (narrative-principles.md N10)', () => {
  it('CLIVE-BOLD-01: a single revealed item is announced as one bold handleable name', () => {
    const messages = openMessages([DUCK_ITEM_ID]);
    const line = messages.find((text) => text.includes('Inside:'));

    expect(line, 'a reveal line must be emitted').toBeDefined();
    expect(line).toBe(revealLine([DUCK_NAME]));
    expect(line ?? '').toContain(`**${DUCK_NAME}**`);
    expect((line ?? '').match(/\*\*/gu) ?? []).toHaveLength(2);
  });

  it('CLIVE-BOLD-02: every revealed name is individually bold, comma-separated in stored order', () => {
    const messages = openMessages([DUCK_ITEM_ID, BLOCK_ITEM_ID]);
    const expected = revealLine([DUCK_NAME, 'Practice block']);
    const line = messages.find((text) => text.includes('Inside:')) ?? '';

    expect(messages).toContain(expected);
    expect(line).toBe(expected);
    expect(line).toContain(`**${DUCK_NAME}**`);
    expect(line).toContain('**Practice block**');
    expect(line.match(/\*\*/gu) ?? []).toHaveLength(4);
    expect(line.indexOf(`**${DUCK_NAME}**`)).toBeLessThan(
      line.indexOf('**Practice block**'),
    );
  });

  it('CLIVE-BOLD-03: empty fixtures and close stay plain with no bold markers', () => {
    const openLines = openMessages([], emptyFixtureBundle());
    expect(openLines).toEqual([revealLine([])]);
    expect(openLines.join('\n')).not.toContain('**');

    const closeLines = effectMessages(
      runHandler(
        { kind: 'close', targetId: FIXTURE_ITEM_ID },
        openState([]),
        fixtureBundle(),
      ),
    );
    expect(closeLines.join('\n')).not.toContain('**');
  });

  it('CLIVE-BOLD-04: the bold text rides the existing message effect with no new channel', () => {
    const effects = runHandler(
      { kind: 'open', targetId: FIXTURE_ITEM_ID },
      openState([DUCK_ITEM_ID]),
      fixtureBundle(),
    );

    expect(
      effects.map((effect) => effect.kind),
      'an open turn must emit only the canonical flag and message effects',
    ).toEqual(['set-flag', 'message']);
    expect(effects[1]).toMatchObject({
      kind: 'message',
      text: revealLine([DUCK_NAME]),
    });
    expect(
      effectMessages(effects).some((text) => text.includes(`**${DUCK_NAME}**`)),
    ).toBe(true);
  });

  it('CLIVE-BOLD-05: the bold reveal changes no flag, tally, score, hint, quiz, life, topic or win state', () => {
    const state = openState([DUCK_ITEM_ID]);
    const before = nonRevealState(state);

    const effects = runHandler(
      { kind: 'open', targetId: FIXTURE_ITEM_ID },
      state,
      fixtureBundle(),
    );
    const events = applyEffects(state, effects, fixtureBundle());

    expect(state.flags[openedFlag(FIXTURE_ITEM_ID)]).toBe(true);
    expect(
      state.flags,
      'a reveal must not write a collection record or panel tally',
    ).not.toHaveProperty(collectedFlag(DUCK_ITEM_ID));
    expect(nonRevealState(state), 'no other turn state may change').toBe(
      before,
    );
    expect(
      events.some((event) => event.type === 'message'),
      'the reveal still reaches the existing event channel',
    ).toBe(true);
  });
});
