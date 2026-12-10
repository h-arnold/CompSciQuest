# Read aloud with auto-read and word highlighting

The transcript is read-only prose. This design adds a speaker control that
reads the latest turn with the browser speech synthesiser, an optional
auto-read mode and best-effort word highlighting. The site stays static:
speech and highlighting use browser APIs, with no backend, recorded audio or
new save state.

## Player-facing behaviour

A toolbar sits inside `main`, above the transcript. It holds two controls:

- a speaker button that reads the latest turn, and stops if pressed again;
- an `Auto-read` toggle that reads each completed ordinary command.

The play button reads whatever the latest transcript output is, including a
meta-action confirmation. It never reads the `> command` echo or an earlier
turn.

Auto-read defaults to off. When it is on, it reads completed ordinary game
commands only. It does not read `save`, `load`, `download`, `import` or
`restart`, the restore batch, or the opening batch after the title screen.

A new command, restart or import stops any speech in progress. The Saves-tab
buttons, slot buttons and typed meta aliases share one lifecycle, so the
button and terminal paths cannot diverge.

If the browser has no speech synthesiser, the toolbar is hidden and the game
is unchanged.

## Speech

Speech is reached through one UI-local port:

```ts
interface WordBoundary {
  readonly charIndex: number;
}

interface SpeechHandlers {
  readonly onBoundary?: (boundary: WordBoundary) => void;
  /** Natural completion or an error, never after stop(). */
  readonly onFinished?: () => void;
}

interface SpeechPort {
  readonly supported: boolean;
  speak(text: string, handlers?: SpeechHandlers): void;
  stop(): void;
}
```

`charIndex` is the raw absolute position in the full spoken text. It may land
on whitespace or punctuation. The word itself is derived by the text index,
not by the adapter.

The browser adapter:

- is constructed with the synthesiser and utterance constructor, so it can be
  driven by a fake;
- reports `supported` only when both are present, and never throws when they
  are absent;
- splits long text privately at sentence boundaries, then at whitespace for
  chunks over about 180 characters, because Chrome can truncate very long
  utterances;
- speaks one utterance at a time with `lang = 'en-GB'`;
- ignores non-word boundary events;
- reports `chunkStart + charIndex` unchanged, treating `charIndex < 0` or
  `charIndex >= chunk.length` as outside the chunk;
- never reads `charLength`: the property is the number of characters left
  after `charIndex`, not the word length;
- advances to the next chunk on `end` and calls `onFinished` after the last
  one;
- stops the chain, clears its speaking state and calls `onFinished` on an
  error from the current utterance;
- ignores callbacks from a superseded utterance after `stop()`, because Safari
  does not always fire `end` after `cancel()`;
- does not call `getVoices()`: voices load asynchronously and vary by
  platform, so the language hint is enough.

## Text indexing and word highlighting

A turn index concatenates the rendered text nodes of the turn into the exact
string that is spoken.

- Every rendered root wrapper is separated by a newline, so two adjacent quiz
  options cannot become `1. Foo2. Bar`.
- Block elements add a newline before and after their content: `P`, `DIV`,
  `LI`, `TR`, `H1` to `H6`, `BLOCKQUOTE`, `PRE`, `TABLE`, `UL`, `OL` and `HR`.
  `BR` adds a newline. `TD` and `TH` add a space. Runs of separators collapse
  to one newline.
- Text-node offsets are recorded as the string is built, so every spoken
  offset maps back to the DOM.

The index owns word derivation. Given a raw boundary offset it:

- skips whitespace to the next non-whitespace start;
- returns no range only when that start reaches the end of the text, so a
  one-character final word still highlights;
- scans forward to the next whitespace or the end of the text;
- keeps leading and trailing punctuation in the highlighted range;
- clamps an offset that falls in a separator or block boundary to the nearest
  text node;
- supports a word that spans text nodes, such as a word split by an entity
  marker.

Highlighting uses the CSS Custom Highlight API, not DOM wrappers. The index
returns the start and end text nodes and offsets; the adapter builds a `Range`
and registers it under one name, `compsciquest-spoken`. The range is replaced
on each word and cleared on stop, natural end, error, a new turn and a
transcript clear.

```css
::highlight(compsciquest-spoken) {
  background-color: var(--selection-bg);
  color: var(--fg);
}
```

The highlight is visual only and does not scroll the transcript. The
transcript's own scroll policy, anchored on the echoed command, is unchanged.

