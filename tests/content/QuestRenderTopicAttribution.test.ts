// Topic attribution in the quest renderer default render (matrix
// QR-ATT-01..14). Each topic prints its card-authored action directly above
// the reply or replies it produces, and a multi-entry topic surfaces its
// `strategy.kind` word in the reply lead-in. The intended shape comes from
// the quest-render-topic-attribution brief: quests.md §8 still describes the
// old meta-line form and `docs` rewrites it in this slice. Everything runs
// through runCli with the in-memory ContentIo fake: no real card set,
// filesystem, clock or network, and no renderer helper is reused.
//
// A topic prompt also feeds the step's action row, so the quest builders put
// one attributed topic per step and the assertions scope to the topic entry
// under its bold `**(prompt) (id)**` lead-in.
import { describe, expect, it } from 'vitest';
import { runCli } from '../../tools/content/cli';
import {
  AREA_ID,
  stdoutOf,
  type Data,
  type RenderRun,
} from '../fixtures/questRender';
import { anchorOfHeading, sectionOf } from '../fixtures/questRenderR2';
import {
  NODE_ORDER,
  TOPIC_BARE,
  TOPIC_ORDER_A,
  TOPIC_ORDER_B,
} from '../fixtures/questRenderR2b';
import {
  attributionIo,
  dedupeQuest,
  KNOWN_KINDS,
  LONG_PROMPT,
  LONG_TASK_PROMPT,
  mixedQuest,
  MIXED_STEP,
  singleAndAbsentQuest,
  taskPromptQuest,
  TOPIC_ABSENT,
  TOPIC_DUP,
  TOPIC_NEXT,
  TOPIC_ONCE,
  TOPIC_ONCE_SINGLE,
  TOPIC_ROTATING,
  TOPIC_SEQUENCE,
  TOPIC_TASK,
  TOPIC_UNKNOWN,
  TOPIC_UNKNOWN_SINGLE,
  TOPIC_WRAP,
  UNKNOWN_KIND,
  unknownKindQuest,
} from '../fixtures/questRenderTopicAttribution';

const PROMPTS: Readonly<Record<string, string>> = {
  [TOPIC_ROTATING]: '(Why has the cycle stalled?)',
  [TOPIC_SEQUENCE]: '(Which number comes next?)',
  [TOPIC_ONCE]: '(What do you need from me, Priya?)',
  [TOPIC_ONCE_SINGLE]: '(Priya, do you know the right answer?)',
  [TOPIC_ABSENT]: '(Does the archive hold the answer?)',
  [TOPIC_UNKNOWN]: '(Why does the banner never fall?)',
  [TOPIC_UNKNOWN_SINGLE]: '(Is the banner a warning?)',
  [TOPIC_TASK]: LONG_TASK_PROMPT,
  [TOPIC_WRAP]: LONG_PROMPT,
  [TOPIC_DUP]: '(Where did the cache end up?)',
  [TOPIC_NEXT]: '(Who keeps the archive index?)',
  [TOPIC_BARE]: '(You could ask about nothing.)',
  [TOPIC_ORDER_A]: '(You could ask about the cache.)',
  [TOPIC_ORDER_B]: '(You could ask about the archivist.)',
};

const WIDTH = 100;
const ACTION = '**Action**';
const REPLY = '**Reply';
// One per-kind step, so the --step render determinism covers the strategy
// word as well as the rotating reply count.
const STEP_SLICES = [MIXED_STEP, 'step-attrib-once'];

const EXPECTED_REPLY_TEXT = [
  'The cycle stalls on the second register.',
  'The second register waits for a run.',
  'A run starts once the door closes.',
] as const;

function render(quests: readonly Data[], flags: readonly string[] = []) {
  return runCli(['render', AREA_ID, ...flags], attributionIo(quests));
}

function renderMixed(): string {
  return expectOk(render([mixedQuest()]));
}

function expectOk(run: RenderRun): string {
  expect(run.stderr).toEqual([]);
  expect(run.exitCode).toBe(0);
  return stdoutOf(run);
}

function linesOf(section: string): string[] {
  return section.split('\n');
}

