// Red tests for the player-facing strip, repeat, malformed-data and guard
// rows (PF-16, PF-17, PF-19, PF-20, PF-24, PF-25). Everything runs through
// runCli with the in-memory ContentIo fake: no real card set, filesystem,
// clock, randomness or network. The player-facing output contract is
// quests.md §8 `### Player-facing mode`, including `What a player-facing
// render prints`, `What a player-facing render strips`, `Text resolution` and
// `Guard rule`.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import type { MemoryContentIo } from '../fixtures/contentToolchain';
import {
  GUARD_CARD_IDS,
  GUARD_EXIT_BLOCKED,
  GUARD_EXIT_STATE,
  GUARD_HAZARD_REASON,
  GUARD_ITEM_NAME,
  GUARD_ITEM_TEXT,
  GUARD_ITEM_VARIANT_TEXT,
  GUARD_PROMPT,
  GUARD_QUIZ_FAIL_TEXT,
  GUARD_QUIZ_PASS_TEXT,
  GUARD_TALLY_SLIP_TEXT,
  GUARD_REPLY,
  GUARD_ROOM_TEXT,
  GUARD_SCENERY_NAME,
  GUARD_SCENERY_TEXT,
  GUARD_SCENERY_VARIANT_TEXT,
  GUARD_STATE_TEXT,
  MALFORMED_CARD_IDS,
  MALFORMED_CLERK_NAME,
  MALFORMED_FORM_TEXT,
  MALFORMED_ITEM_TEXT,
  MALFORMED_NAMED_ROOM,
  MALFORMED_NOTICE_AFTER,
  MALFORMED_NOTICE_BEFORE,
  MALFORMED_ROOM_NAMELESS,
  MALFORMED_ROOM_TEXT,
  MALFORMED_SCENERY_TEXT,
  MALFORMED_STATE_TEXT,
  MALFORMED_TOPIC_REPLY,
  QUESTION_ONE,
  QUESTION_TWO,
  QUIZ_CHECK,
  STRIP_AREA_ID,
  STRIP_CLUE,
  STRIP_FORM_TEXT,
  STRIP_NOTICE_TEXT,
  guardIo,
  malformedIo,
  stripIo,
} from '../fixtures/questRenderPlayerFacingStrip';
import { stdoutOf, type RenderRun } from '../fixtures/questRender';

// The guard rule checks the structural output case-insensitively for these
// five tokens (quests.md §8 `Guard rule`).
const GUARD_TOKENS = [
  'authoring',
  'when:',
  'active when',
  'sets flag',
  'narrativepoint',
] as const;

function renderPlayerFacing(io: MemoryContentIo): RenderRun {
  return runCli(['render', STRIP_AREA_ID, '--player-facing'], io);
}

