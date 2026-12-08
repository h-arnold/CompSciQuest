// The one resolved view of an item's conditional text (conditional-text.md
// §Runtime contract). Every present field is resolved through selectText()
// against the live context at handler time; a field absent on the definition
// stays absent in the view, except description, which is always present as ''
// when the definition omits it.
import type { ItemDefinition } from '../../content/ItemDefinition';
import type { TurnContext } from '../TurnContext';
import { selectText } from '../rules/TextSelection';

export interface ResolvedItemText {
  readonly description: string;
  readonly refusalText?: string;
  readonly unlockText?: string;
  readonly useText?: {
    readonly success: string;
    readonly blocked?: string;
  };
  readonly interactionText?: {
    readonly success: string;
    readonly blocked?: string;
  };
}

export function resolveItemText(
  item: ItemDefinition,
  context: TurnContext,
): ResolvedItemText {
  return {
    description: selectText(item.description ?? '', context),
    ...(item.refusalText !== undefined && {
      refusalText: selectText(item.refusalText, context),
    }),
    ...(item.unlockText !== undefined && {
      unlockText: selectText(item.unlockText, context),
    }),
    ...(item.useText !== undefined && {
      useText: {
        success: selectText(item.useText.success, context),
        ...(item.useText.blocked !== undefined && {
          blocked: selectText(item.useText.blocked, context),
        }),
      },
    }),
    ...(item.interactionText !== undefined && {
      interactionText: {
        success: selectText(item.interactionText.success, context),
        ...(item.interactionText.blocked !== undefined && {
          blocked: selectText(item.interactionText.blocked, context),
        }),
      },
    }),
  };
}
