// R3 Actions renderer cards: deterministic in-memory literals appended to the
// R1 fixture set. Every assertion runs through MemoryContentIo and runCli; no
// real card set, filesystem, clock, randomness or network is touched.
import { AUTHORED_USES } from '../../src/core/commands/interactionTables';
import { MemoryContentIo } from './contentToolchain';
import {
  ITEM_CACHE,
  ITEM_PLATE,
  PUZZLES_PATH,
  ROOMS_PATH,
  ROOM_BAY,
  ROOM_HALL,
  SCENERY_HANGERS,
  SPEC_TOPIC,
  renderIo,
  type Data,
} from './questRender';

export const ITEM_USE = 'item-targeted-dial';
export const ITEM_PROSE = 'item-prose-dial';
export const ITEM_CONTAINER = 'item-sorting-bin';
export const ITEM_GIFT = 'item-gift-token';
export const ITEM_MESSAGE = 'item-message-dial';
export const PUZZLE_R3_PRODUCER = 'puzzle-r3-producer';
export const PUZZLE_R3_CONSUMER = 'puzzle-r3-consumer';

// The full message text an Actions row must never print: P §5.7 summarises a
// message as presence there, while §5.8 keeps the text for artefact printers.
export const MESSAGE_TEXT = 'The message dial whispers the sorting rule.';

// The burner's only interaction row is code-owned (AUTHORED_USES), so the
// negative control derives its item, room and flag from the table itself
// rather than restating them.
const burner = AUTHORED_USES.find((row) => row.itemId === 'item-left-burner');
if (burner === undefined) {
  throw new Error('R3 fixture: AUTHORED_USES must keep the left-burner row');
}
export const BURNER_ITEM = burner.itemId;
export const BURNER_ROOM = burner.roomId;
export const BURNER_FLAG = burner.setsFlag ?? '';

// Exported so the test classifies them with the canonical predicate instead of
// a copy of its rule (P §5.7).
export const PUT_SPECIFIC_ROW: Data = {
  itemId: ITEM_CACHE,
  roomId: ROOM_HALL,
  effects: [
    { kind: 'remove-item', itemId: ITEM_CACHE },
    { kind: 'set-flag', flag: 'put-cache-stored', value: true },
  ],
};

export const PUT_WILDCARD_ROW: Data = {
  roomId: ROOM_HALL,
  effects: [{ kind: 'set-flag', flag: 'put-any-filed', value: true }],
};

// A put row declared on a scenery entry. The scenery slot owns its canonical
// alias, so an Actions target label must resolve through that slot, never the
// bare scenery ID (P §5.3, §5.6, §5.7).
export const PUT_SCENERY_ROW: Data = {
  itemId: ITEM_CACHE,
  roomId: ROOM_HALL,
  effects: [{ kind: 'set-flag', flag: 'scenery-filed', value: true }],
};

// A use row whose target is a scenery entry. `targetedUseShape.targetId` is an
// unconstrained string, so a row may name declared scenery; both the artefact
// row and the Actions line must label that target through the scenery slot,
// never the bare scenery ID (P §5.3, §5.6, §5.7).
export const USE_SCENERY_ROW: Data = {
  targetId: SCENERY_HANGERS,
  roomId: ROOM_HALL,
  effects: [{ kind: 'set-flag', flag: 'hangers-used', value: true }],
};

function servantsRoom(): Data {
  return {
    id: BURNER_ROOM,
    title: 'Servants Hall',
    description: 'A hall of brass bells and burners.',
    exits: [],
    score: 0,
  };
}

