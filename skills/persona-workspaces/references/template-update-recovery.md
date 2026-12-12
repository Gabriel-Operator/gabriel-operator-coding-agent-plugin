# Template update recovery

Use this when a published persona feature exists in Git but is absent from an
existing workspace, or Check for updates fails repeatedly. A platform deployment
changes application code; it does not establish that a workspace accepted its
published definition or completed runtime activation.

## Locate the incomplete layer

Inspect the authorized persona and selected workspace, recording:

- The exact accepted author source commit and whether that commit contains the
  requested feature and its required assets.
- The workspace's Git branch/head and its actual files. A failed attempt may
  already have committed some or all definitions.
- The saved workspace revision, source pin and active runtime definition. Git
  success alone does not establish runtime activation.

Start with the owner Check for updates API and its exact error code/path.
`WORKSPACE_TEMPLATE_BUNDLE_INVALID` means the pinned source failed portable
bundle validation. Compare every configured workflow, profile pipeline and list
reference with `references/registry.json` and the committed dependency files.
Repair an incomplete registry in the author source while preserving referenced
profiles and commands. Never remove a feature or weaken validation to make an
update pass. Restore verified entries from the last complete source when
appropriate, sync the maintained clone validator and its required helpers, and
regenerate the workspace lock with the maintained publisher. Keep retired child
checkouts when safely pruning their obsolete Git links.

Before a legacy author check accepts a newer Git commit, validate its complete
portable bundle at that exact commit, not only its Chat App layout. Validation
must precede publication, workspace Git writes and runtime activation. Report
safe definition paths to the owner; keep raw invalid values and unknown provider
errors in server diagnostics. Test that rejection preserves the accepted source
pin, workspace branch, saved revision and active configuration.

`organizationSetup.mapAvailable` describes author availability; also verify the
selected workspace's active `chatApp.organizationMap.enabled` and any owner
map opt-out. Use a scoped token without printing or committing it. A missing
workspace needs setup, rather than a template update.

## What Check for updates must reconcile

The same server path serves the settings button, Gateway and persona-bound
tools. An explicit owner check authorizes its reviewed merge and apply. It must:

1. Pin the accepted published source. Only the persona author may refresh that
   publication; quality-gated source revisions still require release approval.
2. Discover new root assets from the current author policy and Data Feed
   catalog, as well as paths already in the workspace snapshot. Reading only
   old workspace paths loses newly introduced files. Use bounded immutable
   `readWorkspaceRootAssets` batches; include the catalog to collect its complete
   definitions, workflows, localizations and companion contracts.
3. Validate the complete referenced feed bundle before writing a workspace
   commit. A missing file in the accepted source is an actionable source error;
   do not substitute a newer mutable branch, disable feeds, or create empty files.
4. Merge allowed workspace presentation while adopting the authored map.
   `references/workspace.json` fingerprints for the local root Chat App are
   generated metadata: derive them from the final mirrored Chat App asset,
   including retained custom fields. External Chat App pins, registry/resource
   identity and persona policy remain protected conflicts.
5. Write required files together using the current branch head and bounded
   compare-and-swap retries. If a previous attempt already wrote the reconciled
   files, reuse that commit and finish activation without another duplicate
   commit. Keep the saved candidate, Git manifest and mirrored app identical.
6. Synchronize required runtime definitions, then publish the new workspace
   revision and refresh the UI. Failed activation keeps the old runtime revision
   and releases its lease; a subsequent owner check must be able to resume.

Invalidate cached update proposals when asset discovery or merge rules change.
Do not repeatedly retry an unchanged deterministic error. Inspect its missing
asset or conflict path and correct that cause.

If an unchanged recheck still reports an update, compare the proposed assets
with the actual persisted assets. Sanitize both the Chat Config and raw
standalone Chat App before calculating changes. Preserve authored stable
`chatApp.studio.phoneConnectionRefs`; these name connections that each workspace
must bind for itself. Provider connection records, credential IDs, secrets and
runtime lookalikes must still be removed. Verify that both configuration copies
retain the same portable settings and that a second check neither changes the
workspace revision nor writes another Git commit.

App-only personas can publish an empty `references/registry.json` dependency
array. Workspace updates validate the persona and its portable references, then
activate the root assets without importing Pipeline, List, or Workflow
dependencies. Data Feed definitions still sync from the accepted Git revision.

## Authorized recovery on an older deployed server

Prefer the supported owner APIs. When the user explicitly requests a direct
production repair and the deployed flow lacks reconciliation, a narrowly scoped
workspace Git repair can unblock the reviewed update. Confirm the exact owner,
workspace branch and accepted source pin; preserve a before snapshot and receipt.
Restore only verified authored definition files missing from that branch.
Reconcile generated metadata with its corresponding app; never copy an arbitrary
hash, force-push, change source main, or replace private runtime rows. Preserve
existing customized files or stop on an unexpected conflict. Resume the normal
reviewed apply so authorization, validation, history and runtime materialization
still run. Do not infer production mutation permission from this skill alone.

Verify a newer saved workspace revision, the active feature and its required
assets in a fresh browser view. For maps, check the scene image and marker
drill-down, then run Check for updates again to confirm it is up to date. Keep
an active user voice call in its existing tab and use another verification tab.
Distinguish pointer/marker checks from an actual spoken tool-call acceptance run.

Studio activation can also fail after a playbook save has committed: the saved team lists a placement that the active
canvas does not show, while adding it again reports that it already exists. Use the same Check for updates action to
resume the accepted Studio projection, including when the template is otherwise up to date. The shared recovery may
repair the known older native scaffold's optional-null serialization pin only when the exact legacy hash matches and
the canonical execution definition, package resources and bindings are unchanged. Other pin differences still require
review. Never replace a pin with the moving catalog value or remove the missing placement directly from runtime rows.
New definition writes carry reviewed pins through JSON normalization before Git and Mongo persist the same value;
activation reads a fresh catalog rather than a memo created before the commit.

Regression coverage should reproduce an old workspace missing new feed assets,
a live branch with a stale generated app fingerprint, retained custom fields,
and an interrupted runtime activation after Git has committed. Also verify that
protected external pins still fail and incomplete source bundles stop before a
workspace write. Keep source repairs generic rather than persona-specific.

## Pinned playbook guardrails

The Guardrails tab reads exact lawbook revisions from the authenticated team
registry. A pin in `chat-config.json` does not create that registry record.
Files named `playbook-team-registry.pending.json` are authoring drafts, not an
import format, and Check for updates must not silently activate or publish them.

When a rule set is unavailable, compare the active team's exact pins with the
accepted source and the registry's exact read, using the selected workspace.
`REGISTRY_NOT_FOUND` deliberately covers both absent and unreadable revisions;
it is not proof that the rule set is private. Check the author's authorized
catalog before concluding that a record is missing. Network/session failures
need retry or renewed authentication, not a change to sharing.

For an absent record, have the authorized author save the reviewed definition
through the registry editor/API, using the same resource key and exact revision.
Verify its normalized content hash against the authored definition. Use workspace
scope for workspace-only rules; shared persona pins need an explicitly published
revision so runners can read them. Do not substitute the moving latest revision,
weaken registry privacy, manufacture a team confirmation, or treat registration
as approval to run a playbook. Recheck the tab after the exact record is readable.
Keep lookup caches scoped to the selected persona/workspace and let failed reads
be retried without hiding the readable rule sets permanently.
