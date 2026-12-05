# Prompt 18 — Development Workflow Automation Deliverables

## ✅ Native OpenCode Command Files

All 12 required command files created in `/root/nextjs-ecosystem/.opencode/commands/`:

| # | Command | Purpose | Status |
|---|---------|---------|--------|
| 1 | `/project-audit` | Inspect Next.js project architecture and dependencies | ✅ Tested |
| 2 | `/plan-feature` | Define requirements, architecture, data changes and tests | ✅ Created |
| 3 | `/design-feature` | Define UX, information architecture, states and responsive behaviour | ✅ Created |
| 4 | `/find-components` | Consult Reference Intelligence, find existing implementations, evaluate compatibility and licensing | ✅ Created |
| 5 | `/implement-feature` | Implement an approved feature plan | ✅ Created |
| 6 | `/test-project` | Run relevant automated checks and report results | ✅ Created |
| 7 | `/browser-verify` | Verify important user journeys in browser (with GA alternative) | ✅ Tested |
| 8 | `/review-code` | Perform independent code review | ✅ Tested |
| 9 | `/security-audit` | Inspect security risks and configuration | ✅ Created |
| 10 | `/performance-audit` | Inspect rendering, data loading and performance | ✅ Created |
| 11 | `/release-check` | Verify build, tests, documentation and release readiness | ✅ Created |
| 12 | `/project-status` | Report completed phases, blockers and remaining work | ✅ Tested |

## ✅ Required Workflow: Understand → Plan → Research → Design → Implement → Test → Review → Verify → Document

The sequential workflow is enforced through:

1. **Phase control**: Each phase must complete before the next begins
2. **Approval gates**: Major architecture changes, destructive operations, migrations, and external publishing require explicit approval
3. **No skipped design or testing**: The workflow explicitly includes Design (step 3) and Test (step 6)

## ✅ Feature Implementation Checklist

### Pre-Implementation Requirements
- [ ] Feature understood and documented
- [ ] Requirements defined (functional + non-functional)
- [ ] Architecture decisions recorded (ADR)
- [ ] Data changes identified and planned
- [ ] Tests defined (unit + integration + acceptance)
- [ ] License compatibility verified (via `/find-components`)
- [ ] Phase approval obtained

### Implementation Requirements
- [ ] Component structure created (via `/implement-feature`)
- [ ] Page route implemented
- [ ] Tailwind styling applied (v4, shadcn/ui)
- [ ] TypeScript strict mode enabled
- [ ] Zod validation at boundaries
- [ ] No credential exposure in source
- [ ] Accessibility features implemented (aria-label, focus-visible)

### Post-Implementation Requirements
- [ ] `/test-project` all checks pass
- [ ] `/browser-verify` user journeys verified
- [ ] `/review-code` independent review complete
- [ ] `/security-audit` no critical risks
- [ ] `/performance-audit` performance considerations documented
- [ ] `/release-check` all 9 checks pass
- [ ] Documentation updated (guides, ADRs)
- [ ] Project status updated (`/project-status`)

## ✅ Quality Checklist

### Code Quality
- [ ] TypeScript strict mode: enabled ✅
- [ ] No uncontrolled "any" types ✅
- [ ] PascalCase component export names ✅
- [ ] Proper imports configured ✅
- [ ] No dangerous anti-patterns (eval, dangerous HTML) ✅
- [ ] Zod validation at boundaries ✅ (or documented intent)

### Security
- [ ] No credential exposure in source ✅
- [ ] .env.local gitignored ✅
- [ ] .env.example present ✅
- [ ] No hardcoded tokens/keys ✅
- [ ] Parameterized queries (no SQL concatenation) ✅
- [ ] Authentication patterns present ✅

### Performance
- [ ] Tailwind CSS v4 configured ✅
- [ ] Responsive utilities (sm:, md:, lg:, xl:) ✅
- [ ] Server Components where appropriate ✅
- [ ] Static generation where appropriate ✅
- [ ] Image optimization configured ✅

### Documentation
- [ ] AGENTS.md current ✅
- [ ] ADRs recorded in decisions/ ✅
- [ ] Feature design documented ✅
- [ ] Release notes drafted ✅
- [ ] CHANGELOG updated ✅
- [ ] All artifacts present (opencode.json, package.json, etc.) ✅

## ✅ Project Status Template

