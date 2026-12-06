---
name: persona-playbooks
description: Connect Gabriel Persona playbooks to Signals, pinned Data Feeds, ontology validation, reviewed persistence and outcome evidence. Use when authoring or replaying a domain workflow, while distinguishing portable definitions from captured Canvas runtime state.
---

# Persona playbooks

For modular native Studio authoring, load the `persona-team-manager` skill (Gateway topic `modular-steps`) and read its `references/modular-steps.md`. Every structured Studio playbook keeps its steps in one `agent/` folder, a folder per step (`agent/<id>/`) beside `agent-info.json` and `agent-workflow.json`, and one with a human approval step must; convert inline ones with `team-manager.cjs modularize`, which preserves how they run. A slash command keeps its own steps and executor; describe who decides by naming its decision checkpoints. Root playbook.json composes step-owned input, processing, hooks, output and eval folders. This Gabriel extension uses the native executor; do not treat it as the operator workflow or journey format.

Read [the framework contract](references/persona-framework.md), existing command
definitions and the actual execution surface. A playbook prepares a repeatable
domain decision; it does not grant new tool, workspace or payment authority.

Keep execution forms distinct: a modular native Studio playbook uses root
`playbook.json` and owned step folders; an authored operator workflow uses its bound child
`assets/workflow.json`; a pipeline transition using that workflow with existing
guard/persistence contracts; and a captured Canvas playbook with runtime identity,
parameter contract and pinned definition version. Do not invent an
`assets/playbooks.json` import format or commit run/approval/output snapshots.

Choose the authorized source, pin its Data Feed revision, validate its returned
JSON/ontology and review the output. A separate approved mapping writes to the
declared portable List/pipeline target using existing mutation APIs. Preserve
saved output and semantic context on retries. Uncertain external mutations need
recovery review; a dynamic replay does not carry an old exact-effect approval
onto a changed plan.

Gateway supports `gabriel_list_canvas_playbooks`, `gabriel_get_canvas_playbook`,
`gabriel_upsert_canvas_playbook` and `gabriel_run_canvas_playbook` for authorized
managed personas. Authored Canvas DAGs use a stable `resourceKey`, sequential
chunks and `approvalPolicy: "every_stage"`. Data Feed chunks declare
`executionDefinition.executionType: "data_feed"`; persistence chunks use
`executionType: "list_mapping"`. Both require reviewer-visible inputs, source
pins, `requiresApproval: true` and `autoApprove: false`.

Persona-bound MCP uses enabled `persona_list_commands`/`persona_run_command`,
or the Coach's curated command/app-action tools. Discover current schemas and
allowed actions; do not promise a persona-wide authoring tool to a runner key.
Saving a definition is not a completed execution or realized ROI.

Capture the signal/source evidence, ontology selection, reviewed plan, approval,
execution receipt and committed outcome as one trace. Accepted/withdrawn outcomes
feed `roiMonitoring`; provider usage and failed work remain part of attributed
cost. Put Playbooks in the standard sidebar and keep human approvals visible.
Use `persona-team-manager` for native Studio playbooks, or `workflow-builder`,
`team-agents` or `pipeline-builder` for their respective authoring primitives, and candidate/functional evaluations before activation.

## Required feedback and self-improvement loop

Every new or revised playbook must capture human feedback, evaluate each run,
and use eligible lessons on a subsequent run. Verify all three before
handing off or activating the playbook.

- **Show the executable path.** In How it works, draw forward arrows from the
  real transitions, return arrows for authored change requests, and a distinct
  feedback arrow from the final evaluation to the next run's relevant stage.
  Group related steps without hiding a change path. A feedback arrow must
  describe a real memory write and read. It never means restart this run.
- **Capture feedback at every human review.** Show the exact evidence under
  review. Let the reviewer add feedback alongside the approval or change
  request. Store the decision, feedback, review step and run revision together.
  Model change requests as bounded transitions wherever revision is supported,
  and review changed artifacts again before committing an effect.
- **Evaluate the outcome.** Check the path taken, reviews, revisions and
  current approvals against the pinned graph, then verify output and delivery
  receipts. Record failures and inconclusive outcomes with evidence. Scheduled
  delivery stays pending until there is a receipt or terminal failure.
- **Save and reuse scoped lessons.** Persist evidence-linked lessons
  idempotently in team memory. Recall only compatible, unexpired, retained
  lessons for the same workspace, playbook, definition and relevant subject.
  Use feedback as guidance for quality or style. Current facts, permissions,
  approvals, provider destinations and effect payloads always take precedence.
  An old lesson cannot authorize an action or assert that delivery occurred.

Studio graph playbooks use the shared Studio graph evaluator, reviewer notes,
team memory, and How it works projection. Legacy workflows must implement the
same outcomes through their existing review, evaluation and memory services.
Test a change request, a completed run with evidence, and a second run that
recalls the lesson. Verify that another team and a changed definition cannot
recall it, and that retries do not duplicate memory or effects.


