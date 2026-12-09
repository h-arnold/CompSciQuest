// The transitional room-scoped scenery catalogue: code-owned targets that have
// no item card of their own (walkthrough.md §8.6). Data only; InteractionRules.ts
// owns the resolution and description functions that read it. The canonical
// SceneryDefinition lives in src/content/SceneryDefinition.ts; this entry shape
// keeps `roomId` and the `describe` callback until the content migration
// deletes the table.
import type { GameState } from '../GameState';
import { sectionLightsText } from './SectionLights.ts';

export interface LegacySceneryEntry {
  readonly id: string;
  readonly roomId: string;
  readonly aliases: readonly string[];
  readonly description: string;
  readonly describe?: (state: GameState) => string;
}

export const SCENERY: readonly LegacySceneryEntry[] = [
  {
    // walkthrough.md §8.6: code-owned scenery reusing the accepted room-arrival
    // prose, with no new item ID or authored card edit.
    id: 'scenery-arrival-register',
    roomId: 'room-arrival',
    // Aliases are article-free by rule; the command seam strips one typed
    // leading article (parser-prose-surface.md §2).
    aliases: ['register', 'attendance record', 'record', 'mark'],
    description:
      'The attendance record lies open, a mark beside your name. The AI reads the mark aloud in a flat voice.',
  },
  {
    id: 'scenery-shade-cards',
    roomId: 'room-threading-order',
    aliases: ['shade cards', 'cards'],
    description: "The shade cards hang in somebody else's sequence.",
  },
  {
    id: 'scenery-step-hangers',
    roomId: 'room-threading-order',
    aliases: ['step hangers', 'hangers'],
    description: 'The step hangers carry the five steps of the pattern.',
  },
  {
    id: 'scenery-intake-bell',
    roomId: 'room-bobbin-window',
    aliases: ['intake bell', 'bell'],
    description: 'The intake bell hangs short, its hook empty.',
  },
  {
    id: 'scenery-plate-frame',
    roomId: 'room-colour-court',
    aliases: [
      'plate frame',
      'frame',
      'diamond slot',
      'plain slot',
      'plain rectangular slot',
      'rectangular slot',
      'plate slots',
    ],
    description: 'The plate frame holds a diamond slot and a plain slot.',
  },
  {
    // Code owned scenery: the flags belong to the accepted puzzles, so the
    // reply can be read from live state while the room's entry prose stays
    // authored on its card.
    id: 'scenery-section-lights',
    roomId: 'room-warp-walk',
    aliases: ['section lights', 'lights', 'glass section lights'],
    description: 'The glass sections wait for the loom.',
    describe: sectionLightsText,
  },
  {
    // Code-owned scenery reusing the accepted room prose. Aliases stay
    // room-scoped so the plate frame and exit frame resolve in their own rooms.
    id: 'scenery-case-rail',
    roomId: 'room-colour-court',
    aliases: ['case rail'],
    description:
      "Her case rail runs the loom's length with one labelled case after another. This is case select, for the patterns that say pick one from many.",
  },
  {
    id: 'scenery-whist-table',
    roomId: 'room-endless-selvedge',
    aliases: ['whist table'],
    description:
      "The plate that carries the condition lies on the whist table's felt instead.",
  },
  {
    id: 'scenery-exit-frame',
    roomId: 'room-endless-selvedge',
    aliases: ['exit frame', 'plate frame'],
    description: 'The exit frame waits for the plate that reads until.',
  },
];
