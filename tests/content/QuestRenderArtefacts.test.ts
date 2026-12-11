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
  r2Io,
  ROOM_GALLERY,
  ROOM_HALL,
  SCENERY_CARD,
  sectionOf as fixtureSectionOf,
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
import { lineWith } from '../fixtures/questRenderR2Output';
import { r3Io, sceneryQuest } from '../fixtures/questRenderR3';

// The shared sectionOf helper keys on the `(id)` heading suffix; F8
// suppresses that suffix when the label already equals the ID, so fall
// back to a bare-ID heading here.
function sectionOf(output: string, id: string): string {
  const suffixed = fixtureSectionOf(output, id);
  if (suffixed !== '') return suffixed;
  const lines = output.split('\n');
  const start = lines.findIndex((line) => {
    const match = /^#{1,6} (.+)$/.exec(line);
    return match?.[1] === id;
  });
  if (start === -1) return '';
  const level = /^#{1,6} /.exec(lines[start] ?? '')?.[0].length ?? 0;
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    const next = /^#{1,6} /.exec(lines[index] ?? '')?.[0].length ?? 0;
    if (next > 0 && next <= level) {
      end = index;
      break;
    }
  }
  return lines.slice(start, end).join('\n');
}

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

// CommonMark parses at most six heading levels (H1-H6). A seventh hash run
// renders as literal `####### text`, so no heading line may go deeper.
function expectNoHeadingDeeperThanSix(markdown: string): void {
  const overDeep = markdown.split('\n').filter((line) => /^#{7,} /u.test(line));
  expect(overDeep).toEqual([]);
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
  it('QR-ART-01: rooms print description variants and exits with preconditions, blockedText and stateText', () => {
    const out = expectOk(render([artefactsQuest()]));
    const gallery = sectionOf(out, ROOM_GALLERY);

    expect(gallery).toContain('Variant Gallery');
    // Variants in authored order, default last under its own heading.
    expect(gallery).toContain('The cases are labelled.');
    expect(gallery).toContain('The plate glints.');
    expect(gallery.indexOf('The cases are labelled.')).toBeLessThan(
      gallery.indexOf('The plate glints.'),
    );
    expect(gallery.indexOf('The plate glints.')).toBeLessThan(
      gallery.indexOf('Default'),
    );
    expect(gallery.indexOf('Default')).toBeLessThan(
      gallery.indexOf('A gallery where'),
    );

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

  it('QR-ART-02: items print every covered text field, the lock summary and full targeted rows', () => {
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

    // Lock summary: the fixture is locked and names its unlocker.
    const locked = sectionOf(out, ITEM_LOCKED);
    expect(locked).toMatch(/locked/iu);
    expect(locked).toContain('brass key');
    expect(locked).toContain(ITEM_KEY);

    // targetedUses row in full: target, room, requires and effects.
    expect(out).toContain('register cache');
    expect(out).toContain(ITEM_CACHE);
    expect(out).toContain('bins-labelled');
    expect(out).toContain('plate-aligned');

    // Wildcard targetedPuts row on the container: room and effects.
    const container = sectionOf(out, ITEM_CONTAINER);
    expect(container).toContain(`Variant Gallery (${ROOM_GALLERY})`);
    expect(container).toContain('bin-filled');
  });

  it('QR-ART-03: scenery prints owning room, aliases and variants, and its raw put row reaches the step', () => {
    const out = expectOk(render([artefactsQuest()]));
    const scenery = sectionOf(out, SCENERY_CARD);

    expect(scenery).toContain(`Variant Gallery (${ROOM_GALLERY})`);
    expect(scenery).toContain('gallery card');
    expect(scenery).toContain('A card of gallery rules.');
    expect(scenery).toContain('The gallery card is annotated.');
    // sceneryOf() drops card targetedPuts rows, so only the index overlay can
    // make this row's effect reachable from the refed scenery.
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
    const out = expectOk(render([artefactsQuest()]));
    const gallery = sectionOf(out, ROOM_GALLERY);

    expect(gallery).toContain(`sort plate (${ITEM_PLATE})`);
    expect(gallery).toContain(`the archivist (${ACTOR})`);
    expect(gallery).toContain('${item:item-missing}');
    expect(gallery).toContain('*Plain emphasis* stays.');
  });
});

describe('quest render remaining artefact printers (quests.md §6, §8, P §5.6)', () => {
  it('QR-ART-04: actor entries print heading, aliases and initial state, and refed states print in ref order', () => {
    const out = expectOk(renderR2b([actorsQuest()]));
    const grouped = sectionOf(out, 'step-actor-print');

    // Per-kind sub-headings sit at the step block level (H5 grouped),
    // beside Entry state and Exit state; artefact headings are one deeper.
    expect(grouped).toContain('##### Actors');
    expect(grouped).toContain('##### ActorStates');
    // Heading name is the display name, else the first alias, else the ID.
    expect(grouped).toContain(`###### the archivist (${ACTOR})`);
    expect(grouped).toContain(`###### the envoy (${ACTOR_ALIASED})`);
    // F8: a nameless actor's heading label already is its ID, so no
    // `(id)` suffix prints.
    expect(grouped).toContain(`###### ${ACTOR_NAMELESS}`);
    expect(grouped).not.toContain(
      `###### ${ACTOR_NAMELESS} (${ACTOR_NAMELESS})`,
    );

    const archivist = sectionOf(grouped, ACTOR);
    expect(archivist).toContain('Aliases: archivist');
    expect(archivist).toContain(STATE_READY);
    const envoy = sectionOf(grouped, ACTOR_ALIASED);
    expect(envoy).toContain('Aliases: the envoy');
    expect(envoy).toContain(STATE_READY);
    const nameless = sectionOf(grouped, ACTOR_NAMELESS);
    expect(nameless).toContain(STATE_READY);

    // State entries print stateDesc and specialDesc in ref order
    // (STATE_RECRUITED is refed before STATE_READY).
    expect(grouped.indexOf('Recruited.')).toBeGreaterThanOrEqual(0);
    expect(grouped.indexOf('Ready to explain.')).toBeGreaterThan(
      grouped.indexOf('Recruited.'),
    );
    expect(grouped.indexOf('The archivist sorts samples.')).toBeLessThan(
      grouped.indexOf('An archivist waits.'),
    );

    // Ungrouped step: H3 sub-heading, H4 artefact heading.
    const ungrouped = sectionOf(out, 'step-actor-ungrouped');
    expect(ungrouped).toContain('### Actors');
    expect(ungrouped).toContain(`#### the archivist (${ACTOR})`);
  });

  it('QR-ART-05: topics print in listed order with match, gating and variants, and the node prints its topics in order with the default marked', () => {
    const out = expectOk(renderR2b([topicsQuest()]));
    expectNoHeadingDeeperThanSix(out);
    const step = sectionOf(out, 'step-topic-print');

    expect(step).toContain('##### Topics');
    expect(step).toContain('##### Nodes');
    // Listed order, prompt included.
    expect(step.indexOf(TOPIC_ORDER_A)).toBeGreaterThanOrEqual(0);
    expect(step.indexOf(TOPIC_ORDER_A)).toBeLessThan(
      step.indexOf(TOPIC_ORDER_B),
    );
    expect(step).toContain('(You could ask about the cache.)');
    expect(step).toContain('(You could ask about the archivist.)');
    // askTell objectIds resolve through the index, ID always shown.
    expect(step).toContain(`register cache (${ITEM_CACHE})`);
    expect(step).toContain(`the archivist (${ACTOR})`);
    // isActive gating in words, including npc-knows.
    expect(step).toContain('order-a-active');
    expect(step).toContain('knows topic');
    expect(step).toContain(TOPIC_TOKEN);
    // Every response goes through the variant printer.
    expect(step).toContain('The first response.');
    expect(step).toContain('The gated first response.');
    expect(step).toContain('The second response.');

    // Node: embedded topics in declared order, default marked by suffix,
    // and only the node ID plus its topics named.
    const node = sectionOf(step, NODE_TYPES);
    expect(node).toContain(NODE_TYPES);
    expect(node.indexOf(TOPIC_TYPES)).toBeGreaterThanOrEqual(0);
    expect(node.indexOf(TOPIC_TYPES)).toBeLessThan(node.indexOf(TOPIC_TOKEN));
    expect(node).toContain(`(${TOPIC_TYPES}) (default)`);
    // Embedded topics are bold non-heading labels, never an H7 heading.
    expectBoldIdLabel(node, TOPIC_TYPES);
    const tokenHeading =
      node.split('\n').find((line) => line.includes(`(${TOPIC_TOKEN})`)) ?? '';
    expect(tokenHeading).not.toContain('(default)');
    expect(node).not.toContain(`the archivist (${ACTOR})`);
  });

  it('QR-ART-06: puzzles print requirements, dependsOn, solve effects, topic and score, and quizzes print questions and both effect lists', () => {
    const out = expectOk(renderR2b([proofsQuest()]));
    expectNoHeadingDeeperThanSix(out);
    const step = sectionOf(out, 'step-proof-print');

    expect(step).toContain('##### Puzzles');
    expect(step).toContain('##### Quizzes');

    const required = sectionOf(step, PUZZLE_REQUIRED);
    // Humanised requirements resolve names and keep IDs.
    expect(required).toContain('bins-labelled');
    expect(required).toContain(`solved ${PUZZLE}`);
    expect(required).toContain(`passed ${QUIZ}`);
    expect(required).toContain('holding');
    expect(required).toContain(ITEM_CACHE);
    expect(required).toContain('knows topic');
    expect(required).toContain(TOPIC_TOKEN);
    // onSolve effects, including message text.
    expect(required).toContain('The required message.');
    expect(required).toContain('required-solved');
    // topicId and score.
    expect(required).toContain(SPEC_TOPIC);
    expect(required).toMatch(/score\D*2/iu);

    const message = sectionOf(step, PUZZLE_MESSAGE);
    // dependsOn resolves through the index (no requirement repeats the ID).
    expect(message).toContain(PUZZLE_REQUIRED);
    expect(message).toContain('The message from the puzzle.');
    expect(message).toContain('message-solved');
    expect(message).toContain(SPEC_TOPIC);
    expect(message).toMatch(/score\D*3/iu);

    const quiz = sectionOf(step, QUIZ);
    // Questions are bold non-heading labels carrying their ID, never H7.
    expectBoldIdLabel(quiz, QUESTION_ONE);
    expectBoldIdLabel(quiz, QUESTION_TWO);
    expect(quiz).toContain('the archivist');
    expect(quiz).toContain(SPEC_TOPIC);
    expect(quiz).toMatch(/pass mark\D*1/iu);
    expect(quiz).toMatch(/score\D*1/iu);
    // questionIds order is read from the printed prompts.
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
    // Both effect lists.
    expect(quiz).toContain(`quiz-passed:${QUIZ}`);
    expect(quiz).toContain('changes lives by -1');
    expect(quiz).toContain('A wrong answer costs a life.');
  });

  it('QR-ART-07: hazards print trigger, when, effects and once, hints print targets, levels and cooldown, and level hazards sit under their headings', () => {
    const out = expectOk(renderR2b([hazardQuest()]));

    // Quest-charged hazard: H2 `Hazards`, H3 hazard, before the entries.
    expect(out).toMatch(/^## Hazards$/m);
    expect(out.indexOf('## Hazards')).toBeLessThan(
      out.indexOf('(group-hazards)'),
    );
    expect(out.indexOf(`(${HAZARD_QUEST})`)).toBeLessThan(
      out.indexOf('(chain-hazard)'),
    );
    const questHazard = sectionOf(out, HAZARD_QUEST);
    expect(questHazard.split('\n', 1)[0]).toMatch(/^### /);
    expect(questHazard).toContain('every turn');
    expect(questHazard).toContain('hunt-active');
    expect(questHazard).toContain('The hunt catches you.');
    expect(questHazard).toMatch(/once/iu);

    // Group-charged hazard: H3 `Hazards`, H4 hazard, inside the group and
    // before its chains.
    const group = sectionOf(out, 'group-hazards');
    expect(group).toContain('### Hazards');
    expect(group).toContain(`#### ${HAZARD_GROUP}`);
    expect(group).not.toContain(`#### ${HAZARD_GROUP} (${HAZARD_GROUP})`);
    expect(group.indexOf('### Hazards')).toBeLessThan(
      group.indexOf('(chain-hazard)'),
    );
    const groupHazard = sectionOf(out, HAZARD_GROUP);
    expect(groupHazard).toContain('using');
    expect(groupHazard).toContain(ITEM_CACHE);
    expect(groupHazard).toContain('group-hazard-fired');
    expect(groupHazard).toMatch(/once/iu);

    // Step-refed hazard: humanised trigger, when, effects and once.
    const stepHazard = sectionOf(out, HAZARD);
    expect(stepHazard).toContain('entering');
    expect(stepHazard).toContain('Sort Bay');
    expect(stepHazard).toContain(ROOM_BAY);
    expect(stepHazard).toContain('cooling-fitted');
    expect(stepHazard).toContain('The cartridge overheats.');
    expect(stepHazard).toMatch(/once/iu);

    // Hint sequence: targets by name and ID, levels in order with unlock
    // condition and text, cooldown.
    const hint = sectionOf(out, HINT);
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

  it('QR-ART-08: the quest root prints one line per spec topic in authored order with title, reference, status and no evidence note', () => {
    const out = expectOk(renderR2b([specTopicsQuest()]));
    const lines = out
      .split('\n')
      .filter((line) => line.startsWith('Spec topic: '));

    expect(lines).toEqual([
      `Spec topic: Data types (${SPEC_TOPIC}) · §1.2.1 · covered`,
      `Spec topic: Number conversion (${SPEC_TOPIC_TWO}) · §1.2.2 · in progress`,
    ]);
    // The R1 prefix survives the extension.
    expect(out).toContain(`Spec topic: Data types (${SPEC_TOPIC})`);
    // The default one-line form prints no evidence note.
    expect(out).not.toContain('The hall teaches the five types.');
  });

  it('QR-ART-04..08: full mode prints no refs ID list for the printed slots, refs-only mode still does', () => {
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
  });
});
