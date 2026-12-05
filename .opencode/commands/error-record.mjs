import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const ROOT = '/root/nextjs-ecosystem';
const ERROR_INTELLIGENCE_DIR = '/root/nextjs-ecosystem/references/error-intelligence';
const INCIDENTS_FILE = ERROR_INTELLIGENCE_DIR + '/incidents.jsonl';

async function main() {
  process.stdout.write('=== Error Record ===\n');

  const args = process.argv.slice(2);
  let id = '', project = '', module = '', error_output = '', error_category = '', file_path = '', line_number = '0';

  // Parse CLI arguments
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--id' && i + 1 < args.length) id = args[++i];
    else if (args[i] === '--project' && i + 1 < args.length) project = args[++i];
    else if (args[i] === '--module' && i + 1 < args.length) module = args[++i];
    else if (args[i] === '--error-output' && i + 1 < args.length) error_output = args[++i];
    else if (args[i] === '--category' && i + 1 < args.length) error_category = args[++i];
    else if (args[i] === '--file-path' && i + 1 < args.length) file_path = args[++i];
    else if (args[i] === '--line-number' && i + 1 < args.length) line_number = args[++i];
  }

  // Validate required fields
  if (!id) {
    process.stderr.write('Error: --id is required\n');
    process.exit(1);
  }
  if (!error_output) {
    process.stderr.write('Error: --error-output is required\n');
    process.exit(1);
  }
  if (!file_path) {
    process.stderr.write('Error: --file-path is required\n');
    process.exit(1);
  }

  // Compute fingerprint
  const fingerprint = crypto.createHash('sha256')
    .update(error_output + file_path + line_number)
    .digest('hex');

  // Create incident record
  const incident = {
    id: id,
    timestamp: new Date().toISOString(),
    project: project || 'component-library-platform',
    module: module || file_path,
    original_error_output: error_output,
    error_category: error_category || 'build-error',
    file_path: file_path,
    line_number: parseInt(line_number),
    framework: 'nextjs',
    framework_version: '16.4.6',
    runtime: 'node',
    runtime_version: '22.14.0',
    environment: 'termux',
    reproduction_steps: [],
    diagnosis: 'Pending analysis',
    confirmed_root_cause: 'TBD',
    resolution: 'Pending',
    verification_commands: [],
    verification_results: 'PENDING — run after resolution',
    regression_prevention: 'Under review',
    status: 'open',
    confidence: 'low',
    related_incidents: [],
    tags: [error_category || 'build-error', 'nextjs', '16.4.6']
  };

  // Serialize incident to compact JSON (no pretty-print to avoid newlines inside JSON)
  const incidentJson = JSON.stringify(incident);

  // Read existing incidents
  let existing = '';
  if (fs.existsSync(INCIDENTS_FILE)) {
    existing = fs.readFileSync(INCIDENTS_FILE, 'utf8');
  }
  const lines = existing.split('\n').filter(l => l.trim());

  // Check for duplicate fingerprint
  const existingFingerprints = {};
  for (const line of lines) {
    try {
      const rec = JSON.parse(line);
      const fp = crypto.createHash('sha256')
        .update(rec.original_error_output + rec.file_path + String(rec.line_number))
        .digest('hex');
      existingFingerprints[fp] = rec.id;
    } catch (e) { /* skip malformed lines */ }
  }

  if (existingFingerprints[fingerprint]) {
    const existingId = existingFingerprints[fingerprint];
    process.stdout.write('Warning: Fingerprint matches existing incident ' + existingId + '.\n');
    process.stdout.write('Linking new incident ID ' + id + ' to existing record.\n');
    incident.related_incidents = [existingId];
  }

  // Append new record (compact JSON + newline)
  lines.push(incidentJson);
  fs.writeFileSync(INCIDENTS_FILE, lines.join('\n') + '\n');

  // Update fingerprints.json
  let fingerprints = {};
  if (fs.existsSync(ERROR_INTELLIGENCE_DIR + '/fingerprints.json')) {
    fingerprints = JSON.parse(fs.readFileSync(ERROR_INTELLIGENCE_DIR + '/fingerprints.json', 'utf8'));
  }
  if (!fingerprints[fingerprint]) {
    fingerprints[fingerprint] = [];
  }
  if (!fingerprints[fingerprint].includes(id)) {
    fingerprints[fingerprint].push(id);
  }
  fs.writeFileSync(ERROR_INTELLIGENCE_DIR + '/fingerprints.json', JSON.stringify(fingerprints, null, 2) + '\n');

  // Update search-index.json
  let searchIndex = { by_category: {}, by_framework: {}, by_status: {} };
  if (fs.existsSync(ERROR_INTELLIGENCE_DIR + '/search-index.json')) {
    searchIndex = JSON.parse(fs.readFileSync(ERROR_INTELLIGENCE_DIR + '/search-index.json', 'utf8'));
  }

  const cat = (error_category || 'build-error').toLowerCase().replace(/\s+/g, '-');
  if (!searchIndex.by_category[cat]) searchIndex.by_category[cat] = [];
  if (!searchIndex.by_category[cat].includes(id)) searchIndex.by_category[cat].push(id);

  const fw = 'nextjs';
  if (!searchIndex.by_framework[fw]) searchIndex.by_framework[fw] = [];
  if (!searchIndex.by_framework[fw].includes(id)) searchIndex.by_framework[fw].push(id);

  const st = 'open';
  if (!searchIndex.by_status[st]) searchIndex.by_status[st] = [];
  if (!searchIndex.by_status[st].includes(id)) searchIndex.by_status[st].push(id);

  fs.writeFileSync(ERROR_INTELLIGENCE_DIR + '/search-index.json', JSON.stringify(searchIndex, null, 2) + '\n');

  process.stdout.write('\n');
  process.stdout.write('Incident recorded successfully!\n');
  process.stdout.write('ID: ' + incident.id + '\n');
  process.stdout.write('Fingerprint: ' + fingerprint + '\n');
  process.stdout.write('Status: ' + incident.status + '\n');
  process.stdout.write('\n');
  process.stdout.write('Updated files:\n');
  process.stdout.write('  - references/error-intelligence/incidents.jsonl\n');
  process.stdout.write('  - references/error-intelligence/fingerprints.json\n');
  process.stdout.write('  - references/error-intelligence/search-index.json\n');
  process.stdout.write('\n');
}

main().catch(err => {
  process.stderr.write('Error: ' + err.message + '\n');
  process.exit(1);
});
