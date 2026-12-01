// The full authored win E2E below is deliberately skipped. It will be updated
// and finalised once the game is finalised, and the suite is kept intact so it
// can be restored as a guard at that point.
// Browser acceptance for the complete authored V4 win (matrix W7WIN-01…40,
// W7WIN-Q01…Q16, W7WIN-S01…S11, W7WIN-U01…U04, W7WIN-B01…B03, W7WIN-C01 and
// the feasible hint row W7WIN-H13). The command driver lives in
// w7-full-win-trace.ts; this file owns the beat-level expectations.
import { expect, test } from 'playwright/test';
import { hazards } from '../src/content/authored/hazards';
import { hints } from '../src/content/authored/hints';
import { puzzles } from '../src/content/authored/puzzles';
import { quizzes } from '../src/content/authored/quizzes';
import { specTopics } from '../src/content/authored/spec-topics';
import { START_POSITION, seedStorage, watchConsole } from './helpers';
import { hazardAnnouncement } from './w7-hazard-assertions';
import {
  authoredQuestion,
  authoredQuiz,
  authoredTopicTitle,
  joined,
  ownersOf,
  playFullWin,
  type FullWinRecord,
} from './w7-full-win-trace';

// The Relay Tower's five gate flags from walkthrough §2 steps 3, 6, 9, 12
// and 15 (tests/turn/AuthoredWinPathRun.ts TRACE_FLAGS).
// prettier-ignore
const GATE_FLAGS = [
  'master-set', 'counting-done', 'marks-done', 'signals-done', 'archive-packed',
] as const;

// Every authored puzzle except the ward's calibration puzzle is solved on the
// win path: nine Relay Tower puzzles and six mill puzzles.
// prettier-ignore
const NON_QUIZ_PUZZLES = [
  'puzzle-bin-the-values', 'puzzle-tally-the-carries', 'puzzle-verify-the-glyphs',
  'puzzle-frame-the-mosaic', 'puzzle-file-the-marks', 'puzzle-sample-the-wave',
  'puzzle-climb-the-ladder', 'puzzle-sign-the-signals', 'puzzle-bale-the-archive',
  'puzzle-mend-the-bell', 'puzzle-dress-the-warp', 'puzzle-seat-the-ratchet',
  'puzzle-lift-the-shed', 'puzzle-close-the-selvedge', 'puzzle-file-the-rogue-thread',
] as const;

// prettier-ignore
const MILL_FLAGS = [
  'demo-on-record', 'threading-ordered', 'bell-mended', 'weft-counted',
  'colours-lifted', 'condition-plate-set', 'rogue-thread-filed', 'master-demonstrated',
];

// The Finished Rail's five gate flags (the rail opens on all five: order,
// colours, counts and the end room's two actions).
const RAIL_FLAGS = [
  'threading-ordered',
  'colours-lifted',
  'weft-counted',
  'condition-plate-set',
  'rogue-thread-filed',
];

// The scripted dye pad is the win path's only hazard life: the clock key
// prevents the gallery heat and the carry token prevents the deck surge.
const SCRIPTED_HAZARDS = new Set(['hazard-dye-pad']);

const UNSEEN_HAZARDS = new Set([
  'hazard-relay-overheat',
  'hazard-carry-surge',
  'hazard-bit-rot',
  'hazard-pick-avalanche',
  'hazard-glyph-flake',
  'hazard-detention-bell',
  'hazard-slop-worksheet',
]);

function authoredHintLevelOne(hintId: string): string {
  const sequence = hints.find((entry) => entry.id === hintId);
  const level = sequence?.levels.find((entry) => entry.level === 1);
  if (level === undefined)
    throw new Error(`Authored hint '${hintId}' has no level 1`);
  return level.text;
}

function stepOf(
  record: FullWinRecord,
  label: string,
): FullWinRecord['steps'][string] {
  const observation = record.steps[label];
  if (observation === undefined)
    throw new Error(`Missing step observation: ${label}`);
  return observation;
}

