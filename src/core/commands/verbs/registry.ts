import type { Command } from '../Command';
import type { CommandHandler } from '../CommandHandler';
import { helpText } from '../CommandTable';
import { openOrClose, unlockHandler } from './fixtureHandlers';
import { putHandler, takeHandler, useHandler } from './itemHandlers';
import { npcHandler } from './npcHandlers';
import { message } from './shared';
import {
  examineHandler,
  fixedMessage,
  goHandler,
  inventoryHandler,
  lookHandler,
  scoreHandler,
  unseenActorHandler,
  UNKNOWN_COMMAND_MESSAGE,
} from './worldHandlers';

// Canonical verb table (architecture.md §4, application-and-ui.md §5.1/§5.2).
// One handler per command kind; handlers return effects and never mutate state.
const HANDLERS: { readonly [K in Command['kind']]: CommandHandler } = {
  go: goHandler,
  take: takeHandler,
  drop: takeHandler,
  use: useHandler,
  examine: examineHandler,
  open: (command, context) => openOrClose(command, context, true),
  close: (command, context) => openOrClose(command, context, false),
  unlock: unlockHandler,
  put: putHandler,
  look: lookHandler,
  inventory: inventoryHandler,
  score: scoreHandler,
  help: () => [message(helpText())],
  unknown: fixedMessage(UNKNOWN_COMMAND_MESSAGE),
  'talk-to': npcHandler,
  give: npcHandler,
  show: npcHandler,
  'unseen-actor': unseenActorHandler,
  bye: npcHandler,
  // A panel index choice is delivered by the DialogueSystem turn, like the
  // other NPC commands. This precondition handler adds nothing.
  'select-topic': npcHandler,
  // Quiz answers and hint requests are delivered by their domain systems
  // (`QuizSystem.handle` in phase 3 and `HintSystem.react` in phase 4).
  answer: () => [],
  hint: () => [],
};

function handlerFor(command: Command): CommandHandler | undefined {
  return HANDLERS[command.kind];
}

// The seam loader verifies the export is callable and invokes its named method.
export const getCommandHandler = Object.assign(handlerFor, {
  getCommandHandler: handlerFor,
});