When the Custom Highlight API is absent, speech still runs and no highlight
appears. When the platform reports no word boundaries, speech still runs and
no highlight appears.

## Controls and accessibility

The toolbar is a labelled group with native buttons:

```text
div.transcript-toolbar  role="group" aria-label="Read aloud"
  button.read-aloud-play  type="button"
    svg[aria-hidden="true"][focusable="false"]  speaker icon
  button.auto-read-toggle  type="button"
    text "Auto-read"
```

- The speaker icon is created with `createElementNS`, because
  `createElement('svg')` produces an HTML unknown element. It is decorative;
  the accessible name lives on the button.
- The play button is an action, not a toggle. Its name changes between
  `Read last response aloud` and `Stop reading aloud`, and it carries no
  `aria-pressed`. While speech is playing it carries the `is-speaking` class,
  which gives the button the accent border and text colour so the icon glows
  with the accent.
- The auto-read button is a toggle. It keeps the fixed name `Auto-read` and
  carries `aria-pressed` mirroring the stored preference.
- The toolbar inherits the global focus ring and native button behaviour. It
  never takes focus.
- The transcript keeps `role="log"` and `aria-live="polite"`. Auto-read can
  duplicate that announcement for screen-reader users, which is why it
  defaults to off.
- The highlight uses only `background-color` and `color`, from existing
  palette tokens that meet contrast in both themes. It does not animate or
  flash.
- A hidden toolbar is used instead of a disabled control when speech is
  unavailable.

## Persistence

The auto-read preference uses the key `compsciquest:read-aloud:v1` with the
values `'on'` and `'off'`. It defaults to off.

The key is a UI preference. It stays outside the save envelope and the JSON
export, like `compsciquest:theme:v1`. Reads and writes go through the injected
`StorageAdapter` and are guarded: a read failure reads as off, and a write
failure keeps the in-session choice.

A small `storedValue` helper with `read` and `write` is shared by `ThemeToggle`
and the read-aloud toolbar so the guarded access cannot drift.

## Module layout

New files under `src/ui/readAloud/`:

| File                  | Responsibility                                                                                                   |
| --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `ports.ts`            | `SpeechPort`, `SpeechHandlers`, `WordBoundary`, `HighlightPort` and `SpokenRange`.                               |
| `BrowserSpeech.ts`    | Speech synthesiser adapter, private chunking, absolute boundary offsets, cancellation and error recovery.        |
| `TurnTextIndex.ts`    | Concatenates a turn's text with block separators and maps offsets back to text nodes, including word derivation. |
| `BrowserHighlight.ts` | `Range` and `CSS.highlights` adapter with an injected registry and document.                                     |
| `ReadAloud.ts`        | Toolbar, play and stop state, auto-read preference, turn wiring and highlight calls.                             |

`src/ui/storedValue.ts` holds the shared preference helper.

## Wiring

Both ports are required and constructed in the composition root,
`startBrowserApp`:

```ts
const speech = new BrowserSpeech({
  synthesis: window.speechSynthesis,
  Utterance: window.SpeechSynthesisUtterance,
});
const highlight = new BrowserHighlight({
  document,
  registry: globalThis.CSS?.highlights,
});
```

The registry is `CSS.highlights`, never the `CSS` namespace object. The
highlight adapter checks `set`, `delete`, `Highlight` and `document.createRange`
before reporting support.

`GameWindow` gains the toolbar before the transcript and a `turnRendered`
array. The array collects the wrappers returned by the Markdown append calls.
The command echo is not collected, and the `question-asked` path collects the
wrapper for every numbered option, so a quiz prompt and its options are read
together.

One `resetTurnState()` clears the collected wrappers, the index and the
highlight. It runs before the transcript clears on restart and on the import
`room-entered` branch.

`SaveActions` is the shared entry for meta actions because `SaveControls` and
`SlotsPanel` call it directly. The synchronous action methods (`save`,
`saveSlot`, `load`, `loadSlot`, `download`, `restart`) are wrapped by one
`runMetaAction` helper that:

1. stops speech;
2. clears the collected wrappers;
3. runs the action;
4. sets the turn to the new output so the play button is current.

It never auto-reads. `setStatus` stays unwrapped.

`openImport` has its own asynchronous lifecycle:

1. Stop speech before opening the picker, keeping the current playable turn.
2. Await the file picker. A cancelled picker or read error writes only the
   status message and leaves the turn unchanged.
