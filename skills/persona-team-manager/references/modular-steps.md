# Author modular native steps

Every structured native Studio playbook keeps its steps in one folder, `agent/`, with one folder per step (`agent/<step-id>/`) beside `agent/agent-info.json` and `agent/agent-workflow.json`. Gabriel creates all of it automatically whenever a structured playbook is first made: from scratch in the Skill Editor or Add playbook, from a skills.sh or GitHub skill turned into a playbook, from a goal's skill suggestion, from the Coach, and over REST or MCP (`app_studio_register_playbook`, `app_studio_draft_playbook`, `persona_scaffold_playbook`). Editors write a step's changes back into its folder. A structured playbook in which a person approves any step must use step folders: a persona repository's `scripts/build-playbook-skills.cjs --check` fails without them.

Convert an existing playbook with `node scripts/team-manager.cjs modularize <persona-root>` (add `--apply` to write), then run `node scripts/build-playbook-skills.cjs` and its `--check`. It moves inline steps into `agent/<id>/`, and also moves a package from the earlier layout (`steps/<id>/` and `metadata/agent-*.json`) into `agent/`. The conversion never changes how the playbook runs; it refuses rather than alter a step. With `--apply` it then packs the folders, re-pins the placed bots and runs the persona's own check. A placed bot is pinned to the fingerprint of its playbook and Studio refuses one whose pin no longer matches ("review and reconnect"), so after any other edit to a playbook definition run `node scripts/team-manager.cjs repin <persona-root> --apply`. The earlier layout stays readable until it is migrated, so nothing that exists breaks.

Replace a persona's slash commands with Studio playbooks with `node scripts/team-manager.cjs port-commands <persona-root>` (add `--apply` to write; `--only meeting-prep,meeting-debrief` limits it). It reads what each command publishes about itself (its questions, the stages of its loop, the agents that own them and how its tasks execute) and picks one of three outcomes:

- **Native.** Every stage is work an agent does (not a person on a Canvas screen) and every task is plain agent reasoning, so each stage becomes a step. A decision stage becomes the work that prepares it plus a review step (`input_confirmation` before any work, `content_approval` after): Studio shows the person that step and everything before it, and nothing after it runs until they approve. Changes they ask for send the last work back. Nothing the command did through a tool is lost, because it used none.
- **Wrapped.** The command acts through a tool, a pipeline, media or a sandbox, which no playbook step does. The playbook runs it as one `command` step, so its own team keeps doing the work and takes its decisions inside it, as before.
- **Kept.** A guided journey, a package graph, a command whose stages a person works through on a Canvas screen (`canvas:` runtime nodes), or one whose input is a photo or file (`attachmentInput`). Studio runs journeys and graphs only through their own runtime, a playbook step cannot present a screen, and its start form cannot hand over files, so a playbook could not drive them. They are left as they are.

The command's skill folder stays filed under the command (`metadata.gabriel-playbook: "command:<id>"`). The playbook has `replacesCommand`, Studio uses that folder for it, and cards placed from the plain command keep finding it. `--apply` writes the playbooks, creates the step folders, packs, re-pins and runs the persona's check. The Gabriel repository's `scripts/port-persona-commands.mjs` runs it for every persona and also gives each converted folder the next library revision.

**Prefer small playbooks a team coordinates over one big one.** A team's coordinator chooses which playbook to run for each goal, so give each playbook one piece of deterministic work with one output, and a review step where a person decides (Archer's Brand & Campaigns: brand identity, campaign images and campaign video are separate playbooks). Commands the automatic port keeps (guided journeys, Canvas-screen flows, photo inputs) are split by hand this way: a persona's `scripts/build-studio-native-playbooks.cjs` uses the Gabriel repository's `scripts/lib/studio-split.cjs`, and `scripts/split-persona-commands.mjs --persona <Name> --apply` finishes them. Effects no step can do stay with the command and the team's guidance says so.

**Photos.** An input with `format: image` takes photos from the Coach run form (PNG, JPEG or WebP). A reasoning step with `sourceImages: "/input/<key>"` sees them; the schema refuses `sourceImages` on any other input.

