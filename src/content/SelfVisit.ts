// Snapshot-consistency walk from conditional-text.md §Validation. Room entry
// text is a snapshot taken before the visit is recorded, so a visited-room
// condition naming the owning room inside that room's own description or exit
// preconditions can never be read as written and is a finding. The walk
// recurses through `all`, `any` and `not` and is total over unknown input.
function asRecord(
  value: unknown,
): Readonly<Record<string, unknown>> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Readonly<Record<string, unknown>>)
    : undefined;
}

function collectSelfVisit(
  condition: unknown,
  roomId: string,
  label: string,
  problems: string[],
): void {
  const record = asRecord(condition);
  if (record === undefined) return;
  const kind: unknown = record['kind'];
  if (kind === 'visited-room' && record['roomId'] === roomId) {
    problems.push(
      `${label}: visited-room condition names its own room '${roomId}'`,
    );
    return;
  }
  if (kind === 'all' || kind === 'any') {
    const of: unknown = record['of'];
    if (!Array.isArray(of)) return;
    for (const child of of) {
      collectSelfVisit(child, roomId, label, problems);
    }
    return;
  }
  if (kind === 'not') {
    collectSelfVisit(record['of'], roomId, label, problems);
  }
}

// Reports every visited-room condition naming `roomId` reachable from
// `condition`, each prefixed with the caller-supplied owner label.
export function selfVisitProblems(
  condition: unknown,
  roomId: string,
  label: string,
): readonly string[] {
  const problems: string[] = [];
  collectSelfVisit(condition, roomId, label, problems);
  return problems;
}
