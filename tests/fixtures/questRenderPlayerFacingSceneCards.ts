// Card constants and the area card for the player-facing scene red tests
// (branch matrix PF-05..PF-15). IDs are distinctive and never appear in
// authored prose.

export const PF_AREA_ID = '2-2-2-player-facing-scene';
export const QUESTS_PATH = `${PF_AREA_ID}/quests.yaml`;
export const ROOMS_PATH = `${PF_AREA_ID}/rooms.yaml`;
export const NPCS_PATH = `${PF_AREA_ID}/npcs.yaml`;
export const PUZZLES_PATH = `${PF_AREA_ID}/puzzles.yaml`;
export const HINTS_PATH = `${PF_AREA_ID}/hints.yaml`;
export const SPEC_TOPICS_PATH = 'spec-topics.yaml';

export const SPEC_TOPIC = 'data-types';

export const ROOM_VAULT = 'room-pf-scene-vault';
export const ROOM_GALLERY = 'room-pf-scene-gallery';
export const ROOM_COURT = 'room-pf-scene-court';
export const ROOM_VOID = 'room-pf-scene-void';
export const ROOM_NOTICE = 'room-pf-scene-notice';
export const ROOM_PRINT = 'room-pf-scene-print';
export const ROOM_LOOM = 'room-pf-scene-loom';
export const ROOM_MENU = 'room-pf-scene-menu';
export const ROOM_SPEECH = 'room-pf-scene-speech';
export const ROOM_REPLIES = 'room-pf-scene-replies';
export const ROOM_STAGE = 'room-pf-scene-stage';
export const ROOM_LAMP = 'room-pf-scene-lamp';
export const ROOM_QUIET = 'room-pf-scene-quiet';
export const ROOM_OFFICE = 'room-pf-scene-office';
export const ROOM_ANNEX = 'room-pf-scene-annex';
export const ROOM_CLOISTER = 'room-pf-scene-cloister';
export const ROOM_ARCHIVE = 'room-pf-scene-archive';
export const ROOM_HINT = 'room-pf-scene-hint';

export const ITEM_FONT = 'item-pf-scene-font';
export const ITEM_PLATE = 'item-pf-scene-plate';
export const ITEM_PLATE_KEY = 'item-pf-scene-plate-key';
export const ITEM_STAND = 'item-pf-scene-stand';
export const ITEM_BELL = 'item-pf-scene-bell';
export const ITEM_DIAL = 'item-pf-scene-dial';
export const ITEM_POSTER = 'item-pf-scene-poster';
export const ITEM_TRAY = 'item-pf-scene-tray';
export const ITEM_SAMPLE = 'item-pf-scene-sample';
export const ITEM_LEVER = 'item-pf-scene-lever';
export const ITEM_PANEL = 'item-pf-scene-panel';
export const ITEM_WHISK = 'item-pf-scene-whisk';
export const ITEM_BOWL = 'item-pf-scene-bowl';
export const ITEM_STAMP = 'item-pf-scene-stamp';
export const ITEM_LEDGER = 'item-pf-scene-ledger';

export const SCENERY_FRAME = 'scenery-pf-scene-frame';

export const ACTOR_COMPOSITOR = 'npc-pf-scene-compositor';
export const ACTOR_WARDEN = 'npc-pf-scene-warden';
export const ACTOR_CLERK = 'npc-pf-scene-clerk';

export const STATE_LISTENING = 'actorstate-pf-scene-listening';
export const STATE_CALM = 'actorstate-pf-scene-calm';
export const STATE_ALERT = 'actorstate-pf-scene-alert';
export const STATE_IDLE = 'actorstate-pf-scene-idle';
export const STATE_ATTENTIVE = 'actorstate-pf-scene-attentive';
export const STATE_QUIET = 'actorstate-pf-scene-quiet';

export const NODE_MENU = 'node-pf-scene-menu';
export const NODE_CHANGE = 'node-pf-scene-change';

