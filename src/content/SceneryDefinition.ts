// Canonical room scenery from scoped-names-and-variants.md §5: card scenery
// carries scoped aliases and conditional description prose, so the runtime
// reads it from the bundle instead of a code-owned table.
import type { ConditionalText } from './ConditionalText';
import type { ScopedAlias } from './NameScope';

export interface SceneryDefinition {
  readonly id: string;
  readonly aliases: readonly ScopedAlias[];
  readonly description: ConditionalText;
}
