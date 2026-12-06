'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { studioAssetSchema, normalizeStudioPlaybook } = require('./studio-program.cjs');
const operations = new Set(['skill_library','save_library_skill','skill_playbook_preview','list_teams','create_team','export_definitions','commit_definitions','migrate_definitions','recover_definitions','register_playbook','start_playbook','get_playbook_run','cancel_playbook_run','resolve_connection_request','bind_program_connector','approve_program_effect','capture_program_procedure','adopt_program_procedure','program_automation','activate_program_automation','enroll_program_automation','configure_publisher','meeting_cycles','map_meeting_contact','resume_meeting_cycle','briefing_phones','bind_briefing_phone','resources','save_resource','resource_data','import_team_model','finish_team_setup','connector_catalog','connector_accounts','inspect_connector','prepare_connector','list_connectors','install_connector','get_team','read_page','read_receipt','threads','read_thread','create_page','append_to_page','add_memory_note','post_message','start_thread','post_to_thread','resolve_comment','comment_on_page','resolve_suggestion','restore_page','work','get_tasks','read_execution','read_plan','update_goal','team_room','resolve_thread','knowledge_search','knowledge_read','knowledge_create','knowledge_update','knowledge_lifecycle','knowledge_graph','knowledge_reviews','knowledge_suggest','knowledge_review','knowledge_export','knowledge_import']);
const scopedRuntimeOperations = new Set(['playbook_runtime', 'provider_models', 'set_playbook_runtime', 'run', 'run_history', 'team_sdk', 'set_app_allowance']);
async function call(operation, input) {
  const workspaceLifecycle = ['update_team', 'remove_team', 'restore_team'].includes(operation);
  if (!operations.has(operation) && !workspaceLifecycle && !scopedRuntimeOperations.has(operation) && !['model_accounts', 'set_model'].includes(operation) && !['publishers','capture_connections','bind_capture_connection','connection_setup','preview_result_mapping','preview_connector_read','authorize_connector','prepare_rest_connector','app_builder_skill','preview_private_app','register_private_app','app_data','configure_app'].includes(operation)) throw new Error('Unknown team-manager operation.');
  if ((workspaceLifecycle || scopedRuntimeOperations.has(operation)) && !process.env.GABRIEL_TEAM_MCP_URL) throw new Error('Use the selected workspace’s Studio MCP connection for this operation.');
  if(process.env.GABRIEL_TEAM_MCP_URL){
    const endpoint=new URL(process.env.GABRIEL_TEAM_MCP_URL);
    if(endpoint.protocol!=='https:' && !(endpoint.protocol==='http:' && ['localhost','127.0.0.1'].includes(endpoint.hostname)) || endpoint.username || endpoint.password || !process.env.GABRIEL_API_TOKEN)throw new Error('Use your team-scoped MCP URL and workspace session key.');
    const response=await fetch(endpoint,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+process.env.GABRIEL_API_TOKEN,'Content-Type':'application/json',Accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'app_studio_'+operation,arguments:input}}),signal:AbortSignal.timeout(120000)});
    const data=await response.json();if(!response.ok||data.error)throw new Error(data.error?.message||'Team setup request failed.');
    const text=data.result?.content?.find(item=>item.type==='text')?.text;if(!text)throw new Error('The team tool returned no result.');return JSON.parse(text);
  }
  const base = new URL(process.env.GABRIEL_BASE_URL || 'https://gabrieloperator.com');
  if (base.protocol !== 'https:' || base.username || base.password || !process.env.GABRIEL_API_TOKEN) throw new Error('Set your HTTPS GABRIEL_BASE_URL and session GABRIEL_API_TOKEN.');
  const response = await fetch(new URL('/api/v1/app/studio/' + operation, base), { method: 'POST', redirect: 'error', headers: { Authorization: 'Bearer ' + process.env.GABRIEL_API_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(input), signal: AbortSignal.timeout(120000) });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.error?.message || 'The Studio request failed.');
  return result.data;
}
async function main() {
  const [command, file, outputFile] = process.argv.slice(2);
  const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
  let result, output = outputFile || 'studio-result.json';
  if (command === 'fingerprint') { const value = normalizeStudioPlaybook(read(file)); const stable = v => Array.isArray(v) ? '[' + v.map(stable).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}' : JSON.stringify(v) ?? 'null'; console.log(require('node:crypto').createHash('sha256').update(stable(value)).digest('hex')); return; }
  if (command === 'modularize') { modularize(path.resolve(file || '.'), process.argv.includes('--apply')); return; }
  if (command === 'repin') { repin(path.resolve(file || '.'), process.argv.includes('--apply')); return; }
  if (command === 'port-commands') { const only = process.argv.indexOf('--only'); portCommands(path.resolve(file || '.'), process.argv.includes('--apply'), only < 0 ? undefined : new Set((process.argv[only + 1] || '').split(',').filter(Boolean)), process.argv.includes('--refresh-wrapped')); return; }
  if (command === 'validate') { const value = read(file); studioAssetSchema.parse(value.asset || value); console.log('Definition valid offline. Live scope and source pins still require preview.'); return; }
  if (command === 'export') { result = await call('export_definitions', {}); output = file || 'studio-snapshot.json'; }
  else if (command === 'preview' || command === 'commit') { const proposal = read(file); studioAssetSchema.parse(proposal.asset); result = await call('commit_definitions', { ...(proposal.teamId ? { teamId: proposal.teamId } : {}), asset: proposal.asset, expectedRevision: proposal.expectedRevision, expectedHead: proposal.expectedHead, validateOnly: command === 'preview' }); }
  else if (command === 'call') { result = await call(file, read(outputFile)); output = 'studio-result.json'; }
  else throw new Error('Use export, validate, modularize, port-commands, repin, preview, commit or call.');
  fs.writeFileSync(output, JSON.stringify(result, null, 2) + '\n', { mode: 0o600 }); console.log(output);
}
/**
 * Brings every structured Studio playbook of a persona repository to the current layout without changing how it runs:
 * its steps in one folder, agent/<step-id>/, beside agent/agent-info.json and agent/agent-workflow.json. Inline steps
 * move into folders; a package from the earlier layout (steps/<id>/ and metadata/agent-*.json) is moved into agent/.
 * Without --apply it only reports the plan. Packing the folders is left to scripts/build-playbook-skills.cjs.
 */
