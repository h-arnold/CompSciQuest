// Deterministic TypeScript emission for generated content catalogues
// (content-toolchain.md §5). No timestamps and no card-specific ordering.

export interface CatalogueEmit {
  readonly name: string;
  readonly typeName: string;
  readonly importPath: string;
  readonly entries: readonly Record<string, unknown>[];
}

function stripAuthoring(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => stripAuthoring(item));
  if (typeof value !== 'object' || !(value instanceof Object)) return value;
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([key]) => key !== 'authoring')
      .map(([key, child]) => [key, stripAuthoring(child)]),
  );
}

export function cleanEntry(
  data: Record<string, unknown>,
  ...drop: readonly string[]
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(data)
      .filter(([key]) => key !== 'authoring' && !drop.includes(key))
      .map(([key, value]) => [key, stripAuthoring(value)]),
  );
}

// Each entry is one compact JSON line with a leading indent; multi-line
// pretty-printing would break the 600-line source cap (content-toolchain.md §5).
function indentJson(value: unknown, spaces: number): string {
  return `${' '.repeat(spaces)}${JSON.stringify(value)}`;
}

export interface CatalogueEmission {
  readonly text: string;
  readonly locations: Readonly<Record<string, number>>;
}

export interface LineIndexEntry {
  readonly source_file: string;
  readonly source_location: string;
}

export type LineIndex = Readonly<Record<string, LineIndexEntry>>;

// The first emitted entry sits on line 5: header, import, blank, declaration.
const FIRST_ENTRY_LINE = 5;

export function emitCatalogueIndexed(spec: CatalogueEmit): CatalogueEmission {
  const entries = spec.entries.map((entry) => indentJson(entry, 2));
  const body = entries.length === 0 ? '[]' : `[\n${entries.join(',\n')}\n]`;
  const text = [
    '// GENERATED FILE — do not edit. Regenerate with npm run content:generate.',
    `import type { ${spec.typeName} } from '${spec.importPath}';`,
    '',
    `export const ${spec.name}: readonly ${spec.typeName}[] = ${body};`,
    '',
  ].join('\n');
  const locations: Record<string, number> = {};
  for (const [index, entry] of spec.entries.entries()) {
    const id = entry['id'];
    if (typeof id === 'string') locations[id] = FIRST_ENTRY_LINE + index;
  }
  return { text, locations };
}

export function emitCatalogue(spec: CatalogueEmit): string {
  return emitCatalogueIndexed(spec).text;
}

export function buildLineIndex(
  emissions: readonly {
    readonly path: string;
    readonly locations: Readonly<Record<string, number>>;
  }[],
): LineIndex {
  const index: Record<string, LineIndexEntry> = {};
  for (const emission of emissions) {
    for (const [id, line] of Object.entries(emission.locations)) {
      index[id] = { source_file: emission.path, source_location: `L${line}` };
    }
  }
  return index;
}
