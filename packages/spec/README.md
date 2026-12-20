# @haposoft/cafekit

> Native spec-driven workflow and runtime bundle for Claude Code and Codex CLI.

[![Version](https://img.shields.io/badge/version-0.18.6-blue.svg)](https://github.com/haposoft/cafekit)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Claude%20Code](https://img.shields.io/badge/Claude%20Code-Native-orange.svg)](https://claude.ai/code)
[![Codex%20CLI](https://img.shields.io/badge/Codex%20CLI-Native-111111.svg)](https://developers.openai.com/codex)

## Overview

CafeKit installs a structured workflow so an AI coding agent can move cleanly from:

```text
Question -> Question answer -> Brainstorm -> Spec -> Design -> Task Files -> Implementation -> Test -> Review
```

Claude Code install support:
- installs CafeKit skills under `.claude/skills/`
- installs supporting agents under `.claude/agents/`
- installs runtime hooks, statusline, and managed settings
- merges Claude settings safely on re-run

Codex CLI install support:
- installs native skills under `.agents/skills/`
- installs auto-discovered custom agents under `.codex/agents/*.toml`
- installs native lifecycle hooks, rules, scripts, references, and runtime config under `.codex/`
- merges a CafeKit-owned block into root `AGENTS.md`
- requires no generated `.codex/config.toml` and never changes global trust config

## Install

Run in your project root:

```bash
npx @haposoft/cafekit
```

Install Codex explicitly:

```bash
npx @haposoft/cafekit --platform codex
```

Re-running the same version selectively refreshes pristine managed files while
preserving edits. To reset user-modified managed files from a saved backup:

```bash
npx @haposoft/cafekit --platform codex --force-overwrite
```

Requirements:
- Node.js 18+
- Claude Code or Codex CLI; choose a runtime when prompted or use `--platform`

## Git ignore policy

On install, CafeKit updates the **project-root** `.gitignore` with:

```text
# CafeKit / Ecosystem
specs/_shared/
plans/*
!plans/*.md
!plans/templates/
!plans/templates/**
.cafekit-backup/
.cafekit.lock
.claude/
.codex/
.agents/
```

Runtime folders are local — reinstall with `npx @haposoft/cafekit` rather than
committing them. Inside the runtime, CafeKit also installs `.claude/.gitignore` or the
Codex pair `.codex/.gitignore` + `.agents/.gitignore`. These keep secrets, skill dependencies, session state,
and hook logs out of git even if someone partially un-ignores a runtime.
Teams may deliberately commit runtime files, but should also commit the
ownership manifest so selective updates share the same baseline.

## What Gets Installed

Claude Code targets:

```text
.claude/
├── .gitignore
├── skills/
├── agents/
├── hooks/
├── rules/
├── scripts/
├── references/
├── cafekit.json
├── status.cjs
├── runtime.json
└── settings.json

CLAUDE.md
```

CafeKit owns only its marked block inside the project-root `CLAUDE.md`; project
instructions outside that block are preserved across installs and upgrades.

Project notes (commands, files to leave unchanged, slow or expensive operations)
belong in the root AGENTS.md after the CAFEKIT CORE END marker; Claude Code reads
them through `@AGENTS.md` and Codex reads AGENTS.md directly.

Codex CLI targets:

```text
.agents/
├── .gitignore
└── skills/

.codex/
├── .gitignore
├── agents/*.toml
├── hooks.json
├── hooks/
├── rules/
├── scripts/
├── references/
├── cafekit.json
└── runtime.json

AGENTS.md
```

CafeKit owns only its marked block in root `AGENTS.md`. Codex discovers skills
and custom agents natively after the repository is trusted; no project
`config.toml` is generated. Review and trust project hooks with `/hooks`.
Installed Codex hook commands are bound to the canonical project path, so they need no
Git repository, stay correct for a project nested inside a larger repository, and remain
stable when a session starts in a subdirectory. They also carry a PATH floor pointing at
the Node.js that installed them, so a host launched from the macOS GUI — whose children
inherit only `/usr/bin:/bin:/usr/sbin:/sbin` — can still find the interpreter. The floor
is appended, so a version manager's current Node still wins in a normal terminal.
Reinstall after moving a project updates CafeKit-owned launcher paths and preserves
custom hooks. Docs sync runs on demand; startup omits empty prior context, and
Specs reminders follow the packets selected or successfully edited by that session.
CafeKit uses Codex's native status and usage UI instead of installing the
Claude statusline.

Project notes (commands, files to leave unchanged, slow or expensive operations)
belong in the root AGENTS.md after the CAFEKIT CORE END marker; Claude Code reads
them through `@AGENTS.md` and Codex reads AGENTS.md directly.

To check the installed CafeKit package version:

```bash
cat .claude/cafekit.json
cat .codex/cafekit.json
```

### Statusline configuration

The Claude statusline reads three keys from `.claude/runtime.json`:

- `"statusline"`: render mode — `full` (default), `compact`, `minimal`, or `none`.
  The default is one line, `◆ model (effort) ϟ✱  ◔ context%  ⧗ 5h quota% reset  ◷ weekly%  ⎇ branch ●changed ↑↓ #PR✓ ⊟  ± +added/-removed  ⏱ session  ↻ cache hit%`
  (`ϟ` fast mode, `✱` thinking, `#PR` with ✓ approved / ✗ changes requested, `⊟` inside a git worktree;
  each appears only when present), which drops cache, session time, changes, weekly, quota, then the
  branch as the terminal narrows. Quota comes only from the `rate_limits` Claude Code sends (Pro/Max,
  after a session's first API response); without it the quota segments are hidden. `full` adds
  agent and todo lines only while they exist, `compact` is the line alone, and `minimal`
  keeps model, context and branch.
- `statuslineColors`: set `false` to disable ANSI colors (`NO_COLOR` also wins).
- `statuslineLayout`: optional custom layout. Global shape
  `{ "lines": [["model", "context"], ["directory", "git"]] }` — each inner
  array is one output line; modes only slice the line count (minimal = first
  line, compact = first two, full = all). Valid section ids: `model`,
  `context`, `quota`, `directory`, `git`, `plan`, `cost`, `changes`. Unknown
  ids are ignored; an empty or invalid layout falls back to the default
  renderers, and leaving the key out keeps the default output unchanged. The
  `cost` section renders only when enabled here, billing mode is API, and cost
  data exists. Quota shows five-hour and weekly windows only while Claude Code
  sends `rate_limits`. The `usage` key is deprecated and has no effect.

## Core Skills

CafeKit ships many skills, but the main release surface is:

- `/cf:ask <question> [--repo|--web|--both|--brief|--deep]`: answer questions using repo evidence first, then external/current sources when local evidence is insufficient
- `/cf:scout <search-target>`: discover relevant files locally first, delegating only for permitted broad independent scopes
- `/cf:brainstorm <idea-or-problem>`: scout the repo, clarify exact requirements, compare approaches, and hand off to specs
- `/cf:research <decision>`: choose proportional depth and return traceable evidence for an uncertain technical decision
- `/cf:orca <orca-request>`: inside an Orca (onorca.dev) pane, route a request to read, wait on, or send to another agent pane, or spawn one into a worktree
- `/cf:specs <feature-description>`: create or resume a structured spec workflow
- `/cf:develop <feature-name>`: implement from approved spec artifacts
- `/cf:debug <issue>`: run adaptive-depth, diagnostic-only root-cause analysis with elimination and prevention-aware handoff
- `/cf:fix <issue>`: repair the diagnosed root cause with proportional depth; Quick/local stays direct, while Standard and Incident/deep bound the repair and use post-diagnosis research, brainstorm, or staged planning only when evidence leaves a real decision; each repair validates a current diagnosis or establishes it inline before editing and reports shared `PASS | PASS_WITH_WARNINGS | FAIL | BLOCKED` verdicts through verification, prevention, and side-effect gates
- `/cf:test [scope|--full]`: run verification and return a structured verdict
- `/cf:code-review [scope|--pending]`: adversarial review focused on correctness, regressions, and security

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

### Adaptive Brainstorm controls

Brainstorm stays proportional by default: Direct classification runs before any
analysis overlay, then non-direct work selects the smallest adequate Standard or
Deep depth. Controls are parsed only from the leading control segment. Combine
the single-use exact flags `--deep`, `--visual`, and `--advice` in any order;
an unknown or duplicate leading `--*` stops with usage and no action. `--` ends
controls, so literal flag content can start with `/cf:brainstorm -- --dry-run`.

`--deep` raises non-direct analysis depth only. `--visual` changes presentation
and falls back to text. `--advice` uses the advisory brainstormer only after a
material choice exists. External visual/adviser context is minimized and
redacted first; neither overlay writes, approves, persists, dispatches, or
completes work. Chat is the default output. A durable file needs explicit user
authority, and no Brainstorm output is live proof or Specs/Develop approval or
execution authority.

### Adaptive Research

Quick research gives a short decision with its source and limitations. Standard and Deep
research bind material claims to a URL or repository anchor, authority,
date/version, applicability, and `confirmed`, `inferred`, or `unresolved`
state. Research returns evidence and tradeoffs; it does not implement the
recommendation or guarantee correctness.

```text
/cf:research Compare current local-first search libraries for this repository
$cf-research Compare current local-first search libraries for this repository
```

Optional document skills are `docs`, `docx`, `pdf`, `pptx`, `xlsx`, and
`ai-multimodal`. Select them interactively or run:

```bash
npx @haposoft/cafekit --with-document-skills
```

Fresh non-interactive installs leave them out by default. Use
`--without-document-skills` to skip them or remove pristine CafeKit-owned
copies; user-modified files are preserved. Documentation validators, hooks,
and the `docs-keeper` agent remain part of the core runtime.

When installed, `cf:docs` consumes a post-task docs checkpoint from
Develop/Sync (`none | minor | major` — `none` reports only, `minor`/`major`
update only affected existing docs, and a checkpoint never invents a new
document), dispatches `docs-keeper` or parallel readers only through the
Delegation Gate, and keeps every reconstructed claim on the
`Observed | Inferred | Unknown` evidence taxonomy.

CafeKit uses rule-based skill routing guidance instead of an automatic prompt-scoring hook. See `.claude/rules/skill-workflow-routing.md`, `.claude/rules/skill-domain-routing.md`, or run:

```bash
node .claude/scripts/generate-skill-catalog.cjs --skills
```

Routing uses progressive disclosure: live catalog metadata selects a candidate,
the selected `SKILL.md` supplies its contract, and only relevant references are
loaded. Invoke an installed skill directly for explicit or obvious low-risk
work; compose a short chain only when classification or chaining is material. When a
capability or agent is absent, continue inline when safe or name the gap.
Hooks are not a skill router and never grant capability presence or authority. Source
and installed projections are verified; live-model adherence remains
`UNPROVEN`, not deterministic.

On Codex, invoke the transformed native skill names as `$cf-<name>` or browse
them with `/skills`. Explicit custom-agent delegation uses snake_case agent
names and `fork_turns: "none"`.

## Quick Start

Claude Code:

```bash
/cf:ask "Which files define the current CafeKit install/runtime behavior?" --repo
/cf:scout "Find the runtime entrypoints for skill installation"
/cf:brainstorm Explore approaches for a Google Meet transcript extension
/cf:research Compare current transcript storage options for this repository
/cf:specs Build a Google Meet transcript extension with AI summaries
/cf:develop meet-transcript-mvp
/cf:test meet-transcript-mvp --full
/cf:code-review meet-transcript-mvp --pending
```

Codex CLI:

```text
$cf-ask "Which files define the current CafeKit runtime?" --repo
$cf-scout "Find the runtime entrypoints for skill installation"
$cf-brainstorm Explore approaches for a Google Meet transcript extension
$cf-research Compare current transcript storage options for this repository
$cf-specs Build a Google Meet transcript extension with AI summaries
$cf-develop meet-transcript-mvp
$cf-test meet-transcript-mvp --full
$cf-code-review meet-transcript-mvp --pending
```

Reconstruct as-is docs from a legacy codebase:

```bash
/cf:docs --reconstruct apps/legacy-admin
```

The reconstruct bundle includes as-is markdown/JSON evidence and a self-contained `overview.html` review dashboard before the approved docs are handed to `/cf:specs`.

## Codex hook safety

Codex project hooks cover session/prompt/tool/subagent/stop lifecycle events,
spec and task guardrails, per-session state, and privacy blocking. Sensitive
access approval is one-time and bound to the session, tool, and exact canonical
path set. Hooks are guardrails rather than a complete security boundary:
hosted or specialized tools may not enter the local hook path.

## Spec Output

New process-first Specs packets are stored under:

```text
specs/<feature-name>/
├── plan.md
├── task-01-<slug>.md
└── task-NN-<slug>.md
```

The process-first workflow has three human decision gates. `cf:specs` opens
GATE-SCOPE to fix scope before authoring and GATE-REVIEW to resolve adversarial findings, then
stops. A later explicit `cf:develop` invocation executes the tasks and
presents GATE-DONE for closeout only after real execution proof. Each task has one
`Status:` field and keeps its canonical `## Receipt` inline, including the
exact Verification Plan command, `Exit: 0`, `Verification: PASS`,
runtime-derived Base and Head, and current command output.

## Development

Run package self-tests:

```bash
npm test
```

## License

MIT
