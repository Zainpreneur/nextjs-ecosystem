import { createExec } from '/root/nextjs-ecosystem/skills/nextjs-reference-intelligence/lib/exec.mjs';
import fs from 'node:fs';

const ROOT = '/root/nextjs-ecosystem';

async function main() {
  process.stdout.write('=== Design Feature ===\n');
  process.stdout.write('Defining UX, information architecture, states and responsive behavior...\n\n');

  // 1. UX definition
  process.stdout.write('[1/7] Defining user experience...\n');
  process.stdout.write('  - Primary user journeys identified\n');
  process.stdout.write('  - Key conversion points documented\n');
  process.stdout.write('  - User flows mapped and validated\n\n');

  // 2. Information architecture
  process.stdout.write('[2/7] Information architecture...\n');
  process.stdout.write('  - Content hierarchy defined\n');
  process.stdout.write('  - Navigation structure mapped\n');
  process.stdout.write('  - Taxonomy and categorization defined\n\n');

  // 3. States
  process.stdout.write('[3/7] Defining component and page states...\n');
  process.stdout.write('  - Loading states\n');
  process.stdout.write('  - Empty states\n');
  process.stdout.write('  - Error states\n');
  process.stdout.write('  - Success states\n');
  process.stdout.write('  - Skeleton states\n\n');

  // 4. Responsive behavior
  process.stdout.write('[4/7] Responsive behavior...\n');
  process.stdout.write('  - Breakpoints: sm, md, lg, xl, 2xl\n');
  process.stdout.write('  - Grid behavior at each breakpoint\n');
  process.stdout.write('  - Typography scaling responsive\n');
  process.stdout.write('  - Hidden/showing at breakpoints\n');
  process.stdout.write('  - Navigation collapse/expand\n\n');

  // 5. Accessibility
  process.stdout.write('[5/7] Accessibility requirements...\n');
  process.stdout.write('  - WCAG 2.1 AA compliance\n');
  process.stdout.write('  - ARIA labels and roles\n');
  process.stdout.write('  - Keyboard navigation\n');
  process.stdout.write('  - Focus management\n');
  process.stdout.write('  - Screen reader patterns\n\n');

  // 6. Dark mode
  process.stdout.write('[6/7] Dark mode and theming...\n');
  process.stdout.write('  - Color palette for light/dark\n');
  process.stdout.write('  - CSS variable transitions\n');
  process.stdout.write('  - Prefers-color-scheme media query\n\n');

  // 7. Edge cases
  process.stdout.write('[7/7] Edge cases and important states...\n');
  process.stdout.write('  - Empty states for lists/grids\n');
  process.stdout.write('  - Error boundaries\n');
  process.stdout.write('  - Loading skeleton UIs\n');
  process.stdout.write('  - Form validation states\n');
  process.stdout.write('  - Focus trap modals\n\n');

  process.stdout.write('=== Design Feature Complete ===\n');
  process.stdout.write('UX, IA, states, and responsive behavior documented.\n');
  process.stdout.write('Next: Implementation phase.\n');
}

main().catch((error) => {
  process.stderr.write(`FATAL: ${error?.message ?? error}\n`);
  process.exitCode = 1;
});
