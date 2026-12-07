// Red-first tests for targeted-put protection (matrix rows TP-PRO-01 to
// TP-PRO-12; targeted-puts plan §2.4/§2.5, puzzles.md §2,
// application-and-ui.md §5.1/§5.2). Card rows are authored on synthetic cards
// and the guard is driven through the real put handler; attribution rows call
// the canonical protection functions. Every collaborator is injected: no
// authored YAML, real storage, clock, Math.random, network or file system.
import { describe, expect, it } from 'vitest';
import { interactionFlagsForItem } from '../../src/core/commands/InteractionRules';
import {
  isItemRequiredByUnsolvedPuzzle,
  PROTECTED_ITEM_REFUSAL,
} from '../../src/core/commands/PuzzleItemProtection';
import type { Effect } from '../../src/core/effects/Effect';
import type { TurnContext } from '../../src/core/TurnContext';
import { contextFor, isMessage, putEffects } from '../fixtures/putSeam';
import {
  flagUseItem,
  protectionContext,
  protectionExit,
  protectionRoom,
} from '../fixtures/protectionClosure';
import { SERVANTS_HALL_ID } from '../fixtures/rubbishChute';
import {
  GATE_FLAG,
  GATE_ITEM_ID,
  PROTECTED_FLAG,
  SPECIFIC_FLAG,
  SPECIFIC_TEXT,
  TARGET_ID,
  THIRD_ITEM_ID,
  WILDCARD_FLAG,
  flagEffect,
  flagPuzzle,
  itemPuzzle,
  protectedItem,
  putItem,
  putRow,
  putScene,
  removeEffect,
  targetItem,
  thirdItem,
  transferEffect,
  type PutScene,
} from '../fixtures/targetedPuts';

const PROTECTED_PUT_ITEM = protectedItem();
const PROTECTED_PUT_ID = PROTECTED_PUT_ITEM.id;
const FLAG_PUZZLE_ID = 'puzzle-needs-put-flag';
const THIRD_PUZZLE_ID = 'puzzle-needs-third-item';

function runPut(scene: PutScene, itemId: string): readonly Effect[] {
  return putEffects(scene.state, scene.bundle, itemId, TARGET_ID);
}

function messageTexts(effects: readonly Effect[]): readonly string[] {
  return effects.filter(isMessage).map((effect) => effect.text);
}

function contextForPut(scene: PutScene, itemId: string): TurnContext {
  const command = { kind: 'put', itemId, targetId: TARGET_ID } as const;
  return contextFor(scene.state, scene.bundle, command);
}

function protectedPutScene(isSolved = false): PutScene {
  return putScene({
    target: targetItem([
      putRow({
        itemId: PROTECTED_PUT_ID,
        destroysItem: true,
        text: 'The bin keeps the protected object.',
      }),
    ]),
    items: [PROTECTED_PUT_ITEM],
    inventory: [PROTECTED_PUT_ID],
    puzzleDefinitions: [flagPuzzle(FLAG_PUZZLE_ID, PROTECTED_FLAG)],
    ...(isSolved && {
      puzzleStates: { [FLAG_PUZZLE_ID]: { phase: 'solved' as const } },
    }),
  });
}

