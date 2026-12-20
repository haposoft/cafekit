# Parallel Patterns & Task Coordination

How to leverage multiple subagents (the `spawn_agent` tool) and optional task tracking during fix workflows.

## Delegation Gate (applies to every subagent pattern)

Patterns A, B, D, and E dispatch subagents only when all three conditions hold:

- The user explicitly requested or permitted delegation or parallel agents.
- The active runtime exposes an Explore/delegation capability.
- The work splits into at least two distinct, non-overlapping scopes with useful independent work.

Otherwise continue sequentially in the main agent with focused local evidence.
Pattern C runs shell commands in the main agent and needs no gate.

## When to Go Parallel

| Situation | Strategy | Agent Type |
|-----------|----------|------------|
| Searching for root cause across 3+ directories | Parallel scout | `Explore` × 2-3 |
| Testing 2-3 diagnostic hypotheses simultaneously | Parallel hypothesis test | `Explore` × 2-3 |
| Verifying fix (typecheck + lint + build + test) | Parallel verification | `exec_command` × 3-4 |
| Fixing 2+ independent bugs in one session | Parallel issue trees | `implementer` × N |
| Deep workflow: parallel scout, then diagnose, then optional research | Staged investigation | Mixed |

## Pattern A: Parallel Scouting

When you need to understand multiple areas of the codebase before diagnosing:

```
// Spawn in a SINGLE message — agents run concurrently
spawn_agent(agent_type="explorer", fork_turns="none", message="Scan src/auth/ for token validation logic and recent changes")
spawn_agent(agent_type="explorer", fork_turns="none", message="Scan src/middleware/ for request interceptors that touch headers")
spawn_agent(agent_type="explorer", fork_turns="none", message="Find all test files matching *auth*.test.* and check coverage")
```

Wait for all agents to return. Merge their findings into a unified context map before proceeding to diagnosis.

## Pattern B: Parallel Hypothesis Verification

After forming 2-3 hypotheses during diagnosis, test them concurrently:

```
spawn_agent(agent_type="explorer", fork_turns="none", message="Verify hypothesis: cache returns stale data — check TTL config in src/cache/")
spawn_agent(agent_type="explorer", fork_turns="none", message="Verify hypothesis: race condition in login flow — trace async calls in src/auth/login.ts")
spawn_agent(agent_type="explorer", fork_turns="none", message="Verify hypothesis: env var missing in production — check .env.example vs deployed config")
```

Each agent returns CONFIRMED, REFUTED, or INCONCLUSIVE with evidence.

## Pattern C: Parallel Verification

After implementing a fix, validate from every angle simultaneously:

```
Bash: npx tsc --noEmit              // Typecheck
Bash: npx eslint src/ --quiet        // Lint
Bash: npm run build                  // Build
Bash: npm test -- --bail             // Tests
```

All four must pass. If any fails, investigate that specific failure before re-attempting.

## Pattern D: Task-Coordinated Issue Trees

For 2+ independent bugs, optionally create separate dependency chains per issue
(task tools add visibility, never a required step):

```
// Issue A — payment processing error
A1 = task creation(subject="[Payment] Scout affected handlers")
A2 = task creation(subject="[Payment] Diagnose root cause",    addBlockedBy=[A1])
A3 = task creation(subject="[Payment] Implement fix",          addBlockedBy=[A2])
A4 = task creation(subject="[Payment] Verify + test",          addBlockedBy=[A3])

// Issue B — auth token expiry
B1 = task creation(subject="[Auth] Scout token lifecycle")
B2 = task creation(subject="[Auth] Diagnose root cause",       addBlockedBy=[B1])
B3 = task creation(subject="[Auth] Implement fix",             addBlockedBy=[B2])
B4 = task creation(subject="[Auth] Verify + test",             addBlockedBy=[B3])

// Final convergence
task creation(subject="Integration verification",              addBlockedBy=[A4, B4])
```

Spawn one `implementer` agent per issue tree. Each agent claims tasks via task-state updates(status="in_progress")` and completes via task-state updates(status="completed")`.

## Pattern E: Deep Workflow — Parallel Evidence Gathering

In complex bugs, independent scout scopes may run concurrently when the
Delegation Gate is open. Diagnosis still starts only after the required scout
outputs are synthesized:

```
// Both read-only scout scopes launch simultaneously:
spawn_agent(agent_type="explorer", fork_turns="none", message="Scout scope A: map affected files, dependencies, and test coverage")
spawn_agent(agent_type="explorer", fork_turns="none", message="Scout scope B: map runtime/config paths and recent changes")
```

Wait for the scout evidence, synthesize the required codebase-context summary,
then begin hypotheses and diagnosis. Research begins only after diagnosis
proves the root cause and identifies one unresolved external fact. It may inform
a post-diagnosis remedy decision; it never substitutes for repository evidence
or selects a fix early.

## Resource Constraints

- **Concurrency:** Bound parallel work by independent hypotheses, available agent slots, remaining budget and host limits. Use local reads when they settle the question faster.
- **Context:** Pass the symptom, relevant paths and a falsifiable check. Preserve room for the evidence and its review.
- **Timeout:** Check progress against the actual command budget. If a worker stalls, recover its missing evidence directly or report the gap. A timeout cannot confirm a cause.
- **No file conflicts:** Parallel agents must NOT edit the same files. Read-only during investigation phases.

## Fallback: When Task Tools Are Unavailable

task creation/task-state updates are task-list tools and can be unavailable in some runtimes. If they fail:
- Track progress manually using markdown checklists
- The fix workflow itself remains fully functional — Tasks add visibility, not core logic
