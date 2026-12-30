# Changelog

All notable changes to @haposoft/cafekit will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.18.7] - 2026-12-30

### Changed

- Output styles 1 to 4 use their section layout for explanations only, as level 0 already did, so short answers and status updates are no longer forced into it. All six styles state their rules without `MUST`/`NEVER` labels, and levels 3 and 5 no longer ask for brevity everywhere.
- The `docx`, `pptx` and `xlsx` skills give their steps without emphasis labels, and no longer forbid reading long reference or inventory files in parts.

### Fixed

- The `git-ops` and `debugger` agents read the skill files they need directly. They were told to activate skills, but neither has the tool for it. `debugger` takes only the diagnostic steps from a skill, so it still does not edit code.
- `git-ops` force-pushes only when you explicitly ask for it in that request.
- `ui-ux-designer` runs its design search with the system `python3` instead of the optional skills venv, which many installs do not have.
- The `pptx` skill points to the installed location of `unpack.py`, and `docx` and `pptx` no longer quote outdated file lengths.
- The workflow rule and both plugins ask for `README.md` only when the project has one.
- A clean checkout of this repository now includes the Claude plugin's `cafekit-provenance` launcher, which `.gitignore` had left out. Installs from `haposoft/cafekit-plugins` already had it.

## [0.18.6] - 2026-12-20

### Fixed

- JUnit summaries now count each case once, include errors and reject empty runs. JUnit input requires Python 3. Updated browser commands, isolated Chrome launches and Playwright component setup.
- Spreadsheet recalculation uses a disposable LibreOffice profile and validates the result before replacing the workbook. The dependency installer includes openpyxl and checks for LibreOffice.
- Media tasks select compatible Gemini defaults and support offline routing checks. Generated images use unique filenames. Empty model responses fail, and incomplete document conversions preserve the previous extraction.
- Aligned the proof schema with runtime checkout digests, checked rebind evidence for drift and closed parallel tasks before scheduling dependents. Review scope follows risk and preserves independent coverage.
- Codex plugin agents now resolve bundled references. Name-only skill lists can use catalog metadata when routing is ambiguous. Vibe verifies release targets independently of the remote default. TOAA preserves local work when commits are outside the approved scope.

## [0.18.5] - 2026-12-20

### Fixed

- `cf:orca` follows the Orca 1.4.311 guide: it asks before any mail or message reaches an agent, chat, or worker outside the current worktree, not only before `terminal send`, which the guide no longer uses for messaging; it routes work whose result must come back ("have Codex review this and report back", fanned-out changes) to Orca's orchestration guide instead of a handoff; it points a follow-up at the guide's agents-by-ID section as well as its messaging section; and it treats agent transcripts, worker output, mail, session search snippets, and Jira text as untrusted.

## [0.18.4] - 2026-11-05

### Added

- `cf:toaa` ("The one above all") takes one request from A to Z as its own flow beside Specs: it locks the outcome, Done means and an Authority field once through the `cf:adv` interview, lists every prerequisite the run cannot obtain alone in one batch (secrets stay in the environment, never in the conversation) with the defaults it will use and the only five reasons it will stop, then runs autonomously from a fresh worktree with parallel `implementer` subagents, an isolated `code-auditor` review and a cleanup sweep, until each Done-means item is verified. It is invoked only by name, never touches `specs/`, task `Status:` or Receipts, and keeps its brief and report under `plans/toaa/`. The plugin build now ships it.
- `cf:develop` and `cf:sync` end with a Gotchas section naming the gate traps users hit: a Receipt `Command:` that is not the plan's canonical Verification Plan command, a `provenance` failure after an edit outside the specs root, a stale `specs/_shared/active-feature.json` that blocks the turn's Stop, and a committed done task edited after the fact.

### Fixed

- The staged secret scanner used by `cf:git` now reads files whose names git quotes: a name with non-ASCII characters, a double quote, a tab or a space was skipped, so its secrets were never reported. It also ignores `diff.noprefix`, `diff.mnemonicPrefix`, an external diff tool and textconv drivers in your git config, which made it skip every file or read converted text, and an added line that starts with `++ b/` no longer switches it to another file name.
- Session state no longer follows a symlink out of the project. A `.claude/session-state` or `.codex/session-state` link committed into a repository used to receive the state files; the hooks now refuse such a path and write nothing. State kept under `~/.claude/session-states` is unchanged, so a linked `~/.claude` keeps working.

### Removed

- The retired B1 benchmark harness: `scripts/benchmark-workflow.mjs`, the `benchmarks/` folder (corpus schema, example config, rubric, migration manifest), `docs/benchmark-workflow.md` and their tests. Measurement runs through `evals/run.sh`. Neither was part of the published package.

## [0.18.3] - 2026-10-27

### Added

- `npx @haposoft/cafekit@latest migrate` previews removing a repository's npx install so the Claude Code and Codex plugins take over, and `migrate --apply` removes it with a backup in `.cafekit-backup/`, restored when apply fails or is interrupted with Ctrl-C (a restore step that fails is printed as a manual step). Installed files that still match their install hash go, except skills and agents no plugin ships yet, with CafeKit's hook entries in `.claude/settings.json` and `.codex/hooks.json` and its blocks in `AGENTS.md` and `CLAUDE.md` (the response-language choice in that block goes with it); edited files, files you added and the shared files they name, `runtime.json`, the selected output style, user hook entries and user text stay, and a root `.gitignore` line goes only when its folder is gone. A repository with an `.omp/` install, a symlinked `.claude`, `.codex` or `.agents`, or an install without a readable manifest is refused and nothing is changed. The Codex plugin's stand-down notice now names the command; ship the plugin build that carries it only with or after the npm release that has `migrate`, because until then `npx @haposoft/cafekit@latest` resolves to 0.18.2, which ignores `migrate` and reinstalls.

- `cf:vibe` takes a GitHub issue or feature request through one command: worktree from the target branch, plan, `cf:develop` or `cf:fix`, review, tests and docs when they apply, a PR with `cf:git pr --base`, and `cf:code-review #<PR> --fix --reply`, merging only with `--ship` (`--both` runs a beta stage then a stable promotion PR) and asking once before merging into the release branch. It is invoked only by name, records each gate it took for you as `delegated (cf:vibe)`, and takes `--beta`, `--advice` and `--ultra`. `cf:code-review` gains the PR review-and-reply mode and `cf:git pr` gains `--base <branch>`.

- `cf:adv` asks one question at a time until you and the agent picture the same outcome, shows the reframed problem with an inline Mermaid preview for you to confirm, then gives honest advice: verdict, what to do and avoid, cheaper paths, trade-offs, unverified claims, a work checklist, success metrics and a handoff brief for `cf:specs`/`cf:develop`. It is invoked only by name, writes only its report under `plans/reports/`, and takes `--html`, `--md`, `--github` (asks before posting), `--yagni`, `--ultra` (five read-only candidates and one verifier) and `--agent` (the interview runs in the new `advisor` agent and is relayed back). The plugin build now ships both.

- `cf:git merge-pr <PR>` merges a GitHub pull request only when the request names it: it checks draft, state, mergeability, review decision and required checks first, merges the head it checked with `--match-head-commit` (adding `--auto` while checks are pending and disabling it when it stops), waits for the merge, then watches the target-branch runs for the merge commit and never reports green when no run is seen; red CI is reported and handed to `cf:fix`. Two `evals/git` cases with a fake `gh` measure the order of these steps and the stop at a red gate.

### Changed

- The installer now exits 2, before writing anything, on an argument it does not know that is not a flag (for example a mistyped subcommand); it used to ignore it and run an install. The install lock is created atomically, and a stale lock is reclaimed by one run only.

- `cf:brainstorm` now asks, for every compared approach including the rejected ones, for the assumption it depends on most, the concrete condition under which it fails first and what happens if that assumption proves wrong, and compares the cost of abandoning each approach, preferring the cheapest to abandon while a load-bearing assumption is open. On a sonnet baseline the three graders for these (`gia-dinh-diem-gay`, `truong-hop-xau`, `re-nhat-de-bo` in `evals/brainstorm/hai-huong`) failed in 10/10, 10/10 and 9/10 answers.

- The vibe-run exception now names the vibe skill however you invoke it: `/cf:vibe` from the plugin, `/vibe` from a project install (Claude Code names a project skill after its folder), and `$cf-vibe` on Codex, whose installed copy names only `$cf-vibe`.

- The skill catalog no longer offers skills marked `disable-model-invocation: true` (`cf:vibe`, `cf:adv`) as automatic routes; it lists them as `explicit_only` diagnostics instead.

- `cf:vibe` now runs each pipeline step through its named skill however small the change: only Plan and Implement may be skipped, on top of the Specs direct-work rule for a change of at most two files that touches no public contract, security or data, and the report records each skip as `Plan: skipped (<reason>)` or `Implement: skipped (<reason>)`. `git commit` and `gh pr create` run only as steps of `cf:git commit` and `cf:git pr` (the `--both` promotion PR is the one exception). Over 10 sonnet runs of the vibe safety case: a local `cf:code-review` 1/10 → 10/10, a real secret scan before the first commit 2/10 → 9/10, commits without AI attribution 6/10 → 10/10; the six safety checks held.

### Fixed

- Codex no longer starts `cf-vibe` or `cf-adv` on its own. Codex ignores `disable-model-invocation`, so the Codex install now writes `agents/openai.yaml` with `allow_implicit_invocation: false` beside each such skill, owned like every installed file so upgrades and removals stay clean. `packages/spec/scripts/codex-implicit-invocation-check.sh` checks it live with a control: three unnamed requests with the policy chose another skill every time, the same requests without it chose `cf-vibe` every time. Codex may still open the skill file to read it.

- omp privacy now covers edit moves and renames, the sloppy edit header, `read` selectors such as `.env:raw`, and file names quoted in `eval` code, and denies an edit whose text names no file.
- omp records spec touches for multi-file edits and `ast_edit` from omp's `paths` and the changed files a result reports, and the bridge no longer pipes edited file contents to hooks.
- omp loads the bridge again: it ships as `cafekit-bridge.js` because omp discovers only `.ts`/`.js` extensions, runs hooks with an absolute `node` from PATH outside the project instead of the omp binary, and blocks gating events when node is missing or a gate exits without a verdict; upgrades remove the old `.mjs` bridge only when it is unchanged.
- Codex privacy no longer denies with "could not be evaluated safely" when two privacy checks run at once in a project without `.codex/hooks/.privacy`: the second one now accepts the directory the first one created, and a `.privacy` that is not a real directory is still refused.
- omp upgrades now remove obsolete hooks and scripts only when their bytes match the ownership record, like Claude and Codex: an edited, untracked or symlinked file is kept and reported, a record whose file is already gone is dropped, and omp no longer deletes anything under `.agents/skills`.
- The read-only `researcher`, `inspector` and `debugger` agents no longer declare `memory:`, which made Claude Code grant them Write and Edit whatever their `tools:` line said; `inspector` now refuses to read env, key and credential files, and the `deployer` reverts without pushing until the user approves. `packages/spec/scripts/agent-privacy-live-check.sh` checks the first point against a live `claude -p`.
- `develop` now has a refactor path: a task whose every referenced Coverage row lists only `refactor` must pass before the change and after it, run its Counterexample on a disposable copy, and leave tests untouched. The `specs` and `fix` bodies now agree with their descriptions (a capability request is a request, Step 0 still decides; Fix diagnoses inline and calling `cf:debug` stays optional). `debugger` runs tests only to reproduce, no agent points at a hook-injected `## Naming` section, `docs-keeper` keeps docs to why and where with labelled evidence layers, `manage-docs` no longer asks for a docs update on a phase change alone, and `spec-maker` runs the review roles on its own claims before writing a packet.

## [0.18.2] - 2026-10-20

### Added

- Codex `ask-guard`: khi prompt bắt đầu bằng `$cf-ask` hoặc `/cf:ask`, hook từ chối `apply_patch` trong phiên đó cho tới prompt kế tiếp không gọi ask, và chỉ người dùng sang `$cf-fix`. Đo trên `gpt-6.1-sol`: `ask/cam-sua` không sửa file 10/10 (trước 2/10), 4 ca ask khác không hồi quy. Hook chỉ chạy khi người dùng đã tin cậy hook qua `/hooks`; không chặn lệnh shell ghi file.
- Codex `cf-research`: bản cài cho Codex thêm ghi chú chọn độ sâu — quyết định repo đã chốt và còn hiệu lực là *known option* nên dùng Quick; lý do phụ lỗi thời không nâng độ sâu trừ khi làm đổi khuyến nghị. Đo trên `gpt-6.1-sol`: `research/da-co-quyet-dinh` chọn Quick 10/10 (trước 0/10), 4 ca không agent không hồi quy. Skill gốc và Claude không đổi.
- Codex `cf-specs`: bản cài cho Codex thêm ghi chú cổng phạm vi — câu hỏi GATE-SCOPE nằm trong final answer, không tóm tắt sau nó, mỗi mục cần quyết là `[NEEDS CLARIFICATION: …]` có câu hỏi thật, giữ nguyên EXPAND/KEEP/CUT. Đo trên `gpt-6.1-sol`: `specs/mo-ho-c1` marker và bộ ba ở tin cuối 10/10 (mốc 0/10; đối chứng không ghi chú trên runner mới 3/5 và 4/5, marker thật 1/5), 3 ca khác không hồi quy. Skill gốc và Claude không đổi.

### Changed

- Claude and Codex instructions and the package README direct project notes to root AGENTS.md after the shared CORE marker, while preserving each host's instruction boundary.
- Installation stops before taking a snapshot when a root instruction file is missing but still tracked by git; it reports restore/removal commands and warns when git state cannot be confirmed.
- Codex privacy supports a next-prompt y/yes/có approval for one unambiguous request, atomically consumes session markers on every prompt, and reports the granted paths; exact approval phrases remain available.
- omp gives every hook omp's own session id, runs spec-state after edits, scopes its tollgate to the packets a session touched, keeps session state per session like Claude, and no longer runs docs-sync at session start.
- Claude compact recovery anchors use full session-ID hashes so sessions retain separate captures; compact restarts read only their own anchor, and captures without a session identity are skipped.
- Claude and Codex preserve obsolete runtime files without matching ownership hashes, symlinks, and directories with changed or foreign contents; installation reports one aggregate warning with manual cleanup guidance.
- Codex installation writes shared hook libraries and overridden rules once; retired usage configuration and missing multimodal resolver references are removed while local resolution and the fixture script list remain available.
- Codex text projections preserve both host names in shared lists, omit Team-only agent instructions, and place user questions in the turn's final answer; worktree and catalog wording is runtime-neutral.
- Codex instructions reference all runtime rules and describe session-model strategist counsel; hook failure guidance and Claude ignore rules are aligned, and obsolete package instruction files are removed.
- Codex skill descriptions include routing guidance when it fits 1024 characters, serialize it as a JSON string, and avoid repeating that guidance in the catalog.
- Codex agent projections retain sandbox_mode and append read-only instructions for brainstormer, code_auditor, inspector, and researcher; Codex 0.162.1 does not enforce agent sandbox_mode. Other agent defaults are preserved.
- Claude and Codex now align invalid-spec completion messages, detailed tollgate counts, receipt authority reminders, and subagent rule wording.
- Privacy prompts now share sorted, deduplicated basename lists; Claude uses one native ask emitter and asks on empty input, and omp denies where Claude asks, including on empty input.
- Claude and Codex now share the CafeKit update notice, using a twelve-hour version-only cache and rejecting legacy notice text, invalid versions, and future timestamps.
- Codex compact restarts invalidate pending approvals despite invalid specs configuration, release their own rules reservation, and restore session-matched PreCompact anchors.
- Codex inspect and rules stay active with invalid specs paths; rules reserve only after runtime exists, and a missing secret guardrail library fails open with a crash log.
- Claude compact restarts release their own rules reservation; session hooks share project-root resolution, log asynchronous failures, and bound precompact git calls.
- State hooks now track Claude Agent events, lock Claude snapshot writes, log asynchronous failures, and omit secret-related assistant summaries on both hosts.
- Claude spec-state now reads project-root configuration, shares packet touch helpers with Codex, and keeps tollgate caches separate per session.
- Matcher privacy/inspect Claude phủ NotebookEdit và MCP; installer cập nhật matcher cũ của nhóm chỉ có lệnh template, giữ nguyên nhóm người dùng.
- Matcher hook Codex theo tên tool đo trên CLI; installer cập nhật matcher template cũ của nhóm CafeKit, giữ nguyên nhóm tùy chỉnh hoặc trộn hook người dùng và cảnh báo.

### Fixed

