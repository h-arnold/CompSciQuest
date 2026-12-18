// Single source of truth for the save directive one-liner. The text lives in
// tools/enhancement/instruction.txt (docs/developer/storage-schema.md §2;
// tools/enhancement/tag.sh L18-L19 and L24). The read is deliberately lazy:
// importing this module must never throw while unrelated test files collect.
import { readFileSync } from 'node:fs';

export interface InstructionFields {
  readonly context: string;
  readonly notes: string;
  readonly guidance: string;
}

const INSTRUCTION_URL = new URL(
  '../../tools/enhancement/instruction.txt',
  import.meta.url,
);

export function readInstructionText(): string {
  return readFileSync(INSTRUCTION_URL, 'utf8').trim();
}

export function instructionFields(): InstructionFields {
  const text = readInstructionText();
  return { context: text, notes: text, guidance: text };
}