function extraItems(): Data[] {
  return [
    {
      id: ITEM_USE,
      name: 'calibration dial',
      aliases: ['dial'],
      portable: true,
      description: 'A dial with three notches.',
      initialRoom: ROOM_HALL,
      targetedUses: [
        {
          targetId: ITEM_CACHE,
          roomId: ROOM_HALL,
          requires: ['bins-labelled'],
          effects: [
            { kind: 'set-flag', flag: 'use-hall-first', value: true },
            { kind: 'grant-item', itemId: ITEM_GIFT },
          ],
        },
        {
          targetId: ITEM_PLATE,
          roomId: ROOM_BAY,
          requires: ['cooling-fitted'],
          effects: [{ kind: 'set-flag', flag: 'use-bay', value: true }],
        },
        {
          targetId: ITEM_PLATE,
          roomId: ROOM_HALL,
          requires: ['bay-entered'],
          effects: [{ kind: 'set-flag', flag: 'use-hall-second', value: true }],
        },
      ],
    },
    {
      id: ITEM_PROSE,
      name: 'prose dial',
      portable: true,
      description: 'A dial with no card rows.',
      useText: { success: 'The dial turns freely.' },
      initialRoom: ROOM_HALL,
    },
    {
      id: ITEM_CONTAINER,
      name: 'sorting bin',
      fixture: 'container',
      description: 'A deep sorting bin.',
      initialRoom: ROOM_HALL,
      targetedPuts: [PUT_SPECIFIC_ROW, PUT_WILDCARD_ROW],
    },
    {
      id: ITEM_GIFT,
      name: 'gift token',
      description: 'A small token.',
      initialRoom: ROOM_HALL,
    },
    {
      id: ITEM_MESSAGE,
      name: 'message dial',
      portable: true,
      description: 'A dial that speaks its instruction.',
      initialRoom: ROOM_HALL,
      targetedUses: [
        {
          targetId: ITEM_CACHE,
          roomId: ROOM_HALL,
          effects: [
            { kind: 'set-flag', flag: 'dial-spoke', value: true },
            { kind: 'message', text: MESSAGE_TEXT },
          ],
        },
      ],
    },
    {
      id: BURNER_ITEM,
      name: 'left burner',
      description: 'A brass burner.',
      useText: { success: 'The left burner flares.' },
      initialRoom: BURNER_ROOM,
    },
  ];
}

function extraPuzzles(): Data[] {
  return [
    {
      id: PUZZLE_R3_PRODUCER,
      topicId: SPEC_TOPIC,
      score: 1,
      requirements: [],
      onSolve: [{ kind: 'set-flag', flag: 'r3-produced', value: true }],
      dependsOn: [],
    },
    {
      id: PUZZLE_R3_CONSUMER,
      topicId: SPEC_TOPIC,
      score: 1,
      requirements: [{ kind: 'flag-set', flag: 'r3-produced' }],
      onSolve: [{ kind: 'set-flag', flag: 'r3-consumed', value: true }],
      dependsOn: [],
    },
  ];
}

function parseCard(path: string): Data {
  return JSON.parse(renderIo([]).contentOf(path)) as Data;
}

function extendedCard(path: string, extend: (data: Data) => void): string {
  const data = parseCard(path);
  extend(data);
  return JSON.stringify(data);
}

function extendRooms(data: Data): void {
  const rooms = data['rooms'] as Data[];
  rooms.push(servantsRoom());
  const hall = rooms.find((room) => room['id'] === ROOM_HALL);
  const hangers = (hall?.['scenery'] as Data[] | undefined)?.find(
    (entry) => entry['id'] === SCENERY_HANGERS,
  );
  if (hangers === undefined) {
    throw new Error('R3 fixture: the hall must keep its sample hangers');
  }
  hangers['targetedPuts'] = [PUT_SCENERY_ROW];
  const items = data['items'] as Data[];
  const cache = items.find((item) => item['id'] === ITEM_CACHE);
  if (cache === undefined) {
    throw new Error('R3 fixture: the hall must keep its register cache');
  }
  cache['targetedUses'] = [USE_SCENERY_ROW];
  items.push(...extraItems());
}

function extendPuzzles(data: Data): void {
  (data['puzzles'] as Data[]).push(...extraPuzzles());
}

export function r3Io(quests: readonly Data[]): MemoryContentIo {
  const base = renderIo(quests);
  const overrides = new Map<string, string>([
    [ROOMS_PATH, extendedCard(ROOMS_PATH, extendRooms)],
    [PUZZLES_PATH, extendedCard(PUZZLES_PATH, extendPuzzles)],
  ]);
  return new MemoryContentIo(
    base.listFiles('').map((path) => ({
      path,
      text: overrides.get(path) ?? base.contentOf(path),
    })),
  );
}
