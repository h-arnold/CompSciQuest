// ENG2-HELP-01: pins the player-visible command table: every canonical verb's
// syntax, aliases and help group, transcribed by hand from
// application-and-ui.md §5.2. Keep these expectations in sync with that
// section when the table changes; they are not read back from the module under
// test.
import { describe, expect, it } from 'vitest';
import type { CommandSpec } from '../fixtures/commandTable';
import {
  HELP_GROUPS,
  hasCommandToken,
  loadCommandTable,
} from '../fixtures/commandTable';
import { resolveGameCommand } from '../../src/application/commandResolution';
import {
  KEY_A,
  CHEST_ID,
  loadParser,
  makePutFixture,
} from '../fixtures/parser';
import { npcBundle, npcState } from '../fixtures/npcs';

const OLD_HELP_LINE =
  'Try a direction, take, drop, examine, open, close, unlock, put, look, inventory, score or help.';

const CANONICAL_COMMANDS: readonly CommandSpec[] = [
  {
    verb: 'go',
    syntax: 'go <direction>',
    aliases: [
      'n',
      's',
      'e',
      'w',
      'u',
      'd',
      'in',
      'out',
      'north',
      'south',
      'east',
      'west',
      'up',
      'down',
    ],
  },
  {
    verb: 'take',
    syntax: 'take <item>',
    aliases: ['get', 'pick up'],
  },
  { verb: 'drop', syntax: 'drop <item>', aliases: ['put down'] },
  {
    verb: 'use',
    syntax: 'use <item> [on <target>]',
    // F1: `ring` joins calibrate/turn as a natural use synonym (the hand
    // bell's action text is "You ring the bell").
    aliases: ['calibrate', 'ring', 'turn'],
  },
  {
    verb: 'examine',
    syntax: 'examine <target>',
    aliases: ['x', 'look at', 'read'],
  },
  { verb: 'open', syntax: 'open <target>', aliases: [] },
  { verb: 'close', syntax: 'close <target>', aliases: ['shut'] },
  { verb: 'unlock', syntax: 'unlock <item> <target>', aliases: [] },
  // application-and-ui.md §5.1: the instruction card teaches PLACE, so it is
  // an authorised alias of put.
  { verb: 'put', syntax: 'put <item> <target>', aliases: ['place'] },
  { verb: 'look', syntax: 'look', aliases: [] },
  { verb: 'inventory', syntax: 'inventory', aliases: ['i', 'inv'] },
  { verb: 'score', syntax: 'score', aliases: [] },
  { verb: 'help', syntax: 'help', aliases: ['?'] },
  // application-and-ui.md §5 authorises natural spacing alongside the documented
  // hyphenated form; both aliases come from this canonical table.
  {
    verb: 'talk-to',
    syntax: 'talk-to <npc>',
    aliases: ['talk', 'talk to', 'ask', 'tell'],
  },
  { verb: 'give', syntax: 'give <npc> <item>', aliases: [] },
  { verb: 'show', syntax: 'show <npc> <item>', aliases: [] },
  { verb: 'bye', syntax: 'bye', aliases: ['goodbye'] },
  { verb: 'answer', syntax: 'answer N', aliases: [] },
  { verb: 'hint', syntax: 'hint [target]', aliases: [] },
];

const CANONICAL_DIRECTIONS = [
  { name: 'north', shortcut: 'n' },
  { name: 'south', shortcut: 's' },
  { name: 'east', shortcut: 'e' },
  { name: 'west', shortcut: 'w' },
  { name: 'up', shortcut: 'u' },
  { name: 'down', shortcut: 'd' },
  { name: 'in', shortcut: 'in' },
  { name: 'out', shortcut: 'out' },
] as const;

function sortedBy<T>(
  items: readonly T[],
  key: (item: T) => string,
): readonly T[] {
  const copy = [...items];
  copy.sort((left, right) => key(left).localeCompare(key(right)));
  return copy;
}

function normalise(specs: readonly CommandSpec[]): readonly CommandSpec[] {
  return sortedBy(
    specs.map((spec) => ({
      verb: spec.verb,
      syntax: spec.syntax,
      aliases: sortedBy([...new Set(spec.aliases)], (alias) => alias),
    })),
    (spec) => spec.verb,
  );
}

