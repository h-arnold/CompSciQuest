import type { ContentBundle } from '../../content/ContentBundle';
import type { Direction } from '../../types/domain';
import type { GameState } from '../GameState';
import type { World } from '../World';
import type { Exit } from '../Exit';
import { areaPairForRoom } from '../AreaProgress';
import { classifyLocationState, locationStateEntry } from './LocationState';
import type { LocationState } from './LocationState';

export type { LocationState } from './LocationState';
export { classifyLocationState, locationStateEntry } from './LocationState';

export interface LocationOption {
  readonly direction: Direction;
  readonly state: LocationState;
  readonly name: string;
  readonly note?: string;
  readonly emoji: string;
}

export interface BuildLocationOptionsArguments {
  readonly roomId: string;
  readonly state: GameState;
  readonly bundle: ContentBundle;
  readonly world: World;
}

// Display-only order (feature plan §Player-facing line). Parser order is unchanged.
const DISPLAY_DIRECTION_ORDER: readonly Direction[] = [
  'north',
  'east',
  'south',
  'west',
  'up',
  'down',
  'in',
  'out',
];

const DISPLAY_DIRECTION_INDEX = new Map<Direction, number>(
  DISPLAY_DIRECTION_ORDER.map((direction, index) => [direction, index]),
);

function destinationName(
  bundle: ContentBundle,
  currentRoomId: string,
  exit: Exit,
): string {
  const currentArea = areaPairForRoom(bundle, currentRoomId);
  const destinationArea = areaPairForRoom(bundle, exit.targetRoomId);

  if (
    destinationArea !== undefined &&
    (currentArea === undefined ||
      currentArea.worldId !== destinationArea.worldId ||
      currentArea.areaId !== destinationArea.areaId)
  ) {
    const area = bundle.areas.getById(destinationArea.areaId);
    if (area !== undefined) {
      return area.name;
    }
  }

  const destinationRoom = bundle.rooms.getById(exit.targetRoomId);
  return destinationRoom?.title ?? exit.targetRoomId;
}

function noteForState(exit: Exit, state: LocationState): string | undefined {
  const note = exit.stateText?.[state];
  return typeof note === 'string' && note.length > 0 ? note : undefined;
}

export function buildLocationOptions(
  arguments_: BuildLocationOptionsArguments,
): readonly LocationOption[] {
  const { roomId, state, bundle, world } = arguments_;
  const room = bundle.rooms.getById(roomId);
  if (room === undefined) {
    return [];
  }

  return (
    [...room.exits]
      // eslint-disable-next-line unicorn/no-array-sort -- tsconfig lib target does not include Array#toSorted in this repo
      .sort((left, right) => {
        const leftIndex =
          DISPLAY_DIRECTION_INDEX.get(left.direction) ??
          Number.MAX_SAFE_INTEGER;
        const rightIndex =
          DISPLAY_DIRECTION_INDEX.get(right.direction) ??
          Number.MAX_SAFE_INTEGER;
        return leftIndex - rightIndex;
      })
      .map((exit) => {
        const locationState = classifyLocationState(
          world.canTraverse(exit, state),
        );
        const entry = locationStateEntry(locationState);
        const note = noteForState(exit, locationState);
        return {
          direction: exit.direction,
          state: locationState,
          name: destinationName(bundle, roomId, exit),
          emoji: entry.emoji,
          ...(note !== undefined && { note }),
        };
      })
  );
}

export interface BuildRoomSummaryArguments {
  readonly roomId: string;
  readonly state: GameState;
  readonly bundle: ContentBundle | undefined;
  readonly world: World | undefined;
}

export function buildRoomSummary(arguments_: BuildRoomSummaryArguments): {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly locations: readonly LocationOption[];
} {
  const { roomId, state, bundle, world } = arguments_;
  const room = bundle?.rooms.getById(roomId);
  if (room === undefined) {
    return { id: roomId, title: roomId, description: '', locations: [] };
  }
  if (bundle === undefined || world === undefined) {
    return {
      id: room.id,
      title: room.title,
      description: room.description,
      locations: [],
    };
  }
  return {
    id: room.id,
    title: room.title,
    description: room.description,
    locations: buildLocationOptions({ roomId, state, bundle, world }),
  };
}
