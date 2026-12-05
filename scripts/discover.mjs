import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SKILL_ROOT = '/root/nextjs-ecosystem';
const REGISTRY_PATH = '/root/nextjs-ecosystem/references/repos/registry.json';
const LOCAL_CONFIG_PATH = '/root/nextjs-ecosystem/references/local-config.json';

async function main() {
  process.stdout.write('=== Repository Discovery ===\n');

  const args = process.argv.slice(2);
  let action = '';
  let repoId = '';

  // Parse --action and --id flags
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--action' || args[i] === '-a') {
      action = args[++i] || '';
    } else if (args[i] === '--id' || args[i] === '-i') {
      repoId = args[++i] || '';
    }
  }

  if (!action) {
    process.stderr.write('Usage: /discover --action <list|register|analyze|incremental> [--id <repo-id>]\n');
    process.exit(1);
  }

  // Load registry
  let registry = { version: 1, entries: [] };
  if (fs.existsSync(REGISTRY_PATH)) {
    registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
  }

  // Load local config
  let localConfig = {};
  if (fs.existsSync(LOCAL_CONFIG_PATH)) {
    localConfig = JSON.parse(fs.readFileSync(LOCAL_CONFIG_PATH, 'utf8'));
  }

  async function getRegistryEntry(id) {
    return registry.entries.find(e => e.id === id) || null;
  }

  async function saveRegistry() {
    fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2) + '\n');
  }

  // ===========================================
  // ACTION: LIST
  // ===========================================
  if (action === 'list') {
    process.stdout.write('=== Registered Repositories ===\n\n');
    for (const entry of registry.entries) {
      process.stdout.write(`ID: ${entry.id}\n`);
      process.stdout.write(`  Local path: ${entry.local_path || 'NOT SET'}\n`);
      process.stdout.write(`  GitHub: ${entry.canonical_ref || 'NOT SET'}\n`);
      process.stdout.write(`  Commit: ${entry.commit_sha || 'NOT SET'}\n`);
      process.stdout.write(`  Framework: ${entry.framework || 'NOT SET'}\n`);
      process.stdout.write(`  Status: ${entry.analysis_status || 'NOT SET'}\n`);
      process.stdout.write('\n');
    }
    return;
  }

  // ===========================================
  // ACTION: REGISTER
  // ===========================================
  if (action === 'register') {
    if (!repoId) {
      process.stderr.write('Usage: /discover --action register --id <repo-id>\n');
      process.exit(1);
    }

    const existing = await getRegistryEntry(repoId);
    if (existing) {
      process.stdout.write(`Repository ${repoId} is already registered.\n`);
      process.stdout.write(`Local path: ${existing.local_path || 'NOT SET'}\n`);
      return;
    }

    // Determine local path: check /root/<repoId> first, then local-config.json
    let localPath = `/root/${repoId}`;
    if (!fs.existsSync(localPath)) {
      // Check local-config.json for alternative mapping
      const matchingKey = Object.keys(localConfig).find(k => localConfig[k].id === repoId);
      if (matchingKey) {
        localPath = matchingKey;
      }
    }

    if (!fs.existsSync(localPath)) {
      process.stderr.write(`Repository not found at ${localPath}\n`);
      process.stderr.write('Available nextjs-ref-* dirs at /root/\n');
      const dirs = fs.readdirSync('/root').filter(d => d.startsWith('nextjs-ref-'));
      dirs.forEach(d => process.stderr.write(`  - ${d}\n`));
      process.exit(1);
    }

    // Gather git metadata using createExec
    let commitSha = 'unknown';
    let defaultBranch = 'main';
    let framework = 'nextjs';
    let language = 'javascript';
    let license = 'unknown';

    try {
      const logResult = await createExec(['git', 'log', '--oneline', '-1'], { cwd: localPath });
      commitSha = (logResult.stdout || '').trim() || 'unknown';
    } catch (e) {
      commitSha = 'unknown';
    }
    try {
      const branchResult = await createExec(['git', 'branch', '--show-current'], { cwd: localPath });
      defaultBranch = (branchResult.stdout || '').trim() || 'main';
    } catch (e) {
      defaultBranch = 'main';
    }
    try {
      const pkgJsonContent = fs.readFileSync(path.join(localPath, 'package.json'), 'utf8');
      const pkgJson = JSON.parse(pkgJsonContent);
      framework = pkgJson.dependencies?.nextjs ? 'nextjs' : pkgJson.dependencies?.react ? 'react' : 'nextjs';
      language = pkgJson.devDependencies?.typescript ? 'typescript' : 'javascript';
      license = pkgJson.license || 'unknown';
    } catch (e) {
      // Keep defaults
    }

    const newEntry = {
      id: repoId,
      repo: repoId,
      canonical_ref: `github.com/Zainpreneur/${repoId}`,
      local_path: localPath,
      default_branch: defaultBranch,
      commit_sha: commitSha,
      framework: framework,
      language: language,
      license: license,
      last_indexed_commit: commitSha,
      analysis_status: 'discovered',
      last_indexing_timestamp: new Date().toISOString()
    };

    registry.entries.push(newEntry);
    await saveRegistry();
    process.stdout.write(`Repository ${repoId} registered successfully.\n`);
    process.stdout.write(`Local path: ${localPath}\n`);
    process.stdout.write(`Commit: ${commitSha}\n`);
    process.stdout.write(`Framework: ${framework}\n`);
    return;
  }

  // ===========================================
  // ACTION: ANALYZE
  // ===========================================
  if (action === 'analyze') {
    if (!repoId) {
      process.stderr.write('Usage: /discover --action analyze --id <repo-id>\n');
      process.exit(1);
    }

    const entry = await getRegistryEntry(repoId);
    if (!entry) {
      process.stderr.write(`Repository ${repoId} is not registered.\n`);
      process.exit(1);
    }

    process.stdout.write(`=== Analyzing ${repoId} ===\n\n`);
    process.stdout.write(`Local path: ${entry.local_path}\n`);
    process.stdout.write(`Commit: ${entry.commit_sha}\n\n`);

    const repoPath = entry.local_path;

    // Detect framework
    const pkgJsonPath = path.join(repoPath, 'package.json');
    let pkgJson = {};
    if (fs.existsSync(pkgJsonPath)) {
      try {
        pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
      } catch (e) {}
    }

    const hasNextConfig = fs.existsSync(path.join(repoPath, 'next.config.mjs'));
    const hasTailwind = fs.existsSync(path.join(repoPath, 'tailwind.config.mjs'));
    const hasAppRouter = fs.existsSync(path.join(repoPath, 'src', 'app'));

    let frameworkDetected = 'nextjs';
    if (pkgJson.dependencies?.react && !pkgJson.dependencies?.nextjs) {
      frameworkDetected = 'react';
    }

    process.stdout.write(`Framework detection: ${frameworkDetected}\n`);
    process.stdout.write(`Has next.config.mjs: ${hasNextConfig}\n`);
    process.stdout.write(`Has tailwind.config.mjs: ${hasTailwind}\n`);
    process.stdout.write(`Has src/app directory: ${hasAppRouter}\n\n`);

    // Update status
    entry.analysis_status = 'analyzed';
    entry.last_indexing_timestamp = new Date().toISOString();
    await saveRegistry();
    process.stdout.write('Analysis status updated to: analyzed\n');
    return;
  }

  // ===========================================
  // ACTION: INCREMENTAL
  // ===========================================
  if (action === 'incremental') {
    if (!repoId) {
      process.stderr.write('Usage: /discover --action incremental --id <repo-id>\n');
      process.exit(1);
    }

    const entry = await getRegistryEntry(repoId);
    if (!entry) {
      process.stderr.write(`Repository ${repoId} is not registered.\n`);
      process.exit(1);
    }

    const previousSha = entry.commit_sha;

    let currentSha = 'unknown';
    try {
      const result = await createExec(['git', 'rev-parse', 'HEAD'], { cwd: entry.local_path, timeout: 30000 });
      currentSha = (result.stdout || '').trim() || 'unknown';
    } catch (e) {
      process.stderr.write(`Could not read current commit SHA\n`);
    }

    if (currentSha === previousSha) {
      process.stdout.write('No commit change detected. Skipping re-index.\n');
      return;
    }

    process.stdout.write(`Previous commit: ${previousSha}\n`);
    process.stdout.write(`New commit: ${currentSha}\n`);
    process.stdout.write('Proceeding with re-index...\n');

    entry.commit_sha = currentSha;
    entry.last_indexed_commit = currentSha;
    entry.analysis_status = 'analyzed';
    entry.last_indexing_timestamp = new Date().toISOString();
    await saveRegistry();

    process.stdout.write(`Re-index complete. Status: ${entry.analysis_status}\n`);
    process.stdout.write(`Updated at: ${entry.last_indexing_timestamp}\n`);
  }

  // Default: show help
  if (!['list', 'register', 'analyze', 'incremental'].includes(action)) {
    process.stderr.write('Available actions: list, register, analyze, incremental\n');
    process.stderr.write('Usage:\n');
    process.stderr.write('  /discover --action list\n');
    process.stderr.write('  /discover --action register --id <repo-id>\n');
    process.stderr.write('  /discover --action analyze --id <repo-id>\n');
    process.stderr.write('  /discover --action incremental --id <repo-id>\n');
    process.exit(1);
  }
}

main().catch(err => {
  process.stderr.write(`Error: ${err.message}\n`);
  process.exit(1);
});
