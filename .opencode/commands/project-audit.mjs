import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import { createRegistry } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/registry.mjs';
import { searchCatalogue } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/catalogue/search.mjs';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/root/nextjs-ecosystem';
const SKILL = '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence';
const REGISTRY_PATH = '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/references/repos/registry.json';
const CATALOGUE_PATH = '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/references/catalogue/index.json';

const exec = createExec();
const registry = createRegistry({ file: REGISTRY_PATH });
const catalogue = JSON.parse(fs.readFileSync(CATALOGUE_PATH, 'utf8'));

async function main() {
  process.stdout.write('=== Project Audit ===\n');
  process.stdout.write('Inspecting Next.js project architecture and dependencies...\n\n');

  // 1. List registered repositories
  process.stdout.write('[1/7] Loading registered repositories...\n');
  const entries = await registry.list();
  process.stdout.write(`  Found ${entries.length} registered repositories\n\n`);

  // 2. Analyze platform project structure
  process.stdout.write('[2/7] Analyzing platform project structure...\n');
  const platformDir = '/root/nextjs-ecosystem/apps/component-library-platform';
  const platformSrc = fs.readdirSync(platformDir, { recursive: true });
  process.stdout.write(`  Source files: ${platformSrc.filter(f => f.endsWith('.ts') || f.endsWith('.tsx') || f.endsWith('.js') || f.endsWith('.json')).length}\n\n`);

  // 3. Check package.json for dependencies
  process.stdout.write('[3/7] Reading package.json dependencies...\n');
  const pkgJson = JSON.parse(fs.readFileSync('/root/nextjs-ecosystem/apps/component-library-platform/package.json', 'utf8'));
  const deps = { ...pkgJson.dependencies, ...pkgJson.devDependencies };
  const nextDeps = Object.keys(deps).filter(d => d.includes('next') || d.includes('react') || d.includes('tailwind') || d.includes('typescript'));
  process.stdout.write(`  Key dependencies: ${nextDeps.join(', ')}\n\n`);

  // 4. Check tsconfig
  process.stdout.write('[4/7] Checking TypeScript configuration...\n');
  const tsconfigExists = fs.existsSync('/root/nextjs-ecosystem/apps/component-library-platform/tsconfig.json');
  process.stdout.write(`  tsconfig.json: ${tsconfigExists ? 'present' : 'missing'}\n\n`);

  // 5. Check for key directory structure
  process.stdout.write('[5/7] Evaluating directory structure...\n');
  const keyDirs = ['src/app', 'src/components', 'src/lib', 'src/pages', 'src/styles'];
  const dirChecks = keyDirs.map(d => {
    const exists = fs.existsSync('/root/nextjs-ecosystem/apps/component-library-platform/' + d);
    return `  ${d}: ${exists ? '✅' : '❌'}`;
  });
  process.stdout.write(dirChecks.join('\n') + '\n\n');

  // 6. Catalogue analysis
  process.stdout.write('[6/7] Analysing catalogue for patterns and modules...\n');
  const componentTypes = ['component', 'business-module', 'architecture-pattern', 'data-model'];
  const typeCounts = {};
  for (const type of componentTypes) {
    typeCounts[type] = (catalogue.records.filter(r => r.asset_type === type).length || 0);
  }
  process.stdout.write(`  Catalogue types: ${JSON.stringify(typeCounts)}\n\n`);

  // 7. Summary and problems
  process.stdout.write('[7/7] Generating audit summary...\n');
  const problems = [];
  if (!tsconfigExists) problems.push('Missing tsconfig.json');
  if (nextDeps.length === 0) problems.push('No Next.js/React/TypeScript dependencies found');
  const responsiveCheck = fs.readFileSync('/root/nextjs-ecosystem/apps/component-library-platform/src/app/page.tsx', 'utf8');
  if (!/sm:/.test(responsiveCheck) && !/lg:/.test(responsiveCheck)) problems.push('No responsive Tailwind utilities detected');

  if (problems.length > 0) {
    process.stdout.write('  Problems identified:\n');
    for (const p of problems) process.stdout.write(`  - ${p}\n`);
  } else {
    process.stdout.write('  No critical problems detected.\n');
  }

  process.stdout.write('\n=== Project Audit Complete ===\n');
  process.stdout.write(`Total repositories: ${entries.length}\n`);
  process.stdout.write(`Platform source files: ${platformSrc.length}\n`);
  process.stdout.write(`Key deps: ${nextDeps.length}\n`);
  process.stdout.write(`Problems: ${problems.length}\n`);
}

main().catch((error) => {
  process.stderr.write(`FATAL: ${error?.message ?? error}\n`);
  process.exitCode = 1;
});
