---
name: adversarial-review
description: Trace concrete counterexamples for the selected risk surface.
---

# Adversarial review

Follow `SKILL.md` for depth, severity and verdict. Select checks by risk and
blast radius. A one-line change to an authorization check can require independent
Critical review. Cover every required Critical obligation and verify reviewer
independence and provenance. File and line counts never waive a check.

## Trace a failure

Start at a changed entrypoint. Follow the input through validation, state changes,
error handling and the observable result. Inspect the relevant controls.

- **Access and input.** For login, authorization and new API routes, trace missing,
  malformed and cross-tenant inputs, query parameterization, output encoding
  and redaction of credentials in errors and logs.
- **State and recovery.** Check null data, duplicates, timeouts, dropped requests,
  concurrent updates, partial writes, retries and cleanup.
- **Resources.** Trace unbounded queries, loops, repeated work and large renders
  against reachable input sizes.
- **Dependencies.** For new packages and lockfile changes, inspect resolved
  versions, install scripts, permissions and the data exposed to the dependency.

## Report

Check whether an existing guard rules out each counterexample. Report supported
findings with `path:line`, the triggering condition, impact and the smallest
repair boundary. Apply the shared `Verdict` rules from `SKILL.md`. Respect the
read-only test-run boundary. Missing independent review leaves Critical work
blocked.
