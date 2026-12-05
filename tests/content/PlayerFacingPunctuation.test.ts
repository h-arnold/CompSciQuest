// W7C-25: engine-owned player-facing string literals and template text under
// src/** carry no em dash, en dash or semicolon (narrative-principles.md Prime
// Directive; application-and-ui.md §5.2). Comments and the generated
// src/content/authored/** files are excluded.
//
// The TypeScript compiler parses each source file so the scan sees exactly the
// string and template literal nodes. Comments, regular expression literals and
// TypeScript syntax such as statement semicolons are never treated as copy.
// Literal text is the cooked value, so an escape such as \u2014 or \x3b is
// flagged too. Source text is inlined at build time by Vite; no runtime
// file-system, clock, random or network call is made.
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const SRC_SOURCES = import.meta.glob('../../src/**/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const AUTHORED_PREFIX = '../../src/content/authored/';
const FORBIDDEN = new Set(['\u{2014}', '\u{2013}', ';']);

interface LiteralHit {
  readonly index: number;
  readonly char: string;
}

function isLiteralNode(
  node: ts.Node,
): node is ts.StringLiteral | ts.TemplateLiteralToken {
  return ts.isStringLiteral(node) || ts.isTemplateLiteralToken(node);
}

function visitLiteralNodes(
  node: ts.Node,
  visit: (literal: ts.StringLiteral | ts.TemplateLiteralToken) => void,
): void {
  if (isLiteralNode(node)) visit(node);
  ts.forEachChild(node, (child) => visitLiteralNodes(child, visit));
}

function scanLiteralText(source: string): readonly LiteralHit[] {
  const sourceFile = ts.createSourceFile(
    'snippet.ts',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  const hits: LiteralHit[] = [];
  visitLiteralNodes(sourceFile, (literal) => {
    const index = literal.getStart(sourceFile);
    for (const char of literal.text) {
      if (FORBIDDEN.has(char)) hits.push({ index, char });
    }
  });
  return hits;
}

function lineAt(source: string, index: number): number {
  return source.slice(0, index).split('\n').length;
}

function describeChar(char: string): string {
  if (char === ';') return 'semicolon';
  return char === '\u{2014}' ? 'em dash' : 'en dash';
}

function offenders(): readonly string[] {
  const found: string[] = [];
  for (const [path, source] of Object.entries(SRC_SOURCES)) {
    if (path.startsWith(AUTHORED_PREFIX)) continue;
    for (const hit of scanLiteralText(source)) {
      found.push(
        `${path}:${lineAt(source, hit.index)} has a ${describeChar(hit.char)} in literal text`,
      );
    }
  }
  return found;
}

function charsIn(source: string): readonly string[] {
  return scanLiteralText(source).map((hit) => hit.char);
}

describe('engine-owned player-facing punctuation (narrative-principles.md Prime Directive)', () => {
  it('W7C-25: no em dash, en dash or semicolon remains in src/** literal text', () => {
    expect(
      Object.keys(SRC_SOURCES).length,
      'the src/** source glob must return files, or this scan would pass vacuously',
    ).toBeGreaterThan(0);
    expect(
      offenders(),
      'player-facing string and template literals must use full stops and colons',
    ).toEqual([]);
  });
});

describe('player-facing punctuation scanner self-tests', () => {
  it('flags a semicolon inside a quoted string', () => {
    expect(charsIn("const phrase = 'wait; then go';")).toEqual([';']);
  });

  it('flags an em dash inside a template literal', () => {
    expect(charsIn('const phrase = `wait \u{2014} then go`;')).toEqual([
      '\u{2014}',
    ]);
  });

  it('flags an escaped em dash inside a quoted string', () => {
    const source = String.raw`const phrase = 'wait \u2014 then go';`;
    expect(charsIn(source)).toEqual(['\u{2014}']);
  });

  it('skips a quote-bearing regex literal and still flags a later string', () => {
    const source = "const pattern = /[';]/;\nconst phrase = 'wait; then go';";
    expect(charsIn(source)).toEqual([';']);
  });

  it('ignores em dashes and semicolons in comments', () => {
    const source =
      "// dash \u{2014} and semicolon ;\n/* block \u{2014} ; */\nconst phrase = 'clean copy';";
    expect(charsIn(source)).toEqual([]);
  });

  it('flags every escape form that produces a forbidden character', () => {
    const cases: readonly (readonly [string, string])[] = [
      [String.raw`\u003b`, ';'],
      [String.raw`\u003B`, ';'],
      [String.raw`\x3b`, ';'],
      [String.raw`\x3B`, ';'],
      [String.raw`\u{3b}`, ';'],
      [String.raw`\u2014`, '\u{2014}'],
      [String.raw`\u{2014}`, '\u{2014}'],
      [String.raw`\u2013`, '\u{2013}'],
      [String.raw`\u{2013}`, '\u{2013}'],
    ];
    for (const [escape, expected] of cases) {
      const source = `const phrase = 'wait ${escape} then go';`;
      expect(charsIn(source), escape).toEqual([expected]);
    }
  });
});
