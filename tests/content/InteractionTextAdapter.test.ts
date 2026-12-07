// The card `interactionText` field reaches ItemDefinition.interactionText
// through the canonical adapter (content-toolchain.md §2/§5;
// application-and-ui.md §3.2). Cards are in-memory strings only.
import { describe, expect, it } from 'vitest';
import {
  ROOMS_PATH,
  cardText,
  conformingCardSet,
  loadAdapt,
  loadSchema,
  parsedCard,
  parsedSet,
  withCard,
  type CardSet,
} from '../fixtures/contentToolchain';

const ITEM_ID = 'item-register-cache';
const OWNER_ANCHOR = '    initialRoom: room-binary-hall';
const INTERACTION_SUCCESS =
  'The handle turns and the press warms under your hand.';
const INTERACTION_BLOCKED =
  'The press stays cold; a household record is still unsettled.';

function roomsCardWithInteractionText(): CardSet {
  const cards = conformingCardSet();
  const base = cardText(cards, ROOMS_PATH);
  expect(base, 'the fixture item must carry the initialRoom anchor').toContain(
    OWNER_ANCHOR,
  );
  const itemLines = [
    OWNER_ANCHOR,
    '    interactionText:',
    `      success: ${INTERACTION_SUCCESS}`,
    `      blocked: ${INTERACTION_BLOCKED}`,
  ].join('\n');
  return withCard(
    cards,
    ROOMS_PATH,
    base.replace(OWNER_ANCHOR, () => itemLines),
  );
}

describe('interactionText card-to-bundle plumb (content-toolchain.md §2/§5)', () => {
  it('a card item carrying interactionText reaches ItemDefinition.interactionText', async () => {
    const { parseCardSet } = await loadSchema();
    const parsed = parseCardSet(roomsCardWithInteractionText());
    expect(
      parsed.findings,
      'the item shape must accept an interactionText block',
    ).toEqual([]);

    const { bundleOf } = await loadAdapt();
    const bundle = bundleOf(
      parsedSet(
        ...Object.entries(parsed.parsed).map(([path, data]) =>
          parsedCard(path, data),
        ),
      ),
    );

    const item = bundle.items.getById(ITEM_ID);
    expect(item, 'the card item must be adapted').toBeDefined();
    expect(item?.interactionText).toEqual({
      success: INTERACTION_SUCCESS,
      blocked: INTERACTION_BLOCKED,
    });
    expect(
      item,
      'the card declared no useText, so the adapter must not invent one',
    ).not.toHaveProperty('useText');
  });
});