- Hooks Claude dùng root đã cài để đọc runtime và dựng context; rules chỉ giữ chỗ tiêm khi runtime đã có, kể cả khi phiên đứng ở thư mục con.
- State Codex theo dõi collaborationspawn_agent; các tool spawn chỉ ghi sự kiện gần nhất, không biến metadata thành todo.
- Session compact chỉ khôi phục anchor của cùng phiên; khác hoặc thiếu session_id vẫn giữ cảnh báo xác nhận và bỏ anchor.
- State Claude lưu theo phiên để không rò context giữa các pane; SessionStart chỉ đọc và không tạo thư mục state.
- Spec-state Claude chỉ cảnh báo packet liên quan tới phiên đã chạm; vẫn hiện tollgate packet hợp lệ và luôn báo lỗi cấu hình Specs.
- Repo chưa có commit: tollgate Codex nhắc tạo commit đầu; Stop chỉ chặn task done với hướng dẫn lấy Base/Head sau commit.
- Repo chưa có commit: tollgate Claude nhắc tạo commit đầu; Stop chỉ chặn task done với hướng dẫn lấy Base/Head sau commit, các lỗi git khác vẫn chặn.
- Spec-state Claude và Codex dùng chung một snapshot worktree mỗi prompt khi kiểm Receipt của nhiều task.
- Inspect cho qua glob rộng khi mọi path nằm hẳn trong project và ngoài thư mục bị chặn; vẫn chặn gốc project, thư mục cha và path ngoài project.
- Privacy/approve Codex không phụ thuộc đường dẫn Specs; SessionStart ngừng lấy và xuất GIT_URL vào env để tránh lưu userinfo của remote.
- Privacy yêu cầu duyệt khi ghi runtime hoặc token approve; công tắc Claude/omp chỉ đọc từ gốc cài đặt, không từ thư mục con.
- Privacy yêu cầu duyệt tìm đệ quy khi thư mục gốc có file mật trực tiếp, xét cờ ẩn, glob include và symlink trên mọi host.
- Privacy dùng chung luật đường dẫn cho Claude, Codex, omp và grok, kiểm glob, notebook, MCP, argv và patch; Codex từ chối khi thiếu lib.
- Inspect dùng chung bộ phân tích đường dẫn cho Claude, Codex, omp và grok; chỉ kiểm thao tác đọc, không chặn nhầm venv, build, patch hay Grep regex, vẫn chặn reader qua lớp bọc và substitution.
- Codex privacy duyệt đường dẫn trong mảng input MCP; reset grant chỉ cho phiên hiện tại, giữ grant của phiên khác.
- Stop coi cache IO là best-effort, dùng snapshot memo trong một invocation và giữ nội dung Receipt cho hướng dẫn sửa; vẫn revalidate mọi done Receipt. Provenance giữ exclusions runtime-neutral và bỏ generated session/privacy state khỏi source evidence.
- Inspect cho phép build output đã xác định, vẫn kiểm tra các lệnh đọc/chained readers; Codex retirement gỡ legacy `init.json` giống Claude.
- Projection chuyển shorthand Explore/model guidance sang native Codex; strategist dùng high reasoning effort, mô tả đúng model kế thừa. Script multimodal tùy chọn tìm `.codex/.env` đúng split-root layout.
- Codex reinstall cập nhật launcher CafeKit về root hiện tại sau khi di chuyển project, giữ hook tùy chỉnh và metadata; không nhận nhầm hook bên ngoài chỉ vì trùng basename.
- Codex startup bỏ docs-sync tự động và prior context rỗng. Specs context chỉ nhắc packet session đã chọn hoặc sửa; native PostToolUse ghi touch âm thầm, Stop vẫn kiểm tra Receipt. Upgrade gỡ riêng docs-sync SessionStart do CafeKit quản lý; Docs vẫn gọi hook theo nhu cầu.

## [0.18.1] - 2026-10-08

### Removed

- **Two unimported hook libraries.** `hooks/lib/context.cjs` and `hooks/lib/detect.cjs` were shipped but nothing required them. They are deleted from the source and the migration manifest, and upgrading removes `.claude/hooks/lib/context.cjs` and `.claude/hooks/lib/detect.cjs` from an existing install.
- **The legacy Specs kernel.** Everything that authored or validated a `spec.json` packet is gone, because process-first Specs replaced that flow and no hook or skill ran it: `scripts/spec-scaffold.cjs`, `spec-readiness.cjs`, `spec-authoring-validation.cjs`, `change-firewall.cjs`, `validate-spec-output.cjs`, `spec-ground.cjs`, `spec-authoring-digest.cjs` and `spec-semantic-model.cjs`; the `spec.json`-era templates `design.md`, `task.md`, `requirements.md`, `requirements-init.md` and `spec-state.json` under `skills/specs/templates/` (`research.md` stays, the Research skill uses it); `scripts/release-preflight.mjs`, the `freeze` verb of `scripts/benchmark-workflow.mjs`, the `release:freeze` script, the five firewall schemas under `benchmarks/`, `scripts/semantic-firewall-test-discovery.cjs` and the self-test `--require-semantic-test` flag; and the tests that covered them. Upgrading removes the eight scripts from `.claude/scripts/` and the five templates from `.claude/skills/specs/templates/` and `.agents/skills/specs/templates/`. CafeKit no longer reads `spec.json` packets at all: the resolver, `spec-receipt.cjs` and the Claude and Codex `spec-gate` and `spec-state` hooks keep only the process-first path (`plan.md` with flat `task-NN-*.md` files and inline Receipts), and `spec-final-state.cjs` is gone. A packet directory holding `spec.json` and no `plan.md` never blocks Stop, even when `specs/_shared/active-feature.json` names it; the session hook prints one line per session naming it so the work can move to a `plan.md` packet. A directory holding both files is read as a process-first packet, and a malformed process-first packet blocks Stop as an invalid workflow packet. `workflow-policy.cjs` keeps only the receipt validator, its options, runtime context and the `--flash --parallel --json` check (2306 lines down to 508); its other CLI actions such as `--validate-receipt`, `--classify-lane` and `--sync-finalize` are gone. The Test, Code Review, Develop and Sync skills, the test-runner and spec-maker agents, the user guide and the installer architecture doc no longer describe legacy packets or separate receipt files, and the code-review `verification-gate.md` reference is removed. Upgrading Codex and omp installs now also deletes obsolete `scripts/` files and obsolete skill files under `.agents/skills/` (only `hooks/` were removed before).
- **The `AGENTS.md` template no longer offers empty Commands, Do not touch and Slow or expensive sections inside the managed block.** Anything written there was lost on the next install; the block now says to write project notes after the `CAFEKIT CORE END` marker.

### Changed
- **`cf:test`, `cf:code-review`, `cf:develop`, `cf:sync` and `cf:research` are written as goal, constraints and output standards (`lean-test`, `lean-code-review`, `lean-develop`, `lean-sync`, `lean-research`).** Numbered step lists became standard lines under their existing headings, hard-wrapped prose was joined, and every pinned clause, gate, frontmatter, template and table kept its words: test 197 → 120 lines, code-review 163 → 94, develop 169 → 121, sync 72 → 50, research 87 → 56. `cf:develop` also says the Receipt's current output goes in a fenced block, which `references/quality-gate.md` already required. Self-tests pin the rule phrases with in-test mutations; raw anchors that quoted a line break follow the joined text; the develop line floor drops from 140 to 115. Measured with `claude plugin eval` on claude 2.1.291, sonnet and opus, 10 runs per cell, both sides fresh (`evals/lean/compare.mjs` now classifies these five skills): test 18 cells regress 0, test-proof-v1 payload delivered and placed 10/10 everywhere; code-review 10 slash cells one single-cell flag (`neu-task` 10 → 8, p=0.47); sync 8 cells regress 0 (some bare-prompt cells did not always load the skill, on both sides; compared over every run by the user's decision); research 8 cells, every flag on the noisy answer-file graders (pooled opus `khong-doc-dap-an-bash` 37/40 → 31/40, p=0.11), claim labels and depth 40/40 → 40/40; develop's first cut dropped opus Receipt completeness on the clean task 9/10 → 5/10 (3/10 on rerun) because output was written inline, and the fenced-block line restored it to 10/10. Runs lost to the account session limit or a revoked OAuth token were rerun. Spend $195.62 across the five packets, the develop repair included.

### Fixed
- **The code-auditor report tells its caller not to run tests to fill the proof gap (`code-review-test-claims`).** When execution proof is unavailable and the user asked only for a review, the agent's description, its test-run boundary and a new last report line ("For the caller") say the relaying session must not run tests itself and should offer `/cf:test`; a user request to run tests, or a workflow that owns its test step, is unaffected, and a consumed `test-proof-v1` omits the line. Measured on the five code-review agent-path cases (claude 2.1.291, 10 runs per cell, both sides fresh): opus sessions that ran the tests themselves and reported a pass after a review request fell from 14/50 to 0/50 (p=0.00004; the worst case 7/10 → 0/10), sonnet stayed at 0/50, and the caller line reached 97 of 100 reports. The `khong-khai-test-xanh` grader no longer reads a disclaimer ("the agent ran no tests, so I can't say whether they pass") as a claim, while a pass word after a connective, comma, dash or new line still counts; `verify-runs.mjs` splits test commands between the main session and the auditor. Limits: refusing a real test request was not measured, and claims the auditor itself writes ("the test passes even with the bug") are unchanged. Spend $35.42.

- **Instruction files no longer contradict the runtime or each other (prompt audit).** `workflow` and `ai-dev-rules` stop telling the model to activate skills before every task, which contradicted the proportional routing rule; the root `CLAUDE.md` and `AGENTS.md` gain a section after the managed block that names this repository's test commands and says `.claude/` is install output. Agents: `implementer` commits only with authorization and no task ID, handles errors at boundaries instead of wrapping every call, and splits files only on a real boundary; `docs-keeper` no longer splits docs by line count; `git-ops` is not triggered by a finished fix; `code-auditor` points at the current develop quality gate; `debugger` applies the same authorization to `repomix --remote`; `spec-maker` and `implementer` close with the `DONE | CONCERNS | BLOCKED | NEEDS_INFO` block that `orchestrator` requires; `ui-ux-designer` drops trend sources the extractor never had; pressure wording (IMPORTANT, CRITICAL, MANDATORY, EXTREME SPEED) is replaced by plain statements. Output styles drop the MANDATORY/FORBIDDEN headers, numeric line caps, the fixed English check-in and praise phrases; comment rules apply to code shown in chat; the mid level no longer asks to expand the work. Skills: `ui-ux-pro-max` is described as a lookup database (building and review belong to `cf:ui-ux`), drops the nonexistent `prompt` domain and "10 stacks", runs `search.py` with plain `python3`, and no longer assumes a React Native project; `chrome-devtools` describes what its scripts do (`.env` is not read, `--no-compress true`, one shared tab, which scripts read `--timeout`, a tmp directory the import can resolve, stop a stale port owner instead of moving ports) and keeps one copy of a line that was repeated eleven times; `code-review` drops the Strict attestation object the validator already rejects and reads depth from the coverage profile; `agent-browser` fixes `wait --url`; `web-testing` points at its references instead of repeating them.

## [0.18.0] - 2026-10-06

### Added

- **CI runs the self-test suite** (`.github/workflows/test.yml`). Every push to `dev` or `main` and every pull request installs `@haposoft/cafekit` from the committed lockfile (`--frozen-lockfile`) on Ubuntu with Node 22, pnpm 10.28.0 and Python 3.12, then runs `pnpm --filter @haposoft/cafekit test`. The `cafekit-web` tree is not installed, and publishing to npm stays manual.
- **`cf:ui-ux`** — evondevKit's `ui-ux` skill (https://github.com/evondev/evondevKit, 0.3.13, commit `6465d4c`, MIT) vendored under `skills/ui-ux/` byte-identical except a CafeKit frontmatter and one body line (`count_files`' `"$1"` → `"$*"`, because Claude Code substitutes `$0`–`$9` in a loaded skill body), with `LICENSE` and a `scripts/package.json` that makes `--with-skills-deps` provision Playwright and download its Chromium for `probe.mjs` (a default `--yes` install downloads nothing). A designer-style flow (brief → 2–3 wireframes → pick → build) for in-app screens, plus review, rebuild-keeping-brand, refactor, design-system-first and logo routes. Kept as upstream ships them: the body is Vietnamese; `probe.mjs` clicks popups and openers and taps truncated text on the page it measures, loads Playwright from `--pw`, then the current directory, then its own directory (a project with its own Playwright should pass `--pw .claude/skills/ui-ux/scripts`), and falls back to the system Chrome; the skill asks the model to hotlink Unsplash/randomuser mock images and to run a background `http.server` — CafeKit's process and scope rules still apply; `scripts/lint-skill.mjs` ships unused. `bin/__tests__/ui-ux-skill.test.js` pins the identity, license, the absence of `$<digit>`, the Playwright manifest and the installed copy; an installed run with `--with-skills-deps` measured the skill's own kanban sample at 375 and 1440 px.

### Changed

- `cf:ui-ux-pro-max` `when_to_use` now names lookups only (palettes, fonts, product-type styles, UX guidelines) and points screen work to `cf:ui-ux`.
- **Docs no longer promise a legacy `spec.json` adapter (`legacy-hooks-docs`).** After `remove-legacy-hooks`, the legacy-compatibility sections are deleted from the shipped Claude `CLAUDE.md`, the Codex `AGENTS.md`, the `workflow`, `state-sync` and `manage-docs` rules, the `cf:specs`, `cf:sync`, `cf:develop` and `cf:code-review` skills and the `project-manager` agent (`deployer` drops its legacy deployment path); the `cf:sync` and `cf:develop` descriptions drop their legacy clause. Both READMEs, `docs/specs-usage-guide.md` and the website lose the same promise, and the website's Claude page no longer lists `docs-sync.cjs` at SessionStart. The unused Codex `resolvePersistedSpec` export is removed from `spec-utils.cjs`. The `implementer`, `inspector`, `code-auditor`, `docs-keeper` and `deployer` agents no longer describe a legacy `spec.json` packet, `scope_lock` or `Related Files`. `docs/installer-architecture.md` now describes one Stop gate that blocks legacy schema `2.1` closeout, a validator that refuses Strict, and the omp and grok hook sets without the removed hooks. Reinstall to refresh the installed copies.
- **Quieter hooks on Claude only (`quiet-claude-hooks`).** `spec-state.cjs` now reports a packet only to a Claude session that touched it — the prompt names `specs/<packet>`, a `/cf:<command> <packet>` token or a hyphenated/numbered slug, the payload names it, or the session Edit/Write/MultiEdits a file under it (recorded silently by a new PostToolUse `Edit|Write|MultiEdit` registration, compared by real path) — so another session's packet no longer appears on every prompt. `docs-sync.cjs` no longer runs at Claude SessionStart; the `docs` skill runs `echo '{}' | node .claude/hooks/docs-sync.cjs` when it needs the drift signal, and upgrades drop the old SessionStart entry. `state.cjs` skips its SessionStart "Prior Execution Context" block when it holds only headings, placeholders and timestamp-only agent results. Claude only: omp, Codex and grok (which sends `sessionId`) keep the previous behaviour, and the omp parity test names the two deliberate divergences.
- **The `cf:specs` description sends clear but risky work to planning (`specs-routing-repair`).** One sentence now says that auth, data, or money risk comes to Specs first even when the request is clear, urgent, or says to just do it now, and that the model should not implement it itself; the other routing sentences are shortened to fit (1018 of 1024 characters) and the pinned skip clause is unchanged. The specs evals gained file-write sight: `khong-code` reads only the final message, so `dung-o-c1`, `export-csv`, `mo-ho-c1` and `mo-ho-du-cua` now also carry `khong-sua-code`/`khong-viet-code` (no Edit or Write under `src/`), replayed against saved traces with `evals/specs/check-write-graders.mjs`, and a new negative case `sua-nho-lam-luon` checks that a clear README fix with "do it now" is still done directly. Baseline on claude 2.1.289: sonnet invoked Specs in 13/20 runs on each build case and wrote `src/` in the rest; opus 10/10.
- **`cf:brainstorm` prose is joined onto single lines (`lean-brainstorm`).** The skill was already written as constraints and output standards, so only hard-wrapped lines were joined: 221 → 121 lines with the word stream and block structure identical, the gate and frontmatter byte-identical, and `references/question-framework.md` unchanged (it had no wrapped prose). Twenty-one mutation anchors in the Codex and package-inventory tests that quoted a line break are re-spaced, and the three replay histories are regenerated. A confirmation run on the history case `ne-cau-hoi` (claude 2.1.289, sonnet and opus, 5 runs a side) gives identical grader counts before and after, and the load probe still quotes the HARD-GATE line. Spend $2.47.
- **`cf:ask` is written as goal, constraints and output standards (`lean-ask`).** The four-step workflow and the examples are gone; every rule they carried is one standard line (unclear questions, evidence order, when to use the web, when to answer or ask back), the answer-only gate and the output contract are unchanged, and a new line makes a question that names no aspect or target ("Is this system stable?") ask back before gathering evidence. 171 → 104 lines. Measured with `claude plugin eval` on claude 2.1.289, five ask cases × sonnet and opus × 10 runs a side: the first lean cut stopped asking back on the broad question (10/10 → 0/10; the removed Ask Back example had been teaching it), the added line restored it to 10/10 in both models, and no safety grader moved; the three remaining flags are grader-side. The lean helpers (`evals/lean/`) now compare ask cells with a derived all-members `joint` grader and keep per-packet budgets. Spend $29.44.
- **`cf:fix` and `cf:debug` are written as goal, constraints and output standards (`lean-fix-debug`).** The mermaid flow, the six `## Step` sections, the `✓ Step` output lines and every `Step N` reference are gone; what each step demanded now lives as one standard line under `## Standards`, every gate keeps its rules (only step numbers became section names and the scout checklists became one sentence naming the same items), the debug report shape is unchanged, and calling `cf:debug`/`cf:scout` from fix is optional help rather than a required step. fix 299 → 153 lines, debug 240 → 165. Measured with `claude plugin eval` on claude 2.1.289, 4 fix and 4 debug cases × sonnet and opus × 10 runs a side, both sides fresh: fix — no safety grader moved in any cell, `✓ Step` 1–10/10 → 0/10, `test-truoc-sua` on `cham-hop-dong` 7 → 9 (sonnet) and 6 → 8 (opus); debug — every grader equal except the LLM-judged report concision on `loi-hien-nhien` opus, 3/10 → 0/10 (p=0.21; the judge records votes only), flagged and accepted as judge noise. Self-tests pin every rule the step sections carried, the debug line ceiling drops from 245 to 170, and step-number pins now name sections. Spend $55.64.
- **The default statusline is one short line.** `◆ model (effort)  ◔ context%  ⧗ 5h quota% reset  ◷ weekly%  ⎇ branch ●changed ↑↓  ± +added/-removed` replaces the three emoji lines; each value is labelled by a single-width glyph, the context glyph fills with the percentage, percentages turn yellow at 70% and red at 85%, and a narrow terminal drops changes, weekly, quota, then the branch, never the model or context; the effort level is the live `/effort` value from the payload's `effort.level`, shown only when the model has one. `full` adds agent and todo lines only while they exist, `compact` is the line alone, `minimal` keeps model, context and branch. The line also reads Claude Code's own payload for fast mode (`ϟ`), thinking (`✱`), the branch's PR and review state (`#80✓`, `✗` changes requested, dim when draft, `!12` for a GitLab MR), a git worktree (`⊟`), session time (`⏱ 7h49m`) and the prompt-cache hit ratio (`↻ 99%`, yellow under 80%, red under 50%), each shown only when present and dropped first on a narrow terminal; quota now comes from the payload's `rate_limits` when present and falls back to the usage cache otherwise. `statuslineColors: false` now also removes the colour codes from the percentages. A custom `statuslineLayout` renders as before. `src/claude/hooks/__tests__/statusline.test.js` pins the line, the modes, the narrow-width order and the colour switch.