describe('ENG2-HELP-01 canonical command table', () => {
  it('ENG2-HELP-01: COMMAND_TABLE pins all 19 documented verbs with exact syntax and aliases', async () => {
    const { COMMAND_TABLE } = await loadCommandTable();

    expect(normalise(COMMAND_TABLE)).toEqual(normalise(CANONICAL_COMMANDS));
  });

  it('MD-HELP-01: every COMMAND_TABLE entry declares one of the four documented command groups', async () => {
    const { COMMAND_TABLE } = await loadCommandTable();

    expect(COMMAND_TABLE).toHaveLength(CANONICAL_COMMANDS.length);
    for (const spec of COMMAND_TABLE) {
      expect(
        spec.group,
        `${spec.verb} must declare a help group (spec §6.3)`,
      ).toBeDefined();
      if (spec.group === undefined) {
        throw new Error(`${spec.verb} must declare a help group (spec §6.3)`);
      }
      expect(HELP_GROUPS, `${spec.verb} group must be documented`).toContain(
        spec.group,
      );
    }

    const usedGroups = new Set(COMMAND_TABLE.map((spec) => spec.group));
    const usedGroupNames = [...usedGroups].map(String);
    expect(sortedBy(usedGroupNames, (group) => group)).toEqual(
      sortedBy([...HELP_GROUPS], (group) => group),
    );
    // Saves is a help section fed by SAVE_ACTIONS, not a COMMAND_TABLE group.
    expect(usedGroupNames).not.toContain('Saves');

    // Anchors from the help structure in spec §6.3.
    const byVerb = new Map(
      COMMAND_TABLE.map((spec) => [spec.verb, spec.group]),
    );
    expect(byVerb.get('go')).toBe('Movement');
    expect(byVerb.get('look')).toBe('Looking and handling');
    expect(byVerb.get('examine')).toBe('Looking and handling');
    expect(byVerb.get('talk-to')).toBe('People');
    expect(byVerb.get('score')).toBe('Progress');
  });

  it('ENG2-HELP-01: DIRECTIONS pins the eight documented name and shortcut pairs', async () => {
    const { DIRECTIONS } = await loadCommandTable();

    expect(sortedBy(DIRECTIONS, (direction) => direction.name)).toEqual(
      sortedBy(CANONICAL_DIRECTIONS, (direction) => direction.name),
    );
  });

  it('ENG2-HELP-01: helpText() builds one static list containing every verb, alias and syntax', async () => {
    const { helpText } = await loadCommandTable();
    const text = helpText();

    expect(typeof text).toBe('string');
    expect(text).not.toBe(OLD_HELP_LINE);
    expect(text.length).toBeGreaterThan(OLD_HELP_LINE.length);
    expect(helpText()).toBe(text);

    for (const spec of CANONICAL_COMMANDS) {
      expect(text, `syntax ${spec.syntax} must appear in help`).toContain(
        spec.syntax,
      );
      expect(hasCommandToken(text, spec.verb), `${spec.verb} in help`).toBe(
        true,
      );
      for (const alias of spec.aliases) {
        expect(hasCommandToken(text, alias), `alias ${alias} in help`).toBe(
          true,
        );
      }
    }

    for (const placeholder of [
      '<direction>',
      '<item> <target>',
      '<npc> <item>',
      '<item> [on <target>]',
      'N',
      '[target]',
    ]) {
      expect(text, `${placeholder} must appear in help`).toContain(placeholder);
    }
  });

  it('ENG2-HELP-01: every documented alias and direction resolves through parse() to its primary verb', async () => {
    const { COMMAND_TABLE, DIRECTIONS } = await loadCommandTable();
    const parser = await loadParser();

    for (const spec of COMMAND_TABLE) {
      for (const alias of spec.aliases) {
        expect(
          parser.parse(alias).verb,
          `${alias} must resolve to ${spec.verb}`,
        ).toBe(spec.verb);
      }
    }

    for (const direction of DIRECTIONS) {
      const short = parser.parse(direction.shortcut);
      const full = parser.parse(direction.name);
      expect(short.verb).toBe('go');
      expect(short.nounPhrases).toEqual([direction.name]);
      expect(full.verb).toBe('go');
      expect(full.nounPhrases).toEqual([direction.name]);
    }

    const multiwordAndPunctuation: readonly (readonly [string, string])[] = [
      ['pick up key', 'take'],
      ['put down key', 'drop'],
      ['look at lamp', 'examine'],
      ['read treatise', 'examine'],
      ['?', 'help'],
    ];
    for (const [input, verb] of multiwordAndPunctuation) {
      expect(parser.parse(input).verb, `${input} must resolve`).toBe(verb);
    }
  });

  it('ENG2-HELP-01: canonical verb identity and count match the verbs the parser resolves', async () => {
    const { COMMAND_TABLE, DIRECTIONS } = await loadCommandTable();
    const parser = await loadParser();
    const observed = new Set<string>();

    for (const spec of COMMAND_TABLE) {
      observed.add(parser.parse(spec.verb).verb);
      for (const alias of spec.aliases) {
        observed.add(parser.parse(alias).verb);
      }
    }
    for (const direction of DIRECTIONS) {
      observed.add(parser.parse(direction.name).verb);
      observed.add(parser.parse(direction.shortcut).verb);
    }

    expect(sortedBy([...observed], (verb) => verb)).toEqual(
      sortedBy(
        CANONICAL_COMMANDS.map((spec) => spec.verb),
        (verb) => verb,
      ),
    );
  });
});

