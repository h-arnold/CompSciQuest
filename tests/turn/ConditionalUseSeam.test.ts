// Red-first acceptance for the user-approved conditional `use` seam
// (ward-w6-generation, W6S-01 to W6S-04). Every collaborator is injected by
// authoredGame(): MemoryStorage, FixedClock, FakeRandom and RecordingBus from
// tests/fixtures/persistence.ts. No wall clock, real storage, Math.random,
// network, generation call or production file is used.

import { describe, expect, it } from 'vitest';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameStateDto } from '../../src/core/GameState';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  gameplaySnapshot,
  readSave,
} from '../fixtures/authored';

const RECORDS_ROOM = 'room-assistance-records';
const DEMONSTRATION_ROOM = 'room-assistance-demonstration';
const DIAL_ID = 'item-assistance-calibration-dial';
const BELL_ID = 'item-assistance-practice-bell';
const DIAL_FLAG = 'assistance-dial-calibrated';
const WARD_PUZZLE = 'puzzle-calibrate-assistance';

const DIAL_COMMAND = 'use assistance dial';
const BELL_COMMANDS: readonly string[] = ['use practice bell', 'use demo bell'];

const REQUIRED_FLAGS: readonly string[] = [
  'nia-observation-recovered',
  'mateo-reading-recovered',
  'priya-reasoning-recovered',
  'kofi-operation-recovered',
  'quiz-passed:quiz-assistance-orientation',
];

// All ward copy is read from the authored bundle at runtime, never pinned here,
// so approved wording can change without breaking these behavioural tests.
interface AuthoredUseText {
  readonly success?: string;
  readonly blocked?: string;
}

// ItemDefinition now declares useText. This narrow local guard still reads the
// field structurally into a small optional shape instead of forcing the full
// declared type.
function useTextOf(item: ItemDefinition): AuthoredUseText | undefined {
  const candidate: unknown = item;
  if (typeof candidate !== 'object' || candidate === null) return undefined;
  const raw: unknown = (candidate as Record<string, unknown>)['useText'];
  if (typeof raw !== 'object' || raw === null) return undefined;
  const value = raw as {
    readonly success?: unknown;
    readonly blocked?: unknown;
  };
  return {
    ...(typeof value.success === 'string' && { success: value.success }),
    ...(typeof value.blocked === 'string' && { blocked: value.blocked }),
  };
}

function authoredItem(id: string): ItemDefinition {
  const item = authoredBundle.items.getById(id);
  if (item === undefined) {
    throw new Error(`Authored item '${id}' is missing from the catalogue.`);
  }
  return item;
}

interface AuthoredDialUseText {
  readonly success: string;
  readonly blocked: string;
}

// The same `useText` fields the runtime reads. Deriving them keeps the tests
// behaviour-focused: a wording change in the card must not fail them.
function authoredDialUseText(): AuthoredDialUseText {
  const useText = useTextOf(authoredItem(DIAL_ID));
  if (
    useText === undefined ||
    useText.success === undefined ||
    useText.blocked === undefined
  ) {
    throw new Error(
      `Authored item '${DIAL_ID}' must declare both useText fields.`,
    );
  }
  return { success: useText.success, blocked: useText.blocked };
}

function prerequisiteFlags(
  missing: readonly string[] = [],
): Record<string, boolean> {
  return Object.fromEntries(
    REQUIRED_FLAGS.filter((flag) => !missing.includes(flag)).map((flag) => [
      flag,
      true,
    ]),
  );
}

function messages(batch: readonly GameEvent[]): string[] {
  return batch.flatMap((event) =>
    event.type === 'message' ? [event.text] : [],
  );
}

function flagChanges(
  batch: readonly GameEvent[],
): ReadonlyArray<{ readonly flag: string; readonly value: boolean }> {
  return batch
    .filter(
      (event): event is Extract<GameEvent, { readonly type: 'flag-changed' }> =>
        event.type === 'flag-changed',
    )
    .map((event) => ({ flag: event.flag, value: event.value }));
}

function withoutDialFlag(state: GameStateDto): GameStateDto {
  const flags = { ...state.flags };
  delete flags[DIAL_FLAG];
  return { ...state, flags };
}

interface UseObservation {
  readonly batch: readonly GameEvent[];
  readonly published: readonly (readonly GameEvent[])[];
  readonly before: GameStateDto;
  readonly after: GameStateDto;
}

