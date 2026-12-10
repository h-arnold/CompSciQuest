// Red tests for the FS8 command-reference builder, talking, put, grouping
// and cap rows (branch matrix FS8-02, FS8-03, FS8-16..FS8-22, FS8-25,
// FS8-27..FS8-33; docs/feature-plans/first-steps-guidance.md#data).
// FS8-34 (panel hiding when the field is omitted) is Browser QA evidence,
// not a Vitest row, so it has no test here.
// Exact shared descriptions are pinned once here in FS8-28; the quiz-only
// forms are pinned once in FS8-32. Other rows assert commands, derived
// descriptions (withArticle/displayNameOf) or state purity.
import { describe, expect, it } from 'vitest';
import { displayNameOf, withArticle } from '../../src/core/displayNames';
import {
  aiActor,
  aiInRoomTopic,
  AI_ID,
  BOX2_ID,
  BOX_ID,
  brassLamp,
  buildReference,
  CAT_ID,
  closetCat,
  commandsOf,
  conversationTopic,
  entryOf,
  groupCommands,
  guideActor,
  guideInRoomTopic,
  GUIDE_ID,
  hatPuzzle,
  HAT_ID,
  ironBox,
  LAMP_ID,
  noAliasActor,
  NOALIAS_ID,
  REF_ALWAYS,
  REF_CORE,
  REF_QUESTION_OPTIONS,
  REF_ROOM,
  referenceBundle,
  referenceNpc,
  referenceQuizState,
  referenceSnapshot,
  referenceState,
  SLAB_ID,
  stoneSlab,
  stripedHat,
  woodenBox,
} from '../fixtures/commandReference';
import { topic } from '../fixtures/npcs';

type View = Awaited<ReturnType<typeof buildReference>>;
function expectOffered(view: View, command: string): void {
  expect(commandsOf(view), `'${command}' must be offered`).toContain(command);
}
function expectNotOffered(view: View, command: string): void {
  expect(commandsOf(view), `'${command}' must not be offered`).not.toContain(
    command,
  );
}
function putCommands(view: View): readonly string[] {
  return commandsOf(view).filter((command) => command.startsWith('put '));
}