// The only place a topic's attribution can print: under the existing bold
// artefact lead-in carrying the topic ID. An empty list means it did not
// print at all.
//
// `sectionOf` matches on a substring, and a task-list prompt also appears in
// the step's `**Actions**` row, so the search is anchored to the bold artefact
// lead-in `**(<prompt>) (<topic-id>)**` when the prompt is known.
function topicLines(output: string, topicId: string): string[] {
  const prompt = PROMPTS[topicId];
  if (prompt === undefined) return linesOf(sectionOf(output, topicId));
  const leadIn = `**${prompt} (${topicId})**`;
  const lines = linesOf(output);
  const start = lines.indexOf(leadIn);
  if (start === -1) return [];
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    // The next artefact lead-in, a heading, or a block/slot label ends the
    // topic; `**Action**`/`**Reply**`/`**Default**`/`**Variant**` never do.
    if (/^#{1,6} /u.test(line)) {
      end = index;
      break;
    }
    if (BLOCK_OR_SLOT.some((label) => line === `**${label}**`)) {
      end = index;
      break;
    }
    if (/^\*\*\(.+\) \([^()]+\)(?: \(default\))?\*\*$/u.test(line)) {
      end = index;
      break;
    }
    if (/^\*\*[^()]+\([^()]+\)\*\*$/u.test(line)) {
      end = index;
      break;
    }
  }
  return lines.slice(start, end);
}

const BLOCK_OR_SLOT = [
  'Entry state',
  'Actions',
  'Exit state',
  'Rooms',
  'Items',
  'Scenery',
  'Topics',
  'Actors',
  'ActorStates',
  'Nodes',
  'Puzzles',
  'Quizzes',
  'Hazards',
  'Hints',
];

function actionLine(topicId: string): string {
  return `${ACTION} ${PROMPTS[topicId]}`;
}

// Every reply lead-in the topic prints, in order.
function leadInsOf(lines: readonly string[]): string[] {
  return lines.filter((line) => line.startsWith(REPLY));
}

// The action block is printed by `wrapLabelledLeadIn`, which keeps the bold
// label on the first line and may print a task-list or emphasis prompt
// verbatim; the rows below find it by its bold prefix, never by the whole
// prompt, so a wrap or a verbatim prompt is still found.

// Asserts the action line, the blank before it, the optional retained
// `Active when:` line beneath it and the lead-in that follows, then returns
// the action line's position.
function expectActionAbove(
  lines: readonly string[],
  topicId: string,
  leadIn: string,
): number {
  const at = lines.indexOf(actionLine(topicId));
  expect(at, `action line for ${topicId}`).toBeGreaterThan(0);
  expect(lines[at - 1]).toBe('');
  expect(lines[at + 1]).toBe('');
  // The gating condition, when the topic authors one, is the only line
  // between the action and its replies.
  const gating = lines[at + 2] ?? '';
  const hasGating = gating.startsWith('Active when: ');
  if (hasGating) {
    expect(lines[at + 3]).toBe('');
  }
  const replyAt = at + 2 + (hasGating ? 2 : 0);
  expect(lines[replyAt], `first reply lead-in for ${topicId}`).toBe(leadIn);
  expect(lines.every((line) => line !== 'Match:')).toBe(true);
  return at;
}