function modularize(root, apply) {
  const { modularizePlaybook, studioPlaybookSchema } = require('./studio-program.cjs');
  const assetFile = path.join(root, 'assets/studio-teams.json'), asset = JSON.parse(fs.readFileSync(assetFile, 'utf8'));
  const stable = v => JSON.stringify(v, (_k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x);
  const walk = (dir, prefix = '') => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory()
    ? walk(path.join(dir, entry.name), prefix + entry.name + '/') : [[prefix + entry.name, fs.readFileSync(path.join(dir, entry.name), 'utf8')]]);
  const writes = [], removals = [], plan = [];
  // The folder that names a playbook in its SKILL.md. The packed row in the asset may not exist yet for a folder that was just given an owner.
  const folderNamed = playbookId => {
    const skills = path.join(root, 'skills');
    for (const name of fs.existsSync(skills) ? fs.readdirSync(skills).sort() : []) {
      const file = path.join(skills, name, 'SKILL.md');
      if (fs.existsSync(file) && new RegExp('^\\s+gabriel-playbook:\\s*"?' + playbookId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"?\\s*$', 'm').test(fs.readFileSync(file, 'utf8'))) return 'skills/' + name;
    }
  };
  asset.playbooks.forEach((book, index) => {
    if (book.kind !== 'structured') return;
    // Studio uses a playbook's own folder (studio:<key>) or, when it has none and replaces a command, that command's (command:<id>).
    const rows = asset.playbookSkills || [], commandId = book.replacesCommand && 'command:' + book.replacesCommand;
    const packed = rows.find(row => row.playbookId === 'studio:' + book.key) || (commandId && rows.find(row => row.playbookId === commandId));
    const named = !packed && (folderNamed('studio:' + book.key) || (commandId && folderNamed(commandId)));
    const owned = packed || (named && { path: named });
    const name = owned ? path.basename(owned.path) : book.key.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 64);
    const folder = owned ? owned.path : 'skills/' + name;
    if (!owned && fs.existsSync(path.join(root, folder))) throw new Error(`${folder} exists but does not name studio:${book.key} in metadata.gabriel-playbook.`);
    const files = owned ? Object.fromEntries(walk(path.join(root, folder))) : { 'SKILL.md': `---\nname: ${name}\ndescription: ${JSON.stringify(`Run the ${book.name} playbook: ${book.steps.map(step => step.title).join(', ')}.`.slice(0, 1024))}\nmetadata:\n  gabriel-playbook: "studio:${book.key}"\n---\n\n# ${book.name}\n` };
    // The objective and completion criteria that agent-info.json records are the placed bot's own.
    const bot = (asset.teams || []).flatMap(team => team.bots || []).find(row => row.playbookId === 'studio:' + book.key);
    const { teamId, ...definition } = book, before = studioPlaybookSchema.parse(definition);
    // With no placed bot, the objective is what the skill says it is for: its description up to "Use when".
    const described = /^description:\s*("(?:[^"\\]|\\.)*")/m.exec(files['SKILL.md'] || ''), skillObjective = described && JSON.parse(described[1]).split(/\s+Use when\b/)[0].trim();
    const result = modularizePlaybook(before, files, { objective: (bot && bot.objective) || skillObjective || undefined, completionCriteria: bot && bot.completionCriteria });
    if (result.files === files) return;
    // Strict: every step, the runtime and everything else must come out as it went in. A package from the earlier layout
    // names its step folders and step scripts as steps/<id>/..., so compare against that with the folder name mapped.
    const withoutModule = ({ module: _m, ...step }) => step;
    const expected = JSON.parse(JSON.stringify(before).replace(/"steps\/([A-Za-z0-9_-]+)\//g, '"agent/$1/'));
    if (stable(result.playbook.steps.map(withoutModule)) !== stable(expected.steps.map(withoutModule)) || stable(result.playbook.runtime) !== stable(expected.runtime)
      || stable({ ...result.playbook, steps: [] }) !== stable({ ...expected, steps: [] })) throw new Error(`studio:${book.key} would not run exactly as before; nothing was written.`);
    for (const [file, content] of Object.entries(result.files)) if (!owned || files[file] !== content) writes.push([path.join(root, folder, file), content]);
    for (const file of Object.keys(files)) if (!(file in result.files)) removals.push(path.join(root, folder, file));
    asset.playbooks[index] = { ...result.playbook, ...(teamId && { teamId }) };
    plan.push({ playbook: 'studio:' + book.key, folder, steps: before.steps.length, approvals: before.steps.filter(step => step.requiresApproval).length,
      action: before.steps.every(step => step.module) ? 'move to the agent/ folder' : 'create step folders in agent/' });
  });
  studioAssetSchema.parse(asset);
  if (!plan.length) { console.log('Every structured playbook already keeps its steps and agent files in the agent/ folder.'); return; }
  if (!apply) { console.log(JSON.stringify({ plan, files: writes.length, removed: removals.length, apply: 'Run again with --apply to write them.' }, null, 2)); return; }
  for (const [target, content] of writes) { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, content); }
  for (const target of removals) {
    fs.unlinkSync(target);
    // Leave no empty steps/ or metadata/ folders behind once their files have moved.
    for (let dir = path.dirname(target); dir.startsWith(root + path.sep) && fs.existsSync(dir) && !fs.readdirSync(dir).length; dir = path.dirname(dir)) fs.rmdirSync(dir);
  }
  fs.writeFileSync(assetFile, JSON.stringify(asset, null, 2) + '\n');
  // Pack the folders into the persona's asset, pin the bots to the playbooks as they now are, and run its own check.
  const build = path.join(root, 'scripts/build-playbook-skills.cjs');
  if (fs.existsSync(build)) execFileSync('node', [build], { cwd: root, stdio: 'inherit' });
  const moved = repin(root, true);
  if (fs.existsSync(build)) execFileSync('node', [build, '--check'], { cwd: root, stdio: 'inherit' });
  console.log(JSON.stringify({ plan, files: writes.length, removed: removals.length, repinned: moved.length,
    next: fs.existsSync(build) ? 'Packed, re-pinned and checked. Review the changes, then commit.' : 'Run the persona\'s build script if it has one, then commit.' }, null, 2));
}

/**
 * Replaces a persona's slash commands with Studio playbooks, from what each command publishes about itself (its
 * questions, the stages of its loop, the agents that own them and how its tasks execute):
 *   native   every stage is agent work: one step per stage, an approval at each decision.
 *   wrapped  the command acts through tools, pipelines, media or a sandbox: the playbook runs it as one step.
 *   kept     a guided journey, a package graph, a Canvas-screen flow or a photo/file input: left as it is.
 * The command's skill folder stays filed under the command (Studio uses it for the playbook that replaces the
 * command) and gets its step folders. Without --apply it only reports the plan. --only takes a comma-separated list of command ids.
 */
function portCommands(root, apply, only, refreshWrapped = false) {
  const { portCommand, studioAssetSchema } = require('./studio-program.cjs');
  const exists = file => fs.existsSync(path.join(root, file)), read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  const assetFile = 'assets/studio-teams.json', asset = read(assetFile);
  const commands = ((((read('assets/chat-config.json').publishedConfig || {}).agentTopology || {}).slashCommands) || []).filter(row => row.enabled !== false);
  const loops = exists('assets/command-playgrounds.json') ? Object.fromEntries((read('assets/command-playgrounds.json').commands || []).map(row => [row.commandRef, row])) : {};
  const repos = exists('references/registry.json') ? Object.fromEntries((read('references/registry.json').repos || []).map(row => [row.resourceKey, row])) : {};
  const trigger = value => String(value || '').trim().replace(/^\//, '');
  const graphs = new Set((asset.commandGraphs || []).map(graph => trigger(graph.trigger)));
  const folders = {};
  for (const name of exists('skills') ? fs.readdirSync(path.join(root, 'skills')).sort() : []) {
    const file = path.join(root, 'skills', name, 'SKILL.md');
    const owner = fs.existsSync(file) && /^\s+gabriel-playbook:\s*"?command:([^"\s]+)"?\s*$/m.exec(fs.readFileSync(file, 'utf8'));
    if (owner) folders[owner[1]] = name;
  }
  // How each task of the command's team executes, from the command itself and from the workflow it runs.
  const taskKinds = command => {
    const kinds = [], execution = command.execution || {};
    const canvas = value => { for (const task of (value && value.taskTypes) || []) { const how = task.execution || {}; kinds.push(how.type ? how.type + (how.toolId ? ':' + how.toolId : '') : 'agent'); } };
    canvas(execution.canvas);
    const repo = repos[execution.workflowRef && execution.workflowRef.resourceKey], file = repo && path.join(repo.path, 'assets/workflow.json');
    if (file && exists(file)) for (const step of ((read(file).structure || {}).steps || [])) {
      if (step.action_type === 'navigate') continue;
      if (step.action_type !== 'persona_capability') { kinds.push('workflow:' + step.action_type); continue; }
      const how = (step.personaCapabilityConfig || {}).execution || {};
      if (how.type === 'canvas_task_execution') canvas(how.canvas); else kinds.push(how.type || 'persona_capability');
    }
    if (!['canvas_task_execution', 'operator_action'].includes(execution.type)) kinds.push(execution.type || 'unknown');
    return kinds;
  };
  const plan = [], ported = [];
  for (const command of commands) {
    const id = trigger(command.id || command.trigger);
    if (only && !only.has(id)) continue;
    const row = { command: id, mode: 'kept', reason: '' };
    plan.push(row);
    const existing = asset.playbooks.find(book => book.replacesCommand === id);
    // --refresh-wrapped rebuilds a playbook that only runs the command (one command step), so it takes what a wrapper takes now.
    const wrapper = existing && existing.kind === 'structured' && existing.steps.length === 1 && existing.steps[0].type === 'command';
    if (existing && !(refreshWrapped && wrapper)) { row.reason = `already replaced by the playbook ${existing.key}`; continue; }
    const key = existing ? existing.key : folders[id];
    if (!key) { row.reason = 'it has no skill folder to hold step folders'; continue; }
    if (!existing && asset.playbooks.some(book => book.key === key)) { row.reason = `a playbook named ${key} already exists`; continue; }
    const loop = (loops[command.id] || {}).loop || {};
    const port = portCommand(key, {
      id, label: command.label || id, description: command.description, guidedJourney: Boolean(command.guidedJourney), graph: graphs.has(id), attachments: Boolean(command.attachmentInput),
      intake: ((command.preRunIntake || {}).steps || []).map(step => ({ id: (step.question || {}).id || step.id, text: (step.question || {}).text || step.label || '',
        options: ((step.question || {}).options || []).map(option => typeof option === 'string' ? option : option.label || option.value || ''), required: step.allowSkip !== true })),
      agents: ((command.team || {}).agents || []).map(agent => ({ id: agent.id, goal: agent.goal, stageIds: agent.stageIds })),
      stages: (loop.stages || []).map(stage => ({ id: stage.id, kind: stage.kind, label: stage.label, runtimeNodeIds: stage.runtimeNodeIds, ownerAgentIds: stage.ownerAgentIds })),
      taskKinds: taskKinds(command),
    });
    Object.assign(row, { mode: port.mode, reason: port.reason, key });
    if (existing && port.mode !== 'wrapped') { Object.assign(row, { mode: 'kept', reason: `${existing.key} is left as it is: the command is no longer one a wrapper runs` }); continue; }
    if (port.playbook) ported.push({ id, key, book: port.playbook });
  }
  const summary = plan.reduce((counts, row) => ({ ...counts, [row.mode]: (counts[row.mode] || 0) + 1 }), {});
  if (!apply || !ported.length) { console.log(JSON.stringify({ summary, plan, apply: ported.length ? 'Run again with --apply to write them.' : undefined }, null, 2)); return; }
  // The folder stays filed under the command it started as: Studio runs, edits and downloads that one folder for the
  // playbook that replaces it, and cards placed from the plain command keep finding it.
  for (const { book } of ported) asset.playbooks = [...asset.playbooks.filter(row => row.key !== book.key), book];
  studioAssetSchema.parse(asset);
  fs.writeFileSync(path.join(root, assetFile), JSON.stringify(asset, null, 2) + '\n');
  console.log(JSON.stringify({ summary, plan }, null, 2));
  modularize(root, true);
}

/**
 * A placed bot is pinned to the fingerprint of its playbook, and Studio refuses a bot whose pin no longer matches
 * ("review and reconnect"). Anything that rewrites a playbook (step folders, a layout move, a hand edit) must re-pin
 * the bots that use it. Without --apply this only lists the pins that have moved. Run it after packing the folders.
 */
function repin(root, apply) {
  const { repinTeamBots } = require('./studio-program.cjs');
  const assetFile = path.join(root, 'assets/studio-teams.json'), asset = JSON.parse(fs.readFileSync(assetFile, 'utf8'));
  studioAssetSchema.parse(asset);
  const moved = repinTeamBots(asset);
  if (!moved.length) { console.log('Every placed bot is pinned to its playbook as it is now.'); return moved; }
  if (!apply) { console.log(JSON.stringify({ stale: moved, apply: 'Run again with --apply to re-pin them.' }, null, 2)); return moved; }
  fs.writeFileSync(assetFile, JSON.stringify(asset, null, 2) + '\n');
  console.log(JSON.stringify({ repinned: moved }, null, 2));
  return moved;
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { call };
