// Red tests for roomExitProblems() (feature plan: generated-location-options,
// slice S3). Covers C-GLO-70..76. Cards/bundles are declared in-memory; the
// current-cards guard reads the shipped YAML through the inlined fixture (no
// runtime file system, clock, randomness, network or storage).
import { describe, expect, it } from 'vitest';
import { parseCardSet } from '../../tools/content/schema.ts';
import { bundleOf, sharedFindings } from '../../tools/content/adapt.ts';
import { zone1CardSet } from '../fixtures/zone1';
import {
  LOCAL_FIXTURE_COVERAGE_TOPIC_IDS,
  loadValidator,
  makeBundle,
  makeRoom,
  problemMessages,
  withRooms,
} from '../fixtures/content';
import type {
  ParsedCardSet,
  ValidationOptions,
} from '../../tools/content/contracts.ts';

const SHAPE_GATE = 'shape';
const NO_OPTIONS: ValidationOptions = {};

function roomCard(
  exit: Record<string, unknown>,
  roomOverrides: Record<string, unknown> = {},
): ParsedCardSet {
  return {
    cards: [
      {
        path: 'test-area/rooms.yaml',
        data: {
          kind: 'area',
          areaId: 'test-area',
          definition: {
            id: 'area-test',
            worldId: 'world-test',
            name: 'Test',
            startRoomId: 'room-a',
            lives: 3,
          },
          worlds: [
            {
              id: 'world-test',
              name: 'Test',
              areaIds: ['area-test'],
              startAreaId: 'area-test',
              lives: 3,
            },
          ],
          rooms: [
            {
              id: 'room-a',
              title: 'Room A',
              description: 'A plain room.',
              exits: [exit],
              ...roomOverrides,
            },
            {
              id: 'room-b',
              title: 'Room B',
              description: 'Another room.',
              exits: [],
            },
          ],
        },
      },
    ],
  };
}

function shapeFindings(cards: ParsedCardSet): readonly string[] {
  return sharedFindings(cards, NO_OPTIONS)
    .filter((finding) => finding.gate === SHAPE_GATE)
    .map((finding) => finding.message);
}

function hasShapeFinding(cards: ParsedCardSet): boolean {
  return shapeFindings(cards).some((message) =>
    message.toLowerCase().includes('statetext'),
  );
}

async function loadRoomExitProblems(): Promise<
  (rooms: readonly unknown[]) => readonly string[]
> {
  const module =
    (await import('../../src/content/validateContent.ts')) as Record<
      string,
      unknown
    >;
  expect(
    typeof module['roomExitProblems'],
    'roomExitProblems must be exported from src/content/validateContent.ts (feature plan: generated-location-options, S3)',
  ).toBe('function');
  return module['roomExitProblems'] as (
    rooms: readonly unknown[],
  ) => readonly string[];
}

