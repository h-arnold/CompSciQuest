// Canonical alias fixtures (scoped-names-and-variants.md §3.1). A plain string
// is the owner's default scope, which is world for items and actors; tests that
// need area or room scope pass the canonical object instead.
import type { ScopedAlias } from '../../src/content/NameScope';

export type AliasInput = string | ScopedAlias;

export function toScopedAlias(alias: AliasInput): ScopedAlias {
  return typeof alias === 'string'
    ? { name: alias, scope: { kind: 'world' } }
    : alias;
}

export function scopedAliases(
  ...entries: readonly AliasInput[]
): readonly ScopedAlias[] {
  return entries.map((entry) => toScopedAlias(entry));
}
