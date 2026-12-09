// UL-42..UL-51: the `item-open` and `item-unlocked` condition kinds
// (unified-locking §2.4/§3/§6.5; shared-rules.md §3; content-toolchain.md
// §4/§8). Evaluations use the canonical evaluator and neutral in-memory
// context; no wall clock, randomness, storage or authored YAML is used.
import { describe, expect, it } from 'vitest';
import type { ExitDefinition } from '../../src/content/ExitDefinition';
import type { Condition } from '../../src/core/rules/Condition';
import {
  conditionProblems,
  conditionTargetsOf,
} from '../../src/core/rules/ConditionValidation';
import {
  doesEntail,
  literalKey,
} from '../../src/core/rules/ConditionEntailment';
import { selectText } from '../../src/core/rules/TextSelection';
import { createConditionEvaluator } from '../../src/core/rules/ConditionEvaluator';
import { neutralContext } from '../../src/core/rules/ConditionContext';
import { mechanicsState } from '../fixtures/mechanics';
import { makeBundle } from '../fixtures/persistence';
import {
  AREA_PATH,
  graphCardSet,
  graphFrom,
  type GraphLink,
  type InteractionGraph,
} from '../fixtures/interactionGraph';
import {
  QUIZZES_PATH,
  ROOMS_PATH,
  cardText,
  conformingCardSet,
  findingText,
  loadValidation,
  withCard,
} from '../fixtures/contentToolchain';

const LAMP = 'lamp';
const KEY = 'key';

function stateWithFlags(
  flags: Readonly<Record<string, boolean>>,
): ReturnType<typeof mechanicsState> {
  return mechanicsState({ flags: { ...flags } });
}

function contextOf(state: ReturnType<typeof mechanicsState>) {
  return neutralContext(makeBundle(), state);
}

const itemOpen: Condition = { kind: 'item-open', itemId: LAMP };
const itemUnlocked: Condition = { kind: 'item-unlocked', itemId: LAMP };

