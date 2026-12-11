// Expansion red tests for the quest-content gate (slice
// quest-content-gate F0 revision B): PIN 4 glue completeness, QG-70 (menu
// close) and QG-71 (first-step movement). Severities are the proposed reading
// pending user decision (warning at every status). Assertions pin step and
// room tokens only. Harness: tests/fixtures/questContentGate.ts.
import { describe, expect, it } from 'vitest';
import {
  addRoom,
  addTopic,
  bayRoom,
  entriesOf,
  expectNoTokens,
  expectTokens,
  findingsWithQuest,
  findingsWithTokens,
  modifiedQuest,
  recordAt,
  sequenceFindings,
  stepRecord,
  groupedStepRecord,
  chainRecord,
  groupRecord,
  topicRecord,
  withOutline,
  type Data,
  type Mutate,
} from '../fixtures/questContentGate';

const menuTopic: Mutate = (c) => {
  addTopic(c, topicRecord('topic-menu70'));
};
const arriveStep = (): Data =>
  withOutline(
    stepRecord('step-arrive70', '{"items":["item-register-cache"]}'),
    'Arrive for the opening beat.',
  );
function typedStep(id: string, outline: string): Data {
  return withOutline(
    stepRecord(id, '{"items":["item-register-cache"]}'),
    outline,
  );
}
function menuStep(outline: string): Data {
  return withOutline(
    stepRecord('step-menu70', '{"topics":["topic-menu70"]}'),
    outline,
  );
}

