---
name: spec-compliance-review
description: Compare changed behavior and scope with supplied requirements and available visual evidence.
---

# Spec compliance review

Follow `SKILL.md` for depth, severity and verdict. Check the approved outcome
against the actual diff and its consumers.

1. Read the supplied requirements. For a process-first task, trace the plan's
   acceptance criteria and referenced coverage profile through the task's Outcome,
   Scope, Ownership, Acceptance, Dependencies and Verification Plan.
2. Identify missing behavior, unjustified additions, substituted contracts and
   missing entrypoints or consumers. Cite the affected requirement, changed
   location and observable consequence.
3. When requirements depend on an image or document, compare the relevant
   visual evidence with the supplied reference using `cf-ai-multimodal` when
   installed or the runtime's available multimodal capability. If unavailable,
   mark the comparison `UNPROVEN` and continue the non-visual checks. Report
   required review inputs that remain unavailable as `BLOCKED`.

Apply the shared `Verdict` rules. Consume execution proof only through the
controller-validated `test-proof-v1` handoff. Missing proof leaves closeout
unfinished. A correctness review can still report its verdict when its own
inputs are complete. Never write an inline Receipt or infer user approval.
