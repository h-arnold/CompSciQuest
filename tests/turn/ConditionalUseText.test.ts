// Conditional item text through the use, take-group and put chains
// (feature-32 S4; matrix rows CT-ITEM-04…11, 15, 16, 17 and 19).
// Authoritative contract: conditional-text.md §Runtime contract (fallback
// chains keep precedence) and §Read sites; application-and-ui.md §5.2 as coded
// today — bare use reads `useText` only, the fixed authored rows prefer
// `interactionText` then `useText` then `description`, conditional rule rows
// fall blocked back to `description`, and the take group reads
// `useText.blocked ?? refusalText` before the generic refusal. Every
// collaborator is an injected in-memory fixture; fixture copy is declared in
// this file and pinned once.
import { describe, expect, it } from 'vitest';
import {
  putInteraction,
  useInteraction,
} from '../../src/core/commands/InteractionRules';
import type { Command } from '../../src/core/commands/Command';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { GameState } from '../../src/core/GameState';
import {
  block,
  ctBundle,
  ctContext,
  ctItem,
  ctState,
  CT_ROOM,
  handleWith,
  litVariant,
  LIT_FLAG,
  messagesOf,
  stateSnapshot,
} from '../fixtures/conditionalItems';
import { FakeRandom } from '../fixtures/persistence';

// Engine-constant AUTHORED_USES and TAKE_INTERACTIONS rows
// (interactionTables.ts): the runtime matches these IDs and rooms, so the
// fixtures must speak them.
const DIAL_ID = 'item-assistance-calibration-dial';
const DIAL_ROOM = 'room-assistance-records';
const DIAL_FLAG = 'assistance-dial-calibrated';
const DIAL_REQUIRED = [
  'nia-observation-recovered',
  'mateo-reading-recovered',
  'priya-reasoning-recovered',
  'kofi-operation-recovered',
  'quiz-passed:quiz-assistance-orientation',
] as const;
const BELL_ID = 'item-assistance-practice-bell';
const BELL_ROOM = 'room-assistance-demonstration';
const CHECK_DIAL_ID = 'item-check-dial';
const CHECK_DIAL_ROOM = 'room-boole-study';
const CHECK_PLATE_ID = 'item-check-plate';
const CHECK_PLATE_ROOM = 'room-pantry';
const GROUP_ROOM = 'room-back-stairs';
const GROUP_FLAG = 'xor-one-dish';
const SOUP_ID = 'item-soup';
const FIXED_USE_REFUSAL = 'That does not fit the mechanism here.';

function dialFlags(missing: readonly string[] = []): Record<string, boolean> {
  return Object.fromEntries(
    DIAL_REQUIRED.filter((flag) => !missing.includes(flag)).map((flag) => [
      flag,
      true,
    ]),
  );
}

function dialWith(
  fields: Readonly<Record<string, unknown>>,
): ReturnType<typeof ctItem> {
  return ctItem({
    id: DIAL_ID,
    name: 'Calibration dial',
    aliases: ['assistance dial', 'calibration dial'],
    description: 'The calibration dial sits beside the ward plate.',
    initialRoom: DIAL_ROOM,
    ...fields,
  });
}

function dialState(flags: Readonly<Record<string, boolean>>): GameState {
  return ctState({
    roomId: DIAL_ROOM,
    flags,
    roomInventory: { [DIAL_ROOM]: [DIAL_ID] },
  });
}