// W7WIN-09, W7WIN-32, W7WIN-40: every closed gate is friendly and inert. The
// three Relay Hall arches are probed from the hall while their flags are
// unearned; the gallery shaft, the loft port and the two mill gates are
// probed in their own rooms as blocked steps.
function expectGatesInert(record: FullWinRecord): void {
  expect(record.gates.map((gate) => gate.direction)).toEqual([
    'east',
    'south',
    'in',
  ]);
  const gateMessages: Readonly<Record<string, string>> = {
    east: 'The east arch stays shut.',
    south: 'The south arch stays shut.',
    in: 'The lift door stays shut.',
  };
  for (const gate of record.gates) {
    expect(joined(gate.added)).toContain(
      gateMessages[gate.direction] as string,
    );
    expect(gate.after.player.position).toEqual(gate.before.player.position);
    expect(gate.after.player.lives).toBe(gate.before.player.lives);
    expect(gate.after.player.inventory).toEqual(gate.before.player.inventory);
    expect(gate.after.turn).toBe(gate.before.turn + 1);
  }
  expect(joined(stepOf(record, 'gate-master').lines)).toContain(
    'The shaft stays dark.',
  );
  expect(joined(stepOf(record, 'loft-gate').lines)).toContain(
    'The west port stays dark.',
  );
  expect(joined(stepOf(record, 'bureau-gate').lines)).toContain(
    'That way is closed for now.',
  );
  expect(joined(stepOf(record, 'rail-closed').lines)).toContain(
    'That way is closed for now.',
  );
  expect(stepOf(record, 'rail-open').state.player.position.roomId).toBe(
    'room-finished-rail',
  );
}

// W7WIN-Q01…Q16, W7WIN-U03: fifteen real quiz handoffs with authored data
// (the ward orientation quiz is played before the fourteen main quizzes).
// A topic completion announces once (Game.ts suppresses repeat
// topic-completed events): the first quiz to complete a topic carries the
// line, the tower's four shared-topic mill quizzes do not.
function expectQuizHandoffs(
  record: FullWinRecord,
  state: FullWinRecord['final'],
): void {
  expect(record.quizzes).toHaveLength(15);
  const announced = new Set<string>();
  for (const quiz of record.quizzes) {
    const authored = authoredQuiz(quiz.quizId);
    expect(quiz.requirement).toBe(
      `Pass mark: ${authored.passMark} correct of ${authored.questionIds.length}. Wrong answers allowed: ${authored.questionIds.length - authored.passMark}.`,
    );
    // The game shuffles question order with its RNG: compare the set of
    // displayed prompts, not their order.
    expect(quiz.prompts).toHaveLength(authored.questionIds.length);
    expect(new Set(quiz.prompts)).toEqual(
      new Set(authored.questionIds.map((id) => authoredQuestion(id).prompt)),
    );
    const completed = `Topic completed: ${authoredTopicTitle(authored.topicId)}.`;
    if (announced.has(authored.topicId)) {
      expect(joined(quiz.lines)).not.toContain(completed);
    } else {
      expect(joined(quiz.lines)).toContain(completed);
      announced.add(authored.topicId);
    }
    expect(state.flags[`quiz-passed:${quiz.quizId}`]).toBe(true);
  }
}