describe('item-open and item-unlocked conditions (UL-42..UL-46, UL-48, UL-49)', () => {
  it('UL-42: item-open is true exactly when open:<itemId> is true', () => {
    const evaluator = createConditionEvaluator();

    const opened = stateWithFlags({ [`open:${LAMP}`]: true });
    expect(evaluator.evaluate(itemOpen, opened, contextOf(opened))).toBe(true);
    for (const flags of [{}, { [`open:${LAMP}`]: false }]) {
      const state = stateWithFlags(flags);
      expect(
        evaluator.evaluate(itemOpen, state, contextOf(state)),
        JSON.stringify(flags),
      ).toBe(false);
    }
  });

  it('UL-43: item-unlocked is true exactly when unlocked:<itemId> is true', () => {
    const evaluator = createConditionEvaluator();

    const unlocked = stateWithFlags({ [`unlocked:${LAMP}`]: true });
    expect(
      evaluator.evaluate(itemUnlocked, unlocked, contextOf(unlocked)),
    ).toBe(true);
    for (const flags of [{}, { [`unlocked:${LAMP}`]: false }]) {
      const state = stateWithFlags(flags);
      expect(
        evaluator.evaluate(itemUnlocked, state, contextOf(state)),
        JSON.stringify(flags),
      ).toBe(false);
    }
  });

  it('UL-44: an unknown or missing item ID evaluates false and never throws', () => {
    const evaluator = createConditionEvaluator();
    const state = stateWithFlags({ 'open:item-nope': true });
    const context = contextOf(state);

    for (const itemId of ['item-nope', '']) {
      for (const kind of ['item-open', 'item-unlocked']) {
        const condition = { kind, itemId } as unknown as Condition;
        const isConditionTrue = (): boolean =>
          evaluator.evaluate(condition, state, context);
        expect(isConditionTrue).not.toThrow();
        expect(isConditionTrue()).toBe(false);
      }
    }
  });

  it('UL-45: both kinds require itemId and reject extra keys', () => {
    const targets = conditionTargetsOf(makeBundle());

    for (const kind of ['item-open', 'item-unlocked']) {
      const missing = conditionProblems({ kind }, targets, 'owner');
      expect(missing.join(' '), `${kind} without itemId`).toMatch(/itemId/u);

      const extra = conditionProblems(
        { kind, itemId: LAMP, surprise: true },
        targets,
        'owner',
      );
      expect(extra.join(' '), `${kind} with an extra key`).toMatch(/surprise/u);

      expect(
        conditionProblems({ kind, itemId: LAMP }, targets, 'owner'),
        `${kind} with the canonical shape`,
      ).toEqual([]);
    }
  });

  it('UL-46: itemId in both kinds must name a declared item, like has-item', () => {
    const targets = conditionTargetsOf(makeBundle());

    for (const kind of ['item-open', 'item-unlocked']) {
      const dangling = conditionProblems(
        { kind, itemId: 'item-nope' },
        targets,
        'owner',
      );
      expect(dangling, `${kind} names an undeclared item`).toHaveLength(1);
      expect(dangling[0]).toMatch(/not a declared item/u);
      expect(dangling[0]).toContain('item-nope');
    }
  });

  it('UL-48: conditional-text variants may use both kinds through the shared checker', () => {
    const targets = conditionTargetsOf(makeBundle());
    const value = {
      default: 'The lamp is dark.',
      variants: [
        {
          when: itemOpen,
          text: 'The lamp is open.',
        },
        {
          when: itemUnlocked,
          text: 'The lamp is unlocked.',
        },
      ],
    };
    const state = stateWithFlags({
      [`open:${LAMP}`]: true,
      [`unlocked:${LAMP}`]: false,
    });
    const context = contextOf(state);

    expect(selectText(value, context)).toBe('The lamp is open.');
    for (const variant of value.variants) {
      expect(conditionProblems(variant.when, targets, 'owner')).toEqual([]);
    }
  });

  it('UL-49: both kinds join literalKey, so identical conditions entail and nothing more', () => {
    expect(literalKey(itemOpen)).toBe(`item-open:${LAMP}`);
    expect(literalKey(itemUnlocked)).toBe(`item-unlocked:${LAMP}`);

    expect(doesEntail(itemOpen, itemOpen)).toBe(true);
    expect(doesEntail(itemUnlocked, itemUnlocked)).toBe(true);
    expect(
      doesEntail(itemOpen, { kind: 'item-open', itemId: KEY }),
      'a different item is not entailed',
    ).toBe(false);
    expect(
      doesEntail(itemOpen, itemUnlocked),
      'open does not entail unlocked',
    ).toBe(false);
  });
});

