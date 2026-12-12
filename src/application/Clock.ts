// Injected time source owned by this file; savedAt is ISO 8601.
export interface Clock {
  now(): string;
}
