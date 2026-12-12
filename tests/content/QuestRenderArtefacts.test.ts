// Red tests for the R2a artefact printers: rooms, exits, scenery and items
// (matrix QR-ART-01..03). Everything runs through runCli with the in-memory
// ContentIo fake: no real card set, filesystem, clock or network.
import { describe, expect, it } from 'vitest';
import * as variantValidation from '../../src/content/VariantTextValidation';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  HAZARD,
  HINT,
  NODE_TYPES,
  PUZZLE,
  QUESTION_ONE,
  QUESTION_TWO,
  QUIZ,
  ROOM_BAY,
  SCENERY_HANGERS,
  SPEC_TOPIC,
  STATE_READY,
  TOPIC_TOKEN,
  TOPIC_TYPES,
  stdoutOf,
  type Data,
  type RenderRun,
} from '../fixtures/questRender';
import {
  ACTOR,
  artefactsQuest,
  ITEM_CACHE,
  ITEM_CONTAINER,
  ITEM_KEY,
  ITEM_LOCKED,
  ITEM_PLATE,
  ITEM_VARIANT,
  knowledgeQuest,
  TOPIC_PLAIN,
  r2Io,
  ROOM_GALLERY,
  ROOM_HALL,
  SCENERY_CARD,
  sectionOf,
  segmentBetween,
} from '../fixtures/questRenderR2';
import {
  ACTOR_ALIASED,
  ACTOR_NAMELESS,
  HAZARD_GROUP,
  HAZARD_QUEST,
  PUZZLE_MESSAGE,
  PUZZLE_REQUIRED,
  SPEC_TOPIC_TWO,
  TOPIC_ORDER_A,
  TOPIC_ORDER_B,
  actorsQuest,
  allSlotsQuest,
  hazardQuest,
  proofsQuest,
  r2bIo,
  specTopicsQuest,
  topicsQuest,
} from '../fixtures/questRenderR2b';
import { headingLinesOf, lineWith } from '../fixtures/questRenderR2Output';
import {
  expectTopicAttribution,
  expectTopicRow,
  ORDER_TOPIC_ROWS,
} from '../fixtures/questRenderTopicShape';
import {
  ITEM_PROSE,
  proseQuest,
  r3Io,
  sceneryQuest,
} from '../fixtures/questRenderR3';

// sectionOf (shared helper) finds artefact entries by their bold lead-in,
// including the bare-ID form F8 suppresses the `(id)` suffix for.

function render(quests: readonly Data[]) {
  return runCli(['render', AREA_ID], r2Io(quests));
}

function renderR3(quests: readonly Data[]) {
  return runCli(['render', AREA_ID], r3Io(quests));
}

function renderR2b(quests: readonly Data[], flags: readonly string[] = []) {
  return runCli(['render', AREA_ID, ...flags], r2bIo(quests));
}