describe('QG-70 to QG-71 glue completeness (proposed reading pending user decision)', () => {
  it('QG-70: a menu step before a typed successor warns without a closing token and is silent with one', async () => {
    const warned = await sequenceFindings(
      [
        arriveStep(),
        menuStep('Talk about sorting today.'),
        typedStep('step-typed70', 'Take the register cache.'),
      ],
      menuTopic,
      'draft',
    );
    expectTokens(warned, ['step-menu70', 'step-typed70'], 'warning');
    expect(
      findingsWithTokens(warned, ['step-menu70', 'step-typed70'], 'warning'),
    ).toHaveLength(1);
    for (const outline of [
      'Talk about sorting, then say bye.',
      'Talk about sorting, then say Goodbye.',
      'Talk about sorting, then say BYE.',
    ]) {
      const silent = await sequenceFindings(
        [
          arriveStep(),
          menuStep(outline),
          typedStep('step-typed70', 'Take the register cache.'),
        ],
        menuTopic,
        'draft',
      );
      expectNoTokens(silent, ['step-menu70', 'step-typed70'], 'warning');
    }
    for (const outline of [
      'Examine the register cache.',
      'Go south through the door.',
      'South through the door.',
      'Type the command now.',
      'Read the notice on the desk.',
    ]) {
      const f = await sequenceFindings(
        [
          arriveStep(),
          menuStep('Talk about sorting today.'),
          typedStep('step-typed70', outline),
        ],
        menuTopic,
        'draft',
      );
      expectTokens(f, ['step-menu70', 'step-typed70'], 'warning');
    }
    const menuContinuation = await sequenceFindings(
      [
        arriveStep(),
        menuStep('Talk about sorting today.'),
        withOutline(
          stepRecord('step-next70', '{"topics":["topic-menu70"]}'),
          'Take the next menu line.',
        ),
      ],
      menuTopic,
      'draft',
    );
    expectNoTokens(menuContinuation, ['step-menu70', 'step-next70'], 'warning');
    const nonTyped = await sequenceFindings(
      [
        arriveStep(),
        menuStep('Talk about sorting today.'),
        typedStep('step-next70', 'Sort the samples by type.'),
      ],
      menuTopic,
      'draft',
    );
    expectNoTokens(nonTyped, ['step-menu70', 'step-next70'], 'warning');
    const nodeMenu = await sequenceFindings(
      [
        arriveStep(),
        withOutline(
          stepRecord('step-menu70', '{"nodes":["node-data-types"]}'),
          'Talk in the node today.',
        ),
        typedStep('step-typed70', 'Take the register cache.'),
      ],
      menuTopic,
      'reviewed',
    );
    expectTokens(nodeMenu, ['step-menu70', 'step-typed70'], 'warning');
    const structuralOnly = await sequenceFindings(
      [
        arriveStep(),
        withOutline(
          stepRecord('step-plain70', '{"items":["item-register-cache"]}'),
          'Choose a menu line in words.',
        ),
        typedStep('step-typed70', 'Take the register cache.'),
      ],
      menuTopic,
      'draft',
    );
    expectNoTokens(structuralOnly, ['step-plain70', 'step-typed70'], 'warning');
    const absentSuccessor = await sequenceFindings(
      [arriveStep(), menuStep('Talk about sorting today.')],
      menuTopic,
      'draft',
    );
    expect(
      findingsWithTokens(absentSuccessor, ['step-menu70'], 'warning'),
    ).toEqual([]);
  });
  it('QG-70: structural successors cover same-chain, group-to-single-entry and exclude siblings and group entries', async () => {
    const groupMenu = (outline: string): Data =>
      withOutline(
        groupedStepRecord('step-gmenu70', '{"topics":["topic-menu70"]}'),
        outline,
      );
    const dummyChain = chainRecord(
      'chain-dummy70',
      groupedStepRecord('step-gdummy70', '{"items":["item-register-cache"]}'),
    );
    const groupedTyped = withOutline(
      groupedStepRecord('step-gtyped70', '{"items":["item-register-cache"]}'),
      'Take the register cache.',
    );
    const sameChainWarn = chainRecord('chain-one70', [
      groupMenu('Talk in the chain today.'),
      groupedTyped,
    ]);
    const sameChainGroup = groupRecord('group-70', [sameChainWarn, dummyChain]);
    const sameChain = await sequenceFindings(
      [arriveStep(), sameChainGroup],
      menuTopic,
      'draft',
    );
    expect(
      findingsWithTokens(
        sameChain,
        ['step-gmenu70', 'step-gtyped70'],
        'warning',
      ),
    ).not.toEqual([]);
    const lastChainWarn = chainRecord(
      'chain-one70',
      groupMenu('Talk here today.'),
    );
    const lastGroupWarn = groupRecord('group-70', [lastChainWarn, dummyChain]);
    const afterStep = typedStep('step-after70', 'Take the register cache.');
    const lastInGroupWarn = await sequenceFindings(
      [arriveStep(), lastGroupWarn, afterStep],
      menuTopic,
      'draft',
    );
    expectTokens(lastInGroupWarn, ['step-gmenu70', 'step-after70'], 'warning');
    const lastChainSilent = chainRecord(
      'chain-one70',
      groupMenu('Talk here, then say bye.'),
    );
    const lastGroupSilent = groupRecord('group-70', [
      lastChainSilent,
      dummyChain,
    ]);
    const lastInGroupSilent = await sequenceFindings(
      [arriveStep(), lastGroupSilent, afterStep],
      menuTopic,
      'draft',
    );
    expectNoTokens(
      lastInGroupSilent,
      ['step-gmenu70', 'step-after70'],
      'warning',
    );
    const siblingTyped = withOutline(
      groupedStepRecord('step-sib70', '{"items":["item-register-cache"]}'),
      'Take the register cache.',
    );
    const siblingChain = chainRecord('chain-two70', siblingTyped);
    const menuChainAlone = chainRecord(
      'chain-one70',
      groupMenu('Talk here today.'),
    );
    const siblingGroup = groupRecord('group-70', [
      menuChainAlone,
      siblingChain,
    ]);
    const siblings = await sequenceFindings(
      [arriveStep(), siblingGroup],
      menuTopic,
      'draft',
    );
    expectNoTokens(siblings, ['step-gmenu70', 'step-sib70'], 'warning');
    const firstGrouped = withOutline(
      groupedStepRecord('step-gfirst70', '{"items":["item-register-cache"]}'),
      'Take the register cache.',
    );
    const firstChain = chainRecord('chain-next70a', firstGrouped);
    const secondChain = chainRecord(
      'chain-next70b',
      groupedStepRecord('step-gsecond70', '{"items":["item-register-cache"]}'),
    );
    const nextGroup = groupRecord('group-next70', [firstChain, secondChain]);
    const groupSuccessor = await sequenceFindings(
      [arriveStep(), menuStep('Talk about sorting today.'), nextGroup],
      menuTopic,
      'draft',
    );
    expectNoTokens(groupSuccessor, ['step-menu70', 'step-gfirst70'], 'warning');
  });
  it('QG-71: a first step with no movement account warns naming the step and its effective room', async () => {
    const firstOutline = (outline: string): Data =>
      modifiedQuest((q) => {
        recordAt(entriesOf(q), 0)['outline'] = outline;
      });
    const warned = await findingsWithQuest(
      firstOutline('Sort the samples in the hall.'),
      'draft',
    );
    expect(
      findingsWithTokens(warned, ['step-start', 'room-binary-hall'], 'warning'),
    ).not.toEqual([]);
    const ownTitleOnly = await findingsWithQuest(
      firstOutline('In Binary Hall, sort the samples.'),
      'reviewed',
    );
    expectTokens(ownTitleOnly, ['step-start', 'room-binary-hall'], 'warning');
    const silentOutlines: readonly string[] = [
      'Go south into the hall and sort the samples.',
      'Walk to the desk and sort the samples.',
      'Arrive at the desk and sort the samples.',
    ];
    for (const outline of silentOutlines) {
      const f = await findingsWithQuest(firstOutline(outline), 'draft');
      expectNoTokens(f, ['step-start', 'room-binary-hall'], 'warning');
    }
    const bay = bayRoom();
    bay['title'] = 'The Lesson Bay';
    const otherTitle = modifiedQuest((q) => {
      recordAt(entriesOf(q), 0)['outline'] =
        'Lesson Bay was the way in; sort the samples.';
    });
    const otherTitleFindings = await findingsWithQuest(
      otherTitle,
      'draft',
      (c) => {
        addRoom(c, bay);
      },
    );
    expectNoTokens(
      otherTitleFindings,
      ['step-start', 'room-binary-hall'],
      'warning',
    );
  });
});
