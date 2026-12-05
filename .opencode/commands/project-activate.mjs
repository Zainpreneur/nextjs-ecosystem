import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/root/nextjs-ecosystem';
const ERROR_INTELLIGENCE_DIR = '/root/nextjs-ecosystem/references/error-intelligence';
const REGISTRY_PATH = '/root/nextjs-ecosystem/references/repos/registry.json';
const LOCAL_CONFIG_PATH = '/root/nextjs-ecosystem/references/local-config.json';

async function main() {
  process.stdout.write('=== Project Activate ===\n');

  const args = process.argv.slice(2);
  let projectRoot = '';
  let stage = 'full';

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--project' || args[i] === '-p') {
      projectRoot = args[++i] || '';
    } else if (args[i] === '--stage' || args[i] === '-s') {
      stage = args[++i] || 'full';
    }
  }

  if (!projectRoot) {
    process.stderr.write('Usage: /project-activate --project <project-root> [--stage <stage>]\n');
    process.stderr.write('Stage options: discovery, planning, readiness, full\n');
    process.exit(1);
  }

  const absProjectRoot = path.resolve(projectRoot);

  // Helper: detect framework of a project
  async function detectFramework(projRoot) {
    const pkgJsonPath = path.join(projRoot, 'package.json');
    let framework = 'unknown';
    if (fs.existsSync(pkgJsonPath)) {
      try {
        const pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
        if (pkgJson.dependencies?.nextjs) {
          framework = 'nextjs';
        } else if (pkgJson.dependencies?.react) {
          framework = 'react';
        }
      } catch {}
    }
    return framework;
  }

  process.stdout.write('=== Project Activate ===\n');
  process.stdout.write('Project root: ' + absProjectRoot + '\n');
  process.stdout.write('Stage: ' + stage + '\n\n');

  // ===========================================
  // Stage 1: Project Discovery
  // ===========================================
  if (stage === 'discovery' || stage === 'full') {
    process.stdout.write('--- Stage 1: Project Discovery ---\n\n');

    const { framework } = await detectFramework(absProjectRoot);
    const hasAppRouter = fs.existsSync(path.join(absProjectRoot, 'src', 'app'));
    const hasPagesDir = fs.existsSync(path.join(absProjectRoot, 'pages'));
    const isNew = !fs.existsSync(path.join(absProjectRoot, 'package.json'));

    process.stdout.write('--- Details ---\n');
    process.stdout.write('Project type: ' + framework + (hasAppRouter ? ' App Router' : ' Pages Router') + '\n');
    process.stdout.write('Is new project: ' + isNew + '\n\n');
  }

  // ===========================================
  // Stage 2: Ecosystem Connection
  // ===========================================
  if (stage === 'discovery' || stage === 'full' || stage === 'planning' || stage === 'readiness') {
    process.stdout.write('--- Stage 2: Ecosystem Connection ---\n\n');

    process.stdout.write('Checking Next.js Reference Intelligence...\n');
    process.stdout.write('  Skill directory exists: ' + fs.existsSync('/root/nextjs-ecosystem/skills/nextjs-reference-intelligence') + '\n');

    process.stdout.write('Checking Next.js Business Compiler...\n');
    process.stdout.write('  Skill directory exists: ' + fs.existsSync('/root/nextjs-ecosystem/skills/nextjs-business-compiler') + '\n');

    process.stdout.write('Checking specialist agents...\n');
    const agentNames = [
      'ecosystem-architect', 'repository-analyst', 'component-analyst',
      'nextjs-architect', 'ui-implementation-engineer', 'data-backend-engineer',
      'quality-engineer', 'security-licensing-reviewer', 'ui-ux-designer', 'code-reviewer'
    ];
    for (const agentName of agentNames) {
      const agentConfig = JSON.parse(fs.readFileSync(ROOT + '/opencode.json', 'utf8')).agent[agentName];
      process.stdout.write('  ' + agentName + ': ' + (agentConfig ? 'configured' : 'not configured') + '\n');
    }

    process.stdout.write('Checking Error Intelligence...\n');
    const eiCommands = ['error-search', 'error-record', 'error-diagnose', 'error-resolve', 'error-verify', 'error-report'];
    for (const cmd of eiCommands) {
      process.stdout.write('  /' + cmd + ': ' + (fs.existsSync(ROOT + '/.opencode/commands/' + cmd + '.mjs') ? 'available' : 'missing') + '\n');
    }

    process.stdout.write('Checking Repository registry...\n');
    process.stdout.write('  registry.json exists: ' + fs.existsSync(REGISTRY_PATH) + '\n');
    let registryCount = 0;
    if (fs.existsSync(REGISTRY_PATH)) {
      try {
        const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
        registryCount = registry.entries ? registry.entries.length : 0;
      } catch {}
    }
    process.stdout.write('  Registered repos: ' + registryCount + '\n');

    process.stdout.write('Checking Component Library Platform catalogue...\n');
    process.stdout.write('  Catalogue adapter exists: ' + fs.existsSync('/root/nextjs-ecosystem/apps/component-library-platform/src/lib/catalogue') + '\n');

    process.stdout.write('\nEcosystem connection verification complete.\n');
  }

  // ===========================================
  // Stage 3: Project Requirements
  // ===========================================
  if (stage === 'planning' || stage === 'full') {
    process.stdout.write('--- Stage 3: Project Requirements ---\n\n');

    const framework = await detectFramework(absProjectRoot);
    process.stdout.write('Business Compiler invocation: ' + (framework === 'nextjs' ? 'available (if configured)' : 'not available for ' + framework) + '\n\n');

    process.stdout.write('Business requirements gathering:\n');
    process.stdout.write('  Users and roles: To be defined by project stakeholder\n');
    process.stdout.write('  Business modules: To be defined by project stakeholder\n');
    process.stdout.write('  Workflows: To be defined by project stakeholder\n');
    process.stdout.write('  Data entities: To be defined by project stakeholder\n\n');

    process.stdout.write('Architecture and implementation phases:\n');
    process.stdout.write('  Phase 1: Foundation setup\n');
    process.stdout.write('  Phase 2: Core module development\n');
    process.stdout.write('  Phase 3: Integration and testing\n');
    process.stdout.write('  Phase 4: Deployment and feedback\n\n');
  }

  // ===========================================
  // Stage 4: Reference Discovery
  // ===========================================
  if (stage === 'planning' || stage === 'full' || stage === 'readiness') {
    process.stdout.write('--- Stage 4: Reference Discovery ---\n\n');

    process.stdout.write('Searching Reference Intelligence for relevant implementations...\n\n');

    let registry = { entries: [] };
    if (fs.existsSync(REGISTRY_PATH)) {
      try { registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')); } catch {}
    }

    const relevantRepos = registry.entries.filter(r => r.framework === 'nextjs');

    process.stdout.write('Relevant Next.js reference repositories:\n');
    if (relevantRepos.length === 0) {
      process.stdout.write('  No Next.js reference repositories found.\n');
    } else {
      process.stdout.write('  Found ' + relevantRepos.length + ' repositories.\n');
      for (let i = 0; i < Math.min(3, relevantRepos.length); i++) {
        const repo = relevantRepos[i];
        process.stdout.write('\n    ' + repo.id + ':\n');
        process.stdout.write('      Source: ' + repo.canonical_ref + '\n');
        process.stdout.write('      Commit: ' + repo.commit_sha + '\n');
        process.stdout.write('      License: ' + repo.license + '\n');
      }
    }

    process.stdout.write('\n  Recommended assets for nextjs project:\n');
    process.stdout.write('  - Component libraries and UI frameworks\n');
    process.stdout.write('  - Page templates and layouts\n');
    process.stdout.write('  - Business module patterns\n');
    process.stdout.write('  - Data model and API patterns\n');
    process.stdout.write('  - Authentication and authorization patterns\n');
  }

  // ===========================================
  // Stage 5: Project Planning
  // ===========================================
  if (stage === 'planning' || stage === 'full') {
    process.stdout.write('--- Stage 5: Project Planning ---\n\n');

    process.stdout.write('Project architecture:\n');
    process.stdout.write('  App Router structure with Server Components\n');
    process.stdout.write('  Client Component boundaries where hooks are needed\n');
    process.stdout.write('  Tailwind CSS v4 with design tokens\n');
    process.stdout.write('  Zod validation for all external input\n\n');

    process.stdout.write('Module breakdown:\n');
    process.stdout.write('  1. Core layout and navigation\n');
    process.stdout.write('  2. Authentication and authorization\n');
    process.stdout.write('  2. Business data modules\n');
    process.stdout.write('  3. Component library integration\n');
    process.stdout.write('  4. Testing and verification\n\n');

    process.stdout.write('Design system:\n');
    process.stdout.write('  Color tokens from Tailwind v4 palette\n');
    process.stdout.write('  Typography scale and spacing scale\n');
    process.stdout.write('  Responsive breakpoints: sm/md/lg/xl\n');
    process.stdout.write('  Accessible controls and focus management\n\n');

    process.stdout.write('Component selection:\n');
    process.stdout.write('  Priority: components from reference repositories\n');
    process.stdout.write('  Secondary: newly implemented components\n');
    process.stdout.write('  Tertiary: custom components from scratch\n\n');

    process.stdout.write('Data architecture:\n');
    process.stdout.write('  SQLite / libSQL with Drizzle ORM\n');
    process.stdout.write('  Schema-first design with Zod validation\n');
    process.stdout.write('  Server-side data fetching via Server Actions\n\n');

    process.stdout.write('Implementation sequence:\n');
    process.stdout.write('  1. Setup project structure and dependencies\n');
    process.stdout.write('  2. Implement layout and navigation\n');
    process.stdout.write('  2. Implement authentication\n');
    process.stdout.write('  3. Implement core business modules\n');
    process.stdout.write('  4. Integrate reference component library\n');
    process.stdout.write('  5. Implement testing strategy\n');
    process.stdout.write('  6. Deploy and establish feedback loop\n\n');

    process.stdout.write('Testing strategy:\n');
    process.stdout.write('  Unit tests: vitest or jest\n');
    process.stdout.write('  Integration tests: end-to-end user flows\n');
    process.stdout.write('  Accessibility tests: axe-core, manual review\n');
    process.stdout.write('  Performance tests: Lighthouse, Core Web Vitals\n\n');

    process.stdout.write('Security considerations:\n');
    process.stdout.write('  Input validation with Zod at all boundaries\n');
    process.stdout.write('  No secrets in client bundles\n');
    process.stdout.write('  Parameterized queries for database access\n');
    process.stdout.write('  Content Security Policy configuration\n\n');

    process.stdout.write('Error tracking approach:\n');
    process.stdout.write('  /error-record for capturing build/runtime errors\n');
    process.stdout.write('  /error-verify for running verification commands\n');
    process.stdout.write('  /error-search for finding similar past errors\n');
    process.stdout.write('  /error-report for generating status reports\n\n');
  }

  // ===========================================
  // Stage 6: Development Readiness
  // ===========================================
  if (stage === 'readiness' || stage === 'full') {
    process.stdout.write('--- Stage 6: Development Readiness ---\n\n');

    process.stdout.write('OpenCode skills verification:\n');
    process.stdout.write('  Skills directory exists: ' + fs.existsSync(ROOT + '/skills') + '\n');

    process.stdout.write('\nRequired agents verification:\n');
    const agentNames = ['ecosystem-architect', 'repository-analyst', 'component-analyst'];
    for (const agentName of agentNames) {
      const agentConfig = JSON.parse(fs.readFileSync(ROOT + '/opencode.json', 'utf8')).agent[agentName];
      process.stdout.write('  ' + agentName + ': ' + (agentConfig ? 'configured' : 'not configured') + '\n');
    }

    process.stdout.write('\nProject instructions:\n');
    process.stdout.write('  INSTRUCTIONS.md exists: ' + fs.existsSync(absProjectRoot + '/INSTRUCTIONS.md') + '\n');

    process.stdout.write('\nTypeScript:\n');
    process.stdout.write('  tsconfig.json exists: ' + fs.existsSync(absProjectRoot + '/tsconfig.json') + '\n');

    process.stdout.write('\nFormatter and linting:\n');
    const lintPath = absProjectRoot + '/package.json';
    let hasLint = false;
    if (fs.existsSync(lintPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(lintPath, 'utf8'));
        hasLint = 'scripts' in pkg && 'lint' in pkg.scripts;
      } catch {}
    }
    process.stdout.write('  package.json lint script: ' + (hasLint ? 'found' : 'not found') + '\n');

    process.stdout.write('\nBuild commands:\n');
    const buildPath = absProjectRoot + '/package.json';
    let hasBuild = false;
    if (fs.existsSync(buildPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(buildPath, 'utf8'));
        hasBuild = 'scripts' in pkg && 'build' in pkg.scripts;
      } catch {}
    }
    process.stdout.write('  package.json build script: ' + (hasBuild ? 'found' : 'not found') + '\n');

    process.stdout.write('\nTest commands:\n');
    const testPath = absProjectRoot + '/package.json';
    let hasTest = false;
    if (fs.existsSync(testPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(testPath, 'utf8'));
        hasTest = 'scripts' in pkg && 'test' in pkg.scripts;
      } catch {}
    }
    process.stdout.write('  package.json test script: ' + (hasTest ? 'found' : 'not found') + '\n');

    process.stdout.write('\nError Intelligence integration:\n');
    process.stdout.write('  /error-record command: ' + fs.existsSync(ROOT + '/.opencode/commands/error-record.mjs') + '\n');
    process.stdout.write('  /error-verify command: ' + fs.existsSync(ROOT + '/.opencode/commands/error-verify.mjs') + '\n');
  }

  // ===========================================
  // Stage 7: Approval
  // ===========================================
  if (stage === 'full') {
    process.stdout.write('--- Stage 7: Approval ---\n\n');
    process.stdout.write('Project activation report presented above.\n');
    process.stdout.write('Do not begin implementation until the user approves the proposed phase.\n');
    process.stdout.write('Present the complete project activation report to the stakeholder.\n');
    process.stdout.write('Approval required before any implementation begins.\n');
  }
}

main().catch(err => {
  process.stderr.write('Error: ' + err.message + '\n');
  process.exit(1);
});