describe('targeted put protection (TP-PRO-01 to TP-PRO-12)', () => {
  it('TP-PRO-01: a destructive row refuses a put item an unsolved puzzle needs, and releases it once solved', () => {
    const scene = protectedPutScene();

    const effects = runPut(scene, PROTECTED_PUT_ID);

    expect(effects).toEqual([
      { kind: 'message', text: PROTECTED_ITEM_REFUSAL },
    ]);
    expect(scene.state.player.inventory).toContain(PROTECTED_PUT_ID);

    const solvedScene = protectedPutScene(true);
    const solvedEffects = runPut(solvedScene, PROTECTED_PUT_ID);
    expect(
      solvedEffects.filter((effect) => effect.kind === 'remove-item'),
    ).toEqual([removeEffect(PROTECTED_PUT_ID)]);
    expect(
      solvedEffects.filter((effect) => effect.kind === 'transfer-item'),
    ).toEqual([]);
    expect(messageTexts(solvedEffects)).not.toContain(PROTECTED_ITEM_REFUSAL);
  });

  it('TP-PRO-02: a destructive row refuses when its explicit removal names a protected third item', () => {
    const target = targetItem([
      putRow({
        itemId: putItem().id,
        destroysItem: true,
        effects: [removeEffect(THIRD_ITEM_ID)],
        text: 'The bin takes two offerings.',
      }),
    ]);
    const scene = putScene({
      target,
      items: [putItem(), thirdItem()],
      inventory: [putItem().id, THIRD_ITEM_ID],
      puzzleDefinitions: [itemPuzzle(THIRD_PUZZLE_ID, THIRD_ITEM_ID)],
    });

    const effects = runPut(scene, putItem().id);

    expect(effects).toEqual([
      { kind: 'message', text: PROTECTED_ITEM_REFUSAL },
    ]);
    expect(scene.state.player.inventory).toContain(THIRD_ITEM_ID);
    expect(
      effects.filter(
        (effect) =>
          effect.kind === 'remove-item' || effect.kind === 'transfer-item',
      ),
    ).toEqual([]);
  });

  it('TP-PRO-03: a destructive row refuses when it transfers a protected third item away from the player', () => {
    const target = targetItem([
      putRow({
        itemId: putItem().id,
        effects: [transferEffect(THIRD_ITEM_ID, 'player', SERVANTS_HALL_ID)],
        text: 'The bin passes the third object on.',
      }),
    ]);
    const scene = putScene({
      target,
      items: [putItem(), thirdItem()],
      inventory: [putItem().id, THIRD_ITEM_ID],
      puzzleDefinitions: [itemPuzzle(THIRD_PUZZLE_ID, THIRD_ITEM_ID)],
    });

    const effects = runPut(scene, putItem().id);

    expect(effects).toEqual([
      { kind: 'message', text: PROTECTED_ITEM_REFUSAL },
    ]);
    expect(effects.filter((effect) => effect.kind === 'transfer-item')).toEqual(
      [],
    );
    expect(scene.state.player.inventory).toContain(THIRD_ITEM_ID);
  });

  it('TP-PRO-04: an unprotected put item and third item let the destructive row apply', () => {
    const target = targetItem([
      putRow({
        itemId: putItem().id,
        destroysItem: true,
        effects: [removeEffect(THIRD_ITEM_ID)],
        text: 'The bin takes two offerings.',
      }),
    ]);
    const scene = putScene({
      target,
      items: [putItem(), thirdItem()],
      inventory: [putItem().id, THIRD_ITEM_ID],
    });

    const effects = runPut(scene, putItem().id);

    expect(effects.filter((effect) => effect.kind === 'remove-item')).toEqual([
      removeEffect(THIRD_ITEM_ID),
      removeEffect(putItem().id),
    ]);
    expect(messageTexts(effects)).toEqual(['The bin takes two offerings.']);
  });

  it('TP-PRO-05: a non-destructive put row still refuses when it removes a protected third item', () => {
    const target = targetItem([
      putRow({
        itemId: putItem().id,
        effects: [removeEffect(THIRD_ITEM_ID)],
        text: 'The bin files the third object.',
      }),
    ]);
    const scene = putScene({
      target,
      items: [putItem(), thirdItem()],
      inventory: [putItem().id, THIRD_ITEM_ID],
      puzzleDefinitions: [itemPuzzle(THIRD_PUZZLE_ID, THIRD_ITEM_ID)],
    });

    const effects = runPut(scene, putItem().id);

    expect(effects).toEqual([
      { kind: 'message', text: PROTECTED_ITEM_REFUSAL },
    ]);
    expect(effects.filter((effect) => effect.kind === 'remove-item')).toEqual(
      [],
    );
    expect(scene.state.player.inventory).toContain(THIRD_ITEM_ID);
  });

  it('TP-PRO-06: a wildcard row flag is attributed to no item and protects none', () => {
    const target = targetItem([
      putRow({ effects: [flagEffect(WILDCARD_FLAG)] }),
    ]);
    const scene = putScene({
      target,
      puzzleDefinitions: [flagPuzzle(FLAG_PUZZLE_ID, WILDCARD_FLAG)],
    });
    const context = contextForPut(scene, putItem().id);

    expect(interactionFlagsForItem(context, putItem().id)).not.toContain(
      WILDCARD_FLAG,
    );
    expect(interactionFlagsForItem(context, TARGET_ID)).not.toContain(
      WILDCARD_FLAG,
    );
    expect(isItemRequiredByUnsolvedPuzzle(context, putItem().id)).toBe(false);
  });

  it('TP-PRO-07: a specific row flag is attributed to its itemId and protects that item', () => {
    const target = targetItem([
      putRow({ itemId: putItem().id, effects: [flagEffect(SPECIFIC_FLAG)] }),
    ]);
    const scene = putScene({
      target,
      puzzleDefinitions: [flagPuzzle(FLAG_PUZZLE_ID, SPECIFIC_FLAG)],
    });
    const context = contextForPut(scene, putItem().id);

    expect(interactionFlagsForItem(context, putItem().id)).toContain(
      SPECIFIC_FLAG,
    );
    expect(isItemRequiredByUnsolvedPuzzle(context, putItem().id)).toBe(true);
  });

  it('TP-PRO-08: a specific row flag is not attributed to the target or declaring item', () => {
    const target = targetItem([
      putRow({ itemId: putItem().id, effects: [flagEffect(SPECIFIC_FLAG)] }),
    ]);
    const scene = putScene({
      target,
      puzzleDefinitions: [flagPuzzle(FLAG_PUZZLE_ID, SPECIFIC_FLAG)],
    });
    const context = contextForPut(scene, putItem().id);

    expect(interactionFlagsForItem(context, TARGET_ID)).not.toContain(
      SPECIFIC_FLAG,
    );
    expect(isItemRequiredByUnsolvedPuzzle(context, TARGET_ID)).toBe(false);
  });

  it('TP-PRO-09: targetedPuts rows are not exit-gate producers', () => {
    const GATE_ROOM_ID = 'room-gate-hold';
    const EXIT_TARGET_ROOM_ID = 'room-gate-target';
    const GATE_PUZZLE_ID = 'puzzle-gate-flag';
    const PRODUCER_ID = 'item-gate-producer';

    const producerItem = flagUseItem(
      PRODUCER_ID,
      GATE_FLAG,
      EXIT_TARGET_ROOM_ID,
    );

    const gateTarget = targetItem([
      putRow({
        roomId: EXIT_TARGET_ROOM_ID,
        effects: [flagEffect(GATE_FLAG)],
      }),
    ]);

    function gateContext(hasTargetedUses: boolean): TurnContext {
      return protectionContext({
        items: [gateTarget, ...(hasTargetedUses ? [producerItem] : [])],
        rooms: [
          protectionRoom(GATE_ROOM_ID, [
            protectionExit(EXIT_TARGET_ROOM_ID, {
              kind: 'has-item',
              itemId: GATE_ITEM_ID,
            }),
          ]),
          protectionRoom(EXIT_TARGET_ROOM_ID),
        ],
        puzzles: [flagPuzzle(GATE_PUZZLE_ID, GATE_FLAG)],
        visitedRooms: [EXIT_TARGET_ROOM_ID],
        playerRoomId: GATE_ROOM_ID,
      });
    }

    expect(
      isItemRequiredByUnsolvedPuzzle(gateContext(true), GATE_ITEM_ID),
      'control: a targetedUses producer in the exit target keeps the gate seeded',
    ).toBe(true);
    expect(
      isItemRequiredByUnsolvedPuzzle(gateContext(false), GATE_ITEM_ID),
    ).toBe(false);
  });

  it('TP-PRO-10: a matched non-destructive row still applies to a protected put item', () => {
    const target = targetItem([
      putRow({
        itemId: PROTECTED_PUT_ID,
        effects: [flagEffect(SPECIFIC_FLAG)],
        text: SPECIFIC_TEXT,
      }),
    ]);
    const scene = putScene({
      target,
      items: [PROTECTED_PUT_ITEM],
      inventory: [PROTECTED_PUT_ID],
      puzzleDefinitions: [flagPuzzle(FLAG_PUZZLE_ID, PROTECTED_FLAG)],
    });

    const effects = runPut(scene, PROTECTED_PUT_ID);

    expect(messageTexts(effects)).not.toContain(PROTECTED_ITEM_REFUSAL);
    expect(effects).toContainEqual(flagEffect(SPECIFIC_FLAG));
    expect(effects).toContainEqual(
      transferEffect(PROTECTED_PUT_ID, 'player', SERVANTS_HALL_ID),
    );
  });

  it('TP-PRO-11: an unmatched put of a protected item is refused', () => {
    const scene = putScene({
      target: targetItem([]),
      items: [PROTECTED_PUT_ITEM],
      inventory: [PROTECTED_PUT_ID],
      puzzleDefinitions: [flagPuzzle(FLAG_PUZZLE_ID, PROTECTED_FLAG)],
    });

    const effects = runPut(scene, PROTECTED_PUT_ID);

    expect(effects).toEqual([
      { kind: 'message', text: PROTECTED_ITEM_REFUSAL },
    ]);
    expect(scene.state.player.inventory).toContain(PROTECTED_PUT_ID);
  });

  it('TP-PRO-12: a row transferring the put item to the room is destructive and still protected', () => {
    const target = targetItem([
      putRow({
        itemId: PROTECTED_PUT_ID,
        effects: [transferEffect(PROTECTED_PUT_ID, 'player', SERVANTS_HALL_ID)],
        text: SPECIFIC_TEXT,
      }),
    ]);
    function transferScene(isSolved: boolean): PutScene {
      return putScene({
        target,
        items: [PROTECTED_PUT_ITEM],
        inventory: [PROTECTED_PUT_ID],
        puzzleDefinitions: [flagPuzzle(FLAG_PUZZLE_ID, PROTECTED_FLAG)],
        ...(isSolved && {
          puzzleStates: { [FLAG_PUZZLE_ID]: { phase: 'solved' as const } },
        }),
      });
    }

    const effects = runPut(transferScene(false), PROTECTED_PUT_ID);

    expect(effects).toEqual([
      { kind: 'message', text: PROTECTED_ITEM_REFUSAL },
    ]);
    expect(transferScene(false).state.player.inventory).toContain(
      PROTECTED_PUT_ID,
    );

    const solvedScene = transferScene(true);
    const solvedEffects = runPut(solvedScene, PROTECTED_PUT_ID);
    expect(
      solvedEffects.filter((effect) => effect.kind === 'transfer-item'),
    ).toEqual([transferEffect(PROTECTED_PUT_ID, 'player', SERVANTS_HALL_ID)]);
    expect(messageTexts(solvedEffects)).toEqual([SPECIFIC_TEXT]);
  });
});