describe('quest renderer topic attribution (quests.md §8, npcs.md §2)', () => {
  it('QR-ATT-01: a standalone topic prints its action above its reply, blank-separated, with no meta line', () => {
    const out = expectOk(render([mixedQuest()]));
    const lines = topicLines(out, TOPIC_ROTATING);
    expect(lines[0]).toBe(`**${PROMPTS[TOPIC_ROTATING]} (${TOPIC_ROTATING})**`);
    expectActionAbove(
      lines,
      TOPIC_ROTATING,
      '**Reply variant 1 of 3 · rotating**',
    );
    const block = lines.join('\n');
    expect(block).not.toContain('Match:');
    expect(block).not.toContain('Active when:');
  });

  it('QR-ATT-02: a long action prompt wraps with a two-space hanging indent and the bold word never wraps', () => {
    const out = expectOk(render([mixedQuest()]));
    const lines = topicLines(out, TOPIC_WRAP);
    const start = lines.findIndex((line) => line.startsWith(`${ACTION} `));
    expect(start, 'action line').toBeGreaterThanOrEqual(0);

    // The continuation lines are those directly after the first action line
    // that begin with the two-space hanging indent.
    const continued: string[] = [];
    for (let index = start + 1; index < lines.length; index += 1) {
      const line = lines[index] ?? '';
      if (!line.startsWith('  ') || line.startsWith('**')) break;
      continued.push(line);
    }
    expect(continued.length).toBeGreaterThan(1);
    for (const line of continued) {
      expect(line.startsWith('  ')).toBe(true);
      expect(/^ {3}/u.test(line)).toBe(false);
      expect(line.startsWith('**')).toBe(false);
      // wrapLabelledLeadIn keeps the label on the first line and indents the
      // continuation, so each printed line stays inside the 100-column budget
      // (the prompt word count is what widens the block, not a token).
      expect(line.length).toBeLessThanOrEqual(WIDTH);
    }

    // The bold lead-in word sits only on the first line of the action block,
    // and the whole action block reassembles to the prompt.
    expect(lines.filter((line) => line.startsWith(ACTION))).toHaveLength(1);
    const block = [
      (lines[start] ?? '').slice(ACTION.length + 1),
      ...continued.map((line) => line.trimStart()),
    ].join(' ');
    expect(block).toBe(LONG_PROMPT);
  });

  it('QR-ATT-03: a single-reply topic prints the bare reply lead-in with no count and no strategy word', () => {
    const out = expectOk(render([singleAndAbsentQuest()]));
    const lines = topicLines(out, TOPIC_ONCE_SINGLE);
    const at = expectActionAbove(lines, TOPIC_ONCE_SINGLE, '**Reply**');
    expect(lines[at + 3]).toBe('');
    expect(lines[at + 4]).toBe('I know the right answer.');
    expect(leadInsOf(lines)).toEqual(['**Reply**']);
    expect(
      lines.filter((line) => line.startsWith('**Reply variant 1 of 1')),
    ).toEqual([]);
  });

  it('QR-ATT-04: a three-entry rotating topic prints each reply with its index and the strategy word', () => {
    const out = expectOk(render([mixedQuest()]));
    const lines = topicLines(out, TOPIC_ROTATING);
    const leadIns = leadInsOf(lines);
    expect(leadIns).toEqual([
      '**Reply variant 1 of 3 · rotating**',
      '**Reply variant 2 of 3 · rotating**',
      '**Reply variant 3 of 3 · rotating**',
    ]);
    for (const [position, leadIn] of leadIns.entries()) {
      const at = lines.indexOf(leadIn);
      expect(lines[at - 1]).toBe('');
      expect(lines[at + 1]).toBe('');
      expect(lines[at + 2]).toBe(EXPECTED_REPLY_TEXT[position]);
      expect(lines[at + 3]).toBe('');
    }
  });

  it('QR-ATT-05: a two-entry sequence topic numbers both replies with the sequence word', () => {
    const out = expectOk(render([mixedQuest()]));
    const lines = topicLines(out, TOPIC_SEQUENCE);
    expect(leadInsOf(lines)).toEqual([
      '**Reply variant 1 of 2 · sequence**',
      '**Reply variant 2 of 2 · sequence**',
    ]);
    const first = lines.indexOf('**Reply variant 1 of 2 · sequence**');
    expect(lines[first + 1]).toBe('');
    expect(lines[first + 2]).toBe('Count the columns from zero.');
    const second = lines.indexOf('**Reply variant 2 of 2 · sequence**');
    expect(lines[second + 1]).toBe('');
    expect(lines[second + 2]).toBe('Then count the rows from one.');
  });

  it('QR-ATT-06: a three-entry once topic still numbers every authored reply with the once word', () => {
    const out = expectOk(
      render([mixedQuest()], ['--step', 'step-attrib-once']),
    );
    const lines = topicLines(out, TOPIC_ONCE);
    expect(leadInsOf(lines)).toEqual([
      '**Reply variant 1 of 3 · once**',
      '**Reply variant 2 of 3 · once**',
      '**Reply variant 3 of 3 · once**',
    ]);
    expect(lines).not.toContain('**Reply**');
  });

  it('QR-ATT-07: the strategy word is the card kind verbatim and appears only in the reply lead-in', () => {
    const out = expectOk(render([mixedQuest()]));
    const kinds: Readonly<Record<string, string>> = {
      [TOPIC_ROTATING]: 'rotating',
      [TOPIC_SEQUENCE]: 'sequence',
      [TOPIC_ONCE]: 'once',
    };
    let kindLeadIns = 0;
    for (const [topicId, kind] of Object.entries(kinds)) {
      expect(KNOWN_KINDS).toContain(kind);
      const section = sectionOf(out, topicId);
      expect(section).not.toBe('');
      const leads = leadInsOf(linesOf(section));
      expect(leads.length).toBeGreaterThan(0);
      kindLeadIns += leads.length;
      for (const leadIn of leads) {
        expect(leadIn.endsWith(` · ${kind}**`)).toBe(true);
      }
      expect(section).not.toContain('Strategy:');
      // No separate line restates the kind: the topic lead-in carries the ID,
      // and the ID itself embeds the kind (`topic-attrib-rotating`), so the
      // lead-in and the reply lead-ins are the only allowed carriers.
      const restated = linesOf(section).filter(
        (line) =>
          line.includes(kind) &&
          !line.startsWith('**Reply ') &&
          !line.startsWith(`**${PROMPTS[topicId] ?? ''} `),
      );
      expect(restated).toEqual([]);
    }
    expect(kindLeadIns).toBeGreaterThan(3);
  });

  it('QR-ATT-08: a node-embedded topic prints the same action-and-reply structure and keeps the (default) suffix', () => {
    const out = expectOk(render([mixedQuest()]));
    // The node lead-in is a bold artefact label, and the embedded topics are
    // bold labels inside the node entry, so the node block runs from its
    // lead-in to the next block label or heading (the step-scope dashes below
    // are the same read the baseline QR-ART-05 uses).
    const step = sectionOf(out, MIXED_STEP);
    expect(step).not.toBe('');
    const nodeAt = step.indexOf(`**${NODE_ORDER}**`);
    expect(nodeAt, 'node lead-in').toBeGreaterThanOrEqual(0);
    const nodeSection =
      step.slice(nodeAt).split(/\n(?=\*\*[A-Z][a-z]+\*\*$|#{1,6} )/u, 1)[0] ??
      '';
    const nodeLines = linesOf(nodeSection);
    expect(nodeLines).toContain(
      `**${PROMPTS[TOPIC_ORDER_A]} (${TOPIC_ORDER_A})**`,
    );
    expect(nodeLines).toContain(
      `**${PROMPTS[TOPIC_ORDER_B]} (${TOPIC_ORDER_B}) (default)**`,
    );

    const embeddedA = linesOf(sectionOf(nodeSection, TOPIC_ORDER_A));
    expect(embeddedA).not.toHaveLength(0);
    expectActionAbove(embeddedA, TOPIC_ORDER_A, '**Reply**');

    // B is the node default, so its lead-in ends ` (default)`.
    const embeddedB = linesOf(sectionOf(nodeSection, TOPIC_ORDER_B));
    expect(embeddedB[0]).toBe(
      `**${PROMPTS[TOPIC_ORDER_B]} (${TOPIC_ORDER_B}) (default)**`,
    );
    expectActionAbove(
      embeddedB,
      TOPIC_ORDER_B,
      '**Reply variant 1 of 2 · once**',
    );
    expect(leadInsOf(embeddedB)).toEqual([
      '**Reply variant 1 of 2 · once**',
      '**Reply variant 2 of 2 · once**',
    ]);
  });

  it('QR-ATT-09: a repeated topic prints the pointer plus the repeat form with no action and no reply lead-in', () => {
    const slice = expectOk(
      render([dedupeQuest()], ['--step', 'step-attrib-first']),
    );
    const firstLines = topicLines(slice, TOPIC_DUP);
    expect(firstLines).toContain(actionLine(TOPIC_DUP));
    expect(leadInsOf(firstLines)).toEqual(['**Reply**']);

    const out = expectOk(render([dedupeQuest()]));
    const repeat = topicLines(sectionOf(out, 'step-attrib-second'), TOPIC_DUP);
    expect(repeat).not.toHaveLength(0);
    const pointer = `*Full text under [step-attrib-first](#${anchorOfHeading(
      'Beat step-attrib-first. (step-attrib-first)',
    )}).*`;
    expect(repeat.filter((line) => line !== '')).toContain(pointer);
    expect(leadInsOf(repeat)).toEqual([]);
    expect(repeat).not.toContain(ACTION);
    expect(repeat).not.toContain('Match:');
    expect(repeat).not.toContain('Active when:');
    expect(repeat).not.toContain('The cache sits under the bench.');
  });

  it('QR-ATT-10: a blank line separates the last reply from the next artefact, and --refs-only prints no topic prose', () => {
    const out = expectOk(render([taskPromptQuest()]));
    const lines = linesOf(sectionOf(out, 'step-attrib-task'));
    // The next topic authors no isActive, so its block is action, blank,
    // reply, blank, prose.
    const nextAction = actionLine(TOPIC_NEXT);
    const nextAt = lines.indexOf(nextAction);
    expect(nextAt, 'next topic action line').toBeGreaterThan(0);
    expect(lines[nextAt - 1]).toBe('');
    expect(lines[nextAt + 1]).toBe('');
    expect(lines[nextAt + 2]).toBe('**Reply**');
    expect(lines[nextAt + 3]).toBe('');
    expect(lines[nextAt + 4]).toBe('The index is kept by the archivist.');
    expect(lines[nextAt + 5]).toBe('');

    // The task topic's last reply is separated from the next topic's bold
    // lead-in by a blank line: the next lead-in never sits directly under a
    // reply's prose.
    const nextLeadIn = `**${PROMPTS[TOPIC_NEXT]} (${TOPIC_NEXT})**`;
    const nextLeadAt = lines.indexOf(nextLeadIn);
    expect(nextLeadAt, 'next topic lead-in').toBeGreaterThan(0);
    expect(lines[nextLeadAt - 1]).toBe('');
    expect(lines[nextLeadAt - 2]).toBe('The cable runs to the archive.');

    // The slot ends on a blank line, so the last reply never runs into the
    // step's next block.
    expect(lines.at(-1)).toBe('');
    expect(lines.at(-2)).toBe('The index is kept by the archivist.');

    const referencesOnly = expectOk(
      render([taskPromptQuest()], ['--refs-only']),
    );
    expect(referencesOnly).not.toContain(ACTION);
    expect(referencesOnly).not.toContain(REPLY);
    expect(referencesOnly).not.toContain('The cable runs to the archive.');
  });

  it('QR-ATT-11: two default renders and two --step renders are byte-identical', () => {
    const first = renderMixed();
    const second = renderMixed();
    expect(second).toBe(first);
    expect(first).toContain(actionLine(TOPIC_ROTATING));

    for (const stepId of STEP_SLICES) {
      const stepFirst = expectOk(render([mixedQuest()], ['--step', stepId]));
      const stepSecond = expectOk(render([mixedQuest()], ['--step', stepId]));
      expect(stepSecond).toBe(stepFirst);
    }
  });

  it('QR-ATT-12: a topic with no strategy prints the bare reply lead-in for every entry', () => {
    const run = render([singleAndAbsentQuest()]);
    const out = expectOk(run);
    expect(run.exitCode).toBe(0);
    const lines = topicLines(out, TOPIC_ABSENT);
    expect(lines).toContain(actionLine(TOPIC_ABSENT));
    expect(leadInsOf(lines)).toEqual(['**Reply**', '**Reply**', '**Reply**']);
    for (const leadIn of leadInsOf(lines)) {
      expect(leadIn).not.toContain('of');
      expect(leadIn).not.toContain(' · ');
    }
    expect(
      lines.filter((line) => line.startsWith('The archive holds')),
    ).toEqual([
      'The archive holds one answer.',
      'The archive holds a second answer.',
      'The archive holds a third answer.',
    ]);
  });

  it('QR-ATT-13: an unknown kind prints the raw word for several entries and the bare reply for one, never rotating', () => {
    const out = expectOk(render([unknownKindQuest()]));
    const multi = topicLines(out, TOPIC_UNKNOWN);
    expect(leadInsOf(multi)).toEqual([
      `**Reply variant 1 of 2 · ${UNKNOWN_KIND}**`,
      `**Reply variant 2 of 2 · ${UNKNOWN_KIND}**`,
    ]);
    expect(multi.join('\n')).not.toContain('rotating');

    const single = topicLines(out, TOPIC_UNKNOWN_SINGLE);
    expect(leadInsOf(single)).toEqual(['**Reply**']);
    expect(single.join('\n')).not.toContain('rotating');
    expect(single.join('\n')).not.toMatch(/Reply(?: variant)? 1 of 1/u);
  });

  it('QR-ATT-14: a task-list prompt prints verbatim after the action lead-in with no HTML and no escaping', () => {
    const out = expectOk(render([taskPromptQuest()]));
    const lines = topicLines(out, TOPIC_TASK);
    // `wrapLabelledLeadIn` prints a list-marked prompt verbatim, so the whole
    // prompt sits on the action line with no wrap and no escaping.
    const action = lines.find((line) => line.startsWith(`${ACTION} `)) ?? '';
    expect(action).toBe(`${ACTION} ${LONG_TASK_PROMPT}`);
    expect(action).toContain('- [ ] (You follow the cable');
    expect(out).not.toContain('<input');
    expect(out).not.toContain('checkbox');
    expect(out).not.toContain('&minus;');
    expect(out).not.toContain('&lbrack;');
    expect(out).not.toContain(String.raw`\-`);
  });
});