describe('conditional item text — bare use and authored-use chains (CT-ITEM-04…09)', () => {
  it('CT-ITEM-04: bare use with no matching rows speaks the resolved useText.success variant and changes nothing', () => {
    const crystalId = 'item-ct-crystal';
    const crystal = ctItem({
      id: crystalId,
      name: 'ct crystal',
      aliases: ['ct crystal', 'crystal'],
      description: 'A small ct crystal.',
      useText: {
        success: block('The crystal hums once and settles.', [
          litVariant('The crystal hums brightly and settles.'),
        ]),
      },
    });
    const bundle = ctBundle([crystal]);
    const state = ctState({
      flags: { [LIT_FLAG]: true },
      inventory: [crystalId],
    });
    const before = stateSnapshot(state);

    const effects = handleWith(state, bundle, {
      kind: 'use',
      itemId: crystalId,
    });

    expect(effects).toEqual([
      { kind: 'message', text: 'The crystal hums brightly and settles.' },
    ]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('CT-ITEM-05: a plain authored-use row blocked on prerequisites speaks the resolved blocked variant and sets no flag', () => {
    const dial = dialWith({
      useText: {
        success: 'The dial clicks round to the ward mark.',
        blocked: block('The dial holds fast.', [
          litVariant(
            'The dial holds fast; a ward mark is still missing.',
            'ct-mark-missing',
          ),
        ]),
      },
    });
    const bundle = ctBundle([dial]);
    const state = dialState({
      ...dialFlags(['kofi-operation-recovered']),
      'ct-mark-missing': true,
    });
    const before = stateSnapshot(state);

    const effects = handleWith(state, bundle, {
      kind: 'use',
      itemId: DIAL_ID,
    });

    expect(effects).toEqual([
      {
        kind: 'message',
        text: 'The dial holds fast; a ward mark is still missing.',
      },
    ]);
    expect(state.flags[DIAL_FLAG]).toBeUndefined();
    expect(stateSnapshot(state)).toBe(before);
  });

  it('CT-ITEM-06: a succeeding authored-use row prefers the resolved interactionText.success variant over useText.success', () => {
    const dial = dialWith({
      interactionText: {
        success: block('The dial clicks round.', [
          litVariant('The dial clicks round through the interaction line.'),
        ]),
      },
      useText: {
        success: block('The dial clicks round plainly.', [
          litVariant('The dial clicks round through the use line.'),
        ]),
      },
    });
    const bundle = ctBundle([dial]);
    const state = dialState({ ...dialFlags(), [LIT_FLAG]: true });
    const before = stateSnapshot(state);

    const effects = handleWith(state, bundle, {
      kind: 'use',
      itemId: DIAL_ID,
    });

    expect(effects).toEqual([
      { kind: 'set-flag', flag: DIAL_FLAG, value: true },
      {
        kind: 'message',
        text: 'The dial clicks round through the interaction line.',
      },
    ]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('CT-ITEM-07: a failing conditional rule row speaks the resolved blocked variant with {row} substituted and clears reset flags', () => {
    const checkDial = ctItem({
      id: CHECK_DIAL_ID,
      name: 'Check dial',
      aliases: ['check dial'],
      description: 'A chalked dial waits for the candle row.',
      initialRoom: CHECK_DIAL_ROOM,
      useText: {
        success: 'The dial agrees with the candles.',
        blocked: block('The dial stops at row {row}, unlit.', [
          litVariant('Row {row} disagrees; the dial stops.', 'ct-row-stuck'),
        ]),
      },
    });
    const dialBundle = ctBundle([checkDial]);
    const dialStateNow = ctState({
      roomId: CHECK_DIAL_ROOM,
      flags: {
        'ct-row-stuck': true,
        'candle-00-lit': true,
        'candle-10-lit': false,
        'candle-11-lit': true,
      },
      roomInventory: { [CHECK_DIAL_ROOM]: [CHECK_DIAL_ID] },
    });
    const dialBefore = stateSnapshot(dialStateNow);

    expect(
      handleWith(dialStateNow, dialBundle, {
        kind: 'use',
        itemId: CHECK_DIAL_ID,
      }),
    ).toEqual([{ kind: 'message', text: 'Row 01 disagrees; the dial stops.' }]);
    expect(dialStateNow.flags['compound-rows-lit']).toBeUndefined();
    expect(stateSnapshot(dialStateNow)).toBe(dialBefore);

    const checkPlate = ctItem({
      id: CHECK_PLATE_ID,
      name: 'Check plate',
      aliases: ['check plate'],
      description: 'A slotted plate waits for the row.',
      initialRoom: CHECK_PLATE_ROOM,
      useText: {
        success: 'The plate accepts the row.',
        blocked: block('The plate rejects the row, plainly.', [
          litVariant(
            'The plate rejects the row and the levers spring back.',
            'ct-row-stuck',
          ),
        ]),
      },
    });
    const plateBundle = ctBundle([checkPlate]);
    const plateState = ctState({
      roomId: CHECK_PLATE_ROOM,
      flags: {
        'ct-row-stuck': true,
        'lever-a-set': true,
        'lever-b-set': true,
      },
      roomInventory: { [CHECK_PLATE_ROOM]: [CHECK_PLATE_ID] },
    });
    const plateBefore = stateSnapshot(plateState);

    expect(
      handleWith(plateState, plateBundle, {
        kind: 'use',
        itemId: CHECK_PLATE_ID,
      }),
    ).toEqual([
      { kind: 'set-flag', flag: 'lever-a-set', value: false },
      { kind: 'set-flag', flag: 'lever-b-set', value: false },
      {
        kind: 'message',
        text: 'The plate rejects the row and the levers spring back.',
      },
    ]);
    expect(plateState.flags['pantry-row-set']).toBeUndefined();
    expect(stateSnapshot(plateState)).toBe(plateBefore);
  });

  it('CT-ITEM-08: with interactionText absent the authorised chain speaks the resolved useText.success variant', () => {
    const dial = dialWith({
      useText: {
        success: block('The dial clicks round plainly.', [
          litVariant('The dial clicks round through the use line.'),
        ]),
      },
    });
    const bundle = ctBundle([dial]);
    const state = dialState({ ...dialFlags(), [LIT_FLAG]: true });

    expect(handleWith(state, bundle, { kind: 'use', itemId: DIAL_ID })).toEqual(
      [
        { kind: 'set-flag', flag: DIAL_FLAG, value: true },
        {
          kind: 'message',
          text: 'The dial clicks round through the use line.',
        },
      ],
    );
  });

  it('CT-ITEM-09: with neither text object the chain speaks the resolved description variant, and blocked-without-prose still declines to the handler fallback', () => {
    const bell = ctItem({
      id: BELL_ID,
      name: 'Practice bell',
      aliases: ['practice bell'],
      description: block('The practice bell waits on its stand.', [
        litVariant('The lit practice bell waits, bright and ready.'),
      ]),
      initialRoom: BELL_ROOM,
    });
    const bellBundle = ctBundle([bell]);
    const bellState = ctState({
      roomId: BELL_ROOM,
      flags: { [LIT_FLAG]: true },
      roomInventory: { [BELL_ROOM]: [BELL_ID] },
    });
    const bellBefore = stateSnapshot(bellState);

    expect(
      handleWith(bellState, bellBundle, { kind: 'use', itemId: BELL_ID }),
    ).toEqual([
      {
        kind: 'message',
        text: 'The lit practice bell waits, bright and ready.',
      },
    ]);
    expect(stateSnapshot(bellState)).toBe(bellBefore);

    const dial = dialWith({
      useText: { success: 'The dial clicks round to the ward mark.' },
    });
    const dialBundle = ctBundle([dial]);
    const blockedState = dialState(dialFlags(['kofi-operation-recovered']));
    const blockedBefore = stateSnapshot(blockedState);
    const command: Command = { kind: 'use', itemId: DIAL_ID };

    expect(
      useInteraction(command, ctContext(blockedState, dialBundle, command)),
    ).toBeUndefined();
    expect(handleWith(blockedState, dialBundle, command)).toEqual([
      { kind: 'message', text: FIXED_USE_REFUSAL },
    ]);
    expect(stateSnapshot(blockedState)).toBe(blockedBefore);
  });
});

describe('conditional item text — take-group refusals (CT-ITEM-10…11)', () => {
  it('CT-ITEM-10: a take-group refusal with a blocked variant present speaks the resolved blocked variant and transfers nothing', () => {
    const soup = ctItem({
      id: SOUP_ID,
      name: 'Soup',
      aliases: ['soup'],
      description: 'A bowl of soup waits on the tray.',
      initialRoom: GROUP_ROOM,
      refusalText: block('The soup is promised elsewhere.', [
        litVariant('The lit soup refusal is not spoken.'),
      ]),
      useText: {
        success: 'The soup leaves the tray.',
        blocked: block('XOR has served her one course.', [
          litVariant(
            'XOR has served her one course; the soup stays on the tray.',
          ),
        ]),
      },
    });
    const bundle = ctBundle([soup]);
    const state = ctState({
      roomId: GROUP_ROOM,
      flags: { [GROUP_FLAG]: true, [LIT_FLAG]: true },
      roomInventory: { [GROUP_ROOM]: [SOUP_ID] },
    });
    const before = stateSnapshot(state);

    const effects = handleWith(state, bundle, {
      kind: 'take',
      itemId: SOUP_ID,
    });

    expect(effects).toEqual([
      {
        kind: 'message',
        text: 'XOR has served her one course; the soup stays on the tray.',
      },
    ]);
    expect(state.flags[GROUP_FLAG]).toBe(true);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('CT-ITEM-11: a take-group refusal with blocked absent speaks the resolved refusalText variant next and transfers nothing', () => {
    const soup = ctItem({
      id: SOUP_ID,
      name: 'Soup',
      aliases: ['soup'],
      description: 'A bowl of soup waits on the tray.',
      initialRoom: GROUP_ROOM,
      refusalText: block('The soup is promised to the first course.', [
        litVariant('The lit soup is promised to the first course.'),
      ]),
      useText: { success: 'The soup leaves the tray.' },
    });
    const bundle = ctBundle([soup]);
    const state = ctState({
      roomId: GROUP_ROOM,
      flags: { [GROUP_FLAG]: true, [LIT_FLAG]: true },
      roomInventory: { [GROUP_ROOM]: [SOUP_ID] },
    });
    const before = stateSnapshot(state);

    const effects = handleWith(state, bundle, {
      kind: 'take',
      itemId: SOUP_ID,
    });

    expect(effects).toEqual([
      {
        kind: 'message',
        text: 'The lit soup is promised to the first course.',
      },
    ]);
    expect(stateSnapshot(state)).toBe(before);
  });
});

describe('conditional item text — put replies (CT-ITEM-15…17)', () => {
  const PUT_ID = 'item-ct-put-object';
  const TARGET_ID = 'item-ct-bin';

  function putItemWithVariant() {
    return ctItem({
      id: PUT_ID,
      name: 'ct put object',
      aliases: ['ct put object', 'object'],
      description: 'A plain ct put object.',
      interactionText: {
        success: block('The put object is plain.', [
          litVariant('The lit put object glows.'),
        ]),
      },
    });
  }

  function targetWith(
    row: Readonly<Record<string, unknown>>,
  ): ReturnType<typeof ctItem> {
    return ctItem({
      id: TARGET_ID,
      name: 'ct bin',
      aliases: ['ct bin', 'bin'],
      portable: false,
      description: 'A plain ct bin.',
      initialRoom: CT_ROOM,
      interactionText: {
        success: block('The ct bin is plain.', [
          litVariant('The lit ct bin hums.'),
        ]),
      },
      targetedPuts: [{ roomId: CT_ROOM, ...row }],
    });
  }

  function putScene(target: ReturnType<typeof ctItem>) {
    const bundle = ctBundle([target, putItemWithVariant()]);
    const state = ctState({
      flags: { [LIT_FLAG]: true },
      inventory: [PUT_ID],
      roomInventory: { [CT_ROOM]: [TARGET_ID] },
    });
    const command = {
      kind: 'put',
      itemId: PUT_ID,
      targetId: TARGET_ID,
    } as const;
    return { bundle, state, command };
  }

  it('CT-ITEM-15: a put row with literal text speaks the literal row text, not the resolved card chain', () => {
    const { bundle, state, command } = putScene(
      targetWith({
        itemId: PUT_ID,
        text: 'The bin accepts this offering specially.',
      }),
    );
    const before = stateSnapshot(state);

    const outcome = putInteraction(command, ctContext(state, bundle, command));

    expect(outcome.matched).toBe(true);
    expect(messagesOf(outcome.effects)).toEqual([
      'The bin accepts this offering specially.',
    ]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('CT-ITEM-16: a speaksTargetText put row speaks the resolved chain from the target', () => {
    const { bundle, state, command } = putScene(
      targetWith({ itemId: PUT_ID, speaksTargetText: true }),
    );
    const before = stateSnapshot(state);

    const outcome = putInteraction(command, ctContext(state, bundle, command));

    expect(outcome.matched).toBe(true);
    expect(messagesOf(outcome.effects)).toEqual(['The lit ct bin hums.']);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('CT-ITEM-17: a wildcard speaksItemText put row speaks the resolved chain from the actual put item', () => {
    const { bundle, state, command } = putScene(
      targetWith({ speaksItemText: true }),
    );
    const before = stateSnapshot(state);

    const outcome = putInteraction(command, ctContext(state, bundle, command));

    expect(outcome.matched).toBe(true);
    expect(messagesOf(outcome.effects)).toEqual(['The lit put object glows.']);
    expect(stateSnapshot(state)).toBe(before);
  });
});

describe('conditional item text — handler-time timing (CT-ITEM-19)', () => {
  it('CT-ITEM-19: use and unlock variants keyed on a flag the same command sets read pre-effect state', () => {
    const dial = dialWith({
      interactionText: {
        success: block('The dial clicks round to the ward mark.', [
          litVariant('The dial already bears the ward mark.', DIAL_FLAG),
        ]),
      },
    });
    const bundle = ctBundle([dial]);
    const state = dialState(dialFlags());
    const command: Command = { kind: 'use', itemId: DIAL_ID };

    const effects = handleWith(state, bundle, command);
    expect(effects).toEqual([
      { kind: 'set-flag', flag: DIAL_FLAG, value: true },
      { kind: 'message', text: 'The dial clicks round to the ward mark.' },
    ]);

    const applier = createEffectApplier(state, {
      random: new FakeRandom([0]),
      bundle,
    });
    const events = effects.flatMap((effect) => applier.apply(effect));
    expect(
      events.flatMap((event) => (event.type === 'message' ? [event.text] : [])),
    ).toEqual(['The dial clicks round to the ward mark.']);
    expect(state.flags[DIAL_FLAG]).toBe(true);

    // Contrast: the same item now reads the post-effect variant, proving the
    // fixture discriminates. The first reply above was read before the flag
    // effect landed.
    expect(handleWith(state, bundle, command)).toEqual([
      { kind: 'set-flag', flag: DIAL_FLAG, value: true },
      { kind: 'message', text: 'The dial already bears the ward mark.' },
    ]);

    const keyId = 'item-ct-key';
    const cabinetId = 'item-ct-cabinet';
    const unlockFlag = `container-unlocked:${cabinetId}`;
    const cabinet = ctItem({
      id: cabinetId,
      name: 'ct cabinet',
      aliases: ['ct cabinet', 'cabinet'],
      portable: false,
      description: 'A locked ct cabinet.',
      unlockText: block('You turn the ct key and the cabinet opens.', [
        litVariant('The ct cabinet already stands unlocked.', unlockFlag),
      ]),
    });
    const key = ctItem({
      id: keyId,
      name: 'ct key',
      aliases: ['ct key', 'key'],
      description: 'A small ct key.',
    });
    const unlockBundle = ctBundle([key, cabinet]);
    const unlockState = ctState({
      inventory: [keyId],
      roomInventory: { [CT_ROOM]: [cabinetId] },
    });

    const unlockEffects = handleWith(unlockState, unlockBundle, {
      kind: 'unlock',
      itemId: keyId,
      targetId: cabinetId,
    });
    expect(unlockEffects).toEqual([
      { kind: 'set-flag', flag: unlockFlag, value: true },
      { kind: 'message', text: 'You turn the ct key and the cabinet opens.' },
    ]);

    const unlockApplier = createEffectApplier(unlockState, {
      random: new FakeRandom([0]),
      bundle: unlockBundle,
    });
    const unlockEvents = unlockEffects.flatMap((effect) =>
      unlockApplier.apply(effect),
    );
    expect(
      unlockEvents.flatMap((event) =>
        event.type === 'message' ? [event.text] : [],
      ),
    ).toEqual(['You turn the ct key and the cabinet opens.']);
    expect(unlockState.flags[unlockFlag]).toBe(true);
  });
});
