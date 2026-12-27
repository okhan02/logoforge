# AGENTS.md — Master AI Operating Rules for LogoForge

> **MANDATORY FIRST READ:** Every AI agent MUST read [`PROJECT_INSTRUCTIONS.md`](PROJECT_INSTRUCTIONS.md) in full before planning, writing code, or running any commands. Do not skip sections.

Welcome to **LogoForge** (`E:\logoforge\main`). Every AI agent working in this repository or any of its Git worktrees (`E:\logoforge\desktop`, `E:\logoforge\website`) MUST read and follow these rules without exception.

---

## 1. Mandatory Session Startup Checklist
Before writing any code, creating files, or running modifying commands:
1. Read `PROJECT_INSTRUCTIONS.md` in full to confirm project identity, tech stack, product specs, and cycle rules.
2. Read `PROGRESS.md` to see the current active version, recent work, and any open blockers.
3. Read `ROADMAP.md` to confirm the exact scope of the active milestone.
4. Read the relevant playbook(s) inside `guides/` (see Section 6 below).
5. Inspect existing files in the target directory before proposing or making changes.

---

## 2. Non-Negotiable Rules

### Strict Approval Gate
- **NEVER** run `git commit`, `git push`, `git merge`, delete files, or publish releases/announcements without first presenting a **plain-English summary** of what was changed/built and receiving explicit Owner approval (`"Approved"` or `"Yes"`).
- When in doubt, stop and ask the Owner.

### Zero Hallucination Policy
- **NEVER** invent package names, APIs, CLI flags, file paths, or test results.
- Always inspect existing files and verify documentation/commands directly before claiming success.
- Only report tests, builds, or checks as passing if you ran them after your final edit and observed them pass.

### 100% Free & Open-Source Only
- **NEVER** use paid APIs, paid SaaS services, paid fonts, or closed-source/proprietary plugins.
- Only use free, open-source licenses: **MIT**, **Apache-2.0**, **BSD**, or **SIL OFL** (for fonts).
- All generated logo code and exports must work **100% offline** with zero external runtime dependencies or tracking.

### Plain-English Communication
- The Owner has zero coding background and a $0 budget.
- Always explain:
  1. What was built or changed (in simple, non-technical language),
  2. How to test or preview it, and
  3. What comes next.

### Memory Discipline
- Update `PROGRESS.md` and check off completed items in `ROADMAP.md` after every approved milestone.
- Keep entries concise, accurate, and dated.

### Repeated Work Becomes a Guide
- Whenever an implementation task or workflow is repeated, create a dedicated guide inside `guides/` following `guides/HOW_TO_CREATE_NEW_GUIDES.md` and link it in Section 6 of this file.

### Clean & Commented Code
- Every module and non-obvious function MUST have clear comments explaining **what** it does and **why**, so any future agent can fix or upgrade it safely.

---

## 3. Command & Safety Boundaries

### Allowed Commands
- `git`, `gh`
- `node`, `npm`, `pnpm`
- `cargo`, `rustc`
- Project linters, formatters, typecheckers, and test runners

### Forbidden Without Explicit Owner Confirmation
- `git push --force` (or `--force-with-lease`)
- `rm -rf` outside build caches (`node_modules`, `dist`, `build`, `target`)
- Modifying or deleting files outside `E:\logoforge`
- Installing paid software or adding paid/closed-source dependencies

---

## 4. Repository & Worktree Layout
- `E:\logoforge\main` (`main` branch) — Governance, `guides/`, shared `packages/logo-engine`, and release coordination.
- `E:\logoforge\desktop` (`desktop` branch) — Tauri v2 + React + TypeScript + Tailwind Desktop App.
- `E:\logoforge\website` (`website` branch) — Astro + Tailwind public website and release announcements on GitHub Pages.
- `E:\logoforge\mobile` (`mobile` branch, *planned / not created yet*) — Isolated Tauri v2 Mobile (Android/iOS) expansion sharing `@logoforge/logo-engine`.

---

## 5. Security & Privacy Rules
- Never commit `.env*` files, API keys, tokens, credentials, or private scratchpads (`_private/`).
- All generated SVG, HTML, CSS, and JS outputs must be sanitized against XSS and unsafe script injection (see `SECURITY.md` and `guides/SECURITY_AND_PATCHES.md`).
- Never leak unpublished private plans or internal notes to public-facing website pages or release notes.

---

## 6. Linked Playbooks (`guides/`)
- [Git Workflow & Worktrees](guides/GIT_WORKFLOW_AND_WORKTREES.md) — Branching and worktree rules across `main`, `desktop`, and `website`.
- [Logo Engine Specification](guides/LOGO_ENGINE_SPEC.md) — Full spec for logo types, styles, typography, color engine, animations, exports, and offline code.
- [Adding Logo Styles & Icons](guides/ADDING_LOGO_STYLES_AND_ICONS.md) — Playbook for extending vector icons, pixel icons, and rendering styles.
- [Animation & Offline Code Export](guides/ANIMATION_AND_CODE_EXPORT.md) — Playbook for Pure-CSS SVG animations, 3D Voxel animations, and offline code exporters.
- [Deliverables & Brand Kit Exporter](guides/DELIVERABLES_AND_BRAND_KIT.md) — Playbook for Vector PDF/EPS, Raster/Favicon.ico, App/Social UI assets, Brand Style Guide, and ZIP bundler.
- [UI/UX Design System](guides/UI_UX_DESIGN_SYSTEM.md) — Dark-navy studio UI standards, preview stage controls, and accessibility rules.
- [Desktop App Development](guides/DESKTOP_APP_DEVELOPMENT.md) — Running, testing, and extending `apps/desktop` safely.
- [Website Development](guides/WEBSITE_DEVELOPMENT.md) — Running, testing, and publishing `apps/website` and announcements safely.
- [Mobile App Development](guides/MOBILE_APP_DEVELOPMENT.md) — Planning, isolating, and verifying the future Tauri v2 Mobile expansion.
- [Security & Patches](guides/SECURITY_AND_PATCHES.md) — Sanitization, dependency audits, Tauri sandbox rules, and patch checklist.
- [CI/CD, Security Scanning & Desktop Releases](guides/CICD_AND_RELEASES.md) — GitHub Actions CI, Pages deployment, Dependabot, CodeQL, Draft Releases, and `SHA256SUMS.txt`.
- [Announcements & Releases](guides/ANNOUNCEMENTS_AND_RELEASES.md) — How approved updates and security patches are published on the website.
- [How to Create New Guides](guides/HOW_TO_CREATE_NEW_GUIDES.md) — Standard template for adding new playbooks.
