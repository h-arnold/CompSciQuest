// Command driver and authored-catalogue lookups for the complete V4 win path.
// The browser plays only ordinary commands; this file never seeds state. Each
// observation comes from the transcript or a read-only save (`save` command).
import { expect, type Page } from 'playwright/test';
import { questions } from '../src/content/authored/questions';
import { quizzes } from '../src/content/authored/quizzes';
import { specTopics } from '../src/content/authored/spec-topics';
import type { Position } from '../src/types/domain';
import { expectWorkspace, selectGameTab, selectSavesTab } from './helpers';
import {
  playWardCheckpoint,
  runStep,
  savedGame,
  type StepObservation,
  type StepOptions,
  type WardObservation,
} from './w7-full-win/ward-checkpoint';

export { ownersOf } from './w7-full-win/ward-checkpoint';

export interface SavedState {
  readonly player: {
    readonly position: Position;
    readonly inventory: readonly string[];
    readonly lives: number;
  };
  readonly status: string;
  readonly turn: number;
  readonly rngSeed: number;
  readonly flags: Readonly<Record<string, boolean>>;
  readonly rooms: Readonly<
    Record<string, { readonly inventory: readonly string[] }>
  >;
  readonly npcs: Readonly<
    Record<
      string,
      {
        readonly inventory: readonly string[];
        readonly knownTopics: readonly string[];
      }
    >
  >;
  readonly puzzles: Readonly<Record<string, { readonly phase: string }>>;
  readonly counters: Readonly<Record<string, number>>;
  readonly progress: readonly {
    readonly worldId: string;
    readonly areaId: string;
    readonly visitedRooms: readonly string[];
    readonly completedTopics: readonly string[];
    readonly earnedScore: number;
    readonly maxScore: number;
  }[];
}

interface SaveEnvelope {
  readonly version: number;
  readonly savedAt: string;
  readonly state: SavedState;
}

export interface GateObservation {
  readonly direction: string;
  readonly before: SavedState;
  readonly after: SavedState;
  readonly added: readonly string[];
}

export interface QuizObservation {
  readonly quizId: string;
  readonly topicId: string;
  readonly requirement: string;
  readonly prompts: readonly string[];
  readonly lines: readonly string[];
}

export interface HintObservation {
  readonly label: string;
  readonly panel: string;
  readonly lines: readonly string[];
}

export interface PostWinObservation {
  readonly gatedLines: readonly string[];
  readonly envelopeBefore: SaveEnvelope;
  readonly envelopeAfter: SaveEnvelope;
  readonly accepted: readonly {
    readonly raw: string;
    readonly lines: readonly string[];
  }[];
  readonly importLines: readonly string[];
  readonly importedEnvelope: SaveEnvelope;
  readonly importedScore: string;
  readonly reloadedLines: readonly string[];
  readonly reloadedScore: string;
}

export interface FullWinRecord {
  readonly arrivalLines: readonly string[];
  readonly arrivalScorePanel: string;
  readonly boot: SavedState;
  readonly steps: Readonly<Record<string, StepObservation>>;
  readonly ward: WardObservation;
  readonly gates: readonly GateObservation[];
  readonly quizzes: readonly QuizObservation[];
  readonly hints: readonly HintObservation[];
  readonly milestoneLines: readonly string[];
  readonly milestone: StepObservation;
  readonly areaChanges: readonly StepObservation[];
  readonly dyePad: StepObservation;
  readonly final: SavedState;
  readonly envelope: SaveEnvelope;
  readonly finalLines: readonly string[];
  readonly finalScorePanel: string;
  readonly bootQuarantine: string | null;
  readonly finalQuarantine: string | null;
  readonly postWin: PostWinObservation;
}

type AuthoredQuiz = (typeof quizzes)[number];
type AuthoredQuestion = (typeof questions)[number];

export function authoredQuiz(quizId: string): AuthoredQuiz {
  const quiz = quizzes.find((entry) => entry.id === quizId);
  if (quiz === undefined)
    throw new Error(`Authored quiz '${quizId}' is missing`);
  return quiz;
}

export function authoredQuestion(questionId: string): AuthoredQuestion {
  const question = questions.find((entry) => entry.id === questionId);
  if (question === undefined)
    throw new Error(`Authored question '${questionId}' is missing`);
  return question;
}

export function authoredTopicTitle(topicId: string): string {
  const topic = specTopics.find((entry) => entry.id === topicId);
  if (topic === undefined)
    throw new Error(`Authored spec topic '${topicId}' is missing`);
  return topic.title;
}

