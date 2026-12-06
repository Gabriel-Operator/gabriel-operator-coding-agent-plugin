---
name: playbook-graph-migration
description: Migrate a Gabriel Playbook Studio workspace repository from legacy graph folders to root playbook.json when its owner requests a graph migration or a repo layout upgrade.
---

# Migrate legacy graph playbooks

This migration retains the graph executor. It does not convert a journey into modular native steps. For an explicitly requested native conversion, load `persona-team-manager` and `references/modular-steps.md`, preserve the old installed identity and review the new package separately.

Use `app_studio_migrate_graph_playbooks` on Gabriel's Workspace Authoring MCP connection. It is scoped to the selected workspace repository. Use the repository's **Migrate repo** button in the Skill Editor if the workspace MCP connection is unavailable.

1. Call the tool with `{ "validateOnly": true }`. Review the returned `migrated`, `protected`, and `blocked` lists. Protected entries belong to pinned releases. If a graph is blocked, report the validation error and leave the repository intact.
2. When the workspace owner has requested the migration and the preview is clear, call the same tool with `validateOnly: false`, `expectedRevision` set to the preview's `revision`, and `expectedHead` set to its `head`. If the repository changed, preview again before committing.
3. Report the saved Git revision and any protected entries. Existing runs keep their original source snapshots. The migration preserves the graph runtime, resources, approval gates, and output contract. It does not start any runs.
