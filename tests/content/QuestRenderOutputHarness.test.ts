// Regression test for the R2 output harness (matrix RS-14 and PF-22). The two
// room description change labels and the player-facing `**Hint**` lead-in are
// structural prose, not artefact lead-ins, so boldArtefactIdOf() must ignore
// them and sectionOf() must keep the surrounding section open across them.
import { describe, expect, it } from 'vitest';
import { boldArtefactIdOf, sectionOf } from '../fixtures/questRenderR2Output';

const LABELS = [
  'Room description after this action: Records Office',
  'Room description after this step: Records Office',
  'Room description after this action: Records Office (north wing)',
  'Room description after this step: Records Office (north wing)',
] as const;

describe('quest render output harness for room change labels (RS-14)', () => {
  it('RS-14: boldArtefactIdOf ignores both labels, with a plain and a parenthesised room name', () => {
    for (const label of LABELS) {
      expect(boldArtefactIdOf(`**${label}**`), label).toBeUndefined();
    }
  });

  it('RS-14: sectionOf does not end a room section at either label', () => {
    const output = [
      '**Rooms**',
      '',
      '**Records Office (room-records-office)**',
      'The shelves are shut.',
      '',
      '**Room description after this action: Records Office (north wing)**',
      '',
      'The shelves stand open.',
      '',
      '**Room description after this step: Records Office (north wing)**',
      '',
      'The shelves are lit.',
      '',
      'Exit south: Demonstration Ward (room-assistance-demonstration)',
      '',
      '**Items**',
      '',
      '**register cache (item-register-cache)**',
      'A small cache of registers.',
    ].join('\n');

    const section = sectionOf(output, 'room-records-office');
    expect(section).toContain('The shelves are lit.');
    expect(section).toContain(
      'Exit south: Demonstration Ward (room-assistance-demonstration)',
    );
    expect(section).not.toContain('**Items**');
    expect(section).not.toContain('A small cache of registers.');
  });

  it('RS-14: sectionOf does not end a topic section at either label', () => {
    const output = [
      '**Topics**',
      '',
      '**(You could open the cupboard.) (topic-open-cupboard)**',
      '**Action** (You could open the cupboard.)',
      'Active when: flag `supply-key-used` set',
      '',
      '**Room description after this action: Records Office (north wing)**',
      '',
      'The shelves stand open.',
      '',
      '**Reply**',
      '',
      'The cupboard is open.',
      '',
      '**Items**',
    ].join('\n');

    const section = sectionOf(output, 'topic-open-cupboard');
    expect(section).toContain('The cupboard is open.');
    expect(section).not.toContain('**Items**');
  });

  it('PF-22: boldArtefactIdOf treats **Hint** as a structural lead-in', () => {
    expect(boldArtefactIdOf('**Hint**')).toBeUndefined();
  });

  it('PF-22: sectionOf keeps a hint body inside the section above **Hint**', () => {
    const output = [
      '**Topics**',
      '',
      '**(You could ask about the roster.) (topic-hint-roster)**',
      '**Action** (You could ask about the roster.)',
      '',
      '`choose "(You could ask about the roster.)"`',
      '',
      '**Reply**',
      '',
      'The roster names every post.',
      '',
      '**Hint**',
      '',
      'Check the roster on the wall.',
      '',
      '**Items**',
      '',
      '**register cache (item-hint-cache)**',
      'A small cache of registers.',
    ].join('\n');

    const section = sectionOf(output, 'topic-hint-roster');
    expect(section).not.toBe('');
    expect(section).toContain('Check the roster on the wall.');
    expect(section).not.toContain('**Items**');
    expect(section).not.toContain('A small cache of registers.');
  });
});
