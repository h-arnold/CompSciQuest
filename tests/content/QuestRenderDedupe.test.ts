// Red tests for dedupe, first-appearance reduction and the shortened
// pointer (matrix QR-DUP-01..03, QR-FMT-16, QR-UNCH-02). Everything runs
// through runCli with the in-memory ContentIo fake: no real card set,
// filesystem, clock or network. The pointer shape is pinned by the
// quest-render-format brief: `*Full text under [<step id>](#<anchor>).*`
// targeting the first-appearance step heading.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  ROOM_HALL,
  stdoutOf,
  type Data,
  type RenderRun,
} from '../fixtures/questRender';
import {
  anchorOfHeading,
  dedupeQuest,
  exitQuest,
  ITEM_PLAIN,
  ITEM_CLUE,
  ITEM_VARIANT,
  r2Io,
  sectionOf,
} from '../fixtures/questRenderR2';
import {
  ACTOR,
  duplicateActorQuest,
  embeddedFirstQuest,
  embeddedTopicQuest,
  NODE_ORDER,
  r2bIo,
  STATE_READY,
  TOPIC_ORDER_A,
} from '../fixtures/questRenderR2b';
import { expectTopicAttribution } from '../fixtures/questRenderTopicShape';

function render(quests: readonly Data[], flags: readonly string[] = []) {
  return runCli(['render', AREA_ID, ...flags], r2Io(quests));
}

function renderR2b(quests: readonly Data[], flags: readonly string[] = []) {
  return runCli(['render', AREA_ID, ...flags], r2bIo(quests));
}

