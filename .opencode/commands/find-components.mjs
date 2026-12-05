import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import { createRegistry } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/registry.mjs';
import { searchCatalogue } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/catalogue/search.mjs';
import { evaluateCompatibility } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/retrieval/compatibility.mjs';
import fs from 'node:fs';

const ROOT = '/root/nextjs-ecosystem';
const SKILL = '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence';
const CATALOGUE_PATH = '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/references/catalogue/index.json';
const REGISTRY_PATH = '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/references/repos/registry.json';

const catalogue = JSON.parse(fs.readFileSync(CATALOGUE_PATH, 'utf8'));
const registry = createRegistry({ file: REGISTRY_PATH });

async function main() {
  process.stdout.write('=== Find Components ===\n');
  process.stdout.write('Consulting Reference Intelligence for existing implementations...\n\n');

  // 1. List registered repositories
  process.stdout.write('[1/7] Loading registered repositories...\n');
  const entries = await registry.list();
  process.stdout.write(`  ${entries.length} repositories registered\n\n`);

  // 2. Search catalogue for components
  process.stdout.write('[2/7] Searching catalogue for components...\n');
  const queries = ['button', 'form', 'dashboard', 'navigation', 'modal'];
  for (const query of queries) {
    const results = searchCatalogue(catalogue, `${query} type:component`, { limit: 3 });
    process.stdout.write(`  "${query}": ${results.total} found, top: ${results.results[0]?.record.id ?? 'none'}\n`);
  }
  process.stdout.write('\n');

  // 3. Evaluate compatibility
  process.stdout.write('[3/7] Evaluating compatibility and licensing...\n');
  // Find first component with license info
  const components = catalogue.records.filter(r => r.asset_type === 'component' && r.license);
  if (components.length > 0) {
    const comp = components[0];
    process.stdout.write(`  Sample: ${comp.id}\n`);
    process.stdout.write(`  License: ${comp.license}\n`);
    process.stdout.write(`  Repository: ${comp.repository_id}\n`);
    // Evaluate compatibility
    const compatibility = evaluateCompatibility({
      asset: comp,
      bundle: { license: comp.license, spdx: comp.license },
      target: {},
      license: comp.license
    });
    process.stdout.write(`  Compatibility verdict: ${compatibility.verdit}\n`);
    process.stdout.write(`  Reasons: ${compatibility.reasons?.slice(0, 3).join(', ') ?? 'none'}\n`);
  }
  process.stdout.write('\n');

  // 4. Dependency analysis
  process.stdout.write('[4/7] Dependency analysis...\n');
  const depsWithDeps = catalogue.records.filter(r => r.asset_type === 'component' && r.dependencies && r.dependencies.length > 0);
  process.stdout.write(`  Components with dependencies: ${depsWithDeps.length}\n`);
  if (depsWithDeps.length > 0) {
    process.stdout.write(`  Sample dependencies: ${depsWithDeps[0].dependencies?.slice(0, 3).join(', ') ?? 'none'}\n`);
  }
  process.stdout.write('\n');

  // 5. Publish stage
  process.stdout.write('[5/7] Publish stage assessment...\n');
  const published = catalogue.records.filter(r => r.publish_stage === 'published');
  const draft = catalogue.records.filter(r => r.publish_stage === 'draft');
  process.stdout.write(`  Published: ${published.length}\n`);
  process.stdout.write(`  Draft: ${draft.length}\n`);
  process.stdout.write('  Downloadable: published assets only\n\n');

  // 6. Architecture patterns
  process.stdout.write('[6/7] Architecture patterns...\n');
  const patterns = catalogue.records.filter(r => r.asset_type === 'architecture-pattern');
  process.stdout.write(`  Architecture patterns: ${patterns.length}\n`);
  if (patterns.length > 0) {
    process.stdout.write(`  Sample: ${patterns[0].id} - ${patterns[0].related_files?.length || 0} related files\n`);
  }
  process.stdout.write('\n');

  // 7. Data models
  process.stdout.write('[7/7] Data models...\n');
  const dataModels = catalogue.records.filter(r => r.asset_type === 'data-model');
  process.stdout.write(`  Data models: ${dataModels.length}\n`);
  if (dataModels.length > 0) {
    process.stdout.write(`  Sample: ${dataModels[0].id} - ${dataModels[0].related_files?.length || 0} related files\n`);
  }

  process.stdout.write('\n=== Find Components Complete ===\n');
  process.stdout.write('Existing implementations found and evaluated.\n');
  process.stdout.write('Next: Implement or design as needed.\n');
}

main().catch((error) => {
  process.stderr.write(`FATAL: ${error?.message ?? error}\n`);
  process.exitCode = 1;
});
