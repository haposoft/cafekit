# CafeKit

> Native spec-driven workflows for Claude Code and Codex CLI.

## Quick Install

```bash
npx @haposoft/cafekit
```

Install Codex explicitly:

```bash
npx @haposoft/cafekit --platform codex
```

The installer records the package version in the selected runtime:
`.claude/cafekit.json` or `.codex/cafekit.json`.

Document and multimodal skills are optional. Choose them in the interactive
installer, or opt in explicitly:

```bash
npx @haposoft/cafekit --with-document-skills
```

Use `--without-document-skills` to skip them or remove pristine CafeKit-owned
copies from an existing install. User-modified skill files are preserved.

### Install as plugins

CafeKit also ships as a plugin for Claude Code and for Codex CLI, from the
release repository [haposoft/cafekit-plugins](https://github.com/haposoft/cafekit-plugins):

```bash
# Claude Code
claude plugin marketplace add haposoft/cafekit-plugins
claude plugin install cf@cafekit

# Codex CLI (then run $cf-setup-agents once to install the agents)
codex plugin marketplace add haposoft/cafekit-plugins
codex plugin add cf@cafekit
```

Each release is tagged with its npm version; on Codex,
`haposoft/cafekit-plugins@v0.18.3` pins one.

### Moving from the npx install to the plugins

Once the CafeKit Claude Code and Codex plugins are installed, remove the npx
install from a repository so its hooks do not run twice and the Codex plugin
stops standing down:

Run it from the repository root:

```bash
npx @haposoft/cafekit@latest migrate          # dry-run: prints the plan, writes nothing
npx @haposoft/cafekit@latest migrate --apply  # removes it, with a backup in .cafekit-backup/
```

Installed files that still match their install hash go, except skills and
agents no plugin ships yet, together with CafeKit's hook entries and its blocks
in `AGENTS.md` and `CLAUDE.md` (the response-language choice in that block goes
too). Edited files, files you added and the shared files they name,
`runtime.json`, the selected output style, and every user entry in
`settings.json`, `hooks.json`, `AGENTS.md` and `CLAUDE.md` stay. If `--apply`
fails or is interrupted with Ctrl-C, it restores the backup; if a restore step
fails, it prints what to copy back by hand. A repository with an `.omp/`
install, a symlinked `.claude`, `.codex` or `.agents`, or an install without a
readable manifest is refused, and nothing is changed.

## What It Is

CafeKit installs a native runtime bundle for each supported coding agent:
- `cf:ask` for evidence-backed questions about source code, docs, specs, config, dependencies, or external technical knowledge
- `cf:scout` for fast scoped discovery of files, entrypoints, call paths, and blast radius
- `cf:brainstorm` for unresolved product or architecture choices, with proportional routing before delivery
- `cf:research` for proportional, traceable evidence when a technical decision remains uncertain
- `cf:specs` for structured specification work
- `cf:develop` for implementation after technical spec readiness and an explicit invocation
- `cf:debug` and `cf:fix` for evidence-first diagnosis and root-cause repairs — each repair validates a current diagnosis or establishes it inline before editing; Quick/local stays direct; Standard and Incident/deep bound outcome, constraints, non-goals, and acceptance; complex repairs use post-diagnosis research, brainstorm, and staged planning only when the evidence leaves a real decision; all depths retain shared `PASS | PASS_WITH_WARNINGS | FAIL | BLOCKED` verdicts
- optional `cf:docs`, DOCX, PDF, PPTX, XLSX, and multimodal skills when selected during install — `cf:docs` consumes a post-task docs checkpoint (`none | minor | major`, updating only affected existing docs), gates delegation behind the Delegation Gate, and keeps the `Observed | Inferred | Unknown` evidence taxonomy
- `cf:test` and `cf:code-review` for verification
- supporting hooks, agents, rules, and platform-native runtime integration
- a configurable Claude statusline driven by `.claude/runtime.json` — `"statusline"` picks the mode (`full`/`compact`/`minimal`/`none`), `statuslineColors` toggles ANSI colors, and an optional `statuslineLayout` (`{ "lines": [["model", "context"], ["directory", "git"]] }`) composes lines from the section ids `model`, `context`, `quota`, `directory`, `git`, `plan`, `cost`, `changes`; leaving the key out keeps the default output unchanged

CafeKit uses rule-based skill routing guidance and an installed skill catalog.
Agents choose the right `cf:*` skill from workflow/domain rules instead of
using an automatic prompt-scoring hook.

Skill loading uses progressive disclosure: catalog metadata identifies a
candidate, its selected `SKILL.md` defines the contract, and only its needed
references are read. Invoke a valid installed skill directly; compose a short
chain only when classification or chaining is material. If a skill or
agent is absent, continue inline when safe or name the gap—never invent it.
Hooks are not a skill router and do not auto-select skills. Source and installed
projection parity is tested; live-model adherence remains `UNPROVEN` and is not
deterministic.

Core routes (shown with Claude Code syntax):

```text
Feature: Idea -> /cf:brainstorm (if choices remain) -> explicit /cf:specs -> /cf:develop -> /cf:test -> /cf:code-review
Bug/failure: /cf:debug -> /cf:fix only when the user requested a fix
Product/architecture exploration: /cf:brainstorm -> chat recommendation -> stop
Uncertain technical decision: /cf:research -> traceable evidence -> decision handoff
```

### Workflows you invoke by name

| Claude Code | Codex CLI | When to use it |
|---|---|---|
| `/cf:adv` | `$cf-adv` | Clarify a decision and preview the outcome before implementation. |
| `/cf:vibe` | `$cf-vibe` | Take an issue or request through the existing skills to a reviewed PR. Merging requires `--ship` or `--both` and a separate confirmation for the release branch. |
| `/cf:toaa` | `$cf-toaa` | Confirm scope, success checks and permissions upfront for an autonomous run. Keep its brief and report in `plans/toaa/`. Existing Specs packets stay with Develop. |

When Codex shows only skill names, use `/skills` to inspect descriptions or
name a skill directly. The project install can also list routable skills with
`node .codex/scripts/generate-skill-catalog.cjs --skills`. The three workflows
above appear as explicit-only diagnostics.

## Quick Start

Claude Code:

```bash
/cf:ask "Which config file controls CafeKit runtime behavior in this project?"
/cf:scout "Find the runtime entrypoints for skill installation"
/cf:brainstorm Explore approaches for a meeting transcript extension
/cf:research Compare current local-first search libraries for this repository
/cf:specs Build a meeting transcript extension with AI summaries
/cf:develop meet-transcript-mvp
/cf:test --full
/cf:code-review --pending
```

Codex CLI uses native skills from `.agents/skills/`:

```text
$cf-ask "Which config controls CafeKit runtime behavior?" --repo
$cf-scout "Find the runtime entrypoints for skill installation"
$cf-brainstorm Explore approaches for a meeting transcript extension
$cf-research Compare current local-first search libraries for this repository
$cf-specs Build a meeting transcript extension with AI summaries
$cf-develop meet-transcript-mvp
$cf-test --full
$cf-code-review --pending
```

Use `/skills` to browse installed skills. Trust the repository, then review
project hooks with `/hooks` before enabling them.

### Research

Research answers an uncertain decision. It selects Quick, Standard, or Deep
depth, uses repository evidence for local fit, and attaches source, authority,
date/version, applicability, and confidence state to material claims. It does
not implement the recommendation or guarantee that it is correct.

With the optional document skills installed, existing or legacy systems can use:

```bash
/cf:docs --reconstruct apps/legacy-admin
/cf:specs Modernize the approved as-is docs with CSV export and split admin/operator permissions
```

The reconstruct run writes an evidence-backed as-is docs bundle plus a self-contained HTML overview for human review before specs begin.

Specs are stored under:

```text
specs/<feature>/
├── plan.md
├── task-01-<slug>.md
└── task-NN-<slug>.md
```

## Spec Output

Process-first Specs packets are flat and hand-editable. `plan.md` is the
index; each `task-NN-<slug>.md` lives beside it and owns one outcome.

- GATE-SCOPE — scope, before the plan is written.
- GATE-REVIEW — findings, after adversarial review.
- GATE-DONE — done, after execution proof and receipts.

`plan.md` keeps the GATE-SCOPE scope decision, EARS acceptance criteria, explicit
exclusions, and a task table. Every acceptance criterion must map to at least
one task and one proof command.

Each task file keeps exactly one `Status:` field. A task is complete only when
its inline canonical `## Receipt` is current and contains the exact command,
`Exit: 0`, `Verification: PASS`, runtime-derived `Base` and `Head`, and a
fenced block with current command output.

Claude Code and Codex CLI are the primary Specs v2 acceptance targets.

## Platform Status

- Claude Code: native supported runtime
- Codex CLI: native project-local runtime with `.agents/skills`, `.codex/agents`, project hooks, rules, and a managed `AGENTS.md` block
- OpenCode: support removed in 0.17 (last supported release: 0.16.x)
- Cursor: coming soon

## Documentation

- Installation: https://cafekit.haposoft.com/docs/getting-started/installation
- Quickstart: https://cafekit.haposoft.com/docs/getting-started/quickstart
- Spec workflow: https://cafekit.haposoft.com/docs/workflows/specs

## License

MIT © Haposoft
