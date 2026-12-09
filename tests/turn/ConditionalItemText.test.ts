// Conditional item text resolution (feature-32 S4; matrix rows CT-ITEM-01,
// 02, 03, 12, 13, 14, 18 and 20). Authoritative contract:
// conditional-text.md §Runtime contract (the one resolved view) and §Read
// sites; application-and-ui.md §5.2 fallback chains as coded today. Every
// collaborator is an injected in-memory fixture from
// tests/fixtures/conditionalItems.ts: no storage, wall clock, Math.random,
// network or file system is used. Fixture copy is declared in this file and
// pinned once.
import { describe, expect, it } from 'vitest';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import { putInteraction } from '../../src/core/commands/InteractionRules';
import { useInteraction } from '../../src/core/commands/InteractionRules';
import type { Command } from '../../src/core/commands/Command';
import { SCENERY } from '../../src/core/commands/Scenery';
import { describeTarget } from '../../src/core/commands/verbs/shared';
import type { GameState } from '../../src/core/GameState';
import type { TurnContext } from '../../src/core/TurnContext';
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
import { scopedAliases } from '../fixtures/aliases';

// The resolved view shape from conditional-text.md §Runtime contract,
// mirroring `ResolvedItemText` in src/core/commands/ItemText.ts. Declared
// locally so CT-ITEM-01 pins the contracted shape field by field.
interface ResolvedItemTextShape {
  readonly description: string;
  readonly refusalText?: string;
  readonly unlockText?: string;
  readonly useText?: {
    readonly success: string;
    readonly blocked?: string;
  };
  readonly interactionText?: {
    readonly success: string;
    readonly blocked?: string;
  };
}

type ResolveItemText = (
  item: ItemDefinition,
  context: TurnContext,
) => ResolvedItemTextShape;

// Dynamic load by variable specifier, the established seam pattern
// (tests/fixtures/mechanics.ts loadFactory): a missing or renamed export
// becomes a named assertion naming the canonical owner, never a raw
// import error.
async function loadResolveItemText(): Promise<ResolveItemText> {
  const specifier = '../../src/core/commands/ItemText';
  let module: Record<string, unknown> = {};
  try {
    module = (await import(/* @vite-ignore */ specifier)) as Record<
      string,
      unknown
    >;
  } catch {
    // Fall through to the named assertion below.
  }
  expect(
    module['resolveItemText'],
    'resolveItemText must be exported from src/core/commands/ItemText.ts ' +
      '(conditional-text.md §Runtime contract)',
  ).toBeTypeOf('function');
  return module['resolveItemText'] as ResolveItemText;
}

const LAMP_ID = 'item-ct-lamp';
const CABINET_ID = 'item-ct-cabinet';
const KEY_ID = 'item-ct-key';
const FIXTURE_ID = 'item-ct-fixture';
const GUIDE_ID = 'npc-ct-guide';
const GUIDE_STATE = 'ct-idle';
const GUIDE_LINE = 'The guide waits by the ct door.';
const GENERIC_REFUSAL = 'You cannot take that item with you.';
const GROUP_ROOM = 'room-back-stairs';
const GROUP_FLAG = 'xor-one-dish';
const SOUP_ID = 'item-soup';

function lampItem(): ItemDefinition {
  return ctItem({
    id: LAMP_ID,
    name: 'ct lamp',
    aliases: ['ct lamp', 'lamp'],
    description: block('The ct lamp is dark.', [
      litVariant('The ct lamp burns brightly.'),
    ]),
  });
}

function cabinetWithUnlockText(): ItemDefinition {
  return ctItem({
    id: CABINET_ID,
    name: 'ct cabinet',
    aliases: ['ct cabinet', 'cabinet'],
    portable: false,
    description: 'A locked ct cabinet.',
    unlockText: block('You turn the ct key and the cabinet opens.', [
      litVariant('The ct cabinet swings open onto a tray of tags.', LIT_FLAG),
    ]),
  });
}

function keyItem(): ItemDefinition {
  return ctItem({
    id: KEY_ID,
    name: 'ct key',
    aliases: ['ct key', 'key'],
    description: 'A small ct key.',
  });
}

