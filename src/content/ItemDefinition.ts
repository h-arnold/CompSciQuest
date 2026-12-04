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
  // Optional authored prose for a `use` producer; the plain-`use` fallback also
  // speaks `success` when no targeted, authored-use or fixed row matches
  // (application-and-ui.md §5.2). The accepted card field `useText` for
  // `item-assistance-calibration-dial` in
  // docs/content/assistance-ward/rooms.yaml is the authority. Omit when the
  // card supplies no `useText`.
  readonly useText?: {
    readonly success: string;
    readonly blocked?: string;
  };
  // §5.2: authored success line for a successful unlock, read from the unlock's
  // target item; card shape in content-toolchain.md §2; omit when absent.
  readonly unlockText?: string;
  // Optional targeted `use <item> on <target>` rows; omit when absent (§5.2,
  // areas.md §7). The card author supplies every identifier and effect.
  readonly targetedUses?: readonly {
    readonly targetId: string;
    readonly roomId: string;
    readonly requires?: readonly string[];
    readonly effects: readonly Effect[];
  }[];
  // areas.md §3: an optional collectible duck; omit otherwise.
  readonly collection?: 'duck';
}
