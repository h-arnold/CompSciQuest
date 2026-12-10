// Output accessors shared by the R2a renderer tests. They read the Markdown
// the renderer prints and never import the renderer itself, so an assertion
// cannot become vacuous by reusing the implementation's own helpers.

function headingLevel(line: string): number {
  const match = /^(#{1,6}) /.exec(line);
  return match?.[1]?.length ?? 0;
}

function headingIdOf(line: string): string | undefined {
  const match = /^#{1,6} .* \(([^()]+)\)$/.exec(line);
  return match?.[1];
}

// The step or artefact section headed by `<label> (<id>)`: from its heading to
// the next heading of the same or a higher level.
export function sectionOf(output: string, id: string): string {
  const lines = output.split('\n');
  const start = lines.findIndex((line) => headingIdOf(line) === id);
  if (start === -1) return '';
  const level = headingLevel(lines[start] ?? '');
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    const next = headingLevel(lines[index] ?? '');
    if (next > 0 && next <= level) {
      end = index;
      break;
    }
  }
  return lines.slice(start, end).join('\n');
}

// The lines under the first heading whose label starts with `label`, up to the
// next heading of any level (entry/exit/actions blocks hold no sub-headings).
export function blockUnder(section: string, label: string): string {
  const lines = section.split('\n');
  const start = lines.findIndex((line) => {
    const level = headingLevel(line);
    return level > 0 && line.slice(level + 1).startsWith(label);
  });
  if (start === -1) return '';
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    if (headingLevel(lines[index] ?? '') > 0) {
      end = index;
      break;
    }
  }
  return lines.slice(start + 1, end).join('\n');
}

// The nearest variant/default heading above a printed variant text, so an
// annotation assertion can never read another variant's heading.
export function headingBefore(output: string, text: string): string {
  const lines = output.split('\n');
  const index = lines.findIndex((line) => line.includes(text));
  if (index === -1) return '';
  for (let cursor = index; cursor >= 0; cursor -= 1) {
    const line = lines[cursor] ?? '';
    if (line.includes('Variant when') || line.includes('Default')) return line;
  }
  return '';
}

export function lineWith(block: string, token: string): string {
  return block.split('\n').find((line) => line.includes(token)) ?? '';
}
