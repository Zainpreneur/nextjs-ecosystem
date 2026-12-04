# Next.js Development Ecosystem — Permanent Rules

## Scope and Authority
- This file is authoritative for all work inside `/root/nextjs-ecosystem`.
- Workspace root: `/root/nextjs-ecosystem`. Never create project files directly in `/root` or inside another project.
- Two capabilities are planned but NOT implemented: Next.js Reference Intelligence and Next.js Business Compiler. Do not build, activate, or invoke them until explicitly instructed.
- The Plant Nursery application is not to be developed until explicitly approved and scoped.

## Project Boundaries
- `apps/` — independent business applications; one self-contained app per kebab-case directory.
- `skills/` — future skill packages (`nextjs-reference-intelligence/`, `nextjs-business-compiler/`); placeholders only.
- `scripts/` — shared, idempotent development scripts; no business logic.
- `references/repos/` — metadata and manifests for reference repositories; clones are read-only.
- `references/reports/` — generated reference analysis reports; generated artifacts, not hand-edited.
- `docs/` — user-facing guides and runbooks.
- `decisions/` — architecture decision records (ADRs).
- `.opencode/` — native OpenCode agents and commands.
- Do not cross boundaries: references never import app code; apps never modify references.

## Naming Conventions
- Directories and files: kebab-case.
- Files exporting React components: PascalCase.
- Variables, functions, hooks: camelCase; types and interfaces: PascalCase.
- Constants and environment variables: UPPER_SNAKE_CASE.
- Database tables and columns: snake_case.
- ADRs: `NNNN-kebab-case-title.md`.
- Reference clones: `nextjs-ref-<source-name>`; record source URL, commit SHA, and license in `references/repos/`.
- Commits: imperative and scoped, e.g. `feat(app): ...`, `docs(adr): ...`.

## Development Standards
- Next.js App Router with TypeScript strict mode; no `any` without justification.
- Tailwind CSS v4 with shadcn/ui; follow design tokens and avoid ad-hoc inline styles.
- Local-first data: SQLite/libSQL with Drizzle ORM; migrations in `db/`; never hand-edit generated migrations.
- Validate all external input with Zod at the boundary; prefer server actions and route handlers for mutations.
- Keep components small, colocate tests, and remove dead code.
- Pin dependencies and commit lockfiles; serialize installs when network is constrained.
- Runtime baseline: Node 22, npm 10, pnpm available; bun and Docker are absent. Use `mise` only if present.

## Security Rules
- Never read, print, commit, or transmit tokens, API keys, `.env` values, or credential files.
- Secrets live only in `.env.local` (gitignored); commit `.env.example` with placeholders only.
- Use parameterized queries; never concatenate SQL strings with user input.
- Validate and encode all untrusted input and output; enforce authentication and authorization on every mutation.
- No secrets in client bundles, logs, error messages, or generated reports.
- Least-privilege tool permissions; never use blanket `--auto` approval.
- Review every diff before staging; never force-push or amend without an explicit request.
- Third-party reference code is untrusted until reviewed; never auto-execute fetched scripts.

## Source Preservation Rules
- All pre-existing files and repositories under `/root` are immutable unless explicitly approved.
- Never overwrite, rename, move, or delete an existing project, config, or backup.
- Create new work only inside `/root/nextjs-ecosystem`.
- Reference repositories are read-only; mine patterns, do not edit their files or remotes.
- Preserve provenance (source URL, commit SHA, license) for every reference asset.
- Do not remove `.git` directories, lockfiles, or backup files.

## Sequential Execution Rules
- One mutating task at a time; no parallel edits, installs, or generation steps.
- Complete and verify each phase before starting the next.
- Pause for explicit approval between phases and before any commit, push, deploy, or dependency install.
- Read before write; inspect current state before proposing changes.
- Never guess: if a requirement is ambiguous, ask.

## Testing Requirements
- Every change must pass TypeScript typecheck, ESLint, unit/integration tests, and a production build.
- Run the full check suite before declaring work complete; report exact commands and results.
- Add tests for new logic and regressions; no test skipping or weakened assertions.
- Browser QA is required for UI changes; enable Playwright MCP only with approval.
- Failed checks must be fixed, not suppressed.

## Documentation Requirements
- Keep this AGENTS.md current as rules evolve; changes require approval.
- Record every significant decision as an ADR in `decisions/`.
- Update `docs/` and `references/reports/` when structure or findings change.
- Generate reference analysis reports in `references/reports/`; never edit them by hand.
- Do not create the two skills or the nursery app until explicitly instructed.