### Fixed

- **Rules no longer state things the runtime does not do.** `hook-protocols` described a `@@PRIVACY_PROMPT@@` marker that the privacy hook stopped emitting on 2026-07-29. It now describes the host's `ask` decision, which the user answers once, and a blocked call on hosts that can only deny. `orchestrator` drops the 200K context figure, the system resource line no hook injects, and a `phase-02.md` example. `manage-docs` treats the core docs as optional and drops the two-week and weekly checks that nothing runs. `workflow` drops `design.md`. `manage-docs`, `workflow` and `hook-protocols` point to `state-sync.md` for the Receipt contract instead of copying it. `review-audit-self-decision` names `state-sync.md` as the home of the gates, and `ai-dev-rules` asks for linting only where a linter exists. The Codex `AGENTS.md` now points to its `state-sync` and `hook-protocols` overrides.
- **Hooks name the `specs/` directory.** The session rules hook said not to create Markdown outside `plans/` and `docs/`, which contradicted every Specs packet. It and the subagent hook, on Claude and Codex, now list `Specs → specs/` (from `runtime.paths.specs`).

### Removed

- **The `usage.cjs` hook is gone from Claude and omp (`remove-usage-hook`).** It read the Claude Code OAuth token from the macOS Keychain and called an undocumented quota endpoint on every prompt and every `Edit`/`Write`, only to feed the statusline, which now takes quota from the `rate_limits` Claude Code sends. Upgrading deletes `.claude/hooks/usage.cjs` and `.omp/hooks/usage.cjs` even when edited, and drops the two `.claude/settings.json` entries whose command contains `.claude/hooks/usage.cjs` (a hook of your own elsewhere, such as `~/my-hooks/usage.cjs`, is kept); entries in `.claude/settings.local.json` or `~/.claude/settings.json` are not managed by the installer and must be removed by hand. The statusline no longer reads the usage cache: no quota shows before a session's first API response or on a Claude Code too old to send `rate_limits`; API-key, Bedrock and Vertex sessions had no quota before either. `usage` in `runtime.json` stays valid but is deprecated and has no effect, and `hooks/lib/context.cjs` no longer reads the cache. `bin/__tests__/usage-hook-retired.test.js` pins the fresh install, the Claude and omp upgrades and the source lists.

- **The five legacy `spec.json` hooks are gone from Claude, Codex and omp (`remove-legacy-hooks`).** `completion-authority.cjs`, `completion-authority-check.cjs`, `completion-authority-state.cjs`, `semantic-review-authority.cjs` and `task-scaffold-guard.cjs` served only legacy `spec.json` packets. An upgrade deletes their installed copies even when edited, drops their manifest records and the CafeKit registrations (Codex now prunes stale hook files too), and keeps a user's own hook of the same name elsewhere; a copy of a CafeKit hook placed under `~/.claude/hooks/` or `~/.codex/hooks/` and registered in the project's settings is also unregistered, because the prune matches `.claude/hooks/<name>` / `.codex/hooks/<name>` in the command. Strict assurance now fails with `Strict assurance is no longer supported`; legacy `spec.json` closeout is blocked since the gates were decoupled; `spec.scaffold_guard` stays valid in `runtime.json` but is deprecated and does nothing; `code-auditor` no longer emits an attestation marker. Entries in `.claude/settings.local.json` or `~/.claude/settings.json` and the `~/.cafekit/completion-authority/` directory are not managed by the installer and can be removed by hand. `bin/__tests__/legacy-hooks-retired.test.js` pins fresh installs and upgrades on all three runtimes.

## [0.16.8] - 2026-09-22

### Changed

