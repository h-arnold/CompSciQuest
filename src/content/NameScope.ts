// Canonical alias scope DTO (scoped-names-and-variants.md §3.1). Core modules
// import these type-only, the same content-to-core boundary ItemDefinition
// already uses for Effect; the parser and every rule over them live in
// src/core/commands/NameScoping.ts.
export type NameScope =
  | { readonly kind: 'world' }
  | { readonly kind: 'area' }
  | { readonly kind: 'room'; readonly roomIds: readonly string[] };

export interface ScopedAlias {
  readonly name: string;
  readonly scope: NameScope;
}