function expectOk(run: RenderRun): string {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

function pointerTo(stepId: string, stepHeadingText: string): string {
  return `*Full text under [${stepId}](#${anchorOfHeading(stepHeadingText)}).*`;
}

const DUP_FIRST_POINTER = pointerTo(
  'step-dup-first',
  'Beat step-dup-first. (step-dup-first)',
);

describe('quest render dedupe (quests.md §6, §8, P §5.10)', () => {
  it('QR-DUP-01: first appearance expands, later non-variant appearances point at the first step, and variant fields follow the P3 repeat form', () => {
    const out = expectOk(render([dedupeQuest()]));
    const first = sectionOf(out, 'step-dup-first');
    const second = sectionOf(out, 'step-dup-second');
    expect(first).not.toBe('');
    expect(second).not.toBe('');

    expect(first).toContain('A note with a line.');
    expect(first.split('\n')).toContain(`**plain note (${ITEM_PLAIN})**`);
    expect(first).not.toContain('Full text under');

    const plainRepeat = sectionOf(second, ITEM_PLAIN);
    expect(plainRepeat).not.toBe('');
    expect(plainRepeat.split('\n').filter((l) => l !== '')).toContain(
      DUP_FIRST_POINTER,
    );
    expect(plainRepeat).not.toContain('A note with a line.');
    expect(plainRepeat).not.toContain('Seen earlier under');

    // Variant-bearing field at a no-selection repeat: default plus the
    // other-variants line, with no conditioned variant text (P3).
    const variantRepeat = sectionOf(second, ITEM_VARIANT);
    expect(variantRepeat).not.toBe('');
    expect(variantRepeat).toContain('The variant plate rests here.');
    expect(variantRepeat).not.toContain('The labelled variant plate shines.');
    expect(variantRepeat).toContain('Other variants at first appearance:');
    expect(first).toContain('The labelled variant plate shines.');
  });

  it('QR-DUP-01/QR-UNCH-02: a slice render always expands a repeated artefact in full', () => {
    const out = expectOk(render([exitQuest()], ['--group', 'group-exit']));
    const first = sectionOf(out, 'step-exit-enter');
    const later = sectionOf(out, 'step-exit-other');
    expect(first).not.toBe('');
    expect(later).not.toBe('');
    const plainProse = 'A note with a line.\n\nAnd a second paragraph.';

    expect(first).toContain(plainProse);
    expect(later).toContain(plainProse);
    expect(first.split('\n')).toContain(`**plain note (${ITEM_PLAIN})**`);
    expect(out).not.toContain('Full text under');
    expect(out).not.toContain('Seen earlier under');
  });

  it('QR-DUP-02: a clue surface prints in full at the discovery step and points at the puzzle step', () => {
    const out = expectOk(render([dedupeQuest()]));
    const discovery = sectionOf(out, 'step-dup-first');
    const puzzleStep = sectionOf(out, 'step-dup-puzzle');
    expect(discovery).not.toBe('');
    expect(puzzleStep).not.toBe('');

    expect(discovery).toContain('A ledger of clues.');
    const clueRepeat = sectionOf(puzzleStep, ITEM_CLUE);
    expect(clueRepeat).not.toBe('');
    expect(clueRepeat.split('\n').filter((l) => l !== '')).toContain(
      DUP_FIRST_POINTER,
    );
    expect(clueRepeat).not.toContain('A ledger of clues.');
    expect(out.indexOf('(step-dup-first)')).toBeLessThan(
      out.indexOf('(step-dup-puzzle)'),
    );
  });

  it('QR-DUP-03/QR-UNCH-02: an actor refed in two steps prints its short entry in full at both appearances', () => {
    const out = expectOk(renderR2b([duplicateActorQuest()]));
    const first = sectionOf(out, 'step-actor-first');
    const second = sectionOf(out, 'step-actor-second');
    expect(first).not.toBe('');
    expect(second).not.toBe('');

    for (const appearance of [first, second]) {
      const actorEntry = sectionOf(appearance, ACTOR);
      expect(actorEntry).not.toBe('');
      expect(actorEntry.split('\n')).toContain(`**the archivist (${ACTOR})**`);
      expect(actorEntry).toContain('Aliases: archivist');
      expect(actorEntry).toContain(STATE_READY);
      expect(actorEntry).not.toContain('Full text under');
    }
    // The effective room is not exempt: its second appearance reduces to
    // the shortened pointer at the first step. That pointer belongs to the
    // room, never to the actor entry.
    const roomRepeat = sectionOf(second, ROOM_HALL);
    expect(roomRepeat).not.toBe('');
    expect(roomRepeat.split('\n').filter((l) => l !== '')).toContain(
      pointerTo(
        'step-actor-first',
        'Beat step-actor-first. (step-actor-first)',
      ),
    );
    expect(roomRepeat).not.toContain('A hall of five type bins.');
  });

  // Revision 2 (review finding 3): the repeat rule keys on the artefact,
  // not the slot, so a topic seen standalone and again node-embedded (or
  // the reverse) reduces at the second appearance. TOPIC_ORDER_A carries
  // one variant response, so the repeat form is observable: pointer,
  // default and the other-variants line, with the variant text absent.
  // The first appearance prints the card-authored action, its retained
  // `Active when:` line (user decision) and the reply lead-in
  // (QR-ATT-01/03/08); the `Match:` text is gone.
  const ORDER_A_PROMPT = '(You could ask about the cache.)';
  const ORDER_A_ACTION = `**Action** ${ORDER_A_PROMPT}`;
  const ORDER_A_OTHER =
    'Other variants at first appearance: flag `order-a-active` set';
  const ORDER_A_GATED = 'The gated first response.';
  const ORDER_A_DEFAULT = 'The first response.';
  const ORDER_A_ACTIVE = 'flag `order-a-active` set';

  it('QR-DUP-01/QR-VAR-08/QR-VAR-12: a topic printed standalone then embedded in a first-appearing node reduces to pointer plus repeat variant form', () => {
    const out = expectOk(renderR2b([embeddedTopicQuest()]));
    const firstStep = sectionOf(out, 'step-topic-first');
    const embeddedStep = sectionOf(out, 'step-topic-embedded');
    expect(firstStep).not.toBe('');
    expect(embeddedStep).not.toBe('');

    const standalone = sectionOf(firstStep, TOPIC_ORDER_A);
    expect(standalone).not.toBe('');
    expect(standalone).not.toContain('Match:');
    expect(standalone).toContain(`Active when: ${ORDER_A_ACTIVE}`);
    // The one response prints a variant block (the selected gated text), so
    // only its lead-in is asserted here; the block is pinned below.
    expectTopicAttribution(standalone, ORDER_A_PROMPT, {
      activeWhen: ORDER_A_ACTIVE,
      replyCount: 1,
    });
    expect(standalone).toContain(ORDER_A_GATED);
    expect(standalone).toContain(ORDER_A_DEFAULT);
    expect(standalone).not.toContain('Full text under');
    expect(standalone).not.toContain('Other variants at first appearance:');

    const node = sectionOf(embeddedStep, NODE_ORDER);
    expect(node).not.toBe('');
    const embedded = sectionOf(embeddedStep, TOPIC_ORDER_A);
    expect(embedded).not.toBe('');
    expect(embedded.split('\n', 1)[0]).toContain(`(${TOPIC_ORDER_A})`);
    expect(embedded.split('\n', 1)[0]).toMatch(/^\*\*/u);
    expect(embedded.split('\n')).toContain(
      pointerTo(
        'step-topic-first',
        'Beat step-topic-first. (step-topic-first)',
      ),
    );
    expect(embedded).toContain(ORDER_A_DEFAULT);
    expect(
      embedded
        .split('\n')
        .filter((line) =>
          line.startsWith('Other variants at first appearance:'),
        ),
    ).toEqual([ORDER_A_OTHER]);
    expect(embedded).not.toContain(ORDER_A_GATED);
    expect(embedded).not.toContain('Match:');
    expect(embedded).not.toContain('Active when:');
    expect(embedded).not.toContain('**Action**');
    expect(embedded).not.toContain('**Reply');
  });

  it('QR-DUP-01/QR-VAR-08: a topic first embedded in a node then printed standalone reduces at the standalone repeat', () => {
    const out = expectOk(renderR2b([embeddedFirstQuest()]));
    const nodeStep = sectionOf(out, 'step-node-first');
    const afterStep = sectionOf(out, 'step-topic-after');
    expect(nodeStep).not.toBe('');
    expect(afterStep).not.toBe('');

    const embedded = sectionOf(nodeStep, TOPIC_ORDER_A);
    expect(embedded).not.toBe('');
    expect(embedded).not.toContain('Match:');
    expect(embedded).toContain(`Active when: ${ORDER_A_ACTIVE}`);
    expectTopicAttribution(embedded, ORDER_A_PROMPT, {
      activeWhen: ORDER_A_ACTIVE,
      replyCount: 1,
    });
    expect(embedded).toContain(ORDER_A_GATED);
    expect(embedded).toContain(ORDER_A_DEFAULT);
    expect(embedded).not.toContain('Full text under');

    const standalone = sectionOf(afterStep, TOPIC_ORDER_A);
    expect(standalone).not.toBe('');
    expect(standalone.split('\n')).toContain(
      pointerTo('step-node-first', 'Beat step-node-first. (step-node-first)'),
    );
    expect(standalone).toContain(ORDER_A_DEFAULT);
    expect(
      standalone
        .split('\n')
        .filter((line) =>
          line.startsWith('Other variants at first appearance:'),
        ),
    ).toEqual([ORDER_A_OTHER]);
    expect(standalone).not.toContain(ORDER_A_GATED);
    expect(standalone).not.toContain('Match:');
    expect(standalone).not.toContain('Active when:');
    expect(standalone).not.toContain('**Action**');
    expect(standalone).not.toContain('**Reply');
  });

  it('QR-DUP-01: a step slice and a group slice expand standalone and embedded topics in full', () => {
    const stepSliced = expectOk(
      renderR2b([embeddedTopicQuest()], ['--step', 'step-topic-embedded']),
    );
    const embedded = sectionOf(stepSliced, TOPIC_ORDER_A);
    expect(embedded).not.toBe('');
    expect(embedded).not.toContain('Match:');
    expect(embedded).toContain(`Active when: ${ORDER_A_ACTIVE}`);
    expectTopicAttribution(embedded, ORDER_A_PROMPT, {
      activeWhen: ORDER_A_ACTIVE,
      replyCount: 1,
    });
    expect(embedded).toContain(ORDER_A_GATED);
    expect(embedded).toContain(ORDER_A_DEFAULT);
    expect(stepSliced).not.toContain('Full text under');
    expect(stepSliced).not.toContain('Other variants at first appearance:');

    const groupSliced = expectOk(
      renderR2b([embeddedTopicQuest()], ['--group', 'group-embedded-topic']),
    );
    const standalone = sectionOf(
      sectionOf(groupSliced, 'step-topic-first'),
      TOPIC_ORDER_A,
    );
    const groupedEmbedded = sectionOf(
      sectionOf(groupSliced, 'step-topic-embedded'),
      TOPIC_ORDER_A,
    );
    expect(standalone).not.toBe('');
    expect(groupedEmbedded).not.toBe('');
    expect(standalone).toContain(ORDER_A_GATED);
    expect(groupedEmbedded).toContain(ORDER_A_GATED);
    for (const expanded of [standalone, groupedEmbedded]) {
      expect(expanded).not.toContain('Match:');
      expect(expanded.split('\n')).toContain(ORDER_A_ACTION);
    }
    expect(groupSliced).not.toContain('Full text under');
    expect(groupSliced).not.toContain('Other variants at first appearance:');
  });

  it('QR-FMT-16: the dedupe pointer is the shortened step form with its anchor on the first step heading', () => {
    const out = expectOk(render([dedupeQuest()]));
    const second = sectionOf(out, 'step-dup-second');
    const plainRepeat = sectionOf(second, ITEM_PLAIN);
    expect(plainRepeat).not.toBe('');

    const pointerLines = plainRepeat
      .split('\n')
      .filter((line) => line.startsWith('*Full text under '));
    expect(pointerLines).toEqual([DUP_FIRST_POINTER]);
    expect(pointerLines[0]).toBe(
      '*Full text under [step-dup-first]' +
        '(#beat-step-dup-first-step-dup-first).*',
    );
    expect(plainRepeat).not.toContain('[plain note (item-plain-note)]');
    expect(plainRepeat).not.toContain('Seen earlier under');
  });
});
