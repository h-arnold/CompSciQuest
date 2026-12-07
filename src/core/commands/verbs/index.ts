// Public entry point for the canonical verb table; the handlers live in the
// sibling modules of this folder.
export { CARRYING_PUT_REFUSAL } from './itemHandlers';
export { getCommandHandler } from './registry';
export { UNKNOWN_COMMAND_MESSAGE } from './worldHandlers';
