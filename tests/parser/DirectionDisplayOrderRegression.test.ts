// E-GLO-32: display-order feature must not change parser/CommandTable direction
// order (feature plan "Generated location options" §Player-facing line).
import { describe, expect, it } from 'vitest';
import { DIRECTIONS } from '../../src/core/commands/CommandTable';

describe('E-GLO-32 direction order regression (display order only)', () => {
  it('E-GLO-32: CommandTable DIRECTIONS keep the parser-facing order unchanged', () => {
    expect(DIRECTIONS.map((direction) => direction.name)).toEqual([
      'north',
      'south',
      'east',
      'west',
      'up',
      'down',
      'in',
      'out',
    ]);
  });
});
