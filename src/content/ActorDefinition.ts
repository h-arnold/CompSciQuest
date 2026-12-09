// DESIGN-OWNED GAP: this type is referenced by the ContentBundle contract but
// was not defined alongside it; a canonical definition is expected later.
// Only runtime fields belong here; authoring-only fields (role, voice,
// motivation, relationship) stay in the card source.
import type { ScopedAlias } from './NameScope';

export interface ActorDefinition {
  readonly id: string;
  readonly aliases: readonly ScopedAlias[];
  readonly initialStateId: string;
  // The area that declares the card, stamped by the adapter so `area`-scoped
  // aliases know their home area (scoped-names-and-variants.md §3.1).
  readonly areaId?: string;
  // Authored prose naming the actor in generated lines (§6, §5.3); omitted
  // when the card has none. Not a command alias and never derived from the ID.
  readonly displayName?: string;
}
