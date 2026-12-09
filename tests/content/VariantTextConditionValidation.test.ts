// CT-SEL-13, CT-VAL-13…32: per-kind condition shape and ID resolution for
// variant `when` values (conditional-text.md §Validation per-kind table;
// shared-rules.md §3). Tested through the public surfaces: validateCards at
// authoring (content-ids) and validateContent at boot. Cards are in-memory
// ParsedCardSet literals from tests/fixtures/variantText.ts.
import { describe, expect, it } from 'vitest';
import { bundleOf } from '../../tools/content/adapt.ts';
import {
  loadValidator,
  LOCAL_FIXTURE_COVERAGE_TOPIC_IDS,
  type ContentProblem,
} from '../fixtures/content';
import {
  findingText,
  loadValidation,
  type Finding,
} from '../fixtures/contentToolchain';
import {
  ACTOR_ID,
  AREA_ID,
  CONVERSATION_TOPIC_ID,
  DECLARED_ORPHAN_TOPIC_ID,
  OTHER_AREA_ID,
  PRODUCED_FLAG,
  ROOM_ID,
  SPEC_TOPIC_ID,
  WORLD_ID,
  block,
  flagSet,
  gateFindings,
  mentions,
  problemsMention,
  variant,
  variantRoomCards,
} from '../fixtures/variantText';

async function contentIdsFor(when: unknown): Promise<readonly Finding[]> {
  const { validateCards } = await loadValidation();
  const cards = variantRoomCards({
    description: block([variant(when)]),
  });
  const before = JSON.stringify(cards);
  const findings = gateFindings(validateCards(cards), 'content-ids');
  expect(JSON.stringify(cards), 'validation must not mutate the cards').toBe(
    before,
  );
  return findings;
}

async function bootFor(when: unknown): Promise<readonly ContentProblem[]> {
  const validate = await loadValidator();
  const entry = variant(when);
  const description = block([entry]);
  const bundle = bundleOf(variantRoomCards({ description }));
  return validate(bundle, LOCAL_FIXTURE_COVERAGE_TOPIC_IDS);
}

function expectIdsFinding(findings: readonly Finding[], token: string): void {
  expect(
    mentions(findings, token).length,
    `a content-ids finding must name '${token}' (${findingText(findings)})`,
  ).toBeGreaterThan(0);
}

function expectNoIdsFinding(findings: readonly Finding[], token: string): void {
  expect(
    mentions(findings, token),
    `no content-ids finding may name '${token}'`,
  ).toEqual([]);
}

async function expectGateAndBoot(when: unknown, token: string): Promise<void> {
  expectIdsFinding(await contentIdsFor(when), token);
  const problems = problemsMention(await bootFor(when), token);
  expect(
    problems.length,
    `boot must reject the same unresolved reference '${token}'`,
  ).toBeGreaterThan(0);
}

