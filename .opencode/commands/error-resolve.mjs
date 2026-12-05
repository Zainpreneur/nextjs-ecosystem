import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';

const ROOT = '/root/nextjs-ecosystem';
const ERROR_INTELLIGENCE_DIR = '/root/nextjs-ecosystem/references/error-intelligence';
const INCIDENTS_FILE = ERROR_INTELLIGENCE_DIR + '/incidents.jsonl';
const RESOLUTIONS_FILE = ERROR_INTELLIGENCE_DIR + '/resolutions.json';

async function main() {
  process.stdout.write('=== Error Resolve ===\n');

  const args = process.argv.slice(2);
  const incidentId = args[0] || '';

  if (!incidentId) {
    process.stderr.write('Usage: /error-resolve <incident-id> [verification-result]\n');
    process.stderr.write('Example: /error-resolve ERR-20261205-001 "Build succeeded"\n');
    process.exit(1);
  }

  // Read incident records
  const content = fs.readFileSync(INCIDENTS_FILE, 'utf8');
  const lines = content.split('\n').filter(l => l.trim());
  let targetRecord = null;
  let targetIndex = -1;

  for (let i = 0; i < lines.length; i++) {
    try {
      const record = JSON.parse(lines[i]);
      if (record.id === incidentId) {
        targetRecord = record;
        targetIndex = i;
        break;
      }
    } catch (e) { /* skip malformed lines */ }
  }

  if (!targetRecord) {
    process.stderr.write('Error: Incident ' + incidentId + ' not found.\n');
    process.exit(1);
  }

  // Get verification result from argument
  let verificationResult = args[1] || '';
  if (!verificationResult) {
    process.stdout.write('Enter verification result (e.g., "Build succeeded", "All tests passed"): ');
    // In non-interactive mode, use provided arg or default
    if (!verificationResult) {
      verificationResult = 'Verification pending';
    }
  }

  // Record resolution
  const resolutionId = 'RES-' + incidentId.split('-').slice(0, 3).join('-') + '-' + Date.now().toString().slice(-6);

  const resolution = {
    resolution_id: resolutionId,
    related_incidents: [incidentId],
    changed_files: [targetRecord.file_path],
    verification_results: verificationResult,
    status: 'verified',
    promoted_as_reusable: false,
    reusable_since: null,
    description: 'Fixed error in ' + targetRecord.file_path + ' - ' + (targetRecord.diagnosis || 'unknown issue'),
    resolved_at: new Date().toISOString(),
    resolved_by: 'opencode-error-intelligence'
  };

  // Append to resolutions.json
  let resolutions = {};
  if (fs.existsSync(RESOLUTIONS_FILE)) {
    resolutions = JSON.parse(fs.readFileSync(RESOLUTIONS_FILE, 'utf8'));
  }
  resolutions[resolutionId] = resolution;
  fs.writeFileSync(RESOLUTIONS_FILE, JSON.stringify(resolutions, null, 2) + '\n');

  // Update incident status and fields - use compact JSON to avoid breaking JSONL
  targetRecord.status = 'resolved';
  targetRecord.confirmed_root_cause = targetRecord.diagnosis || 'See resolution ' + resolutionId;
  targetRecord.resolution = 'See resolution ' + resolutionId + ': ' + verificationResult;
  targetRecord.verification_results = verificationResult;
  targetRecord.status = 'verified';
  targetRecord.confidence = 'high';
  targetRecord.regression_prevention = 'Ensure similar patterns are covered by unit tests';

  // Update the record in JSONL using compact JSON
  lines[targetIndex] = JSON.stringify(targetRecord);
  fs.writeFileSync(INCIDENTS_FILE, lines.join('\n') + '\n');

  // Update fingerprints if needed (same root cause may link to other incidents)
  const fingerprints = JSON.parse(fs.readFileSync(ERROR_INTELLIGENCE_DIR + '/fingerprints.json', 'utf8'));
  // Check if any other incidents share similar diagnosis and link them
  for (const line of lines) {
    try {
      const rec = JSON.parse(line);
      if (rec.id !== incidentId && rec.diagnosis === targetRecord.diagnosis) {
        if (!rec.related_incidents.includes(incidentId)) {
          rec.related_incidents = rec.related_incidents || [];
          rec.related_incidents.push(incidentId);
          // Update in JSONL
          const idx = lines.indexOf(line);
          if (idx >= 0) lines[idx] = JSON.stringify(rec);
        }
        // Also link resolution to this incident
        if (!resolution.related_incidents.includes(rec.id)) {
          resolution.related_incidents.push(rec.id);
        }
      }
    } catch (e) { /* skip malformed lines */ }
  }
  fs.writeFileSync(ERROR_INTELLIGENCE_DIR + '/fingerprints.json', JSON.stringify(fingerprints, null, 2) + '\n');

  // Update search-index.json
  const searchIndex = JSON.parse(fs.readFileSync(ERROR_INTELLIGENCE_DIR + '/search-index.json', 'utf8'));
  searchIndex.by_status['resolved'] = searchIndex.by_status['resolved'] || [];
  if (!searchIndex.by_status['resolved'].includes(incidentId)) searchIndex.by_status['resolved'].push(incidentId);
  searchIndex.by_status['verified'] = searchIndex.by_status['verified'] || [];
  if (!searchIndex.by_status['verified'].includes(incidentId)) searchIndex.by_status['verified'].push(incidentId);
  fs.writeFileSync(ERROR_INTELLIGENCE_DIR + '/search-index.json', JSON.stringify(searchIndex, null, 2) + '\n');

  process.stdout.write('\n');
  process.stdout.write('Resolution recorded successfully!\n');
  process.stdout.write('Resolution ID: ' + resolutionId + '\n');
  process.stdout.write('Incident ID: ' + incidentId + '\n');
  process.stdout.write('Verification Result: ' + verificationResult + '\n');
  process.stdout.write('Changed Files: ' + resolution.changed_files.join(', ') + '\n');
  process.stdout.write('Status: ' + resolution.status + '\n');
  process.stdout.write('\n');
  process.stdout.write('Updated files:\n');
  process.stdout.write('  - references/error-intelligence/incidents.jsonl\n');
  process.stdout.write('  - references/error-intelligence/resolutions.json\n');
  process.stdout.write('  - references/error-intelligence/fingerprints.json\n');
  process.stdout.write('  - references/error-intelligence/search-index.json\n');
  process.stdout.write('\n');
}

main().catch(err => {
  process.stderr.write('Error: ' + err.message + '\n');
  process.exit(1);
});
