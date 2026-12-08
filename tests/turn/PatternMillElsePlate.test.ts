// Else plate seating contracts from docs/developer/application-and-ui.md
// section 5.2. The slot wording comes
// from docs/content/1-4-programming-constructs/rooms.yaml, so the assertions
// pin ownership, flags, score and the home slot phrase on the authored card.
import { describe, expect, it } from 'vitest';
import type { ConditionalText } from '../../src/content/ConditionalText';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameStateDto } from '../../src/core/GameState';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  changedFlags,
  messageTexts,
  readSave,
} from '../fixtures/authored';

const ELSE_PLATE_ID = 'item-else-plate';
const SHED_PUZZLE_ID = 'puzzle-lift-the-shed';

function progress() {
  return {
    worldId: 'world-wjec-gcse-computer-science-2025-spec',
    areaId: 'area-1-4-programming-constructs',
    visitedRooms: ['room-colour-court'],
    completedTopics: [],
    earnedScore: 0,
    maxScore: 12,
  };
}

function plateFixture() {
  return authoredGame({
    state: authoredState({
      roomId: 'room-colour-court',
      heldItems: [ELSE_PLATE_ID],
      puzzles: { [SHED_PUZZLE_ID]: { phase: 'active' } },
      progress: [progress()],
    }),
  });
}

function ownersOf(state: GameStateDto, itemId: string): string[] {
  const owners: string[] = [];
  if (state.player.inventory.includes(itemId)) owners.push('player');
  for (const [roomId, room] of Object.entries(state.rooms)) {
    if (room.inventory.includes(itemId)) owners.push(roomId);
  }
  for (const [actorId, npc] of Object.entries(state.npcs)) {
    if (npc.inventory.includes(itemId)) owners.push(actorId);
  }
  return owners;
}

// CT-ITEM type flip: ItemDefinition.description becomes ConditionalText in
// S4; extract plain-or-default before matching. The authored card is a plain
// string today, so the phrase is unchanged.
function plainItemText(value: ConditionalText | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'string' ? value : value.default;
}

function authoredSlotPhrase(): string {
  const description = plainItemText(
    authoredBundle.items.getById(ELSE_PLATE_ID)?.description,
  );
  const phrase = description?.match(/is a (?<slot>[^,]+?) beside/u)?.groups?.[
    'slot'
  ];
  if (phrase === undefined) {
    throw new Error('The authored else plate card must name its home slot.');
  }
  return phrase;
}

function expectSeated(
  batch: readonly GameEvent[],
  before: GameStateDto,
  after: GameStateDto,
  label: string,
): void {
  expect(changedFlags(batch), label).toContain('else-plate-restored');
  expect(ownersOf(after, ELSE_PLATE_ID), label).toEqual(['room-colour-court']);
  expect(messageTexts(batch).join(' '), label).toContain(authoredSlotPhrase());
  expect(messageTexts(batch), label).not.toContain('You put it down.');
  expect(
    batch.filter((event) => event.type === 'score-changed'),
    label,
  ).toEqual([]);
  expect(after.progress, label).toEqual(before.progress);
  expect(after.player.inventory, label).not.toContain(ELSE_PLATE_ID);
}

describe('Else plate slot wording', () => {
  it('W7PM-10: the plain rectangular slot wording seats the else plate', () => {
    for (const raw of [
      'put else plate in plain rectangular slot',
      'put else plate in rectangular slot',
    ]) {
      const { game, storage } = plateFixture();
      const before = readSave(game, storage).dto.state;
      const batch = game.submit(raw);
      const after = readSave(game, storage).dto.state;
      expectSeated(batch, before, after, raw);
    }
  });

  it('W7PM-10: the existing frame wording still seats the else plate', () => {
    const { game, storage } = plateFixture();
    const before = readSave(game, storage).dto.state;
    const batch = game.submit('put else plate in frame');
    const after = readSave(game, storage).dto.state;
    expectSeated(batch, before, after, 'put else plate in frame');
  });
});
