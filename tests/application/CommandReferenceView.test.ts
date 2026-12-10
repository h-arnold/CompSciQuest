// Red tests for the FS8 command-reference builder, item and room rows
// (branch matrix FS8-01, FS8-04..FS8-15, FS8-23, FS8-24, FS8-26, plus the
// FS8-29 actor-heavy demonstration-cabinet cap regression under priority
// v3, playtest Finding 1 revision;
// docs/feature-plans/first-steps-guidance.md#data). The builder is exercised
// only through its pinned seam. Shared literal descriptions are pinned
// exactly once in CommandReferenceGroups.test.ts (FS8-28); here expected
// descriptions are derived with withArticle(source of truth) or commands
// alone carry the assertion.
import { describe, expect, it } from 'vitest';
import { createGame } from '../../src/application/Game';
import { createFromDto } from '../../src/core/GameState';
import { withArticle } from '../../src/core/displayNames';
import {
  booleBundle,
  booleItem,
  booleState,
  PUDDING_ID,
  ROOM_BACK_STAIRS,
  SOUP_ID,
  XOR_ONE_DISH,
} from '../fixtures/booleProducers';
import {
  aiActor,
  aiInRoomTopic,
  AI_ID,
  ARTICLE_LAMP_ID,
  BOX_ID,
  brassLamp,
  buildReference,
  commandsOf,
  DOOR_ID,
  entryOf,
  groupCommands,
  guideActor,
  guideInRoomTopic,
  GUIDE_ID,
  HAT_ID,
  LAMP_ID,
  oakDoor,
  ORB_ID,
  outsiderActor,
  outsiderInRoomTopic,
  OUTSIDER_ID,
  REF_CORE,
  REF_ROOM,
  referenceBundle,
  referenceItem,
  referenceNpc,
  referenceSnapshot,
  referenceState,
  SLAB_ID,
  stoneSlab,
  stripedHat,
  woodenBox,
} from '../fixtures/commandReference';
import { makeGameDependencies } from '../fixtures/persistence';

function expectOffered(
  view: Parameters<typeof commandsOf>[0],
  command: string,
): void {
  expect(commandsOf(view), `'${command}' must be offered`).toContain(command);
}
function expectNotOffered(
  view: Parameters<typeof commandsOf>[0],
  command: string,
): void {
  expect(commandsOf(view), `'${command}' must not be offered`).not.toContain(
    command,
  );
}

// Actor-heavy demonstration miniature for FS8-13/FS8-29 v3: three present
// actors, one carried hat (the key surrogate) and one lockable box (the
// cabinet surrogate) in the reference room.
function actorHeavyCabinetBundle() {
  return referenceBundle({
    items: [woodenBox({ lockable: true }), stripedHat()],
    actors: [guideActor(), aiActor(), outsiderActor()],
    topics: [guideInRoomTopic(), aiInRoomTopic(), outsiderInRoomTopic()],
  });
}
function actorHeavyCabinetState(flags: Readonly<Record<string, boolean>>) {
  return referenceState({
    npcs: {
      [GUIDE_ID]: referenceNpc(),
      [AI_ID]: referenceNpc(),
      [OUTSIDER_ID]: referenceNpc(),
    },
    inventory: [HAT_ID],
    roomInventory: { [REF_ROOM]: [BOX_ID] },
    flags,
  });
}