function expectOk(run: RenderRun): string {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

// A nested entry (a node's embedded topic, a quiz's question) is a bold
// non-heading label that carries its ID, not an H7 heading.
function expectBoldIdLabel(section: string, id: string): void {
  const line =
    section.split('\n').find((entry) => entry.includes(`(${id})`)) ?? '';
  expect(line, `expected an entry for ${id}`).not.toBe('');
  expect(line).not.toMatch(/^#/u);
  expect(line).toMatch(
    new RegExp(String.raw`\*\*[^*]*\(${id}\)[^*]*\*\*`, 'u'),
  );
}

describe('quest render artefact printers (quests.md §6, §8, P §5.6)', () => {
  it('QR-ART-01/QR-UNCH-01: rooms print the state-resolved description and exits with preconditions, blockedText and stateText', () => {
    const out = expectOk(render([artefactsQuest()]));
    const gallery = sectionOf(out, ROOM_GALLERY);
    expect(gallery).not.toBe('');
    expect(gallery.split('\n', 1)[0]).toBe(
      `**Variant Gallery (${ROOM_GALLERY})**`,
    );

    // Re-pinned for the state-resolved room contract: this step has no
    // earlier producer, so the authored default prints as bare prose with no
    // variant header, Default label or When bullet.
    expect(gallery).toContain('A gallery where');
    expect(gallery).not.toContain('The cases are labelled.');
    expect(gallery).not.toContain('The plate glints.');
    expect(gallery).not.toContain('**Default**');
    expect(gallery).not.toContain('**Variant**');
    expect(gallery).not.toContain('When:');

    // Exit: direction, target name and ID, humanised nested preconditions,
    // denial prose and every stateText entry, in that order.
    const positions = [
      gallery.indexOf('north'),
      gallery.indexOf(`Binary Hall (${ROOM_HALL})`),
      gallery.indexOf('gallery-open'),
      gallery.indexOf('The north door is barred.'),
      gallery.indexOf('Locked until the bins are labelled'),
      gallery.indexOf('Ajar after the quiz'),
    ];
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual(
      positions.toSorted((left, right) => left - right),
    );
    const gateLine =
      gallery.split('\n').find((line) => line.includes('gallery-open')) ?? '';
    expect(gateLine).toContain('(');
    expect(gateLine).toContain(')');
    expect(gallery).toContain(ITEM_CACHE);
  });

  it('QR-ART-02: VARIANT_TEXT_FIELDS is exported for the printers', () => {
    const module = variantValidation as unknown as Record<string, unknown>;

    expect(
      module['VARIANT_TEXT_FIELDS'],
      'VARIANT_TEXT_FIELDS must be exported from src/content/VariantTextValidation.ts (P §5.6)',
    ).toBeDefined();
    expect(module['VARIANT_TEXT_FIELDS']).toMatchObject({
      room: expect.any(Array),
      item: expect.any(Array),
      scenery: expect.any(Array),
      topic: expect.any(Array),
    });
  });

  it('QR-ART-02/QR-FMT-10: items print every covered text field with use success and blocked under separate labels, the lock summary and full targeted rows', () => {
    const out = expectOk(render([artefactsQuest()]));

    const coveredItemTexts = [
      'The variant plate rests here.',
      'The labelled variant plate shines.',
      'You refuse the variant plate.',
      'You refuse the labelled plate.',
      'The variant plate unlocks.',
      'The labelled plate unlocks.',
      'The variant plate turns.',
      'The labelled plate turns.',
      'The variant plate sticks.',
      'The labelled plate sticks.',
      'The variant plate hums.',
      'The labelled plate hums.',
      'The variant plate buzzes.',
      'The labelled plate buzzes.',
    ];
    for (const text of coveredItemTexts) expect(out).toContain(text);

    const locked = sectionOf(out, ITEM_LOCKED);
    expect(locked).toMatch(/locked/iu);
    expect(locked).toContain('brass key');
    expect(locked).toContain(ITEM_KEY);

    expect(out).toContain('register cache');
    expect(out).toContain(ITEM_CACHE);
    expect(out).toContain('bins-labelled');
    expect(out).toContain('plate-aligned');

    const container = sectionOf(out, ITEM_CONTAINER);
    expect(container).toContain(`Variant Gallery (${ROOM_GALLERY})`);
    expect(container).toContain('bin-filled');

    const item = sectionOf(out, ITEM_VARIANT);
    expect(item).not.toBe('');
    const success = segmentBetween(item, '**Use text (success)**', [
      '**Use text (blocked)**',
    ]);
    expect(success).not.toBe('');
    expect(success).toContain('The labelled plate turns.');
    const blocked = segmentBetween(item, '**Use text (blocked)**', [
      '**Interaction text (success)**',
    ]);
    expect(blocked).not.toBe('');
    expect(blocked).toContain('The labelled plate sticks.');

    const proseOut = expectOk(renderR3([proseQuest()]));
    const prose = sectionOf(proseOut, ITEM_PROSE);
    expect(prose).not.toBe('');
    expect(prose).toContain('**Use text (success)**');
    expect(prose).not.toContain('**Use text (blocked)**');
  });

  it('QR-ART-03: scenery prints owning room, aliases and variants, and its raw put row reaches the step', () => {
    const out = expectOk(render([artefactsQuest()]));
    const scenery = sectionOf(out, SCENERY_CARD);

    expect(scenery).toContain(`Variant Gallery (${ROOM_GALLERY})`);
    expect(scenery).toContain('gallery card');
    expect(scenery).toContain('A card of gallery rules.');
    expect(scenery).toContain('The gallery card is annotated.');
    expect(out).toContain('card-filed');
  });

  it('QR-ACT-05: a scenery use target prints its canonical label, never its bare ID', () => {
    const out = expectOk(renderR3([sceneryQuest()]));
    const cache = sectionOf(out, ITEM_CACHE);

    const row = lineWith(cache, 'hangers-used');
    expect(row, 'the scenery-targeted use row must print').not.toBe('');
    // The target resolves through the scenery slot (P §5.3, §5.6): it starts
    // with the canonical alias, and the ID alone is never the label.
    expect(row).toMatch(/Use on sample hangers(?: \(| in )/);
    expect(row).not.toMatch(new RegExp(`Use on ${SCENERY_HANGERS}(?: |$)`));
  });

  it('QR-ART-01: entity markers resolve to name and ID and unknown markers stay raw', () => {
    // P4 wrap may split the long default paragraph, so markers are read
    // from the whitespace-collapsed text.
    const raw = expectOk(render([artefactsQuest()]));
    const gallery = sectionOf(raw, ROOM_GALLERY).replaceAll(/\s+/gu, ' ');
    expect(gallery).not.toBe('');

    expect(gallery).toContain(`sort plate (${ITEM_PLATE})`);
    expect(gallery).toContain(`the archivist (${ACTOR})`);
    expect(gallery).toContain('${item:item-missing}');
    expect(gallery).toContain('*Plain emphasis* stays.');
  });
});

describe('quest render remaining artefact printers (quests.md §6, §8, P §5.6)', () => {
  it('QR-ART-04/QR-UNCH-06: actor entries print bold lead-ins, aliases and initial state, and refed states print in ref order', () => {
    const out = expectOk(renderR2b([actorsQuest()]));
    const grouped = sectionOf(out, 'step-actor-print');
    expect(grouped).not.toBe('');
    const groupedLines = grouped.split('\n');
    expect(groupedLines).toContain('**Actors**');
    expect(groupedLines).toContain('**ActorStates**');
    expect(grouped).not.toMatch(/^#{1,6} Actors$/m);
    expect(groupedLines).toContain(`**the archivist (${ACTOR})**`);
    expect(groupedLines).toContain(`**the envoy (${ACTOR_ALIASED})**`);
    // F8: a nameless actor's lead-in label already is its ID, so no
    // `(id)` suffix prints.
    expect(groupedLines).toContain(`**${ACTOR_NAMELESS}**`);
    expect(grouped).not.toContain(`**${ACTOR_NAMELESS} (${ACTOR_NAMELESS})**`);

    const archivist = sectionOf(grouped, ACTOR);
    expect(archivist).not.toBe('');
    expect(archivist).toContain('Aliases: archivist');
    expect(archivist).toContain(STATE_READY);
    const envoy = sectionOf(grouped, ACTOR_ALIASED);
    expect(envoy).not.toBe('');
    expect(envoy).toContain('Aliases: the envoy');
    expect(envoy).toContain(STATE_READY);
    const nameless = sectionOf(grouped, ACTOR_NAMELESS);
    expect(nameless).not.toBe('');
    expect(nameless).toContain(STATE_READY);

    // State entries print stateDesc only, in ref order
    // (STATE_RECRUITED first).
    expect(grouped.indexOf('Recruited.')).toBeGreaterThanOrEqual(0);
    expect(grouped.indexOf('Ready to explain.')).toBeGreaterThan(
      grouped.indexOf('Recruited.'),
    );

    const ungrouped = sectionOf(out, 'step-actor-ungrouped');
    expect(ungrouped).not.toBe('');
    expect(ungrouped.split('\n')).toContain('**Actors**');
    expect(ungrouped.split('\n')).toContain(`**the archivist (${ACTOR})**`);
    expect(ungrouped).not.toMatch(/^#{1,6} Actors$/m);
  });

  it('QR-ART-05: topics print in listed order with prompts, the retained active-when line and variants, and the node prints its topics in order with the default marked', () => {
    const out = expectOk(renderR2b([topicsQuest()]));
    const step = sectionOf(out, 'step-topic-print');

    expect(step).not.toBe('');
    expect(step.split('\n')).toContain('**Topics**');
    expect(step.split('\n')).toContain('**Nodes**');
    expect(step).not.toMatch(/^#{1,6} Topics$/m);
    expect(step.indexOf(TOPIC_ORDER_A)).toBeGreaterThanOrEqual(0);
    expect(step.indexOf(TOPIC_ORDER_A)).toBeLessThan(
      step.indexOf(TOPIC_ORDER_B),
    );
    expect(step).toContain('(You could ask about the cache.)');
    expect(step).toContain('(You could ask about the archivist.)');
    // The `Match:` half is gone by user decision; its only ID reference
    // (`register cache (item-...)`) therefore stops printing. The gating
    // condition stays, on its own `Active when:` line under the action.
    expect(step).toContain(`the archivist (${ACTOR})`);
    expect(step).not.toContain(`register cache (${ITEM_CACHE})`);
    expect(step).not.toContain('Match:');
    expect(step).toContain('Active when: flag `order-a-active` set');
    expect(step).toContain('order-a-active');
    expect(step).toContain('knows topic');
    expect(step).toContain(TOPIC_TOKEN);
    expect(step).toContain('The first response.');
    expect(step).toContain('The gated first response.');
    expect(step).toContain('The second response.');

    // Node: embedded topics are bold labels inside the node entry, each
    // findable by its own ID now that the ` (default)` suffix is stripped
    // before the ID match (F4).
    const nodeLeadIn = `**${NODE_TYPES}**`;
    expect(step.split('\n')).toContain(nodeLeadIn);
    const defaultTopic = sectionOf(step, TOPIC_TYPES);
    const tokenTopic = sectionOf(step, TOPIC_TOKEN);
    expect(defaultTopic, 'default node topic').not.toBe('');
    expect(tokenTopic, 'token node topic').not.toBe('');
    expect(lineWith(defaultTopic, `(${TOPIC_TYPES})`)).toContain(
      `(${TOPIC_TYPES}) (default)`,
    );
    // Declared order: the default topic is printed before the second one.
    const nodeOnward = step.slice(step.indexOf(nodeLeadIn));
    expect(nodeOnward.indexOf(`(${TOPIC_TYPES})`)).toBeGreaterThanOrEqual(0);
    expect(nodeOnward.indexOf(`(${TOPIC_TYPES})`)).toBeLessThan(
      nodeOnward.indexOf(`(${TOPIC_TOKEN})`),
    );
    expectBoldIdLabel(defaultTopic, TOPIC_TYPES);
    expect(lineWith(tokenTopic, `(${TOPIC_TOKEN})`)).not.toContain('(default)');
    expect(nodeOnward).not.toContain(`the archivist (${ACTOR})`);
  });

  it('QR-ART-06: puzzles print requirements, dependsOn, solve effects, topic and score, and quizzes print questions and both effect lists', () => {
    const out = expectOk(renderR2b([proofsQuest()]));
    const step = sectionOf(out, 'step-proof-print');

    expect(step).not.toBe('');
    expect(step.split('\n')).toContain('**Puzzles**');
    expect(step.split('\n')).toContain('**Quizzes**');
    expect(step).not.toMatch(/^#{1,6} Puzzles$/m);

    const required = sectionOf(step, PUZZLE_REQUIRED);
    expect(required).not.toBe('');
    expect(required.split('\n', 1)[0]).toBe(`**${PUZZLE_REQUIRED}**`);
    expect(required).toContain('bins-labelled');
    expect(required).toContain(`solved ${PUZZLE}`);
    expect(required).toContain(`passed ${QUIZ}`);
    expect(required).toContain('holding');
    expect(required).toContain(ITEM_CACHE);
    expect(required).toContain('knows topic');
    expect(required).toContain(TOPIC_TOKEN);
    expect(required).toContain('The required message.');
    expect(required).toContain('required-solved');
    expect(required).toContain(SPEC_TOPIC);
    expect(required).toMatch(/score\D*2/iu);

    const message = sectionOf(step, PUZZLE_MESSAGE);
    expect(message).not.toBe('');
    expect(message).toContain(PUZZLE_REQUIRED);
    expect(message).toContain('The message from the puzzle.');
    expect(message).toContain('message-solved');
    expect(message).toContain(SPEC_TOPIC);
    expect(message).toMatch(/score\D*3/iu);

    // Quiz questions are bold labels nested in the quiz entry (they end a
    // sectionOf artefact section), so quiz content is read from the quiz
    // lead-in to the end of the step section.
    const quizLeadIn = `**${QUIZ}**`;
    expect(step.split('\n')).toContain(quizLeadIn);
    const quiz = step.slice(step.indexOf(quizLeadIn));
    expectBoldIdLabel(quiz, QUESTION_ONE);
    expectBoldIdLabel(quiz, QUESTION_TWO);
    expect(quiz).toContain('the archivist');
    expect(quiz).toContain(SPEC_TOPIC);
    expect(quiz).toMatch(/pass mark\D*1/iu);
    expect(quiz).toMatch(/score\D*1/iu);
    expect(
      quiz.indexOf('Which type holds a whole number?'),
    ).toBeGreaterThanOrEqual(0);
    expect(quiz.indexOf('Which type holds a whole number?')).toBeLessThan(
      quiz.indexOf('Which type holds text?'),
    );
    expect(quiz).toContain('integer');
    expect(quiz).toContain('real');
    expect(quiz).toContain('string');
    expect(quiz).toContain('character');
    const quizLines = quiz.split('\n');
    const optionLines = quizLines.filter(
      (line) => line.includes('integer') || line.includes('real'),
    );
    const correctLine =
      optionLines.find((line) => line.includes('integer')) ?? '';
    const wrongLine = optionLines.find((line) => line.includes('real')) ?? '';
    expect(correctLine).toMatch(/correct/iu);
    expect(wrongLine).not.toMatch(/correct/iu);
    expect(quiz).toContain('An integer is a whole number.');
    expect(quiz).toContain('A string holds a sequence of characters.');
    expect(quiz).toContain(`quiz-passed:${QUIZ}`);
    expect(quiz).toContain('changes lives by -1');
    expect(quiz).toContain('A wrong answer costs a life.');
  });

  it('QR-ART-07/QR-FMT-07/QR-FMT-08: hazards print trigger, when, effects and once, hints print targets, levels and cooldown, and level hazards are bold lead-ins before the steps they press on', () => {
    const out = expectOk(renderR2b([hazardQuest()]));
    const outLines = out.split('\n');

    // Only quest, group, chain and step headings remain (max depth 4), so
    // level 3 can mean only a chain (QR-FMT-08).
    expect(headingLinesOf(out)).toEqual([
      '# The Hazard Quest (quest-hazard-printers)',
      '## The Hazard Group (group-hazards)',
      '### Chain chain-hazard. (chain-hazard)',
      '#### Beat step-hazard-print. (step-hazard-print)',
      '### Chain chain-hazard-idle. (chain-hazard-idle)',
      '#### Beat chain-hazard-idle-step. (chain-hazard-idle-step)',
    ]);

    expect(outLines).toContain('**Hazards**');
    expect(outLines).toContain(`**${HAZARD_QUEST}**`);
    expect(out.indexOf('**Hazards**')).toBeLessThan(
      out.indexOf('(group-hazards)'),
    );
    expect(out.indexOf(`(${HAZARD_QUEST})`)).toBeLessThan(
      out.indexOf('(chain-hazard)'),
    );
    expect(out).not.toMatch(/^#{1,6} Hazards$/m);
    const questHazard = sectionOf(out, HAZARD_QUEST);
    expect(questHazard).not.toBe('');
    expect(questHazard.split('\n', 1)[0]).toBe(`**${HAZARD_QUEST}**`);
    expect(questHazard).toContain('every turn');
    expect(questHazard).toContain('hunt-active');
    expect(questHazard).toContain('The hunt catches you.');
    expect(questHazard).toMatch(/once/iu);

    const group = sectionOf(out, 'group-hazards');
    expect(group).not.toBe('');
    expect(group.split('\n')).toContain('**Hazards**');
    expect(group.split('\n')).toContain(`**${HAZARD_GROUP}**`);
    expect(group).not.toContain(`**${HAZARD_GROUP} (${HAZARD_GROUP})**`);
    expect(group.indexOf('**Hazards**')).toBeLessThan(
      group.indexOf('(chain-hazard)'),
    );
    const groupHazard = sectionOf(out, HAZARD_GROUP);
    expect(groupHazard).not.toBe('');
    expect(groupHazard).toContain('using');
    expect(groupHazard).toContain(ITEM_CACHE);
    expect(groupHazard).toContain('group-hazard-fired');
    expect(groupHazard).toMatch(/once/iu);

    const stepHazard = sectionOf(out, HAZARD);
    expect(stepHazard).not.toBe('');
    expect(stepHazard).toContain('entering');
    expect(stepHazard).toContain('Sort Bay');
    expect(stepHazard).toContain(ROOM_BAY);
    expect(stepHazard).toContain('cooling-fitted');
    expect(stepHazard).toContain('The cartridge overheats.');
    expect(stepHazard).toMatch(/once/iu);

    // Hint sequence: targets by name and ID, levels in order with unlock
    // condition and text, cooldown.
    const hint = sectionOf(out, HINT);
    expect(hint).not.toBe('');
    for (const target of [PUZZLE, QUIZ, TOPIC_TYPES, ROOM_BAY, SPEC_TOPIC]) {
      expect(hint).toContain(target);
    }
    expect(hint).toContain('Sort Bay');
    expect(hint).toContain('Data types');
    expect(hint.indexOf('Look for the label.')).toBeGreaterThanOrEqual(0);
    expect(hint.indexOf('Look for the label.')).toBeLessThan(
      hint.indexOf('Match each sample.'),
    );
    expect(hint).toContain(`failed-attempts:${QUIZ}`);
    expect(hint).toContain('bins-labelled');
    expect(hint).toMatch(/cooldown\D*2/iu);
  });

  it('QR-ART-08: each spec topic prints on its own lines with title, reference and status in authored order and no evidence note', () => {
    const out = expectOk(renderR2b([specTopicsQuest()]));
    const lines = out.split('\n');
    const specLines = lines.filter(
      (line) =>
        line.startsWith('Spec topic: ') ||
        line.startsWith('Spec reference: ') ||
        line.startsWith('Status: '),
    );

    expect(specLines).toEqual([
      `Spec topic: Data types (${SPEC_TOPIC})`,
      'Spec reference: §1.2.1',
      'Status: covered',
      `Spec topic: Number conversion (${SPEC_TOPIC_TWO})`,
      'Spec reference: §1.2.2',
      'Status: in progress',
    ]);
    expect(out).not.toContain('§1.2.1 · covered');
    expect(out).not.toContain('The hall teaches the five types.');
  });

  it('QR-ART-04..08/QR-FMT-07: full mode prints bold slot lead-ins and no refs ID list, refs-only mode still prints the ID lists', () => {
    const full = expectOk(renderR2b([allSlotsQuest()]));
    const referencesOnly = expectOk(
      renderR2b([allSlotsQuest()], ['--refs-only']),
    );
    const referenceLines = [
      `Rooms: ${ROOM_BAY}`,
      `Items: ${ITEM_CACHE}`,
      `Scenery: ${SCENERY_HANGERS}`,
      `Actors: ${ACTOR}`,
      `ActorStates: ${STATE_READY}`,
      `Topics: ${TOPIC_TYPES}`,
      `Nodes: ${NODE_TYPES}`,
      `Puzzles: ${PUZZLE}`,
      `Quizzes: ${QUIZ}`,
      `Hazards: ${HAZARD}`,
      `Hints: ${HINT}`,
    ];

    for (const line of referenceLines) {
      expect(full).not.toContain(line);
      expect(referencesOnly).toContain(line);
    }

    const step = sectionOf(full, 'step-slots');
    expect(step).not.toBe('');
    const stepLines = step.split('\n');
    for (const label of [
      'Rooms',
      'Items',
      'Scenery',
      'Actors',
      'ActorStates',
      'Topics',
      'Nodes',
      'Puzzles',
      'Quizzes',
      'Hazards',
      'Hints',
    ]) {
      expect(stepLines, `slot ${label} lead-in`).toContain(`**${label}**`);
      expect(full).not.toMatch(new RegExp(`^#{1,6} ${label}$`, 'm'));
    }
    expect(stepLines).toContain(`**register cache (${ITEM_CACHE})**`);
  });

  // QR-FMT-13 (re-pinned by QR-ATT-16): the action sits above the reply or
  // replies, one indexed lead-in per entry, the gating condition stays on its
  // own `Active when:` line under the action, and the `Match:` text is gone.
  it('QR-FMT-13: each topic prints its action above the replies, the retained active-when line under it and no Match text', () => {
    const out = expectOk(renderR2b([topicsQuest()]));
    const step = sectionOf(out, 'step-topic-print');
    expect(step).not.toBe('');

    for (const row of ORDER_TOPIC_ROWS) {
      const topic = sectionOf(step, row.id);
      expect(topic, row.id).not.toBe('');
      // Spread the declared options only, so an absent `activeWhen` or
      // `replyCount` means "no gating line" / "plain prose" rather than an
      // explicit `undefined` (exactOptionalPropertyTypes).
      expectTopicRow(topic, row);
      expect(topic).not.toContain('Match:');
    }

    // knowledgeQuest's TOPIC_PLAIN authors no isActive: no gating line, and
    // the single entry prints the bare lead-in.
    const plainOut = expectOk(render([knowledgeQuest()]));
    const plainTopic = sectionOf(
      sectionOf(plainOut, 'step-topic-plain'),
      TOPIC_PLAIN,
    );
    expect(plainTopic).not.toBe('');
    expectTopicAttribution(plainTopic, '(You could ask about sorting.)', {
      responses: ['The sort is plain.'],
    });
    expect(plainTopic).not.toContain('Match:');
    expect(plainTopic).not.toContain('Active when:');
  });
});
