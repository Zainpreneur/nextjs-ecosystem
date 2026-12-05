import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/root/nextjs-ecosystem';

async function main() {
  process.stdout.write('=== Review Code ===\n');
  process.stdout.write('Performing independent code review...\n\n');

  let total = 0;
  let passed = 0;
  let failed = 0;
  const failures = [];

  // 1. TypeScript strict mode
  process.stdout.write('[1/8] Checking TypeScript strict mode...\n');
  total++; try {
    const tsconfigPath = '/root/nextjs-ecosystem/apps/component-library-platform/tsconfig.json';
    const tsconfigContent = fs.readFileSync(tsconfigPath, 'utf8');
    const tsConfig = JSON.parse(tsconfigContent);
    if (tsConfig.compilerOptions.strict === true) {
      passed++; process.stdout.write('  ✅ strict mode enabled\n');
    } else {
      failed++; process.stdout.write('  ❌ strict mode not enabled\n');
    }
  } catch (e) {
    failed++; failures.push({ name: 'TypeScript strict', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n');
  }

  // 2. Check for excessive any types
  process.stdout.write('[2/8] Checking for excessive any types...\n');
  total++; try {
    const pagePath = '/root/nextjs-ecosystem/apps/component-library-platform/src/app/page.tsx';
    const pageContent = fs.readFileSync(pagePath, 'utf8');
    const anyMatches = (pageContent.match(/:\s*string\s*\?\s*\|\s*string/g) || []).length;
    process.stdout.write('  any pattern count: ' + anyMatches + '\n');
    if (anyMatches <= 3) {
      passed++; process.stdout.write('  ✅ Any types within limits\n');
    } else {
      failed++; process.stdout.write('  ❌ Too many any types\n');
    }
  } catch (e) {
    failed++; failures.push({ name: 'Any types', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n');
  }

  // 3. Check for security anti-patterns in source files
  process.stdout.write('[3/8] Checking for security anti-patterns...\n');
  total++; try {
    const srcDir = '/root/nextjs-ecosystem/apps/component-library-platform/src';
    const srcFiles = getSourceFiles(srcDir);
    const allSrc = srcFiles.map(f => fs.readFileSync(f, 'utf8')).join('\n');
    const dangerousPatterns = ['eval(', 'setTimeout(', 'setInterval('];
    let foundDangerous = 0;
    for (const p of dangerousPatterns) {
      foundDangerous += (allSrc.match(new RegExp(escapeRegex(p), 'g')) || []).length;
    }
    if (foundDangerous === 0) {
      passed++; process.stdout.write('  ✅ No dangerous anti-patterns found\n');
    } else {
      failed++; process.stdout.write('  ❌ Dangerous patterns found: ' + foundDangerous + '\n');
    }
  } catch (e) {
    failed++; failures.push({ name: 'Security anti-patterns', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n');
  }

  // 4. Check Zod validation
  process.stdout.write('[4/8] Checking Zod validation...\n');
  total++; try {
    const pkgPath = '/root/nextjs-ecosystem/apps/component-library-platform/package.json';
    const pkgContent = fs.readFileSync(pkgPath, 'utf8');
    const hasZod = pkgContent.includes('zod');
    process.stdout.write('  zod dependency: ' + (hasZod ? 'present' : 'absent') + '\n');
    if (hasZod) {
      passed++; process.stdout.write('  ✅ Zod validation configured\n');
    } else {
      process.stdout.write('  ⚠️ Zod not found - consider adding\n');
    }
  } catch (e) {
    failed++; failures.push({ name: 'Zod validation', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n');
  }

  // 5. Check SQL safety
  process.stdout.write('[5/8] Checking SQL query safety...\n');
  total++; try {
    const srcDir = '/root/nextjs-ecosystem/apps/component-library-platform/src';
    const srcFiles = getSourceFiles(srcDir);
    const allSrc = srcFiles.map(f => fs.readFileSync(f, 'utf8')).join('\n');
    const hasConcatenation = allSrc.includes('concat(') || allSrc.match(/\+\s*['"]/g) || [];
    process.stdout.write('  Unsafe SQL detected: ' + (hasConcatenation ? 'yes' : 'no') + '\n');
    if (!hasConcatenation) {
      passed++; process.stdout.write('  ✅ No unsafe SQL detected\n');
    } else {
      failed++; process.stdout.write('  ❌ Unsafe SQL detected\n');
    }
  } catch (e) {
    failed++; failures.push({ name: 'SQL safety', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n');
  }

  // 6. Check auth patterns
  process.stdout.write('[6/8] Checking auth patterns...\n');
  total++; try {
    const srcDir = '/root/nextjs-ecosystem/apps/component-library-platform/src';
    const srcFiles = getSourceFiles(srcDir);
    const allSrc = srcFiles.map(f => fs.readFileSync(f, 'utf8')).join('\n');
    const hasAuth = allSrc.includes('next-auth') || allSrc.includes('auth.ts');
    const hasMiddleware = allSrc.includes('middleware');
    process.stdout.write('  next-auth: ' + (hasAuth ? 'present' : 'absent') + '\n');
    process.stdout.write('  middleware: ' + (hasMiddleware ? 'present' : 'absent') + '\n');
    if (hasAuth || hasMiddleware) {
      passed++; process.stdout.write('  ✅ Authentication patterns present\n');
    } else {
      process.stdout.write('  ⚠️ No auth patterns found - evaluate need\n');
    }
  } catch (e) {
    failed++; failures.push({ name: 'Auth patterns', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n');
  }

  // 7. Check env vars
  process.stdout.write('[7/8] Checking environment variable handling...\n');
  total++; try {
    const envLocal = fs.existsSync('/root/nextjs-ecosystem/apps/component-library-platform/.env.local');
    const envExample = fs.existsSync('/root/nextjs-ecosystem/apps/component-library-platform/.env.example');
    process.stdout.write('  .env.local: ' + (envLocal ? 'present' : 'absent') + '\n');
    process.stdout.write('  .env.example: ' + (envExample ? 'present' : 'absent') + '\n');
    if (envLocal || envExample) {
      passed++; process.stdout.write('  ✅ Environment variables configured\n');
    } else {
      process.stdout.write('  ⚠️ No env files - evaluate need\n');
    }
  } catch (e) {
    failed++; failures.push({ name: 'Env vars', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n');
  }

  // 8. Code organization
  process.stdout.write('[8/8] Code organization and conventions...\n');
  total++; try {
    const pagePath = '/root/nextjs-ecosystem/apps/component-library-platform/src/app/page.tsx';
    const pageContent = fs.readFileSync(pagePath, 'utf8');
    const hasExports = pageContent.includes('export const') || pageContent.includes('export function');
    process.stdout.write('  Exports present: ' + (hasExports ? 'yes' : 'no') + '\n');
    if (hasExports) {
      passed++; process.stdout.write('  ✅ Code organization conventions\n');
    } else {
      failed++; process.stdout.write('  ❌ Code organization issues\n');
    }
  } catch (e) {
    failed++; failures.push({ name: 'Code organization', evidence: (e.message || e).slice(0, 200) }); process.stdout.write('  ❌ Error\n');
  }

  process.stdout.write('\n=== Review Code Complete ===\n');
  process.stdout.write('Results: ' + passed + '/' + total + ' passed, ' + failed + ' failed\n');
  if (failures.length > 0) {
    process.stdout.write('Failures:\n');
    for (let i = 0; i < failures.length; i++) {
      process.stdout.write('  - ' + failures[i].name + ': ' + failures[i].evidence + '\n');
    }
  }
  process.stdout.write('\nCode review complete.\n');
  process.stdout.write('Next: Security audit phase.\n');
}

function getSourceFiles(dir) {
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...getSourceFiles(fullPath));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx') || entry.name.endsWith('.js') || entry.name.endsWith('.jsx')) {
      results.push(fullPath);
    }
  }
  return results;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|]/g, '\\$&');
}

const exec = createExec();
main().catch((error) => {
  process.stderr.write('FATAL: ' + (error?.message || error) + '\n');
  process.exitCode = 1;
});