For native Studio playbooks, read `app_studio_playbook_workflow` to check the same diagram used by **How it works** and the Advanced Skill Editor. Set typed input formats and a final `result` modality. Set each human review’s `revisionTarget` to its earlier step or `$inputs`, and check both **Changes** and **Approved** in the diagram. Native runs save the evaluation with the completed run. Use `evaluationSubjectInputs` to choose the stable subject keys, then verify a compatible later run can use the evidence-linked feedback. Add declared stage actions for approval and revision in packaged journeys.

## Multi-agent playbook team protocol

An ordinary slash command or saved Canvas workflow uses its existing steps, permissions and approval rules; do not generate a team merely to make it executable. Configure a schema-v1 `team` only when the author chooses multi-agent execution. Generate or validate that explicit team with `gabriel_propose_playbook_team` / `gabriel_validate_playbook_team`, then return the authenticated review URL. Use `gabriel_update_playbook_team` with the current `expectedFingerprint` to save a draft. API/MCP clients cannot confirm, import or manufacture human approval. Saving, enabling and viewing history do not require team confirmation. Only a new run with a configured team fails with `TEAM_REVIEW_REQUIRED` or `TEAM_REVIEW_STALE` until reviewed. Published persona users inherit an original author’s acceptance only for the exact matching executable/team/framework/registry fingerprint; private credentials, permissions and effect approvals remain actor-scoped. Previous runs retain their captured configuration and remain readable independently of current readiness. Team editing belongs in the author’s Advanced: multi-agent team tabs, never in execution history.

Define contextual specialist sub-agents with explicit goals, start conditions, outputs, completion criteria, approved stage IDs, hierarchy, recipients and finite invocation/step/time limits. Coordinator, Process Reviewer, Governance Agent, scorer, independent judge, auditor and memory steward are always present. Assign one integration owner. Each playbook has a versioned rulebook of stable-ID obligations and prohibitions. The Governance Agent checks every applicable rule at configured review gates and records its verdict with concrete evidence; missing or uncertain checks require human resolution. Rulebook instructions are semantic checks, not permission grants. Capability envelopes, resource access and exact-effect human approvals remain enforced at server boundaries. The Auditor owns usage and cost reconciliation, not compliance decisions. Preserve ontology usage, feed revision references, declared record operations, optional recorded Signal triggers and authored outcome metric bindings; missing semantics or capabilities block affected work. Deterministic actions remain tools of the appropriate specialist.

Runtime authority, claims, exact-effect approvals, audit, encrypted artifacts and private memory are server-owned. Delegation never expands permissions. Downstream work consumes accepted versions. Unknown effects require reconciliation; never automatically repeat them. Provider costs and Gabriel credits are separate. A delivered artifact does not prove economic value: capture accepted committed evidence with the producing ontology/calculator pins and saved baseline, preserving unknown costs and coverage gaps. Team/ontology/Signal/calculator changes remain reviewed proposals. Portable Git carries definitions and stable references only.


### Finalization and review evidence

Task outputs may declare `output.ontology` projections and `recordOutputs` mappings. Each mapping uses JSON pointers, an existing List/pipeline resource key and a permitted create/update/delete operation. Map actual accepted values; updates/deletes require an observed runtime record ID. The server prepares encrypted intents and commits them only after final judging through existing authorization and exact-effect approval. Native action steps retain their original action-boundary controls. Do not claim a generated draft has been persisted or economically accepted.

Coordinator-directed revisions preserve the reviewed goal and capability envelope. Rejected drafts, accepted versions and source provenance remain auditable. The memory steward selects bounded facts/decisions/lessons from accepted evidence; server-copied values retain artifact/version references. Reuse requires finalized successful work with compatible actor/workspace/team/ontology semantics. Quality exceptions retain history without promoting new facts. Use the authenticated run UI to inspect saved evidence, provide human scores and reasons for every criterion, and review improvement drafts. Mock suites are not human reference results. Feedback drafts require renewed confirmation; persistence, accounting and authority failures cannot be waived as quality exceptions.

Real navigation and transformations require owned work products. An opaque capability that cannot enforce individual effect boundaries blocks confirmation with `TEAM_CAPABILITY_GOVERNANCE_REQUIRED`; replace it with governed tools rather than approving around the restriction.

For a family activity or school-workshop flagship, read [the community activity loop contract](../persona-framework/references/community-activity-loop.md). It covers shared guided state, scoped refreshable feeds, opt-in Signals, reviewed team execution and adult-confirmed occurrence ROI.

## Reusable skills and runnable playbooks

Follow [the shared Skills library contract](../persona-team-manager/references/skills-library.md). Import packages into the library, then attach exact revisions to a coordinator, playbook or step. Create a runnable playbook explicitly. Purpose tags overlap; classification does not grant capabilities or approvals. New structured native playbooks use complete modular Steps; existing execution profiles retain their own contracts. Use the same authenticated preview/commit operations across Studio, Coach, API and MCP.