export function joined(lines: readonly string[]): string {
  return lines.join('\n');
}

export async function envelope(page: Page): Promise<SaveEnvelope> {
  const raw = await page.evaluate(
    (key) => localStorage.getItem(key),
    'compsciquest:save:v1',
  );
  if (raw === null) throw new Error('Save was not written');
  return JSON.parse(raw) as SaveEnvelope;
}

export async function command(page: Page, raw: string): Promise<string[]> {
  const before = await page.locator('.output-log > div').count();
  await page.getByRole('textbox', { name: 'Command' }).fill(raw);
  await page.getByRole('textbox', { name: 'Command' }).press('Enter');
  await page.waitForFunction(
    ({ text, count }) =>
      [...document.querySelectorAll('.output-log > div')]
        .slice(count)
        .some((line) => line.textContent === `> ${text}`),
    { text: raw, count: before },
  );
  const contents = await page.locator('.output-log > div').allTextContents();
  return contents.slice(before);
}

function numberedOptions(lines: readonly string[]): readonly string[] {
  return lines.map((line) => {
    const match = /^\d+\. (.+)$/u.exec(line.trim());
    if (match?.[1] === undefined)
      throw new Error(`Not a numbered option: ${line}`);
    return match[1];
  });
}

// A quiz is driven by its displayed prompt, never by a seeded answer. The
// authored correct option index is read from the generated question catalogue.
export async function playQuiz(
  page: Page,
  raw: string,
  quizId: string,
): Promise<QuizObservation> {
  const quiz = authoredQuiz(quizId);
  const lines = [...(await command(page, raw))];
  await expect(page.locator('.quiz-panel')).toBeVisible();
  const requirement = await page
    .locator('.quiz-panel > p[aria-live="polite"]')
    .textContent();
  expect(requirement).toBe(
    `Pass mark: ${quiz.passMark} correct of ${quiz.questionIds.length}. Wrong answers allowed: ${quiz.questionIds.length - quiz.passMark}.`,
  );
  const panel = page.locator('.quiz-panel');
  expect(
    await page
      .locator('.quiz-panel > p[aria-live="polite"]')
      .locator('*')
      .count(),
  ).toBe(0);
  expect(
    await panel.locator('button, a, input, select, textarea').count(),
  ).toBe(0);
  const prompts: string[] = [];
  for (let index = 0; index < quiz.questionIds.length; index += 1) {
    // Options stay on the div channel; the prompt is the first direct
    // paragraph and the requirement is a separate polite live region.
    const promptLine = await page
      .locator('.quiz-panel > p')
      .first()
      .textContent();
    const prompt = (promptLine ?? '').replace(/^Question \d+ of \d+: /u, '');
    const panelLines = await page
      .locator('.quiz-panel > div')
      .allTextContents();
    // Question order is randomised by the game RNG: resolve by displayed
    // prompt against this quiz's authored entries, never by catalogue index.
    const question = quiz.questionIds
      .map((id) => authoredQuestion(id))
      .find((entry) => entry.prompt === prompt);
    if (question === undefined)
      throw new Error(`No authored question for prompt: ${prompt}`);
    expect(numberedOptions(panelLines)).toEqual(question.options);
    prompts.push(prompt);
    const correct = question.correctOptionIds[0];
    if (correct === undefined)
      throw new Error(`No correct option for ${prompt}`);
    lines.push(...(await command(page, `answer ${correct + 1}`)));
  }
  await expect(panel).toBeHidden();
  const state = await savedGame(page);
  expect(state.flags[`quiz-passed:${quizId}`]).toBe(true);
  const feedback = lines.filter(
    (line) => line.startsWith('Correct.') || line.startsWith('Incorrect.'),
  );
  expect(feedback).toHaveLength(quiz.questionIds.length);
  expect(feedback.every((line) => line.startsWith('Correct.'))).toBe(true);
  // The topic-completed line is asserted by the spec's beat loop, which owns
  // the first-completion rule: a topic completed by an earlier quiz does not
  // announce again (Game.ts suppresses repeat topic-completed events).
  return {
    quizId,
    topicId: quiz.topicId,
    requirement: requirement ?? '',
    prompts,
    lines,
  };
}

type ScriptItem = readonly [label: string, raw: string, options?: StepOptions];
const quiz = (quizId: string, raw: string): ScriptItem => [
  `quiz:${quizId}`,
  raw,
];