export const TOPIC_NODE_ONE = 'topic-pf-scene-node-one';
export const TOPIC_NODE_TWO = 'topic-pf-scene-node-two';
export const TOPIC_DUPE = 'topic-pf-scene-dupe';
export const TOPIC_STANDING = 'topic-pf-scene-standing';
export const TOPIC_EMPTY = 'topic-pf-scene-empty';
export const TOPIC_ACTIVE = 'topic-pf-scene-active';
export const TOPIC_UNBOUND = 'topic-pf-scene-unbound';
export const TOPIC_BOUND = 'topic-pf-scene-bound';
export const TOPIC_ROTATING = 'topic-pf-scene-rotating';
export const TOPIC_LOOSE = 'topic-pf-scene-loose';
export const TOPIC_REPEATED = 'topic-pf-scene-repeated';
export const TOPIC_SILENT = 'topic-pf-scene-silent';
export const TOPIC_STAGE = 'topic-pf-scene-stage';
export const TOPIC_NODE_CHANGE = 'topic-pf-scene-node-change';
export const TOPIC_SILENT_STATE = 'topic-pf-scene-silent-state';

export const PUZZLE_PROOF = 'puzzle-pf-scene-proof';
export const PUZZLE_CONFIRM = 'puzzle-pf-scene-confirm';
export const PUZZLE_ANNEX = 'puzzle-pf-scene-annex';
export const PUZZLE_STAGE = 'puzzle-pf-scene-stage';
export const PUZZLE_FIRST = 'puzzle-pf-scene-first';
export const PUZZLE_MUTE = 'puzzle-pf-scene-mute';
export const PUZZLE_QUIET = 'puzzle-pf-scene-quiet';

export const HINT_LADDER = 'hint-pf-scene-ladder';

export const FLAG_VAULT_OPEN = 'flag-pf-scene-vault-open';
export const FLAG_VAULT_LIT = 'flag-pf-scene-vault-lit';
export const FLAG_GALLERY_OPEN = 'flag-pf-scene-gallery-open';
export const FLAG_VOID_SEEN = 'flag-pf-scene-void-seen';
export const FLAG_DRAWER = 'flag-pf-scene-drawer';
export const FLAG_ANNEX = 'flag-pf-scene-annex';
export const FLAG_ACTIVE = 'flag-pf-scene-active';
export const FLAG_PROVED = 'flag-pf-scene-proved';
export const FLAG_MUTED = 'flag-pf-scene-muted';
export const FLAG_LAMP = 'flag-pf-scene-lamp';

export type Data = Record<string, unknown>;

export interface RenderRun {
  readonly stdout: readonly string[];
  readonly stderr: readonly string[];
  readonly exitCode: number;
}

// The synthetic area card: rooms, scenery and items.