describe('exit preconditions and graph endpoints (UL-47, UL-50, UL-51)', () => {
  it('UL-47: exit preconditions may use both kinds while existing puzzle flags keep their behaviour', () => {
    const exit: ExitDefinition = {
      direction: 'north',
      targetRoomId: 'room-stub-north',
      preconditions: [
        itemOpen,
        itemUnlocked,
        { kind: 'flag-set', flag: 'puzzle-flag' },
      ],
    };
    const state = stateWithFlags({
      [`open:${LAMP}`]: true,
      [`unlocked:${LAMP}`]: true,
      'puzzle-flag': true,
    });
    const evaluator = createConditionEvaluator();
    const context = contextOf(state);

    for (const condition of exit.preconditions) {
      expect(
        evaluator.evaluate(condition, state, context),
        JSON.stringify(condition),
      ).toBe(true);
    }

    const withoutPuzzleFlag = stateWithFlags({
      [`open:${LAMP}`]: true,
      [`unlocked:${LAMP}`]: true,
    });
    expect(
      evaluator.evaluate(
        { kind: 'flag-set', flag: 'puzzle-flag' },
        withoutPuzzleFlag,
        contextOf(withoutPuzzleFlag),
      ),
      'an existing puzzle-flag precondition still fails when unset',
    ).toBe(false);
  });

  it('UL-50: graph links both kinds to the item with a references-item edge', async () => {
    const graphItem = 'item-plate-mount';
    const graphOpen: Condition = { kind: 'item-open', itemId: graphItem };
    const graphUnlocked: Condition = {
      kind: 'item-unlocked',
      itemId: graphItem,
    };

    const openGraph = await graphFrom(withExitConditions([graphOpen]));
    expect(referencesItemEdge(openGraph).metadata['conditionKind']).toBe(
      'item-open',
    );

    const unlockedGraph = await graphFrom(withExitConditions([graphUnlocked]));
    expect(referencesItemEdge(unlockedGraph).metadata['conditionKind']).toBe(
      'item-unlocked',
    );
  });

  it('UL-51: flag-graph treats item-open as consuming open: and item-unlocked as consuming unlocked:', async () => {
    const { validateCommand } = await loadValidation();
    const forFlag = async (
      kind: string,
      flag: string,
      hasProducer: boolean,
    ): Promise<string> => {
      const cards = conformingCardSet();
      const items = cardText(cards, ROOMS_PATH).replace(
        'description: >-\n      A small cache of registers.',
        () => `description:
      default: A small cache of registers.
      variants:
        - when: { kind: ${kind}, itemId: item-register-cache }
          text: It answers.`,
      );
      const quizzes = hasProducer
        ? cardText(cards, QUIZZES_PATH).replace(
            '- { kind: set-flag, flag: quiz-passed:quiz-data-types, value: true }',
            () =>
              `- { kind: set-flag, flag: quiz-passed:quiz-data-types, value: true }\n      - { kind: set-flag, flag: ${flag}, value: true }`,
          )
        : cardText(cards, QUIZZES_PATH);
      const findings = validateCommand(
        withCard(withCard(cards, ROOMS_PATH, items), QUIZZES_PATH, quizzes),
      ).findings.filter((finding) => finding.gate === 'flag-graph');
      return findingText(findings);
    };

    expect(
      await forFlag('item-open', 'open:item-register-cache', false),
    ).toContain('open:item-register-cache');
    expect(
      await forFlag('item-open', 'open:item-register-cache', true),
    ).not.toContain('open:item-register-cache');
    // `unlocked:` is engine-produced by the approved prefix rule, so the
    // condition consumes it without a card producer and no finding is correct.
    expect(
      await forFlag('item-unlocked', 'unlocked:item-register-cache', false),
    ).not.toContain('unlocked:item-register-cache');
    expect(
      await forFlag('item-unlocked', 'unlocked:item-register-cache', true),
    ).not.toContain('unlocked:item-register-cache');
  });
});

function withExitConditions(conditions: readonly unknown[]) {
  const cards = graphCardSet();
  return {
    cards: cards.cards.map((card) => {
      if (card.path !== AREA_PATH) return card;
      const declared = Array.isArray(card.data['rooms'])
        ? card.data['rooms']
        : [];
      const rooms = declared.filter(isRecord).map((entry) => ({ ...entry }));
      const hall = rooms.find((entry) => entry['id'] === 'room-binary-hall');
      if (hall === undefined) throw new Error('fixture room is missing');
      const declaredExits = Array.isArray(hall['exits']) ? hall['exits'] : [];
      const firstExit = declaredExits.find(isRecord);
      hall['exits'] = [{ ...firstExit, conditions: [...conditions] }];
      return { ...card, data: { ...card.data, rooms } };
    }),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function referencesItemEdge(graph: InteractionGraph): GraphLink {
  const sourceId = graph.nodes.find(
    (node) => node.label === 'room-binary-hall',
  )?.id;
  const targetId = graph.nodes.find(
    (node) => node.label === 'item-plate-mount',
  )?.id;
  const found = graph.links.find(
    (link) =>
      link.source === sourceId &&
      link.target === targetId &&
      link.relation === 'references-item',
  );
  expect(
    found,
    "expected a 'references-item' edge from 'room-binary-hall' to 'item-plate-mount'",
  ).toBeDefined();
  if (found === undefined) throw new Error('unreachable after assertion');
  return found;
}
