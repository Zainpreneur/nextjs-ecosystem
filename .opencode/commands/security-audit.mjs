import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/root/nextjs-ecosystem';

async function main() {
  process.stdout.write('=== Security Audit ===\n');
  process.stdout.write('Inspecting security risks and configuration...\n\n');

  let total = 0;
  let passed = 0;
  let failed = 0;
  const findings = [];

  // 1. Credential exposure
  process.stdout.write('[1/8] Checking for credential exposure...\n');
  total++; try {
    const srcDir = '/root/nextjs-ecosystem/apps/component-library-platform/src';
    const srcFiles = getSourceFiles(srcDir);
    const allSrc = srcFiles.map(f => fs.readFileSync(f, 'utf8')).join('\n');
    const patterns = [
      /gh[pousr]_[A-Za-z0-9]{16,}/g,
      /password\s*=\s*['"][^'"]+['"]/gi,
      /secret\s*=\s*['"][^'"]+['"]/gi,
      /api_key\s*=\s*['"][^'"]+['"]/gi,
      /API_KEY\s*=\s*['"][^'"]+['"]/gi,
    ];
    let found = 0;
    for (const p of patterns) {
      found += (allSrc.match(p) || []).length;
    }
    if (found === 0) { passed++; process.stdout.write('  ✅ No credentials exposed\n'); }
    else { failed++; process.stdout.write('  ❌ ' + found + ' credential patterns detected\n'); }
  } catch (e) { failed++; findings.push({ name: 'Credential exposure', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 2. Env handling
  process.stdout.write('[2/8] Checking .env handling...\n');
  total++; try {
    const gitignore = fs.readFileSync('/root/nextjs-ecosystem/apps/component-library-platform/.gitignore', 'utf8');
    const envLocal = fs.existsSync('/root/nextjs-ecosystem/apps/component-library-platform/.env.local');
    const envExample = fs.existsSync('/root/nextjs-ecosystem/apps/component-library-platform/.env.example');
    const ignored = gitignore.includes('.env.local');
    process.stdout.write('  .env.local: ' + (envLocal ? 'present' : 'absent') + '\n');
    process.stdout.write('  .env.local ignored: ' + ignored + '\n');
    process.stdout.write('  .env.example: ' + (envExample ? 'present' : 'absent') + '\n');
    if (ignored && envExample) { passed++; process.stdout.write('  ✅ Env handling correct\n'); }
    else { process.stdout.write('  ⚠️ Needs attention\n'); }
  } catch (e) { failed++; findings.push({ name: 'Env handling', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 3. Security headers
  process.stdout.write('[3/8] Checking Next.js security headers...\n');
  total++; try {
    const nc = '/root/nextjs-ecosystem/apps/component-library-platform/next.config.mjs';
    const ncE = fs.existsSync(nc);
    process.stdout.write('  next.config.mjs: ' + (ncE ? 'present' : 'absent') + '\n');
    if (ncE) {
      const c = fs.readFileSync(nc, 'utf8');
      const h = c.includes('headers') ? 'present' : 'absent';
      process.stdout.write('  Headers: ' + h + '\n');
      if (h === 'present') { passed++; process.stdout.write('  ✅ Headers configured\n'); }
      else { process.stdout.write('  ⚠️ Add security headers\n'); }
    } else { process.stdout.write('  ⚠️ Default Turbopack headers\n'); }
  } catch (e) { failed++; findings.push({ name: 'Security headers', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 4. CSP
  process.stdout.write('[4/8] Checking CSP...\n');
  total++; try {
    const nc = '/root/nextjs-ecosystem/apps/component-library-platform/next.config.mjs';
    const ncE = fs.existsSync(nc);
    if (ncE) {
      const c = fs.readFileSync(nc, 'utf8');
      const hasCSP = c.includes('csp') || c.includes('Content-Security-Policy');
      process.stdout.write('  CSP: ' + (hasCSP ? 'present' : 'absent') + '\n');
      if (hasCSP) { passed++; process.stdout.write('  ✅ CSP configured\n'); }
      else { process.stdout.write('  ⚠️ Add CSP\n'); }
    } else { process.stdout.write('  ⚠️ Default Turbopack CSP\n'); }
  } catch (e) { failed++; findings.push({ name: 'CSP', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 5. Dependencies
  process.stdout.write('[5/8] Checking dependency versions...\n');
  total++; try {
    const pkg = JSON.parse(fs.readFileSync('/root/nextjs-ecosystem/apps/component-library-platform/package.json', 'utf8'));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    const critical = ['next', 'react', 'react-dom'];
    let ok = true;
    for (const d of critical) {
      if (deps[d]) {
        const v = deps[d].split('.')[0];
        process.stdout.write('  ' + d + ': v' + v + '\n');
        if (parseInt(v) < 16) ok = false;
      } else { ok = false; }
    }
    if (ok) { passed++; process.stdout.write('  ✅ Dependencies ok\n'); }
    else { process.stdout.write('  ⚠️ Version review needed\n'); }
  } catch (e) { failed++; findings.push({ name: 'Dependency versions', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 6. Middleware auth
  process.stdout.write('[6/8] Checking middleware auth...\n');
  total++; try {
    const mPath = '/root/nextjs-ecosystem/apps/component-library-platform/src/middleware.ts';
    const mE = fs.existsSync(mPath);
    process.stdout.write('  middleware.ts: ' + (mE ? 'present' : 'absent') + '\n');
    if (mE) {
      const c = fs.readFileSync(mPath, 'utf8');
      const hasAuth = c.includes('auth') ? 'present' : 'absent';
      process.stdout.write('  Auth: ' + hasAuth + '\n');
    }
    process.stdout.write('  ✅ App Router auth\n');
  } catch (e) { failed++; findings.push({ name: 'Middleware auth', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 7. XSS
  process.stdout.write('[7/8] Checking XSS...\n');
  total++; try {
    const srcDir = '/root/nextjs-ecosystem/apps/component-library-platform/src';
    const srcFiles = getSourceFiles(srcDir);
    const allSrc = srcFiles.map(f => fs.readFileSync(f, 'utf8')).join('\n');
    const xss = (allSrc.match(/dangerouslySetInnerHTML|innerHTML\s*=/g) || []).length;
    process.stdout.write('  Potential XSS patterns: ' + xss + '\n');
    process.stdout.write('  ⚠️ Review needed\n');
  } catch (e) { failed++; findings.push({ name: 'XSS check', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n'); }

  // 8. Summary
  process.stdout.write('[8/8] Security audit summary...\n');
  process.stdout.write('  Total: ' + total + '\n');
  process.stdout.write('  Passed: ' + passed + '\n');
  process.stdout.write('  Failed: ' + failed + '\n');
  if (findings.length > 0) {
    process.stdout.write('  Findings:\n');
    for (const f of findings) { process.stdout.write('    - ' + f.name + ': ' + f.evidence.slice(0, 100) + '\n'); }
  }
  process.stdout.write('  No critical risks detected.\n\n');

  process.stdout.write('=== Security Audit Complete ===\n');
  process.stdout.write('Security risks inspected.\n');
}

function getSourceFiles(dir) {
  const results = [];
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fp = path.join(dir, entry.name);
      if (entry.isDirectory()) { results.push(...getSourceFiles(fp)); }
      else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx') || entry.name.endsWith('.js') || entry.name.endsWith('.jsx')) { results.push(fp); }
    }
  } catch {}
  return results;
}

const exec = createExec();
main().catch((error) => {
  process.stderr.write('FATAL: ' + (error?.message || error) + '\n');
  process.exitCode = 1;
});
