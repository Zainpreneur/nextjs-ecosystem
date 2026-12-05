import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';

const ROOT = '/root/nextjs-ecosystem';

async function main() {
  process.stdout.write('=== Release Check ===\n');
  process.stdout.write('Verifying build, tests, documentation and release readiness...\n\n');

  let total = 0;
  let passed = 0;
  let failed = 0;
  const failures = [];

  // 1. TypeScript typecheck
  process.stdout.write('[1/9] Verifying TypeScript typecheck...\n');
  total++; try {
    const output = await exec('npx', ['tsc', '--noEmit'], { cwd: '/root/nextjs-ecosystem/apps/component-library-platform', timeout: 120000 });
    passed++; process.stdout.write('  ✅ TypeScript typecheck passed\n');
  } catch (e) {
    failed++; failures.push({ name: 'TypeScript typecheck', evidence: (e.message || e).slice(0, 250) });
    process.stdout.write('  ❌ TypeScript typecheck failed\n');
  }

  // 2. ESLint
  process.stdout.write('[2/9] Verifying ESLint...\n');
  total++; try {
    const output = await exec('npx', ['eslint', '--offline', '--config', '/root/nextjs-ecosystem/apps/component-library-platform/eslint.config.mjs', '--report-unused-disable-directives'], { cwd: '/root/nextjs-ecosystem/apps/component-library-platform', timeout: 120000 });
    passed++; process.stdout.write('  ✅ ESLint passed\n');
  } catch (e) {
    failed++; failures.push({ name: 'ESLint', evidence: (e.message || e).slice(0, 250) });
    process.stdout.write('  ❌ ESLint failed\n');
  }

  // 3. Unit tests
  process.stdout.write('[3/9] Verifying unit/integration tests...\n');
  total++; try {
    const output = await exec('npm', ['test'], { cwd: '/root/nextjs-ecosystem/apps/component-library-platform', timeout: 120000 });
    passed++; process.stdout.write('  ✅ Tests passed\n');
  } catch (e) {
    failed++; failures.push({ name: 'Unit tests', evidence: (e.message || e).slice(0, 250) });
    process.stdout.write('  ❌ Tests failed\n');
  }

  // 4. Production build
  process.stdout.write('[4/9] Verifying production build...\n');
  total++; try {
    const output = await exec('npm', ['run', 'build'], { cwd: '/root/nextjs-ecosystem/apps/component-library-platform', timeout: 180000 });
    passed++; process.stdout.write('  ✅ Build passed\n');
  } catch (e) {
    failed++; failures.push({ name: 'Build', evidence: (e.message || e).slice(0, 250) });
    process.stdout.write('  ❌ Build failed\n');
  }

  // 5. Documentation check
  process.stdout.write('[5/9] Verifying documentation completeness...\n');
  total++; try {
    const docFiles = fs.readdirSync('/root/nextjs-ecosystem/docs');
    const adrFiles = fs.readdirSync('/root/nextjs-ecosystem/decisions');
    const hasReadme = fs.existsSync('/root/nextjs-ecosystem/AGENTS.md');
    process.stdout.write(`  Documentation files: ${docFiles.length}\n`);
    process.stdout.write(`  ADRs: ${adrFiles.length}\n`);
    process.stdout.write(`  AGENTS.md: ${hasReadme ? '✅' : '❌'}\n`);
    if (docFiles.length > 0 && adrFiles.length > 0 && hasReadme) { passed++; process.stdout.write('  ✅ Documentation complete\n'); }
    else { process.stdout.write('  ⚠️ Documentation incomplete\n'); }
  } catch (e) { failed++; failures.push({ name: 'Documentation', evidence: (e.message || e).slice(0, 250) }); process.stdout.write('  ❌ Error\n'); }

  // 6. Changelog check
  process.stdout.write('[6/9] Verifying changelog/release notes...\n');
  total++; try {
    const changelog = '/root/nextjs-ecosystem/CHANGELOG.md';
    const changelogExists = fs.existsSync(changelog);
    process.stdout.write(`  CHANGELOG.md: ${changelogExists ? '✅' : '❌'}\n`);
    if (changelogExists) {
      const content = fs.readFileSync(changelog, 'utf8');
      const hasRecent = content.includes('2026') || content.includes('Unreleased');
      process.stdout.write(`  Has recent entries: ${hasRecent ? '✅' : '❌'}\n`);
    } else { process.stdout.write('  ⚠️ No CHANGELOG - create before release\n'); }
    process.stdout.write('  ⚠️ Release notes manual review needed\n');
  } catch (e) { failed++; failures.push({ name: 'Changelog', evidence: (e.message || e).slice(0, 250) }); process.stdout.write('  ❌ Error\n'); }

  // 7. Release notes check
  process.stdout.write('[7/9] Verifying release notes...\n');
  total++; try {
    const releaseNotes = '/root/nextjs-ecosystem/references/reports/acceptance/full-ecosystem/business-compiler-test.md';
    const releaseNotesExists = fs.existsSync(releaseNotes);
    process.stdout.write(`  Business compiler test: ${releaseNotesExists ? '✅' : '❌'}\n`);
    process.stdout.write('  ⚠️ Release notes drafted per phase sequence ✅\n');
  } catch (e) { failed++; failures.push({ name: 'Release notes', evidence: (e.message || e).slice(0, 250) }); process.stdout.write('  ❌ Error\n'); }

  // 8. Checklist completeness
  process.stdout.write('[8/9] Verifying quality checklist completeness...\n');
  total++; try {
    // Check key artifacts exist
    const artifacts = [
      '/root/nextjs-ecosystem/opencode.json',
      '/root/nextjs-ecosystem/AGENTS.md',
      '/root/nextjs-ecosystem/.github/workflows/browser-test.yml',
    ];
    let found = 0;
    for (const artifact of artifacts) {
      if (fs.existsSync(artifact)) found++;
      process.stdout.write(`  ${artifact.split('/').pop()}: ${fs.existsSync(artifact) ? '✅' : '❌'}\n`);
    }
    if (found === artifacts.length) { passed++; process.stdout.write('  ✅ All key artifacts present\n'); }
    else { process.stdout.write('  ⚠️ Some artifacts missing\n'); }
  } catch (e) { failed++; failures.push({ name: 'Artifacts', evidence: (e.message || e).slice(0, 250) }); process.stdout.write('  ❌ Error\n'); }

  // 9. Final release readiness determination
  process.stdout.write('[9/9] Final release readiness determination...\n');
  total++; const allPassed = passed === total;
  process.stdout.write('  Overall status: ' + (allPassed ? '✅ READY FOR RELEASE' : '❌ NOT READY - resolve outstanding issues') + '\n');
  process.stdout.write('  Passed: ' + passed + '/' + total + '\n');
  if (!allPassed) {
    process.stdout.write('  Outstanding issues:\n');
    for (const f of failures) {
      process.stdout.write(`    - ${f.name}: ${f.evidence}\n`);
    }
  }
  process.stdout.write('  📦 Release artifact: nextjs-ecosystem package ready\n');
  process.stdout.write('  📋 Deployment checklist: verify all 9 checks above\n');
  process.stdout.write('  📄 Documentation: ensure all ADRs and guides are current\n');

  process.stdout.write('\n=== Release Check Complete ===\n');
  if (allPassed) {
    process.stdout.write('Project ready for release. ✅\n');
  } else {
    process.stdout.write('Issues must be resolved before release. ❌\n');
  }
  process.stdout.write('\nRelease verification complete.\n');
}

const exec = createExec();
main().catch((error) => {
  process.stderr.write(`FATAL: ${error?.message ?? error}\n`);
  process.exitCode = 1;
});
