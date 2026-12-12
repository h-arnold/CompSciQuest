// Output accessors shared by the R2 renderer tests. They read the Markdown
// the renderer prints and never import the renderer itself, so an assertion
// cannot become vacuous by reusing the implementation's own helpers.
//
// Form note (quest-render-format slice): artefact and block titles are now
// bold lead-in labels, not headings. These accessors therefore find entries
// by their bold lead-in (`**<label> (<id>)**`, or `**<id>**` when the label
// already is the ID) and end an artefact section at the next heading, bold
// artefact lead-in, or bold block/slot label — never at a field label
// (**Description** and kin) or a variant header. Step, quest, group and
// chain sections are still headings (levels 1-4 only) and keep the original
// next-heading-at-the-same-or-higher-level end rule.

const BLOCK_OR_SLOT_LABELS = new Set([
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
]);

// Labels that sit above printed prose rather than naming another artefact:
// a covered field, a targeted row, and the structural lead-ins of a topic or
// a hint (`**Action**`, `**Reply**`, `**Hint**`). A bold line in this set
// never ends a section, so a topic's replies and a hint's body stay inside
// the section the reader sees them under.
const FIELD_LABELS = new Set([
  'Description',
  'Refusal',
  'Unlock text',
  'Use text (success)',
  'Use text (blocked)',
  'Interaction text (success)',
  'Interaction text (blocked)',
  'Targeted uses',
  'Targeted puts',
  'Action',
  'Reply',
  'Hint',
]);

