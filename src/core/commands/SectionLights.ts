// Code owned scenery text for the Warp Walk section lights. The reply is read
// from live repair flags at examine time; the room's entry prose stays on its
// authored card (application-and-ui.md §6.1).
import type { GameState } from '../GameState';

export function sectionLightsText(state: GameState): string {
  const isOrder = state.flags['threading-ordered'] === true;
  const hasColours = state.flags['colours-lifted'] === true;
  const hasCounts = state.flags['weft-counted'] === true;
  const isFirstWick = state.flags['condition-plate-set'] === true;
  const isSecondWick = state.flags['rogue-thread-filed'] === true;
  if (!isOrder && !hasColours && !hasCounts && !isFirstWick && !isSecondWick) {
    return 'All four are dark. The glass sections wait for the loom to be put right.';
  }
  const lit: string[] = [];
  if (isOrder) lit.push('ORDER burns steady');
  if (hasColours) lit.push('COLOURS burns steady');
  if (hasCounts) lit.push('COUNTS burns steady');
  if (isFirstWick && isSecondWick) {
    lit.push('END burns with both wicks, the first wick and the second wick');
  } else if (isFirstWick || isSecondWick) {
    lit.push('END holds only one wick');
  }
  const dark: string[] = [];
  if (!isOrder) dark.push('ORDER');
  if (!hasColours) dark.push('COLOURS');
  if (!hasCounts) dark.push('COUNTS');
  if (!isFirstWick || !isSecondWick) dark.push('END');
  return dark.length === 0
    ? `${lit.join(', ')}.`
    : `${lit.join(', ')}. ${dark.join(', ')} remains dark.`;
}
