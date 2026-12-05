import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';

const ROOT = '/root/nextjs-ecosystem';
const ERROR_INTELLIGENCE_DIR = '/root/nextjs-ecosystem/references/error-intelligence';
const INCIDENTS_FILE = ERROR_INTELLIGENCE_DIR + '/incidents.jsonl';

async function main() {
  process.stdout.write('=== Error Verify ===\n');

  const args = process.argv.slice(2);
  const incidentId = args[0] || '';

  if (!incidentId) {
    process.stderr.write('Usage: /error-verify <incident-id>\n');
    process.stderr.write('Example: /error-verify ERR-20261205-001\n');
    process.exit(1);
  }

  // Read entire incident file
  let fileContent = '';
  if (fs.existsSync(INCIDENTS_FILE)) {
    fileContent = fs.readFileSync(INCIDENTS_FILE, 'utf8');
  }
  const allLines = fileContent.split('\n');

  // Find the target record line
  let targetIndex = -1;
  let targetLine = '';

  for (let i = 0; i < allLines.length; i++) {
    try {
      const rec = JSON.parse(allLines[i]);
      if (rec.id === incidentId) {
        targetIndex = i;
        targetLine = allLines[i];
        break;
      }
    } catch (e) { /* skip malformed lines */ }
  }

  if (targetIndex === -1) {
    process.stderr.write('Error: Incident ' + incidentId + ' not found.\n');
    process.exit(1);
  }

  process.stdout.write('Verifying incident: ' + incidentId + '\n\n');
  process.stdout.write('Module: ' + (targetLine ? JSON.parse(targetLine).module : 'unknown') + '\n');
  process.stdout.write('File: ' + (targetLine ? JSON.parse(targetLine).file_path + ':' + JSON.parse(targetLine).line_number : 'unknown') + '\n');
  process.stdout.write('Current status: ' + (JSON.parse(targetLine || '{}').status || 'unknown') + '\n');

  // Get verification commands from the incident record
  const incident = JSON.parse(targetLine);
  const VerificationCommands = incident.verification_commands || [];

  process.stdout.write('\nRunning verification commands:\n');

  let allPassed = true;
  const commandResults = [];

  // Execute each verification command
  for (let i = 0; i < VerificationCommands.length; i++) {
    const cmd = VerificationCommands[i];
    process.stdout.write('  [' + (i + 1) + '/' + VerificationCommands.length + '] ' + cmd + '\n');

    try {
      const result = await createExec(cmd, { timeout: 120000 });
      const passed = result.exitCode === 0;
      allPassed = allPassed && passed;
      commandResults.push({
        command: cmd,
        passed: passed,
        exitCode: result.exitCode,
        stdout: result.stdout ? result.stdout.substring(0, 200) : '',
        stderr: result.stderr ? result.stderr.substring(0, 200) : ''
      });

      process.stdout.write('    stdout: ' + (result.stdout ? result.stdout.substring(0, 100) : 'none') + '\n');
      process.stdout.write('    stderr: ' + (result.stderr ? result.stderr.substring(0, 100) : 'none') + '\n');
      process.stdout.write('    result: ' + (passed ? 'PASS' : 'FAIL') + ' (exit code: ' + result.exitCode + ')\n\n');
    } catch (err) {
      allPassed = false;
      commandResults.push({
        command: cmd,
        passed: false,
        exitCode: -1,
        error: err.message
      });
      process.stdout.write('    ERROR: ' + (err.message || 'unknown') + '\n\n');
    }
  }

  // Update incident based on verification results
  const verificationResultsStr = allPassed
    ? 'All verification commands passed'
    : 'Some verification commands failed. See details above.';

  // Build updated record as compact JSON
  const updatedRecord = {
    ...incident,
    verification_results: verificationResultsStr,
    status: allPassed ? 'verified' : 'confirmed',
    confidence: allPassed ? 'high' : 'medium'
  };

  // Replace the target line in the lines array
  allLines[targetIndex] = JSON.stringify(updatedRecord);

  // Write entire file back
  fs.writeFileSync(INCIDENTS_FILE, allLines.join('\n') + '\n');

  process.stdout.write('\n');
  process.stdout.write('=== Verification Summary ===\n');
  process.stdout.write('Result: ' + (allPassed ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED') + '\n\n');

  process.stdout.write('Incident updated:\n');
  process.stdout.write('  status: ' + (JSON.parse(targetLine || '{}').status || 'open') + ' → ' + (allPassed ? 'verified' : 'confirmed') + '\n');
  process.stdout.write('  confidence: low/' + (JSON.parse(targetLine || '{}').confidence || 'low') + ' → ' + (allPassed ? 'high' : 'medium') + '\n');
  process.stdout.write('  verification_results: ' + verificationResultsStr + '\n');

  if (allPassed) {
    process.stdout.write('\nRecommendation: Run /error-resolve to formally record the resolution.\n');
  } else {
    process.stdout.write('\nRecommendation: Fix failing checks, then run /error-resolve.\n');
  }

  process.stdout.write('\nUpdated file:\n  - references/error-intelligence/incidents.jsonl\n');
  process.stdout.write('\n');
}

main().catch(err => {
  process.stderr.write('Error: ' + err.message + '\n');
  process.exit(1);
});
