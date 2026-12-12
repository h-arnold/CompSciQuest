// Precondition subset owned by this file: a narrower named subset of Condition.
import type { Condition } from './Condition';

export type Precondition = Condition & {
  readonly kind:
    | 'flag-set'
    | 'has-item'
    | 'visited-room'
    | 'puzzle-solved'
    | 'counter-at-least';
};
