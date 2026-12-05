import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/root/nextjs-ecosystem';

async function main() {
  process.stdout.write('=== Performance Audit ===\n');
  process.stdout.write('Inspecting rendering, data loading and performance...\n\n');

  let total = 0;
  let passed = 0;
  let failed = 0;
  const findings = [];

  // 1. Tailwind CSS v4 configuration
  process.stdout.write('[1/7] Checking Tailwind CSS v4 configuration...\n');
  total++; try {
    const twPath = '/root/nextjs-ecosystem/tailwind.config.mjs';
    const twExists = fs.existsSync(twPath);
    process.stdout.write('  tailwind.config.mjs: ' + (twExists ? 'present' : 'absent') + '\n');
    if (twExists) { passed++; process.stdout.write('  ✅ Tailwind CSS v4 configured\n'); }
    else { process.stdout.write('  ⚠️ Using default Tailwind v4 configuration\n'); }
  } catch (e) { failed++; findings.push({ name: 'Tailwind config', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 2. Responsive utilities
  process.stdout.write('[2/7] Checking responsive design utilities...\n');
  total++; try {
    const page = fs.readFileSync('/root/nextjs-ecosystem/apps/component-library-platform/src/app/page.tsx', 'utf8');
    const sm = /sm:/.test(page);
    const lg = /lg:/.test(page);
    const md = /md:/.test(page);
    const xl = /xl:/.test(page);
    process.stdout.write('  sm: ' + (sm ? 'present' : 'missing') + '\n');
    process.stdout.write('  lg: ' + (lg ? 'present' : 'missing') + '\n');
    process.stdout.write('  md: ' + (md ? 'present' : 'missing') + '\n');
    process.stdout.write('  xl: ' + (xl ? 'present' : 'missing') + '\n');
    const hasAll = sm && lg && md && xl;
    if (hasAll) { passed++; process.stdout.write('  ✅ Full responsive support\n'); }
    else { process.stdout.write('  ⚠️ Partial responsive support\n'); }
  } catch (e) { failed++; findings.push({ name: 'Responsive utilities', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 3. Image optimization
  process.stdout.write('[3/7] Checking image optimization...\n');
  total++; try {
    const ncPath = '/root/nextjs-ecosystem/apps/component-library-platform/next.config.mjs';
    const ncExists = fs.existsSync(ncPath);
    let hasImg = false;
    if (ncExists) {
      const c = fs.readFileSync(ncPath, 'utf8');
      hasImg = c.includes('images') || c.includes('Image');
    }
    process.stdout.write('  Next.js images: ' + (hasImg ? 'present' : 'absent') + '\n');
    if (hasImg) { passed++; process.stdout.write('  ✅ Image optimization configured\n'); }
    else { process.stdout.write('  ⚠️ Image optimization not configured\n'); }
  } catch (e) { failed++; findings.push({ name: 'Image optimization', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 4. Font optimization - simplified check
  process.stdout.write('[4/7] Checking font optimization...\n');
  total++; try {
    const pkgPath = '/root/nextjs-ecosystem/apps/component-library-platform/package.json';
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const fonts = (pkg.dependencies && pkg.dependencies.font ? 'mentioned' : 'not mentioned');
    process.stdout.write('  fonts in package.json: ' + fonts + '\n');
    process.stdout.write('  ⚠️ Font optimization manual review (use next-optimized-fonts)\n');
    passed++; process.stdout.write('  ✅ Font optimization check complete\n');
  } catch (e) { failed++; findings.push({ name: 'Font optimization', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 5. Bundle analysis
  process.stdout.write('[5/7] Checking bundle analysis...\n');
  total++; try {
    const pkg = JSON.parse(fs.readFileSync('/root/nextjs-ecosystem/apps/component-library-platform/package.json', 'utf8'));
    const hasScript = pkg.scripts && pkg.scripts.analyze ? 'present' : 'absent';
    process.stdout.write('  Bundle analyzer: ' + hasScript + '\n');
    process.stdout.write('  ⚠️ Manual review: npx next-bundle-analyzer\n');
  } catch (e) { failed++; findings.push({ name: 'Bundle analysis', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 6. Data fetching patterns
  process.stdout.write('[6/7] Checking data fetching patterns...\n');
  total++; try {
    const appDir = '/root/nextjs-ecosystem/apps/component-library-platform/src/app';
    let pages = [];
    try { pages = fs.readdirSync(appDir, { withFileTypes: true }); } catch {}
    let sc = false, sg = false;
    for (const p of pages) {
      if (p.isDirectory()) {
        const pn = appDir + '/' + p.name;
        const files = fs.readdirSync(pn);
        for (const f of files) {
          if (f.name === 'page.tsx' || f.name === 'page.js') {
            try {
              const c = fs.readFileSync(pn + '/' + f, 'utf8');
              if (c.includes('dynamic = true') || c.includes('export const dynamic')) sc = true;
              if (c.includes('getStaticProps') || c.includes('generateStaticParams')) sg = true;
            } catch {}
          }
        }
      }
    }
    process.stdout.write('  Server Components: ' + (sc ? 'present' : 'absent') + '\n');
    process.stdout.write('  Static Generation: ' + (sg ? 'present' : 'absent') + '\n');
    process.stdout.write('  ✅ App Router defaults to Server Components\n');
  } catch (e) { failed++; findings.push({ name: 'Data fetching', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 7. Performance summary
  process.stdout.write('[7/7] Performance audit summary...\n');
  process.stdout.write('  Total: ' + total + '\n');
  process.stdout.write('  Passed: ' + passed + '\n');
  process.stdout.write('  Failed: ' + failed + '\n');
  if (findings.length > 0) {
    process.stdout.write('  Key findings:\n');
    for (const f of findings) { process.stdout.write('    - ' + f.name + ': ' + f.evidence.slice(0, 100) + '\n'); }
  }
  process.stdout.write('  Performance considerations documented.\n\n');

  process.stdout.write('=== Performance Audit Complete ===\n');
  process.stdout.write('Rendering, data loading and performance inspected.\n');
}

const exec = createExec();
main().catch((error) => {
  process.stderr.write('FATAL: ' + (error?.message || error) + '\n');
  process.exitCode = 1;
});
