// Expansion red tests for the quest-content gate (slice
// quest-content-gate F0 revision B): PIN 1 silent blocked paths, QG-61 to
// QG-63. Severities are the proposed reading pending user decision (PIN 1
// warning at draft, error at reviewed/approved). Assertions pin gate, level
// and row tokens only, never exact prose. Harness:
// tests/fixtures/questContentGate.ts.
import { describe, expect, it } from 'vitest';
import {
  ROOMS_PATH,
  bayRoom,
  collectionOf,
  expectNoTokens,
  expectTokens,
  findingsWithTokens,
  findingsWithQuest,
  flagSetCondition,
  itemRecord,
  parseRecords,
  puzzleRecord,
  recordAt,
  setFlagEffect,
  stepRecord,
  sequenceFindings,
  sequenceQuest,
  targetedPutRow,
  withOutline,
  addItem,
  addPuzzle,
  addRoom,
  type Data,
  type Mutate,
} from '../fixtures/questContentGate';

const HELD = 'pin-held61';
const DECLARING = 'item-pin61';
const TARGET = 'item-register-cache';
const ROOM = 'room-binary-hall';
const TOKENS = [DECLARING, TARGET, ROOM] as const;

function useRow(requires: readonly string[], room?: string): string {
  const roomPart = room === undefined ? '' : `"roomId":"${room}",`;
  return `{"targetId":"${TARGET}",${roomPart}"requires":${JSON.stringify(requires)},"effects":[${setFlagEffect('pin-done61')}]}`;
}
function declaringItem(useText: string, row: string): Data {
  return itemRecord(DECLARING, `,"useText":${useText},"targetedUses":[${row}]`);
}
const producerStep = (): Data =>
  withOutline(
    stepRecord('step-pinprod61', '{"puzzles":["puzzle-producer61"]}'),
    'Arrive for the producer beat.',
  );
const candidateStep = (itemId = DECLARING): Data =>
  stepRecord('step-pincand61', `{"items":["${itemId}"]}`);
function heldMutate(useText: string, row: string): Mutate {
  return (c) => {
    addItem(c, declaringItem(useText, row));
    addPuzzle(c, puzzleRecord('puzzle-producer61', '', setFlagEffect(HELD)));
  };
}
const SUCCESS_ONLY = '{"success":"It works."}';
const BLOCKED_STRING = '{"success":"It works.","blocked":"Not yet."}';