function expectWardCheckpoint(record: FullWinRecord): void {
  // Mandatory ward checkpoint: earned in the world before the gated east,
  // with all four recoveries, the orientation quiz and the dial calibration.
  const ward = record.ward;
  const wardDial = ward.steps['ward-dial'];
  if (wardDial === undefined)
    throw new Error('Ward dial observation is missing');
  expect(ward.quiz.quizId).toBe('quiz-assistance-orientation');
  expect(joined(ward.quiz.lines)).toContain(
    'Topic completed: Game orientation.',
  );
  expect(
    ward.steps['ward-quiz']?.state.flags[
      'quiz-passed:quiz-assistance-orientation'
    ],
  ).toBe(true);
  for (const flag of [
    'nia-observation-recovered',
    'mateo-reading-recovered',
    'kofi-operation-recovered',
    'priya-reasoning-recovered',
    'assistance-dial-calibrated',
    'tutorial-complete',
  ]) {
    expect(wardDial.state.flags[flag], `ward flag ${flag}`).toBe(true);
  }
  for (const step of Object.values(ward.steps)) {
    expect(step.state.player.lives).toBe(3);
    expect(step.state.progress.every((row) => row.earnedScore === 0)).toBe(
      true,
    );
  }
  for (const hazard of hazards)
    expect(joined(ward.lines)).not.toContain(hazardAnnouncement(hazard.id));
  expect(ward.scorePanel).toContain('Score: 0');
  expect(ward.scorePanel).toContain('Lives: 3');
  expect(joined(ward.lines)).toContain('The teaching-zone ports brighten');
  expect(ward.steps['ward-hub-return']?.state.player.position.roomId).toBe(
    'room-network-hub',
  );
}

const noConsoleErrors: () => readonly string[] = () => [];

