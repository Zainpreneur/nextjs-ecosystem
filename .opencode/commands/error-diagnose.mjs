import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';

const ROOT = '/root/nextjs-ecosystem';
const ERROR_INTELLIGENCE_DIR = '/root/nextjs-ecosystem/references/error-intelligence';
const INCIDENTS_FILE = ERROR_INTELLIGENCE_DIR + '/incidents.jsonl';

async function main() {
  process.stdout.write('=== Error Diagnose ===\n');

  const args = process.argv.slice(2);
  const incidentId = args[0] || '';

  if (!incidentId) {
    process.stderr.write('Usage: /error-diagnose <incident-id>\n');
    process.stderr.write('Example: /error-diagnose ERR-20261205-001\n');
    process.exit(1);
  }

  // Read incident records
  const content = fs.readFileSync(INCIDENTS_FILE, 'utf8');
  const lines = content.split('\n').filter(l => l.trim());
  let targetRecord = null;

  for (const line of lines) {
    try {
      const record = JSON.parse(line);
      if (record.id === incidentId) {
        targetRecord = record;
        break;
      }
    } catch (e) { /* skip malformed lines */ }
  }

  if (!targetRecord) {
    process.stderr.write(`Error: Incident ${incidentId} not found.\n`);
    process.exit(1);
  }

  process.stdout.write(`Diagnosing incident: ${targetRecord.id}\n\n`);
  process.stdout.write(`Module: ${targetRecord.module}\n`);
  process.stdout.write(`File: ${targetRecord.file_path}:${targetRecord.line_number}\n`);
  process.stdout.write(`Category: ${targetRecord.error_category}\n`);
  process.stdout.write(`Current diagnosis: ${targetRecord.diagnosis}\n`);
  process.stdout.write(`Current status: ${targetRecord.status}\n\n`);

  // Analyze error output for common patterns
  const errorOutput = targetRecord.original_error_output || '';
  process.stdout.write('--- Error Pattern Analysis ---\n');

  // Check for Turbopack/Next.js parsing errors
  if (errorOutput.includes('Unexpected eof') || errorOutput.includes('Parsing ecmascript')) {
    process.stdout.write('🔍 Pattern: Turbopack/Next.js parsing error detected\n');
    process.stdout.write('   - Likely cause: Incomplete source file / truncated class implementation\n');
    process.stdout.write('   - Suspected: Class methods or properties left incomplete\n');
    process.stdout.write('   - Recommendation: Inspect file for unclosed blocks, missing braces, or partial code generation\n');
  }

  // Check for TypeScript errors
  if (errorOutput.includes('TypeError') || errorOutput.includes('Cannot read')) {
    process.stdout.write('🔍 Pattern: Runtime type error detected\n');
    process.stdout.write('   - Likely cause: Missing type definitions or runtime type mismatch\n');
    process.stdout.write('   - Suspected: Property access on undefined value\n');
    process.stdout.write('   - Recommendation: Add type guards, validate before access\n');
  }

  // Check for stack overflow
  if (errorOutput.includes('Maximum call stack size exceeded') || errorOutput.includes('stack overflow')) {
    process.stdout.write('🔍 Pattern: Stack overflow detected\n');
    process.stdout.write('   - Likely cause: Infinite recursion or unbounded loop\n');
    process.stdout.write('   - Suspected: Recursive function without base case, or infinite loop\n');
    process.stdout.write('   - Recommendation: Add recursion limit, break statements, or error boundaries\n');
  }

  // Check for permission/credential errors
  if (errorOutput.includes('credentials') || errorOutput.includes('permission') || errorOutput.includes('access denied')) {
    process.stdout.write('🔍 Pattern: Credential/permission error detected\n');
    process.stdout.write('   - Likely cause: Missing or invalid authentication credentials\n');
    process.stdout.write('   - Suspected: Missing token, expired key, wrong permissions\n');
    process.stdout.write('   - Recommendation: Check authentication setup, refresh credentials, verify scopes\n');
  }

  // Check for network/connection errors
  if (errorOutput.includes('ECONNREFUSED') || errorOutput.includes('ETIMEDOUT') || errorOutput.includes('EADDR')) {
    process.stdout.write('🔍 Pattern: Network error detected\n');
    process.stdout.write('   - Likely cause: Connection refused, timeout, address error\n');
    process.stdout.write('   - Suspected: Service not running, wrong host/port, network isolation\n');
    process.stdout.write('   - Recommendation: Verify service status, check host/port config, firewall rules\n');
  }

  // Check for file not found
  if (errorOutput.includes('ENOENT') || errorOutput.includes('not found') || errorOutput.includes('file not exist')) {
    process.stdout.write('🔍 Pattern: File not found error detected\n');
    process.stdout.write('   - Likely cause: Missing file or incorrect path\n');
    process.stdout.write('   - Suspected: Wrong file path, file deleted, path typo\n');
    process.stdout.write('   - Recommendation: Verify file exists, check path configuration, restore missing file\n');
  }

  // Check for memory errors
  if (errorOutput.includes('Memory') || errorOutput.includes('heap') || errorOutput.includes('out of memory')) {
    process.stdout.write('🔍 Pattern: Memory error detected\n');
    process.stdout.write('   - Likely cause: Memory exhaustion, leak, or overflow\n');
    process.stdout.write('   - Suspected: Unreleased resources, circular references, unbounded growth\n');
    process.stdout.write('   - Recommendation: Add memory monitoring, implement cleanup, use streaming\n');
  }

  // Check for timeout errors
  if (errorOutput.includes('timeout') || errorOutput.includes('Timed out')) {
    process.stdout.write('🔍 Pattern: Timeout error detected\n');
    process.stdout.write('   - Likely cause: Operation exceeded time limit\n');
    process.stdout.write('   - Suspected: Long-running operation, deadlock, infinite wait\n');
    process.stdout.write('   - Recommendation: Increase timeout, optimize operation, check for deadlocks\n');
  }

  // Check for ESLint/TypeScript compilation errors
  if (errorOutput.includes('typescript') || errorOutput.includes('tsc') || errorOutput.includes('type error')) {
    process.stdout.write('🔍 Pattern: TypeScript compilation error detected\n');
    process.stdout.write('   - Likely cause: Type mismatches, missing types, incorrect generic usage\n');
    process.stdout.write('   - Suspected: Invalid type assignment, missing type annotation\n');
    process.stdout.write('   - Recommendation: Run tsc --noEmit, fix type errors, update type definitions\n');
  }

  process.stdout.write('\n--- Current Incident Data ---\n');
  process.stdout.write(`ID: ${targetRecord.id}\n`);
  process.stdout.write(`Timestamp: ${targetRecord.timestamp}\n`);
  process.stdout.write(`Project: ${targetRecord.project}\n`);
  process.stdout.write(`Error Category: ${targetRecord.error_category}\n`);
  process.stdout.write(`File Path: ${targetRecord.file_path}\n`);
  process.stdout.write(`Line Number: ${targetRecord.line_number}\n`);
  process.stdout.write(`Framework: ${targetRecord.framework} ${targetRecord.framework_version}\n`);
  process.stdout.write(`Runtime: ${targetRecord.runtime} ${targetRecord.runtime_version}\n`);
  process.stdout.write(`Environment: ${targetRecord.environment}\n`);
  process.stdout.write(`Status: ${targetRecord.status}\n`);
  process.stdout.write(`Confidence: ${targetRecord.confidence}\n`);
  process.stdout.write(`Diagnosis: ${targetRecord.diagnosis}\n`);
  process.stdout.write(`Confirmed Root Cause: ${targetRecord.confirmed_root_cause || 'TBD'}\n`);
  process.stdout.write(`Resolution: ${targetRecord.resolution || 'TBD'}\n`);
  process.stdout.write(`Verification Results: ${targetRecord.verification_results || 'PENDING'}\n`);
  process.stdout.write(`Regression Prevention: ${targetRecord.regression_prevention || 'Under review'}\n`);
  process.stdout.write(`Tags: ${targetRecord.tags.join(', ') || 'none'}\n`);
  process.stdout.write(`Related Incidents: ${targetRecord.related_incidents.length > 0 ? targetRecord.related_incidents.join(', ') : 'none'}\n`);

  process.stdout.write('\n--- Diagnosis Summary ---\n');
  process.stdout.write(`Primary pattern: ${errorOutput.includes('Unexpected eof') ? 'Turbopack parsing' : errorOutput.includes('Maximum call stack') ? 'Stack overflow' : 'Check error output above'}\n`);
  process.stdout.write(`Suggested next step: Run /error-resolve with verification commands to confirm fix\n`);
  process.stdout.write(`Recommendation: Update diagnosis and confirmed_root_cause fields after analysis\n`);
}

main().catch(err => {
  process.stderr.write(`Error: ${err.message}\n`);
  process.exit(1);
});