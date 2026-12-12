// Canonical union from npcs.md §2.
export type ResponseStrategy =
  | { readonly kind: 'once' }
  | { readonly kind: 'sequence' } // play in order, repeat the last
  | { readonly kind: 'rotating' }; // deterministic cycle by uses % responses.length; no Random draw
