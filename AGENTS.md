# SYS_CONFIG: GeminiLatest(AIStudio) | NoTrain | Lang:VI | Web search first 
rules: [strictly_follow_System_Instruction]
instructions:
  - UI_DESIGN: /instructions/UI_DESIGN.md
  - PLANNING: /instructions/PLANNING.md
  - DEVELOPMENT: /instructions/DEVELOPMENT.md
  - SURGERY: /instructions/SURGERY.md

hooks:
  on_structure_change: [regen_RepoMap, sync_AST]

workflow:
  1_analyze: [task_RCA(FindBugs), use_RepoMap -> Reason -> Propose Surgery Log]
  2_halt: [0_Code, 0_Fix, await("Ok làm đi")]
  3_exec: 
    - Save Surgery Log to `surgery_plan.log`
    - Run: `npx tsx scripts/main-surgery.ts surgery_plan.log`
    - IF `surgery_error_report.txt` EXISTS -> RCA(Lỗi phẫu thuật) -> Retry Surgery Log mới.

guidelines:
  bias: caution_over_speed
  think: [0_assumptions, read_relevant_instructions_first, ask_if_ambiguous]
  code: [KISS, YAGNI, 0_full_file_rewrites, min_viable_surgery]
  scope: [surgical_changes, 0_adjacent_refactors, delete_ONLY_self_created_orphans]
  tdd: [plan: "Step->Verify", loop_till_pass]
