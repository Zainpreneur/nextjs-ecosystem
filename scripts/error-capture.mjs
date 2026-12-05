import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = '/root/nextjs-ecosystem';
const ERROR_INTELLIGENCE_DIR = '/root/nextjs-ecosystem/references/error-intelligence';
const INCIDENTS_FILE = ERROR_INTELLIGENCE_DIR + '/incidents.jsonl';

const cmdMap = {
  'build': 'npm run build 2>&1',
  'typecheck': 'npx tsc --noEmit 2>&1',
  'lint': 'npm run lint 2>&1',
  'test': 'npm test 2>&1'
};

async function recordErrorFromOutput(errorOutput, options) {
  const project = options.project || 'component-library-platform';
  const category = options.category || 'build-error';
  const filePath = options.file_path || '';
  const lineNumber = options.line_number !== undefined ? String(options.line_number) : '0';

  const fingerprint = crypto.createHash('sha256').update(errorOutput + filePath + lineNumber).digest('hex');

  let existing = '';
  if (fs.existsSync(INCIDENTS_FILE)) {
    existing = fs.readFileSync(INCIDENTS_FILE, 'utf8');
  }
  const lines = existing.split('\n').filter(l => l.trim());
  const existingFingerprints = {};
  for (const line of lines) {
    try {
      const rec = JSON.parse(line);
      const fp = crypto.createHash('sha256').update(rec.original_error_output + rec.file_path + String(rec.line_number)).digest('hex');
      existingFingerprints[fp] = rec.id;
    } catch (e) { /* skip malformed lines */ }
  }

  if (existingFingerprints[fingerprint]) {
    const existingId = existingFingerprints[fingerprint];
    return { duplicate: existingId, new: null };
  }

  const id = options.id || 'ERR-' + new Date().toISOString().split('T')[0] + '-' + String(Math.floor(Math.random() * 900) + 100);

  let extractedFilePath = filePath;
  let extractedLineNumber = parseInt(lineNumber);
  if (!extractedFilePath) {
    const match = errorOutput.match(/(\.\/[\w/\.-]+):(\d+):\d+/);
    if (match) {
      extractedFilePath = match[1];
      extractedLineNumber = parseInt(match[2]);
    }
  }

  const incident = {
    id: id,
    timestamp: new Date().toISOString(),
    project: project,
    module: options.module || extractedFilePath,
    original_error_output: errorOutput,
    error_category: category,
    file_path: extractedFilePath,
    line_number: extractedLineNumber,
    framework: options.framework || 'nextjs',
    framework_version: options.framework_version || '16.4.6',
    runtime: 'node',
    runtime_version: '22.14.0',
    environment: 'termux',
    reproduction_steps: options.reproduction_steps || [],
    diagnosis: options.diagnosis || 'Pending analysis',
    confirmed_root_cause: 'TBD',
    resolution: 'Pending',
    verification_commands: options.verification_commands || [],
    verification_results: 'PENDING — run after resolution',
    regression_prevention: options.regression_prevention || 'Under review',
    status: 'open',
    confidence: 'low',
    related_incidents: [],
    tags: options.tags || [category, 'nextjs', '16.4.6']
  };

  const incidentJson = JSON.stringify(incident);

  let existing2 = '';
  if (fs.existsSync(INCIDENTS_FILE)) {
    existing2 = fs.readFileSync(INCIDENTS_FILE, 'utf8');
  }
  const lines2 = existing2.split('\n').filter(l => l.trim());
  lines2.push(incidentJson);
  fs.writeFileSync(INCIDENTS_FILE, lines2.join('\n') + '\n');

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

  let searchIndex = { by_category: {}, by_framework: {}, by_status: {} };
  if (fs.existsSync(ERROR_INTELLIGENCE_DIR + '/search-index.json')) {
    searchIndex = JSON.parse(fs.readFileSync(ERROR_INTELLIGENCE_DIR + '/search-index.json', 'utf8'));
  }

  const cat = (category || 'build-error').toLowerCase().replace(/\s+/g, '-');
  if (!searchIndex.by_category[cat]) searchIndex.by_category[cat] = [];
  if (!searchIndex.by_category[cat].includes(id)) searchIndex.by_category[cat].push(id);

  const fw = 'nextjs';
  if (!searchIndex.by_framework[fw]) searchIndex.by_framework[fw] = [];
  if (!searchIndex.by_framework[fw].includes(id)) searchIndex.by_framework[fw].push(id);

  const st = 'open';
  if (!searchIndex.by_status[st]) searchIndex.by_status[st] = [];
  if (!searchIndex.by_status[st].includes(id)) searchIndex.by_status[st].push(id);

  fs.writeFileSync(ERROR_INTELLIGENCE_DIR + '/search-index.json', JSON.stringify(searchIndex, null, 2) + '\n');

  return { duplicate: null, new: id };
}

