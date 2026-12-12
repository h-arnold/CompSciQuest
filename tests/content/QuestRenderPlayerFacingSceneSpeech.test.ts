// Red tests for the player-facing speech rows: menu order and dedupe, speaker
// lead-ins and reply lead-ins, and message effects once per indexed reply
// (matrix PF-09..PF-11; quests.md §8 Player-facing mode — What a
// player-facing render prints item 3). Everything runs through runCli with the
// in-memory ContentIo fake: no real card set, filesystem, clock or network.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import { segmentBetween } from '../fixtures/questRenderR2Output';
import {
  menuQuest,
  nodeChangeQuest,
  PF_AREA_ID,
  repliesQuest,
  renderIo,
  speechQuest,
  stdoutOf,
  type Data,
} from '../fixtures/questRenderPlayerFacingScene';

function renderPlayerFacing(quests: readonly Data[]): string {
  const io = renderIo(quests);
  const defaultRun = runCli(['render', PF_AREA_ID], io);
  expect(defaultRun.stderr, 'the fixture must render without findings').toEqual(
    [],
  );
  expect(defaultRun.exitCode).toBe(0);
  const run = runCli(['render', PF_AREA_ID, '--player-facing'], io);
  expect(run.stderr, '--player-facing must be an accepted render flag').toEqual(
    [],
  );
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

function linesOf(out: string): readonly string[] {
  return out.split('\n');
}

function requireLine(out: string, line: string): number {
  const index = linesOf(out).indexOf(line);
  expect(
    index,
    `expected the line ${JSON.stringify(line)}`,
  ).toBeGreaterThanOrEqual(0);
  return index;
}

function previousNonEmpty(out: string, line: string): string {
  const lines = linesOf(out);
  const at = lines.indexOf(line);
  expect(
    at,
    `expected the line ${JSON.stringify(line)}`,
  ).toBeGreaterThanOrEqual(0);
  for (let index = at - 1; index >= 0; index -= 1) {
    const candidate = lines[index] ?? '';
    if (candidate.trim().length > 0) return candidate;
  }
  return '';
}

function ascending(indices: readonly number[]): void {
  expect(indices).toEqual(indices.toSorted((left, right) => left - right));
}

describe('player-facing topic menu (quests.md §8 item 3, PF-09)', () => {
  it('PF-09: node topics print first in declared order, then standing topics, and a repeated topic is skipped', () => {
    const out = renderPlayerFacing([menuQuest()]);
    const actions = [
      '**Action** (Ask about the node.)',
      '**Action** (Ask about the second node.)',
      '**Action** (Ask about the repeated line.)',
      '**Action** (Ask about the standing order.)',
      '**Action** (Ask about the active sign.)',
      '**Action** (Ask about the loose thread.)',
    ];
    const indices = actions.map((line) => requireLine(out, line));
    ascending(indices);

    // The same topic IDs via the node and as a standing topic print once.
    expect(
      linesOf(out).filter(
        (line) => line === '**Action** (Ask about the repeated line.)',
      ),
    ).toHaveLength(1);
    // A topic with no responses prints nothing and leaves no empty block.
    expect(out).not.toContain('Ask about nothing at all.');

    // No gating condition, match text, node heading or default suffix.
    expect(out).not.toContain('Active when:');
    expect(out).not.toContain('Match:');
    expect(out).not.toContain('(default)');
    expect(out).not.toContain('**Nodes**');
    expect(out).not.toContain('node-pf-scene-menu');

    // The bound topics print the speaking actor as a bold lead-in; the
    // unbound topic prints no speaker label.
    expect(previousNonEmpty(out, actions[0] ?? '')).toBe('**the compositor**');
    expect(previousNonEmpty(out, actions[1] ?? '')).toBe('**the compositor**');
    expect(previousNonEmpty(out, actions[5] ?? '')).not.toMatch(
      /^\*\*[^*]+\*\*$/u,
    );

    expect(out).not.toContain('topic-pf-scene-');
    expect(out).not.toContain('flag-pf-scene-');
    expect(out).not.toContain('data-types');
  });
});

describe('player-facing topic speech (quests.md §8 item 3, PF-10)', () => {
  it('PF-10: a bound topic prints its speaker and action, the choose line, and the reply lead-in form for one or several responses', () => {
    const out = renderPlayerFacing([speechQuest()]);

    const boundAction = '**Action** (Ask about the font.)';
    const bound = requireLine(out, boundAction);
    expect(previousNonEmpty(out, boundAction)).toBe('**the compositor**');
    expect(requireLine(out, '`choose "Ask about the font."`')).toBeGreaterThan(
      bound,
    );
    const boundSegment = segmentBetween(out, boundAction, [
      '**Action** (Ask about the permutations.)',
    ]);
    expect(boundSegment).not.toBe('');
    expect(boundSegment).toContain('**Reply**');
    expect(boundSegment).not.toContain('**Reply variant');
    expect(boundSegment).toContain('The font is set in gill sans.');

    const rotatingLeadIns = [1, 2, 3].map(
      (position) => `**Reply variant ${String(position)} of 3 · rotating**`,
    );
    const rotatingIndices = rotatingLeadIns.map((line) =>
      requireLine(out, line),
    );
    ascending(rotatingIndices);
    for (const [position, text] of [
      'The first permutation.',
      'The second permutation.',
      'The third permutation.',
    ].entries()) {
      expect(requireLine(out, text)).toBeGreaterThan(
        rotatingIndices[position] ?? -1,
      );
    }

    const loose = '**Action** (Ask about the loose end.)';
    requireLine(out, loose);
    expect(previousNonEmpty(out, loose)).not.toMatch(/^\*\*[^*]+\*\*$/u);
    // Two bound topics print the speaker label, the unbound topic never does.
    expect(out.match(/\*\*the compositor\*\*/gu) ?? []).toHaveLength(2);

    expect(out).not.toContain('topic-pf-scene-');
  });
});

describe('player-facing topic messages (quests.md §8 item 3, PF-11)', () => {
  it('PF-11: every authored reply prints and the topic message prints once per reply in authored order', () => {
    const out = renderPlayerFacing([repliesQuest()]);
    const lines = linesOf(out);
    const message = 'The compositor nods.';
    const messageIndices = lines.flatMap((line, index) =>
      line === message ? [index] : [],
    );
    expect(messageIndices).toHaveLength(3);

    const replies = [
      'The first reply.',
      'The second reply.',
      'The third reply.',
    ];
    const leadIns = [1, 2, 3].map(
      (position) => `**Reply variant ${String(position)} of 3 · rotating**`,
    );
    const replyIndices = replies.map((text) => requireLine(out, text));
    const leadInIndices = leadIns.map((line) => requireLine(out, line));
    // Each reply is followed by its own message, then the next reply lead-in.
    ascending(
      replyIndices.flatMap((replyIndex, position) => [
        replyIndex,
        messageIndices[position] ?? -1,
      ]),
    );

    for (const [position, replyIndex] of replyIndices.entries()) {
      const messageIndex = messageIndices[position] ?? -1;
      expect(messageIndex).toBeGreaterThan(replyIndex);
      const nextLeadIn = leadInIndices[position + 1];
      if (nextLeadIn !== undefined) {
        expect(messageIndex).toBeLessThan(nextLeadIn);
      }
    }

    // A topic with no responses prints no messages and no block.
    expect(out).not.toContain('The silent shelf should not speak.');
    expect(out).not.toContain('Ask about the silent shelf.');
  });
});

// §8 item 3: the room description change caused by a printed topic prints as
// bare new prose after the choose line and before the replies. A topic reached
// through a refed node is part of the menu, so its change must print too.
describe('player-facing node-topic room change (quests.md §8 item 3, PF-27)', () => {
  it('PF-27: a refed node topic prints its block, then the room change after the choose line and before its reply', () => {
    const out = renderPlayerFacing([nodeChangeQuest()]);
    const action = '**Action** (Ask about the lamp.)';
    const choose = '`choose "Ask about the lamp."`';
    const changed = 'The lamp gallery glows softly.';
    const reply = '**Reply**';

    // The node topic prints as a bound topic block.
    expect(previousNonEmpty(out, action)).toBe('**the compositor**');

    // The arriving scene shows the default prose; the topic's flag effect
    // resolves the variant when the topic prints.
    expect(out).toContain(
      'Arriving state: The Lamp Gallery. Room text: default.',
    );
    expect(out).toContain('The lamp gallery is dim.');

    const chooseAt = requireLine(out, choose);
    const changedAt = requireLine(out, changed);
    const replyAt = requireLine(out, reply);
    expect(changedAt).toBeGreaterThan(chooseAt);
    expect(changedAt).toBeLessThan(replyAt);
    expect(previousNonEmpty(out, changed)).toBe(choose);
  });
});