describe('conditional item text — resolved view and examine paths (CT-ITEM-01…03)', () => {
  it('CT-ITEM-01: resolveItemText keeps absent fields absent, defaults description to empty, and materialises nothing else', async () => {
    const resolveItemText = await loadResolveItemText();
    const state = ctState({ flags: { [LIT_FLAG]: true } });
    const item = ctItem({
      id: 'item-ct-view',
      description: undefined,
      refusalText: block('The ct object stays put.', [
        litVariant('The lit ct object stays put.'),
      ]),
      useText: {
        success: block('The ct object works.', [
          litVariant('The lit ct object works.'),
        ]),
        blocked: 'The ct object refuses.',
      },
    });
    const bundle = ctBundle([item]);
    const context = ctContext(state, bundle, { kind: 'look' });

    const resolved = resolveItemText(item, context);

    expect(resolved).toEqual({
      description: '',
      refusalText: 'The lit ct object stays put.',
      useText: {
        success: 'The lit ct object works.',
        blocked: 'The ct object refuses.',
      },
    });
    expect(
      Object.keys(resolved).toSorted((left: string, right: string) =>
        left.localeCompare(right),
      ),
    ).toEqual(['description', 'refusalText', 'useText']);
    expect('unlockText' in resolved).toBe(false);
    expect('interactionText' in resolved).toBe(false);

    const plain = ctItem({
      id: 'item-ct-view-plain',
      description: 'Plain text.',
    });
    const plainResolved = resolveItemText(
      plain,
      ctContext(ctState(), ctBundle([plain]), { kind: 'look' }),
    );
    expect(plainResolved).toEqual({ description: 'Plain text.' });
    expect(Object.keys(plainResolved)).toEqual(['description']);
  });

  it('CT-ITEM-02: examine speaks the resolved description variant, with the container-owner suffix unchanged', () => {
    const command: Command = { kind: 'examine', targetId: LAMP_ID };
    const bundle = ctBundle([lampItem()]);
    const state = ctState({
      flags: { [LIT_FLAG]: true },
      roomInventory: { [CT_ROOM]: [LAMP_ID] },
    });
    const before = stateSnapshot(state);

    expect(handleWith(state, bundle, command)).toEqual([
      { kind: 'message', text: 'The ct lamp burns brightly.' },
    ]);
    expect(stateSnapshot(state)).toBe(before);

    const cabinet = ctItem({
      id: CABINET_ID,
      name: 'ct cabinet',
      aliases: ['ct cabinet'],
      portable: false,
      description: 'A ct cabinet.',
    });
    const heldBundle = ctBundle([lampItem(), cabinet]);
    const heldState = ctState({
      flags: { [LIT_FLAG]: true, [`container-open:${CABINET_ID}`]: true },
      roomInventory: {
        [CT_ROOM]: [CABINET_ID],
        [CABINET_ID]: [LAMP_ID],
      },
    });
    const heldBefore = stateSnapshot(heldState);

    expect(handleWith(heldState, heldBundle, command)).toEqual([
      {
        kind: 'message',
        text: 'The ct lamp burns brightly. It is in the ct cabinet.',
      },
    ]);
    expect(stateSnapshot(heldState)).toBe(heldBefore);
  });

  it('CT-ITEM-03: open and close of a non-openable fixture fall back to the resolved description via the examine path', () => {
    const fixture = ctItem({
      id: FIXTURE_ID,
      name: 'ct fixture',
      aliases: ['ct fixture', 'fixture'],
      description: block('The ct fixture stands plain.', [
        litVariant('The ct fixture stands lit.'),
      ]),
    });
    const bundle = ctBundle([fixture]);
    const state = ctState({
      flags: { [LIT_FLAG]: true },
      roomInventory: { [CT_ROOM]: [FIXTURE_ID] },
    });
    const before = stateSnapshot(state);

    for (const kind of ['open', 'close'] as const) {
      expect(handleWith(state, bundle, { kind, targetId: FIXTURE_ID })).toEqual(
        [{ kind: 'message', text: 'The ct fixture stands lit.' }],
      );
    }
    expect(stateSnapshot(state)).toBe(before);
  });
});