// The canonical command order from tests/turn/AuthoredWinPath.test.ts. Extra
// entries are ordinary commands only: the closed-gate probes, scoped AI
// follow-ups, the feasible hint ladder and end-state probes. No state is
// injected at any point. The ward checkpoint is earned in the hub before the
// gated east, the retired interface detour is gone, and the clock key is
// taken before the gallery so the entry heat never fires.
// prettier-ignore
const OPENING: readonly ScriptItem[] = [
  ['verdict','ask ai about verdict'], ['why','ask ai about why here'],
  ['failure','ask ai about failure'], ['hub','east',{position:['room-network-hub',3]}],
  ['escape','ask ai about escape'],
  ['dock','east',{position:['room-relay-dock',3]}],
  ['take-clock-key','take clock key',{item:'item-clock-key'}],
  ['gallery','up',{position:['room-switch-gallery',3],noHazard:'hazard-relay-overheat'}],
  ['gate-master','up',{blocked:'The shaft stays dark.',position:['room-switch-gallery',3]}],
  quiz('quiz-relay-prologue','ask engineer about switch-to-bit'),
  ['lever-ask','ask engineer about lever'],
  ['lever','use clock key on operating lever',{flags:['master-set','gallery-cooled']}],
  ['hall','up',{position:['room-relay-hall',3]}],
];

