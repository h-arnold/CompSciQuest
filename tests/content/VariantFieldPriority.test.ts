// TC-12: FIELD_PRIORITY is the one ranking for fields that name a flag
// (docs/feature-plans/scoped-names-and-variants.md §4.1;
// content-toolchain.md §8). The documented variant ranks are pinned as data,
// and flags named by several variant fields are checked against the real graph
// so the precedence outcome, not just presence, holds.
import { describe, expect, it } from 'vitest';
import { FIELD_PRIORITY } from '../../tools/content/graph/types.ts';
import { graphFrom } from '../fixtures/interactionGraph';
import {
  CONVERSATION_TOPIC_ID,
  ROOM_ID,
  block,
  flagSet,
  variant,
  variantRoomCards,
} from '../fixtures/variantText';

// The variant prose fields documented in content-toolchain.md §8, strongest
// first. `responses` is the conversation-topic variant field (plan §4.1).
const VARIANT_PROSE_FIELDS = [
  'description',
  'useText',
  'interactionText',
  'refusalText',
  'unlockText',
] as const;

describe('variant field priority (plan §4.1; content-toolchain.md §8)', () => {
  it('TC-12: the documented variant prose fields rank 10-14 in order', () => {
    expect(VARIANT_PROSE_FIELDS.map((field) => FIELD_PRIORITY[field])).toEqual([
      10, 11, 12, 13, 14,
    ]);
  });

  it('TC-12: a flag named by several variant fields cites the higher-priority field', async () => {
    const sharedFlag = 'flag-shared-priority';
    // refusalText registers before useText.success in the item registry, but
    // useText outranks refusalText, so the outcome cannot come from order.
    const outOfOrderFlag = 'flag-out-of-order-priority';
    const description = block(
      [variant(flagSet(sharedFlag))],
      'Base room text.',
    );
    const topicResponses = [
      block([variant(flagSet(sharedFlag))], 'Topic default.'),
    ];
    const itemOverrides = {
      refusalText: block([variant(flagSet(outOfOrderFlag))], 'Item refusal.'),
      useText: {
        success: block([variant(flagSet(outOfOrderFlag))], 'Item use.'),
      },
    };
    const graph = await graphFrom(
      variantRoomCards({ description, topicResponses, itemOverrides }),
    );

    expect(
      FIELD_PRIORITY['responses'],
      'a topic response variant must carry a FIELD_PRIORITY rank',
    ).toBeTypeOf('number');

    const namedByOf = (label: string): unknown =>
      graph.nodes.find((node) => node.label === label)?.metadata['namedBy'];
    const rankOf = (field: string): number => {
      const rank = FIELD_PRIORITY[field];
      expect(rank, `${field} must carry a FIELD_PRIORITY rank`).toBeTypeOf(
        'number',
      );
      return rank ?? Number.MAX_SAFE_INTEGER;
    };

    // The winner is the field with the lowest rank, read from the constant
    // rather than repeated as a literal.
    const sharedNamedBy = String(namedByOf(sharedFlag));
    expect(['description', 'responses']).toContain(sharedNamedBy);
    expect(rankOf(sharedNamedBy)).toBe(
      Math.min(rankOf('description'), rankOf('responses')),
    );

    const orderNamedBy = String(namedByOf(outOfOrderFlag));
    expect(['refusalText', 'useText']).toContain(orderNamedBy);
    expect(rankOf(orderNamedBy)).toBe(
      Math.min(rankOf('refusalText'), rankOf('useText')),
    );

    // Both owners really name the shared flag, so the precedence assertion
    // above has two competing registrations behind it.
    const flagNode = graph.nodes.find((node) => node.label === sharedFlag);
    const roomNode = graph.nodes.find((node) => node.label === ROOM_ID);
    const topicNode = graph.nodes.find(
      (node) => node.label === CONVERSATION_TOPIC_ID,
    );
    expect(roomNode, 'the room node must exist').toBeDefined();
    expect(topicNode, 'the topic node must exist').toBeDefined();
    const requiresFrom = graph.links
      .filter(
        (link) =>
          link.target === flagNode?.id && link.relation === 'requires-flag',
      )
      .map((link) => link.source);
    expect(requiresFrom, 'the room description must name the flag').toContain(
      roomNode?.id,
    );
    expect(requiresFrom, 'the topic response must name the flag').toContain(
      topicNode?.id,
    );
  });
});
