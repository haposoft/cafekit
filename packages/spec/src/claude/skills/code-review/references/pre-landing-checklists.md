---
name: pre-landing-checklists
description: Check safety, structure and failure handling on the affected review surface.
---

# Pre-landing checklists

Use the risk and blast radius selected in `SKILL.md`. Check the applicable
boundaries in the diff and its callers. Use the same severity and verdict rules
for all findings. A checklist item prompts investigation. Production impact and
the failure scenario determine severity.

## Safety and security

- Check for embedded secrets and credentials exposed through logs, telemetry
  or exception messages. Check personal and payment data on those paths too.
- Verify permissions, tenant boundaries and validation before side effects.

## Types and structure

- Trace unchecked casts, `any` and external payloads to consumers that assume a
  narrower type. Check whether shared constants or contracts have diverged.
- Inspect new UI dependencies in core logic or database services. Check changed
  styles against applicable design requirements.

## Performance

- Check list queries and API requests for bounds or pagination at expected load.
- Look for repeated queries inside loops and trace their cost to a real caller.

## Errors and test integrity

- Trace swallowed errors and logging-only handlers through recovery or reporting.
- Check debug logs, focused tests and temporary code for user impact or lost
  coverage. Treat secret exposure separately from a leftover debug log.
- Read coverage for changed core logic and critical fixes. Identify missing
  regression cases. Respect the test-run boundary in `SKILL.md`.

Report supported findings in the shared review format. Apply the `Verdict`
section of `SKILL.md` to decide whether the findings block closeout.