describe('variant condition validation (conditional-text.md §Validation)', () => {
  it('CT-SEL-13: non-array or empty all/any of and a non-record not.of are rejected; well-formed nesting resolves', async () => {
    const malformed: readonly unknown[] = [
      { kind: 'all', of: 42 },
      { kind: 'any', of: [] },
      { kind: 'all', of: [] },
      { kind: 'not', of: [flagSet()] },
    ];
    for (const when of malformed) {
      expectIdsFinding(await contentIdsFor(when), ROOM_ID);
    }
    const valid = {
      kind: 'all',
      of: [flagSet(), { kind: 'not', of: flagSet() }],
    };
    expectNoIdsFinding(await contentIdsFor(valid), ROOM_ID);
  });

  it('CT-VAL-13: an unknown when kind is one content-ids finding at authoring and rejected at boot', async () => {
    await expectGateAndBoot({ kind: 'frobnicate-variant' }, 'frobnicate');
  });

  it('CT-VAL-14: flag-set with an empty flag is rejected; a produced flag resolves', async () => {
    expectIdsFinding(
      await contentIdsFor({ kind: 'flag-set', flag: '' }),
      ROOM_ID,
    );
    expectNoIdsFinding(await contentIdsFor(flagSet()), ROOM_ID);
  });

  it('CT-VAL-15: has-item naming no declared item is a content-ids finding and rejected at boot', async () => {
    await expectGateAndBoot(
      { kind: 'has-item', itemId: 'item-missing-variant' },
      'item-missing-variant',
    );
  });

  it('CT-VAL-16: visited-room naming no declared room is a content-ids finding and rejected at boot', async () => {
    await expectGateAndBoot(
      { kind: 'visited-room', roomId: 'room-missing-variant' },
      'room-missing-variant',
    );
  });

  it('CT-VAL-17: in-room naming no declared room is a content-ids finding and rejected at boot', async () => {
    await expectGateAndBoot(
      { kind: 'in-room', roomId: 'room-missing-variant' },
      'room-missing-variant',
    );
  });

  it('CT-VAL-18: in-area naming no declared world is a content-ids finding and rejected at boot', async () => {
    await expectGateAndBoot(
      { kind: 'in-area', worldId: 'world-missing-variant', areaId: AREA_ID },
      'world-missing-variant',
    );
  });

  it('CT-VAL-19: in-area with an area declared under a different world is a finding and rejected at boot', async () => {
    const when = {
      kind: 'in-area',
      worldId: WORLD_ID,
      areaId: OTHER_AREA_ID,
    };
    expectIdsFinding(await contentIdsFor(when), OTHER_AREA_ID);
    const problems = problemsMention(await bootFor(when), OTHER_AREA_ID);
    expect(problems.length).toBeGreaterThan(0);
  });

  it('CT-VAL-20: topic-complete naming no declared spec topic is a content-ids finding and rejected at boot', async () => {
    await expectGateAndBoot(
      { kind: 'topic-complete', topicId: 'topic-missing-variant' },
      'topic-missing-variant',
    );
  });

  it('CT-VAL-21: a declared spec topic referenced by no room or area resolves at authoring and boot', async () => {
    expectIdsFinding(
      await contentIdsFor({
        kind: 'topic-complete',
        topicId: 'topic-missing-variant',
      }),
      'topic-missing-variant',
    );
    const when = { kind: 'topic-complete', topicId: DECLARED_ORPHAN_TOPIC_ID };
    expectNoIdsFinding(await contentIdsFor(when), DECLARED_ORPHAN_TOPIC_ID);
    expect(
      problemsMention(await bootFor(when), DECLARED_ORPHAN_TOPIC_ID),
    ).toEqual([]);
  });

  it('CT-VAL-22: npc-knows naming no declared actor is a content-ids finding and rejected at boot', async () => {
    await expectGateAndBoot(
      {
        kind: 'npc-knows',
        actorId: 'npc-missing-variant',
        topicId: SPEC_TOPIC_ID,
      },
      'npc-missing-variant',
    );
  });

  it('CT-VAL-23: npc-knows with a declared spec topic resolves; an undeclared actor does not', async () => {
    expectIdsFinding(
      await contentIdsFor({
        kind: 'npc-knows',
        actorId: 'npc-missing-variant',
        topicId: SPEC_TOPIC_ID,
      }),
      'npc-missing-variant',
    );
    const when = {
      kind: 'npc-knows',
      actorId: ACTOR_ID,
      topicId: SPEC_TOPIC_ID,
    };
    expectNoIdsFinding(await contentIdsFor(when), SPEC_TOPIC_ID);
  });

  it('CT-VAL-24: npc-knows with a declared conversation topic resolves; an empty topicId does not', async () => {
    expectIdsFinding(
      await contentIdsFor({
        kind: 'npc-knows',
        actorId: ACTOR_ID,
        topicId: '',
      }),
      ROOM_ID,
    );
    const when = {
      kind: 'npc-knows',
      actorId: ACTOR_ID,
      topicId: CONVERSATION_TOPIC_ID,
    };
    expectNoIdsFinding(await contentIdsFor(when), CONVERSATION_TOPIC_ID);
  });

  it('CT-VAL-25: actor-state naming no declared actor is a content-ids finding and rejected at boot', async () => {
    await expectGateAndBoot(
      {
        kind: 'actor-state',
        actorId: 'npc-missing-variant',
        stateId: 'actorstate-ready',
      },
      'npc-missing-variant',
    );
  });

  it('CT-VAL-26: actor-state with an undeclared state is a finding; a declared state resolves regardless of actor', async () => {
    expectIdsFinding(
      await contentIdsFor({
        kind: 'actor-state',
        actorId: ACTOR_ID,
        stateId: 'actorstate-missing-variant',
      }),
      'actorstate-missing-variant',
    );
    const otherActorState = {
      kind: 'actor-state',
      actorId: ACTOR_ID,
      stateId: 'actorstate-other',
    };
    expectNoIdsFinding(
      await contentIdsFor(otherActorState),
      'actorstate-other',
    );
  });

  it('CT-VAL-27: in-node naming no declared actor or node is a content-ids finding per subcase and rejected at boot', async () => {
    await expectGateAndBoot(
      { kind: 'in-node', actorId: 'npc-missing-variant', nodeId: 'node-alpha' },
      'npc-missing-variant',
    );
    await expectGateAndBoot(
      { kind: 'in-node', actorId: ACTOR_ID, nodeId: 'node-missing-variant' },
      'node-missing-variant',
    );
  });

  it('CT-VAL-28: puzzle-solved naming no declared puzzle is a content-ids finding and rejected at boot', async () => {
    await expectGateAndBoot(
      { kind: 'puzzle-solved', puzzleId: 'puzzle-missing-variant' },
      'puzzle-missing-variant',
    );
  });

  it('CT-VAL-29: quiz-passed naming no declared quiz is a content-ids finding and rejected at boot', async () => {
    await expectGateAndBoot(
      { kind: 'quiz-passed', quizId: 'quiz-missing-variant' },
      'quiz-missing-variant',
    );
  });

  it('CT-VAL-30: counter-at-least accepts a finite value with an unchecked key and rejects non-finite values', async () => {
    const finite = {
      kind: 'counter-at-least',
      key: 'counter-alpha',
      value: 2,
    };
    expectNoIdsFinding(await contentIdsFor(finite), ROOM_ID);
    for (const value of [Infinity, NaN]) {
      expectIdsFinding(
        await contentIdsFor({
          kind: 'counter-at-least',
          key: 'counter-alpha',
          value,
        }),
        ROOM_ID,
      );
    }
  });

  it('CT-VAL-31: counter-at-least with an empty key is rejected; a non-empty key resolves', async () => {
    expectIdsFinding(
      await contentIdsFor({ kind: 'counter-at-least', key: '', value: 1 }),
      ROOM_ID,
    );
    expectNoIdsFinding(
      await contentIdsFor({
        kind: 'counter-at-least',
        key: 'counter-alpha',
        value: 1,
      }),
      ROOM_ID,
    );
  });

  it('CT-VAL-32: extra keys inside a variant when object are a finding; the kind fields alone resolve', async () => {
    const findings = await contentIdsFor({
      kind: 'flag-set',
      flag: PRODUCED_FLAG,
      bogus: true,
    });
    expect(
      mentions(findings, ROOM_ID).length,
      'extra when keys must be reported, not silently ignored',
    ).toBeGreaterThan(0);
    expect(
      findingText(findings),
      'the finding must name the offending extra key or its kind',
    ).toMatch(/bogus|extra|unexpected|flag-set/iu);
    expectNoIdsFinding(await contentIdsFor(flagSet()), ROOM_ID);
  });
});
