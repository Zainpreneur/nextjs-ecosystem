import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = '/root/nextjs-ecosystem';
const REGISTRY_PATH = '/root/nextjs-ecosystem/references/repos/registry.json';
const COLI_DIR = '/root/nextjs-ecosystem/collections';

function slug(str) {
  return str.toString().toLowerCase().replace(/[^\w]+/g, '-').replace(/^-+|-+$/g, '');
}

function computeFingerprint(asset) {
  const key = asset.source_path + asset.source_commit_sha + asset.repository_id;
  return crypto.createHash('sha256').update(key).digest('hex');
}

function determineProvenance(asset, repoEntry) {
  if (asset.source_type === 'direct') return 'direct-source-reference';
  if (asset.reuse_classification === 'recommended') return 'directly-reusable-implementation';
  if (asset.reuse_classification === 'adapted') return 'adapted-implementation';
  if (asset.reuse_classification === 'not-recommended' && asset.source_type === 'architectural') return 'architectural-reference-only';
  return 'independently-implemented-equivalent';
}

async function generateCollection(repoId) {
  process.stdout.write('=== Generating Collection for ' + repoId + ' ===\n');

  const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
  const entry = registry.entries.find(e => e.id === repoId);
  if (!entry) {
    process.stderr.write('Repository ' + repoId + ' not found in registry.\n');
    return;
  }

  const repoPath = entry.local_path;
  if (!fs.existsSync(repoPath)) {
    process.stderr.write('Repository path does not exist: ' + repoPath + '\n');
    return;
  }

  const pkgJsonPath = path.join(repoPath, 'package.json');
  let pkgJson = {};
  if (fs.existsSync(pkgJsonPath)) {
    try { pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8')); } catch {}
  }

  const assets = [];

  function walkDir(dir, relPath) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const rel = relPath ? path.join(relPath, entry.name) : entry.name;
      
      if (entry.isDirectory()) {
        walkDir(fullPath, rel);
      } else if (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts')) {
        try {
          const content = fs.readFileSync(fullPath, 'utf8');
          const assetsMatch = content.match(/export\s+(?:default\s+)?(?:function|const)\s+(\w+)/g);
          const displayName = assetsMatch ? assetsMatch[assetsMatch.length - 1] : entry.name;
          
          assets.push({
            id: crypto.createHash('sha256').update(fullPath + entry.name).digest('hex').substring(0, 20),
            name: displayName || entry.name,
            description: '',
            asset_type: 'component',
            category: 'component',
            repository_id: repoId,
            source_path: fullPath,
            source_commit_sha: entry.commit_sha,
            exported_names: [],
            dependencies: [],
            related_files: [rel],
            required_configuration: [],
            related_data_models: [],
            related_components: [],
            technology_stack: {},
            compatibility: {},
            license_status: pkgJson.license || 'unknown',
            reuse_classification: 'pending-review',
            analysis_status: 'discovered',
            publish_stage: 'discovered',
            published: false,
            tags: ['nextjs', 'component'],
            reviewed: false,
            verified: false,
            notes: 'Generated from reference repository analysis',
            has_source: true,
            has_tests: false,
            completeness: { level: 'unknown', score: 0, dimensions: {} },
            evidence: [],
            design_tokens: undefined,
            source_type: 'direct',
            provenance_type: determineProvenance({}, entry)
          });
        } catch (e) {
          // Skip
        }
      }
    }
  }

  const dirsToWalk = ['components', 'app', 'pages'];
  for (const dir of dirsToWalk) {
    walkDir(path.join(repoPath, 'src'), dir);
  }

  // Deduplicate
  const seenFingerprints = new Set();
  const uniqueAssets = [];
  for (const asset of assets) {
    const fp = computeFingerprint(asset);
    if (!seenFingerprints.has(fp)) {
      seenFingerprints.add(fp);
      uniqueAssets.push(asset);
    }
  }

  process.stdout.write('Found ' + assets.length + ' raw assets, ' + uniqueAssets.length + ' unique after deduplication.\n');

  const collection = {
    id: 'collection-' + slug(repoId),
    name: repoId + ' Component Collection',
    description: 'Auto-generated collection from reference repository analysis',
    asset_types: ['component'],
    categories: ['component'],
    source_repository: repoId,
    source_commit_sha: entry.commit_sha,
    assets: uniqueAssets,
    created_at: new Date().toISOString(),
    generated_by: 'collection-generate.mjs',
    provenance_types_supported: [
      'direct-source-reference',
      'directly-reusable-implementation',
      'adapted-implementation',
      'independently-implemented-equivalent',
      'architectural-reference-only'
    ]
  };

  const collectionsDir = '/root/nextjs-ecosystem/collections';
  fs.mkdirSync(collectionsDir, { recursive: true });
  fs.writeFileSync(path.join(collectionsDir, collection.id + '.json'), JSON.stringify(collection, null, 2) + '\n');

  process.stdout.write('Collection ' + collection.id + ' generated with ' + uniqueAssets.length + ' assets.\n');
  process.stdout.write('Written to: ' + path.join(collectionsDir, collection.id + '.json') + '\n');
}

// Main
const repoId = process.argv[2];
if (!repoId) {
  process.stderr.write('Usage: node scripts/collection-generate.mjs <repo-id>\n');
  process.exit(1);
}

generateCollection(repoId).catch(err => {
  process.stderr.write('Error: ' + err.message + '\n');
  process.exit(1);
});