describe('FS8 command reference builder: items and room (first-steps-guidance#data)', () => {
  it('FS8-01: builder returns grouped entries and Game.getViewData carries them without mutating state', async () => {
    // Five eligible entries only (Here core 3 + carried examine/drop), so
    // truncated is honestly false: this row pins field presence/shape,
    // FS8-21/22 pin the cap itself.
    const bundle = referenceBundle({ items: [stripedHat()] });
    const state = referenceState({ npcs: {}, inventory: [HAT_ID] });
    const before = referenceSnapshot(state);
    const view = await buildReference(state, bundle);
    expect(referenceSnapshot(state), 'building mutates no state').toBe(before);
    expect(view.truncated).toBe(false);
    expect(view.groups.length).toBeGreaterThan(0);
    for (const group of view.groups) {
      expect(group.heading.length).toBeGreaterThan(0);
      for (const entry of group.entries) {
        expect(entry.command.length).toBeGreaterThan(0);
        expect(entry.description.length).toBeGreaterThan(0);
      }
    }
    const game = createGame(
      makeGameDependencies({
        bundle,
        initialState: createFromDto(state),
      }),
    );
    expect(
      game.getViewData().commandReference,
      'GameViewData.commandReference (FS8-01) must carry the builder output',
    ).toEqual(view);
    expect(referenceSnapshot(state)).toBe(before);
  });

  it('FS8-04: an empty room offers only look, inventory and help in Here', async () => {
    const view = await buildReference(
      referenceState({ npcs: {} }),
      referenceBundle({ items: [], actors: [], topics: [] }),
    );
    expect(view.truncated).toBe(false);
    expect(view.groups.map((group) => group.heading)).toEqual(['Here']);
    expect(commandsOf(view)).toEqual([...REF_CORE]);
  });

  it('FS8-05: a portable visible item offers examine and take by its authored name', async () => {
    const view = await buildReference(
      referenceState({ npcs: {}, roomInventory: { [REF_ROOM]: [LAMP_ID] } }),
      referenceBundle({ items: [brassLamp()] }),
    );
    expectOffered(view, 'examine brass lamp');
    expectOffered(view, 'take brass lamp');
    expect(entryOf(view, 'examine brass lamp')?.description).toBe(
      `look closely at ${withArticle('brass lamp')}`,
    );
  });

  it('FS8-06: a non-portable visible item offers examine but no take', async () => {
    const view = await buildReference(
      referenceState({ npcs: {}, roomInventory: { [REF_ROOM]: [SLAB_ID] } }),
      referenceBundle({ items: [stoneSlab()] }),
    );
    expectOffered(view, 'examine stone slab');
    expectNotOffered(view, 'take stone slab');
  });

  it('FS8-07: a claimed one-course take group removes take but leaves examine', async () => {
    const claimed = await buildReference(
      booleState({
        roomId: ROOM_BACK_STAIRS,
        roomInventory: { [ROOM_BACK_STAIRS]: [SOUP_ID, PUDDING_ID] },
        flags: { [XOR_ONE_DISH]: true },
      }),
      booleBundle([booleItem('soup'), booleItem('pudding')]),
    );
    expectOffered(claimed, 'examine Soup');
    expectNotOffered(claimed, 'take Soup');
    const unclaimed = await buildReference(
      booleState({
        roomId: ROOM_BACK_STAIRS,
        roomInventory: { [ROOM_BACK_STAIRS]: [SOUP_ID] },
      }),
      booleBundle([booleItem('soup')]),
    );
    expectOffered(unclaimed, 'take Soup');
  });

  it('FS8-08: a carried item offers drop and examine, never take', async () => {
    const view = await buildReference(
      referenceState({ npcs: {}, inventory: [HAT_ID] }),
      referenceBundle({ items: [stripedHat()] }),
    );
    expectOffered(view, 'drop striped hat');
    expectOffered(view, 'examine striped hat');
    expectNotOffered(view, 'take striped hat');
    expect(entryOf(view, 'drop striped hat')?.description).toBe(
      `drop ${withArticle('striped hat')}`,
    );
  });

  it('FS8-09: an item hidden in a closed fixture offers no examine, take or use', async () => {
    const bundle = referenceBundle({
      items: [
        woodenBox(),
        brassLamp({
          initialRoom: BOX_ID,
          useText: { success: 'The lamp lights.' },
        }),
      ],
    });
    const closed = await buildReference(
      referenceState({
        npcs: {},
        roomInventory: { [REF_ROOM]: [BOX_ID] },
        rooms: { [BOX_ID]: [LAMP_ID] },
      }),
      bundle,
    );
    expectNotOffered(closed, 'examine brass lamp');
    expectNotOffered(closed, 'take brass lamp');
    expectNotOffered(closed, 'use brass lamp');
    expectOffered(closed, 'open wooden box');
    const open = await buildReference(
      referenceState({
        npcs: {},
        roomInventory: { [REF_ROOM]: [BOX_ID] },
        rooms: { [BOX_ID]: [LAMP_ID] },
        flags: { [`open:${BOX_ID}`]: true },
      }),
      bundle,
    );
    expectOffered(open, 'examine brass lamp');
  });

  it('FS8-10: a closed unlocked container offers open and no close', async () => {
    const view = await buildReference(
      referenceState({ npcs: {}, roomInventory: { [REF_ROOM]: [BOX_ID] } }),
      referenceBundle({ items: [woodenBox()] }),
    );
    expectOffered(view, 'open wooden box');
    expectNotOffered(view, 'close wooden box');
    expect(entryOf(view, 'open wooden box')?.description).toBe(
      `open ${withArticle('wooden box')}`,
    );
  });

  it('FS8-11: an open container offers close and no open', async () => {
    const view = await buildReference(
      referenceState({
        npcs: {},
        roomInventory: { [REF_ROOM]: [BOX_ID] },
        flags: { [`open:${BOX_ID}`]: true },
      }),
      referenceBundle({ items: [woodenBox()] }),
    );
    expectOffered(view, 'close wooden box');
    expectNotOffered(view, 'open wooden box');
  });

  it('FS8-12: a door fixture uses the same open flag for open and close', async () => {
    const bundle = referenceBundle({ items: [oakDoor()] });
    const closed = await buildReference(
      referenceState({ npcs: {}, roomInventory: { [REF_ROOM]: [DOOR_ID] } }),
      bundle,
    );
    expectOffered(closed, 'open oak door');
    expectNotOffered(closed, 'close oak door');
    const open = await buildReference(
      referenceState({
        npcs: {},
        roomInventory: { [REF_ROOM]: [DOOR_ID] },
        flags: { [`open:${DOOR_ID}`]: true },
      }),
      bundle,
    );
    expectOffered(open, 'close oak door');
    expectNotOffered(open, 'open oak door');
  });

  it('FS8-13: a locked openable offers neither open nor close, examine unaffected', async () => {
    const bundle = referenceBundle({ items: [woodenBox({ lockable: true })] });
    for (const flags of [{}, { [`open:${BOX_ID}`]: true }]) {
      const view = await buildReference(
        referenceState({
          npcs: {},
          roomInventory: { [REF_ROOM]: [BOX_ID] },
          flags,
        }),
        bundle,
      );
      expectOffered(view, 'examine wooden box');
      expectNotOffered(view, 'open wooden box');
      expectNotOffered(view, 'close wooden box');
    }
    // Actor-heavy locked stage: elevating open/close entries in the cap
    // priority (FS8-29 v3) must not resurrect either entry for a locked
    // target, and examine stays offered.
    const lockedState = actorHeavyCabinetState({});
    const before = referenceSnapshot(lockedState);
    const locked = await buildReference(lockedState, actorHeavyCabinetBundle());
    expect(commandsOf(locked)).toEqual([
      'talk-to guide',
      'talk-to ai',
      'talk-to outsider',
      'examine wooden box',
      'examine striped hat',
      'drop striped hat',
    ]);
    expectNotOffered(locked, 'open wooden box');
    expectNotOffered(locked, 'close wooden box');
    expect(referenceSnapshot(lockedState)).toBe(before);
  });

  it('FS8-14: a visible item whose useText resolves offers use', async () => {
    const view = await buildReference(
      referenceState({ npcs: {}, roomInventory: { [REF_ROOM]: [LAMP_ID] } }),
      referenceBundle({
        items: [brassLamp({ useText: { success: 'The lamp lights.' } })],
      }),
    );
    expectOffered(view, 'use brass lamp');
    expect(entryOf(view, 'use brass lamp')?.description).toBe(
      `use ${withArticle('brass lamp')}`,
    );
  });

  it('FS8-15: no usable useText means no use entry, and a blocked-only text still offers use', async () => {
    const variants = [
      { name: 'no useText', item: brassLamp(), offered: false },
      {
        name: 'blank success text',
        item: brassLamp({ useText: { success: ' '.repeat(3) } }),
        offered: false,
      },
      {
        name: 'blocked text only',
        item: brassLamp({
          useText: { success: ' '.repeat(3), blocked: 'Not yet.' },
        }),
        offered: true,
      },
    ] as const;
    for (const variant of variants) {
      const view = await buildReference(
        referenceState({ npcs: {}, roomInventory: { [REF_ROOM]: [LAMP_ID] } }),
        referenceBundle({ items: [variant.item] }),
      );
      if (variant.offered) expectOffered(view, 'use brass lamp');
      else expectNotOffered(view, 'use brass lamp');
      expectOffered(view, 'examine brass lamp');
      expectOffered(view, 'take brass lamp');
    }
  });

  it('FS8-23: no bare target-requiring verb is offered, standalone exceptions aside', async () => {
    const view = await buildReference(
      referenceState({
        inventory: [HAT_ID],
        roomInventory: { [REF_ROOM]: [LAMP_ID, BOX_ID] },
        flags: { [`open:${BOX_ID}`]: true },
      }),
      referenceBundle({
        items: [
          brassLamp({ useText: { success: 'The lamp lights.' } }),
          woodenBox(),
          stripedHat(),
        ],
      }),
    );
    const standalone = new Set(['look', 'inventory', 'help', 'bye']);
    for (const command of commandsOf(view)) {
      if (standalone.has(command)) continue;
      expect(
        /^\S+ \S/u.test(command) || command.startsWith('1-'),
        `'${command}' must carry its target name or number`,
      ).toBe(true);
    }
    for (const bare of [
      'take',
      'examine',
      'open',
      'close',
      'use',
      'drop',
      'put',
      'talk-to',
    ]) {
      expectNotOffered(view, bare);
    }
    expect(commandsOf(view).length).toBeGreaterThan(0);
  });

  it('FS8-24: item commands use the authored name verbatim, capitals and articles included', async () => {
    const view = await buildReference(
      referenceState({
        npcs: {},
        roomInventory: { [REF_ROOM]: [ORB_ID, ARTICLE_LAMP_ID] },
      }),
      referenceBundle({
        items: [
          referenceItem(ORB_ID, 'ORB'),
          referenceItem(ARTICLE_LAMP_ID, 'the brass lamp'),
        ],
      }),
    );
    expectOffered(view, 'examine ORB');
    expectOffered(view, 'take ORB');
    expectOffered(view, 'examine the brass lamp');
    expectNotOffered(view, 'examine the the brass lamp');
    expectNotOffered(view, `examine ${ORB_ID}`);
  });

  it('FS8-26: rebuilding from the same state is pure, with the same output and no mutation', async () => {
    const bundle = referenceBundle({ items: [brassLamp(), stripedHat()] });
    const state = referenceState({
      inventory: [HAT_ID],
      roomInventory: { [REF_ROOM]: [LAMP_ID] },
    });
    const before = referenceSnapshot(state);
    const first = await buildReference(state, bundle);
    const second = await buildReference(state, bundle);
    expect(second).toEqual(first);
    expect(referenceSnapshot(state), 'the builder must not mutate state').toBe(
      before,
    );
  });

  // Playtest Finding 1 regression, actor-heavy v3 miniature: three present
  // actors, one carried hat and one lockable cabinet. Under priority v2
  // the guided open falls seventh, behind talk-to x3, the carried pair and
  // examine cabinet. Under v3 (Talking, puts, open/close, carried,
  // remaining visible, Here core) open takes the fourth slot, the carried
  // pair follow, and examine cabinet plus every Here core entry are
  // displaced. Groups render unchanged: open sits in Here.
  it('FS8-29: demonstration cabinet open survives after unlock in an actor-heavy room', async () => {
    const state = actorHeavyCabinetState({ [`unlocked:${BOX_ID}`]: true });
    const before = referenceSnapshot(state);
    const view = await buildReference(state, actorHeavyCabinetBundle());
    expect(view.truncated).toBe(true);
    expectOffered(view, 'talk-to guide');
    expectOffered(view, 'talk-to ai');
    expectOffered(view, 'talk-to outsider');
    expectOffered(view, 'open wooden box');
    expectOffered(view, 'examine striped hat');
    expectOffered(view, 'drop striped hat');
    expectNotOffered(view, 'examine wooden box');
    expectNotOffered(view, 'close wooden box');
    expectNotOffered(view, 'look');
    expectNotOffered(view, 'inventory');
    expectNotOffered(view, 'help');
    expect(commandsOf(view)).toEqual([
      'talk-to guide',
      'talk-to ai',
      'talk-to outsider',
      'open wooden box',
      'examine striped hat',
      'drop striped hat',
    ]);
    expect(groupCommands(view, 'Here')).toEqual(['open wooden box']);
    expect(referenceSnapshot(state)).toBe(before);
  });

  // Open stage of the same miniature: under v2 close is displaced behind
  // talk-to x3, the put pair and both carried entries. Under v3 close
  // takes the fifth slot (after the put), examine hat takes the sixth,
  // and drop hat, examine cabinet and every Here core entry fall away.
  it('FS8-29: demonstration cabinet close survives after opening in an actor-heavy room', async () => {
    const state = actorHeavyCabinetState({
      [`unlocked:${BOX_ID}`]: true,
      [`open:${BOX_ID}`]: true,
    });
    const before = referenceSnapshot(state);
    const view = await buildReference(state, actorHeavyCabinetBundle());
    expect(view.truncated).toBe(true);
    expectOffered(view, 'talk-to guide');
    expectOffered(view, 'talk-to ai');
    expectOffered(view, 'talk-to outsider');
    expectOffered(view, 'put striped hat in wooden box');
    expectOffered(view, 'close wooden box');
    expectOffered(view, 'examine striped hat');
    expectNotOffered(view, 'drop striped hat');
    expectNotOffered(view, 'examine wooden box');
    expectNotOffered(view, 'open wooden box');
    expectNotOffered(view, 'look');
    expectNotOffered(view, 'inventory');
    expectNotOffered(view, 'help');
    expect(commandsOf(view)).toEqual([
      'talk-to guide',
      'talk-to ai',
      'talk-to outsider',
      'close wooden box',
      'examine striped hat',
      'put striped hat in wooden box',
    ]);
    expect(groupCommands(view, 'Here')).toEqual(['close wooden box']);
    expect(referenceSnapshot(state)).toBe(before);
  });
});