export function roomsCard(): Data {
  return {
    kind: 'area',
    areaId: PF_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    definition: {
      id: `area-${PF_AREA_ID}`,
      worldId: `world-${PF_AREA_ID}`,
      name: 'The Scene Works',
      startRoomId: ROOM_VAULT,
      lives: 3,
    },
    worlds: [
      {
        id: `world-${PF_AREA_ID}`,
        name: 'The Scene Works',
        areaIds: [`area-${PF_AREA_ID}`],
        startAreaId: `area-${PF_AREA_ID}`,
        lives: 3,
      },
    ],
    rooms: [
      {
        id: ROOM_VAULT,
        title: 'The Vault of Signs',
        // Three variants; the second is true closed world through `in-room`.
        // The authored default is deliberately excluded from the count.
        description: {
          default: 'The vault is sealed and silent.',
          variants: [
            {
              when: { kind: 'flag-set', flag: FLAG_VAULT_OPEN },
              text: 'The vault stands open.',
            },
            {
              when: { kind: 'in-room', roomId: ROOM_VAULT },
              text: 'The vault hums with a low note.',
            },
            {
              when: { kind: 'flag-set', flag: FLAG_VAULT_LIT },
              text: 'The vault is lit by one lamp.',
            },
          ],
        },
        exits: [],
        score: 0,
      },
      {
        id: ROOM_GALLERY,
        title: 'The Long Gallery',
        description: {
          default: 'The gallery is hung with empty frames.',
          variants: [
            {
              when: { kind: 'flag-set', flag: FLAG_GALLERY_OPEN },
              text: 'The gallery stands open.',
            },
          ],
        },
        exits: [],
        score: 0,
      },
      {
        id: ROOM_COURT,
        title: 'The Quiet Court',
        description: 'The court is quiet and sunlit.',
        exits: [],
        score: 0,
      },
      {
        id: ROOM_VOID,
        title: 'The Blank Room',
        // A defaultless block with no true variant: nothing resolves.
        description: {
          variants: [
            {
              when: { kind: 'flag-set', flag: FLAG_VOID_SEEN },
              text: 'The blank room shows a faint mark.',
            },
          ],
        },
        exits: [],
        score: 0,
      },
      {
        id: ROOM_NOTICE,
        title: 'The Notice Room',
        description:
          'The printed slip names ${item:item-pf-scene-font}. ${npc:npc-pf-scene-ghost}A wide margin frames the text.',
        exits: [],
        score: 0,
      },
      {
        id: ROOM_PRINT,
        title: 'The Print Room',
        description: 'A room of specimen plates.',
        exits: [],
        score: 0,
      },
      {
        id: ROOM_LOOM,
        title: 'The Loom Hall',
        description: 'A hall of frames and threads.',
        exits: [],
        score: 0,
        scenery: [
          {
            id: SCENERY_FRAME,
            aliases: ['loom frame'],
            description: {
              default: 'The frame is bare.',
              variants: [
                {
                  when: { kind: 'in-room', roomId: ROOM_LOOM },
                  text: 'The frame holds a half-woven cloth.',
                },
              ],
            },
          },
        ],
      },
      {
        id: ROOM_MENU,
        title: 'The Conversation Room',
        description: 'A room for talk.',
        exits: [],
        score: 0,
      },
      {
        id: ROOM_SPEECH,
        title: 'The Speech Room',
        description: 'A room for speaking.',
        exits: [],
        score: 0,
      },
      {
        id: ROOM_REPLIES,
        title: 'The Reply Room',
        description: 'A room of repeated replies.',
        exits: [],
        score: 0,
      },
      {
        id: ROOM_LAMP,
        title: 'The Lamp Gallery',
        description: {
          default: 'The lamp gallery is dim.',
          variants: [
            {
              when: { kind: 'flag-set', flag: FLAG_LAMP },
              text: 'The lamp gallery glows softly.',
            },
          ],
        },
        exits: [],
        score: 0,
      },
      {
        id: ROOM_QUIET,
        title: 'The Quiet Room',
        description: 'A quiet room for a clerk to pause.',
        exits: [],
        score: 0,
      },
      {
        id: ROOM_STAGE,
        title: 'The Proof Stage',
        description: 'A stage set for proof.',
        exits: [],
        score: 0,
      },
      {
        id: ROOM_OFFICE,
        title: "The Clerk's Office",
        description: {
          default: 'The office is tidy.',
          variants: [
            {
              when: { kind: 'flag-set', flag: FLAG_DRAWER },
              text: 'The office shows an open drawer.',
            },
          ],
        },
        exits: [],
        score: 0,
      },
      {
        id: ROOM_ANNEX,
        title: 'The Annex',
        description: {
          default: 'The annex is closed.',
          variants: [
            {
              when: { kind: 'flag-set', flag: FLAG_ANNEX },
              text: 'The annex stands open.',
            },
          ],
        },
        exits: [],
        score: 0,
      },
      {
        id: ROOM_CLOISTER,
        title: 'The Cloister',
        description: {
          default: 'The cloister is still.',
          variants: [
            {
              when: { kind: 'flag-set', flag: FLAG_ANNEX },
              text: 'The cloister stirs with wind.',
            },
          ],
        },
        exits: [],
        score: 0,
      },
      {
        id: ROOM_ARCHIVE,
        title: 'The Archive',
        description: 'An archive of proofs.',
        exits: [],
        score: 0,
      },
      {
        id: ROOM_HINT,
        title: 'The Hint Room',
        description: 'A room with one hint.',
        exits: [],
        score: 0,
      },
    ],
    items: [
      {
        id: ITEM_FONT,
        name: 'gill sans font',
        portable: true,
        initialRoom: ROOM_NOTICE,
      },
      {
        id: ITEM_PLATE,
        name: 'specimen plate',
        aliases: ['plate'],
        portable: true,
        fixture: 'container',
        locked: true,
        unlockedBy: [ITEM_PLATE_KEY],
        initialRoom: ROOM_PRINT,
        description: {
          default: 'The specimen plate rests in a drawer.',
          variants: [
            {
              when: { kind: 'in-room', roomId: ROOM_PRINT },
              text: 'The specimen plate rests in its cradle.',
            },
          ],
        },
        refusalText: 'You leave the plate where it is.',
        unlockText: 'The plate lifts from its lock.',
        useText: {
          success: 'The plate turns on its pin.',
          blocked: 'The plate will not turn.',
        },
        interactionText: {
          success: 'The plate hums when touched.',
        },
        targetedUses: [
          { targetId: ITEM_STAND, roomId: ROOM_PRINT, effects: [] },
        ],
      },
      {
        id: ITEM_PLATE_KEY,
        name: 'brass key',
        portable: true,
        initialRoom: ROOM_PRINT,
      },
      {
        id: ITEM_STAND,
        name: 'display stand',
        portable: false,
        initialRoom: ROOM_PRINT,
        targetedPuts: [{ itemId: ITEM_PLATE, roomId: ROOM_PRINT, effects: [] }],
      },
      {
        id: ITEM_BELL,
        name: 'hand bell',
        portable: false,
        initialRoom: ROOM_LOOM,
        targetedUses: [
          {
            targetId: SCENERY_FRAME,
            roomId: ROOM_LOOM,
            effects: [
              {
                kind: 'set-actor-state',
                actorId: ACTOR_WARDEN,
                stateId: STATE_ALERT,
              },
            ],
          },
        ],
      },
      {
        id: ITEM_DIAL,
        name: 'calibration dial',
        portable: false,
        initialRoom: ROOM_STAGE,
        targetedUses: [
          { targetId: ITEM_POSTER, roomId: ROOM_STAGE, effects: [] },
        ],
      },
      {
        id: ITEM_POSTER,
        name: 'proof poster',
        portable: false,
        initialRoom: ROOM_STAGE,
      },
      {
        id: ITEM_TRAY,
        name: 'proof tray',
        portable: false,
        initialRoom: ROOM_STAGE,
        targetedPuts: [
          { itemId: ITEM_SAMPLE, roomId: ROOM_STAGE, effects: [] },
          { roomId: ROOM_STAGE, effects: [] },
        ],
      },
      {
        id: ITEM_SAMPLE,
        name: 'sample slide',
        portable: true,
        initialRoom: ROOM_STAGE,
      },
      {
        id: ITEM_LEVER,
        name: 'brass lever',
        portable: false,
        initialRoom: ROOM_OFFICE,
        targetedUses: [
          {
            targetId: ITEM_PANEL,
            roomId: ROOM_OFFICE,
            effects: [
              { kind: 'message', text: 'The lever clicks once.' },
              { kind: 'message', text: 'A drawer slides open.' },
              { kind: 'set-flag', flag: FLAG_DRAWER, value: true },
              {
                kind: 'set-actor-state',
                actorId: ACTOR_CLERK,
                stateId: STATE_ATTENTIVE,
              },
            ],
          },
        ],
      },
      {
        id: ITEM_PANEL,
        name: 'wall panel',
        portable: false,
        initialRoom: ROOM_OFFICE,
      },
      {
        id: ITEM_WHISK,
        name: 'wire whisk',
        portable: false,
        initialRoom: ROOM_ANNEX,
        targetedUses: [
          { targetId: ITEM_BOWL, roomId: ROOM_ANNEX, effects: [] },
        ],
      },
      {
        id: ITEM_BOWL,
        name: 'mixing bowl',
        portable: false,
        initialRoom: ROOM_ANNEX,
      },
      {
        id: ITEM_STAMP,
        name: 'rubber stamp',
        portable: false,
        initialRoom: ROOM_ARCHIVE,
        targetedUses: [
          { targetId: ITEM_LEDGER, roomId: ROOM_ARCHIVE, effects: [] },
        ],
      },
      {
        id: ITEM_LEDGER,
        name: 'ledger',
        portable: false,
        initialRoom: ROOM_ARCHIVE,
      },
    ],
  };
}
