// Move-player application extracted from EffectApplier (conditional-text.md
// §Read sites). Called only from EffectApplier.applyEntityEffect, so the
// mutation path stays behind EffectApplier.apply as the sole entry point
// (shared-rules.md §5). The destination position is written before the room
// summary is built, so the summary reads the entered room, while the
// returned previous position lets the caller keep the area life gate on
// the departed area.
import type { ContentBundle } from '../../content/ContentBundle';
import { areaPairForRoom } from '../AreaProgress';
import type { GameEvent } from '../events/GameEvent';
import type { GameState } from '../GameState';
import { buildRoomSummary } from '../locations/index';
import type { Position } from '../../types/domain';
import type { World } from '../World';
import type { Effect } from './Effect';

export interface MovePlayerResult {
  readonly roomEvent: Extract<GameEvent, { readonly type: 'room-entered' }>;
  readonly previous: Position;
  readonly pair: { readonly worldId: string; readonly areaId: string };
}

export function applyMovePlayer(
  state: GameState,
  effect: Extract<Effect, { readonly kind: 'move-player' }>,
  bundle: ContentBundle | undefined,
  world: World | undefined,
): MovePlayerResult {
  const player = state.player as {
    position: { worldId: string; areaId: string; roomId: string };
  };
  const previous: Position = { ...player.position };
  const pair: { readonly worldId: string; readonly areaId: string } =
    areaPairForRoom(bundle, effect.roomId) ?? previous;
  player.position = { ...pair, roomId: effect.roomId };
  const roomEvent: Extract<GameEvent, { readonly type: 'room-entered' }> = {
    type: 'room-entered',
    room: buildRoomSummary({
      roomId: effect.roomId,
      state,
      bundle,
      world,
    }),
  };
  return { roomEvent, previous, pair };
}
