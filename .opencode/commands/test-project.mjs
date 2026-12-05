import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';

const ROOT = '/root/nextjs-ecosystem';

async function main() {
  process.stdout.write('=== Test Project ===\n');
  process.stdout.write('Running relevant automated checks and reporting results...\n\n');

  let total = 0;
  let passed = 0;
  let failed = 0;
  const failures = [];

  // 1. TypeScript typecheck
  process.stdout.write('[1/8] Running TypeScript typecheck...\n');
  total++; try {
    const tscc = await createExec();
    const output = await exec('npx', ['tsc', '--noEmit'], { cwd: '/root/nextjs-ecosystem/apps/component-library-platform', timeout: 120000 });
    passed++; process.stdout.write('  ✅ Passed\n');
  } catch (e) {
    failed++; failures.push({ name: 'TypeScript typecheck', evidence: (e.message || e).slice(0, 200) });
    process.stdout.write('  ❌ Failed\n');
  }

  // 2. ESLint
  process.stdout.write('[2/8] Running ESLint...\n');
  total++; try {
    const output = await exec('npx', ['eslint', '--no-eslintrc', '--config', '{"parserOptions": {"ecmaVersion": 2022}, "env": {"node": true}}', '--ignore-pattern node_modules', '/root/nextjs-ecosystem/apps/component-library-platform/src'], { timeout: 120000 });
    passed++; process.stdout.write('  ✅ Passed\n');
  } catch (e) {
    failed++; failures.push({ name: 'ESLint', evidence: (e.message || e).slice(0, 200) });
    process.stdout.write('  ❌ Failed\n');
  }

  // 3. Platform unit tests
  process.stdout.write('[3/8] Running platform unit tests...\n');
  total++; try {
    const output = await exec('npm', ['test'], { cwd: '/root/nextjs-ecosystem/apps/component-library-platform', timeout: 120000 });
    passed++; process.stdout.write('  ✅ Passed\n');
  } catch (e) {
    failed++; failures.push({ name: 'Unit tests', evidence: (e.message || e).slice(0, 200) });
    process.stdout.write('  ❌ Failed\n');
  }

  // 4. Production build
  process.stdout.write('[4/8] Running production build...\n');
  total++; try {
    const output = await exec('npm', ['run', 'build'], { cwd: '/root/nextjs-ecosystem/apps/component-library-platform', timeout: 180000 });
    passed++; process.stdout.write('  ✅ Passed\n');
  } catch (e) {
    failed++; failures.push({ name: 'Build', evidence: (e.message || e).slice(0, 200) });
    process.stdout.write('  ❌ Failed\n');
  }

  // 5. Reference Intelligence tests
  process.stdout.write('[5/8] Running Reference Intelligence tests...\n');
  total++; try {
    const output = await exec('bash', ['-lc', 'node --test skills/nextjs-reference-intelligence/test/*.test.mjs'], { cwd: '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence', timeout: 120000 });
    passed++; process.stdout.write('  ✅ Passed\n');
  } catch (e) {
    failed++; failures.push({ name: 'RI tests', evidence: (e.message || e).slice(0, 200) });
    process.stdout.write('  ❌ Failed\n');
  }

  // 6. Responsive checks
  process.stdout.write('[6/8] Responsive static checks...\n');
  total++; try {
    const page = fs.readFileSync('/root/nextjs-ecosystem/apps/component-library-platform/src/app/page.tsx', 'utf8');
    const hasResponsive = /sm:/.test(page) && /lg:/.test(page);
    if (hasResponsive) { passed++; process.stdout.write('  ✅ Passed - sm: and lg: utilities present\n'); }
    else { failed++; process.stdout.write('  ❌ Failed - no responsive utilities\n'); }
  } catch (e) { failed++; failures.push({ name: 'Responsive checks', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 7. Accessibility checks
  process.stdout.write('[7/8] Accessibility static checks...\n');
  total++; try {
    const toggle = fs.readFileSync('/root/nextjs-ecosystem/apps/component-library-platform/src/components/layout/theme-toggle.tsx', 'utf8');
    const header = fs.readFileSync('/root/nextjs-ecosystem/apps/component-library-platform/src/components/layout/site-header.tsx', 'utf8');
    const hasAria = toggle.includes('aria-label') && toggle.includes('focus-visible');
    const hasPrimaryLabel = header.includes('aria-label="Primary"');
    if (hasAria && hasPrimaryLabel) { passed++; process.stdout.write('  ✅ Passed - aria labels and focus styles present\n'); }
    else { failed++; process.stdout.write('  ❌ Failed - missing accessibility features\n'); }
  } catch (e) { failed++; failures.push({ name: 'A11y checks', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 8. Security review
  process.stdout.write('[8/8] Security review...\n');
  total++; try {
    const sources = fs.readdirSync('/root/nextjs-ecosystem/apps/component-library-platform/src', { recursive: true }).filter(f => /\.tsx?$/.test(f) || /\.css$/.test(f));
    const joined = sources.map(f => fs.readFileSync('/root/nextjs-ecosystem/apps/component-library-platform/src/' + f, 'utf8')).join('\n');
    const hasSecrets = /gh[pousr]_[A-Za-z0-9]{16,}|password\s*=\s*['"][^'"]+/.test(joined);
    if (!hasSecrets) { passed++; process.stdout.write('  ✅ Passed - no token-like patterns detected\n'); }
    else { failed++; process.stdout.write('  ❌ Failed - possible secret in source\n'); }
  } catch (e) { failed++; failures.push({ name: 'Security review', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  process.stdout.write('\n=== Test Project Complete ===\n');
  process.stdout.write(`Results: ${passed}/${total} passed, ${failed} failed\n`);
  if (failures.length > 0) {
    process.stdout.write('Failures:\n');
    for (const f of failures) {
      process.stdout.write(`  - ${f.name}: ${f.evidence}\n`);
    }
  }
  process.stdout.write('\nTest project verification complete.\n');
}

const exec = createExec();
main().catch((error) => {
  process.stderr.write(`FATAL: ${error?.message ?? error}\n`);
  process.exitCode = 1;
});