// Bare quiz numbers are accepted answer forms. The "Help" row defines help
// as one static list of every supported command, alias and required syntax.
// Only helpText() output is observed.
describe('bare quiz-number forms in the generated help text', () => {
  it('ENG9-BAREANSWER-01: helpText() lists the bare quiz number forms 1, 2, …', async () => {
    const { helpText } = await loadCommandTable();
    const text = helpText();

    expect(text, 'help must list the bare quiz number answer forms').toContain(
      '1, 2, …',
    );
  });
});

// Two aliases that the instruction card and the player already use are declared
// in the canonical table above. These rows pin the player-visible result, not a
// hidden parser constant.
describe('W7 ward fixes — command aliases (application-and-ui.md §5)', () => {
  it('W7F-01: talk to <npc> is a declared alias and resolves like talk-to <npc>', async () => {
    const { COMMAND_TABLE, helpText } = await loadCommandTable();
    const parser = await loadParser();
    const spec = COMMAND_TABLE.find((entry) => entry.verb === 'talk-to');

    expect(
      spec?.aliases,
      'application-and-ui.md §5 adds natural spacing and the ask/tell openers',
    ).toEqual(expect.arrayContaining(['talk', 'talk to', 'ask', 'tell']));
    expect(parser.parse('talk to nia')).toEqual({
      verb: 'talk-to',
      nounPhrases: ['nia'],
      raw: 'talk to nia',
    });
    expect(parser.parse('talk-to nia')).toEqual({
      verb: 'talk-to',
      nounPhrases: ['nia'],
      raw: 'talk-to nia',
    });
    expect(parser.parse('ask nia about the tiles')).toEqual({
      verb: 'talk-to',
      nounPhrases: ['nia', 'about', 'the', 'tiles'],
      raw: 'ask nia about the tiles',
    });
    expect(parser.parse('tell nia the tiles')).toEqual({
      verb: 'talk-to',
      nounPhrases: ['nia', 'the', 'tiles'],
      raw: 'tell nia the tiles',
    });

    const bundle = npcBundle();
    const state = npcState();
    expect(resolveGameCommand('talk to guide', state, bundle)).toEqual({
      kind: 'talk-to',
      actorId: 'npc-1',
    });
    expect(resolveGameCommand('talk-to guide', state, bundle)).toEqual({
      kind: 'talk-to',
      actorId: 'npc-1',
    });
    expect(hasCommandToken(helpText(), 'talk to')).toBe(true);
  });

  it('W7C-13: read is a declared alias of examine', async () => {
    const { COMMAND_TABLE } = await loadCommandTable();
    const spec = COMMAND_TABLE.find((entry) => entry.verb === 'examine');

    expect(
      spec?.aliases,
      'application-and-ui.md §5.2 adds read to the examine aliases',
    ).toEqual(expect.arrayContaining(['x', 'look at', 'read']));
  });

  it('W7F-02: place <item> in <target> is a declared alias for put', async () => {
    const { COMMAND_TABLE, helpText } = await loadCommandTable();
    const parser = await loadParser();
    const spec = COMMAND_TABLE.find((entry) => entry.verb === 'put');

    expect(spec?.aliases).toEqual(expect.arrayContaining(['place']));
    expect(parser.parse('place brass key in chest').verb).toBe('put');

    const { bundle, state } = makePutFixture();
    const expected = { kind: 'put', itemId: KEY_A, targetId: CHEST_ID };
    expect(
      resolveGameCommand('place brass key in chest', state, bundle),
    ).toEqual(expected);
    expect(resolveGameCommand('put brass key in chest', state, bundle)).toEqual(
      expected,
    );
    expect(hasCommandToken(helpText(), 'place')).toBe(true);
  });
});