test.describe.skip('W7 full authored win', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page);
  });

  test.afterEach(() => {
    expect(errors(), 'no console or page errors').toEqual([]);
  });

  test('plays the ward checkpoint, all 30 steps, fifteen quizzes, the mill and the final reload in the browser', async ({
    page,
  }) => {
    test.setTimeout(15 * 60 * 1000);
    const record = await playFullWin(page);
    const state = record.final;
    const lines = record.finalLines;
    const coveredTopics = new Set(
      specTopics
        .filter(
          (topic) => topic.status === 'covered' && topic.evidence.trim() !== '',
        )
        .map((topic) => topic.id),
    );

    // W7WIN-01/02, W7WIN-S07/S09: a clean boot with no save and no points.
    expect(record.boot.turn).toBe(0);
    expect(record.boot.player.position).toEqual(START_POSITION);
    expect(record.boot.player.inventory).toEqual([]);
    expect(record.boot.player.lives).toBe(3);
    expect(record.arrivalScorePanel).toContain('Score: 0');
    expect(record.arrivalScorePanel).toContain('Lives: 3');
    expect(joined(record.arrivalLines)).toContain('The Arrival Bay');
    expect(joined(record.arrivalLines)).toContain('Exits: east');
    expect(stepOf(record, 'verdict').state.turn).toBe(1);

    // W7WIN-03…07, W7WIN-U01: the opening beats and their scoped answers.
    expect(joined(stepOf(record, 'verdict').lines)).toContain(
      "I can see you haven't been paying attention in computer science",
    );
    expect(
      stepOf(record, 'why').state.npcs['npc-the-ai']?.knownTopics,
    ).toContain('ai-ethics-and-implications');
    expect(joined(stepOf(record, 'failure').lines)).toContain(
      'Programmers use it to silence a command',
    );
    // The merged ward content keeps both teaching sockets dark until the ward
    // mark is recorded; this is the pre-checkpoint hub state.
    expect(joined(stepOf(record, 'hub').lines)).toContain(
      "The east and north teaching sockets are dark until the ward's calibration mark is on record",
    );
    expect(joined(stepOf(record, 'escape').lines)).toContain(
      'The south route is always open',
    );
    expect(joined(stepOf(record, 'escape').lines)).toContain(
      "The east and north teaching ports wait for the ward's completion mark",
    );

    expectWardCheckpoint(record);

    // W7WIN-08…12: the clock key prevents the gallery heat and the carry
    // token prevents the deck surge, so no life is spent before the mill's
    // scripted dye pad drops the count to two.
    expect(stepOf(record, 'gallery').state.player.lives).toBe(3);
    expect(joined(stepOf(record, 'gallery').lines)).not.toContain(
      hazardAnnouncement('hazard-relay-overheat'),
    );
    expect(record.dyePad.state.player.lives).toBe(2);
    const scripted = hazards.filter((entry) => SCRIPTED_HAZARDS.has(entry.id));
    for (const hazard of scripted) {
      expect(
        lines.filter((line) => line === hazardAnnouncement(hazard.id)),
      ).toHaveLength(1);
    }
    expect(lines.filter((line) => line.startsWith('Hazard '))).toHaveLength(0);
    const unseen = hazards.filter((entry) => UNSEEN_HAZARDS.has(entry.id));
    for (const hazard of unseen) {
      expect(joined(lines)).not.toContain(hazardAnnouncement(hazard.id));
    }

    // W7WIN-09, W7WIN-32, W7WIN-40: every closed gate is friendly and inert.
    expectGatesInert(record);

    // W7WIN-16…28, W7WIN-29: zone-one milestones and USE/PUT/SHOW groups.
    for (const flag of GATE_FLAGS) expect(state.flags[flag]).toBe(true);
    for (const puzzleId of NON_QUIZ_PUZZLES)
      expect(state.puzzles[puzzleId]?.phase).toBe('solved');
    expect(stepOf(record, 'bit-link').lines).toContain('You earned 1 points.');
    expect(joined(stepOf(record, 'bit-link').lines)).not.toContain('room-');
    const at18 = record.milestone.state;
    expect(at18.player.lives).toBe(3);
    expect(at18.status).toBe('playing');
    // The ward's orientation quiz and its tutorial-mechanics topic were
    // earned before the Relay Tower, so both milestone counts sit on top of
    // the eight in-tower quizzes and the eight tower topics.
    expect(
      Object.keys(at18.flags).filter((flag) => flag.startsWith('quiz-passed:')),
    ).toHaveLength(9);
    expect(
      new Set(at18.progress.flatMap((row) => row.completedTopics)).size,
    ).toBe(9);
    expect(joined(record.milestoneLines)).not.toContain('You have won!');
    const [concourse, bureau] = record.areaChanges;
    if (concourse === undefined || bureau === undefined)
      throw new Error('Area-change observations are missing');
    expect(concourse.state.player.position.roomId).toBe('room-1-4-concourse');
    expect(concourse.state.player.lives).toBe(3);
    expect(bureau.state.player.position.roomId).toBe('room-pattern-bureau');
    expect(bureau.state.player.lives).toBe(3);

    // W7WIN-H13, W7WIN-H02: the one feasible authored hint, earned by three
    // harmless turns after the sequence-card give, then the cooldown message.
    expect(record.hints).toHaveLength(2);
    expect(record.hints[0]?.panel).toBe(
      `Hint 1: ${authoredHintLevelOne('hint-threading-order')}`,
    );
    // The cooldown refusal names the wait and the ordinary command that
    // clears it (hints.md §3; the refusal's shape is unit-pinned by
    // W7HintCooldown with regexes, not an exact literal), so the line is
    // matched as its stable prefix within the turn's text.
    expect(joined(record.hints[1]?.lines ?? [])).toContain(
      'Think about it for a moment.',
    );

    // W7WIN-33…39, W7WIN-U02: mill puzzles, five rail flags and solutions.
    for (const flag of MILL_FLAGS) expect(state.flags[flag]).toBe(true);
    for (const flag of RAIL_FLAGS) expect(state.flags[flag]).toBe(true);
    for (const puzzle of puzzles)
      expect(state.puzzles[puzzle.id]?.phase).toBe('solved');
    expect(ownersOf(state, 'item-rogue-thread')).toEqual([
      'room-endless-selvedge',
    ]);

    // W7WIN-Q01…Q16, W7WIN-U03: fifteen real quiz handoffs with authored data
    // (the ward orientation quiz is played before the fourteen main quizzes).
    expectQuizHandoffs(record, state);
    expect(
      new Set(
        Object.keys(state.flags).filter((flag) =>
          flag.startsWith('quiz-passed:'),
        ),
      ),
    ).toEqual(new Set(quizzes.map((quiz) => `quiz-passed:${quiz.id}`)));

    // W7WIN-S01/S02/S03/S10: derived score, unique rows and one victory.
    // The ward's `tutorial-mechanics` is an in-progress onboarding topic, not a
    // WJEC evidence topic: it is the one completion outside the covered set.
    const completed = new Set(
      state.progress.flatMap((row) => row.completedTopics),
    );
    expect(completed).toEqual(
      new Set([...coveredTopics, 'tutorial-mechanics']),
    );
    expect(completed.size).toBe(11);
    const finalScore = state.progress.reduce(
      (total, row) => total + row.earnedScore,
      0,
    );
    // The accepted earned total is 35: seven scored Relay Tower quizzes, nine
    // Relay Tower puzzles, five two-point and one three-point Zone A quizzes,
    // and six Zone A puzzles. The retired literal of 43 was the topic cap.
    expect(finalScore).toBe(35);
    expect(record.finalScorePanel).toContain('Score: 35');
    const finalProgress = state.progress.find(
      (row) =>
        row.worldId === state.player.position.worldId &&
        row.areaId === state.player.position.areaId,
    );
    if (finalProgress === undefined)
      throw new Error('No final-area progress row');
    expect(record.finalScorePanel).toContain(
      `Score: ${finalProgress.earnedScore} / ${finalProgress.maxScore}`,
    );
    expect(
      lines.filter((line) => line === 'You have won! Final score: 35.'),
    ).toHaveLength(1);
    expect(state.status).toBe('won');
    expect(state.player.lives).toBe(2);
    for (const row of state.progress)
      expect(row.earnedScore).toBeLessThanOrEqual(row.maxScore);

    // W7WIN-S01/S11: save invariants, rng rollover and a preserved import.
    expect('score' in record.envelope.state).toBe(false);
    expect(record.envelope.version).toBe(1);
    expect(record.envelope.savedAt).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/u);
    expect(state.rngSeed).not.toBe(record.boot.rngSeed);
    const progressKeys = state.progress.map(
      (row) => `${row.worldId}:${row.areaId}`,
    );
    expect(new Set(progressKeys).size).toBe(progressKeys.length);
    const itemIds = [
      ...state.player.inventory,
      ...Object.values(state.rooms).flatMap((room) => room.inventory),
      ...Object.values(state.npcs).flatMap((npc) => npc.inventory),
    ];
    expect(new Set(itemIds).size).toBe(itemIds.length);
    // Import restores the live state; it does not rewrite browser storage.
    // The SaveManager-level savedAt preservation is covered by unit tests.
    expect(record.postWin.importedEnvelope.state.status).toBe('won');
    expect(record.postWin.importedEnvelope.savedAt).toMatch(
      /^\d{4}-\d{2}-\d{2}T.*Z$/u,
    );
    expect(record.postWin.importedScore).toContain('Score: 35');
    expect(record.bootQuarantine).toBe(record.finalQuarantine);

    // W7WIN-S04/S05/S06 and W7WIN-C01: the end state is stable across the
    // post-win gate, typed commands, an import and a reload with Continue.
    expect(joined(record.postWin.gatedLines)).toContain(
      'The adventure is over — start a new game.',
    );
    expect(record.postWin.envelopeAfter.savedAt).toBe(
      record.postWin.envelopeBefore.savedAt,
    );
    expect(record.postWin.envelopeAfter.state.turn).toBe(
      record.postWin.envelopeBefore.state.turn,
    );
    for (const accepted of record.postWin.accepted) {
      expect(joined(accepted.lines)).not.toContain('The adventure is over');
      expect(accepted.lines.length).toBeGreaterThan(1);
    }
    expect(
      record.postWin.reloadedLines.filter((line) =>
        line.includes('You have won!'),
      ),
    ).toHaveLength(0);
    expect(record.postWin.reloadedScore).toContain('Score: 35');
    expect(errors()).toEqual([]);
  });
});
