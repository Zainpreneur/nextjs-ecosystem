import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';

const ROOT = '/root/nextjs-ecosystem';
const ERROR_INTELLIGENCE_DIR = '/root/nextjs-ecosystem/references/error-intelligence';
const INCIDENTS_FILE = ERROR_INTELLIGENCE_DIR + '/incidents.jsonl';
const RESOLUTIONS_FILE = ERROR_INTELLIGENCE_DIR + '/resolutions.json';
const FINGERPRINTS_FILE = ERROR_INTELLIGENCE_DIR + '/fingerprints.json';
const SEARCH_INDEX_FILE = ERROR_INTELLIGENCE_DIR + '/search-index.json';

async function main() {
  process.stdout.write('=== Error Report ===\n');

  const args = process.argv.slice(2);
  const reportType = args[0] || 'full'; // full, summary, incidents, resolutions, fingerprints, search

  process.stdout.write('Generating ' + reportType + ' report...\n\n');

  // Read incidents
  let fileContent = '';
  if (fs.existsSync(INCIDENTS_FILE)) {
    fileContent = fs.readFileSync(INCIDENTS_FILE, 'utf8');
  }
  const incidentLines = fileContent.split('\n').filter(l => l.trim()).map(l => JSON.parse(l));

  // Read resolutions
  let resolutions = {};
  if (fs.existsSync(RESOLUTIONS_FILE)) {
    resolutions = JSON.parse(fs.readFileSync(RESOLUTIONS_FILE, 'utf8'));
  }

  // Read fingerprints
  let fingerprints = {};
  if (fs.existsSync(FINGERPRINTS_FILE)) {
    fingerprints = JSON.parse(fs.readFileSync(FINGERPRINTS_FILE, 'utf8'));
  }

  // Read search index
  let searchIndex = { by_category: {}, by_framework: {}, by_status: {} };
  if (fs.existsSync(SEARCH_INDEX_FILE)) {
    searchIndex = JSON.parse(fs.readFileSync(SEARCH_INDEX_FILE, 'utf8'));
  }

  // Generate report based on type
  let reportContent = '';

  function generateSummaryReport() {
    const total = incidentLines.length;
    const byStatus = {};
    const byCategory = {};
    const byFramework = {};

    for (const inc of incidentLines) {
      const status = inc.status || 'unknown';
      byStatus[status] = (byStatus[status] || 0) + 1;

      const cat = inc.error_category || 'unknown';
      byCategory[cat] = (byCategory[cat] || 0) + 1;

      const fw = inc.framework || 'unknown';
      byFramework[fw] = (byFramework[fw] || 0) + 1;
    }

    const resolved = Object.values(resolutions).filter(r => r.status === 'verified').length;
    const open = byStatus['open'] || 0;
    const confirmed = byStatus['confirmed'] || 0;
    const verified = byStatus['verified'] || 0;

    reportContent = '=== Error Intelligence Summary Report ===\n\n';
    reportContent += 'Total Incidents: ' + total + '\n';
    reportContent += 'By Status:\n';
    for (const [status, count] of Object.entries(byStatus)) {
      reportContent += '  - ' + status + ': ' + count + '\n';
    }
    reportContent += '\nBy Error Category:\n';
    for (const [cat, count] of Object.entries(byCategory)) {
      reportContent += '  - ' + cat + ': ' + count + '\n';
    }
    reportContent += '\nBy Framework:\n';
    for (const [fw, count] of Object.entries(byFramework)) {
      reportContent += '  - ' + fw + ': ' + count + '\n';
    }
    reportContent += '\nResolutions:\n';
    reportContent += '  Total: ' + Object.keys(resolutions).length + '\n';
    reportContent += '  Verified: ' + resolved + '\n';
    reportContent += '\nOpen Incidents: ' + open + '\n';
    reportContent += 'Confirmed (failures recorded): ' + confirmed + '\n';
    reportContent += 'Verified (fixes confirmed): ' + verified + '\n';
    reportContent += '\nFingerprints (deduplication): ' + Object.keys(fingerprints).length + '\n';
    reportContent += 'Search Index Categories: ' + Object.keys(searchIndex.by_category).length + '\n';
  }

  function generateIncidentsReport() {
    reportContent = '=== Incident Records ===\n\n';
    for (const inc of incidentLines) {
      reportContent += '--- Incident ' + inc.id + ' ---\n';
      reportContent += 'Project: ' + inc.project + '\n';
      reportContent += 'Module: ' + inc.module + '\n';
      reportContent += 'File: ' + inc.file_path + ':' + inc.line_number + '\n';
      reportContent += 'Category: ' + inc.error_category + '\n';
      reportContent += 'Status: ' + inc.status + '\n';
      reportContent += 'Framework: ' + inc.framework + ' ' + inc.framework_version + '\n';
      reportContent += 'Environment: ' + inc.environment + '\n';
      reportContent += 'Diagnosis: ' + inc.diagnosis + '\n';
      reportContent += 'Confirmed Root Cause: ' + (inc.confirmed_root_cause || 'TBD') + '\n';
      reportContent += 'Resolution: ' + (inc.resolution || 'TBD') + '\n';
      reportContent += 'Verification: ' + (inc.verification_results || 'PENDING') + '\n';
      reportContent += 'Confidence: ' + inc.confidence + '\n';
      reportContent += 'Tags: ' + (inc.tags.join ? inc.tags.join(', ') : 'none') + '\n';
      reportContent += 'Related Incidents: ' + (inc.related_incidents ? inc.related_incidents.join(', ') : 'none') + '\n';
      reportContent += '\n';
    }
  }

  function generateResolutionsReport() {
    reportContent = '=== Resolution Records ===\n\n';
    for (const [resId, res] of Object.entries(resolutions)) {
      reportContent += '--- Resolution ' + resId + ' ---\n';
      reportContent += 'Related Incidents: ' + (res.related_incidents ? res.related_incidents.join(', ') : 'none') + '\n';
      reportContent += 'Changed Files: ' + (res.changed_files ? res.changed_files.join(', ') : 'none') + '\n';
      reportContent += 'Verification Results: ' + (res.verification_results || 'N/A') + '\n';
      reportContent += 'Status: ' + (res.status || 'N/A') + '\n';
      reportContent += 'Promoted as Reusable: ' + (res.promoted_as_reusable || false) + '\n';
      reportContent += 'Description: ' + (res.description || 'N/A') + '\n';
      reportContent += 'Resolved At: ' + (res.resolved_at || 'N/A') + '\n';
      reportContent += '\n';
    }
  }

  function generateFingerprintsReport() {
    reportContent = '=== Fingerprint Deduplication Index ===\n\n';
    let totalLinked = 0;
    for (const [fp, incidentIds] of Object.entries(fingerprints)) {
      reportContent += 'Fingerprint: ' + fp.substring(0, 16) + '...\n';
      reportContent += '  Linked Incidents: ' + (incidentIds ? incidentIds.join(', ') : 'none') + '\n';
      totalLinked += incidentIds ? incidentIds.length : 0;
      reportContent += '\n';
    }
    reportContent += 'Total unique fingerprints: ' + Object.keys(fingerprints).length + '\n';
    reportContent += 'Total incident links: ' + totalLinked + '\n';
  }

  function generateSearchReport() {
    reportContent = '=== Search Index ===\n\n';
    reportContent += 'By Category:\n';
    if (searchIndex.by_category) {
      for (const [cat, ids] of Object.entries(searchIndex.by_category)) {
        reportContent += '  - ' + cat + ': ' + (ids ? ids.join(', ') : 'none') + '\n';
      }
    }
    reportContent += '\nBy Framework:\n';
    if (searchIndex.by_framework) {
      for (const [fw, ids] of Object.entries(searchIndex.by_framework)) {
        reportContent += '  - ' + fw + ': ' + (ids ? ids.join(', ') : 'none') + '\n';
      }
    }
    reportContent += '\nBy Status:\n';
    if (searchIndex.by_status) {
      for (const [st, ids] of Object.entries(searchIndex.by_status)) {
        reportContent += '  - ' + st + ': ' + (ids ? ids.join(', ') : 'none') + '\n';
      }
    }
  }

  function generateFullReport() {
    let fullReport = '=== Full Error Intelligence Report ===\n\n';
    fullReport += '=== Summary ===\n';
    fullReport += 'Total Incidents: ' + incidentLines.length + '\n';
    fullReport += 'By Status:\n';
    const byStatus = {};
    for (const inc of incidentLines) {
      byStatus[inc.status || 'unknown'] = (byStatus[inc.status || 'unknown'] || 0) + 1;
    }
    for (const [status, count] of Object.entries(byStatus)) {
      fullReport += '  - ' + status + ': ' + count + '\n';
    }
    fullReport += '\nBy Error Category:\n';
    const byCategory = {};
    for (const inc of incidentLines) {
      byCategory[inc.error_category || 'unknown'] = (byCategory[inc.error_category || 'unknown'] || 0) + 1;
    }
    for (const [cat, count] of Object.entries(byCategory)) {
      fullReport += '  - ' + cat + ': ' + count + '\n';
    }
    fullReport += '\nResolutions:\n';
    fullReport += '  Total: ' + Object.keys(resolutions).length + '\n';
    fullReport += '  Verified: ' + Object.values(resolutions).filter(r => r.status === 'verified').length + '\n';
    fullReport += '\n=== Incident Details ===\n';
    for (const inc of incidentLines) {
      fullReport += '--- ' + inc.id + ' ---\n';
      fullReport += 'Project: ' + inc.project + '\n';
      fullReport += 'Module: ' + inc.module + '\n';
      fullReport += 'File: ' + inc.file_path + ':' + inc.line_number + '\n';
      fullReport += 'Error Output: ' + (inc.original_error_output ? inc.original_error_output.substring(0, 80) + (inc.original_error_output.length > 80 ? '...' : '') : 'N/A') + '\n';
      fullReport += 'Category: ' + inc.error_category + '\n';
      fullReport += 'Status: ' + inc.status + '\n';
      fullReport += 'Diagnosis: ' + inc.diagnosis + '\n';
      fullReport += 'Root Cause: ' + (inc.confirmed_root_cause || 'TBD') + '\n';
      fullReport += 'Resolution: ' + (inc.resolution || 'TBD') + '\n';
      fullReport += 'Verification: ' + (inc.verification_results || 'PENDING') + '\n';
      fullReport += 'Tags: ' + (inc.tags ? inc.tags.join(', ') : 'none') + '\n';
      fullReport += 'Related: ' + (inc.related_incidents ? inc.related_incidents.join(', ') : 'none') + '\n';
      fullReport += '\n';
    }
    fullReport += '=== Resolution Details ===\n';
    for (const [resId, res] of Object.entries(resolutions)) {
      fullReport += '--- ' + resId + ' ---\n';
      fullReport += 'Incidents: ' + (res.related_incidents ? res.related_incidents.join(', ') : 'none') + '\n';
      fullReport += 'Files: ' + (res.changed_files ? res.changed_files.join(', ') : 'none') + '\n';
      fullReport += 'Verification: ' + (res.verification_results || 'N/A') + '\n';
      fullReport += 'Status: ' + (res.status || 'N/A') + '\n';
      fullReport += 'Reusable: ' + (res.promoted_as_reusable || false) + '\n';
      fullReport += '\n';
    }
    fullReport += '=== Fingerprint Index ===\n';
    for (const [fp, ids] of Object.entries(fingerprints)) {
      fullReport += 'FP:' + fp.substring(0, 16) + '→' + (ids ? ids.join(', ') : 'none') + '\n';
    }
    fullReport += '\n=== Search Index ===\n';
    fullReport += 'Categories: ' + Object.keys(searchIndex.by_category).join(', ') || 'none' + '\n';
    fullReport += 'Frameworks: ' + Object.keys(searchIndex.by_framework).join(', ') || 'none' + '\n';
    fullReport += 'Statuses: ' + Object.keys(searchIndex.by_status).join(', ') || 'none' + '\n';
    reportContent = fullReport;
  }

  switch (reportType) {
    case 'summary':
      generateSummaryReport();
      break;
    case 'incidents':
      generateIncidentsReport();
      break;
    case 'resolutions':
      generateResolutionsReport();
      break;
    case 'fingerprints':
      generateFingerprintsReport();
      break;
    case 'search':
      generateSearchReport();
      break;
    case 'full':
    default:
      generateFullReport();
      break;
  }

  process.stdout.write(reportContent);
}

main().catch(err => {
  process.stderr.write('Error: ' + err.message + '\n');
  process.exit(1);
});