describe('QG-61 to QG-63 silent blocked paths (proposed reading pending user decision)', () => {
  it('QG-61: gated success-only row warns at draft and errors at reviewed and approved', async () => {
    const row = useRow([HELD], ROOM);
    const steps = [producerStep(), candidateStep()];
    for (const status of ['draft', 'reviewed', 'approved'] as const) {
      const f = await findingsWithQuest(
        sequenceQuest(steps),
        status,
        heldMutate(SUCCESS_ONLY, row),
      );
      expect(
        findingsWithTokens(f, TOKENS, status === 'draft' ? 'warning' : 'error'),
      ).not.toEqual([]);
    }
    const blank = await sequenceFindings(
      steps,
      heldMutate('{"success":"It works.","blocked":"   "}', row),
      'reviewed',
    );
    expectTokens(blank, TOKENS, 'error');
    const clean = await sequenceFindings(
      steps,
      heldMutate(BLOCKED_STRING, row),
      'reviewed',
    );
    expectNoTokens(clean, TOKENS);
  });
  it('QG-62: blocked reachability follows the variant-block predicate', async () => {
    const cleanBlocks: readonly string[] = [
      BLOCKED_STRING,
      '{"success":"It works.","blocked":{"default":"Not yet.","variants":[]}}',
      `{"success":"It works.","blocked":{"default":" ","variants":[{"when":${flagSetCondition(HELD)},"text":"Not yet in variant."}]}}`,
    ];
    const steps = [producerStep(), candidateStep()];
    for (const useText of cleanBlocks) {
      const f = await sequenceFindings(
        steps,
        heldMutate(useText, useRow([HELD], ROOM)),
        'reviewed',
      );
      expect(findingsWithTokens(f, TOKENS)).toEqual([]);
    }
    const findingBlocks: readonly string[] = [
      SUCCESS_ONLY,
      '{"success":"It works.","blocked":""}',
      `{"success":"It works.","blocked":{"default":" ","variants":[{"when":${flagSetCondition(HELD)},"text":"  "},{"when":${flagSetCondition(HELD)},"text":""}]}}`,
      '{"success":"It works.","blocked":{"default":"Not yet."}}',
      `{"success":"It works.","blocked":{"variants":[{"when":${flagSetCondition(HELD)},"text":" "}]}}`,
      `{"success":"It works.","blocked":{"default":42,"variants":[{"when":${flagSetCondition(HELD)},"text":""}]}}`,
    ];
    for (const useText of findingBlocks) {
      const f = await sequenceFindings(
        steps,
        heldMutate(useText, useRow([HELD], ROOM)),
        'reviewed',
      );
      expectTokens(f, TOKENS, 'error');
    }
  });
  it('QG-63: empty requires, no candidate and targetedPuts rows stay silent', async () => {
    const steps = [producerStep(), candidateStep()];
    const emptyRequires = await sequenceFindings(
      steps,
      heldMutate(SUCCESS_ONLY, useRow([], ROOM)),
      'reviewed',
    );
    expectNoTokens(emptyRequires, TOKENS);
    expect(findingsWithTokens(emptyRequires, TOKENS)).toEqual([]);
    const absentRequires = await sequenceFindings(
      steps,
      (c) => {
        heldMutate(SUCCESS_ONLY, useRow([HELD], ROOM))(c);
        const item = recordAt(collectionOf(c, ROOMS_PATH, 'items'), 1);
        item['targetedUses'] = parseRecords(
          `[{"targetId":"${TARGET}","roomId":"${ROOM}","effects":[${setFlagEffect('pin-done61')}]}]`,
        );
      },
      'reviewed',
    );
    expectNoTokens(absentRequires, TOKENS);
    const roomMismatch = await sequenceFindings(
      steps,
      (c) => {
        heldMutate(SUCCESS_ONLY, useRow([HELD], 'room-sort-bay'))(c);
        addRoom(c, bayRoom());
      },
      'reviewed',
    );
    expectNoTokens(roomMismatch, [DECLARING, TARGET, 'room-sort-bay']);
    const neverRefed = await sequenceFindings(
      [producerStep(), candidateStep(TARGET)],
      heldMutate(SUCCESS_ONLY, useRow([HELD], ROOM)),
      'reviewed',
    );
    expectNoTokens(neverRefed, TOKENS);
    const roomlessSteps = [
      producerStep(),
      candidateStep(),
      stepRecord(
        'step-pinbay61',
        `{"items":["${DECLARING}"]}`,
        'startingPoint',
        ',"room":"room-sort-bay"',
      ),
    ];
    const roomless = await sequenceFindings(
      roomlessSteps,
      (c) => {
        heldMutate(SUCCESS_ONLY, useRow([HELD]))(c);
        addRoom(c, bayRoom());
      },
      'reviewed',
    );
    expectNoTokens(roomless, [DECLARING, TARGET]);
    const putRow = targetedPutRow('item-put61', ROOM, [
      setFlagEffect('put-done61'),
    ]);
    const putMutate: Mutate = (c) => {
      addItem(
        c,
        itemRecord(
          DECLARING,
          `,"useText":${SUCCESS_ONLY},"targetedPuts":[${putRow}]`,
        ),
      );
      addItem(c, itemRecord('item-put61'));
    };
    const putFindings = await sequenceFindings(
      [producerStep(), candidateStep('item-put61')],
      putMutate,
      'reviewed',
    );
    expectNoTokens(putFindings, [DECLARING, 'item-put61', ROOM]);
    const sceneryMutate: Mutate = (c) => {
      recordAt(collectionOf(c, ROOMS_PATH, 'rooms'), 0)['scenery'] =
        parseRecords(
          `[{"id":"scenery-pin63","aliases":["pin scenery"],"description":"Plain.","targetedUses":[${useRow([HELD], ROOM)}]}]`,
        );
    };
    const sceneryFindings = await sequenceFindings(
      [
        producerStep(),
        stepRecord('step-pinscen63', '{"scenery":["scenery-pin63"]}'),
      ],
      sceneryMutate,
      'reviewed',
    );
    expectNoTokens(sceneryFindings, ['scenery-pin63', TARGET, ROOM]);
  });
  it('QG-63: PIN 1 and QG-31 can both fire on one gated row', async () => {
    const row = useRow(['pin-never61'], ROOM);
    const mutate: Mutate = (c) => {
      addItem(c, declaringItem(SUCCESS_ONLY, row));
    };
    const steps = [
      withOutline(candidateStep(), 'Arrive for the candidate beat.'),
    ];
    const reviewed = await sequenceFindings(steps, mutate, 'reviewed');
    expect(findingsWithTokens(reviewed, TOKENS, 'error')).not.toEqual([]);
    expectTokens(reviewed, [DECLARING, 'pin-never61'], 'error');
    const draft = await sequenceFindings(steps, mutate, 'draft');
    expectTokens(draft, TOKENS, 'warning');
    expectTokens(draft, [DECLARING, 'pin-never61'], 'error');
  });
});
