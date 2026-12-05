import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/root/nextjs-ecosystem';
const ERROR_INTELLIGENCE_DIR = '/root/nextjs-ecosystem/references/error-intelligence';

async function main() {
  process.stdout.write('=== Error Search ===\n');

  const args = process.argv.slice(2);
  let criteria = '';

  // Parse --flag value pairs
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--category' || args[i] === '-c') {
      criteria = 'category:' + (args[++i] || '');
      break;
    } else if (args[i] === '--framework' || args[i] === '-f') {
      criteria = 'framework:' + (args[++i] || '');
      break;
    } else if (args[i] === '--status' || args[i] === '-s') {
      criteria = 'status:' + (args[++i] || '');
      break;
    } else if (args[i] === '--fingerprint' || args[i] === '-p') {
      criteria = 'fingerprint:' + (args[++i] || '');
      break;
    } else if (args[i] === '--project' || args[i] === '-j') {
      criteria = 'project:' + (args[++i] || '');
      break;
    }
  }

  if (!criteria) {
    process.stdout.write('No search criteria specified.\n');
    process.stdout.write('Usage: /error-search --category <cat> | --framework <fw> | --status <st> | --fingerprint <fp> | --project <proj>\n');
    process.exit(1);
  }

  process.stdout.write('Search criteria: ' + criteria + '\n\n');

  let results = [];

  // Search by error category
  if (criteria.startsWith('category:')) {
    const cat = criteria.replace('category:', '').trim() || '';
    process.stdout.write('Searching by category: ' + cat + '\n');
    const incidents = fs.readFileSync(ERROR_INTELLIGENCE_DIR + '/incidents.jsonl', 'utf8');
    const lines = incidents.split('\n').filter(l => l.trim());
    for (const line of lines) {
      const record = JSON.parse(line);
      if (record.error_category === cat) {
        results.push(record);
      }
    }
  }

  // Search by framework
  if (criteria.startsWith('framework:')) {
    const fw = criteria.replace('framework:', '').trim() || '';
    process.stdout.write('Searching by framework: ' + fw + '\n');
    const incidents = fs.readFileSync(ERROR_INTELLIGENCE_DIR + '/incidents.jsonl', 'utf8');
    const lines = incidents.split('\n').filter(l => l.trim());
    for (const line of lines) {
      const record = JSON.parse(line);
      if (record.framework === fw) {
        results.push(record);
      }
    }
  }

  // Search by status
  if (criteria.startsWith('status:')) {
    const st = criteria.replace('status:', '').trim() || '';
    process.stdout.write('Searching by status: ' + st + '\n');
    const incidents = fs.readFileSync(ERROR_INTELLIGENCE_DIR + '/incidents.jsonl', 'utf8');
    const lines = incidents.split('\n').filter(l => l.trim());
    for (const line of lines) {
      const record = JSON.parse(line);
      if (record.status === st) {
        results.push(record);
      }
    }
  }

  // Search by fingerprint
  if (criteria.startsWith('fingerprint:')) {
    const fp = criteria.replace('fingerprint:', '').trim() || '';
    process.stdout.write('Searching by fingerprint: ' + fp + '\n');
    const fingerprints = JSON.parse(fs.readFileSync(ERROR_INTELLIGENCE_DIR + '/fingerprints.json', 'utf8'));
    if (fingerprints[fp]) {
      const incidentIds = fingerprints[fp];
      const incidents = fs.readFileSync(ERROR_INTELLIGENCE_DIR + '/incidents.jsonl', 'utf8');
      const lines = incidents.split('\n').filter(l => l.trim());
      for (const line of lines) {
        const record = JSON.parse(line);
        if (incidentIds.includes(record.id)) {
          results.push(record);
        }
      }
    }
  }

  // Search by project
  if (criteria.startsWith('project:')) {
    const proj = criteria.replace('project:', '').trim() || '';
    process.stdout.write('Searching by project: ' + proj + '\n');
    const incidents = fs.readFileSync(ERROR_INTELLIGENCE_DIR + '/incidents.jsonl', 'utf8');
    const lines = incidents.split('\n').filter(l => l.trim());
    for (const line of lines) {
      const record = JSON.parse(line);
      if (record.project === proj) {
        results.push(record);
      }
    }
  }

  // General snippet search if no specific criteria matched
  if (results.length === 0 && criteria.trim()) {
    process.stdout.write('No matching results for specific criteria. Trying partial snippet match...\n');
    const incidents = fs.readFileSync(ERROR_INTELLIGENCE_DIR + '/incidents.jsonl', 'utf8');
    const lines = incidents.split('\n').filter(l => l.trim());
    for (const line of lines) {
      const record = JSON.parse(line);
      if (record.original_error_output.toLowerCase().includes(criteria.toLowerCase())) {
        results.push(record);
      }
    }
  }

  process.stdout.write('\n');
  if (results.length === 0) {
    process.stdout.write('No results found matching your criteria.\n');
  } else {
    process.stdout.write('Found ' + results.length + ' result(s):\n\n');
    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      process.stdout.write('[ ' + (i + 1) + ' ] ID: ' + r.id + '\n');
      process.stdout.write('    Project: ' + r.project + '\n');
      process.stdout.write('    Module: ' + r.module + '\n');
      process.stdout.write('    Category: ' + r.error_category + '\n');
      process.stdout.write('    Status: ' + r.status + '\n');
      process.stdout.write('    Framework: ' + r.framework + ' ' + r.framework_version + '\n');
      process.stdout.write('    File: ' + r.file_path + ':' + r.line_number + '\n');
      process.stdout.write('    Root cause: ' + r.diagnosis + '\n');
      process.stdout.write('\n');
    }
  }
}

main().catch(err => {
  process.stderr.write('Error: ' + err.message + '\n');
  process.exit(1);
});
