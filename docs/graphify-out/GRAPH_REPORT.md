# Graph Report - docs  (2026-12-04)

## Corpus Check
- 55 files · ~453,643 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1393 nodes · 2320 edges · 112 communities (81 shown, 31 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 119 edges (avg confidence: 0.83)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Puzzle Area
- Topic Default
- Memory Storage
- Software Attacks
- Quiz Relay
- Room Puzzle
- Data Type
- Weft Tally
- Quiz Hint
- Protocol Network
- Relay Question
- Shed Opener
- Selvedge Warden
- Warp Topic
- Sort Search
- Learning Experience
- Error Code
- Item Relay
- Topic Hub
- Loomwright Topic
- Pattern Confirmed
- Stage Model
- Curriculum Wales
- Gate Area
- Item Hint
- Item Hint
- Sequence Flag
- Relay Switch
- Pattern Mill
- Hazard Union
- Save Restart
- Sort Dimensional
- Understanding Systems
- Lexicon Dome
- Bobbin Lad
- Storage Memory
- Based Spec
- Parked Spec
- Order Threading
- Devices Spec
- Weft Tally
- Condition Until
- Startroomid Gamestate
- Orientation Quiz
- Spec Assessment
- Data Storage
- Conversation Nia
- Carry Deck
- Colour Court
- Selvedge Quiz
- Zone Draft
- Development Spec
- Operator Logical
- Archive Bale
- Finished Rail
- Pattern Bureau
- Count Dye
- Rota Mill
- Card Demonstration
- Opencode Graphify
- Analysis Code
- Check Digit
- Selection Pick
- Packet Network
- Dimensional Arrays
- Compsciquest Title
- Win Covered
- Digital Death
- Phase React
- Event Markdown
- Module Responsibilities
- Pages Concurrency
- Conversation Npc
- Contract Document
- Cross Curricular
- Arrival Bay
- Flag Card
- Spec Topics
- Logical Operators
- Hazard Life
- Agents Generated
- Preconditions Blockedtext
- Fairness Acceptance
- Dependency Injection
- Actordefinition Actor
- Gamestatedto Single
- Schema Version
- Topic Predecessor
- Duck Topic
- Puzzle Calibrate
- Playability Principles
- Actor State
- Reserved Started
- Skills Need
- Vibe Agents
- Layers Dependency
- Flag Graph
- Hazard Gate
- Hint Gate
- Npc Gate
- Puzzle Graph
- Quiz Gate
- Flags Record
- Quarantine
- Slot Banks
- E2e Sequencing

## God Nodes (most connected - your core abstractions)
1. `1.3.2 Cybersecurity and Personal Privacy` - 46 edges
2. `1.3.1 Networks and Infrastructure` - 37 edges
3. `1.2.1 Data Types, Including Representation, Storage and Compression` - 36 edges
4. `Spec: WJEC Unit 1 section 1.2.1 Data Representation` - 36 edges
5. `1.4.1 Algorithms` - 31 edges
6. `1.1.1 Components` - 29 edges
7. `Room: The Relay Hall (start room, hub)` - 27 edges
8. `Task confirmation topics (17: quiz-complete, card-given, fix-complete)` - 23 edges
9. `1.2.3 Automated Systems` - 20 edges
10. `Spec topic: Programming constructs (covered, maxScore 14)` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Spec topics registry (kind: spec-topics, status approved)` --implements--> `SpecTopic (id, title, specReference, codeLocation, status, evidence, roomIds, maxScore)`  [INFERRED]
  content/spec-topics.yaml → developer/application-and-ui.md
- `Section 10 Welsh References` --conceptually_related_to--> `Pattern Mill Welsh Glossary`  [INFERRED]
  content/narrative-principles.md → content/1-4-programming-constructs/rooms.yaml
- `Satire and Spec Boundary` --conceptually_related_to--> `Section 8 Harm Floor`  [INFERRED]
  content/assistance-ward/npcs.yaml → content/narrative-principles.md
- `Satire and Spec Boundary` --conceptually_related_to--> `Section 9 Fourth Wall (with ward tutorial exception)`  [INFERRED]
  content/assistance-ward/npcs.yaml → content/narrative-principles.md
- `NPC: the AI (arrival, ward, dome, bureau cameo)` --references--> `Display names in generated lines (displayName, article rule, §5.3)`  [EXTRACTED]
  content/walkthrough.md → developer/application-and-ui.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Quiz flow across systems** — docs_developer_combat_quiz_combat, docs_developer_hints_hint_ladder, docs_developer_shared_rules_random_port [INFERRED 0.75]
- **Authoring validation pipeline** — docs_developer_content_toolchain_content_scaffold, docs_developer_content_toolchain_content_validate, docs_developer_content_toolchain_content_generate, docs_developer_content_toolchain_content_verify, docs_developer_content_toolchain_content_bundle [EXTRACTED 1.00]
- **Shared rule spine** — docs_developer_shared_rules_turn_pipeline, docs_developer_shared_rules_condition, docs_developer_shared_rules_trigger, docs_developer_shared_rules_effect, docs_developer_shared_rules_effectapplier, docs_developer_shared_rules_scheduler, docs_developer_shared_rules_random_port, docs_developer_shared_rules_determinism [INFERRED 0.85]
- **Save, load and quarantine flow** — docs_developer_storage_schema_save_dto, docs_developer_storage_schema_save_manager, docs_developer_storage_schema_quarantine, docs_developer_storage_schema_restore_time_derivation, docs_developer_storage_schema_slot_banks [EXTRACTED 1.00]
- **Three layers of content writing** — docs_developer_writer_agent_pattern_writer_agent, docs_developer_writer_agent_pattern_contract_document, docs_developer_writer_agent_pattern_cross_cutting_docs [EXTRACTED 1.00]
- **Assistance Ward tutorial completion flow** — docs_content_assistance_ward_puzzles_yaml_puzzle_calibrate_assistance [EXTRACTED 1.00]
- **CPU Registers Participating in the Fetch-Decode-Execute Cycle** — docs_exam_specs_wjec_unit1_registers, docs_exam_specs_wjec_unit1_program_counter, docs_exam_specs_wjec_unit1_current_instruction_register, docs_exam_specs_wjec_unit1_accumulator, docs_exam_specs_wjec_unit1_memory_address_register, docs_exam_specs_wjec_unit1_memory_data_register, docs_exam_specs_wjec_unit1_fetch_decode_execute_cycle [EXTRACTED 1.00]
- **Malware Types** — docs_exam_specs_wjec_unit1_malware, docs_exam_specs_wjec_unit1_virus, docs_exam_specs_wjec_unit1_trojan_horse, docs_exam_specs_wjec_unit1_ransomware, docs_exam_specs_wjec_unit1_worm, docs_exam_specs_wjec_unit1_spyware [EXTRACTED 1.00]
- **SDLC Models Taught in Unit 1** — docs_exam_specs_wjec_unit1_s1_8_1, docs_exam_specs_wjec_unit1_waterfall_model, docs_exam_specs_wjec_unit1_agile_model, docs_exam_specs_wjec_unit1_iterative_model, docs_exam_specs_wjec_unit1_spiral_model [EXTRACTED 1.00]
- **Von Neumann fetch-decode-execute execution** — docs_exam_specs_gcse_unit_1_computer_science_von_neumann_architecture, docs_exam_specs_gcse_unit_1_computer_science_cpu, docs_exam_specs_gcse_unit_1_computer_science_fetch_decode_execute_cycle, docs_exam_specs_gcse_unit_1_computer_science_control_unit, docs_exam_specs_gcse_unit_1_computer_science_arithmetic_logic_unit, docs_exam_specs_gcse_unit_1_computer_science_registers, docs_exam_specs_gcse_unit_1_computer_science_cache_memory [EXTRACTED 1.00]
- **Network communication: types, topologies, hardware, protocols and switching** — docs_exam_specs_gcse_unit_1_computer_science_network_types, docs_exam_specs_gcse_unit_1_computer_science_network_topologies, docs_exam_specs_gcse_unit_1_computer_science_network_hardware, docs_exam_specs_gcse_unit_1_computer_science_network_protocols, docs_exam_specs_gcse_unit_1_computer_science_packet_switching [EXTRACTED 1.00]
- **Sorting algorithms taught in section 1.4.1** — docs_exam_specs_gcse_unit_1_computer_science_bubble_sort, docs_exam_specs_gcse_unit_1_computer_science_selection_sort, docs_exam_specs_gcse_unit_1_computer_science_insertion_sort [EXTRACTED 1.00]
- **Relay Tower nine-puzzle acyclic dependency chain** — docs_content_1_2_1_data_representation_puzzles_puzzle_bin_the_values, docs_content_1_2_1_data_representation_puzzles_puzzle_tally_the_carries, docs_content_1_2_1_data_representation_puzzles_puzzle_verify_the_glyphs, docs_content_1_2_1_data_representation_puzzles_puzzle_frame_the_mosaic, docs_content_1_2_1_data_representation_puzzles_puzzle_file_the_marks, docs_content_1_2_1_data_representation_puzzles_puzzle_sample_the_wave, docs_content_1_2_1_data_representation_puzzles_puzzle_climb_the_ladder, docs_content_1_2_1_data_representation_puzzles_puzzle_sign_the_signals, docs_content_1_2_1_data_representation_puzzles_puzzle_bale_the_archive [INFERRED 0.85]
- **Relay Hall hub-and-spoke room cluster** — docs_content_1_2_1_data_representation_rooms_room_relay_hall, docs_content_1_2_1_data_representation_rooms_room_relay_dock, docs_content_1_2_1_data_representation_rooms_room_switch_gallery, docs_content_1_2_1_data_representation_rooms_room_counting_deck, docs_content_1_2_1_data_representation_rooms_room_mark_racks, docs_content_1_2_1_data_representation_rooms_room_signal_vault, docs_content_1_2_1_data_representation_rooms_room_archive_loft [EXTRACTED 1.00]
- **Seven cross-room quest items linking storeys** — docs_content_1_2_1_data_representation_rooms_item_boolean_type_tag, docs_content_1_2_1_data_representation_rooms_item_integer_type_tag, docs_content_1_2_1_data_representation_rooms_item_character_code_slip, docs_content_1_2_1_data_representation_rooms_item_colour_code_chip, docs_content_1_2_1_data_representation_rooms_item_depth_comparison_card, docs_content_1_2_1_data_representation_rooms_item_capacity_comparison_slip, docs_content_1_2_1_data_representation_rooms_item_ratio_measure [EXTRACTED 1.00]
- **Relay Tower teaching cycle: eight residents plus the predecessor, one teaching quiz and one hint ladder per spec topic** — docs_content_1_2_1_data_representation_npcs_npc_relay_engineer, docs_content_1_2_1_data_representation_npcs_npc_bin_warden, docs_content_1_2_1_data_representation_npcs_npc_carry_surveyor, docs_content_1_2_1_data_representation_npcs_npc_character_registrar, docs_content_1_2_1_data_representation_npcs_npc_mosaic_framer, docs_content_1_2_1_data_representation_npcs_npc_wave_sampler, docs_content_1_2_1_data_representation_npcs_npc_capacity_auditor, docs_content_1_2_1_data_representation_npcs_npc_archive_packer, docs_content_1_2_1_data_representation_npcs_npc_predecessor, docs_content_1_2_1_data_representation_npcs_quiz_relay_prologue, docs_content_1_2_1_data_representation_npcs_quiz_relay_types, docs_content_1_2_1_data_representation_npcs_quiz_relay_conversion, docs_content_1_2_1_data_representation_npcs_quiz_relay_characters, docs_content_1_2_1_data_representation_npcs_quiz_relay_graphics, docs_content_1_2_1_data_representation_npcs_quiz_relay_sound, docs_content_1_2_1_data_representation_npcs_quiz_relay_capacity, docs_content_1_2_1_data_representation_npcs_quiz_relay_compression, docs_content_1_2_1_data_representation_hints_hint_bin_values, docs_content_1_2_1_data_representation_hints_hint_tally_carries, docs_content_1_2_1_data_representation_hints_hint_verify_glyphs, docs_content_1_2_1_data_representation_hints_hint_frame_mosaic, docs_content_1_2_1_data_representation_hints_hint_sample_wave, docs_content_1_2_1_data_representation_hints_hint_climb_ladder, docs_content_1_2_1_data_representation_hints_hint_sign_signals, docs_content_1_2_1_data_representation_hints_hint_bale_archive [EXTRACTED 1.00]
- **Lexicon Dome navigation-only scene: the AI greets beside the four desk notes, the section slate and the dark sockets** — docs_content_1_2_concourse_npcs_npc_the_ai, docs_content_1_2_concourse_rooms_room_1_2_concourse, docs_content_1_2_concourse_rooms_item_token_note, docs_content_1_2_concourse_rooms_item_neighbour_note, docs_content_1_2_concourse_rooms_item_learned_link_note, docs_content_1_2_concourse_rooms_item_follow_note, docs_content_1_2_concourse_rooms_item_section_slate, docs_content_1_2_concourse_rooms_item_dark_sockets [EXTRACTED 1.00]
- **1.4 super-region: built Zone A plus draft Zones B, C and D under the slop cousin thread** — docs_content_topics_1_4_algorithms_pattern_mill, docs_content_topics_1_4_algorithms_zone_b_searching_sorting, docs_content_topics_1_4_algorithms_zone_c_maintainable_programs, docs_content_topics_1_4_algorithms_zone_d_validation_verification, docs_content_topics_1_4_algorithms_npc_slop_cousin [EXTRACTED 1.00]
- **Six teaching puzzles each complete-topic programming-constructs on solve** — docs_content_1_4_programming_constructs_puzzles_puzzle_mend_the_bell, docs_content_1_4_programming_constructs_puzzles_puzzle_dress_the_warp, docs_content_1_4_programming_constructs_puzzles_puzzle_lift_the_shed, docs_content_1_4_programming_constructs_puzzles_puzzle_seat_the_ratchet, docs_content_1_4_programming_constructs_puzzles_puzzle_close_the_selvedge, docs_content_1_4_programming_constructs_puzzles_puzzle_file_the_rogue_thread, docs_content_1_4_programming_constructs_npc_concept_programming_constructs [EXTRACTED 1.00]
- **Delivery flow: four residents each file their stamped pattern card** — docs_content_1_4_programming_constructs_npc_topic_warp_dresser_give, docs_content_1_4_programming_constructs_npc_topic_shed_opener_give, docs_content_1_4_programming_constructs_npc_topic_weft_tally_give, docs_content_1_4_programming_constructs_npc_topic_selvedge_warden_give, docs_content_1_4_programming_constructs_npc_rationale_give_flow [EXTRACTED 1.00]
- **Dierdre reward topic gated on all six mill fix flags** — docs_content_1_4_programming_constructs_npc_topic_weft_tally_dierdre, docs_content_1_4_programming_constructs_npc_flag_bell_mended, docs_content_1_4_programming_constructs_npc_flag_threading_ordered, docs_content_1_4_programming_constructs_npc_flag_colours_lifted, docs_content_1_4_programming_constructs_npc_flag_weft_counted, docs_content_1_4_programming_constructs_npc_flag_condition_plate_set, docs_content_1_4_programming_constructs_npc_flag_rogue_thread_filed [EXTRACTED 1.00]
- **The four mended procedures joined in the Finished Rail's master cloth** — docs_content_1_4_programming_constructs_rooms_room_threading_order, docs_content_1_4_programming_constructs_rooms_room_colour_court, docs_content_1_4_programming_constructs_rooms_room_weft_counter, docs_content_1_4_programming_constructs_rooms_room_endless_selvedge, docs_content_1_4_programming_constructs_rooms_room_finished_rail [EXTRACTED 1.00]
- **Four pupil recovery records feed the recovery board and calibration dial** — docs_content_assistance_ward_npcs_npc_nia, docs_content_assistance_ward_npcs_npc_mateo, docs_content_assistance_ward_npcs_npc_priya, docs_content_assistance_ward_npcs_npc_kofi, docs_content_assistance_ward_rooms_item_assistance_recovery_board, docs_content_assistance_ward_rooms_item_assistance_calibration_dial [EXTRACTED 1.00]
- **Mending the endless selvedge: seat the condition plate and file the rogue thread** — docs_content_1_4_programming_constructs_rooms_room_endless_selvedge, docs_content_1_4_programming_constructs_rooms_item_condition_plate, docs_content_1_4_programming_constructs_rooms_item_rogue_thread, docs_content_1_4_programming_constructs_rooms_item_counterfoil_drawer, docs_content_1_4_programming_constructs_rooms_concept_condition_iteration [EXTRACTED 1.00]
- **Relay Tower quizzes as completion sources for covered topics** — docs_content_walkthrough_quiz_relay_prologue, docs_content_walkthrough_quiz_relay_types, docs_content_walkthrough_quiz_relay_conversion, docs_content_walkthrough_quiz_relay_characters, docs_content_walkthrough_quiz_relay_graphics, docs_content_walkthrough_quiz_relay_sound, docs_content_walkthrough_quiz_relay_capacity, docs_content_walkthrough_quiz_relay_compression, docs_content_walkthrough_concept_win_set [EXTRACTED 1.00]
- **Pattern Mill teach-quiz-give-puzzle loop feeding the six mill fix flags** — docs_content_walkthrough_quiz_pattern_bureau, docs_content_walkthrough_quiz_threading_order, docs_content_walkthrough_quiz_colour_court, docs_content_walkthrough_quiz_weft_tally, docs_content_walkthrough_quiz_selvedge, docs_content_walkthrough_quiz_finished_rail, docs_content_walkthrough_puzzle_dress_the_warp, docs_content_walkthrough_puzzle_mend_the_bell, docs_content_walkthrough_puzzle_seat_the_ratchet, docs_content_walkthrough_puzzle_lift_the_shed, docs_content_walkthrough_puzzle_close_the_selvedge, docs_content_walkthrough_puzzle_file_the_rogue_thread, docs_content_walkthrough_flag_mill_fix_flags [INFERRED 0.85]
- **Turn pipeline and UI rendering contract** — docs_developer_application_and_ui_game_facade, docs_developer_application_and_ui_composed_reaction, docs_developer_application_and_ui_game_event_union, docs_developer_application_and_ui_format_event, docs_developer_application_and_ui_game_view_data, docs_developer_application_and_ui_output_log, docs_developer_application_and_ui_score_panel [EXTRACTED 1.00]
- **NPC conversation runtime stack** — docs_developer_npcs_dialogue_system, docs_developer_npcs_effect_applier, docs_developer_npcs_conversation_topic, docs_developer_npcs_conversation_node, docs_developer_npcs_npc_state_dto [EXTRACTED 0.75]
- **Puzzle authoring rule set** — docs_developer_puzzles_puzzle, docs_developer_puzzles_action_flags_rule, docs_developer_puzzles_two_clue_rule, docs_developer_puzzles_puzzle_dependency_graph, docs_developer_puzzles_puzzle_graph_gate [EXTRACTED 0.75]
- **Coverage evidence chain from registration to authority** — docs_developer_coverage_rules_p1_topic_registration, docs_developer_coverage_rules_p2_three_beats, docs_developer_coverage_rules_evidence_before_covered, docs_developer_coverage_rules_spec_topics_yaml, docs_developer_coverage_rules_coverage_graph [EXTRACTED 0.75]

## Communities (112 total, 31 thin omitted)

### Community 0 - "Puzzle Area"
Cohesion: 0.05
Nodes (69): Spec topic: AI ethics and implications (in progress, maxScore 0, framing only), Spec topic: Character representation (covered, maxScore 3), Spec topic: Data compression (covered, maxScore 3), Spec topic: Data storage units (covered, maxScore 3), Spec topic: Data types (covered, maxScore 2), Spec topic: Graphics representation (covered, maxScore 4), Spec topic: Number conversion (covered, maxScore 6), src/content/authored/rooms.ts (generated content, codeLocation) (+61 more)

### Community 1 - "Topic Default"
Cohesion: 0.08
Nodes (57): AI State: Reluctant Guide, Kofi State: Cycling, Mateo State: Reading, Nia State: Observant, Priya State: Reasoning, Priya Choice Node (sticky), Kofi, Mateo (+49 more)

### Community 2 - "Memory Storage"
Cohesion: 0.07
Nodes (54): Accumulator (ACC), Arithmetic and Logic Unit (ALU), Braille Display, System Buses (Data, Address, Control), Cache Memory (L1, L2, L3), Clock Speed, Cloud Storage, Connectivity Ports (+46 more)

### Community 3 - "Software Attacks"
Cohesion: 0.06
Nodes (53): Anti-Malware Software, Antivirus Software, Backup Software, Backups, Baiting, Brute Force Attacks, Computer Misuse Act 1990, Credential Stuffing (+45 more)

### Community 4 - "Quiz Relay"
Cohesion: 0.05
Nodes (47): Relay Tower hint card (1-2-1): nine ladders with fairness gates, Hint ladder: bale the archive (packer, 4 levels), Hint ladder: bin the values (warden, 4 levels, any-of unlock), Hint ladder: climb the ladder (auditor, 4 levels), Hint ladder: file the marks (framer, 3 levels, turns-since unlock), Hint ladder: frame the mosaic (framer, 4 levels), Hint ladder: sample the wave (sampler, 4 levels), Hint ladder: sign the signals (auditor, 3 levels, turns-since unlock) (+39 more)

### Community 5 - "Room Puzzle"
Cohesion: 0.10
Nodes (42): Spec topic: Algorithms and pseudo-code (covered, maxScore 5), src/core/commands/InteractionRules.ts (Zone A verb rows, wired), Spec topic: Programming constructs (covered, maxScore 14), Area: The Pattern Mill (area-1-4-programming-constructs), Trace-pinned verb-action rows P1–P10 (§8.6, W6 contract), Flag: demo-on-record (Bureau east door bolt), Flag: master-demonstrated (set with game-won), Six mill fix flags (bell-mended, threading-ordered, colours-lifted, weft-counted, condition-plate-set, rogue-thread-filed) (+34 more)

### Community 6 - "Data Type"
Cohesion: 0.09
Nodes (41): Arithmetic Shift, ASCII, Binary (Base 2), Binary Addition, Bit, Bit Depth (Graphics), Bit Rate (Audio), Boolean Data Type (+33 more)

### Community 7 - "Weft Tally"
Cohesion: 0.11
Nodes (40): Hazard: dried dye pad, State: Weft Tally counting, State: Weft Tally exact, arrays (pigeonholes, first stitch at position zero), count-controlled iteration, incremental count, Flag: condition-plate-set, Flag: pad-checked (+32 more)

### Community 8 - "Quiz Hint"
Cohesion: 0.06
Nodes (40): Fair puzzle three questions, Difficulty ground rules, Quiz pass mark, Quiz combat, Quiz events, Quiz / QuizQuestion interface, Coverage graph as derived evidence, Evidence before covered (V3) (+32 more)

### Community 9 - "Protocol Network"
Cohesion: 0.10
Nodes (36): Border Gateway Protocol (BGP), Bridge, Bus Topology, Circuit Switching, Domain Name System (DNS), Evolution of Communication Networks, File Transfer Protocol (FTP), Gateway (+28 more)

### Community 10 - "Relay Question"
Cohesion: 0.10
Nodes (35): NPC: Capacity Auditor (smug, I already checked), NPC: Carry Surveyor (overconfident, it is just a carry), NPC: Wave Sampler (deadpan, noted), Question q-relay-cap-1: one kilobyte is 1,024 bytes, Question q-relay-cap-2: unit order bit to petabyte, Question q-relay-cap-3: 3 KB is 3,072 bytes, Question q-relay-cap-4: 2 GB is 2,048 MB, Question q-relay-cha-1: ASCII and Unicode named on the case lid (+27 more)

### Community 11 - "Shed Opener"
Cohesion: 0.11
Nodes (27): Hazard: pick avalanche, State: Shed Opener dithering, State: Shed Opener sorted, case select, selection (construct), Flag: card-selection-given, Flag: colours-lifted, item-pattern-card-selection (+19 more)

### Community 12 - "Selvedge Warden"
Cohesion: 0.13
Nodes (27): State: Selvedge Warden dismissed, State: Selvedge Warden looping, condition-controlled iteration, rogue value, Flag: card-condition-given, item-pattern-card-condition-iteration, Conversation node: Selvedge signal, the Selvedge Warden (+19 more)

### Community 13 - "Warp Topic"
Cohesion: 0.12
Nodes (22): Hazard palette selection (ratified 2026-11-25), Hazard: slop worksheet (PATTERN WORKBOOK), item-slop-worksheet (PATTERN WORKBOOK), State: slop cousin beaming, State: Warp Dresser flustered, State: Warp Dresser orderly, Flag: threading-ordered, the slop cousin (recurring vandal) (+14 more)

### Community 14 - "Sort Search"
Cohesion: 0.11
Nodes (23): Algorithm, Binary Search, Bubble Sort, Counts, Double Keying (Entry Verification), Flowcharts, Global Variables, Insertion Sort (+15 more)

### Community 15 - "Learning Experience"
Cohesion: 0.10
Nodes (21): AI Impact Case Study Analysis (Learning Experience 3), Binary Number Game (Learning Experience 1), Breakout Room Scenario Analysis (Learning Experience 4), Code Debugging Challenge (Learning Experience 2), Collaborative Career Map (Learning Experience 6), Comparative Analysis of Existing Solutions (Learning Experience 4), Cyber Security Learning Escape Room Game (Learning Experience 1), Ethical Dilemma Role Play (Learning Experience 3) (+13 more)

### Community 16 - "Error Code"
Cohesion: 0.15
Nodes (21): Assemblers, Assembly Language, Code Generation, Code Optimisation, Compilers, High-Level Languages, Interpreters, Lexical Analysis (+13 more)

### Community 17 - "Item Relay"
Cohesion: 0.15
Nodes (20): Hazard: detention bell (comic sans cartridge use), Hint ladder: hint-bin-values, Puzzle: bin the values, NPC: Bin Warden (warm keeper of the five type bins), Question q-relay-typ-1: integer fits age = 15, Question q-relay-typ-2: Boolean fits if Valid = True, Question q-relay-typ-3: character then string (letter A, email), Question q-relay-typ-4: real fits temperature 36.4 (+12 more)

### Community 18 - "Topic Hub"
Cohesion: 0.14
Nodes (20): Room 1.2 concourse (referenced from the hub), Room 1.4 concourse (referenced from the hub), Actor state: AI cold, Conversation node: AI respectable, The AI, AI topic: What should I do next? (global default), AI topic: What happens if I fail? (arrival), AI topic: Why is there no recycling bin? (+12 more)

### Community 19 - "Loomwright Topic"
Cohesion: 0.15
Nodes (19): State: Loomwright complete, State: Loomwright witnessing, algorithms and pseudo-code, flowchart five shapes, Flag: master-demonstrated, Conversation node: Loomwright demonstration, the AI (cross-card cameo actor), the Loomwright (Bureau registrar) (+11 more)

### Community 21 - "Stage Model"
Cohesion: 0.20
Nodes (20): Agile Model, Analysis Phase, Cross-curricular Skill: Numeracy, Curriculum for Wales: Sustainability, Data Protection Act 2018, Deployment Stage, Design Stage, Development and Implementation Stage (+12 more)

### Community 22 - "Curriculum Wales"
Cohesion: 0.19
Nodes (19): Actuators, Ethical, Social and Legal Implications of AI and Automation, Artificial Intelligence (AI), Automated Systems, Communication Networks (Automated Systems), Controllers/Processors, Opportunities for Embedding Elements of the Curriculum for Wales, Curriculum for Wales: Careers and Work-Related Experiences (+11 more)

### Community 23 - "Gate Area"
Cohesion: 0.13
Nodes (18): Area agent acceptance, AreaDefinition, Duck collectible, Exit preconditions, rooms.yaml area card, Write the room first, ContentBundle, content:generate (+10 more)

### Community 24 - "Item Hint"
Cohesion: 0.24
Nodes (17): Hazard: bit rot (vault entry), Hint ladder: hint-climb-ladder, Hint ladder: hint-sample-wave, Hint ladder: hint-sign-signals, Puzzle: climb the ladder, Puzzle: sample the wave, Puzzle: sign the signals, Item: capacity comparison slip (+9 more)

### Community 25 - "Item Hint"
Cohesion: 0.26
Nodes (17): Hazard: glyph flake (unverified stamp pad use), Hint ladder: hint-file-marks, Hint ladder: hint-frame-mosaic, Hint ladder: hint-verify-glyphs, Puzzle: file the marks, Puzzle: frame the mosaic, Puzzle: verify the glyphs, Item: character code slip (+9 more)

### Community 26 - "Sequence Flag"
Cohesion: 0.15
Nodes (17): Hint ladder: Bobbin Window, programming constructs (spec topic), sequence (construct), Flag: card-sequence-given, item-pattern-card-sequence, Topic: Warp Dresser give delivery, Topic: Warp Dresser sequence teaching beat, string handling (find-and-replace) (+9 more)

### Community 27 - "Relay Switch"
Cohesion: 0.19
Nodes (16): Hazard: relay overheat (gallery entry), NPC: Relay Engineer (brash sarcastic mechanic), Question q-relay-pro-1: early transistors replaced vacuum tubes, Question q-relay-pro-2: transistor acts as a tiny switch, Quiz: Relay Prologue (transistor awareness, unscored), Spec: WJEC Unit 1 section 1.1.1 (awareness scope), Area: The Relay Tower (1-2-1-data-representation), Item: interface plaque (+8 more)

### Community 28 - "Pattern Mill"
Cohesion: 0.15
Nodes (16): The Rule Machine Concourse, The Pattern Mill (Area 1.4), Input and Output, Addressing Plate, Bell Wire, Carthen, Demonstration Book, Paned Mug (+8 more)

### Community 29 - "Hazard Union"
Cohesion: 0.15
Nodes (16): Informative and inexpensive failure, announce-hazard effect, H1b bounded harm rule, H1a counterplay rule, Hazard palette, HazardSystem, hazard-triggered event, H1 telegraph rule (+8 more)

### Community 30 - "Save Restart"
Cohesion: 0.20
Nodes (15): Item: item-duck-clive (hidden collectable duck), ConversationPanel (Talking with X, numbered options), Display names in generated lines (displayName, article rule, §5.3), DOM layout: .window, tab bar, panels, aside (§7.1), EventBus (publish turn batch, subscribe), Game façade (submit, newGame, continueGame, restart, getViewData, save, download, importSave), GameViewData view model (§7.2), MetaAction union: save, load, save-slot, load-slot, download, import, restart (§4.1) (+7 more)

### Community 31 - "Sort Dimensional"
Cohesion: 0.18
Nodes (15): One-Dimensional and Two-Dimensional Arrays, Binary Search, Bubble Sort, Data Validation (Type, Range, Presence, Format, Length Checks), Data Verification (Double Keying, Visual Checking), Flowcharts, Insertion Sort, Linear Search (+7 more)

### Community 32 - "Understanding Systems"
Cohesion: 0.13
Nodes (13): AO1: Demonstrate Knowledge and Understanding of Key Concepts (30%), AO2: Apply Knowledge and Understanding (15%), AO3: Analyse Problems in Computational Terms (5%), WJEC GCSE Computer Science Unit 1: Understanding Computer Science (Guidance for Teaching), Glossary for Unit 1, Qualification Structure (Unit 1 and Unit 2), 1.1 Computer Architecture, 1.3 How Systems Communicate (+5 more)

### Community 33 - "Lexicon Dome"
Cohesion: 0.15
Nodes (14): Lexicon Dome NPC card (1-2-concourse): AI conversation binding, no new actors, NPC: the AI (game-wide actor from entry-interface, greeter role in the dome), Topic: AI lexicon default (dome-scoped fallback), Topic: AI lexicon greeting (ask match, once, no effects), Area: The Lexicon Dome (1-2-concourse, navigation-only), Lexicon Dome area card (1-2-concourse): room, four AI notes, exits, Item: dark sockets (reserved for 1.2.2 and 1.2.3, no exits), Item: following note (examinable fixture, busiest threads) (+6 more)

### Community 34 - "Bobbin Lad"
Cohesion: 0.23
Nodes (13): State: actorstate-ready (generic, cross-card), input and output, predict then weave, Flag: bell-mended, Bobbin Lad, Room: Bobbin Window, Topic: Bobbin Lad blank average beat, Topic: Bobbin Lad silenced bell beat (+5 more)

### Community 35 - "Storage Memory"
Cohesion: 0.26
Nodes (14): Automated Systems (Sensors, Actuators, Controllers, HMI), Cache Memory (L1, L2, L3), Cloud Storage, Flash Memory, Magnetic Storage (HDD, Tape), Network Types (PAN, LAN, MAN, WAN, VPN), Optical Storage (CD, DVD, Blu-ray), Primary Storage (+6 more)

### Community 36 - "Based Spec"
Cohesion: 0.18
Nodes (14): Brute Force Attacks (Dictionary, Hybrid, Reverse, Credential Stuffing), UK Data Protection and Computer Misuse Legislation (GDPR, DPA 2018, Computer Misuse Act 1990, TSA 2021, IPA 2016, Digital Economy Act 2017), Denial of Service Attacks (DDoS, Volume-Based, Protocol, Application-Layer), Encryption (Asymmetric and Symmetric), Malware (Viruses, Trojan Horses, Ransomware, Worms, Spyware), Operating System Functions (CPU, Multi-tasking, Interrupts, Memory, Backing Store, Peripherals, Interface, Security), Spec section 1.3 How Systems Communicate, Spec section 1.3.2 Cybersecurity and Personal Privacy (+6 more)

### Community 37 - "Parked Spec"
Cohesion: 0.17
Nodes (13): Room: Network Hub (referenced west exit), Parked design record: 1.1 Computer architecture (not briefed), Parked area: 1.1 Computer architecture (IDs and aliases reserved), Parked room: CPU lab (1.1 zone hub, former startRoomId), Spec topic: computer-components (1.1.1, parked), Spec topic: cpu-performance (1.1.1, parked), Spec topic: fetch-decode-execute (1.1.1, parked), Spec topic: hardware-ethics-and-history (1.1.1 should-be-aware-of, parked) (+5 more)

### Community 38 - "Order Threading"
Cohesion: 0.17
Nodes (13): Hint ladder: Threading Order, flag: quiz-passed:quiz-threading-order, q-pc-05 (sequence is one after another), q-pc-06 (dry-run trace 2, 5, 10), q-pc-07 (output before input prints empty), q-pc-08 (input then output mends the crossed card), Quiz: Threading Order, Sequence (dressing order) (+5 more)

### Community 39 - "Devices Spec"
Cohesion: 0.27
Nodes (13): Arithmetic and Logic Unit (ALU), Control Unit (CU), Central Processing Unit (CPU), Fetch-Decode-Execute Cycle, Glossary for Unit 1, Input Devices, Motherboard, Output Devices (+5 more)

### Community 40 - "Weft Tally"
Cohesion: 0.18
Nodes (11): Hint ladder: Weft Tally, flag: quiz-passed:quiz-weft-tally, q-pc-13 (for 1 to 10 is ten passes), q-pc-14 (count = count + 1 increments), q-pc-15 (26 MOD 4 is 2), q-pc-16 (running total with +2 reaches 20), q-pc-27 (for 1 to 8 is eight passes), q-pc-28 (2 to 6 is five passes) (+3 more)

### Community 41 - "Condition Until"
Cohesion: 0.24
Nodes (11): Condition-Controlled Iteration (UNTIL), Rogue Value (-1), Condition Plate (UNTIL), Counterfoil Drawer, Dye Vat, Condition Pattern Card, Rogue Thread, Signing Board (+3 more)

### Community 42 - "Startroomid Gamestate"
Cohesion: 0.25
Nodes (11): Boot chain: startAreaId → startRoomId by ID (GameState.createInitial), AreaDefinition (startRoomId, lives reset value), ContentBundle catalogue shape (§3.1), GameState.createInitial() (resolves start by ID, never array position), Lives reset on gated area change (§3.2), loadContent() (assembles committed generated catalogues), RoomDefinition, Per-puzzle scoring with per-topic budgets (§10) (+3 more)

### Community 43 - "Orientation Quiz"
Cohesion: 0.27
Nodes (10): Hint ladder: ward orientation (completion-guarded, 3 levels, four targets), NPC: Priya (Records, audit card), Room: Assistance Records (orientation target), Spec topic: tutorial-mechanics (non-assessed orientation), Assistance Ward quiz card: orientation audit, no WJEC claim, Question q-ao-01: accepted quiz answer forms (AO1, easy), Question q-ao-02: unlock versus open command (AO2, medium), Question q-ao-03: failure and help terms (AO2, medium) (+2 more)

### Community 44 - "Spec Assessment"
Cohesion: 0.29
Nodes (9): WJEC GCSE Computer Science Unit 1 Guidance for Teaching, Assessment Objectives AO1 (30%), AO2 (15%), AO3 (5%), Qualification Structure: Unit 1 and Unit 2, each 50%, Records and Fields, Spec section 1.2 How Systems are Structured and Function, Spec section 1.2.2 Data and File Structures, Spec section 1.2.3 Automated Systems, Unit 1 Assessment: digital examination, 1 hour 30 minutes, 80 marks, 50% of qualification (+1 more)

### Community 45 - "Data Storage"
Cohesion: 0.31
Nodes (9): Binary Addition, Standardised Character Sets (ASCII, Unicode), Data Compression (Lossy and Lossless) and Compression Ratios, Data Storage Units (bit to petabyte, base 2 prefixes), Data Types (Boolean, Character, Integer, Real, String), Digital Storage of Graphics (Vector, Raster, Resolution, Bit Depth, Colour Depth), Digital Storage of Sound (Sampling, Sample Rate, Bit Depth), Denary, Binary and Hexadecimal Number Systems and Conversions (+1 more)

### Community 46 - "Conversation Nia"
Cohesion: 0.27
Nodes (10): Screenshot: Conversation with Nia, The Machine - The Assistance Ward (location), Conversation UI with numbered topic menu, Failure stakes: unsaved pupils sent to /dev/null, NPC-guided tutorial instructions, Inline command links embedded in transcript, Nia, Assistance Ward NPC, Observation card examination flow (+2 more)

### Community 47 - "Carry Deck"
Cohesion: 0.36
Nodes (9): Hazard: carry surge (deck entry), Hint ladder: hint-tally-carries, Puzzle: tally the carries, NPC: Character Registrar (sweet surface, barbed underneath), NPC: Mosaic Framer (perfectionist, forgive the frame), Item: carry lamp, Item: carry token, Room: The Counting Deck (+1 more)

### Community 48 - "Colour Court"
Cohesion: 0.22
Nodes (9): Hint ladder: Colour Court, flag: quiz-passed:quiz-colour-court, q-pc-09 (if/else gives two routes), q-pc-10 (>= includes the boundary), q-pc-11 (case select runs one case), q-pc-12 (missing else leaves the pick unrouted), q-pc-25 (<= includes the boundary), q-pc-26 (>= covers the equal case) (+1 more)

### Community 49 - "Selvedge Quiz"
Cohesion: 0.22
Nodes (9): Hint ladder: Endless Selvedge, flag: quiz-passed:quiz-selvedge, q-pc-17 (repeat-until tests after the body), q-pc-18 (-1 is a rogue value), q-pc-19 (AND needs both halves), q-pc-20 (while can run zero times), q-pc-31 (END is a rogue value), q-pc-32 (test for 0 and stop the loop) (+1 more)

### Community 50 - "Zone Draft"
Cohesion: 0.31
Nodes (9): Ideation record: 1.4 Algorithms super-region (not approved), Reserved id: hazard-overheat (second use proposed in Zone C), Slop cousin antagonist (working name; built as npc-the-slop-cousin in the Pattern Mill), Zone A: The Pattern Mill (built, 1-4-programming-constructs), Spec topic: algorithms-and-pseudocode (Zone A coverage fact), Spec topic: programming-constructs (Zone A coverage fact), Zone B: searching and sorting (draft, 1.4.1), Zone C: reliable maintainable programs (draft, 1.4.1 + 1.5.1) (+1 more)

### Community 51 - "Development Spec"
Cohesion: 0.31
Nodes (9): Principles of Good Programming (Readability, Extensibility, Maintainability, Modularity), Project Management Principles (Initiation and Planning, Execution and Monitoring, Control and Evaluation), SDLC Models (Waterfall, Agile, Iterative, Spiral), Stages of Software Development (Planning and Analysis, Design, Development and Implementation, Testing, Deployment, Maintenance), Spec section 1.5 Software, Spec section 1.5.1 Principles of Programming, Spec section 1.5.2 Software Development Lifecycle (SDLC), Spec section 1.8 Systems Development Life Cycle (+1 more)

### Community 52 - "Operator Logical"
Cohesion: 0.44
Nodes (9): AND Operator, Boolean Algebra, Logical Operations in Algorithms (AND, OR, NOT, XOR), Mathematical Operators (DIV, MOD, Comparisons), NOT Operator, OR Operator, 1.6.1 Logical Operators, Truth Tables (+1 more)

### Community 53 - "Archive Bale"
Cohesion: 0.43
Nodes (8): Hint ladder: hint-bale-archive, Puzzle: bale the archive, NPC: Archive Packer (gloomy, it will never fit), Item: baling cord, Item: bale press, Item: ratio measure, Room: The Archive Loft, Spec topic: data-compression

### Community 54 - "Finished Rail"
Cohesion: 0.25
Nodes (8): Hint ladder: Finished Rail, flag: master-demonstrated, flag: quiz-passed:quiz-finished-rail, q-pc-21 (known count means a for loop), q-pc-22 (total = 1+2+3+4 = 10), q-pc-23 (input, compute, output order), q-pc-24 (average printed after totalling), Quiz: Finished Rail

### Community 55 - "Pattern Bureau"
Cohesion: 0.25
Nodes (8): Hint ladder: Pattern Bureau, flag: demo-on-record, flag: quiz-passed:quiz-pattern-bureau, q-pc-01 (pseudo-code demands no strict syntax), q-pc-02 (parallelogram is input/output), q-pc-03 (call runs a declared subroutine), q-pc-04 (braces mark an annotation), Quiz: Pattern Bureau

### Community 56 - "Count Dye"
Cohesion: 0.32
Nodes (8): Count-Controlled Iteration (ten passes), Hazard: Dye Pad, Counting Ratchet, Dierdre the Wool Duck, Dye Pad, Count Pattern Card, Slip Tooth, The Weft Counter

### Community 57 - "Rota Mill"
Cohesion: 0.32
Nodes (8): Global and Local Variables, Two-Dimensional Array (rota 6 by 5), Mill Board, Mill Clock, Rota Board, Woven Door Label, The Finished Rail, The Warp Walk

### Community 58 - "Card Demonstration"
Cohesion: 0.25
Nodes (8): Assistance Ward hint card: three state-aware tutorial ladders, Hint ladder: demonstration (READ and OPERATE records, cabinet order), Hint ladder: intake (OBSERVE record, Nia and the observation card), NPC: Kofi (Demonstration pupil, practice crank), NPC: Mateo (Demonstration pupil, instruction card), NPC: Nia (Intake pupil, observation card), Room: Demonstration Ward, Room: Assistance Intake

### Community 59 - "Opencode Graphify"
Cohesion: 0.29
Nodes (8): Host bind-mount directories for gh and opencode config, Change-check commands (dev, typecheck, test, lint), Devcontainer environment, GRAPHIFY_BACKEND=none offline graph builds, OpenCode project-scoped integration (MCP servers graphify-local, coverage-local, playwright), Tool pins (Node, opencode v2, Playwright, vite, vitest, gh, uv, graphify), TypeScript 7 native compiler with TS6 compatibility shim, Vite base path /CompSciQuest/ for GitHub Pages

### Community 60 - "Analysis Code"
Cohesion: 0.46
Nodes (8): Assemblers, Compilation Process (Lexical Analysis, Syntax Analysis, Semantic Analysis, Code Generation, Code Optimisation), Compilers, High-Level Languages, Interpreters, Low-Level Languages (Machine Code, Assembly Language), Programming Errors (Logical, Runtime, Syntax, Linking, Rounding, Truncating), Spec section 1.5.3 Program Construction

### Community 61 - "Check Digit"
Cohesion: 0.25
Nodes (8): Check Digit, Format Check, Length Check, Lookup Table, Presence Check, Range Check, Type Check, Data Validation

### Community 62 - "Selection Pick"
Cohesion: 0.33
Nodes (7): Selection (case select), Hazard: Pick Avalanche, Selection Pattern Card, Pick Trolley, Quality Book, Shed Plate, The Colour Court

### Community 63 - "Packet Network"
Cohesion: 0.43
Nodes (7): Data Interception and Theft (MiTM, Packet Sniffing, Keylogging, Session Hijacking, IP Spoofing), Network Hardware (Router, Hub, Switch, Bridge, Gateway, WAP), Network Protocols (TCP, IP, HTTP, HTTPS, FTP, SMTP, POP3, IMAP, BGP, DNS), Network Topologies (Bus, Ring, Star, Mesh), Packet Switching and TCP/IP Packet Contents, Routing Cost Calculation (Bandwidth, Delay, Hop Count, Load, Reliability), Spec section 1.3.1 Networks and Infrastructure

### Community 64 - "Dimensional Arrays"
Cohesion: 0.43
Nodes (7): Fields, File and Record Design, One-Dimensional Arrays, Records, 1.2 How Systems are Structured and Function, 1.2.2 Data and File Structures, Two-Dimensional Arrays

### Community 65 - "Compsciquest Title"
Cohesion: 0.33
Nodes (6): CompSciQuest (game), CompSciQuest Title Screen Screenshot, Help Command Hint, Humorous Narrative Tone, Plain Command Interface (look, examine, take, direction), Title Screen Menu Options (Continue / New Game)

### Community 66 - "Win Covered"
Cohesion: 0.53
Nodes (6): Win set: ten covered topics and the game-won end state, Effect-to-event mapping (§9, one buffered event per effect), Canonical GameEvent union (§6), ScoreTracker (sole writer of AreaProgress.earnedScore), Session (observe, win/loss owner), Win check owner (§11: covered topics complete AND every quiz passed)

### Community 67 - "Digital Death"
Cohesion: 0.33
Nodes (6): Digital death (in-fiction threat), Teacher's duck collection, Hub-and-spoke topology, Key-node spine, Five design pillars, CompSciQuest premise

### Community 68 - "Phase React"
Cohesion: 0.33
Nodes (6): createComposedReaction (scheduler → hazards → npcs → puzzles → hints), DialogueSystem (phase-4, react), HazardSystem (phase-4, react), HintSystem (phase-4, react), PuzzleSystem (phase-4, react), Scheduler (tick, fuse/daemon)

### Community 69 - "Event Markdown"
Cohesion: 0.33
Nodes (6): Event-to-view mapping and Markdown channels (§6.1), formatEvent (pure event → transcript formatter), Generated value lines (score gain, lives, topic completion, fixture reveal), Link allowlist (https, h-arnold.github.io, /CompSciQuest), Markdown render boundary (renderBlock/renderInline, DOM-built nodes), OutputLog (role=log transcript, aria-live polite)

### Community 70 - "Module Responsibilities"
Cohesion: 0.33
Nodes (6): Module responsibilities, LoadFailureReason, Restore-time derivation, SaveDto, SaveManager, Committed save fixtures

### Community 71 - "Pages Concurrency"
Cohesion: 0.33
Nodes (4): Pages concurrency group, CI gate order, Generated-content drift check, Verification evidence

### Community 72 - "Conversation Npc"
Cohesion: 0.33
Nodes (6): A1-A6 authoring conversation rules, NPC card format (npcs.yaml), npc-content structural validation gate, Actor profile depth requirements, T1-T6 technical conversation rules, T5 free-text topic-overlap proof

### Community 73 - "Contract Document"
Cohesion: 0.33
Nodes (6): Contract document, Cross-cutting writing rules, Ideation briefs, Mandatory reading, Thin, playable, enrich passes, Writer agent

### Community 74 - "Cross Curricular"
Cohesion: 0.33
Nodes (6): Cross-curricular Skill: Literacy, Extensibility, Maintainability, Readability, 1.5 Software, 1.5.1 Principles of Programming

### Community 75 - "Arrival Bay"
Cohesion: 0.40
Nodes (6): Arrival Bay screenshot, The AI (narrator), Opening narrative and tutorial guidance, The Arrival Bay (room), Status panel (score, lives, progress), Tabbed UI (Game/Help/Saves)

### Community 76 - "Flag Card"
Cohesion: 0.40
Nodes (3): Flag: card-count-given, item-pattern-card-count-iteration, Topic: Weft Tally give delivery

### Community 77 - "Spec Topics"
Cohesion: 0.40
Nodes (5): Spec topics registry (kind: spec-topics, status approved), WJEC Unit 1 specification (wjec-unit1.md line ranges), Walkthrough trace — V4 (ordered playthrough to game-won), Application and UI contracts (canonical application-layer and UI document), SpecTopic (id, title, specReference, codeLocation, status, evidence, roomIds, maxScore)

### Community 78 - "Logical Operators"
Cohesion: 0.60
Nodes (5): Boolean Algebra and its Historical Context, Logical Operators (AND, OR, NOT, XOR), Spec section 1.6 Logical Operations, Spec section 1.6.1 Logical Operators, Truth Tables

### Community 79 - "Hazard Life"
Cohesion: 0.50
Nodes (4): Life budget and hazard counterplay (2 of 3 lives at game-won), Hazard: hazard-detention-bell (avoidable misuse trap), Hazard: hazard-dye-pad (scripted −1 life, once), Hazard: hazard-glyph-flake (avoidable misuse trap)

### Community 80 - "Agents Generated"
Cohesion: 0.50
Nodes (4): Canonical agent instructions (agents/<name>.md), Generated .opencode/agents, npm run sync:vibe, Generated .vibe/config.toml

### Community 82 - "Preconditions Blockedtext"
Cohesion: 0.67
Nodes (3): ConditionEvaluator, ExitDefinition (preconditions, blockedText), RuleEngine (gates go through exit preconditions, blockedText fallback)

## Knowledge Gaps
- **373 isolated node(s):** `Canonical agent instructions (agents/<name>.md)`, `Generated .opencode/agents`, `Generated .vibe/config.toml`, `.vibe/agents/*.toml`, `Skills need no sync` (+368 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 391 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `The Pattern Bureau` connect `Pattern Mill` to `Order Threading`, `Condition Until`, `Count Dye`, `Rota Mill`, `Selection Pick`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **What connects `Canonical agent instructions (agents/<name>.md)`, `Generated .opencode/agents`, `Generated .vibe/config.toml` to the rest of the system?**
  _373 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Puzzle Area` be split into smaller, more focused modules?**
  _Cohesion score 0.052429667519181586 - nodes in this community are weakly interconnected._
- **Why does `WJEC GCSE Computer Science Unit 1: Understanding Computer Science (Guidance for Teaching)` connect `Understanding Systems` to `Dimensional Arrays`, `Cross Curricular`, `Curriculum Wales`, `Learning Experience`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `Topic Default` be split into smaller, more focused modules?**
  _Cohesion score 0.07782898105478751 - nodes in this community are weakly interconnected._
- **Why does `Pattern Mill Welsh Glossary` connect `Pattern Mill` to `Condition Until`, `Pattern Confirmed`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `Memory Storage` be split into smaller, more focused modules?**
  _Cohesion score 0.06988120195667366 - nodes in this community are weakly interconnected._