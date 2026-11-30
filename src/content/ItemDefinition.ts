// Canonical definition from application-and-ui.md §3.2.
import type { Effect } from '../core/effects/Effect';

export interface ItemDefinition {
  readonly id: string;
  readonly name: string;
  readonly aliases: readonly string[];
  readonly portable: boolean;
  readonly description: string;
  readonly initialRoom: string; // starting owner; ownership lives in state
  // §5.2: authored in-voice reply when a non-portable item is taken; omit when
  // absent so the handler uses the canonical fallback (user decision, 2026-11-25).
  readonly refusalText?: string;
  // Optional authored prose for a conditional `use` producer; the accepted card
  // field `useText` for `item-assistance-calibration-dial` in
  // docs/content/assistance-ward/rooms.yaml is the authority. Omit when the card
  // supplies no `useText`.
  readonly useText?: {
    readonly success: string;
    readonly blocked?: string;
  };
  // Optional targeted `use <item> on <target>` rows; omit when absent (§5.2,
  // areas.md §7). The card author supplies every identifier and effect.
  readonly targetedUses?: readonly {
    readonly targetId: string;
    readonly roomId: string;
    readonly requires?: readonly string[];
    readonly effects: readonly Effect[];
  }[];
  // §12: an optional collectible duck; omit otherwise (bible §12).
  readonly collection?: 'duck';
}
