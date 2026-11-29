// Canonical union and pure classifier from application-and-ui.md §4.1.
import type { SlotBank } from './SaveManager';

export type MetaAction =
  | { readonly kind: 'save' }
  | { readonly kind: 'save-slot'; readonly slot: number }
  | { readonly kind: 'load' }
  | {
      readonly kind: 'load-slot';
      readonly slot: number;
      readonly bank: SlotBank;
    }
  | { readonly kind: 'download' }
  | { readonly kind: 'import'; readonly text: string }
  | { readonly kind: 'restart' };

const FIRST_SLOT = 1;
const LAST_SLOT = 5;

function slotOf(token: string | undefined): number | undefined {
  if (token === undefined || !/^\d+$/u.test(token)) return undefined;
  const slot = Number(token);
  return slot >= FIRST_SLOT && slot <= LAST_SLOT ? slot : undefined;
}

function saveSlotOf(parts: readonly string[]): MetaAction | undefined {
  if (parts.length !== 2) return undefined;
  const slot = slotOf(parts[1]);
  return slot === undefined ? undefined : { kind: 'save-slot', slot };
}

function loadSlotOf(parts: readonly string[]): MetaAction | undefined {
  if (parts.length < 2 || parts.length > 3) return undefined;
  const isAuto = parts.length === 3;
  if (isAuto && parts[1] !== 'auto') return undefined;
  const slot = slotOf(isAuto ? parts[2] : parts[1]);
  return slot === undefined
    ? undefined
    : { kind: 'load-slot', slot, bank: isAuto ? 'auto' : 'manual' };
}

export function metaActionOf(raw: string): MetaAction | undefined {
  const trimmed = raw.trim();
  const lowered = trimmed.toLowerCase();
  switch (lowered) {
    case 'save': {
      return { kind: 'save' };
    }
    case 'load': {
      return { kind: 'load' };
    }
    case 'download': {
      return { kind: 'download' };
    }
    case 'restart': {
      return { kind: 'restart' };
    }
    default: {
      break;
    }
  }
  const prefix = 'import ';
  if (lowered.startsWith(prefix)) {
    return { kind: 'import', text: trimmed.slice(prefix.length) };
  }
  const parts = lowered.split(/\s+/u);
  const verb = parts[0];
  if (verb === 'save') return saveSlotOf(parts);
  if (verb === 'load') return loadSlotOf(parts);
  return undefined;
}