// prettier-ignore
const MAIN: readonly ScriptItem[] = [
  // Steps 4–5: the hall's teaching, the types quiz and the C1 Boolean link
  // back in the gallery. Every puzzle solve is silent in the transcript: the
  // tower quizzes complete each topic first, so Game.ts suppresses the
  // repeat topic-completed events the puzzles would otherwise carry.
  ['take-type-legend','take type legend',{item:'item-type-legend'}],
  ['take-carry-token','take carry token',{item:'item-carry-token'}],
  ['take-boolean-tag','take boolean type tag',{item:'item-boolean-type-tag'}],
  ['duck','ask predecessor about duck'],
  quiz('quiz-relay-types','ask bin warden about data-types'),
  ['sort-types','use type legend on type bins',{flags:['type-sorted']}],
  ['to-gallery','down',{position:['room-switch-gallery',3]}],
  ['bit-link','use boolean type tag on training bit switch',{flags:['boolean-bit-linked'],solvedPuzzles:['puzzle-bin-the-values']}],
  ['hall-return-5','up',{position:['room-relay-hall',3]}],
  // Step 6: the carry token prevents the deck surge; the integer tag and
  // token uses clear the carries puzzle.
  ['deck','north',{position:['room-counting-deck',3]}],
  quiz('quiz-relay-conversion','ask surveyor about number-conversion'),
  ['take-integer-tag','take integer type tag',{item:'item-integer-type-tag'}],
  ['carry-lamp','use carry token on carry lamp',{flags:['counting-done']}],
  // Step 7: the integer tag links to the hall's type bins, then the mark
  // racks teach characters and graphics and the verified tile is framed.
  ['hall-7','south',{position:['room-relay-hall',3]}],
  ['integer-link','use integer type tag on type bins',{flags:['integer-binary-linked'],solvedPuzzles:['puzzle-tally-the-carries']}],
  ['racks','east',{position:['room-mark-racks',3]}],
  ['take-stamp-pad','take stamp pad',{item:'item-stamp-pad'}],
  ['take-glyph-tile','take glyph tile',{item:'item-glyph-tile'}],
  ['take-code-slip','take character code slip',{item:'item-character-code-slip'}],
  ['take-colour-chip','take colour code chip',{item:'item-colour-code-chip'}],
  ['take-capacity-rule','take capacity rule',{item:'item-capacity-rule'}],
  quiz('quiz-relay-characters','ask character registrar about character-representation'),
  quiz('quiz-relay-graphics','ask framer about graphics-representation'),
  ['verify-glyphs','use stamp pad on glyph tile',{flags:['glyphs-verified']}],
  ['frame-mosaic','use glyph tile on mosaic frame',{flags:['mosaic-framed','marks-done'],solvedPuzzles:['puzzle-file-the-marks']}],
  // Step 8: the verified tile's links are made from the deck.
  ['hall-8','west',{position:['room-relay-hall',3]}],
  ['deck-8','north',{position:['room-counting-deck',3]}],
  ['code-link','use character code slip on tally rod',{flags:['character-code-binary'],solvedPuzzles:['puzzle-verify-the-glyphs']}],
  ['colour-link','use colour code chip on tally rod',{flags:['pixel-colour-binary'],solvedPuzzles:['puzzle-frame-the-mosaic']}],
  // Step 9: filing both result sheets opens the hall's south arch.
  ['hall-9','south',{position:['room-relay-hall',3]}],
  // Steps 10–11: the vault teaches sound and capacity; the comparison card
  // and slip start in the vault and target the racks, so their link uses are
  // made on the return visit.
  ['vault','south',{position:['room-signal-vault',3]}],
  ['take-tone-wedge','take tone wedge',{item:'item-tone-wedge'}],
  ['take-depth-card','take depth comparison card',{item:'item-depth-comparison-card'}],
  ['take-comparison-slip','take capacity comparison slip',{item:'item-capacity-comparison-slip'}],
  quiz('quiz-relay-sound','ask sampler about sound-representation'),
  quiz('quiz-relay-capacity','ask auditor about data-storage-units'),
  ['wave-sample','use tone wedge on sound bench',{flags:['wave-sampled']}],
  ['sign-signals','use capacity rule on capacity ladder',{flags:['capacity-sealed','signals-done'],solvedPuzzles:['puzzle-sign-the-signals']}],
  ['hall-11','north',{position:['room-relay-hall',3]}],
  ['racks-11','east',{position:['room-mark-racks',3]}],
  ['depth-link','use depth comparison card on glyph tile',{flags:['bit-depth-sound-image'],solvedPuzzles:['puzzle-sample-the-wave']}],
  ['storage-link','use capacity comparison slip on mosaic frame',{flags:['storage-units-image'],solvedPuzzles:['puzzle-climb-the-ladder']}],
  // Step 12: with the vault signed off, the hall's in arch opens.
  ['hall-12','west',{position:['room-relay-hall',3]}],
  ['vault-12','south',{position:['room-signal-vault',3]}],
  // Steps 13–15: the loft teaches compression and the cord opens the west
  // port; the ratio link is made back in the vault before the bale puzzle.
  ['hall-13','north',{position:['room-relay-hall',3]}],
  ['loft','in',{position:['room-archive-loft',3]}],
  ['loft-gate','west',{blocked:'The west port stays dark.',position:['room-archive-loft',3]}],
  ['take-bale-cord','take bale cord',{item:'item-bale-cord'}],
  ['take-ratio-measure','take ratio measure',{item:'item-ratio-measure'}],
  quiz('quiz-relay-compression','ask packer about data-compression'),
  ['bale-press','use bale cord on bale press',{flags:['archive-packed']}],
  ['hall-14','out',{position:['room-relay-hall',3]}],
  ['vault-14','south',{position:['room-signal-vault',3]}],
  ['ratio-link','use ratio measure on capacity ladder',{flags:['ratio-size-units'],solvedPuzzles:['puzzle-bale-the-archive']}],
  ['hall-14-return','north',{position:['room-relay-hall',3]}],
  ['loft-15','in',{position:['room-archive-loft',3]}],
  // Step 16: the gated west port returns to the hub with every Relay Tower
  // topic complete and no life spent.
  ['hub-return','west',{position:['room-network-hub',3]}],
  ['milestone','save'],
  ['concourse','north',{position:['room-1-4-concourse',3]}], ['bureau','east',{position:['room-pattern-bureau',3]}],
  ['bureau-gate','east',{blocked:'That way is closed for now.',position:['room-pattern-bureau',3]}],
  ['welcome','ask loomwright about hello'], ['pseudocode','ask loomwright about pseudocode'],
  ['shapes','ask loomwright about shapes'], quiz('quiz-pattern-bureau','ask loomwright about demonstration'),
  ['warp-walk','east',{position:['room-warp-walk',3]}],
  ['rail-closed','east',{blocked:'That way is closed for now.',position:['room-warp-walk',3]}],
  ['threading-room','north',{position:['room-threading-order',3]}],
  ['constructs-dresser','ask warp dresser about constructs'], ['order','ask warp dresser about order'],
  quiz('quiz-threading-order','ask warp dresser about demonstration'),
  ['give-sequence','give warp dresser sequence card',{flags:['card-sequence-given'],owner:['item-pattern-card-sequence',['npc-the-warp-dresser']]}],
  ['hint-turn-one','look'], ['hint-turn-two','inventory'], ['hint-turn-three','examine shade cards'],
  ['hint:threading-order','hint'], ['hint:cooldown','hint'],
  ['dress-warp','put shade cards on step hangers',{flags:['dressing-re-ordered','threading-ordered'],solvedPuzzles:['puzzle-dress-the-warp']}],
  ['take-else','take else plate',{item:'item-else-plate'}],
  ['window-approach','south'], ['bobbin-window','out',{position:['room-bobbin-window',3]}],
  ['take-shed','take shed plate',{item:'item-shed-plate'}],
  ['addressing','use addressing plate',{flags:['addressing-plate-re-lettered']}],
  ['into-counter','in'], ['dye-pad','south',{hazard:'hazard-dye-pad',position:['room-pattern-bureau',2]}],
  ['back-to-weft','east'], ['weft-counter','south',{position:['room-weft-counter',2],noHazard:'hazard-dye-pad'}],
  ['tally-constructs','ask weft tally about constructs'],
  ['pad-checked','ask weft tally about dye pad',{flags:['pad-checked']}],
  ['ratchet-heard','ask weft tally about constructs',{flags:['weft-ratchet-heard']}],
  ['prediction','ask weft tally about ratchet',{flags:['pass-count-predicted']}],
  quiz('quiz-weft-tally','ask weft tally about demonstration'),
  ['give-count','give weft tally count card',{flags:['card-count-given'],owner:['item-pattern-card-count-iteration',['npc-the-weft-tally']]}],
  ['pry-tooth','use slip tooth on counting ratchet',{flags:['slip-tooth-pried']}],
  ['seat-ratchet','use counting ratchet',{flags:['counting-ratchet-reseated','weft-counted'],solvedPuzzles:['puzzle-seat-the-ratchet']}],
  ['take-wire','take bell wire',{item:'item-bell-wire'}],
  ['window-return','north'], ['bell-room','out',{position:['room-bobbin-window',2]}],
  ['bell-seated','use bell wire on intake bell',{flags:['bell-wire-seated','bell-mended'],solvedPuzzles:['puzzle-mend-the-bell']}],
  ['court-approach','in'], ['colour-court','in',{position:['room-colour-court',2]}],
  ['constructs-court','ask shed opener about constructs'], ['selection','ask shed opener about shed'],
  quiz('quiz-colour-court','ask shed opener about demonstration'),
  ['give-selection','give shed opener selection card',{flags:['card-selection-given'],owner:['item-pattern-card-selection',['npc-the-shed-opener']]}],
  ['shed-plate','put shed plate in plate frame',{flags:['shed-plate-returned']}],
  ['else-plate','put else plate in plate frame',{flags:['else-plate-restored']}],
  ['pick-trolley','use pick trolley',{flags:['tray-routed-by-condition','colours-lifted'],solvedPuzzles:['puzzle-lift-the-shed']}],
  ['selvedge-approach','out'], ['selvedge-room','down',{position:['room-endless-selvedge',2]}],
  ['constructs-warden','ask selvedge warden about constructs'], ['until-beat','ask selvedge warden about next'],
  quiz('quiz-selvedge','ask selvedge warden about demonstration'),
  ['give-condition','give selvedge warden condition card',{flags:['card-condition-given'],owner:['item-pattern-card-condition-iteration',['npc-the-selvedge-warden']]}],
  ['until-plate','put until plate on exit frame',{flags:['until-clause-restored','condition-plate-set'],solvedPuzzles:['puzzle-close-the-selvedge']}],
  ['rogue-thread','put rogue thread in counterfoil drawer',{flags:['rogue-thread-in-drawer','rogue-thread-filed'],solvedPuzzles:['puzzle-file-the-rogue-thread'],singleOwner:'item-rogue-thread'}],
  ['rail-approach','up',{position:['room-warp-walk',2]}], ['rail-open','east',{position:['room-finished-rail',2]}],
  quiz('quiz-finished-rail','ask loomwright about audit'),
];

