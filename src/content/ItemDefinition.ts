// Canonical definition from application-and-ui.md §3.2.
import type { ConditionalText } from './ConditionalText';
import type { Effect } from '../core/effects/Effect';
import type { ScopedAlias } from './NameScope';

// One authored put row on the target item's card (targeted-puts plan §2.1, §3).
// The declaring item is the target; an omitted `itemId` is the wildcard for any
// put item. Prose fields and `destroysItem` are read by the runtime put
// resolution, and `effects` stays the canonical Effect list.
export interface TargetedPut {
  readonly itemId?: string;
  readonly roomId: string;
  readonly effects?: readonly Effect[];
  readonly text?: string;
  readonly speaksItemText?: boolean;
  readonly speaksTargetText?: boolean;
  readonly destroysItem?: boolean;
}

export interface ItemDefinition {
  readonly id: string;
  readonly name: string;
  readonly aliases: readonly ScopedAlias[];
  // The area that declares the card, stamped by the adapter so `area`-scoped
  // aliases know their home area (scoped-names-and-variants.md §3.1).
  readonly areaId?: string;
  readonly portable: boolean;
  readonly description: ConditionalText;
  readonly initialRoom: string; // starting owner; ownership lives in state
  // §5.2: authored in-voice refusal reply, read when a non-portable item is
  // taken and by `takeInteraction()` as the fallback line for a grouped take
  // (after `useText.blocked`, before the generic take refusal); omit when
  // absent so each handler uses the canonical fallback (user decision, 2026-11-25).
  readonly refusalText?: ConditionalText;
  // Optional authored prose for a `use` producer; the plain-`use` fallback also
  // speaks `success` when no targeted, authored-use or fixed row matches
  // (application-and-ui.md §5.2). The accepted card field `useText` for
  // `item-assistance-calibration-dial` in
  // docs/content/assistance-ward/rooms.yaml is the authority. Omit when the
  // card supplies no `useText`.
  readonly useText?: {
    readonly success: ConditionalText;
    readonly blocked?: ConditionalText;
  };
  // Authored prose for AUTHORED_USES rows, so a compound-action half never
  // carries `useText`; the plain-use fallback reads only `useText` (§5.2).
  readonly interactionText?: {
    readonly success: ConditionalText;
    readonly blocked?: ConditionalText;
  };
  // §5.2: authored success line for a successful unlock, read from the unlock's
  // target item; card shape in content-toolchain.md §2; omit when absent.
  readonly unlockText?: ConditionalText;
  // §5.1: an openable fixture; a `container` reveals held contents when opened
  // and a `door` speaks the plain open line. Omit when the item is no fixture.
  readonly fixture?: 'door' | 'container';
  // §5.1: default true when `fixture` is present; `open` then needs an unlock.
  // `false` removes the lock and wins over `locked: true`.
  readonly lockable?: boolean;
  // §5.1: default true when lockable; `locked: false` seeds `unlocked:<id>`
  // at new game. It never seeds `open:<id>`.
  readonly locked?: boolean;
  // §5.1/§5.2: carried items the lock accepts; omit to accept any carried item
  // and declare [] to accept none (areas.md §7).
  readonly unlockedBy?: readonly string[];
  // §5.1: nudge for the bare `unlock <target>` form, read from the resolved
  // target item. A plain string, not `ConditionalText`, because it is chosen
  // at parse time before a `TurnContext` exists (§3.2). Omit when absent; the
  // content gate reports a blank value and the runtime then speaks the static
  // fallback.
  readonly unlockNudge?: string;
  // Optional targeted `use <item> on <target>` rows; omit when absent (§5.2,
  // areas.md §7). The card author supplies every identifier and effect.
  readonly targetedUses?: readonly {
    readonly targetId: string;
    readonly roomId: string;
    readonly requires?: readonly string[];
    readonly effects: readonly Effect[];
  }[];
  // Optional targeted `put <item> into <target>` rows authored on the target
  // item; omit when absent (targeted-puts plan §2.1, §3). The card author
  // supplies every identifier, effect and prose flag.
  readonly targetedPuts?: readonly TargetedPut[];
  // areas.md §3: an optional collectible duck; omit otherwise.
  readonly collection?: 'duck';
}