describe('FS8 command reference builder: talking, put and groups (#data)', () => {
  it('FS8-02: conversation offers select, bye and look forms and no talk-to for the conversation actor', async () => {
    const view = await buildReference(
      referenceState({
        npcs: { [GUIDE_ID]: referenceNpc() },
        roomInventory: { [REF_ROOM]: [LAMP_ID] },
      }),
      referenceBundle({
        items: [brassLamp()],
        actors: [guideActor()],
        topics: [
          conversationTopic('topic-ref-a', GUIDE_ID),
          conversationTopic('topic-ref-b', GUIDE_ID),
          conversationTopic('topic-ref-c', GUIDE_ID),
        ],
      }),
      { conversationActorId: GUIDE_ID, quizActive: false },
    );
    expect(groupCommands(view, 'Talking')).toEqual(['1-3', 'bye', 'look']);
    expectNotOffered(view, 'talk-to guide');
  });

  it('FS8-03: quiz offers answer forms only, never conversation topic picks', async () => {
    const state = referenceState({
      inventory: [HAT_ID],
      roomInventory: { [REF_ROOM]: [LAMP_ID] },
      quiz: referenceQuizState(),
    });
    const before = referenceSnapshot(state);
    const view = await buildReference(
      state,
      referenceBundle({
        items: [brassLamp(), stripedHat()],
        topics: [
          conversationTopic('topic-ref-a', GUIDE_ID),
          conversationTopic('topic-ref-b', GUIDE_ID),
        ],
      }),
      { conversationActorId: GUIDE_ID, quizActive: true },
    );
    expect(view.groups.map((group) => group.heading)).toEqual(['Talking']);
    expectNotOffered(view, 'bye');
    expectNotOffered(view, 'talk-to guide');
    expectNotOffered(view, 'inventory');
    expect(referenceSnapshot(state)).toBe(before);
  });

  it('FS8-16: a clearly in-room actor offers talk-to by first alias', async () => {
    const view = await buildReference(
      referenceState({ npcs: { [GUIDE_ID]: referenceNpc() } }),
      referenceBundle({ items: [], actors: [guideActor()] }),
    );
    expectOffered(view, 'talk-to guide');
  });

  it('FS8-17: an actor with room-evidence only for another room offers no talk-to', async () => {
    const state = referenceState({});
    const before = referenceSnapshot(state);
    const view = await buildReference(state, referenceBundle({ items: [] }));
    expectOffered(view, 'talk-to guide');
    expectNotOffered(view, 'talk-to outsider');
    expect(referenceSnapshot(state)).toBe(before);
  });

  it('FS8-25: talk-to uses the first alias verbatim and the display name in its description', async () => {
    const view = await buildReference(
      referenceState({
        npcs: {
          [GUIDE_ID]: referenceNpc(),
          [AI_ID]: referenceNpc(),
          [NOALIAS_ID]: referenceNpc(),
        },
      }),
      referenceBundle({
        items: [],
        actors: [guideActor(), aiActor(), noAliasActor()],
        topics: [
          aiInRoomTopic(),
          topic({
            id: 'topic-ref-noalias',
            actorId: NOALIAS_ID,
            isActive: REF_ALWAYS,
            responses: ['No alias reply.'],
          }),
        ],
      }),
    );
    expect(entryOf(view, 'talk-to ai')).toEqual({
      command: 'talk-to ai',
      description: 'talk to AI',
    });
    expectNotOffered(view, 'talk-to npc-ref-noalias');
  });

  it('FS8-18: exactly one carried item and one open container offer put once', async () => {
    const view = await buildReference(
      referenceState({
        npcs: {},
        inventory: [HAT_ID],
        roomInventory: { [REF_ROOM]: [BOX_ID] },
        flags: { [`open:${BOX_ID}`]: true },
      }),
      referenceBundle({ items: [stripedHat(), woodenBox()] }),
    );
    expect(putCommands(view)).toEqual(['put striped hat in wooden box']);
    expect(entryOf(view, 'put striped hat in wooden box')?.description).toBe(
      `put ${withArticle('striped hat')} in ${withArticle('wooden box')}`,
    );
  });

  it('FS8-19: a puzzle-protected carried item offers no put into an open container', async () => {
    const state = referenceState({
      npcs: {},
      inventory: [HAT_ID],
      roomInventory: { [REF_ROOM]: [BOX_ID] },
      flags: { [`open:${BOX_ID}`]: true },
    });
    const before = referenceSnapshot(state);
    const view = await buildReference(
      state,
      referenceBundle({
        items: [stripedHat(), woodenBox()],
        puzzles: [hatPuzzle()],
      }),
    );
    expect(putCommands(view)).toEqual([]);
    expectOffered(view, 'drop striped hat');
    expect(referenceSnapshot(state)).toBe(before);
  });

  it('FS8-20: zero or two carried, or zero or two open containers, offer no container put', async () => {
    const bundle = referenceBundle({
      items: [brassLamp(), stripedHat(), woodenBox(), ironBox()],
    });
    const cases = [
      {
        name: 'zero carried',
        state: referenceState({
          npcs: {},
          roomInventory: { [REF_ROOM]: [BOX_ID] },
          flags: { [`open:${BOX_ID}`]: true },
        }),
      },
      {
        name: 'two carried',
        state: referenceState({
          npcs: {},
          inventory: [HAT_ID, LAMP_ID],
          roomInventory: { [REF_ROOM]: [BOX_ID] },
          flags: { [`open:${BOX_ID}`]: true },
        }),
      },
      {
        name: 'zero open containers',
        state: referenceState({
          npcs: {},
          inventory: [HAT_ID],
          roomInventory: { [REF_ROOM]: [BOX_ID] },
        }),
      },
      {
        name: 'two open containers',
        state: referenceState({
          npcs: {},
          inventory: [HAT_ID],
          roomInventory: { [REF_ROOM]: [BOX_ID, BOX2_ID] },
          flags: { [`open:${BOX_ID}`]: true, [`open:${BOX2_ID}`]: true },
        }),
      },
    ] as const;
    for (const entry of cases) {
      const view = await buildReference(entry.state, bundle);
      expect(putCommands(view), entry.name).toEqual([]);
    }
  });

  it('FS8-27: a live targeted put offers its pair, deduplicated against the container pair', async () => {
    const catView = await buildReference(
      referenceState({
        npcs: {},
        inventory: [HAT_ID],
        roomInventory: { [REF_ROOM]: [CAT_ID] },
      }),
      referenceBundle({ items: [stripedHat(), closetCat()] }),
    );
    expect(putCommands(catView)).toEqual(['put striped hat on closet cat']);

    const containerView = await buildReference(
      referenceState({
        npcs: {},
        inventory: [HAT_ID],
        roomInventory: { [REF_ROOM]: [BOX_ID] },
        flags: { [`open:${BOX_ID}`]: true },
      }),
      referenceBundle({
        items: [
          stripedHat(),
          woodenBox({ targetedPuts: [{ itemId: HAT_ID, roomId: REF_ROOM }] }),
        ],
      }),
    );
    expect(putCommands(containerView)).toEqual([
      'put striped hat in wooden box',
    ]);

    // Container gate (playtest Finding 5): the same targeted pair is not
    // offered while its container target is closed.
    const closedState = referenceState({
      npcs: {},
      inventory: [HAT_ID],
      roomInventory: { [REF_ROOM]: [BOX_ID] },
    });
    const closedBefore = referenceSnapshot(closedState);
    const closedView = await buildReference(
      closedState,
      referenceBundle({
        items: [
          stripedHat(),
          woodenBox({ targetedPuts: [{ itemId: HAT_ID, roomId: REF_ROOM }] }),
        ],
      }),
    );
    expect(putCommands(closedView)).toEqual([]);
    expect(referenceSnapshot(closedState)).toBe(closedBefore);

    const awayView = await buildReference(
      referenceState({ npcs: {}, inventory: [HAT_ID] }),
      referenceBundle({ items: [stripedHat(), closetCat()] }),
    );
    expectNotOffered(awayView, 'put striped hat on closet cat');
  });

  it('FS8-21: exactly six eligible entries are all listed with no truncation', async () => {
    const view = await buildReference(
      referenceState({ npcs: {}, roomInventory: { [REF_ROOM]: [LAMP_ID] } }),
      referenceBundle({
        items: [brassLamp({ useText: { success: 'The lamp lights.' } })],
      }),
    );
    expect(view.truncated).toBe(false);
    expect(commandsOf(view)).toEqual([
      ...REF_CORE,
      'examine brass lamp',
      'take brass lamp',
      'use brass lamp',
    ]);
  });

  it('FS8-22: more than six eligible entries are capped at six and truncated is set', async () => {
    const view = await buildReference(
      referenceState({
        npcs: {},
        inventory: [HAT_ID],
        roomInventory: { [REF_ROOM]: [LAMP_ID, SLAB_ID, BOX_ID] },
      }),
      referenceBundle({
        items: [
          brassLamp({ useText: { success: 'The lamp lights.' } }),
          stoneSlab(),
          woodenBox(),
          stripedHat(),
        ],
      }),
    );
    expect(view.truncated).toBe(true);
    // Priority v3: the visible open entry outranks carried items and the
    // remaining visible entries, so `open wooden box` survives while the
    // slab and box examines (the remaining-visible tail) and every Here
    // core entry are displaced past the cap.
    expectOffered(view, 'open wooden box');
    expect(commandsOf(view)).toEqual([
      'examine brass lamp',
      'take brass lamp',
      'use brass lamp',
      'open wooden box',
      'examine striped hat',
      'drop striped hat',
    ]);
    expectNotOffered(view, 'examine stone slab');
    expectNotOffered(view, 'examine wooden box');
    expectNotOffered(view, 'look');
    expectNotOffered(view, 'inventory');
    expectNotOffered(view, 'help');
    expect(
      commandsOf(view).includes('Type help for more.'),
      'the cap line is panel-rendered, never an entry (FS8-29)',
    ).toBe(false);
  });

  it('FS8-28: groups are Talking, Here and Carrying with the pinned descriptions', async () => {
    // Each scene stays within the six-entry cap, so every pinned group and
    // description is observable in one builder output.
    const talking = await buildReference(
      referenceState({
        npcs: { [GUIDE_ID]: referenceNpc(), [AI_ID]: referenceNpc() },
      }),
      referenceBundle({
        items: [],
        actors: [guideActor(), aiActor()],
        topics: [
          conversationTopic('topic-ref-a', GUIDE_ID),
          conversationTopic('topic-ref-b', GUIDE_ID),
          aiInRoomTopic(),
        ],
      }),
      { conversationActorId: GUIDE_ID, quizActive: false },
    );
    expect(talking.truncated).toBe(false);
    expect(talking.groups.map((g) => g.heading)).toEqual(['Talking', 'Here']);
    expect(talking.groups[0]?.entries).toEqual([
      { command: '1-2', description: 'select a line' },
      { command: 'bye', description: 'end the conversation' },
      { command: 'look', description: 'see the room again' },
      {
        command: 'talk-to ai',
        description: `talk to ${displayNameOf(aiActor(), 'ai')}`,
      },
    ]);
    // look already sits in Talking, so Here starts at inventory; its
    // descriptions are pinned once in the plain-room scene below.
    expect(talking.groups[1]?.entries.map((entry) => entry.command)).toEqual([
      'inventory',
      'help',
    ]);

    const here = await buildReference(
      referenceState({
        npcs: {},
        roomInventory: { [REF_ROOM]: [LAMP_ID, SLAB_ID] },
      }),
      referenceBundle({ items: [brassLamp(), stoneSlab()] }),
    );
    expect(here.groups.map((g) => g.heading)).toEqual(['Here']);
    expect(here.groups[0]?.entries).toEqual([
      { command: 'look', description: 'see the room again' },
      { command: 'inventory', description: 'see what you are carrying' },
      { command: 'help', description: 'open the full manual' },
      {
        command: 'examine brass lamp',
        description: `look closely at ${withArticle('brass lamp')}`,
      },
      {
        command: 'take brass lamp',
        description: `pick up ${withArticle('brass lamp')}`,
      },
      {
        command: 'examine stone slab',
        description: `look closely at ${withArticle('stone slab')}`,
      },
    ]);

    const carrying = await buildReference(
      referenceState({ npcs: {}, inventory: [HAT_ID] }),
      referenceBundle({ items: [stripedHat()] }),
    );
    expect(carrying.groups.map((g) => g.heading)).toEqual(['Here', 'Carrying']);
    expect(carrying.groups[1]?.entries).toEqual([
      {
        command: 'examine striped hat',
        description: `look closely at ${withArticle('striped hat')}`,
      },
      {
        command: 'drop striped hat',
        description: `drop ${withArticle('striped hat')}`,
      },
    ]);
  });

  // Priority v3 (playtest Finding 1 revision): open/close entries for
  // visible items sit above carried items, ahead of the remaining visible
  // entries. Close survives and still renders in Here; the lamp take and
  // the box examine are displaced, and every core entry falls away.
  it('FS8-29: priority Talking, then put, then open/close, then carried, then remaining visible items, then Here core wins the cap', async () => {
    const state = referenceState({
      npcs: { [GUIDE_ID]: referenceNpc() },
      inventory: [HAT_ID],
      roomInventory: { [REF_ROOM]: [LAMP_ID, BOX_ID] },
      flags: { [`open:${BOX_ID}`]: true },
    });
    const before = referenceSnapshot(state);
    const view = await buildReference(
      state,
      referenceBundle({
        items: [brassLamp(), woodenBox(), stripedHat()],
        actors: [guideActor()],
        topics: [guideInRoomTopic()],
      }),
    );
    expect(view.truncated).toBe(true);
    expect(commandsOf(view)).toHaveLength(6);
    expect(view.groups.map((group) => group.heading)).toEqual([
      'Talking',
      'Here',
      'Carrying',
    ]);
    expectOffered(view, 'talk-to guide');
    expectOffered(view, 'put striped hat in wooden box');
    expectOffered(view, 'close wooden box');
    expectOffered(view, 'examine striped hat');
    expectOffered(view, 'drop striped hat');
    expectOffered(view, 'examine brass lamp');
    expectNotOffered(view, 'take brass lamp');
    expectNotOffered(view, 'examine wooden box');
    expectNotOffered(view, 'look');
    expectNotOffered(view, 'inventory');
    expectNotOffered(view, 'help');
    expect(commandsOf(view)).toEqual([
      'talk-to guide',
      'examine brass lamp',
      'close wooden box',
      'examine striped hat',
      'drop striped hat',
      'put striped hat in wooden box',
    ]);
    expect(groupCommands(view, 'Here')).toEqual([
      'examine brass lamp',
      'close wooden box',
    ]);
    expect(referenceSnapshot(state)).toBe(before);
  });

  it('FS8-30: quiz suppresses Here and Carrying, conversation combines all groups', async () => {
    const quizView = await buildReference(
      referenceState({
        inventory: [HAT_ID],
        roomInventory: { [REF_ROOM]: [LAMP_ID] },
        quiz: referenceQuizState(),
      }),
      referenceBundle({ items: [brassLamp(), stripedHat()] }),
      { conversationActorId: GUIDE_ID, quizActive: true },
    );
    expect(quizView.groups.map((g) => g.heading)).toEqual(['Talking']);

    // Small furnished scene (six candidates at most): guide conversation,
    // one carried hat, no other actors, so all three groups survive the cap.
    const conversationView = await buildReference(
      referenceState({
        npcs: { [GUIDE_ID]: referenceNpc() },
        inventory: [HAT_ID],
      }),
      referenceBundle({
        items: [stripedHat()],
        actors: [guideActor()],
        topics: [conversationTopic('topic-ref-a', GUIDE_ID)],
      }),
      { conversationActorId: GUIDE_ID, quizActive: false },
    );
    expect(conversationView.groups.map((g) => g.heading)).toEqual([
      'Talking',
      'Here',
      'Carrying',
    ]);
  });

  it('FS8-31: conversation selections collapse to one range entry for the topic count', async () => {
    const view = await buildReference(
      referenceState({ npcs: { [GUIDE_ID]: referenceNpc() } }),
      referenceBundle({
        items: [],
        actors: [guideActor()],
        topics: [
          conversationTopic('topic-ref-a', GUIDE_ID),
          conversationTopic('topic-ref-b', GUIDE_ID),
          conversationTopic('topic-ref-c', GUIDE_ID),
        ],
      }),
      { conversationActorId: GUIDE_ID, quizActive: false },
    );
    expect(commandsOf(view).filter((c) => c.startsWith('1-'))).toEqual(['1-3']);
    for (const bare of ['1', '2', '3']) expectNotOffered(view, bare);
  });

  it('FS8-32: a quiz offers both answer forms over its option count', async () => {
    const view = await buildReference(
      referenceState({ npcs: {}, quiz: referenceQuizState() }),
      referenceBundle({ items: [] }),
      { quizActive: true },
    );
    expect(view.groups).toEqual([
      {
        heading: 'Talking',
        entries: [
          {
            command: `1-${REF_QUESTION_OPTIONS.length}`,
            description: 'answer with a bare number',
          },
          {
            command: 'answer <n>',
            description: 'answer with the answer form',
          },
        ],
      },
    ]);
    expect(view.truncated).toBe(false);
  });

  it('FS8-33: won and lost sessions offer only the Here core', async () => {
    for (const status of ['won', 'lost'] as const) {
      const view = await buildReference(
        referenceState({
          status,
          inventory: [HAT_ID],
          roomInventory: { [REF_ROOM]: [LAMP_ID] },
          quiz: referenceQuizState(),
        }),
        referenceBundle({ items: [brassLamp(), stripedHat()] }),
        { conversationActorId: GUIDE_ID, quizActive: true },
      );
      expect(
        view.groups.map((g) => g.heading),
        status,
      ).toEqual(['Here']);
      expect(groupCommands(view, 'Here'), status).toEqual([...REF_CORE]);
      expect(view.truncated, status).toBe(false);
    }
  });
});