async function runOpening(
  page: Page,
  steps: Record<string, StepObservation>,
  quizzesPlayed: QuizObservation[],
): Promise<WardObservation> {
  let ward: WardObservation | undefined;
  for (const [label, raw, options] of OPENING) {
    if (label.startsWith('quiz:')) {
      quizzesPlayed.push(
        await playQuiz(page, raw, label.slice('quiz:'.length)),
      );
      continue;
    }
    const observation = await runStep(page, raw, options ?? {});
    steps[label] = observation;
    // The hub's east socket is gated on tutorial-complete, so the ward
    // checkpoint is earned here, in the hub, before the gated east.
    if (label === 'escape')
      ward = await playWardCheckpoint(page, quizzesPlayed);
  }
  if (ward === undefined)
    throw new Error('Ward checkpoint observation is missing');
  return ward;
}

export async function playFullWin(page: Page): Promise<FullWinRecord> {
  const steps: Record<string, StepObservation> = {};
  const gates: GateObservation[] = [];
  const quizzesPlayed: QuizObservation[] = [];
  const hintViews: HintObservation[] = [];
  const areaChanges: StepObservation[] = [];

  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'New Game' })).toBeEnabled();
  const bootQuarantine = await page.evaluate(
    (key) => localStorage.getItem(key),
    'compsciquest:save:v1:corrupt',
  );
  await page.getByRole('button', { name: 'New Game' }).click();
  await expectWorkspace(page);
  const arrivalLines = await page
    .locator('.output-log > div')
    .allTextContents();
  const arrivalScorePanel =
    (await page.locator('.score-panel').textContent()) ?? '';
  const boot = await savedGame(page);

  const ward = await runOpening(page, steps, quizzesPlayed);
  // The Relay Hall's three arches are each gated on a tower flag that is
  // still unearned at this point (east on counting-done, south on marks-done,
  // in on signals-done), so all three probes are closed and inert here.
  for (const direction of ['east', 'south', 'in'] as const) {
    const before = await savedGame(page);
    const added = await command(page, direction);
    gates.push({ direction, before, after: await savedGame(page), added });
  }

  let milestoneLines: readonly string[] = [];
  let dyePad: StepObservation | undefined;
  for (const [label, raw, options] of MAIN) {
    if (label.startsWith('quiz:')) {
      quizzesPlayed.push(
        await playQuiz(page, raw, label.slice('quiz:'.length)),
      );
      continue;
    }
    if (label === 'milestone')
      milestoneLines = await page
        .locator('.output-log > div')
        .allTextContents();
    const observation = await runStep(page, raw, options ?? {});
    steps[label] = observation;
    if (label === 'concourse' || label === 'bureau')
      areaChanges.push(observation);
    else if (label === 'dye-pad') dyePad = observation;
    else if (label.startsWith('hint:')) {
      hintViews.push({
        label: label.slice('hint:'.length),
        panel: (await page.locator('.hint-panel').textContent()) ?? '',
        lines: observation.lines,
      });
    }
  }
  if (dyePad === undefined) throw new Error('Dye-pad observation is missing');

  const final = await savedGame(page);
  const winEnvelope = await envelope(page);
  const finalLines = await page.locator('.output-log > div').allTextContents();
  const finalScorePanel =
    (await page.locator('.score-panel').textContent()) ?? '';
  const finalQuarantine = await page.evaluate(
    (key) => localStorage.getItem(key),
    'compsciquest:save:v1:corrupt',
  );

  const envelopeBefore = await envelope(page);
  const gatedLines = await command(page, 'east');
  const envelopeAfter = await envelope(page);
  const accepted: {
    readonly raw: string;
    readonly lines: readonly string[];
  }[] = [];
  for (const raw of [
    'look',
    'inventory',
    'score',
    'help',
    'examine rota board',
  ]) {
    accepted.push({ raw, lines: await command(page, raw) });
  }
  const chooser = page.waitForEvent('filechooser');
  await selectSavesTab(page);
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  const fileChooser = await chooser;
  await fileChooser.setFiles({
    name: 'full-win-save.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(winEnvelope)),
  });
  await expect(page.locator('.save-status')).toHaveText('Game imported.');
  await selectGameTab(page);
  const importedEnvelope = await envelope(page);
  const importLines = await command(page, 'look');
  const importedScore =
    (await page.locator('.score-panel').textContent()) ?? '';
  await page.reload();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expectWorkspace(page);
  const reloadedLines = await page
    .locator('.output-log > div')
    .allTextContents();
  const reloadedScore =
    (await page.locator('.score-panel').textContent()) ?? '';

  return {
    arrivalLines,
    arrivalScorePanel,
    boot,
    steps,
    ward,
    gates,
    quizzes: quizzesPlayed,
    hints: hintViews,
    milestoneLines,
    milestone: steps['milestone'] as StepObservation,
    areaChanges,
    dyePad,
    final,
    envelope: winEnvelope,
    finalLines,
    finalScorePanel,
    bootQuarantine,
    finalQuarantine,
    postWin: {
      gatedLines,
      envelopeBefore,
      envelopeAfter,
      accepted,
      importLines,
      importedEnvelope,
      importedScore,
      reloadedLines,
      reloadedScore,
    },
  };
}
