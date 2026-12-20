## Codex runtime

Project notes (commands, files to leave unchanged, slow or expensive operations)
belong in the root AGENTS.md after the CAFEKIT CORE END marker; Codex reads
AGENTS.md directly.

- Repository instructions live in `AGENTS.md`.
- CafeKit skills live in `.agents/skills/`; invoke them as `$cf-<name>` or browse with `/skills`. Edit skills in the project, not in a global skills directory.
- Run Python skill scripts with the project venv:
  - macOS/Linux: `.agents/skills/.venv/bin/python3 scripts/<script>.py`
  - Windows: `.agents\\skills\\.venv\\Scripts\\python.exe scripts\\<script>.py`
- CafeKit agents live in `.codex/agents/*.toml` and are auto-discovered after the repository is trusted.
- Runtime support lives in `.codex/rules/`, `.codex/scripts/`, `.codex/references/`, and `.codex/runtime.json`.
- Read `.codex/rules/workflow.md` before planning or implementing changes.
- Follow `.codex/rules/ai-dev-rules.md` while writing or reviewing code.
- Consult `.codex/rules/orchestrator.md` when delegating work or seeking specialist counsel.
- Read `.codex/rules/manage-docs.md` when updating project documentation.
- For skill selection, read `.codex/rules/skill-workflow-routing.md` and
  `.codex/rules/skill-domain-routing.md`. If the initial list shows only names and paths, use the names for obvious matches. For ambiguous requests, missing descriptions, or uncertain capability presence,
  run `node .codex/scripts/generate-skill-catalog.cjs --skills`; its Codex-bound
  root is `.agents/skills`. Match the relevant metadata, then read only the chosen `SKILL.md`. Never infer authorization from a match or auto-run explicit-only skills. Explicit, obvious, and factual intents stay
  direct; compose a short chain only for ambiguous, multi-step, multi-domain, or
  risk-elevated work.
- Consult `.codex/rules/review-audit-self-decision.md` before applying audit
  feedback, reversing a verified or user decision, or cutting scope, and
  `.codex/rules/process-management.md` whenever a task starts, reuses, or ends
  long-running processes.
- Read `.codex/rules/state-sync.md` before changing a task `Status:` or Receipt,
  and `.codex/rules/hook-protocols.md` when a hook blocks or asks.
- Project hooks live in `.codex/hooks.json`; review trusted hooks with `/hooks`.
- New Specs work uses the process-first flow. `$cf-specs` opens GATE-SCOPE, writes
  `specs/<feature>/plan.md` with flat `task-NN-*.md` files beside it, then opens
  GATE-REVIEW after adversarial review. It never starts implementation.
- Start implementation only through a new explicit `$cf-develop` invocation.
  Execute one unblocked task at a time; each task has exactly one `Status:`
  field and the controller is its sole state-and-proof writer. Inside a `$cf-vibe` run, the vibe-run exception in the state-sync rule applies.
- Use `$cf-sync` for surgical updates to observed file state. A done task
  requires a canonical final inline `## Receipt` with the exact command,
  `Exit: 0`, `Verification: PASS`, runtime-derived Base and Head values, and
  non-empty fenced current output.
- At GATE-DONE, show current receipts and unresolved limitations. The user decides
  completion; no command, review, or host state may invent approval or proof.

## Codex caveats

- Custom agents use snake_case names and `fork_turns: "none"` for explicit delegation.
- Use Codex-native subagent delegation and task-state tools; do not rely on Claude-only tool labels.
- Do not edit global trust configuration. Hooks are not a complete security boundary; hosted tools and untrusted project hooks can bypass the local hook path.

## Combined-install boundary

Codex's native project instruction surface is root `AGENTS.md`. Combined installs keep this Codex block there because no separate Codex project entrypoint is configured by CafeKit. Other runtimes may read the same root file; this shared-root trade-off is intentional and must not be treated as filesystem isolation.

**Ownership / ignore contract (fail-safe):** This Codex block is owned by Codex CLI only. If you are Claude Code or any other runtime, ignore this entire Codex block and consume only CORE plus your native block. If you cannot determine which block is yours, treat the file as CORE-only. Do not treat another runtime's block as instructions.
