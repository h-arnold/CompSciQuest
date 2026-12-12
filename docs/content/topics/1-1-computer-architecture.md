# Topic file: 1.1 Computer architecture — parked

**Status: parked — not briefed.** This file preserves the detail from the
originally approved design after the user chose 1.2.1 Data representation as
the first zone. Nothing here is deleted: the area, topics, rooms, PDG nodes,
IDs and aliases are reserved for when this zone is scoped. No writer may use
this file until the user approves a design revision that promotes it.

Overarching rules are in `docs/content/world-design.md`.

## 1. Scope

- Area ID: `area-1-1-computer-architecture`
- Purpose: the physical machine as a place — workbench, registers, cache, storage,
  peripherals and recycling.
- Pillars served: P-b (the machine is a place), P-c (competence opens doors), P-e
  (oversight matters: hardware ethics, history and e-waste).
- Not the first zone. This zone's rooms stay reserved until it is briefed.

## 2. Spec references (parked)

| Spec topic ID                                           |
| ------------------------------------------------------- |
| [`computer-components`](../spec-topics.yaml)            |
| [`von-neumann-architecture`](../spec-topics.yaml)       |
| [`fetch-decode-execute`](../spec-topics.yaml)           |
| [`cpu-performance`](../spec-topics.yaml)                |
| [`hardware-ethics-and-history`](../spec-topics.yaml)    |
| [`peripheral-devices`](../spec-topics.yaml)             |
| [`primary-storage`](../spec-topics.yaml)                |
| [`secondary-storage`](../spec-topics.yaml)              |
| [`storage-technology-development`](../spec-topics.yaml) |

`hardware-ethics-and-history` owns the full 1.1.1 historical-development treatment.
The first zone's `switch-to-bit` prologue is a separate, unscored awareness-depth
beat; do not merge the two.

## 3. Room cluster (hub-and-spoke)

| Room ID                    | Purpose                                                  | Exits                                                                                                                                                                                                                                             |
| -------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `room-cpu-lab`             | Zone hub and former `startRoomId`                        | `west → room-component-workbench`; `north → room-register-rail` when `bus-mapped`; `east → room-cache-vault` when `fde-decoded`; `down → room-storage-bays`; `up → room-peripheral-dock`; `south → room-hardware-recycling` when `storage-sorted` |
| `room-component-workbench` | Motherboard, PSU, expansion cards, cooling, ports        | `out → room-cpu-lab`                                                                                                                                                                                                                              |
| `room-register-rail`       | Registers, buses, Von Neumann layout                     | `out → room-cpu-lab`                                                                                                                                                                                                                              |
| `room-cache-vault`         | FDE cycle, cache levels, CU/ALU                          | `out → room-cpu-lab`                                                                                                                                                                                                                              |
| `room-storage-bays`        | Primary and secondary storage                            | `out → room-cpu-lab`                                                                                                                                                                                                                              |
| `room-peripheral-dock`     | Input and output devices                                 | `out → room-cpu-lab`                                                                                                                                                                                                                              |
| `room-hardware-recycling`  | Hardware ethics, history, e-waste ("should be aware of") | `out → room-cpu-lab`                                                                                                                                                                                                                              |

## 4. PDG sketch

| Puzzle ID                 | `dependsOn`              | Produces                                                       |
| ------------------------- | ------------------------ | -------------------------------------------------------------- |
| `puzzle-map-the-bus`      | —                        | `item-bus-map`; flag `bus-mapped`; topic `computer-components` |
| `puzzle-route-the-buses`  | `puzzle-map-the-bus`     | flag `buses-routed`; topic `von-neumann-architecture`          |
| `puzzle-decode-fde`       | `puzzle-route-the-buses` | flag `fde-decoded`; topic `fetch-decode-execute`               |
| `puzzle-tune-cache`       | `puzzle-decode-fde`      | flag `cache-tuned`; topic `cpu-performance`                    |
| `puzzle-sort-storage`     | `puzzle-map-the-bus`     | flag `storage-sorted`; topic `secondary-storage`               |
| `puzzle-partition-memory` | `puzzle-sort-storage`    | flag `memory-partitioned`; topic `primary-storage`             |
| `puzzle-match-peripheral` | `puzzle-map-the-bus`     | flag `peripheral-matched`; topic `peripheral-devices`          |
| `puzzle-audit-hardware`   | `puzzle-sort-storage`    | flag `hardware-audited`; topic `hardware-ethics-and-history`   |

`storage-technology-development` is "should be aware of" (1.1.3) and should be a
teaching/retrieval beat attached to `puzzle-sort-storage`, not a separate scored
puzzle.

## 5. IDs

Rooms, items, puzzles, quizzes (`quiz-components`, `quiz-fde-cycle`, `quiz-storage`,
`q-ca-01` … `q-ca-18`) and hints (`hint-bus-map`, `hint-fde-cycle`,
`hint-storage-sort`) are reserved here.
No hazard was selected for this zone; choose from the game-wide palette when it is
briefed.
