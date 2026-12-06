# Reusable Skills library

Skills supply instructions, methods and resources. Playbooks define runnable outcomes. A goal task may plan dynamically; a structured native playbook composes step modules. Human conversation, feedback and blocking approval are independent. An imported package does not create a bot, run work or grant tools.

## Discover and import

Use **Add playbook → Import** for Discover skills, Installed skills, folder/ZIP imports and GitHub imports. The canvas panel remains the default playbook list. Discovery uses the existing marketplace layout; do not introduce a separate Skills tab or duplicate navigation on the canvas. Import one complete skill folder, or inspect a supported skills.sh source. Preserve its SKILL.md, license, unknown metadata, scripts and resources. Unsupported source formats require their supported adapter, not invented execution.

`app_studio_skill_library` lists accessible packages, immutable revisions, assessments, bindings, capability requirements and consumers. It lists each revision by reference, with its file paths and size but not its contents; `app_studio_read_library_skill` returns one exact revision with its files. Read the library before authoring; preserve unrelated definitions. `app_studio_save_library_skill` handles `import`, `revise`, `assess`, bounded `assess-batch` (up to five editable installed IDs), `correct`, `feedback`, `bind` and `unbind`. Import ownership defaults to this team; the owner may choose `ownership:"workspace"` for permitted reuse across teams. Supply current `expectedRevision`, `expectedHead`, optional `expectedTeamRevision`, and preview using `validateOnly:true` before saving with false. A conflict requires another read and preview.

The helper supports `node scripts/team-manager.cjs call skill_library request.json`, `save_library_skill` and `skill_playbook_preview`. Scoped MCP and REST use the same service and permissions.

## Purpose and readiness

Purpose tags overlap: guidance, research, creation, tools, review and conversation. Domain categories such as engineering remain separate. Recommendations are non-exclusive: supporting skill, playbook candidate and validated native playbook included. Native status comes from the compiler, never numbered prose or an assessor model.

Static inspection records resources and requirements. Semantic assessment uses a bounded tool-free call to the configured model and cites package files. If unavailable, the package remains unassessed. Classification is a suggestion, not authority or runtime readiness. Correcting it saves a new revision. Discovery filters cover assessed/imported packages, not every upstream listing.

Tools, script adapters, dependencies, account grants and verified compute must be configured for the consumer. Reading source does not execute it. A package that needs executable capabilities must not silently become an instructions-only answer about those capabilities.

## Attach exact versions

`assets/studio-teams.json` optionally carries `skillLibrary` and `skillBindings`. Library entries are references: each revision's metadata and digest, without its files. Studio stores each package's files once per digest, and commits them beside the definition as `assets/skill-packages/<digest>.json` (`{schemaVersion:1,digest,files}`). A new revision may supply its `files` inline; the save verifies them against the digest, stores them and keeps only the reference. Never edit a stored package file: change the skill by appending a revision. Keep reusable packages separate from `playbookSkills`, which remains the playbook’s own instruction/source package. Each binding pins `{skillId,revision,digest}` to a coordinator, whole playbook or authored step. Reuse a package across consumers within its access scope. Team-owned packages cannot escape their team. Fork inherited packages to edit them.

When indexing an existing persona, preserve its owned source relationship and configured journey references. `references/skills-library-index.json` records those links. An owned source is not an extra helper attachment: attaching it a second time can introduce new script/setup requirements. Keep current executors and helper bindings unchanged unless an adapted dependency is explicitly selected. Check for updates adopts immutable published library revisions without advancing private consumers or earlier run pins.

Use the playbook sidebar’s Skills section to inspect, attach, replace, detach or update bindings. Independently executable children appear in Called playbooks. An attached skill inherits its host’s model, tool permissions and memory scope. Do not create a memory store or approval gate merely because a skill was attached.

Inspection and attachment open a full-page view from the originating playbook; the destination remains fixed. Installed packages use the same compact preview and expanded detail layout as discovery. The Files tab reuses the advanced Skill Editor; saving appends a package revision without generating agent projections or moving accepted consumer pins.

The library reports each consumer’s adapter and authored step identities. Reviewed operator workflows (including Lane’s Find connections) accept pinned guidance on the whole playbook or a reviewed stage. Journey graphs accept it on operations that consume model/media instructions; deterministic acquisition and delivery operations do not claim to use it. Paired desktop tasks accept whole-task guidance through their existing local job prompt. Native programs retain their own declared runtime adapters. Unreviewed, remote and external team runtimes without a skill transport remain unsupported.

Legacy guidance adapters capture accepted package bytes and exact bindings at queue/run admission. They load complete SKILL.md instructions and referenced local text resources within a 64,000-character packet limit; missing references or oversized packets require adaptation. Operator specialists may inspect additional pinned resources in bounded pages. One-shot graph and desktop prompts receive referenced resources; link every required file from the instructions, or adapt the host when more resource access is needed. Binary metadata does not supply the asset bytes. Resource reads never execute files. Scripts, hooks and tool requirements need a configured execution adapter and cannot silently become guidance. Helper context reaches the configured work runner, not the independent judge or human approval decision; attaching it does not change compute location, workflow branches, action grants or approvals. Existing queued work and retry jobs keep their captured pins, including an empty pre-feature snapshot.

Updates append revisions; existing consumers stay pinned. Runs snapshot accepted dependencies and record resource use. Changing a library entry does not change an in-flight run. Feedback creates a proposed source revision that cannot be bound until an author saves an accepted revision. Do not manufacture semantic-quality evidence or human consent from fixtures.

## Create a playbook explicitly

`app_studio_skill_playbook_preview` accepts a skill ID, revision and `kind:goal|structured|included`. It saves nothing and starts no work. Goal is the default when no execution route is provided. Structured generates complete modular source using [modular steps](modular-steps.md). Included validates the package’s native execution definition.

Save the returned `playbook`, owned `skill` and exact `bindings` together with `app_studio_register_playbook`, the current version/revision/head and `validateOnly:true`, then false. Add to the canvas only when requested. Required capability setup remains explicit. New structured native creation uses the common scaffold across UI, Coach, API and MCP; existing operator, journey, inline and goal profiles retain their executors unless conversion was requested.

## Coordinator use

Prefer existing eligible playbooks. Use their pinned skills progressively and apply configured coordinator skills to planning. A goal may import a skill using `add_goal_skill`; this creates no canvas node. To create a task explicitly, use `origin:library`, the imported ID/revision and `createPlaybook:true`. This follows existing authoring access, plan review, restricted-playbook, budget and effect controls. Missing tools require setup/adaptation. Accepted procedures can later be proposed as reusable playbooks.

## Portability and audits

Playbook exports include pinned dependency packages and `references/skill-library.json`. Import validates package digests and remaps ownership and consumer identities to the destination team. Whole-workspace definition exports carry the library and bindings directly.

`node scripts/audit-persona-skills.mjs --root /path/to/go-chats` audits the eighteen supplied persona folders without modifying them. Its JSON/Markdown report separates local source, embedded projections, runtime profiles, course snapshots and malformed packages. Its proposals are definition candidates; they are not published source or active runtime revisions. Preserve executor profiles and use the shared Check for updates recovery service for publication/workspace drift.

A step binding of the same skill takes priority over its playbook-wide binding for that step. Other steps retain the playbook pin. Both configured revisions remain in the run snapshot; resource reads resolve the effective exact revision.
