// CT-VAL-44…47, 52: boot mirror for variant text validation
// (conditional-text.md §Validation boot mirror; application-and-ui.md §3.3).
// Bundles are runtime objects built through bundleOf() from in-memory cards,
// plus one typed plain-string bundle for the adapter-default case.
import { describe, expect, it } from 'vitest';
import { bundleOf } from '../../tools/content/adapt.ts';
import {
  LOCAL_FIXTURE_COVERAGE_TOPIC_IDS,
  loadValidator,
  makeBundle,
  makeItem,
  makeRoom,
  withItems,
  withRooms,
  type ContentProblem,
} from '../fixtures/content';
import {
  ITEM_ID,
  OTHER_ITEM_ID,
  OTHER_ROOM_ID,
  ROOM_ID,
  block,
  flagSet,
  problemsMention,
  variant,
  variantRoomCards,
} from '../fixtures/variantText';
import type { ParsedCardSet } from '../fixtures/contentToolchain';

async function bootProblems(
  cards: ParsedCardSet,
): Promise<readonly ContentProblem[]> {
  const validate = await loadValidator();
  const bundle = bundleOf(cards);
  return validate(bundle, LOCAL_FIXTURE_COVERAGE_TOPIC_IDS);
}

const missingItemWhen = {
  kind: 'has-item',
  itemId: 'item-missing-variant',
};
const narrowerWhen = {
  kind: 'all',
  of: [flagSet(), { kind: 'has-item', itemId: OTHER_ITEM_ID }],
};

describe('variant text boot validation (application-and-ui.md §3.3)', () => {
  it('CT-VAL-44: validateContent rejects unresolved variant condition IDs in room and item variants', async () => {
    const roomEntry = variant(missingItemWhen);
    const roomDescription = block([roomEntry]);
    const itemEntry = variant({
      kind: 'topic-complete',
      topicId: 'topic-missing-variant',
    });
    const itemDescription = block([itemEntry]);
    const cards = variantRoomCards({
      description: roomDescription,
      itemOverrides: { description: itemDescription },
    });
    const problems = await bootProblems(cards);
    const itemProblems = problemsMention(problems, 'item-missing-variant');
    expect(itemProblems.length).toBeGreaterThan(0);
    const topicProblems = problemsMention(problems, 'topic-missing-variant');
    expect(topicProblems.length).toBeGreaterThan(0);
  });

  it('CT-VAL-45: validateContent rejects a blank block default and a blank variant text through the single blankness owner', async () => {
    const defaultEntry = variant(flagSet());
    const blankDefault = block([defaultEntry], ' '.repeat(3));
    const defaultCards = variantRoomCards({ description: blankDefault });
    const defaultProblems = await bootProblems(defaultCards);
    const defaultHits = problemsMention(defaultProblems, ROOM_ID);
    expect(defaultHits.length).toBeGreaterThan(0);

    const blankEntry = variant(flagSet(), ' ');
    const itemDescription = block([blankEntry]);
    const variantCards = variantRoomCards({
      itemOverrides: { description: itemDescription },
    });
    const variantProblems = await bootProblems(variantCards);
    const variantHits = problemsMention(variantProblems, ITEM_ID);
    expect(variantHits.length).toBeGreaterThan(0);
  });

  it('CT-VAL-46: a plain empty-string description reports nothing at boot, while a blank block default is rejected', async () => {
    const entry = variant(flagSet());
    const blankDefault = block([entry], ' '.repeat(3));
    const cards = variantRoomCards({ description: blankDefault });
    const blockProblems = await bootProblems(cards);
    const blockHits = problemsMention(blockProblems, ROOM_ID);
    expect(
      blockHits.length,
      'control: the block-blankness owner must reject a blank block default at boot',
    ).toBeGreaterThan(0);

    const validate = await loadValidator();
    const rooms = [
      makeRoom({ description: '' }),
      makeRoom({
        id: 'room-stub-north',
        description: 'North room.',
        exits: [],
      }),
    ];
    const bundle = withItems(withRooms(makeBundle(), rooms), [
      makeItem({ description: '' }),
    ]);
    const problems = validate(bundle, LOCAL_FIXTURE_COVERAGE_TOPIC_IDS);
    const descriptionProblems = problems.filter((problem) =>
      /description/iu.test(problem.message),
    );
    expect(
      descriptionProblems,
      "the adapter's plain '' default is never re-checked at boot",
    ).toEqual([]);
  });

  it('CT-VAL-47: validateContent reports duplicate and later-narrower shadowed variants from the bundle', async () => {
    const firstDuplicate = variant(flagSet(), 'First text.');
    const secondDuplicate = variant(flagSet(), 'Second text.');
    const duplicateDescription = block([firstDuplicate, secondDuplicate]);
    const duplicateCards = variantRoomCards({
      description: duplicateDescription,
    });
    const duplicateProblems = await bootProblems(duplicateCards);
    const roomDuplicateProblems = problemsMention(duplicateProblems, ROOM_ID);
    const duplicates = roomDuplicateProblems.filter((problem) =>
      /duplicat/iu.test(problem),
    );
    expect(duplicates).toHaveLength(1);

    const broadEntry = variant(flagSet(), 'Broad text.');
    const narrowEntry = variant(narrowerWhen, 'Narrow text.');
    const shadowDescription = block([broadEntry, narrowEntry]);
    const shadowCards = variantRoomCards({
      description: shadowDescription,
    });
    const shadowProblems = await bootProblems(shadowCards);
    const roomShadowProblems = problemsMention(shadowProblems, ROOM_ID);
    const shadows = roomShadowProblems.filter((problem) =>
      /shadow|unreachable|covered|earlier/iu.test(problem),
    );
    expect(shadows.length).toBeGreaterThan(0);
  });

  it('CT-VAL-52: the boot italic-direction walk covers block default and variant texts deduplicated per field, and never walks item text', async () => {
    const roomEntry = variant(
      flagSet(),
      'Another passage *north* and a *south* stair.',
    );
    const roomDescription = block(
      [roomEntry],
      'A passage *north* is written here.',
    );
    const itemEntry = variant(flagSet(), 'A panel marked *north*.');
    const itemDescription = block([itemEntry]);
    const exits = [{ direction: 'south', targetRoomId: OTHER_ROOM_ID }];
    const cards = variantRoomCards({
      description: roomDescription,
      exits,
      itemOverrides: { description: itemDescription },
    });
    const problems = await bootProblems(cards);
    const roomProblems = problemsMention(problems, ROOM_ID);
    const roomItalic = roomProblems.filter((problem) =>
      /italic/iu.test(problem),
    );
    expect(
      roomItalic,
      'the north token appears in both default and variant text but reports once',
    ).toHaveLength(1);
    const itemProblems = problemsMention(problems, ITEM_ID);
    const itemItalic = itemProblems.filter((problem) =>
      /italic/iu.test(problem),
    );
    expect(itemItalic).toEqual([]);
  });
});