Two modes:

- **Structure only (no `runtime`).** Each step's `processing/WORK.md` is its instruction word for word. `input/`, `output/` and `hooks/` describe the step's contract for people and agents, but nothing extra is enforced, and step scripts or checks are refused. This is how existing playbooks are converted.
- **Portable runtime (`runtime` declared).** The four Markdown files are composed into the instruction, the input and output schemas are checked at each boundary, and step scripts and checks run. New playbooks start here with a Gabriel text runtime. Declaring a runtime on an existing playbook changes how it runs (prompts, write rehearsal, lifecycle hooks), so it needs the owner's review.

Size: a skill folder holds at most 256 files. Each step folder has about nine files, so roughly 25 steps fit with the shared files; split a longer playbook into called playbooks.

Preserve an existing operator `assets/workflow.json`, journey graph or installed run's identity unless its owner requests migration. These formats use different executors and do not run step folders. The legacy graph migration tool does not convert them into modular native steps.

This is a Gabriel extension. Agent Skills supplies the instruction package; it does not prescribe this execution layout. MCP transports tool calls; it does not implement the workflow, hook schedule or human approval state machine. A host without this adapter must report unsupported execution.

## Owned files

```text
my-skill/
├── SKILL.md
├── playbook.json
├── references/                         # Shared policies
├── assets/                             # Shared resources
├── agent/                              # One folder: the steps and the agent files
│   ├── agent-info.json                 # The playbook's name, objective and completion criteria
│   ├── agent-workflow.json             # Points at playbook.json
│   └── prepare/                        # One folder per step
│       ├── step.json
│       ├── input/INPUT.md
│       ├── input/schema.json
│       ├── processing/WORK.md
│       ├── processing/scripts/check.mjs
│       ├── processing/scripts/prepare.mjs
│       ├── hooks/HOOKS.md
│       ├── hooks/hooks.json
│       ├── output/OUTPUT.md
│       ├── output/schema.json
│       ├── evals/evals.json
│       └── evals/fixtures/
└── evals/
    ├── evals.json                       # Whole-workflow behavior
    └── fixtures/
```

Recorded examples (fixtures) belong in `evals/fixtures/`: at the skill root, in a step's own `evals/`, and in a graph package, where `assets/capability.json` lists `evals/fixtures/<name>.json`. A package that still keeps them in a top-level `fixtures/` folder loads as before; `scripts/move-skill-fixtures-into-evals.mjs <skill folder> --apply` moves one.

Every step owns the Markdown, schemas, hooks and eval-suite files shown above. Script files are optional when there is no code. Do not add a discoverable SKILL.md per step. Link relevant WORK.md files and shared policies from the skill entry. `agent/agent-workflow.json` is `{ "schemaVersion": 1, "entry": "playbook.json" }`; it is not another workflow copy.

With a runtime, `playbook.json` is the portable v2 envelope `{schemaVersion:2, definition, skill:"."}`; without one it is the plain definition with module references. Either way the root composes each module:

```json
{
  "id": "prepare",
  "module": "agent/prepare/step.json",
  "dependsOn": ["creative"],
  "inputMappings": {"brief": "/steps/creative/brand_creative"}
}
```

The root owns identity, dependencies, input mappings, review `revisionTarget` and final output mappings. `step.json` owns `schemaVersion:1`, a native `definition` body and `processing: {scripts, work?}`. Do not repeat root composition, `instruction` or `stepExecution` inside that body. With a runtime the loader derives instructions from the four Markdown files; without one it uses WORK.md exactly. It compiles the JSON into the existing native executor. Inline native steps remain compatible; do not flatten an existing modular source when saving it.

## Work and checks

Read the bundled [step schema](step.schema.json), [hook schema](step-hooks.schema.json), [eval schema](step-evals.schema.json) and [root schema](studio-teams.schema.json) before generating files. A fixed-code module's `processing.work` is a `{scriptId,inputMappings}` reference. Its `definition.type` is `script`. A reason module uses WORK.md for model work; a review module waits for a real person.