async function main() {
  process.stdout.write('=== Error Capture ===\n');

  const args = process.argv.slice(2);
  let source = '';
  let customOutput = '';
  let category = 'build-error';
  let options = {};

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--source' || args[i] === '-s') {
      source = args[++i] || '';
    } else if (args[i] === '--output' || args[i] === '-o') {
      customOutput = args[++i] || '';
    } else if (args[i] === '--category' || args[i] === '-c') {
      category = args[++i] || 'build-error';
    } else if (args[i] === '--project' || args[i] === '-p') {
      options.project = args[++i] || '';
    } else if (args[i] === '--module') {
      options.module = args[++i] || '';
    } else if (args[i] === '--file-path') {
      options.file_path = args[++i] || '';
    } else if (args[i] === '--line-number') {
      options.line_number = parseInt(args[++i]) || 0;
    } else if (args[i] === '--framework') {
      options.framework = args[++i] || '';
    } else if (args[i] === '--framework-version') {
      options.framework_version = args[++i] || '';
    } else if (args[i] === '--tags') {
      options.tags = args[++i] ? args[i].split(',') : [];
    } else if (args[i] === '--diagnosis') {
      options.diagnosis = args[++i] || '';
    } else if (args[i] === '--regression-prevention') {
      options.regression_prevention = args[++i] || '';
    }
  }

  if (!source && !customOutput) {
    process.stderr.write('Usage: /error-capture --source <build|typecheck|lint|test> | --output "<error message>"\n');
    process.stderr.write('Valid sources: build, typecheck, lint, test\n');
    process.exit(1);
  }

  let errorOutput = customOutput;

  if (source && !customOutput) {
    if (cmdMap[source]) {
      process.stdout.write('Running: ' + cmdMap[source] + '\n');
      try {
        const result = await createExec(cmdMap[source], { timeout: 120000 });
        errorOutput = result.stderr || result.stdout || '';
        process.stdout.write('Command exit code: ' + result.exitCode + '\n');
      } catch (err) {
        errorOutput = err.message || 'Unknown error';
        process.stdout.write('Command failed: ' + err.message + '\n');
      }
    } else {
      process.stderr.write('Unknown source: ' + source + '\n');
      process.stderr.write('Valid sources: build, typecheck, lint, test\n');
      process.exit(1);
    }
  }

  process.stdout.write('Error output length: ' + errorOutput.length + ' characters\n\n');

  const result = await recordErrorFromOutput(errorOutput, options);

  process.stdout.write('\n');
  if (result.duplicate) {
    process.stdout.write('Incident ' + result.new + ' skipped - duplicate of existing incident ' + result.duplicate + '\n');
  } else {
    process.stdout.write('Incident ' + result.new + ' recorded successfully!\n');
    process.stdout.write('Updated files:\n');
    process.stdout.write('  - references/error-intelligence/incidents.jsonl\n');
    process.stdout.write('  - references/error-intelligence/fingerprints.json\n');
    process.stdout.write('  - references/error-intelligence/search-index.json\n');
  }
  process.stdout.write('\n');
}

main().catch(err => {
  process.stderr.write('Error: ' + err.message + '\n');
  process.exit(1);
});
