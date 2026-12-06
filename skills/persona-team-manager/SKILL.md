---
name: persona-team-manager
description: Manage Git-backed Studio team definitions and register structured or goal playbooks through authenticated workspace tools. Preview and commit definitions, inspect private execution trees, map personal connectors and shared app publishers, and review reusable procedures. Use for changing an existing workspace team; persona-template publishing remains a separate author operation.
---

# Persona team manager

Use the common Studio authoring service. Do not push directly to a persona repository or edit database projections. Read [the contract](references/contract.md), [the definition schema](references/studio-teams.schema.json), and [Lane's model](references/lane-meeting-cycle.md). The bundled validator and API helper work without a platform source checkout.

## Discover and author

1. Use the signed-in member's persona/workspace-scoped credential. Keep it in `GABRIEL_API_TOKEN`; set `GABRIEL_BASE_URL` to their HTTPS origin. Never put credentials, account selections, enrollment or raw execution data in a definition. Revoke short-lived agent credentials after the session.
2. Export with `node scripts/team-manager.cjs export snapshot.json`. This returns the existing asset, workspace revision and Git head. A missing repository requires explicit workspace setup; opening Studio must not provision Git.
3. Preserve all unrelated definitions. A team references registered workspace playbooks by `studio:<key>` and their exact source fingerprint. Calculate a registered workspace book’s normalized fingerprint with `node scripts/team-manager.cjs fingerprint playbook.json`. Existing persona bots retain their current registered reference. Use a registration destination explicitly: workspace library by default, then optionally reference it as a team bot. Persona-template publication requires the existing author authority.
4. Offer **Build from steps** (`kind: structured`) and **Plan from a goal** (`kind: goal`). For a workflow, author at least one executable step and declare its dependencies, required input mappings and named outputs. Map final outputs to the steps that produce them. Goal playbooks declare an objective, completion criteria, inputs, outputs, requirements and limits and plan their work at runtime. Registration saves the contract for future runs.
5. Save a proposal containing `asset`, `expectedRevision` and `expectedHead`. Validate offline: `node scripts/team-manager.cjs validate proposal.json`. Preview against current authority: `node scripts/team-manager.cjs preview proposal.json`. Commit only the reviewed proposal with `node scripts/team-manager.cjs commit proposal.json`. A conflict requires export, merge and another preview; never replace concurrent edits blindly.
6. Existing teams can be explicitly migrated with `node scripts/team-manager.cjs call migrate_definitions empty.json`. Migration preserves identities and runtime links; it neither runs bots nor grants connections.

## Run and inspect

Use `app_studio_start_playbook` only when execution was requested. Supply a stable idempotency key, explicit model-call and credit ceilings, fresh inputs and allowed shared fields. Read `app_studio_get_playbook_run` for the observable task tree. Descendants retain the initiating member and root limits; temporary specialists never become permanent team members. Completion requires inspected evidence and independent verification, not a model's completion claim.

Use personal connector requirements for mailbox/calendar/source operations. Use an app destination requirement for the separately configured shared publisher. A connector is an operation contract; a connection is a private authenticated account; the vault protects its credentials; an app renders shared results. Installing an interface does not grant a playbook access to its account. For its self-contained schema, UI starter and controls, call app_studio_app_builder_skill and download the returned authenticatedPackUrl with this team key. The Team Manager ZIP also includes the connector-app-builder pack. Use connector-app-builder for an app with its own custom UI and explicit connector prerequisites. Apps → New app opens that authoring guide; Connectors → My connectors is a direct MCP/REST connection form. Team-scoped agents can preview and register private UI packages using app_studio_preview_private_app and app_studio_register_private_app, then app_studio_install_connector with the primary connectionId and named connections. Use app_studio_app_data to inspect it and app_studio_configure_app to prepare bindings, change connections, adopt a revision or remove that installation. The setup key cannot enable synchronization or automatic rules. This retains the member’s identity, cannot publish a persona, and starts no automation. app_studio_prepare_rest_connector saves declared REST operations; the user adds any credentials in My connectors.

Use `connection_setup` before starting to inspect the selected playbooks’ requirements and your account readiness without creating a run. Canvas → playbook list → Create or edit exposes these mappings. An unavailable connection creates a durable setup request. Only its targeted member may finish setup, with real authentication, selected resources and operation mappings. A message saying “connected” is not proof. Call `app_studio_resolve_connection_request` after setup; resume the same execution, preserving previous effect receipts. Do not borrow the owner's personal accounts. Review external effects with their exact operation fingerprint; do not retry uncertain writes with a new identity.

Use [result mappings](references/result-mappings.md) for nested provider results and arrays. Preview the exact projection against sanitized fixtures with `preview_result_mapping`, then bind it as `resultMapping`. Plain JSON Pointer `resultFields` mappings remain supported. Never invent provider semantics or claim a fixture preview certifies a live account.

## Learning and recovery

Every playbook created or revised through Studio must show its real transition
arrows, capture feedback at every human review, and evaluate the whole run
against its outputs and receipts. Include a return arrow for any supported
change request and a distinct arrow for learning on a future run. Save verified
lessons with their evidence and recall them only for the same playbook,
compatible revision, and relevant subject. Test that a second run uses the
lesson before handing off. Follow the `persona-playbooks` authoring contract.

Capture only a fully accepted goal run. The candidate retains authored goal instructions and safe named-input mappings, excluding result payloads, credentials, private runtime prose and account identifiers. Reasoning remains a goal-planning segment. The owner reviews the candidate before adoption; later runs use fresh inputs, grants, evidence and effect approvals. Preserve earlier procedure revisions.

If Git committed but projection failed, export and compare the accepted asset before retrying activation. Do not provision a new repository or invent replacement IDs to hide interrupted publication. Report unresolved recovery explicitly.

## Team Quick Start and scoped sessions

For Studio Quick Start, connect at `/api/studio-workspace-mcp/<persona>` using browser OAuth or a workspace session key. Browser sign-in shows the persona’s landing-header logo and lets the member select a workspace where they have Studio Edit access. The `studio-workspace:author` grant stores that workspace permanently for the session, checks live membership on every use, and uses the member’s selected access duration (one hour by default). Refresh never extends a finite deadline. It cannot authenticate to general Gabriel APIs or another persona. Call `app_studio_team_manager_skill` to load the self-contained guide and authenticated `/team-manager.zip` pack, then `app_studio_list_teams`. Pass `teamId` to team operations. You may create an empty team and manage it through the same connection. Use app_studio_update_team, app_studio_remove_team (recoverable archive), or app_studio_restore_team with the current expectedRevision; preview with validateOnly: true before committing with false. List with includeArchived: true to recover a removed team; stop work, bots and automation before removal. Always check every target team belongs to the selected workspace. Choose 1 hour, 6 hours, 1 day, 3 days, 7 days, 30 days, a custom duration (including 48 hours), or Until revoked. Until-revoked OAuth uses expiring access tokens and rotating refresh tokens; it remains subject to membership and revocation. Keys generated in Quick Start are already bound to that screen’s workspace. Legacy `/api/studio-team-mcp/<persona>/<team>/workspaces/<workspace>` connections and `studio-team:author` keys remain restricted to their original team and do not gain workspace access. Validated definition changes use the workspace owner’s Git access and preserve the member’s identity in activity. Personal connector accounts remain private. Owner activation, spending changes, external effects and review-required operations retain their existing authorization checks.

Interview the user about outcomes, completion checks, timing, existing playbooks, steps versus goals, private sources, shared destinations, Lists, pipelines, apps, resource/field mappings and approvals. Ask only unresolved questions. Present the proposed canvas before previewing and committing. Team-owned library playbooks carry `teamId`; add their exact normalized fingerprints to the team's bot references. Registration starts no execution. New teams start empty in Quick Start. Playbook browsing, drag-and-drop, editing and removal live inside the Canvas library panel. The help button reopens Quick Start.

Discover the scoped MCP tool list. It includes export, preview/commit, playbook registration/edit/removal, team page/note tools, private connector account discovery, `app_studio_authorize_connector` for a provider sign-in URL, installation and logical operation mapping. Read the Connector App Builder pack's `references/connector-setup.md` for the same steps in Studio, MCP, and the API helper. The user grants provider consent in the browser. Use the account-level app key for managed project setup. `app_studio_finish_team_setup` finishes the reviewed setup after at least one playbook was added. Use the [runtime and runs guide](references/runtime-and-runs.md) for model selection, reviewed runs, run history and the separate team curl API. Owner activation, other members’ private accounts and effect approvals stay in Studio.

When using the bundled helper, set `GABRIEL_TEAM_MCP_URL` and `GABRIEL_API_TOKEN`. `export`, `preview`, `commit` and `call` then use that scoped MCP endpoint. Ordinary workspace credentials still use the documented REST transport. Revoke setup keys or end OAuth sign-in sessions in Persona app → Developer Console above Credits (also available in Audit logs → App access) after use. Never extract an OAuth token from the assistant’s saved configuration to feed a helper; use its native MCP tools, or ask the user to supply a separate setup key through the helper environment.

## Execution and verification

Every structured native playbook keeps each step in its own folder (`agent/<id>/`, inside one `agent/` folder with `agent-info.json` and `agent-workflow.json`); one where a person approves a step must. Read [modular steps](references/modular-steps.md) and its bundled step, hook and eval schemas before authoring one, and convert an inline playbook with `node scripts/team-manager.cjs modularize <persona-root> --apply`, which never changes how it runs and re-pins the placed bots (`team-manager.cjs repin <persona-root> --apply` does that alone after any other edit to a playbook definition). Replace a persona's slash commands with Studio playbooks with `team-manager.cjs port-commands <persona-root> [--apply]`: a command made only of agent work is rebuilt step by step with a review step at each decision, one that acts through tools, pipelines, media or a sandbox runs as one step of its playbook, and guided journeys, graphs, Canvas-screen flows and commands whose input is a photo or file are left alone (see modular steps). The root composes modules; each step owns input, processing/WORK.md and scripts, hooks, output and local fixtures. Preserve owned source when saving. Keep whole-task/provider hooks, recorded human approval and root behavioral evals distinct from step checks. Other execution profiles retain their own contracts.


Treat the Skill Editor’s JSON and Visual tabs as two views of one draft. The
registered workflow reference points to the accepted definition. Inspect it
with `app_studio_playbook_workflow` and preview a registered change with
`app_studio_register_playbook` using the current playbook version, workspace
revision, Git head and `validateOnly: true`. Commit the reviewed definition via
the same tool when authorized. In Studio, apply and save the Skill Editor
revision to save changes to owned skill files and the workflow together.
Use the portable entry or the journey source files for their respective
profiles and the marketplace review flow for installed packages.

The workflow contract defines typed inputs, step dependencies, review gates,
and the source of the returned `result`. The skill supplies instructions.
Runtime settings select the harness, framework and model using the current
member’s bindings. Governance resolves who can review. Leave credentials and
private bindings in their existing settings. Inspect How it works or
Simulation after saving, and use Run history for live evaluation evidence
and reused feedback. Authored `evals/evals.json` cases describe expected behavior.

Studio uses the Work board to coordinate team goals. Choose a playbook’s execution framework and model from its verified options. Gabriel Harness shows Default for its built-in framework. Follow the [runtime and runs guide](references/runtime-and-runs.md) for scoped MCP calls and approvals.

Installed apps can start an owner-approved Work goal or an ordered chain of team playbooks. Register and place the exact playbooks on the app’s team before publishing the app revision, then set its Assistant allowance and any member Work run grants in Studio. Keep stage or result data out of team credentials. Use the [app goal contract](../connector-app-builder/references/contract.md#app-goals) for declaration, retry and status contracts. The Work item carries the app run ID and individual Studio run IDs for inspection.

Declare every required MCP capability in the registered playbook's `requirements`. Include the requirements of reusable child playbooks. Canvas integration badges and task cards derive from those definitions; do not attach guessed providers to unrelated List-only playbooks. `GET /spaces/:teamId/connector-readiness` returns the current member's setup status with safe metadata. Admission rechecks it server-side for the selected bots. A ready account alone is insufficient: map the permitted operation, selected resources and result projection. Recurring setup/revocation still uses durable targeted conversation waits. A connector badge names provider capability; an App remains an interface over team data.

Task progress shows authored step metadata and the actual selected connector. It never copies private source results, credentials or account IDs into the board. For a small read-only acceptance run, import `assets/lane-calendar-check.json` into a new empty Lane team, bind personal Google Calendar's `list_calendars` read operation, and map its result to `{ "readSucceeded": true }` only after verifying the live tool succeeds. Share only `readSucceeded`. Registration starts no work and does not enable recurring automation.

Native programs support registered playbook reuse, bounded goal delegation, connector operations, shared List/page publishing, durable provider waits and coordinator dispatch. Typed workflow and pipeline operations reference pinned registered single-operation playbooks. Workspace-owned definitions never include account selections or raw traces.

After placement, use `app_studio_playbook_workflow` with `teamId` and `botId`. Compare its diagram and typed input and result contracts with **How it works** and **Skill Editor → bot/workflow.json → Visual**. Choose **Playbook definition** to read the saved entry from `assets/studio-teams.json`. Open **Workflow contract** from the Canvas sidebar or Skill Editor to edit the definition.

Set input `format` to the value requested, such as `text`, `image`, `video`, `audio`, `pdf`, or `file`. On each human review step, set `revisionTarget` to an earlier step or `$inputs`. The forward edge says **Approved**. The **Changes** edge shows where the work resumes, and the new work needs fresh approval. Use `app_studio_request_program_changes` with the pending review fingerprint and the reviewer’s feedback. Check the post-output evaluation with `app_studio_get_playbook_run`. Use `evaluationSubjectInputs` for the declared input keys that identify the same subject across runs.

Give a new structured or goal playbook one final field named `result` and declare `outputModality` to match its value. Map `result` to the producing step for a structured workflow. Use accepted media URLs and MIME types for image, video and audio. Keep existing named fields when updating an established contract and keep Decision playbooks’ declared `answer` field.

For document retrieval, use the [Input → Query contract](references/file-input-query.md). Declare the file or folder and query text as inputs, then choose Gabriel or Obsidian Local under `fileInput`. Verify the Input and Query nodes in `app_studio_playbook_workflow`. Start the prepared playbook through Run with Coach so the member can review the files and destination.

In a team goal, the coordinator selects playbooks and orders them from their input dependencies. After an upstream assignment is accepted, pass a map to `assign_bot` such as `handoffs: {"research":{"assignmentId":"ACCEPTED_ASSIGNMENT_ID","source":"/brief"}}`. The destination receives the JSON value for its declared input `research`. The existing `studio-output:<runId>#/<outputField>` syntax also resolves the accepted value within the same initiating member’s goal. Keep private replies out of shared task inputs. The runtime checks source grants through later work and publication. Team members with Work access see only the fields approved for sharing.

Lane's model uses private Calendar/Gmail, bounded Inkbox briefing calls and a consented capture adapter, then one shared Notion publisher and authorized List/page outputs. Read [production setup](references/production-setup.md) before connecting accounts. Recall's official MCP currently exposes investigation and webhook-management tools; do not claim it can create meeting bots. For meeting capture, prefer the native Recall adapter using the initiating member’s active AI Resources connection: inspect `capture_connections`, then `bind_capture_connection`. It supplies only consented scheduling and authenticated completed-transcript retrieval. A supported remote MCP gateway or verified transcript source remains an alternative. Browser automation is outside this release.

Native capture supports two distinct operation pairs: `schedule` / `transcript` for an enrolled meeting cycle, and `schedule-consented` / `completed-transcript` for a standalone playbook. Pass the exact pair when binding. Standalone capture requires a member's exact effect review with `captureConsent: true`, covering the booked link, start/end times, participants and current account grant. An agent-provided `consent: true` input is insufficient. Repeated requests for the same occurrence are held instead of scheduling another bot. Registration or binding never grants recording consent or starts attendance.

Report schema checks, fixture acceptance, transport verification and live provider results separately. Fixtures are not certification. No live meeting cycle is enabled by importing the model.

## Team resources and model import

`resources`, `save_resource` and `resource_data` inspect, preview/save and read Git-managed team Lists, pipelines and app views. Resource definitions are versioned under the optional `resources` array in `assets/studio-teams.json`. Use expectedVersion, workspace revision and head. Inherited resources cannot be overwritten; archive team-owned definitions to retain their data. `import_team_model` previews a single-team model into a new empty team, adapting team IDs and exact playbook pins while preserving its existing budget. Registration starts no work. The owner separately reviews `publishers` / `configure_publisher` and connection grants in Gabriel.


## App email templates

Create an Email template app from the Studio starter gallery on the appropriate team. Keep its structured source and branding in the app, save, preview, and have the workspace owner publish the reviewed revision. The owner associates it with an installed app’s declared email slot; Coaches may use the app’s existing invitation action but cannot change its template or association. Unpublished/foreign-workspace templates cannot send. Follow the [Email template app contract](../connector-app-builder/references/contract.md#email-template-apps). A template is presentation, not permission to send arbitrary messages or change course access.

## Reusable skills and runnable playbooks

Follow [the shared Skills library contract](references/skills-library.md). Import packages into the library, then attach exact revisions to a coordinator, playbook or step. Create a runnable playbook explicitly. Purpose tags overlap; classification does not grant capabilities or approvals. New structured native playbooks use complete modular Steps; existing execution profiles retain their own contracts. Use the same authenticated preview/commit operations across Studio, Coach, API and MCP.