Local script declarations use `event:"step"`, a safe `processing/scripts/<file>.mjs`, `.js`, `.cjs` or `.py` path, an interpreter, object input/output schemas and a bounded timeout. They cannot select another skill or remote origin. The loader namespaces `check` as `prepare--check`; authors retain local IDs in the module.

```json
{
  "schemaVersion": 1,
  "beforeWork": [{"scriptId":"check", "inputMappings":{"brief":"/input/brief"}}],
  "afterWork": [{"scriptId":"check", "inputMappings":{"brief":"/output/brief"}}]
}
```

This hooks file is inside one step's `hooks/` folder. References may map only that step's `/input` and `/output`. Use empty arrays for absent checks. The schedule is mapped input → input schema → beforeWork → work → output schema → afterWork → dependent work. Scripts exchange JSON through stdin/stdout. Checks must exit successfully and return `ok:true`. Missing files, unsafe paths, unknown IDs, failed schemas/checks or uncertain execution cannot be called a passing boundary.

Whole-task `BeforeTask`/`AfterTask` declarations stay in their package lifecycle scope. A provider tool/Stop hook needs its supported adapter. `runtime/hooks.json` may be an editor alias for whole-run settings; canonical lifecycle declarations are in `references/hooks.json`. Never lift `agent/<id>/hooks/hooks.json` into those settings.

## Human review and evals

A native review module declares `requiresApproval:true` and its review contract. The root's `revisionTarget` names an earlier step or `$inputs`. **Approved** binds the actual reviewer to the exact candidate. **Changes** invalidates the return target and dependent work, requiring fresh checks and approval. **Stop** cancels future dispatch. Never fabricate approval IDs, actor decisions or receipts in JSON. A check passing is not approval; a previous approval cannot authorize changed content.

Step-local `evals/evals.json` has `{schemaVersion:1,scope:"step",cases:[...]}`. Each case declares an ID, an `input` path inside `evals/fixtures/` and `expected:"pass"` or `"block"`. Non-script work also needs an `output` path containing an observed candidate. These fixtures verify contracts and fixed scripts; they never invent model output or approve a human review. Keep whole-workflow prompt/behavior evals at root. The scoped fixture evaluator requires an isolated host executor; there is no new one-click step-eval UI. Missing compute is inconclusive, not a successful negative case.

Fixed checks and scheduling surround nondeterministic model work. Record separate evidence for boundary checks, semantic quality, actual human branches and live effects. Feedback proposes a reviewed source revision; rerun evals before adoption. Never silently rewrite an accepted package or its pinned in-flight runs.

## Validate and save

The downloaded `scripts/studio-program.cjs` exports `studioPlaybookSchema` and `resolveStudioStepModules`. A local working JSON object `{playbook,files}` can hold the portable envelope's definition and a record of package-relative file paths to text:

```js
const {studioPlaybookSchema, resolveStudioStepModules} = require('./scripts/studio-program.cjs');
const {playbook, files} = require('./module-source.json');
const compiled = resolveStudioStepModules(studioPlaybookSchema.parse(playbook), files);
console.log(compiled.steps.map(step => step.id));
```

This resolves package files and checks native structure without executing scripts, models, connectors or eval cases. `team-manager.cjs validate` checks the workspace asset shape; it is not a full package execution test. Server preview remains required for schema validity, current permissions, source pins and registration.

Use the existing profile's source-save/import flow. For an owned native package in an exported workspace asset, retain its root-relative files in the matching `playbookSkills` row (`studio:<key>`, or its existing `command:<id>` owner). Export before changing anything and use current version, workspace revision and Git head in preview/commit. `register_playbook` accepts the owned `skill` folder and exact library `bindings` atomically. New structured native authoring scaffolds complete modules; an incomplete supplied module remains an error. In Skill Editor, Apply and Save retain source and executable together. Read back the source and `app_studio_playbook_workflow` diagram. Saving starts no work.

The [modular steps specification](https://gabriel-operator.github.io/domain-specific-agent-harness-spec/concepts/modular-steps/) includes the complete Archer example. Keep the module profile distinct from operator workflows, journey graphs and runtime receipts.