function headingLevel(line: string): number {
  const match = /^(#{1,6}) /.exec(line);
  return match?.[1]?.length ?? 0;
}

function headingIdOf(line: string): string | undefined {
  const match = /^#{1,6} .* \(([^()]+)\)$/.exec(line);
  return match?.[1];
}

function headingBareIdOf(line: string): string | undefined {
  const match = /^(#{1,6}) ([^ ]+)$/.exec(line);
  return match?.[2];
}

function boldInner(line: string): string | undefined {
  const match = /^\*\*(.+)\*\*$/.exec(line);
  return match?.[1];
}

// The ID carried by a bold artefact lead-in, or undefined for a bold line
// that is a block, slot, field or variant label rather than an artefact.
export function boldArtefactIdOf(line: string): string | undefined {
  const inner = boldInner(line);
  if (inner === undefined) return undefined;
  if (inner === 'Default' || /^Variant(?: —|$)/.test(inner)) return undefined;
  // The room-description change labels are structural prose even when the
  // room name ends in a parenthesised token, which the artefact-ID rule
  // below would otherwise read as an ID (RS-14).
  if (
    /^Room description after (?:this (?:action|step)|USE |PUT )/u.test(inner)
  ) {
    return undefined;
  }
  if (BLOCK_OR_SLOT_LABELS.has(inner) || FIELD_LABELS.has(inner)) {
    return undefined;
  }
  // A reply lead-in carries its count and strategy kind, so it never matches
  // the plain label set above; it is structural, like `Reply` itself.
  if (/^Reply variant \d+ of \d+ · [^\s()]+$/u.test(inner)) return undefined;
  // Strip ` (default)` first: the ID regex's greedy `.*` would otherwise
  // capture the suffix itself as the ID.
  const unsuffixed = inner.replace(/ \(default\)$/u, '');
  const suffixed = /^.* \(([^()]+)\)$/.exec(unsuffixed);
  if (suffixed?.[1] !== undefined) return suffixed[1];
  return /^[^\s()]+$/.test(inner) ? inner : undefined;
}

function isBlockOrSlotLabel(line: string): boolean {
  const inner = boldInner(line);
  return inner !== undefined && BLOCK_OR_SLOT_LABELS.has(inner);
}

function isArtefactTerminator(line: string): boolean {
  return (
    headingLevel(line) > 0 ||
    isBlockOrSlotLabel(line) ||
    boldArtefactIdOf(line) !== undefined
  );
}

function artefactSectionEnd(lines: readonly string[], start: number): number {
  for (let index = start + 1; index < lines.length; index += 1) {
    if (isArtefactTerminator(lines[index] ?? '')) return index;
  }
  return lines.length;
}

// The step, quest, group, chain or artefact section for `<id>`: a heading
// section ends at the next heading of the same or a higher level; a bold
// artefact section ends at the next heading, artefact lead-in or block or
// slot label.
export function sectionOf(output: string, id: string): string {
  const lines = output.split('\n');
  const start = lines.findIndex((line) => {
    const level = headingLevel(line);
    const isHeading =
      level >= 1 &&
      level <= 4 &&
      (headingIdOf(line) === id || headingBareIdOf(line) === id);
    return isHeading || boldArtefactIdOf(line) === id;
  });
  if (start === -1) return '';
  const startLine = lines[start] ?? '';
  const level = headingLevel(startLine);
  let end = lines.length;
  if (level === 0) {
    end = artefactSectionEnd(lines, start);
  } else {
    for (let index = start + 1; index < lines.length; index += 1) {
      const next = headingLevel(lines[index] ?? '');
      if (next > 0 && next <= level) {
        end = index;
        break;
      }
    }
  }
  return lines.slice(start, end).join('\n');
}

// The lines under the first block label (`**<label>**`) up to the next
// heading, block or slot label, or artefact lead-in.
export function blockUnder(section: string, label: string): string {
  const lines = section.split('\n');
  const start = lines.indexOf(`**${label}**`);
  if (start === -1) return '';
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    if (isArtefactTerminator(lines[index] ?? '')) {
      end = index;
      break;
    }
  }
  return lines.slice(start + 1, end).join('\n');
}

// The prose under an artefact lead-in up to the next bold label, the next
// Exit line or the end of the section. Room descriptions print bare prose
// under the state-resolved contract, so this reads the entry alone and never
// a following change block or artefact.
export function roomEntryOf(section: string): string {
  const lines = section.split('\n');
  const end = lines.findIndex(
    (line, index) =>
      index > 0 && (boldInner(line) !== undefined || line.startsWith('Exit ')),
  );
  return lines.slice(1, end === -1 ? lines.length : end).join('\n');
}

// The nearest variant or default label above a printed variant text, so an
// annotation assertion can never read another variant's label.
export function headingBefore(output: string, text: string): string {
  const lines = output.split('\n');
  const index = lines.findIndex((line) => line.includes(text));
  if (index === -1) return '';
  for (let cursor = index; cursor >= 0; cursor -= 1) {
    const line = lines[cursor] ?? '';
    if (/^\*\*(?:Variant(?:\*\*| — )|Default\*\*)/.test(line)) return line;
  }
  return '';
}

export function lineWith(block: string, token: string): string {
  return block.split('\n').find((line) => line.includes(token)) ?? '';
}

export function headingLinesOf(output: string): string[] {
  return output.split('\n').filter((line) => headingLevel(line) > 0);
}

// Lines from the first line exactly equal to `startLine` up to (excluding)
// the next line exactly equal to one of `endLines`, or the end of the block.
export function segmentBetween(
  block: string,
  startLine: string,
  endLines: readonly string[] = [],
): string {
  const lines = block.split('\n');
  const start = lines.indexOf(startLine);
  if (start === -1) return '';
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    if (endLines.includes(lines[index] ?? '')) {
      end = index;
      break;
    }
  }
  return lines.slice(start, end).join('\n');
}

// Lines from the variant or default label governing `text` through the
// first line containing `text`.
export function variantBlockOf(section: string, text: string): string[] {
  const lines = section.split('\n');
  const textIndex = lines.findIndex((line) => line.includes(text));
  if (textIndex === -1) return [];
  let start = -1;
  for (let cursor = textIndex; cursor >= 0; cursor -= 1) {
    const line = lines[cursor] ?? '';
    if (/^\*\*(?:Variant(?:\*\*| — )|Default\*\*)/.test(line)) {
      start = cursor;
      break;
    }
  }
  return start === -1 ? [] : lines.slice(start, textIndex + 1);
}

// GitHub-style anchor for a heading text, derived here from the Markdown
// rule (lower-case, punctuation dropped, spaces to hyphens) so dedupe
// expectations do not reuse the renderer's own anchor helper.
export function anchorOfHeading(headingText: string): string {
  return headingText
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N} -]/gu, '')
    .replaceAll(' ', '-');
}