3. Once text exists, clear the collected wrappers, set the pending-import
   flag, and call `importSave` inside the existing `try`/`finally` that resets
   the flag. A failed import cannot arm the next `room-entered` clear.
4. A successful import resets turn state before clearing the transcript, then
   renders the restored batch into the empty collection. A failed import keeps
   the old transcript and appends its notice.
5. Set the turn after `importSave` resolves, so the play button points at the
   restored batch or the failure notice.

`handleCommand` stops speech before the echo, resets the collected wrappers,
runs the command, and calls `setTurn` then `autoPlay` for an ordinary command.
`runCommand` takes the whole `MetaAction` so `save-slot` and `load-slot` reach
`SaveActions` like the buttons. The `import` kind goes through
`actions.openImport`.

The initial batch after the title screen updates the play button but does not
auto-play.

## Browser support and limitations

Word boundary events are the limiting factor:

| Platform                                         | Word boundaries           |
| ------------------------------------------------ | ------------------------- |
| Chrome and Edge, Windows and macOS, local voices | Yes                       |
| Chrome, Linux and Android                        | No                        |
| Chrome, Google network voices                    | No                        |
| Safari                                           | Yes, without `charLength` |
| Firefox, Windows and macOS                       | Inconsistent              |
| Firefox, Linux                                   | No                        |

The highlight is therefore progressive enhancement. Speech never depends on
it, and the absence of a highlight is not a fault.

The CSS Custom Highlight API is available in Chrome and Edge 105+, Safari
17.2+ and Firefox 149+. When it is absent, speech still works. When the
boundary event is absent or reports no word offsets, speech still works and
the previous highlight is cleared when playback ends.

The other risks are handled in the adapter: Chrome long-utterance truncation
by chunking, Safari's missing `end` after `cancel` by a generation guard,
current-utterance errors by an explicit error path, and autoplay policy by
starting speech only from a click or Enter handler. Auto-read runs
synchronously during command handling and so stays inside that gesture.
Import is async and never auto-reads.

## Testing

The feature is UI work, so it is verification-led rather than red-first. No
new Vitest file is added. Existing fake-driven UI tests keep running against
the new code after the fake DOM gains `nodeType`, `data`, `childNodes` and
`createElementNS`, and after the two direct `GameWindow` constructions and the
shared bootstrap fixtures supply inert ports.

Browser QA stubs the speech synthesiser, records utterances and exposes
boundary and end emitters. It checks:

- toolbar visibility, light and dark;
- play reads the latest turn and not the previous one;
- a long response splits into several utterances, and a boundary in the
  second chunk highlights the correct word;
- a multi-paragraph turn, a list, a table and a `BR` highlight the expected
  word;
- a boundary on whitespace advances to the next word, leading punctuation
  stays with the word, and a boundary at `charIndex === chunk.length` is
  ignored;
- auto-read reads the next completed ordinary command and persists across
  reload;
- stop, a new command, Save, Load, Download, Restart and Import cancel;
- Save-slot and load-slot buttons and typed aliases behave identically;
- a cancelled file picker leaves the previous turn playable;
- a quiz prompt and its numbered options are both read, with separation
  between adjacent options;
- a current-utterance error resets the play button and clears the highlight;
- unsupported speech hides the toolbar;
- an absent Custom Highlight API leaves speech working with no highlight.

E2E pins a minimal stable subset: play and stop, auto-read persistence, Save
cancelling and not auto-reading, a multi-paragraph boundary, a list or `BR`
boundary, a second-chunk boundary, and the hidden toolbar when speech is
absent.

## Documentation

The feature updates the canonical documents in the same change:

- `docs/developer/application-and-ui.md` §7.1: the toolbar in the DOM tree,
  the two controls and their roles, auto-read scope, the preference key, the
  stop rules, the hidden toolbar, the live-region interaction and the
  best-effort highlight.
- `docs/developer/application-and-ui.md` §12: read aloud never blocks command
  input, and highlighting is best-effort.
- `docs/developer/architecture.md` §5.3: the read-aloud view and the speech
  and highlight ports.
- `docs/developer/architecture.md` §10: the exclusion names recorded,
  streamed or background audio, and the browser read-aloud accessibility
  affordance is in scope.
- `docs/developer/storage-schema.md` §1 or §2: UI preference keys sit outside
  the save envelope, owned by `application-and-ui.md` §7.1.
- `README.md`: one line in "How you play" about the speaker and Auto-read.