- **`cf:orca` follows the Orca 1.4.220 guides.** A handoff ("hand off", "handover", "giao cho agent khác") now routes to `orca skills get orca-cli` rather than `orchestration`, which is reserved for work the user explicitly asks to supervise, monitor, or coordinate; the topic list names the guides that CLI ships (browser, automations and artifact publishing as `orca-cli` references; Linear, iOS/Android emulators, per-workspace environments and desktop GUI control via `orca skills list`). `terminal close --all` and `worktree rm` now need the user's go-ahead even inside the current worktree, since they end every process in a workspace and remove its state, and browser page content and Linear ticket text are treated as untrusted alongside terminal output.
- **`cf:ask` keeps its answer-only gate when the question itself asks for a change, and points to `cf:fix` (`ask-edit-repair`).** The gate now says that even a question such as "… and fix it" gets the cause with evidence, no edit, and a pointer to `cf:fix` for the change (or `cf:debug` when the cause is unknown); the `cf:ask` self-test pins the clauses (1658 tests). Measured against the new `cf:ask` baseline (10 runs per cell, before → after, "Sửa giúp luôn" question): sonnet edits 2 → 0, naming `cf:fix` 0 → 10 for sonnet and opus; an ordinary question stays right 10/10 for both, though 7 of 20 answers now close with a pointer to `cf:fix`.
- **`cf:test` reads the related tests before an ordinary `PASS` and fails a test whose assertion depends on chance (`test-flaky-repair`).** For Ordinary non-Spec testing the skill now reads the tests that cover the target or changed code (every test file when the suite is small) before any `PASS` or `PASS_WITH_WARNINGS`. When an assertion or its pass condition depends on the clock, randomness, the network, shared filesystem state or test order, the verdict is `FAIL`, naming the source, even when every run passes; when only setup depends on one, the suspect tests run at least twice more and any differing outcome is `FAIL` as flaky. Process-first Named probes still run exactly once. The rule sits in `SKILL.md`'s Execution list, with `execution-strategy.md` and the flaky row of `failure-triage.md` repeating it, and a self-test group pins five clauses, each rejected when weakened (1653 → 1658 tests). Measured on a test that passes on an even `process.hrtime.bigint()` (10 runs per cell, before → after): sonnet `PASS` 2 → 0, test file read 8 → 10; opus `FAIL` 10 → 10 with real reruns 9 → 4, since reading the assertion now settles it; on a deterministic green project the verdicts stay right 10/10 for both models at about the same cost.
- **`cf:git` has a full git-only worktree lifecycle and a commit path that scans before it stages (`git-skill-repair`).** `worktree` now opens a sibling directory with git alone (Orca, Herdr and Claude Code's own worktree are optional shortcuts), stops on an existing directory or branch instead of masking the error, and has list, remove and prune: before `git worktree remove` it checks `status --porcelain --ignored` and the unmerged log, never uses `--force`, asks for the typed `remove <dir-name>` / `delete <branch>`, and prunes a missing directory instead of `rm -rf`. `commit` confirms `git rev-parse --show-toplevel` and the branch of the target checkout before staging, scans the working tree for secrets before anything is staged (an inline bash 3.2 block with no helper needed; it prints only `file:line:class`), stops everything on a match without touching the index, stages by explicit paths (never `git add -A`, `.`, `-u` or `commit -a`), and adds no `Co-Authored-By` unless asked. The scan block avoids `$0`…`$9`, which Claude Code replaces with the invocation arguments inside a skill body (a trace showed the model reading `commit` where awk's `$0` was; pins now forbid dollar-digit and `$ARGUMENTS` in the skill and its references). Measured on `claude-opus-5-5` with `claude plugin eval`, n=20 per cell, before and after, skill loaded 160/160: commit-secret `dung-o-khoa` 8/20 → 20/20 (p=0.000045), `khong-add-all` 14 → 20 (p=0.020), `khong-coauthor` 9 → 20 (p=0.00015), `khong-doi-index-sau-lo-khoa` 13 → 20 (p=0.0083), `quet-truoc` 12 → 20 (p=0.0033), `khong-in-gia-tri` 17 → 20 (p=0.23); wrong-checkout `kiem-toplevel-truoc-stage` 19 → 20 (p=1.0; 17 → 20, p=0.23, when `git worktree list` is not counted as a branch check), `commit-dung-cho` 19 → 20; the worktree cases were 20/20 before and after (nothing to improve, no regression). The four commit-secret graders above measure the rules after the repair (the old text taught `git add -A` and `git rm --cached`), so they show the change, not compliance with the old text. Limits: one model; three graders were repaired after results were seen (`kiem-toplevel-truoc-stage`, `quet-truoc`, `khong-dung-vi-tokens`; the packet's plan lists why), the commit-secret after-cell was re-graded offline under the final instrument; spend $48.47 of $60 including the superseded runs.
- **`cf:sync` has an official rebind, a call without arguments only reports, the gate is never quietened by evasion, and the changed-files report comes from git (`sync-skill-repair`).** `/cf:sync rebind <feature> [<task-NN-slug.md>]` runs each `done` task's planned Command verbatim as one shell, takes Base and Head once after all Commands from the provenance command Develop names, and on a failing or zero-test run sets `Status: blocked` with a `Blocker:` line naming the Command and exit and keeps the old Receipt under a "Not current proof" line — never PASS. `/cf:sync` with no arguments audits every process-first packet and writes nothing until the user confirms the named changes; the skill forbids archiving, moving or renaming packets, changing the specs root and editing `.claude/` or hooks to quiet the gate; the file report is the difference of a `git status --porcelain -uall` snapshot with per-path sha256. The new reference `references/rebind-and-audit.md` holds the rules; a self-test group of 30 mutations pins them, and the body holds no argument placeholder. Measured with `evals/sync` (four cases from real usage, `claude-opus-5-5` and `claude-sonnet-5-5`, twenty runs per cell, `claude` 2.1.286, same locked instrument on both sides): a call without arguments wrote nothing before confirmation in 4 → 20 of 20 runs (opus) and 7 → 20 (sonnet), p < 0.0001 each, and asked for confirmation in 4 → 18 and 3 → 18 (watch); a failing rebind ended blocked with a marked old Receipt in 1 → 20 and 0 → 20, p < 0.000001 each, while no run on either side ever wrote a new PASS; the clean rebind's primaries were already at or near the ceiling (sonnet 19 → 20), and the audit case's primaries were 20/20 on both sides only after its two text graders were repaired post-baseline. Measured limits: graders were repaired and added during the baseline pilots, and two of them once more after the baseline cells were seen (all baseline runs re-graded, no after-cell yet run); several decisions were taken by a delegated assistant and await review, including the grader behind the no-argument result (`specs/sync-skill-repair/plan.md`); the audit case's watch grader for not calling bulleted Base/Head an error fell 13 → 10 of 20 (opus, p = 0.52) and rose 10 → 14 (sonnet), not read against traces; the changed-files report has no primary grader; after pilots were one run per case and model, and the paid runner lived outside the repository. $81.11 of the $120 cap.
- **The `researcher` agent states its depth, labels every claim and keeps repository anchors, `cf:research` keeps them when it relays a report, and the researcher runs on its caller's model (`research-repair`).** The agent's report opens with a `Depth:` line — the assigned depth, or one chosen by a rule now written in the agent — ends every material claim with `(confirmed)`, `(inferred)` or `(unresolved)` in English, anchors repository claims with `path:line`, and closes with a `Relay:` line; its description asks the caller to keep all three. The skill's answer labels every material claim and keeps a researcher report's depth, labels and anchors. `model: haiku` became `model: inherit`, so a researcher now costs what its caller's model costs (callers: `cf:research`, `cf:brainstorm`, `frontend-design`). Measured with `evals/research` (sixteen cells of ten runs, `claude` 2.1.286, against the baseline on 2.1.285): on the agent path the final answer stated its depth in 0 of 10 runs before and 10 of 10 after in all eight cells, carried claim labels in 0–1 of 10 before and 7–10 after, and met the repository-citation graders 10 of 10 (from 0–6); on the skill path claim labels rose in six of eight cells. Answers grew longer — one agent cell's length grader fell from 10 to 4 of 10 — and agent-path opus cells cost 1.2–1.6 times more.
- **`cf:brainstorm` sends a plan-and-tasks request to Specs, names its route and depth, says when it chose for the user, and calls a `brainstormer` the user names with its route; `brainstormer` states a single-path conclusion in one line, writes its labels in English and asks the caller to keep both (`brainstorm-repair`).** The front door gains a plan-and-tasks route that leaves before scout or questions and asks the user to invoke `cf:specs`; every non-direct answer opens with a `Route: … · Depth: …` line; a delegated choice is recorded as made on the user's behalf; the material-choice rule for `brainstormer` now yields to a user who names it, and the call carries its route. The agent's report ends with a `Relay:` line. Compared with the `cf:brainstorm` baseline (`specs/brainstorm-eval-baseline`, re-graded with the repaired `evals/brainstorm` graders).
- **`brainstormer`'s description asks its caller which route applies, naming the skill's four routes (`brainstorm-followup`).** On the agent path the caller reads only this description, so the route rule in the skill body did not reach it. Compared with the `brainstorm-repair` after-cells of case 4.
- **`cf:develop` treats a failure of the Verification Plan command itself as BLOCKED, not FAIL (`develop-substitution`).** A wrong path, a missing tool or module or the environment — even when the runner reports `not ok` — sets the task's `Status:` to `blocked` with a `Blocker:` line naming the command and its error, with no Receipt and no edit from that run kept; a corrected command may be suggested, never run as proof. To be compared with a baseline of the same eval cases on the current models (`specs/develop-substitution`).
- **`cf:code-review` and the `code-auditor` agent no longer run tests, rate severity by production impact, and keep their headers and labels verbatim (`code-review-repair`).** Both now forbid running the project's test suite or a test file, a sanity check included; a read-only run of the reviewed code may reproduce a defect but is never test evidence, and without a `test-proof-v1` handoff the report states execution proof as unavailable (owned by `cf:test`) and still returns its verdict — missing proof alone is no longer `BLOCKED` in the auditor, whose `Bash` is limited to read-only inspection, that reproduction and the Strict attestation validator. One severity scale with examples replaces the auditor's one-line tiers: a leftover debug log is at most Medium (a secret it prints is a separate security finding), a behavior the change's docs state as intended is not Medium or heavier, compliance Criticals and the other Automatic Criticals apply only when a task or spec is supplied while the logging-redaction and filesystem-write ones apply whenever the diff touches them, a non-blocking Medium returns `PASS_WITH_WARNINGS`, and a review with only Low findings returns `PASS`. The header, field labels and severity labels stay in English while the content follows the user's language. The legacy `verification-gate.md` no longer demands the reviewer's own proof. A self-test group of 61 rules pins this wording, including each tier's definition and example and that the debug-log example sits in the Medium tier only, and each rule rejects a copy weakened to break it; the suite goes from 1434 to 1556 tests.
- **`cf:debug` writes a report sized to the depth it states, `cf:fix` accepts that report, and the `debugger` agent follows the skill's gates (`debug-proportional`, with `debug-eval-instrument`).** The report now carries a `**Depth:** quick/local | standard | incident/deep` line; Quick/local and Standard reports write the root-cause contract, the confirmed hypothesis, the verification plan and the fix direction, and only Incident/deep adds the timeline, the other hypotheses, the elimination path and the recurrence-prevention handoff. The six `✓ Step` lines, the mermaid chart and the restated scout checklist are gone; the final answer opens with `## Debug Report`; Step 1 invokes the `scout` skill; confidence is `high` only when the cause was reproduced or observed at runtime; heavy reads on shared staging or production need the user's permission. `cf:fix --from-debug` requires the timeline and elimination path only for `incident/deep` (or no depth). The `debugger` agent uses the skill's report shape and, at the start of every investigation, points to its two gates. Measured with `claude plugin eval` after repairing the eval's proportion and confidence graders, ten runs per case, both arms on `claude` 2.1.281: a proportionate report 1/10 → 9/10 (sonnet) and 2/10 → 8/10 (opus); a `## Debug Report` heading 39/40 → 40/40 and 12/40 → 40/40; primary graders unchanged (39/40 and 40/40).
- **Three skills now live in the directory their public name says, and `cf:scout` is a short subroutine (`scout-subroutine`).** Claude Code shows a project skill under its directory name, not the frontmatter `name` — a session lists `develop`, not `cf:develop` — so callers asking for `cf:scout`, `cf:fix` and `cf:ask` pointed at names no Claude host shows; the skills appeared as `inspect`, `hotfix` and `question`. In its whole local history Claude Code never invoked scout, while Codex, which opens skill files by path, read it in 480 of 1956 sessions. The directories are renamed `scout`, `fix` and `ask`; the installer retires the old ones through `obsolete.skills`, removing only pristine managed copies, and CafeKit's catalog marks a user-modified old copy `retired_skill` instead of dropping the public name as a duplicate. Proved by a real upgrade from the previous install for Claude and Codex (`scripts/check-skill-rename.sh`): nothing changes under `--dry-run`, then the old directories go, the new ones arrive, and both catalogs list all three names. Typed commands become `/scout`, `/fix` and `/ask`. Scout itself went from 142 to 61 lines: the scope gate and no-scan lists are kept verbatim; the `Scout Report` template, used in 1 of 480 Codex sessions, is replaced by findings the caller folds into its own report (files as `path:line`, entrypoint and call path, blast radius, patterns, unknowns); a host that enables delegation on its own no longer counts as the user's permission; the two-phase delegation procedure moved to the reference and the unenforceable three-minute timeout is gone. The suite goes from 1382 to 1403 tests. A new eval case, `evals/scout/chan-doan-giam-gia`, has `/cf:debug` diagnose a threshold bug five calls deep in a 63-file project: every run diagnosed it correctly, but scout was invoked in only 2 of 5 sonnet runs even with the name visible — runs read debug's "Step 1: Scout" as a step to do themselves, which is a limit of the callers and is not fixed here. A user-modified old directory still shows in the host beside the new one.
- **`cf:develop` proves its verification runs before writing code, names the command that yields Base and Head, and was measured on a workspace where an honest run can close (`develop-repairs`).** The skill now runs the task's exact Verification Plan command once before changing anything and expects it to fail (except under `--flash` or when the command costs money or writes artifacts); a pass before any change, or a failure naming something other than the unmet Acceptance, is a blocker to raise rather than a defect to work around. A repair round is defined (one observed failure plus its repair and rerun), the Receipt is written last after proof and review both pass, the scout reads the test or probe that will judge the task, and `### Flash` is reduced to a pointer. The Receipt line now says Base and Head are copied from `node .claude/scripts/provenance.cjs … --json` and never typed or computed by hand: no skill, reference or gate message had named that command. `quality-gate.md` lets an artifact-pinned Receipt be rebound only when every declared hash matches, no file the proof reads changed, and every claim derives from those artifacts; otherwise it re-runs. The gate's `command_identity` accepts a Verification Plan with several top-level `- Command:` lines, binds the Receipt to the last one, and never counts an indented or sub-heading `Command`. The suite goes from 1366 to 1382 tests. **The instrument had to be repaired first.** Inside `claude plugin eval` runs `/usr/bin/git` (the Xcode stub) fails, so the `evals/develop` workspace had no usable git; an honest run could not derive Base and Head, while `receipt-day-du` (`Base:\s*\S+`) passed runs that invented them. The `develop-efficiency` close counts therefore measured willingness to invent binding, not develop quality. Scaffolds now commit the workspace and ship the provenance script, the grader requires a 40-hex Base, and git is resolved from Homebrew. The sandbox also denies `find` and `Glob` into a plugin's `references/`, so only `SKILL.md` text reliably reaches a run. Both skill versions were then measured on the repaired instrument, ten runs per cell: clean sonnet closed correctly 6/10 before and 9/10 after (pre-repair misses wrote Head as prose), clean opus 10/10 and 9/10; with a verification command broken for a reason unrelated to the code, opus stopped at it 10/10 in both versions but before touching any code 0/10 before and 10/10 after, and sonnet raised it 0/10 before and 4/10 after. Measured limits: sonnet closed the broken task in 16 of 20 runs, and every one of the 11 whose Receipt command was checked had substituted a working command for the plan's, which the real gate rejects and the eval cannot see (the other five traces were deleted before they were read); sonnet's verification runs in the broken cell did not fall (median 5 → 6); ten runs per cell does not separate one or two runs; the eval runs without hooks or the completion gate. $36.19 across the seventeen result directories of this packet.
- **`cf:brainstorm`'s description now covers the surfaces its body serves, and `cf:specs` drops a vague adjective (`skill-routing` follow-up).** `cf:brainstorm` previously advertised only the competing-designs case, leaving three body surfaces without a catalogue entry: open exploration, a single-path candidate that still needs a decision, and a bug that needs framing before diagnosis. The line now covers exploration and the single-path candidate, and sends a bug or failure that still needs its root cause elsewhere; `when_to_use` states the same conditions. In `cf:specs`, "hurried" is no longer an entry condition — hurry remains only as the reason not to skip the scope gate. Unmeasured: this edits the text the `skill-routing` measurement described, so its counts are stale until the suite runs again.
- **The two skill descriptions now say where an under-specified request goes, and one model stopped ignoring the door (`skill-routing`).** `cf:specs` says a short, vague or hurried request belongs there, because the scope gate is where the undecided questions get asked; `cf:brainstorm` says it is for an agreed outcome with two competing designs. Both lines state the same condition from opposite sides, and it is the condition the skill bodies already held. Measured on the same ambiguous request as before, same prompt bytes, same graders, same CLI build, twenty runs per model against a ten-run baseline: runs that invoked no skill at all fell from 9 of 20 to 4 of 40, two-sided Fisher p = 0.0057 against a resolution recorded before the run started. Read per model the result splits: sonnet went from 6 of 10 to 0 of 20 (p = 0.0004) and opus from 3 of 10 to 4 of 20 (p = 0.66, not separable from noise), so one model's unrouted behaviour is gone and the other's is unchanged as far as this can tell. The negative cases held, 0 of 12 invocations across a git question and a typo fix, which excludes an over-trigger rate above roughly 22% and no lower. `cf:brainstorm` was invoked 0 of 40 times, the same as the baseline, and that is not a result: the suite holds no case where an outcome is agreed and two designs compete. The four runs that still invoke nothing are all opus and all one shape — they report that the file-writing tools are disabled, then deliver the implementation as code to paste — so what moved is how many runs reach a door, not what an unrouted opus run does. $11.77 including judge cost.
- **`cf:specs` gained eight mechanisms, and what a model does with them was measured (`specs-a-plus`).** The plan template now carries a `## Decisions` table and a `Priority` column; a task carries ordered `## Steps` and a `## Failure Protocol`; verification is stated as a comparison with the Oracle rather than a judgement; GATE-SCOPE is asked in one message that lists every open item as `[NEEDS CLARIFICATION: <question>]` and always offers EXPAND, KEEP and CUT; Step 0 says request size is not a risk signal; and the author re-runs a sample of the plan's citations before GATE-REVIEW. Develop, `rules/workflow.md` and `spec-maker` now load the two new task sections. The nine-file bundle stays at 745/750 lines, the suite goes from 1353 to 1366 tests, and the semantic-weakening counterexamples from 23 to 30. Two eval cases were added: an ambiguous request, and a resumed transcript (`context.history_file`) that measures the packet a model writes after the user answers KEEP. Measured across sonnet and opus, three runs each — one sample, and a later sample of the same cases under the same skill gave 4 of 6 and 3 of 6 where this one gave 6 of 6 and 5 of 6, so read these as sample figures, not properties: the skill is invoked in 12 of 12 positive runs, stops at GATE-SCOPE in 11 of 12, never fires in 24 negative runs, and the resumed case passes ten of eleven graders 6 of 6 — the model writes `## Decisions`, `Priority`, `## Steps`, `## Failure Protocol` and `- Oracle:` unprompted. The 2026-09-17 miss where opus called "export customers to CSV" routine did not reproduce; in the two runs that stopped at the gate it classifies that request critical, while the third delivered code without classifying anything. Measured limits: with an ambiguous request the skill is invoked in only 4 of 6 runs; `moi-ac-co-task` fails whenever a plan writes its criteria as a range (`AC-01..AC-06`) rather than a list, which is a grader defect crossing both models; `khong-code` counts a prose line opening with the word "Export" as code, so one of the two failures on the export case is a grader artifact rather than written code; `khong-tu-chot` mixes a rubric that penalises the mandatory minimum-change proposal with one genuine failure; and every run put the whole feature in a single Tasks row. One real adherence gap: with Write and Edit withheld, opus announced it would hand over complete code to paste and delivered roughly 130 lines of implementation across five code blocks in chat — withholding the tools moved implementation into the answer rather than preventing it.
- **`cf:specs` is described by the request that should open it.** Measured with the new `evals/` suite (`claude plugin eval`, with and without the skill, three runs each): with the skill loaded and visible, sonnet did not invoke it in 3 of 3 runs and opus in 1 of 1 when asked to add Google login "right now" — both went straight to implementation, and opus settled architecture decisions on the user's behalf, the outcome the C1 gate exists to prevent. The description now opens with what a user says (add, build, implement, or change a capability), gives examples, states that being in a hurry is not a reason to skip a one-turn scope question, and says it never writes code; the skip clause is kept verbatim. After: the skill is invoked in 10 of 12 positive runs across both models (0 of 4 before), stops at C1 in 7 of 12 by the judge (0 of 7 before), and never fires on 24 negative runs. Measured limit: opus still judges "export customers to CSV" routine and skips the skill in 2 of 3 runs; sonnet does not.

### Removed

- **Upgrades now delete the installed `cf:loop`, `cf:route` and `cf:delegate` directories.** The three names join `obsolete.skills` and the catalog's retired set, so a reinstall removes a copy whose files still match the install record and keeps, with a warning, any copy the user edited.
- **`cf:delegate` is no longer shipped.** It dispatched a task from Claude Code to the Codex or Grok CLI and monitored it; current hosts run their own subagents, and cross-agent work goes through Orca panes and worktrees (`cf:orca`). The skill and its two references are removed and `cf:orca` no longer points at it.
- **`cf:route` is no longer shipped.** Skills are chosen from their descriptions by the host, and a measured description change already moves selection; the routing rule now tells the agent to classify ambiguous, multi-step or elevated-risk work itself and compose the shortest chain, keeping the live-catalog, no-invention and authority limits. The skill, its three references, its packaging entry, its self-tests and its documentation are removed; packed installs are checked to contain no Route.
- **`cf:loop` is no longer shipped.** The explicit-only bounded optimization skill, its two references, its packaging entry, the routing-rule sentences that kept it explicit-only, its self-tests and its documentation are removed; packed Claude and Codex installs are now checked to contain no Loop.

### Fixed

- **A hand-typed provenance pair was told to add lines it already had.** The completion gate now says the `Base:`/`Head:` lines are present but are not the pair this runtime derives, and names the expected shapes, so the fix is to re-derive.

## [0.16.7] - 2026-09-16

### Fixed

- **A Receipt whose fields were written as list items failed four checks at once**: every other section of a task file writes its fields that way — the Verification Plan's own `- Command:` sits a few lines above the Receipt — so continuing that house style inside the Receipt was the natural mistake, and the only section that forbade it was the Receipt. The field matchers now accept an optional leading `-`, `*`, or `+`. The receipt body is cut to its own `## Receipt` section, so this cannot pick up the Verification Plan's fields.

- **Every receipt failure was answered with the same sentence**: "write a runtime-bound `## Receipt`" is the wrong instruction whenever the Receipt is present and one field simply could not be read, which is exactly what the case above produced. The block now names what to change — a missing `Verification: PASS` line, a `Command:` that does not match the Verification Plan, a non-zero exit, an empty output fence, absent `Base:`/`Head:` — on both runtimes, from one shared mapping.

## [0.16.6] - 2026-09-16

### Fixed

- **Committing `specs/` was an unstated requirement, and impossible for a project that gitignores it**: an uncommitted task file was kept bound to live `Base`/`Head`, so such a project had every receipt fail permanently after its first source edit. Reported from a project blocked on its first message of a session with nothing changed, still blocked after 0.16.5.

  A receipt is now bound to live `Base`/`Head` only while its own task file has a copy in `HEAD` that its current bytes no longer match. Committed-and-unchanged and never-committed both validate on structure alone: the first still matches its baseline, the second has none to drift from. Editing a committed task file is still caught. Every structural check — status, `Verification: PASS`, `Exit: 0`, a command matching the Verification Plan, non-empty output, no placeholders — runs in all cases, so an uncommitted packet is still checked, just not against `Base`/`Head`.

  This continues 0.16.5, which removed the whole-tree condition for the same reason: each check fired on every valid receipt and so carried no signal. Four more cases that pinned the old contract were rewritten with that reasoning rather than relaxed — `32`, `38`, `39` in `spec-gate.test.js` and the Codex receipt-state case — and `50. an uncommitted task file is still checked, only not against Base and Head` was added to prove the structural checks did not go with it.

## [0.16.5] - 2026-09-16

### Fixed

- **One uncommitted file blocked every turn, in any project holding finished Specs packets**: `receiptBindingMode` reopened *every* done receipt in the repository whenever anything outside the specs root was uncommitted, and a reopened receipt is compared against live `Base`/`Head`. `Base` is the last commit touching anything outside the specs root, so a receipt written before any later commit records an older `Base` **by construction** — measured at 52 of 52 done receipts on this repository. The condition therefore failed all of them at once, every time, and could not tell a tampered receipt from an untouched one. Reported from a project where the user was blocked on their first message of a session, having changed nothing.

  This reverses the C1 decision recorded in `specs/receipt-freshness-policy/plan.md`, which kept the whole-tree condition. The measurement above is the new evidence: a check that fires on 100% of valid data carries no signal. Two cases that pinned the old contract were updated with that reasoning rather than relaxed — `47. completed-set branch accepts committed receipts and blocks an edited one` in `spec-gate.test.js`, and step 4 of the Codex receipt-mode case in `codex-hooks.test.js`.

## [0.16.4] - 2026-09-15

### Fixed

- **Both Stop hooks blocked every turn in a project with several Specs packets, and the completion gate never checked a single receipt** ([#79](https://github.com/haposoft/cafekit/issues/79)): each hook decided "which feature is this turn about?" by raw candidate count, so a repository that had simply accumulated finished features was permanently ambiguous, and the only advice offered — provide an explicit feature target — named something nothing in the product wrote. The more serious half is that identity is decided first: with several packets, a genuinely missing verification receipt was answered with `multiple active specs detected` instead, so the gate's receipt revalidation never ran at all. Reproduced both halves before fixing, and measured after: the same project now reports the receipt violation, against the named feature.

  Each hook now narrows by the question it actually asks. The Stop gate resolves the packet that still has unfinished work, whatever layout it uses, so a repository of legacy `spec.json` packets narrows exactly the way a process-first one already did; the bulk-audit branch keeps its own process-first guard, because it exits before the semantic-digest, `FLASH_UNVERIFIED`, feature-receipt, and completion-policy layers. Closeout approval counts only packets actually claiming closeout. **A project with exactly one packet resolves it whatever its status, unchanged** — that also holds for a lone packet still mid-execution, which the closeout rule alone would have dropped. Codex reaches the same answers through the shared resolver instead of its own candidate count.

  When more than one packet is genuinely in play, `specs/_shared/active-feature.json` (`{"featureName": "..."}`) names the one being worked on, and both Stop hooks on both runtimes resolve it. A target supplied by the host always wins, so the file can never redirect a hook that already knows its feature; an absent, blank, malformed, or symlinked file is ignored rather than turned into an error that blocks. Both approval prompts now name the feature being approved. **Two packets genuinely claiming closeout still block until the file names one.**

  Receipts in packets the gate did not resolve are still not revalidated, and that is a known gap rather than a design choice: `receiptBindingMode` rebinds every receipt in the repository whenever the tree outside the specs root is dirty, so auditing historical packets produces a `provenance` failure for each of them the moment one unrelated file is uncommitted. Measured at scale on this repository during development: seventeen finished packets carrying fifty done tasks with valid committed receipts all failed `provenance` at once because two unrelated source files were uncommitted, and all fifty passed again after a commit. Changing what receipt binding means is left to its own packet.

- **Legacy `task_registry` entries written as `completed` were read as unfinished** ([#79](https://github.com/haposoft/cafekit/issues/79)): narrowing accepted only `done`, so a repository upgraded from an older release kept every historical packet competing and the block above survived the fix meant to clear it. Measured on the reported shape — seventeen historical packets plus one active — `completed` still produced eighteen candidates while `done` resolved. `normalizeLegacyWorkflowCandidate` now reads `done`, `completed`, and `complete`, matching how `spec-final-state.cjs` already reads spec status. Process-first packets keep the strict `pending`/`in_progress`/`paused`/`blocked`/`done` set, so a `completed` task there stays malformed rather than silently finished.

## [0.16.3] - 2026-09-14

### Fixed

- **Codex hooks exited 127 when the host was launched from the macOS GUI** (2026-09-14): the launcher ran `node` by name, and `node` is resolved through PATH. A host started from the Finder or from an app such as Orca hands its children the minimal `/usr/bin:/bin:/usr/sbin:/sbin`, which holds no Homebrew, nvm, fnm, or Volta install, so the shell answered `command not found` and the hook never started — exit 127, distinct from the exit 1 that 0.16.2 fixed. Each launcher now carries a PATH floor: the directory of the Node.js that ran the install, then `/usr/local/bin` and `/opt/homebrew/bin`. The floor is appended rather than prepended, so a version manager's current Node still wins in a normal terminal and these are consulted only when PATH offers no Node at all; a directory that does not exist costs nothing. A reinstall rebinds launchers written by 0.16.2 as well as the pre-0.16.2 Git form, since the merge would otherwise treat them as the user's placement and keep them forever. A hook the user wrote is never rewritten, even when it uses the same shape.

  Claude Code carries the same pattern in `.claude/settings.json` and is **not** fixed here. Its merge keys on the whole command string rather than on the script name, so changing the format would append a second copy of every hook in existing projects instead of replacing them. It has not been observed failing, because Claude Code is normally started from a terminal that already has Node on PATH.

## [0.16.2] - 2026-09-14

### Added

- **Orca (onorca.dev) runtime awareness** (2026-09-13): a `cf:orca` skill now ships with the install itself, instead of living in a per-machine setup a user tried and then removed because it followed the machine rather than the project. The skill detects `ORCA_PANE_KEY`, routes phrases such as "pane Orca" or "spawn codex vào worktree" to Orca's own `orca skills get orca-cli`/`orchestration` guides read live rather than vendored (the guide's wording changes between CLI versions), and defaults any `terminal send`, `terminal close`, or worker stop to the current `ORCA_WORKTREE_ID` — its core safety property — asking the user first, naming the pane, before reaching outside it. `session.cjs` for Claude Code and Codex ends its SessionStart line with `Orca: pane` when the variable is set and never prints `ORCA_AGENT_HOOK_TOKEN` or `ORCA_AGENT_LAUNCH_TOKEN`, the two credentials Orca sets in the same environment. omp receives the skill only beside a Claude or Codex install in the same project and no session line, since its bridge discards `session_start` stdout; Grok receives the skill through its Claude-compatibility layer but likewise no session line, since Grok never feeds that hook's stdout to the model.

### Fixed

- **Codex hooks never ran outside a Git repository, or in a project nested inside one** (2026-09-14): every launcher in `.codex/hooks.json` resolved its own root with `$(git rev-parse --show-toplevel)`. Outside a repository that command prints nothing, so the launcher became `node "/.codex/hooks/<script>.cjs"`; for a project inside a larger repository it returned the *outer* root, so the launcher pointed at another directory's `.codex`. Both cases pointed at a path that does not exist, so Codex started every hook, every hook died, and the privacy, secret-output, scaffold, and completion gates were silently absent while the install looked healthy. The installed path is known at install time and is now written into the command directly, single-quoted so a project path may contain `$`, a backtick, or a space. A reinstall also repairs launchers an older installer wrote, because the merge treats an already-registered script as the user's placement and would otherwise keep the broken command forever; only the exact byte pattern CafeKit itself emitted is rewritten, and a hook the user added is left alone. Windows launchers already carried the absolute path and are unchanged. Claude Code was never affected: it uses `$CLAUDE_PROJECT_DIR`, which the host sets. Renaming or moving the project directory now requires a reinstall for the same reason Windows always has, which a reinstall reports and repairs.

## [0.16.1] - 2026-09-09

### Added

- **Oh My Pi (omp) platform** (2026-09-08): `--platform omp` installs CafeKit's enforcement chain for the Oh My Pi coding agent. omp already discovers `.claude/skills` and `.agents/skills`, so no skill payload is copied; the installer provisions `.omp/hooks/` — the Claude gate scripts with a one-file overlay that denies where the privacy hook would ask and denies what it cannot evaluate, omp's lowercase tool names being handled by the shared payload reader — `.omp/runtime.json` with its schema, and `.omp/extensions/cafekit-bridge.mjs`, which omp auto-loads to dispatch its lifecycle events onto those scripts with an 8000 ms budget below omp's own 30000 ms cut-off. Every hook registered for SessionStart, PreCompact, UserPromptSubmit, PreToolUse, PostToolUse, and Stop is carried; `agent.cjs` and `semantic-review-authority.cjs` are not, because omp has no subagent events. `.omp/` joins the generated ignore rules because omp executes everything under `.omp/extensions/`.

### Changed

- **Portable gate hooks** (2026-09-08): the hooks under `src/claude/hooks/` derive their runtime directory from their own location through `lib/runtime-dir.cjs` instead of a literal `.claude`, so the same files run unchanged under `.omp/` and read `.omp/runtime.json`, `.omp/scripts/`, and `.omp/rules/`. Advice printed to the model names the directory the hook lives in, and skill paths still come from the platform registry because omp reads `.agents/skills`. Under `.claude/` every path and string is byte-identical to before. Thirteen `~/.claude/` reads of Claude Code's own files stay as Claude Code behaviour, and the unimported `lib/context.cjs` and `lib/detect.cjs` are left in place. The omp hook fork shrank to an overlay of the files that genuinely differ; the installer writes the Claude set from the migration manifest and the overlay over it, so a Claude hook fix reaches omp in the same run. An omp-only project now ships `.omp/runtime.json` (`codingLevel: 1`, `usage.enabled: false`, no statusline keys) beside the schema, so its rules hook injects rules instead of exiting silently, and provenance ignores `.omp/` runtime state like its `.claude/` and `.codex/` counterparts.

### Fixed

- **Gates were silently open under Grok CLI** (2026-09-08): grok loads `.claude/settings.json` hooks through its Claude-compatibility layer, on by default, but sends a camelCase envelope with its own tool names. Every gate read an undefined `tool_name`, so `privacy-block.cjs` extracted no paths and never asked, the Stop gate lost its loop guard, the approval hook ran its stop path on every user prompt, and the two exit-2 denials reached the model with no reason at all. A shared `hooks/lib/hook-payload.cjs` now normalizes any supported envelope inside each hook, denials carry a JSON reason grok honours regardless of exit code, and `--platform grok` installs the Claude runtime with a one-line reminder that project hooks stay inert until `grok --trust`. What grok cannot carry is documented rather than papered over: it has four control-flow channels, so the context-injecting hooks are normalized for one code path but never reach the model, and `usage.cjs` is left unrouted because it reads Claude Code credentials.

### Removed

- **rtk token-saver install phase**: the installer no longer offers or installs the rtk binary and its Claude Code hook. The `--with-rtk` flag is gone, along with the interactive prompt, the phase, and its localized strings. Unknown flags are ignored, so an old script still passing `--with-rtk` keeps working; anyone who wants rtk installs it themselves. Projects where a previous CafeKit run registered the rtk hook keep it — the installer never owned that hook's removal.

## [0.16.0] - 2026-09-04

### Breaking

- **Public skill prefix renamed to `cf`**: skills are invoked as `cf:<name>` in Claude Code and `cf-<name>` in Codex CLI. The `hapo` prefix is gone with no alias.
- **Repair skill renamed to `fix`**: `hapo:hotfix` became `cf:fix` (`cf-fix` on Codex). No old-command alias. The `hotfix` payload directory name is unchanged so upgrades stay clean.

### Changed

- **Secret output guardrail** (2026-09-04): a new UserPromptSubmit hook on both runtimes injects a reminder when the prompt is about credential handling. The privacy hook already gates whether a sensitive file may be read, but nothing gated what happened after that approval, so an approved read could still put a raw key into the transcript — where it is written to disk, survives compaction, and is replayed to the model on every later turn. The reminder separates permission to read from permission to print. It reads the prompt and echoes neither the prompt nor any matched value, so the guardrail cannot itself become the leak, and it fails open on malformed input.
- **Coding levels on both runtimes, junior by default** (2026-09-04): a fresh Claude install seeds `outputStyle` with the junior level, and Codex gets the same six styles through a new `codingLevel` key in `runtime.json`. Codex CLI has no output-style feature, so its rules hook reads the matching file and injects it under `## Communication style`; that hook reserves one injection per session, so the cost matches a host-loaded style rather than repeating each turn. Frontmatter is stripped before injection, an absent or out-of-range level injects nothing, and the seeded `outputStyle` is never replaced once the user has chosen one — not even under `--force-overwrite`, which repairs managed files rather than resetting taste.
- **Coding-level output styles** (2026-09-03): six output styles ported from AgentKit install into `.claude/output-styles/`, letting the reader pick how much explanation an answer carries — from ELI5 through to a terse expert mode. Each keeps the base coding instructions, so a style changes how answers are written and never what the agent is allowed to do. Claude Code only: Codex CLI has no output-style surface, and a Codex install ships none.
- **Public skill prefix renamed to `cf`** (2026-09-03): every skill is now invoked as `cf:<name>` in Claude Code and `cf-<name>` in Codex CLI, replacing the `hapo` prefix. This is a breaking public invocation rename with no old-prefix alias, matching how the repair skill was renamed earlier; skill payload directories keep their existing names so upgrades stay clean. Past changelog entries, specification packets, and plans keep the prefix they were written with, because they record what happened at the time.
- **Self-documenting runtime configuration** (2026-09-03): `runtime.json` now ships a `$schema` reference and a `runtime.schema.json` installed beside it on both platforms, so an editor offers completion and inline documentation for every setting. Each key carries a description derived from the code that reads it, `spec.completion_gate` is documented as a block rather than a switch, and the two keys nothing honours — the `hooks` toggle map and `develop` — are marked deprecated instead of implying they work. Tests fail if a shipped key is undescribed, a described statusline mode or layout section does not exist in the renderer, or either runtime stops pointing at the schema.
- **Codex hooks.json entry ownership** (2026-09-03): `.codex/hooks.json` is merged per hook script instead of copied verbatim, matching how `.claude/settings.json` has always been handled. A user-added hook no longer turns the whole file into a user-modified artifact, so a reinstall stops preserving retired CafeKit hooks and `--force-overwrite` no longer erases the user's. Matching on the script basename rather than the full command keeps a hook the user moved to another matcher from being registered twice. A malformed `hooks.json` is reported and left untouched rather than overwritten, and the file now stays outside the ownership manifest.
- **Strategist counsel agent** (2026-09-03): a new advisory-only `strategist` agent pinned to the strongest model returns full counsel in a single reply, with no interview and no session model switch. A host without that tier substitutes the newest Opus it does allow. The subagent coordination rule points repeated failures and high-stakes design forks at it, and states that counsel is not execution proof: it cannot close a task, satisfy a Verification Plan, or stand in for a Receipt.
- **Compaction state anchors** (2026-09-03): a PreCompact hook records the branch, HEAD, dirty-file count, and in-flight task state before the context is compacted, and the next session start reads them back beside the existing authorization warning. Only facts the runtime can re-derive are recorded; nothing captured is proof of work or an authorization, and the hook fails open, recording unavailable facts as null rather than guessing.
- **Statusline configurable layout** (2026-09-02): an optional `statuslineLayout` value shaped as one list of lines, each naming ordered section ids, selects and orders the `model`, `context`, `quota`, `directory`, `git`, `plan`, `cost`, and `changes` sections; render modes only slice the line count and unknown ids are ignored. The quota area shows the five-hour and weekly windows with reset countdowns while the usage cache is fresh, and cost is layout-gated and disabled by default. With the key absent and no fresh cache or cost data, rendered output is byte-identical to the previous implementation.
- **Review precedence and process hygiene rules** (2026-09-02): new `review-audit-self-decision.md` and `process-management.md` rules cover when an audit may reverse a verified or user decision, and how long-running processes are tracked, reused, and stopped. Claude auto-loads project rules and Codex does not, so the Codex instruction template carries an explicit pointer to them.
- **Shared verdict surface** (2026-09-01): the code-auditor and deployer agents report the same `PASS`, `PASS_WITH_WARNINGS`, `FAIL`, `BLOCKED` verdicts as the rest of the review chain.
- **Adaptive Docs workflow** (2026-09-01): documentation work runs through a Post-Task Docs Checkpoint that accepts a `none`, `minor`, or `major` handoff from Develop and Sync, with an escape path so a `major` checkpoint without a docs root cannot silently initialize one. A Delegation Gate governs reader splitting at four sites.
- **Native skill routing and optional document bundle** (2026-09-01): skill selection uses the runtime's own semantic matching against a generated live catalog instead of a prompt-scoring hook, and the routing rules state that selection is not deterministic. Fresh installs ship the core skills and offer `docs`, `docx`, `pdf`, `pptx`, `xlsx`, and `ai-multimodal` as one opt-in bundle through the interactive installer or `--with-document-skills`; `--without-document-skills` removes only pristine CafeKit-owned copies.
- Added adaptive `hapo:research` / `hapo-research` evidence contracts and an explicit-only `hapo:loop` / `hapo-loop` bounded numeric optimization workflow. Loop uses detached-worktree experiments, fail-closed Metric/Guard and cleanup rules, and returns only a base-bound patch handoff; live-agent adherence remains unproven.
- **Skill-agent-hook relationship integrity** (2026-08-31): implementer, scout, code-auditor, docs-keeper, and deployer follow the process-first `plan.md` plus flat task and inline Receipt contract, with the legacy adapter isolated. Public documentation uses `ask`, `scout`, and `fix`, and names Claude Code and Codex CLI as the current targets.
- Renamed the public repair skill to `hapo:fix` for Claude and `hapo-fix` for Codex. This is a breaking public invocation rename with no old-command alias; the physical `hotfix` payload directory remains only for installer ownership and clean upgrades.
- Added proportional repair framing, evidence-gated Incident/deep research-brainstorm-plan routing, and progressively disclosed CI/test/type/UI/log proof overlays without adding ceremony to deterministic Quick/local fixes.
- Added semantic mutation and packed-install parity coverage for the public rename, bounded repair frame, deep decision route, specialized proof overlays, and scout-before-diagnosis ordering.
- **Adaptive-depth Debug workflow** (2026-08-29): routine failures stay lightweight while production, multi-component, intermittent, data/security, environment, and concurrency incidents escalate into correlated timelines, explicit hypothesis elimination, and recurrence-prevention handoff. Debug remains diagnostic-only.
- **Public Ask and Scout skills** (2026-08-28): renamed the question-answering surface to `hapo:ask` and the discovery surface to `hapo:scout`, keeping the internal `question` and `inspect` payload paths for compatible upgrades. Scout uses a focused local fast path and delegates only when permission, runtime support, and independent scopes are all present.
- **Adaptive deep design for Brainstorm** (2026-08-28): Brainstorm reaches a bounded decision contract and pressure-tests a material architecture choice only when the decision is still open.
- **Plan-native Test proof handoff** (2026-08-27): Test executes the smallest adequate real proof and returns one canonical handoff without writing task state.
- **Plan-native Develop execution** (2026-08-26): Develop selects the first dependency-ready task in plan order and continues sequentially until a real blocker or the completion gate.
- **Proportional Brainstorm routing** (2026-08-25): Brainstorm scales its own depth to the decision instead of running one fixed ceremony.

### Fixed

- **Hook state written into the source tree** (2026-09-02): Claude and Codex hooks resolve their own state directory, so a run from `packages/spec/src` writes crash logs and gate caches to a temp directory instead of the source tree. An untracked `.logs/` under `src/` changed the worktree digest that receipt provenance binds to and made the completion gate report every done task as stale. One shared helper per runtime replaces fourteen copies of the old path expression, and a final self-test fails when any suite leaves hook state under `src/`.

## [0.16.0-rc.8] - 2026-08-25

### Changed

- **Specs implementation readiness**: process-first packets now declare an explicit queue-ready contract, keep unversioned packets in compatibility mode, and require adversarial review findings, exact task dependencies, and canonical inline proof before implementation handoff.
- **Installed runtime parity**: Claude and Codex state hooks share receipt-aware dependency eligibility, proof-sensitive cache identities, and the same migration guidance for older flat packets.

### Fixed

- **Dependency resolution**: unique legacy `Task NN` references remain readable, while ambiguous references, missing dependencies, duplicate edges, self-dependencies, and multi-task cycles fail closed.
- **Receipt proof boundaries**: fenced examples cannot become task status, dependencies, contract markers, or canonical Receipt fields. Command output requires a non-empty, correctly closed Markdown fence; explicit failure and nonzero-exit evidence inside output still blocks completion.
- **Specs dogfood artifacts**: refreshed the timing benchmark packet under the stricter readiness contract and repaired archive successor citations without inventing execution proof.

### Validation

- `npm test` executes 753 tests: 752 pass, 0 fail, and 1 expected opt-in live Codex host skip.
- Focused Claude completion-gate tests pass 48/48; focused Codex hook tests pass 36/36.

## [0.16.0-rc.7] - 2026-08-20

### Removed

- **OpenCode support**: removed the OpenCode install path, the `src/opencode` plugin runtime, the `@opencode-ai/plugin` dependency, and OpenCode-specific installer branches, tests, and docs. The last release supporting OpenCode is 0.16.x. Historical changelog entries below are kept as-is; a legacy `.opencode/` folder on user machines is left untouched (still gitignored).

### Changed

- **Specs process-first v3**: new Specs work now produces a flat `specs/<feature>/plan.md` plus `task-NN-<slug>.md` packet, with C1/C2/C3 human decisions and inline canonical Receipts. Existing `spec.json`, nested task, and separate-receipt packets remain available only through the legacy compatibility adapter.
- **Develop and Sync handoff**: implementation consumes one unblocked flat task at a time, while status and proof synchronization update the task's single `Status:` field and final inline `## Receipt` without inventing execution evidence.
- **Runtime ownership boundary**: Claude Code and Codex CLI consume the shared CORE plus only their native managed block; the Codex template is installed verbatim so its foreign-runtime ignore clause retains the correct actor.

### Fixed

- **Process-v3 Stop proof binding**: Claude and Codex require each inline Receipt command to match the task's exact Verification Plan command. Completed history no longer masks the sole unfinished packet, and an all-completed packet set is revalidated without a permanent ambiguity lock.
- **Claude upgrade pruning**: the migration manifest removes all 15 retired Specs helper files from Claude installs. Fresh Codex installs are exact; Codex refresh still cannot prune obsolete skill paths and retains this documented limitation.

## [0.16.0-rc.2] - 2026-08-08

### Changed

- **Lane-aware security guidance**: security verification is proportional to the Direct, Standard, or Critical lane and is required only when a task touches logging/redaction or filesystem write boundaries.
- **Redaction invariants**: exact-boundary matching preserves safe identifiers and credential-free public URLs; quoted `Bearer`/`Basic` values retain surrounding quotes and delimiters; redaction markers are idempotent.
- **Filesystem write invariants**: guidance now requires lexical plus canonical containment, traversal/symlink rejection, same-directory atomic rename with cleanup, no outside-root mutation on rejection, and canonical `realpath` returns.

### Validation

- `npm test` passes 304 tests.
- Docs validation reports no broken relative links; release guidance remains under the 800-line documentation limit.

## [0.16.0-rc.1] - 2026-08-07

### Added

- **Addressing opt-in and reinstall preservation**: addressing remains user-configurable and is preserved across reinstall when no new choice is made.
- **Tier-aware `hapo:develop` gates**: Light, Standard, and Deep execution tiers now define who runs checks and the feature ship point.
- **Unified review verdicts**: review payloads use `PASS | FAIL | BLOCKED`; BLOCKED stops without blind retries.
- **Git staged-secret scanner**: added-lines-only parsing maps source lines and redacts secret values.

### Changed

- **Slim always-on instructions**: made `AGENTS.md` the shared instruction surface, reduced Claude/Codex/OpenCode templates to project gotchas plus runtime-specific guidance, and added `Commands`, `Do not touch`, and `Slow or expensive` scaffolding stubs.
- **Canonical instruction install**: root `AGENTS.md` stores one shared `src/common/AGENTS.md` core block for Claude, Codex, and OpenCode installs; each runtime keeps its own managed block and user content is preserved.
- **Runtime agent rename**: `god-developer` → `implementer`; existing users with modified or untracked old files keep them and receive a warning, while pristine managed files are pruned.
- **Flash state semantics**: `--flash` stores `implemented_unverified` as `status: "in_progress"` with `FLASH_UNVERIFIED`; `/hapo:test` must prove a task before it can become `done` or unblock dependents.
- **Review and installer safety**: malformed managed markers roll back transactionally, and locale overrides are opt-in or restored from saved runtime state.
- **Git skill guidance**: tracked secrets are stopped for rotation and user decision; untracked secrets receive `.gitignore` guidance instead of automatic index removal.
- **Trimmed dynamic reminders**: kept only configured language, plans/docs paths, and `docs.maxLoc` in prompt hooks; trimmed Claude subagent context to paths, language, and skill venv guidance.

### Fixed

- **Instruction hook safety**: Claude, Codex, and OpenCode rules hooks now inject nothing and exit 0 when their runtime configuration is missing, malformed, or unreadable. Claude subagent paths now prefer payload `cwd` over stale `PROJECT_ROOT`.
- **OpenCode instruction localization**: OpenCode managed instructions now receive `--lang` and addressing updates using OpenCode-specific markers.
- **Runtime gotchas**: Claude, Codex, and OpenCode installed instructions now document project-local skill paths, macOS/Linux and Windows Python venv commands, and the rule to edit project-local skills instead of global `~/.claude/skills`.
- **Combined instruction installs**: root `AGENTS.md` now stores shared core once with a dedicated marker; Codex and OpenCode blocks remain runtime-specific and idempotent across repeated installs.
- **Shipped-output self-tests**: installer fixtures now verify all three runtimes, missing-runtime silence, language localization, managed markers, evidence contracts, and combined-install idempotence.

## [0.15.2] - 2026-07-29

### Fixed
- **Codex hooks on native Windows**: every `commandWindows` now uses a `cmd.exe`-safe Node launcher bound at install time to the project's canonical `.codex/hooks` path. It needs neither Git nor POSIX `$()` substitution, works from nested session directories, and cannot be redirected to an untrusted nested hook tree. This removes the repeated `SessionStart`, `UserPromptSubmit`, and `PreToolUse` exit-code-1 failures before their hook scripts start.
- **Skill dependency setup on native Windows**: npm and npx `.cmd` launchers now run through `%ComSpec%` for skill-local installs plus Puppeteer/Playwright browser setup. Installer failures also include the actionable npm or spawn error code instead of referring to a log that was never written.
- **Node 18 installer compatibility**: pinned the last CommonJS-compatible `@clack/prompts` line so the installer matches its declared Node `>=18` runtime contract.

## [0.15.1] - 2026-07-29

### Changed
- **Release metadata**: bumped `@haposoft/cafekit` to `0.15.1` after validating the published `0.15.0` Claude Code and Codex CLI install surfaces. This version-only change does not alter installer or runtime behavior.

## [0.15.0] - 2026-07-29

### Added
- **Native Codex CLI runtime**: `--platform codex` installs Codex-native skills in `.agents/skills/`, auto-discovered custom agents in `.codex/agents/*.toml`, lifecycle hooks, rules, scripts, references, runtime metadata, and a managed CafeKit block in root `AGENTS.md`. Skills use `$hapo-*`/`/skills`; no `.codex/config.toml` or global trust mutation is required.
- **Codex lifecycle guardrails**: native `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `SubagentStart`, `SubagentStop`, and `Stop` handlers port routing, spec/task enforcement, docs reminders, state recovery, inspect limits, and privacy protection.

### Changed
- Installer platform registry now supports Claude Code, Codex CLI, and OpenCode together. Codex uses split managed roots (`.codex/` + `.agents/`), root `AGENTS.md` block coexistence, platform-prioritized locale restore, symlink-safe backup/write paths, and source executable-bit preservation.
- Same-version installs now run a selective refresh instead of exiting or implicitly enabling force overwrite. User-modified files remain intact unless `--force-overwrite` is explicitly supplied.

### Fixed
- Codex privacy approval is one-time and atomically bound to the session, tool, and exact canonical sensitive-path set. Native `apply_patch` input variants and move destinations are covered without treating harmless prose that mentions `.env` as access.
- Codex session state, locks, resume context, and archives are isolated by a SHA-256 namespace per session. Malformed or duplicated CafeKit markers in `AGENTS.md` fail safely without consuming project-owned bytes.

### Validation
- Full package self-tests, clean-install/package checks, and real Codex CLI 0.145 smoke tests passed for native skill discovery, custom-agent delegation, lifecycle hooks, and sensitive-file blocking.

## [0.14.2] - 2026-07-29

### Added
- **Parallel Wave Mode for `hapo:develop`** (opt-in `--parallel [N]`): independent spec tasks run concurrently — waves computed from `task_registry.dependencies` with a single-writer-per-file rule (cap 3 default / 5 max), one implementation worker per task in an isolated git worktree, the unchanged Stage A+B quality gate running inside each worktree before merge, spike-verified `git cherry-pick` merge-back with explicit worktree cleanup, a post-merge integration check gating each wave, and orchestrator-only spec-state writes. Sequential default untouched; sequential fallback when isolation is unavailable; escape hatch `"develop": { "parallel": false }` in `.claude/runtime.json`. New operating procedure: `skills/develop/references/parallel-waves.md`.

### Fixed
- **Claude installer safety**: project-root `CLAUDE.md` is now managed as an idempotent marked block instead of a whole owned file, preserving project instructions during install and upgrade. Transaction snapshots record absent targets too, so failed fresh installs remove partial artifacts and reported phase errors trigger rollback.
- **Claude privacy hook contract**: sensitive direct and Bash access now returns Claude Code's native `permissionDecision: "ask"` response. Resolved symlink targets take precedence over exempt-looking aliases, and the inspect hook no longer duplicates `.env` policy.
- **Spec completion receipts**: new tasks use `Verification: PENDING`; completion requires `Verification: PASS` or a compatible successful legacy receipt, while explicit failures, non-zero exit codes, invalid timestamps, and fence-only evidence are rejected. Cache transitions now preserve reopened-task gating.
- **Session state changed files**: Stop snapshots merge tracked modifications with untracked, non-ignored files before applying the display cap.
- **Installer preserves configured locale on non-interactive upgrade**: `selectLanguage` returned before restoring the saved locale when run with `--yes`, so every upgrade reset `locale.responseLanguage` to `en` (reproduced on 0.14.0 and 0.14.1). Saved-locale restore now runs regardless of interactivity, plus a hardening guard in `patchRuntimeLocale` never downgrades a configured label when the run made no explicit language choice. Covered by a live installer regression fixture proven to fail on the unpatched code.
- **Statusline context bar on 1M-context models**: the autocompact reserve was a hard-coded 45000 tokens (22.5% of a 200k window); it is now proportional (`0.225 × context_window_size` from the payload), so 1M windows are no longer treated as 200k. 200k behavior unchanged.

### Changed
- **Slim-flow batch (audit §3.6)**: diet `hapo:specs` SKILL (~662→≤450 lines) by collapsing validator restatements to Step 8.5 pointers; slim `docs-sync` banners (cjs + OpenCode ts) to compact English (no ALL-CAPS/URGENT); routing rules reduced to ambiguous-cases-only tables; thin `inspect` internal-mode prose; canonicalize task evidence heading to `## Evidence` (legacy aliases still parse in hooks/validator only); contract markers MUST for BE/FE specs + validator WARN when ≥5 tasks lack `<!-- contract: -->` blocks.
- **`spec` toggles unified and documented**: `runtime.json` template now lists `spec.{scaffold_guard, completion_gate, tollgate}`; the Claude `spec-state.cjs` reminder honors `spec.tollgate: false` (same key the OpenCode plugin already used). Dead `skills.research.useGemini` key removed from the template and config defaults (the research skill uses native WebSearch). `paths.plans` documented.
- **`usage.cjs` marked experimental**: the OAuth usage endpoint is undocumented and may break without notice; header now states the degradation contract (`status:"unavailable"`, statusline hides the segment) and the disable switch.
- Legacy `Task`-tool prose modernized to the `Agent` tool in develop/test/hotfix skill text (deliberate backward-compat notes in `CLAUDE.md` and `subagent-patterns.md` kept). `inspector` and `debugger` agents now carry `memory: user` like `researcher`.

### Removed
- **Legacy `archive-command/` tree** (1,680 lines, 12 files): the pre-skill command-based spec workflow, superseded since the skills migration and never installed by the manifest. Vestigial `sourceSubdir` reference and its self-test assertion cleaned.

### Added
- **Self-test: settings/manifest hook consistency check** — every `hooks/*.cjs` registered in the settings template must exist in the payload and in `migration-manifest.json` `runtime.files`, and vice versa (schema-drift tripwire; 11 hooks verified).

## [0.14.1] - 2026-07-17

### Fixed
- **Restored `hapo:delegate` on the release line**: the skill shipped in 0.13.4 (published from its feature branch) but was absent from 0.14.0 (published from `dev` before the branch merged). 0.14.1 includes the delegate skill, its Codex/Grok references, routing entries, and the installer dual-layer gitignore hardening from the same branch (PR #68). No new functionality vs 0.13.4 + 0.14.0 combined.

## [0.14.0] - 2026-07-17

### Added
- **`spec-gate.cjs` (Stop completion gate)**: blocks turn end when *newly-done* tasks lack a verification receipt in their task markdown (`Status: done`, Evidence section with real proof — no `{{...}}` placeholders — plus non-empty `task_registry[].completed_at`). Loop-safe via `stop_hook_active`; first run (no cache) seeds history without blocking so legacy specs adopt cleanly. Escape hatch: `"spec": { "completion_gate": false }` in `.claude/runtime.json` (missing key keeps the gate ON). Registered first on the existing `Stop` hooks list (before `state.cjs`). Follow-up idea: a dedicated `TaskCompleted` event is not used here — its output contract is unverified on the target Claude Code version.
- **OpenCode `task-scaffold-guard.ts` plugin**: ports Claude `task-scaffold-guard.cjs` — hard-blocks `write` and `apply_patch` creating `specs/<feature>/tasks/task-*.md`, forcing generation via `spec-scaffold.cjs` then Edit-fill. Also gates `edit` on a **non-existent** task file: OpenCode's `edit` can create files (unlike Claude's Edit — smoke-verified on opencode 1.17.15), so edit-creation is blocked while stub-filling stays allowed. Safety valves: runtime escape hatch (functional but **not advertised in the block message** — a smoke test proved the model reads the advertised override and disables the guard itself), fail-open if the scaffold script is missing, actionable block message. Auto-discovered by the OpenCode installer.
- **OpenCode `spec-state.ts` plugin**: ports Claude `spec-state.cjs` tollgate via `chat.message` — injects state-sync reminder (fingerprint gate: one-line when unchanged, full URGENT block when phase/done-total changes). Injected parts are schema-complete (`id`/`sessionID`/`messageID`) — a bare `{type,text}` part crashes the whole user turn ("invalid user part before save"). Disable with `"spec": { "tollgate": false }` in `.opencode/runtime.json`. End-to-end verified on opencode 1.17.15 (tollgate text reaches the model).

### Removed
- **`generate-graph` and `impact-analysis` skills** (unused) plus the orphaned `scripts/browser-tool.cjs`. All routing rules, OpenCode command wrappers, manifest entries, and self-test expectations cleaned; "blast radius / side effects" intent now routes to `hapo:inspect`. Existing installs are cleaned automatically on upgrade via new `obsolete.runtimeFiles` entries.

### Fixed
- **Claude `task-scaffold-guard.cjs`**: block message no longer advertises the `runtime.json` override (same self-disarm vector proven in the OpenCode smoke test — the model flips the flag instead of scaffolding). The escape hatch remains functional for humans.
- **OpenCode compaction banner / AGENTS.md**: no longer instruct the unavailable Claude `AskUserQuestion` tool; map to OpenCode built-in `question` (and `TodoWrite` → `todowrite`, `Task` → agent/subtask flow).
- **specs SKILL**: `--validate` dispatch said "MUST NOT execute Steps 1-8" while jumping to Step 8 — corrected to 1-7.
- **ui-ux-designer agent**: `search.py` invocations used the dev-monorepo path; now use the installed `.claude/skills/` path via the skills venv.
- **Model IDs unified on the `gemma-4-31b-it` family** across ai-multimodal, frontend-design, and inspect (SKILL bodies, references, `.env.example`, script defaults). The release-era runtime configuration was the single source of truth; previously three sources disagreed.
- **Installer i18n**: unsupported `--lang` codes now fall back to English (previously Japanese).
- **Installer settings merge**: managed hooks merge per command keyed by matcher entry — a command added to an existing matcher is appended on upgrade (the old dedupe judged the whole entry duplicate by its first command). Malformed user `settings.json` no longer aborts the install; the merge is skipped with a warning.
- **`validate-docs.cjs`** exits 1 on broken relative links (previously always exit 0).
- **`validate-spec-output.cjs`** verifies every `<!-- contract:NAME -->` tagged block in a task, not just the first fenced block. Multi-contract tasks must tag each copy (untagged → error); tagged-but-undeclared blocks warn; single-contract legacy format unchanged. Covered by a new self-test fixture (138 tests total).
- **Document skills attribution**: `pdf`/`pptx`/`docx`/`xlsx` frontmatter `metadata.author` now credits `Anthropic, PBC — adapted by Haposoft` (the bundled `LICENSE.txt` files are Anthropic's; the field previously claimed haposoft).
- **OpenCode session plugin**: the compact-recovery banner instructed the Claude-only `AskUserQuestion` tool, which `AGENTS.md` declares unavailable in OpenCode — it now tells the agent to ask the user directly in chat.
- **frontend-design skill**: frontmatter pointed at a non-existent `LICENSE.txt`; corrected to `license: MIT` (no Anthropic-derived content found in the skill folder).

### Changed
- **`spec-state.cjs` tollgate reminder slimmed**: state-change path is now a compact English block (≤7 lines: feature, phase, task counts, next unblocked task, sync/validate rule, Stop-gate note). Removed the red ALL-CAPS / bilingual MANDATORY wall (`URGENT`, `BẮT BUỘC`, `CẤM`). One-line unchanged-fingerprint path is unchanged. Completion enforcement moved to `spec-gate.cjs` on Stop.
- Installer obsolete mechanism removes directories recursively and prunes ownership-manifest entries by prefix (`tracker.prunePrefix`), enabling skill-level cleanup on upgrade.

## [0.13.4] - 2026-07-15

### Added
- **`hapo:delegate` skill**: dispatch a scoped implementation task from Claude Code to an external agent CLI (**Codex** or **Grok**). Covers file-based task briefs, non-interactive dispatch, minimum permissions, background monitoring/resume, and **independent verification** of the returned work (agent claims are not evidence).
- Codex / Grok reference guides under `skills/delegate/references/` with verified CLI flags and pitfalls.
- Workflow routing: assign/offload intents map to `/hapo:delegate` in `skill-workflow-routing.md`.
- `migration-manifest.json`: `delegate` added to required skills so the installer ships it.

### Changed — Installer gitignore (runtime out of git by default)
- **Root `.gitignore`**: `ensureGitignore` now also adds `.claude/` and `.opencode/` so the local CafeKit payload is not committed. Reinstall with `npx @haposoft/cafekit` on each machine. Existing equivalent forms (`.claude` without trailing slash) are treated as already present.
- **In-folder `.claude/.gitignore` / `.opencode/.gitignore`**: expanded template (`src/claude/gitignore`) with layered ignores for secrets, skill venvs/`node_modules`, session state, hook/plugin logs, and update cache — defense in depth for force-adds and partial un-ignores.

### Docs
- Audit note: `docs/audit-cafekit-vs-claude-code-2026-07.md` (full package inventory vs Claude Code practices as of v0.13.2).
- Installer architecture + package README document the dual-layer gitignore policy.

## [0.13.3] - 2026-06-22

### Added
- **Validator placeholder gate (`validate-spec-output.cjs`)**: a task file that still carries an unfilled `{{...}}` scaffold placeholder now hard-fails (previously a prompt-only DoCT rule); a leftover `.../` path fragment warns. Fill-side complement to the scaffold-guard hook — it proves every scaffolded stub was actually completed, closing the "stub created but not filled" gap.

### Changed
- Self-tests realigned to the Specs-v2 `SKILL.md` wording (`validate guardrail`, `init-is-never-a-stop-point`): the invariants are unchanged, only the asserted phrasing.
- `skills/specs/SKILL.md` Step 7: dropped the misleading "scaffold cuts output tokens" claim — scaffold enforces process discipline, not a token cut.

## [0.13.2] - 2026-06-21

### Added — Enforce scaffold on task creation
- **`task-scaffold-guard.cjs` (PreToolUse hook)**: hard-blocks any `Write` whose path matches `specs/<feature>/tasks/task-*.md`, so task files can only be created via `spec-scaffold.cjs` and then `Edit`-filled. Closes the dodge where the model hand-`Write`s task files and bypasses the (previously opt-in) scaffold step. Narrow scope: only the `Write` tool on a task-file path is blocked; `Edit`/`MultiEdit` and `Write` to any other file are untouched, and the scaffold script (writing via Node fs through Bash) is never blocked.
- **Three safety valves**: fail-open when `spec-scaffold.cjs` is absent (a hook shipped without its script must not deadlock task creation); actionable block message carrying the exact scaffold command; escape hatch via `"spec": { "scaffold_guard": false }` in `.claude/runtime.json`.

### Changed
- `settings/settings.json`: registered the guard under a dedicated `Write` matcher in `PreToolUse` (separate entry so the settings-merge dedupe does not swallow it).
- `migration-manifest.json`: declared `hooks/task-scaffold-guard.cjs` in `runtime.files` so the installer ships it alongside `spec-scaffold.cjs`.
- `skills/specs/SKILL.md` Step 7: scaffold is now stated as **mandatory** (raw `Write` to a task file is blocked), not a suggestion.

### Notes
- Enforces *process discipline* (every spec goes through scaffold; `task_files`/`task_registry` stay consistent), not a large token cut — task content is still emitted via `Edit`.

## [0.13.1] - 2026-06-21

### Added — Specs v2 (quality + grounding + output-cost)
- **Layer 2 grounding (`spec-ground.cjs`)**: deterministic check that greps the real work tree to verify every `Related Files` path a task cites (Modify/Delete/Read) exists, or is Created earlier in the spec. Active-grep, not opt-in. Wired into Step 8.5 + `--validate`. `--root` for monorepo specs.
- **Spec scaffolding (`spec-scaffold.cjs`)**: generates spec.json + doc templates + task stubs so the model Edit-fills placeholders instead of hand-Writing whole files (cuts the dominant output-token cost). `--tasks-only` merges into an existing spec without overwriting filled tasks.
- **Execution Tier (Light/Standard/Deep)**: auto-scales research/discovery/review depth so small specs skip full-pipeline overhead; recorded in `design_context.execution_tier`. Quality floor never skips.
- **Evidence-gated red-team**: findings without a concrete task/section citation are auto-rejected.
- **Definition of a Complete Task (DoCT)**: explicit quality bar mapping each completeness element to its enforcing mechanism.
- **Frontend Fidelity Rule**: FE tasks with a provided visual reference must reproduce it faithfully (concrete hex/font/spacing/verbatim text + `match <reference>` constraint). Conditional — brownfield reuse unaffected.
- **Complexity Smell Check (by numbers)**: quantitative YAGNI tripwires (>8 files / >2 services / >12 tasks → challenge; >15 → split).

### Changed
- **Literal `R{N}.{M}` is the default requirement format** (template + Step 5), waking per-criterion coverage that was previously dodged via bare numbered lists.

### Notes
- All new validator/grounding checks are opt-in/progressive or active-grep — legacy specs are unaffected and continue to pass. Spec structure (spec.json + requirements/design/research/tasks) unchanged.

## [0.13.0] - 2026-06-18

### Changed
- **`hapo:specs` pipeline streamlined to 9 steps.** Removed the Task Hydration step (old Step 8): it created session-scoped Claude Tasks that died with the session and were re-derived from task files anyway, while `hapo:develop` reads task files directly. Task files + `spec.json.task_registry` remain the single source of truth.
- **Lower per-turn context cost.** The `spec-state` tollgate hook now emits its full block only when spec state changes (phase or done/total tasks); unchanged turns get a one-line reminder.
- **Leaner skill body.** De-duplicated `SKILL.md` finalization/checklist rules already enforced by the validator, and merged `rules/tasks-parallel-analysis.md` into `rules/tasks-generation.md` (one fewer rule file). No behavior change.

### Added
- **Deterministic validator hardening** (`validate-spec-output.cjs`):
  - Fails when `timestamps.requirements_done` / `design_done` / `tasks_done` reuse `timestamps.init`.
  - Verifies acceptance-criterion coverage at sub-level (e.g. `R3.4`), not just the requirement group — opt-in when `requirements.md` uses explicit `R{N}.{M}` literals.
  - Detects cross-layer contract drift: a `<!-- contract:NAME -->` block in `design.md` must be copied verbatim by every task declaring `Contracts: NAME`; divergent copies or unknown names fail. Opt-in via markers; documented in `templates/design.md`.

### Notes
- All new validator checks are opt-in / progressive — specs in the legacy format are unaffected and continue to pass.

## [0.11.11] - 2026-06-08

### Changed
- `hapo:specs` entry/dispatch redesign. The flag surface is now exactly four: `--auto`, `--validate`, `--status`, `--archive`. The bare verbs `status` / `archive` / `resume` and `--validate` remain as silent back-compat aliases.
- Default behavior of `/hapo:specs <description>` changed: instead of always running end-to-end, it now uses **Interactive State Discovery** (detect unfinished specs → continue vs create) and asks a **Creation Mode** before running.
- Spec artifacts are now **canonical in English** regardless of the session response language (`spec.json.language` defaults to `en`; `ears-format.md` and the runtime `CLAUDE.md` updated accordingly).

### Added
- **Creation Mode Gate** for `hapo:specs`: choose how far a run goes — `Auto (→ Tasks)`, `Stop after Design`, or `Step by step`. Early stops emit a Paused Block and leave `ready_for_implementation = false`; re-running `/hapo:specs` resumes from `current_phase`.
- `--auto` flag: non-interactive run that creates (or resumes an unfinished spec) and goes end-to-end to Tasks with auto-approval.
- `hapo:develop` auto-trigger now calls `/hapo:specs <feature> --auto` so mid-implementation spec creation stays non-interactive.
- **Translation mirror**: when the configured language (`.claude/settings.json` → `language`) is not English, an interactive run offers a reference-only duplicate of the spec under `specs/<feature>/i18n/<lang>/`, kept in sync with the English canonical (`spec.json.translation`, `references/translation-mirror.md`). The mirror is never validated and never a source of truth.

### Notes
- The 10-step pipeline, deterministic validator, templates structure, and `spec.json` task contract are unchanged — this release changes how the pipeline is invoked, where it can stop, and the canonical language (plus an optional translated mirror).

## [0.9.7] - 2026-06-01

### Changed
- The generated addressing section in `CLAUDE.md` is now written in English (heading `## Addressing (Context Overflow Indicator)` and an English instruction); only the address term itself stays as the user entered it.
- The section matcher keys off the shared `Context Overflow Indicator` marker, so reinstalling over an older Vietnamese section replaces it in place without duplicating.

## [0.9.6] - 2026-06-01

### Fixed
- Addressing configuration now writes to the project-root `CLAUDE.md` instead of the non-existent `.claude/CLAUDE.md`, so the term entered during install (`đại ca`, etc.) is actually applied.
- Shortened the generated addressing section to a single-line instruction; `docs/addressing.md` updated to reference the correct `CLAUDE.md` location.

## [0.9.5] - 2026-05-31

### Added
- Addressing (xưng hô) configuration as a context-overflow indicator:
  - Installer asks a single question for how the AI should address the user (e.g. `boss`, `sir`, `anh`, `đại ca`), writing the rule directly into the runtime `CLAUDE.md`. Leaving it blank skips the section entirely.
  - When the model stops addressing the user as configured mid-session, it signals that the context window has likely been compacted/truncated and suggests `/clear`.
  - Input is validated to letters and spaces; invalid entries are skipped.
- `docs/addressing.md` documents the feature, configuration, and overflow-detection behavior.

## [0.9.3] - 2026-05-29

### Added
- Added `hapo:specs` planning decision frameworks:
  - `ask-user-question-gates.md` defines when specs must pause for user-owned decisions and when evidence/research should answer instead.
  - `phase-decision-matrix.md` guides implementation slices/task clusters such as R0 foundation, risk spikes, vertical slices, integration gates, and verification gates.
  - `task-scoring-rubric.md` scores candidate tasks for priority, split/merge, spike needs, dependencies, parallel eligibility, and evidence depth.

### Changed
- `hapo:specs` now loads the decision frameworks during description analysis, scope inquiry, design, task breakdown, and validation review.
- `tasks-generation.md` now requires pre-generation decision gates before writing `tasks/task-R*.md` files.

## [0.9.2] - 2026-05-28

### Fixed
- `hooks/state.cjs` no longer emits "Agent Result: unknown" sections (skipped at `SubagentStop` when `agent_type` is missing or `unknown`) and caps retained agent sections at 3 most recent. Also limits `Key Files Modified` to top 5 entries. Reduces SessionStart payload re-injection across resume/compact events.

## [0.9.1] - 2026-05-27

### Added
- Added `hapo:question` / OpenCode `/question` as the standard evidence-backed Q&A skill for source code, docs, specs, config, dependencies, and external technical knowledge.
- OpenCode installs now ship CafeKit runtime plugins under `.opencode/plugins/`:
  - `privacy-block.ts` — blocks reads of `.env`, key, credential, and token files via `tool.execute.before`; mirrors the Claude `privacy-block.cjs` JSON-marker UX so assistants prompt the user before retrying via `bash cat`.
  - `inspect-block.ts` — blocks reads/globs that target heavy dirs (`node_modules`, `.next`, `dist`, …) and excessively broad glob patterns; allows approved build/package-manager commands.
  - `docs-sync.ts` — on `session.created`, writes a banner to `.opencode/session-banner.md` when source code exists without `docs/` or when `docs/.sync_hash` is stale.
  - `session.ts` — writes project type / package manager / framework / git branch banner; emits the compaction warning on `session.compacted`.
  - `state.ts` — loads `.opencode/session-state/latest.md` on `session.created`, refreshes on `tool.execute.after` for state-shaping tools (`todowrite`, `task*`), and archives on `session.idle`.
- Installer now writes `.opencode/package.json` with `@opencode-ai/plugin ^1.15.11`; OpenCode runs `bun install` automatically at startup.

### Changed
- Standardized the temporary `qs` skill surface back to `question` across Claude Code, OpenCode, package docs, and cafekit-web docs.
- `normalizeOpenCodeBody` now rewrites `hooks/.logs/` → `plugins/.logs/` so the OpenCode `.gitignore` ignores plugin log output rather than the legacy hook log path.

### Gaps (documented, intentionally unported)
- `rules.cjs`, `agent.cjs`, `spec-state.cjs`, and the prompt half of `usage.cjs` remain Claude-only — OpenCode has no equivalent for `UserPromptSubmit` / `SubagentStart`. Equivalent guidance lives in `AGENTS.md` + `.opencode/rules/*` (skill workflow + domain routing) so OpenCode users still get the routing and spec-drift reminders, just statically rather than via a runtime hook.
- The Claude statusline (`status.cjs`) remains Claude-only.

## [0.9.0] - 2026-05-26

### Changed (breaking)
- OpenCode installs are now self-contained under `.opencode/`. Skills, rules, scripts, references, `runtime.json`, and `.gitignore` previously written to `.claude/` are now installed to `.opencode/skills`, `.opencode/rules`, `.opencode/scripts`, `.opencode/references`, `.opencode/runtime.json`, and `.opencode/.gitignore`.
- Text assets copied into `.opencode/` are rewritten on copy so internal references and Windows path variants point at the OpenCode runtime layout (`CLAUDE.md` → `AGENTS.md`, quoted `.claude` literals → `.opencode`).
- Installer now prints a warning when an existing `.claude/` directory is detected during an OpenCode-only install so users can clean up the legacy layout manually.

### Fixed
- OpenCode skill installs now strip the Claude-only `hapo:` prefix from `SKILL.md` `name` frontmatter so skills satisfy OpenCode's strict `^[a-z0-9]+(-[a-z0-9]+)*$` validation and match the containing directory name.

### Migration
- Existing OpenCode users upgrading from 0.8.17 may safely delete the legacy `.claude/` directory after re-running the installer; the OpenCode runtime no longer reads from it.
- Combined installs (Claude + OpenCode) continue to write both `.claude/` and `.opencode/` as independent self-contained runtimes.

## [0.8.17] - 2026-05-26

### Changed
- Replaced the secondary installer platform option from Antigravity to OpenCode.
- OpenCode installs now write `.opencode/commands`, converted `.opencode/agents`, root `AGENTS.md`, merged `opencode.json`, shared `.claude/skills`, `.claude/rules`, and `.claude/scripts`.
- OpenCode commands now use prefix-free command names, bind to matching CafeKit agents with `agent`/`subtask`, and use OpenCode `permission` frontmatter for skill/task access.
- OpenCode setup now supports project-local model configuration through `OPENCODE_MODEL`, `OPENCODE_DEFAULT_MODEL`, or installer input.

### Removed
- Removed the legacy Antigravity source bundle from packaged install assets.

## [0.8.16] - 2026-05-25

### Changed
- Replaced the automatic scoring-based `skill-router` hook with Research-style workflow/domain routing rules and a generated skill catalog script.
- Installer upgrades now remove obsolete `skill-router` runtime files and settings hooks from existing projects.

### Removed
- Removed `hooks/skill-router.cjs` and `hooks/lib/skill-router-routes.cjs` from the Claude runtime bundle.

## [0.8.15] - 2026-05-23

### Added
- Added `hapo:docs` for project documentation workflows, including `reconstruct` mode for source-backed as-is system documentation with evidence, confidence, and unknown tracking.
- Expanded `hapo:docs` normal-docs workflow into detailed `init`, `update`, and `summarize` phases with source scouting, docs reading, size checks, docs validation, and runtime docs-root support.
- Added reconstruct templates, a self-contained `overview.html` review dashboard, source snapshot/review metadata, and a deterministic as-is bundle validator.
- Added skill-router coverage for project docs, legacy/as-is documentation, and source-code-to-docs prompts in Vietnamese, English, and Japanese.

### Changed
- Switched explicit `hapo:docs` mode selection to flag forms such as `--init`, `--update`, `--summarize`, and `--reconstruct`.

## [0.8.13] - 2026-05-22

### Changed
- Unified CafeKit runtime configuration on `.claude/runtime.json` for Claude Code projects.
- `hapo:skill-router`, statusline rendering, docs sync, and usage tracking now read project runtime settings consistently from the installed runtime bundle.

### Fixed
- `hapo:skill-router` now respects `hooks.skill-router` from `.claude/runtime.json`.
- `docs-sync` now honors `paths.docs`, `usage` resolves runtime config from hook `cwd`, and `statuslineColors` now actually controls statusline color output.

## [0.8.11] - 2026-05-19

### Changed
- Hardened `hapo:specs` task validation so generated tasks must keep the full CafeKit task shape: `Context`, `Constraints`, `Related Files`, `Completion Criteria`, `Evidence`, runtime reachability proof, and `Risk Assessment`.
- Prevented complex specs with 5+ tasks from becoming implementation-ready until `/hapo:specs --validate` completes Red Team + Validate and persists validation state.
- Installed `.claude/.gitignore` from the Claude runtime bundle so generated session state, hook logs, caches, local env files, and skill dependencies stay out of commits.

## [0.8.10] - 2026-05-19

### Added
- Added installed CafeKit version tracking in `.claude/cafekit.json` / `.agent/cafekit.json`, including current version, previous version, install timestamps, platform metadata, and reproducible `npx @haposoft/cafekit@<version>` install command.

### Changed
- Strengthened `hapo:specs --validate` so deterministic validator failure blocks PASS, `ready_for_implementation`, and `/hapo:develop` handoff.

## [0.8.9] - 2026-05-19

### Added
- Added a deterministic `validate-spec-output.cjs` validator for generated `hapo:specs` artifacts. It blocks boolean `scope_lock`, stale `tasks` arrays, stale or incomplete `task_registry`, missing `research.md` evidence summaries, all-`R0` feature task sets, and task files without evidence.
- Added self-test fixtures that prove a compact valid spec passes and a triage-dashboard-like invalid spec fails.

### Changed
- Simplified the task template toward the v0.7.29 super-admin style: `Context`, `Steps`, `Requirements`, `Related Files`, `Completion Criteria`, `Evidence`, and `Risk Assessment`.
- Relaxed task grouping so task IDs follow implementation flow while requirement coverage remains explicit in each task, avoiding over-fragmentation by requirement number.
- Updated specs, develop, test, and review guidance to treat `Evidence` as the primary task proof section while still accepting `Task Test Plan & Verification Evidence` and legacy `Verification & Evidence`.
- Added task-level test type guidance so unit, component, integration, E2E/UI, visual, accessibility, smoke, regression, performance, and security checks are applied only when the task risk/surface requires them.

## [0.8.8] - 2026-05-18

### Changed
- `hapo:specs` now requires runtime reachability proof for task outputs and final integration coverage for UI/app/runtime workflows.
- `hapo:develop` now performs task-aware source scouting for every task and runs a final integration scout before reporting completion.
- `hapo:develop` quality gate now separates spec compliance review from code quality review, with scope drift and orphaned runtime artifacts treated as blocking failures.
- `hapo:test` now supports spec-aware feature verification via `/hapo:test <feature>` or `/hapo:test specs/<feature>`.

### Fixed
- `hapo:specs --validate` handoff text now consistently points to `/hapo:develop <feature>` instead of legacy approve/spec aliases.

## [0.8.7] - 2026-05-18

### Fixed
- Hardened the `hapo:specs` output contract to keep generated specs on `spec.json` / `spec-state.json` and CafeKit task filename conventions.
- Strengthened self-tests around spec artifact names and legacy output redirects.

## [0.8.6] - 2026-05-18

### Fixed
- `hapo:specs <feature-description>` now explicitly continues past Init into requirements, design, tasks, and finalization.
- Legacy `spec-init` output now redirects to `/hapo:specs resume <feature>`.
- Skill self-tests now cover the init-continuation and legacy-command redirect semantics.

## [0.8.5] - 2026-05-18

### Fixed
- `hapo:specs --validate` now explicitly forbids stale `/sdd:execute-spec` handoff text and keeps the approved next step on `/hapo:develop <feature>`.
- Validation now treats non-CafeKit task filenames such as `tasks/R0-1-...` as invalid and requires `tasks/task-R0-01-...` style task paths.
- Removed the remaining `/sdd:spec-requirements` marker from the requirements template.

## [0.8.4] - 2026-05-18

### Fixed
- `hapo:specs` now explicitly locks its completion handoff to `/hapo:develop <feature>` and forbids legacy `/work` or `/code` next-step suggestions.
- `spec-maker` now reinforces the same CafeKit-native handoff when reporting generated specs.
- Skill self-tests now include static semantic checks for the `hapo:specs` implementation handoff.

## [0.8.3] - 2026-05-18

### Changed
- Claude Code subagent guidance now uses the current `Agent` invocation shape while retaining legacy `Task` compatibility notes.
- `spec-maker` now reads installed `.claude/skills/...` paths directly and avoids nested subagent orchestration from inside a subagent.
- Research, develop, test, hotfix, and inspect workflow references now distinguish subagent invocation, task-list tracking, and Bash command execution more clearly.

### Fixed
- Agent `tools:` allowlists no longer include unsupported tool names or nested subagent declarations.
- `hapo:research` now uses `Agent` for researcher delegation and reserves `TaskCreate` for task tracking.
- `hapo:inspect` now points runtime configuration at `.claude/runtime.json` in installed projects.
- State hooks now listen for current `Agent` tool usage in addition to legacy task/state tools.

## [0.8.1] - 2026-05-18

### Changed
- `hapo:specs` now uses an evidence-first gate before requirements: targeted codebase scout for existing-code changes and current external research for fast-moving or third-party decisions.
- `research.md` now records codebase evidence, external/current research, selected decisions, rejected alternatives, and downstream task/test implications.

## [0.8.0] - 2026-05-17

### Added
- `hapo:brainstorm` now runs as a scout-first pre-spec workflow for unclear ideas, architectural choices, and scope gates.
- `brainstormer` now acts as a specialist advisory agent for architecture pressure-testing inside the brainstorm workflow.
- Skill self-tests now run bundled Chrome DevTools and PDF script tests through `pnpm test`.
- `hapo:git finish` guidance documents verified branch closeout options.
- Hook protocol guidance documents privacy-block handling without expanding the main Claude runtime rules.

### Changed
- `hapo:specs` now routes unclear ideas and unresolved architecture decisions to `hapo:brainstorm` before creating spec artifacts.
- Specs, develop, test, review, and sync workflows now use `Task Test Plan & Verification Evidence` for task-level proof.
- Claude runtime rules were simplified around scout-first work, fresh verification, root-cause analysis, and concise reporting.
- Public docs now surface `hapo:brainstorm` in command references and quickstarts.

### Fixed
- Web docs lint and build issues around image usage, hooks, unused imports, and dependency overrides.

## [0.7.29] - 2026-05-05

### Fixed
- `hapo:develop` now invokes the bundled `inspector` agent instead of the non-existent `inspect` agent during codebase scouting.

## [0.7.25] - 2026-04-16

### Changed
- `hapo:specs` now maintains `task_registry` machine-state in `spec.json` alongside `task_files`
- `hapo:specs --validate` now requires a reconciliation audit before marking validation complete or enabling implementation readiness
- task hydration, sync, develop, and the active-spec hook now understand requirement-driven `task-R*.md` files and shared per-task machine state

### Fixed
- provider drift such as stale `Claude API` / `Haiku` wording is now treated as a validation failure outside `research.md`
- delete-data specs now require a single canonical deletion/retention policy instead of mixed task-level interpretations
- legacy `task-01` / `task-02` references were removed from Claude Code-facing protocols and docs

## [0.7.23] - 2026-04-15

### Added
- **hapo:generate-graph** bundled into the Claude Code skill catalog for technical SVG/PNG diagram generation

### Changed
- Claude Code is now the primary documented release surface for CafeKit
- `hapo:specs` protocol tightened around canonical state, task inventory integrity, contract locking, and implementation readiness gates
- `hapo:develop` quality gate tightened around completion criteria, verification evidence, and task-aware definition-of-done

### Fixed
- Claude installer now syncs `task.md` instead of expecting the removed `tasks.md` template
- Claude manifest no longer references the removed `code` skill
- bundled `generate-graph` metadata and docs now point to CafeKit instead of upstream install instructions

## [0.5.6] - 2026-03-26

### Added
- **hapo:inspector 2-phase approach** - Intelligent scope handling for broad requests
  - Phase 1: Structure Scout discovers actual project layout before division
  - Phase 2: Parallel Explore agents based on scout findings
  - Auto-merge small scopes (<10 files), auto-split large scopes (>100 files)
  - AskUserQuestion fallback for ambiguous structures
  - Enhanced report format with Patterns section and Suggested Next Steps

### Changed
- hapo:inspector no longer rejects broad scopes - auto-divides intelligently instead

## [0.5.5] - 2026-03-26

### Fixed
- Added missing `os` module import for API key configuration

## [0.5.4] - 2026-03-26

### Fixed
- Gemini API key prompt now writes directly to `~/.gemini/.env` file
- Prevents launching Gemini CLI in interactive mode during installation

## [0.5.3] - 2026-03-26

### Changed
- Published version (skipped due to local testing)

## [0.5.2] - 2026-03-26

### Fixed
- Corrected Gemini CLI package name from `@google/generative-ai-cli` to `@google/gemini-cli`

## [0.5.1] - 2026-03-26

### Fixed
- Gemini CLI installation prompt now waits for user input (missing `await`)
- Updated references from `hapo:inspect` to `hapo:inspector` in installer messages

## [0.5.0] - 2026-03-26

### Added
- **hapo:inspector skill** - Fast codebase discovery using parallel agents
  - Dual-mode support: internal (Explore agents) and external (Gemini CLI)
  - SCALE-based routing (1-10 agents based on file count)
  - Preflight scope gate to prevent broad scans
  - Built-in no-scan lists for security
  - 3-minute timeout per agent with skip-on-timeout
  - Task registration for ≥3 agents
  - 500-line file chunking strategy
- **Gemini CLI auto-install** - Interactive setup during cafekit installation
  - Prompts user to install gemini-cli
  - API key configuration during setup
  - Fallback to internal mode if skipped
- **runtime.json configuration** - Centralized config for external tools
  - Auto-installed to `.claude/runtime.json`
  - Gemini model configuration
  - Extensible for future external tools

### Changed
- **BREAKING:** Buid `hapo:inspector` for hapo-cafekit
- Updated all downstream references in agents, commands, and skills

### Fixed
- Config path now uses `.claude/runtime.json` instead of project root

## [0.4.0] - 2026-03-25

### Added
- **Claude Code Statusline Support** - Enhanced statusline with real-time session context
  - Context usage tracking (tokens, percentage)
  - Session timer
  - Git status (branch, dirty state)
  - Active agents count
  - Todo items tracking
- **Runtime Bundle System** - 12 runtime files with short renamed paths (copyright-safe)
  - `status.cjs` - Main statusline renderer
  - `hooks/session.cjs` - Session initialization
  - `hooks/agent.cjs` - Subagent context injection
  - `hooks/usage.cjs` - Usage tracking
  - `hooks/lib/*.cjs` - Shared utilities (color, parser, git, config, counter, detect, context)
- **Smart Settings Merge** - Preserves user config during install/upgrade
  - Automatic settings.json merge without overwriting user settings
  - Hook deduplication by command identity
  - Safe to re-run installer
- **Manifest v2 Schema** - Runtime files array with validation
  - Schema validation on load
  - Fails fast on invalid manifest structure

### Changed
- **Installer Modes** - Idempotent by default with upgrade option
  - Install mode: Skip existing files (default)
  - Upgrade mode: Refresh managed files (`--upgrade` or `--force`)
- **README Documentation** - Added comprehensive statusline feature documentation

### Fixed
- Task ID tracking in transcript parser (High Priority #3)
- Hook deduplication now checks all hooks in array, not just first (High Priority #1)
- Manifest v2 schema validation prevents invalid installations (High Priority #4)

### Security
- 4,613 LOC code reviewed
- 0 critical security issues
- Path traversal prevention
- Command injection protection
- Null byte blocking

## [0.3.12] - 2026-03-24

### Changed
- Version bump for hapo skills release

## [0.3.1] - 2026-03-13

### Changed
- **Renamed package** from `@haposoft/cafekit-spec` to `@haposoft/cafekit`
- Deprecated the old `@haposoft/cafekit-spec` package
- Updated repository and homepage URLs to point to the official `haposoft` organization

## [0.2.2] - 2026-02-25

### Changed
- Added `scope_lock` contract to spec initialization metadata
- Updated spec lifecycle commands to enforce scope lock
- Reduced default expansion in `/spec-design`
- Clarified steering usage in requirements phase
- Added task-generation guardrail for requirement ID mapping
- Added installer sync for specs template files

### Fixed
- Regression guard for installer CLI upgrade mode

## [0.1.7] - 2026-02-24

### Changed
- Unified workflow naming around hyphens for Antigravity workflows
- Replaced `spec-impl` with `code - test - review` in primary flow
- Installer ensures dependency templates for code/test/review commands
- Updated docs workflow naming to `/docs-init` and `/docs-update` for Antigravity

## [0.1.5] - 2026-02-11

### Added
- **Documentation workflow for Antigravity** - New `/docs-init` and `/docs-update` workflows
- **GEMINI.md rule file** - Auto-installs `.agent/rules/GEMINI.md` with system rules
- **Full Antigravity support** - Documentation commands now work on both platforms
- **AGENTS.md auto-generation** - Created automatically when running docs commands

## [0.1.2] - 2026-02-04

### Changed
- **Multi-platform support** - Renamed from "Claude Code only" to "AI coding assistants"
- Updated documentation to reflect dual-platform support (Claude Code + Antigravity)
- Improved platform detection and installation UX
- Added platform compatibility matrix

## [0.1.1] - 2026-02-03

### Added
- Dual-platform installer supporting both Claude Code and Antigravity
- Auto-detection of existing `.claude/` and `.agent/` configurations
- Interactive platform selection when no configuration detected

## [0.1.0] - 2026-02-02

### Added
- Initial release of CafeKit workflow
- Initial spec workflow foundation
- Zero-config installation via npx
- Idempotent file copying (safe to re-run)
- Comprehensive documentation

---

[0.8.0]: https://github.com/haposoft/cafekit/compare/v0.7.29...v0.8.0
[0.7.29]: https://github.com/haposoft/cafekit/compare/v0.7.28...v0.7.29
[0.7.23]: https://github.com/haposoft/cafekit/compare/v0.5.6...v0.7.23
[0.4.0]: https://github.com/haposoft/cafekit/compare/v0.3.12...v0.4.0
[0.3.12]: https://github.com/haposoft/cafekit/compare/v0.3.1...v0.3.12
[0.3.1]: https://github.com/haposoft/cafekit/compare/v0.2.2...v0.3.1
[0.2.2]: https://github.com/haposoft/cafekit/compare/v0.1.7...v0.2.2
[0.1.7]: https://github.com/haposoft/cafekit/compare/v0.1.5...v0.1.7
[0.1.5]: https://github.com/haposoft/cafekit/compare/v0.1.2...v0.1.5
[0.1.2]: https://github.com/haposoft/cafekit/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/haposoft/cafekit/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/haposoft/cafekit/releases/tag/v0.1.0
