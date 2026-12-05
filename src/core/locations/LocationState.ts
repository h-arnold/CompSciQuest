// Canonical location-state vocabulary (generated-location-options plan §State).
// Registry/classifier own presentation and classification; no renderer branches
// on the state itself.

export type LocationState = 'open' | 'shut';

export interface LocationStateEntry {
  readonly state: LocationState;
  readonly emoji: string;
  readonly label: string;
  readonly position: number;
}

const LOCATION_STATE_REGISTRY: readonly LocationStateEntry[] = [
  { state: 'open', emoji: '🔓', label: 'open', position: 0 },
  { state: 'shut', emoji: '🔒', label: 'shut', position: 1 },
];

const LOCATION_STATE_BY_ID = new Map<LocationState, LocationStateEntry>(
  LOCATION_STATE_REGISTRY.map((entry) => [entry.state, entry]),
);

export const LOCATION_STATES: readonly LocationState[] =
  LOCATION_STATE_REGISTRY.map((entry) => entry.state);

export function isLocationState(value: string): value is LocationState {
  return LOCATION_STATE_BY_ID.has(value as LocationState);
}

export function locationStateEntry(state: LocationState): LocationStateEntry {
  // The registry is total over the canonical union; the fallback is defensive.
  return (
    LOCATION_STATE_BY_ID.get(state) ??
    (LOCATION_STATE_REGISTRY[0] as LocationStateEntry)
  );
}

export function classifyLocationState(canTraverse: boolean): LocationState {
  // Ordered classifier list (first match wins). Open is the only traversable
  // state in the starting vocabulary.
  const classifiers: readonly {
    readonly matches: (isTraversable: boolean) => boolean;
    readonly state: LocationState;
  }[] = [
    { matches: (isTraversable): boolean => isTraversable, state: 'open' },
    { matches: (): boolean => true, state: 'shut' },
  ];
  const match = classifiers.find((classifier) =>
    classifier.matches(canTraverse),
  );
  return match?.state ?? 'shut';
}