describe('conditional item text — take refusals and unlock (CT-ITEM-12…14)', () => {
  it('CT-ITEM-12: taking a non-portable item speaks the resolved refusalText variant and transfers nothing', () => {
    const cabinet = ctItem({
      id: CABINET_ID,
      name: 'ct cabinet',
      aliases: ['ct cabinet', 'cabinet'],
      portable: false,
      description: 'A locked ct cabinet.',
      refusalText: block('The ct cabinet stays shut.', [
        litVariant('The lit ct cabinet stays shut fast.'),
      ]),
    });
    const bundle = ctBundle([cabinet]);
    const state = ctState({
      flags: { [LIT_FLAG]: true },
      roomInventory: { [CT_ROOM]: [CABINET_ID] },
    });
    const before = stateSnapshot(state);

    const effects = handleWith(state, bundle, {
      kind: 'take',
      itemId: CABINET_ID,
    });

    expect(effects).toEqual([
      { kind: 'message', text: 'The lit ct cabinet stays shut fast.' },
    ]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('CT-ITEM-13: successful unlock speaks the resolved unlockText variant and sets the unlock flag once', () => {
    const bundle = ctBundle([keyItem(), cabinetWithUnlockText()]);
    const state = ctState({
      flags: { [LIT_FLAG]: true },
      inventory: [KEY_ID],
      roomInventory: { [CT_ROOM]: [CABINET_ID] },
    });
    const before = stateSnapshot(state);

    const effects = handleWith(state, bundle, {
      kind: 'unlock',
      itemId: KEY_ID,
      targetId: CABINET_ID,
    });

    expect(effects).toEqual([
      {
        kind: 'set-flag',
        flag: `container-unlocked:${CABINET_ID}`,
        value: true,
      },
      {
        kind: 'message',
        text: 'The ct cabinet swings open onto a tray of tags.',
      },
    ]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('CT-ITEM-14: unlock of an already-unlocked target speaks only the fixed line and writes no flag', () => {
    const bundle = ctBundle([keyItem(), cabinetWithUnlockText()]);
    const state = ctState({
      flags: {
        [LIT_FLAG]: true,
        [`container-unlocked:${CABINET_ID}`]: true,
      },
      inventory: [KEY_ID],
      roomInventory: { [CT_ROOM]: [CABINET_ID] },
    });
    const before = stateSnapshot(state);

    const effects = handleWith(state, bundle, {
      kind: 'unlock',
      itemId: KEY_ID,
      targetId: CABINET_ID,
    });

    expect(effects).toEqual([
      { kind: 'message', text: 'It is already unlocked.' },
    ]);
    expect(stateSnapshot(state)).toBe(before);
  });
});

describe('conditional item text — out-of-scope fields stay literal (CT-ITEM-18)', () => {
  it('CT-ITEM-18: targetedPuts text, targeted-use message effects, actor stateDesc and scenery stay literal, and selection applies nothing', () => {
    const putItemId = 'item-ct-put';
    const targetId = 'item-ct-target';
    const putFlag = 'ct-put-literal';
    const target = ctItem({
      id: targetId,
      name: 'ct target',
      aliases: ['ct target', 'target'],
      portable: false,
      description: block('The ct target is plain.', [
        litVariant('The lit ct target hums.'),
      ]),
      targetedPuts: [
        {
          itemId: putItemId,
          roomId: CT_ROOM,
          text: 'Literal put row text.',
          effects: [{ kind: 'set-flag', flag: putFlag, value: true }],
        },
      ],
    });
    const putItem = ctItem({
      id: putItemId,
      name: 'ct put object',
      aliases: ['ct put object'],
      description: block('The put object is plain.', [
        litVariant('The lit put object glows.'),
      ]),
    });
    const bundle = ctBundle([target, putItem]);
    const state = ctState({
      flags: { [LIT_FLAG]: true },
      inventory: [putItemId],
      roomInventory: { [CT_ROOM]: [targetId] },
    });
    const before = stateSnapshot(state);
    const putCommand = { kind: 'put', itemId: putItemId, targetId } as const;

    const outcome = putInteraction(
      putCommand,
      ctContext(state, bundle, putCommand),
    );
    expect(outcome.effects).toEqual([
      { kind: 'set-flag', flag: putFlag, value: true },
      { kind: 'message', text: 'Literal put row text.' },
    ]);
    expect(stateSnapshot(state)).toBe(before);

    const usedId = 'item-ct-used';
    const usedTargetId = 'item-ct-used-target';
    const usedItem = ctItem({
      id: usedId,
      name: 'ct used object',
      aliases: ['ct used object'],
      targetedUses: [
        {
          targetId: usedTargetId,
          roomId: CT_ROOM,
          effects: [
            { kind: 'message', text: 'Literal targeted line.' },
            { kind: 'set-flag', flag: 'ct-targeted-lit', value: true },
          ],
        },
      ],
    });
    const usedTarget = ctItem({
      id: usedTargetId,
      name: 'ct used target',
      aliases: ['ct used target'],
      portable: false,
    });
    const usedBundle = ctBundle([usedItem, usedTarget]);
    const usedState = ctState({
      inventory: [usedId],
      roomInventory: { [CT_ROOM]: [usedTargetId] },
    });
    const usedBefore = stateSnapshot(usedState);
    const useCommand = {
      kind: 'use',
      itemId: usedId,
      targetId: usedTargetId,
    } as const;

    expect(
      useInteraction(useCommand, ctContext(usedState, usedBundle, useCommand)),
    ).toEqual([
      { kind: 'message', text: 'Literal targeted line.' },
      { kind: 'set-flag', flag: 'ct-targeted-lit', value: true },
    ]);
    expect(stateSnapshot(usedState)).toBe(usedBefore);

    const actorBundle = ctBundle([], {
      actors: [
        {
          id: GUIDE_ID,
          aliases: scopedAliases('guide'),
          initialStateId: GUIDE_STATE,
        },
      ],
      actorStates: [
        {
          id: GUIDE_STATE,
          stateDesc: GUIDE_LINE,
          specialDesc: 'A waiting ct guide.',
        },
      ],
    });
    const actorState: GameState = ctState({
      npcs: {
        [GUIDE_ID]: {
          stateId: GUIDE_STATE,
          knownTopics: [],
          inventory: [],
          topicUses: {},
        },
      },
    });
    const actorBefore = stateSnapshot(actorState);
    expect(
      describeTarget(
        ctContext(actorState, actorBundle, { kind: 'look' }),
        GUIDE_ID,
      ),
    ).toEqual({ kind: 'message', text: GUIDE_LINE });
    expect(stateSnapshot(actorState)).toBe(actorBefore);

    const scenery = SCENERY.find((entry) => entry.id === 'scenery-plate-frame');
    if (scenery === undefined) {
      throw new Error('The scenery catalogue must carry scenery-plate-frame.');
    }
    const sceneryState = ctState({
      roomId: 'room-colour-court',
      flags: { [LIT_FLAG]: true },
    });
    const sceneryBefore = stateSnapshot(sceneryState);
    const sceneryContext = ctContext(sceneryState, ctBundle([]), {
      kind: 'look',
    });
    expect(describeTarget(sceneryContext, scenery.id)).toEqual({
      kind: 'message',
      text: scenery.description,
    });
    expect(stateSnapshot(sceneryState)).toBe(sceneryBefore);
  });
});

describe('conditional item text — empty resolved refusal is present (CT-ITEM-20)', () => {
  it('CT-ITEM-20: a resolved empty refusalText is spoken as empty on direct take and take-group, while absent still falls through', () => {
    const fixedId = 'item-ct-fixed';
    const fixed = ctItem({
      id: fixedId,
      name: 'ct fixed',
      aliases: ['ct fixed'],
      portable: false,
      description: 'A fixed ct object.',
      refusalText: block('', [litVariant('The lit fixed object refuses.')]),
    });
    const directBundle = ctBundle([fixed]);
    const directState = ctState({
      roomInventory: { [CT_ROOM]: [fixedId] },
    });
    const directBefore = stateSnapshot(directState);

    expect(
      handleWith(directState, directBundle, { kind: 'take', itemId: fixedId }),
    ).toEqual([{ kind: 'message', text: '' }]);
    expect(stateSnapshot(directState)).toBe(directBefore);

    const bareFixed = ctItem({
      id: fixedId,
      name: 'ct fixed',
      aliases: ['ct fixed'],
      portable: false,
      description: 'A fixed ct object.',
    });
    expect(
      handleWith(directState, ctBundle([bareFixed]), {
        kind: 'take',
        itemId: fixedId,
      }),
    ).toEqual([{ kind: 'message', text: GENERIC_REFUSAL }]);

    const soupEmpty = ctItem({
      id: SOUP_ID,
      name: 'Soup',
      aliases: ['soup'],
      portable: true,
      description: 'A bowl of soup waits on the tray.',
      refusalText: block('', [litVariant('The lit soup stays.')]),
      initialRoom: GROUP_ROOM,
    });
    const groupBundle = ctBundle([soupEmpty]);
    const groupState = ctState({
      roomId: GROUP_ROOM,
      flags: { [GROUP_FLAG]: true },
      roomInventory: { [GROUP_ROOM]: [SOUP_ID] },
    });
    const groupBefore = stateSnapshot(groupState);
    const groupEffects = handleWith(groupState, groupBundle, {
      kind: 'take',
      itemId: SOUP_ID,
    });

    expect(messagesOf(groupEffects)).toEqual(['']);
    expect(groupEffects).toEqual([{ kind: 'message', text: '' }]);
    expect(stateSnapshot(groupState)).toBe(groupBefore);

    const soupBare = ctItem({
      id: SOUP_ID,
      name: 'Soup',
      aliases: ['soup'],
      portable: true,
      description: 'A bowl of soup waits on the tray.',
      initialRoom: GROUP_ROOM,
    });
    expect(
      handleWith(groupState, ctBundle([soupBare]), {
        kind: 'take',
        itemId: SOUP_ID,
      }),
    ).toEqual([{ kind: 'message', text: GENERIC_REFUSAL }]);
    expect(stateSnapshot(groupState)).toBe(groupBefore);
  });
});
