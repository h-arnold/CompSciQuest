// Red tests for the shared neutral turn context (feature-32 S1;
// docs/feature-plans/conditional-text.md §Selection). neutralContext() lives
// in src/core/rules/ConditionContext.ts, moved there from TopicMenu's private
// menuContext (src/core/npcs/TopicMenu.ts L35). TopicMenu behaviour itself
// stays covered by the existing ConversationMenuSelection tests against
// activeTopicsFor(); this file pins only the new shared factory.
import { describe, expect, it } from 'vitest';
import { neutralContext } from '../../src/core/rules/ConditionContext';
import { mechanicsState } from '../fixtures/mechanics';
import { makeBundle } from '../fixtures/persistence';

describe('neutralContext (conditional-text.md §Selection)', () => {
  it('neutralContext: carries turn, state and bundle with a look command and omits world', () => {
    const bundle = makeBundle();
    const state = mechanicsState();

    const context = neutralContext(bundle, state);

    expect(context.turn).toBe(state.turn);
    expect(context.state).toBe(state);
    expect(context.bundle).toBe(bundle);
    expect(context.command).toEqual({ kind: 'look' });
    expect('world' in context).toBe(false);
    expect(context.world).toBeUndefined();
  });

  it('neutralContext: its random port throws if drawn', () => {
    const context = neutralContext(makeBundle(), mechanicsState());

    expect(() => context.random.nextInt(2)).toThrow(Error);
  });
});