function observeUse(
  raw: string,
  state: ReturnType<typeof authoredState>,
): UseObservation {
  const fixture = authoredGame({ state });
  const before = readSave(fixture.game, fixture.storage).dto.state;
  fixture.bus.batches.length = 0;
  const batch = fixture.game.submit(raw);
  const published = [...fixture.bus.batches];
  const after = readSave(fixture.game, fixture.storage).dto.state;
  return { batch, published, before, after };
}

function solvedWardPuzzle(): Record<string, { readonly phase: 'solved' }> {
  // Isolate the seam from the puzzle's own onSolve effects: walkthrough C2.10
  // keeps tutorial-complete, its message and topic completion owned by the
  // puzzle, not by this producer.
  return { [WARD_PUZZLE]: { phase: 'solved' } };
}

describe('authored conditional use seam', () => {
  it('W6S-01: all five prerequisites set assistance-dial-calibrated once with one approved success message and no other state change', () => {
    const expected = authoredDialUseText();
    const observed = observeUse(
      DIAL_COMMAND,
      authoredState({
        roomId: RECORDS_ROOM,
        flags: prerequisiteFlags(),
        puzzles: solvedWardPuzzle(),
      }),
    );

    expect(messages(observed.batch)).toEqual([expected.success]);
    expect(flagChanges(observed.batch)).toEqual([
      { flag: DIAL_FLAG, value: true },
    ]);
    expect(observed.batch.some((event) => event.type === 'lives-changed')).toBe(
      false,
    );
    expect(observed.batch.some((event) => event.type === 'score-changed')).toBe(
      false,
    );
    expect(observed.batch.some((event) => event.type === 'item-moved')).toBe(
      false,
    );
    expect(observed.after.flags[DIAL_FLAG]).toBe(true);
    expect(gameplaySnapshot(withoutDialFlag(observed.after))).toBe(
      gameplaySnapshot(withoutDialFlag(observed.before)),
    );
    expect(observed.published).toEqual([observed.batch]);
  });

  it('W6S-02: each missing prerequisite blocks the dial with the approved text, leaves state unchanged and succeeds on retry', () => {
    const expected = authoredDialUseText();
    for (const missing of REQUIRED_FLAGS) {
      const observed = observeUse(
        DIAL_COMMAND,
        authoredState({
          roomId: RECORDS_ROOM,
          flags: prerequisiteFlags([missing]),
        }),
      );

      expect(messages(observed.batch)).toEqual([expected.blocked]);
      expect(
        observed.batch.filter((event) => event.type !== 'message'),
      ).toEqual([]);
      expect(observed.after.flags[DIAL_FLAG]).not.toBe(true);
      expect(gameplaySnapshot(observed.after)).toBe(
        gameplaySnapshot(observed.before),
      );
      expect(observed.published).toEqual([observed.batch]);

      const repaired = authoredState({
        ...observed.before,
        roomId: RECORDS_ROOM,
        flags: { ...observed.before.flags, [missing]: true },
        puzzles: solvedWardPuzzle(),
      });
      const retry = observeUse(DIAL_COMMAND, repaired);
      expect(messages(retry.batch)).toEqual([expected.success]);
      expect(flagChanges(retry.batch)).toEqual([
        { flag: DIAL_FLAG, value: true },
      ]);
    }
  });

  it('W6S-03: both ratified bell aliases ring harmlessly with no state change', () => {
    const bell = authoredItem(BELL_ID);
    const ring = useTextOf(bell)?.success;
    if (ring === undefined) {
      throw new Error(
        `Authored item '${BELL_ID}' must declare its useText success prose.`,
      );
    }

    for (const raw of BELL_COMMANDS) {
      const observed = observeUse(
        raw,
        authoredState({ roomId: DEMONSTRATION_ROOM }),
      );

      expect(messages(observed.batch)).toEqual([ring]);
      expect(
        observed.batch.filter((event) => event.type !== 'message'),
      ).toEqual([]);
      expect(gameplaySnapshot(observed.after)).toBe(
        gameplaySnapshot(observed.before),
      );
      expect(observed.published).toEqual([observed.batch]);
    }

    // §5.2: the authored ring repeats — the authored-use success branch has no
    // once-guard, so a repeat speaks the same success prose with no state
    // change (application-and-ui.md §5.2 bell sentence; W6S-03).
    const firstAlias = BELL_COMMANDS[0];
    if (firstAlias === undefined) {
      throw new Error('The bell must declare at least one ratified alias.');
    }
    const firstRing = observeUse(
      firstAlias,
      authoredState({ roomId: DEMONSTRATION_ROOM }),
    );
    const secondRing = observeUse(
      firstAlias,
      authoredState({ ...firstRing.after, roomId: DEMONSTRATION_ROOM }),
    );
    expect(messages(secondRing.batch)).toEqual([ring]);
    expect(
      secondRing.batch.filter((event) => event.type !== 'message'),
    ).toEqual([]);
    expect(gameplaySnapshot(secondRing.after)).toBe(
      gameplaySnapshot(secondRing.before),
    );
    expect(secondRing.published).toEqual([secondRing.batch]);
  });

  it('W6S-04: approved text comes from authored fields and the runtime message matches those fields', () => {
    const bell = authoredItem(BELL_ID);
    const crank = authoredItem('item-assistance-practice-crank');
    const expected = authoredDialUseText();

    // The crank declares top-level useText.success with no blocked prose and no
    // effects (W6S-04); the bell's authored ring is the positive case in W6S-03.
    expect(useTextOf(crank)).toEqual({
      success:
        'You turn the practice crank harmlessly. Nothing records it. Talk to Kofi and choose the line about the crank.',
    });

    // Bare `use practice crank` in room-assistance-demonstration matches no
    // targeted row, no authored-use row and no fixed USE_INTERACTIONS row, so
    // application-and-ui.md §5.2 emits one message from useText.success and
    // changes no state; kofi-operation-recovered stays a conversation-only flag.
    const crankUse = observeUse(
      'use practice crank',
      authoredState({ roomId: DEMONSTRATION_ROOM }),
    );
    expect(messages(crankUse.batch)).toEqual([useTextOf(crank)?.success]);
    expect(crankUse.batch).toEqual([
      {
        type: 'message',
        text: 'You turn the practice crank harmlessly. Nothing records it. Talk to Kofi and choose the line about the crank.',
      },
    ]);
    expect(crankUse.batch.filter((event) => event.type !== 'message')).toEqual(
      [],
    );
    expect(gameplaySnapshot(crankUse.after)).toBe(
      gameplaySnapshot(crankUse.before),
    );
    expect(crankUse.published).toEqual([crankUse.batch]);
    expect(flagChanges(crankUse.batch)).toEqual([]);
    expect(crankUse.after.flags['kofi-operation-recovered']).toBe(
      crankUse.before.flags['kofi-operation-recovered'],
    );
    expect(crankUse.after.flags['kofi-operation-recovered']).not.toBe(true);
    expect(
      crankUse.batch.some(
        (event) =>
          event.type === 'flag-changed' &&
          event.flag === 'kofi-operation-recovered',
      ),
    ).toBe(false);
    expect(
      crankUse.batch.some((event) => (event.type as string) === 'OPERATE'),
    ).toBe(false);
    expect(JSON.stringify(crankUse.batch).includes('OPERATE')).toBe(false);
    expect(crankUse.batch.some((event) => event.type === 'flag-changed')).toBe(
      false,
    );
    expect(crankUse.batch.some((event) => event.type === 'item-moved')).toBe(
      false,
    );
    expect(crankUse.batch.some((event) => event.type === 'score-changed')).toBe(
      false,
    );
    expect(crankUse.batch.some((event) => event.type === 'lives-changed')).toBe(
      false,
    );
    expect(
      crankUse.batch.some((event) => event.type === 'conversation-started'),
    ).toBe(false);
    expect(crankUse.batch.some((event) => event.type === 'npc-spoke')).toBe(
      false,
    );
    expect(
      crankUse.batch.some((event) => event.type === 'topic-completed'),
    ).toBe(false);
    expect(
      crankUse.batch.some((event) => event.type === 'knowledge-gained'),
    ).toBe(false);
    expect(
      crankUse.batch.some((event) => event.type === 'actor-state-changed'),
    ).toBe(false);
    expect(JSON.stringify(crankUse.batch).includes('set-flag')).toBe(false);

    const success = observeUse(
      DIAL_COMMAND,
      authoredState({
        roomId: RECORDS_ROOM,
        flags: prerequisiteFlags(),
        puzzles: solvedWardPuzzle(),
      }),
    );
    const blocked = observeUse(
      DIAL_COMMAND,
      authoredState({
        roomId: RECORDS_ROOM,
        flags: prerequisiteFlags(['kofi-operation-recovered']),
      }),
    );
    const ringing = observeUse(
      'use practice bell',
      authoredState({ roomId: DEMONSTRATION_ROOM }),
    );

    expect(messages(success.batch)).toEqual([expected.success]);
    expect(messages(blocked.batch)).toEqual([expected.blocked]);
    const bellRing = useTextOf(bell)?.success;
    if (bellRing === undefined) {
      throw new Error(
        `Authored item '${BELL_ID}' must declare its useText success prose.`,
      );
    }
    expect(messages(ringing.batch)).toEqual([bellRing]);
  });
});
