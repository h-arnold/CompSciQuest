// Canonical room-entry text (spec §6.1, application-and-ui.md §6.1). One helper
// produces the transcript entries shared by room entry and `look`, so the
// level-two location heading and the exits copy cannot drift apart.
import type { LocationOption } from './locations/index';

export const ROOM_HEADING = '##';

function capitaliseDirection(direction: string): string {
  const first = direction[0];
  return first === undefined
    ? direction
    : `${first.toUpperCase()}${direction.slice(1)}`;
}

function locationLine(location: LocationOption): string {
  const head = `${location.emoji}**${capitaliseDirection(location.direction)}:** ${location.name}`;
  return location.note === undefined ? head : `${head} - *${location.note}*`;
}

export function roomEntryLines(room: {
  readonly title: string;
  readonly description: string;
  readonly locations: readonly LocationOption[];
}): readonly string[] {
  return [
    `${ROOM_HEADING} ${room.title}`,
    '',
    room.description,
    'Exits:',
    ...room.locations.map((location) => locationLine(location)),
  ];
}
