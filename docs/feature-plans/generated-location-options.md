# Generated location options

Room entry currently carries two versions of the same information: the italic
direction sentences authored at the end of each description, and a generated
`Exits:` line that names every declared direction. The generated line cannot
tell an open route from a shut one and never names where a route leads. This
design replaces it with a state-aware list built from the content and state the
parser already uses.

The handwritten sentences stay as they are. Removing them is a separate content
task.

## Player-facing line

Each exit renders as one transcript entry:

```text
{emoji}**{Direction}:** {name} - *{note}*
```

Examples:

```text
🔓**South:** Assistance Ward - *Tutorial level*
🔒**East:** Network Hub
```

The note is optional. When it is absent the name is plain and the line ends
there, as in the second example. The name is never styled.

The dash separator is an explicit exception to the punctuation rule. This line
is an index rather than prose, and the dash separates fields instead of clauses.

Locations sort by direction: north, east, south, west, up, down, in, out. This
is a display order only; the parser's own direction order is unchanged.

## Destination name

The name comes from the destination. When the exit leaves the current area, it
is the destination area's authored name. When the exit stays inside the current
area, it is the destination room's title. `areaPairForRoom()` resolves the pair
for both the current room and the destination, so the comparison uses the same
content relation that progress rows use.

## State

A location is open when every precondition on its exit holds and shut
otherwise. The evaluation goes through the same `World.canTraverse()` predicate
that gates `go`, so the line cannot disagree with the parser.

The state vocabulary starts as `open` and `shut` with the 🔓 and 🔒 emoji. A
registry maps each state to its emoji, label and ordering position, and an
ordered classifier list decides which state applies, first match wins. Adding a
future state means adding a registry entry and a classifier. No renderer branches
on the state itself.

## Authoring

An exit declares its per-state notes in the room card, beside the direction,
target and conditions:

```yaml
- direction: south
  to: room-assistance-intake
  stateText:
    open: Tutorial level
    shut: The ward mark must be recorded first
  conditions:
    - kind: flag-set
      flag: tutorial-complete
```

The state is never authored. It is derived from `conditions` at runtime.

`blockedText` keeps its existing job: the in-world denial shown when the player
types `go` at a shut exit. It is a full sentence in a different register from
the short `stateText` label, so the two stay separate fields.

## Runtime contracts

`createWorld()` implements the existing `World` interface with `getRoom()` and
`canTraverse()`. `canTraverse()` builds the `go` context from the exit's own
direction. `RuleEngine` delegates to it, giving traversal one owner.

A new `src/core/locations/` module owns the location domain: the state union and
`LocationOption`, the state registry and classifiers, the direction order, the
builder that resolves state, name and note, and the `RoomSummary` builder used
for entry, boot and `look`. Keeping those builders out of `EffectApplier` leaves
that file below the line cap.

`RoomSummary.exits` becomes `RoomSummary.locations`. State is computed while the
event is built, because the formatter holds no game state. Entry, boot and
`look` all use the same `roomEntryLines()` helper, so the three paths cannot
drift.

## Rendering

`roomEntryLines()` returns the level-two title, a blank line, the description,
an `Exits:` line, then one entry per location. The transcript appends each entry
as its own Markdown block, so the location lines render separately without list
markers or blank lines between them.

## Help and emphasis

`help` teaches two additional conventions beside the existing emphasis legend:

- Bold marks a direction in the exits list.
- 🔓 marks a way that is open now, and 🔒 marks a way that is shut.

`narrative-principles.md` gains a row for the generated location line. The
bold-must-not-promise-an-examine guardrail binds authored prose, not this
generated index. Everywhere else, italic continues to mean a way through.

## Content validation

`roomExitProblems()` lives in `src/content/validateContent.ts` and runs both at
boot against the generated bundle and at authoring time through the shared
findings adapter. Findings carry the `shape` gate. It reports:

- an italic span in a room description that does not name a direction the room
  declares;
- a `stateText` key that is not a known state, or a value that is not a
  non-empty string.

The first check passes on the current cards, so validation stays green when the
mechanism lands. No new gate ID is introduced, and the nine gate IDs keep their
contract.

## Sequence

1. Implement the traversal seam, the location model and its unit coverage.
2. Replace the `RoomSummary` payload and render the new block for entry, boot
   and `look`, including browser QA.
3. Add the shared content validation checks.
4. Update `help` and the narrative rules, and reconcile the developer docs that
   describe the transcript and the shared gate.
5. As a later content task, author per-state notes across the areas and decide
   whether the handwritten direction sentences should be retired.

## Assumptions to confirm

- `in` and `out` sort after `down`.
- Names keep their authored article, so the line reads `The Assistance Ward`.
- The note field is one `stateText:` map keyed by state.
- `Exits:` stays as a header above the location lines.