describe('player-facing strips (quests.md §8 Player-facing mode)', () => {
  it('PF-16: a refed quiz contributes no player-facing output', () => {
    const output = stdoutOf(renderPlayerFacing(guardIo()));

    // The quiz-bearing scene prints its own player-facing item text, so the
    // negative assertions below cannot pass on an empty or missing scene.
    expect(output).toContain(GUARD_TALLY_SLIP_TEXT);

    const quizTexts = [
      'Which type holds a whole number?',
      'Which type holds text?',
      'integer',
      'real',
      'string',
      'character',
      'An integer is a whole number.',
      'A string holds a sequence of characters.',
      'Pass mark:',
      'Score:',
      'On pass:',
      'On fail:',
      GUARD_QUIZ_PASS_TEXT,
      GUARD_QUIZ_FAIL_TEXT,
      QUIZ_CHECK,
      QUESTION_ONE,
      QUESTION_TWO,
    ];
    for (const text of quizTexts) {
      expect(output, `quiz text '${text}'`).not.toContain(text);
    }
    // No correct-answer marker and no quiz block or empty label.
    expect(output).not.toMatch(/\bcorrect\b/iu);
    expect(output.split('\n')).not.toContain('**Quizzes**');
  });

  it('PF-17: the complete player-facing render carries no metadata token or card ID', () => {
    const run = renderPlayerFacing(guardIo());
    const output = stdoutOf(run);

    // The guard must fail on missing prose, never pass on an empty render.
    expect(output).toContain(GUARD_ROOM_TEXT);

    const folded = output.toLowerCase();
    for (const token of GUARD_TOKENS) {
      expect(folded, `guard token '${token}'`).not.toContain(token);
    }
    for (const id of GUARD_CARD_IDS) {
      expect(folded, `card ID '${id}'`).not.toContain(id.toLowerCase());
    }

    // No --ids appendix and no context header (any heading or step label).
    expect(output).not.toContain('--ids');
    expect(output).not.toMatch(/^#{1,6} /mu);
    expect(run.exitCode).toBe(0);
    expect(run.stderr).toEqual([]);
  });

  it('PF-19: repeated artefacts print in full in every scene with no pointer', () => {
    const output = stdoutOf(renderPlayerFacing(guardIo()));
    const scenes = output.split('Arriving state:').slice(1);

    expect(scenes).toHaveLength(2);
    for (const [index, scene] of scenes.entries()) {
      const label = `scene ${index + 1}`;
      expect(scene, `${label} room prose`).toContain(GUARD_ROOM_TEXT);
      expect(scene, `${label} item name`).toContain(GUARD_ITEM_NAME);
      expect(scene, `${label} item text`).toContain(GUARD_ITEM_TEXT);
      expect(scene, `${label} scenery name`).toContain(GUARD_SCENERY_NAME);
      expect(scene, `${label} scenery text`).toContain(GUARD_SCENERY_TEXT);
      expect(scene, `${label} actor state text`).toContain(GUARD_STATE_TEXT);
      expect(scene, `${label} topic action`).toContain(
        `**Action** ${GUARD_PROMPT}`,
      );
      expect(scene, `${label} topic choose line`).toContain(
        `\`choose "${GUARD_PROMPT}"\``,
      );
      expect(scene, `${label} topic reply`).toContain(GUARD_REPLY);
      expect(scene, `${label} repeat pointer`).not.toContain(
        '*Full text under',
      );
    }

    expect(output).not.toMatch(/full text under/iu);
    expect(output).not.toMatch(/first appearance/iu);
  });

  it('PF-20: malformed data prints no block, no name fallback and no raw marker', () => {
    const output = stdoutOf(renderPlayerFacing(malformedIo()));

    // Both scenes render their room prose, so absence assertions below are
    // not vacuous.
    expect(output).toContain(MALFORMED_ROOM_TEXT);

    const clueLines = output
      .split('\n')
      .filter((line) => line.startsWith('Arriving state:'));
    expect(clueLines).toHaveLength(2);
    const namelessClue = clueLines[0] ?? '';
    const namedClue = clueLines[1] ?? '';
    // The nameless room keeps the clue and Room text, with no ID in place of
    // the name. No punctuation is invented for the omitted name.
    expect(namelessClue).toMatch(/^Arriving state:.*Room text: plain\.$/u);
    expect(namelessClue).not.toContain(MALFORMED_ROOM_NAMELESS);
    expect(namedClue).toBe(
      `Arriving state: ${MALFORMED_NAMED_ROOM}. Room text: plain.`,
    );

    // The nameless entities keep their player-facing text and never print
    // their ID as a name lead-in.
    expect(output).toContain(MALFORMED_ITEM_TEXT);
    expect(output).toContain(MALFORMED_SCENERY_TEXT);
    expect(output).toContain(MALFORMED_STATE_TEXT);
    expect(output).toContain(MALFORMED_FORM_TEXT);
    for (const id of MALFORMED_CARD_IDS) {
      expect(output, `malformed ID '${id}'`).not.toContain(id);
    }

    // An unresolved marker prints nothing; the surrounding prose stays.
    expect(output).toContain(MALFORMED_NOTICE_BEFORE);
    expect(output).toContain(MALFORMED_NOTICE_AFTER);
    expect(output).not.toContain('${item:');

    // A topic with no prompt prints no block at all and no speaker lead-in.
    expect(output).not.toContain('**Action**');
    expect(output).not.toContain('choose');
    expect(output).not.toContain(MALFORMED_TOPIC_REPLY);
    expect(output).not.toContain(`**${MALFORMED_CLERK_NAME}**`);
  });

  it('PF-24: hazards, exits and variant headers are stripped from the scene', () => {
    const output = stdoutOf(renderPlayerFacing(guardIo()));

    // The scene and the settled variant fields print, so the negative
    // assertions below cannot pass on an empty render.
    expect(output).toContain(GUARD_ROOM_TEXT);
    expect(output).toContain(GUARD_ITEM_TEXT);
    expect(output).toContain(GUARD_SCENERY_TEXT);
    expect(output).toContain(GUARD_STATE_TEXT);
    // The hazard and exit step prints its own item, so the strip checks are
    // not satisfied by the first scene alone.
    expect(output).toContain(GUARD_TALLY_SLIP_TEXT);

    for (const label of [
      'Trigger:',
      'When:',
      'Effects:',
      'Once:',
      'Preconditions:',
      'Blocked:',
      '**Variant**',
      '**Default**',
      'Other variants at first appearance:',
    ]) {
      expect(output, `stripped label '${label}'`).not.toContain(label);
    }
    expect(output).not.toMatch(/^Exit\b/mu);
    expect(output).not.toMatch(/^State [^:\n]+:/mu);

    // The default variant is the one resolved text; the hidden variant, the
    // exit prose and the hazard effects never print.
    expect(output).not.toContain(GUARD_ITEM_VARIANT_TEXT);
    expect(output).not.toContain(GUARD_SCENERY_VARIANT_TEXT);
    expect(output).not.toContain(GUARD_EXIT_BLOCKED);
    expect(output).not.toContain(GUARD_EXIT_STATE);
    expect(output).not.toContain(GUARD_HAZARD_REASON);

    expect(output).not.toContain('--ids');
    expect(output).not.toMatch(/^#{1,6} /mu);
  });

  it('PF-25: structural stripping keeps in-game prose containing authoring and when:', () => {
    const output = stdoutOf(renderPlayerFacing(stripIo()));

    // The in-game sign prints in full because stripping is structural, not
    // keyword-based. It sits at the opening scene text, before the refed item.
    expect(output).toContain(STRIP_NOTICE_TEXT);
    const lines = output.split('\n');
    const clueIndex = lines.indexOf(STRIP_CLUE);
    const noticeIndex = lines.indexOf(STRIP_NOTICE_TEXT);
    const formIndex = lines.indexOf(STRIP_FORM_TEXT);
    expect(clueIndex).toBeGreaterThanOrEqual(0);
    expect(noticeIndex).toBeGreaterThan(clueIndex);
    expect(formIndex).toBeGreaterThan(noticeIndex);
  });
});