describe('C-GLO-70..76 roomExitProblems() (feature plan S3, content-toolchain.md §4)', () => {
  it('C-GLO-70: invalid stateText key is reported as a shape finding (no new gate id)', () => {
    const cards = roomCard({
      direction: 'north',
      targetRoomId: 'room-b',
      preconditions: [],
      stateText: { locked: 'The gate is locked.' },
    });

    const findings = sharedFindings(cards, NO_OPTIONS).filter((finding) =>
      finding.message.toLowerCase().includes('statetext'),
    );

    expect(findings.length).toBeGreaterThan(0);
    expect(findings.every((finding) => finding.gate === SHAPE_GATE)).toBe(true);
    expect(findings.some((finding) => finding.message.includes('locked'))).toBe(
      true,
    );
  });

  it('C-GLO-70: empty string stateText value is reported as a shape finding', () => {
    const cards = roomCard({
      direction: 'north',
      targetRoomId: 'room-b',
      preconditions: [],
      stateText: { open: '' },
    });

    expect(hasShapeFinding(cards)).toBe(true);
    expect(
      sharedFindings(cards, NO_OPTIONS)
        .filter((finding) =>
          finding.message.toLowerCase().includes('statetext'),
        )
        .every((finding) => finding.gate === SHAPE_GATE),
    ).toBe(true);
  });

  it('C-GLO-70: non-string stateText value is reported as a shape finding', () => {
    const cards = roomCard({
      direction: 'north',
      targetRoomId: 'room-b',
      preconditions: [],
      stateText: { open: 42 },
    });

    expect(hasShapeFinding(cards)).toBe(true);
  });

  it('C-GLO-71: italic direction token in description with no declared exit is reported as a shape finding', () => {
    const cards = roomCard(
      { direction: 'south', targetRoomId: 'room-b', preconditions: [] },
      {
        description: 'A hall with a passage *north* that is not declared.',
      },
    );

    const findings = sharedFindings(cards, NO_OPTIONS).filter(
      (finding) =>
        finding.gate === SHAPE_GATE &&
        finding.message.toLowerCase().includes('north'),
    );

    expect(findings.length).toBeGreaterThan(0);
    expect(findings[0]?.gate).toBe(SHAPE_GATE);
  });

  it('regression (C-GLO-71/73): bold **direction** is not matched as an undeclared italic direction token', async () => {
    const roomExitProblems = await loadRoomExitProblems();
    const problems = roomExitProblems([
      {
        id: 'room-a',
        description: 'A hall with a passage **north** that is not declared.',
        exits: [
          { direction: 'south', targetRoomId: 'room-b', preconditions: [] },
        ],
      },
    ]);

    expect(problems).toEqual([]);
  });

  it('C-GLO-72: italic-direction check passes on the current cards (no false positive)', async () => {
    const roomExitProblems = await loadRoomExitProblems();
    const parsed = parseCardSet(zone1CardSet());
    expect(parsed.findings, 'shipped cards must parse cleanly').toEqual([]);

    const rooms = Object.values(parsed.parsed).flatMap((card) => {
      const value = card['rooms'];
      return Array.isArray(value) ? (value as readonly unknown[]) : [];
    });

    const problems = roomExitProblems(rooms);
    const italicProblems = problems.filter((problem) =>
      /italic|direction/u.test(problem.toLowerCase()),
    );

    expect(italicProblems).toEqual([]);
  });

  it.each([
    {
      name: 'C-GLO-73: italic non-direction word does not fire (only recognised directions)',
      room: {
        id: 'room-a',
        description: 'A hall with a *glowing* rune on the wall.',
        exits: [
          { direction: 'south', targetRoomId: 'room-b', preconditions: [] },
        ],
      },
    },
    {
      name: 'C-GLO-73: italic direction that IS declared as an exit does not fire',
      room: {
        id: 'room-a',
        description: 'A hall with a passage *north*.',
        exits: [
          { direction: 'north', targetRoomId: 'room-b', preconditions: [] },
        ],
      },
    },
    {
      name: 'C-GLO-73: authored note text in a non-direction italic does not create a false positive',
      room: {
        id: 'room-a',
        description: 'A hall with *important note* text and a *south* exit.',
        exits: [
          { direction: 'south', targetRoomId: 'room-b', preconditions: [] },
        ],
      },
    },
  ])('$name', async ({ room }) => {
    const roomExitProblems = await loadRoomExitProblems();
    const problems = roomExitProblems([room]);

    expect(problems).toEqual([]);
  });

  it('C-GLO-74: blockedText remains separate from stateText (no stateText-key/value problem)', async () => {
    const roomExitProblems = await loadRoomExitProblems();
    const problems = roomExitProblems([
      {
        id: 'room-a',
        description: 'A plain room.',
        exits: [
          {
            direction: 'north',
            targetRoomId: 'room-b',
            preconditions: [],
            blockedText: 'The gate is shut tight.',
          },
        ],
      },
    ]);

    const stateTextProblems = problems.filter((problem) =>
      problem.toLowerCase().includes('statetext'),
    );
    expect(stateTextProblems).toEqual([]);
  });

  it('C-GLO-75: runs at boot against the generated bundle (validateContent reports the problem)', async () => {
    const validate = await loadValidator();
    const bundle = withRooms(makeBundle(), [
      makeRoom({
        id: 'room-stub-start',
        description: 'A room with a passage *north* that is not declared.',
        exits: [
          {
            direction: 'south',
            targetRoomId: 'room-stub-north',
            preconditions: [],
          },
        ],
      }),
      makeRoom({
        id: 'room-stub-north',
        description: 'North room.',
        exits: [],
      }),
    ]);

    const problems = validate(bundle, LOCAL_FIXTURE_COVERAGE_TOPIC_IDS);
    const matching = problemMessages(problems).filter((problem) =>
      problem.toLowerCase().includes('north'),
    );

    expect(matching.length).toBeGreaterThan(0);
  });

  it('regression (C-GLO-70): boot path reports non-string stateText value preserved by adapt', async () => {
    const validate = await loadValidator();
    const cards = roomCard({
      direction: 'north',
      targetRoomId: 'room-b',
      preconditions: [],
      stateText: { open: 42 },
    });
    const bundle = bundleOf(cards);

    const problems = validate(bundle, LOCAL_FIXTURE_COVERAGE_TOPIC_IDS);
    const matching = problemMessages(problems).filter((problem) =>
      problem.toLowerCase().includes('statetext'),
    );

    expect(matching.length).toBeGreaterThan(0);
    expect(matching.some((problem) => problem.includes("'open'"))).toBe(true);
  });

  it('C-GLO-75: runs at authoring time through the shared findings adapter (sharedFindings reports the problem)', () => {
    const cards = roomCard(
      { direction: 'south', targetRoomId: 'room-b', preconditions: [] },
      { description: 'A hall with a passage *north* that is not declared.' },
    );

    const findings = sharedFindings(cards, NO_OPTIONS);
    const matching = findings.filter((finding) =>
      finding.message.toLowerCase().includes('north'),
    );

    expect(matching.length).toBeGreaterThan(0);
    expect(matching.some((finding) => finding.gate === SHAPE_GATE)).toBe(true);
  });

  it('C-GLO-76: roomExitProblems findings carry the shape gate and no new gate ID is introduced', async () => {
    const cards = roomCard({
      direction: 'north',
      targetRoomId: 'room-b',
      preconditions: [],
      stateText: { locked: 'nope' },
    });

    const findings = sharedFindings(cards, NO_OPTIONS).filter((finding) =>
      finding.message.toLowerCase().includes('statetext'),
    );

    expect(findings.length).toBeGreaterThan(0);
    for (const finding of findings) {
      expect(finding.gate).toBe(SHAPE_GATE);
    }

    // The ten gate IDs are the public contract (quests.md §9 tenth gate,
    // `quest-content`); `shape` is the existing finding label used by shape
    // checks, not a new gate ID.
    const { GATE_IDS } = await import('../../tools/content/validate.ts');
    const ids = [...GATE_IDS];
    expect(ids).toHaveLength(10);
    expect(ids).toContain('quest-content');
    expect(ids).not.toContain('room-exit');
    expect(ids).not.toContain('roomExit');
    expect(ids).not.toContain('exit-shape');
  });
});