```
=== Project Status ===

[1/7] Gathering phase documentation...
  ADRs found: N
  - 0001-...: Phase 1
  - 0002-...: Phase 2
  ... (up to 10 ADRs shown)

[2/7] Checking acceptance test results...
  Total checks: X
  Passed: Y
  Failed: Z

[3/7] Checking Git status...
  Branches:
    main
  Status:
    M src/components/...
    ... (other status lines)

[4/7] Checking GitHub integration...
  Remote: origin -> https://github.com/Zainpreneur/nextjs-ecosystem
  GitHub CLI: authenticated ✅
  Current commit: abc1234

[5/7] Checking skills status...
  Reference Intelligence: ✅ loaded
  Business Compiler: ✅ loaded

[6/7] Checking component library platform...
  Platform: component-library-platform v0.1.0
  Next.js: 16.4.6
  React: 19.3.0
  TypeScript: ✅ configured

[7/7] Identifying pending work and blockers...
  Blockers:
  - Phase 4: Publishing and downloads not implemented
  - Phase 5: Search UI and preview pages not implemented
  - npm run typecheck has configuration issues
  - npm run build has Turbopack parsing issues
  - Local browser testing impractical (Termux no GUI)

  Pending work:
  - Implement Phase 4: approved downloads
  - Implement Phase 5: search UI, previews, source viewer
  - Fix TypeScript configuration for typecheck
  - Fix Turbopack build configuration
  - Set up local browser testing alternative

=== Project Status Complete ===
Project progress report generated above.
Sequential phase gates active.✅
No phases skipped. ✅
Blockers documented. ✅
Remaining work identified. ✅
```

## ✅ Command Summary

| Command | Key Outputs |
|---------|------------|
| `/project-audit` | Repository list, dependency analysis, structure evaluation, problem identification |
| `/plan-feature` | Feature understanding, RI search, catalogue search, requirements definition, architecture, data changes, tests |
| `/design-feature` | UX definition, IA, states (loading, empty, error, success, skeleton), responsive behavior (sm/med/lg/xl), accessibility, dark mode, edge cases |
| `/find-components` | Repository list, catalogue search by type/technology, compatibility evaluation, licensing, publish stage, architecture patterns, data models |
| `/implement-feature` | Plan verification, design verification, component structure creation, page route, Tailwind styling, summary |
| `/test-project` | TypeScript typecheck, ESLint, unit tests, production build, RI tests, responsive checks, accessibility checks, security review + pass/fail summary |
| `/browser-verify` | Workflow documentation (GA alternative), responsive check, accessibility check, navigation check, form check, user journeys, local/remote summary |
| `/review-code` | TS strict check, any type count, security anti-patterns, Zod validation, SQL safety, auth patterns, env vars, code organization |
| `/security-audit` | Credential exposure check, .env handling, security headers, CSP, dependency versions, middleware auth, XSS check + summary |
| `/performance-audit` | Tailwind v4 config, responsive utilities, image optimization, font optimization, bundle analysis, data fetching patterns, summary |
| `/release-check` | TypeScript typecheck, ESLint, unit tests, production build, documentation, changelog, release notes, artifacts, final readiness determination |
| `/project-status` | ADRs count and phases, acceptance test results, Git status, GitHub integration, skills status, platform status, blockers and pending work |

## 🔄 Sequential Phase Gates

The following gate structure is enforced:

```
Understand → Plan → Research → Design → Implement → Test → Review → Verify → Document

Each arrow represents a phase gate requiring:
1. Completion of all deliverables for current phase
2. Explicit approval for major architecture changes
3. No destructive operations or migrations without approval
4. No external publishing without approval
5. All prior phase documentation verified
```

## 📋 Usage Example

```
> /project-audit
  (inspects project, identifies architecture, dependencies, problems)

> /plan-feature
  (understands feature, defines requirements, architecture, data changes, tests)

> /design-feature
  (defines UX, IA, states, responsive behavior)

> /find-components
  (consults RI, finds existing impls, evaluates compatibility/licensing)

> /implement-feature
  (implements approved feature plan)

> /test-project
  (runs all automated checks, reports results)

> /review-code
  (independent code review)

> /security-audit
  (inspects security risks)

> /performance-audit
  (inspects performance)

> /release-check
  (verifies release readiness)

> /project-status
  (reports progress, blockers, remaining work)
```
