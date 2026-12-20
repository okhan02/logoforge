# PROJECT INSTRUCTIONS — LOGOFORGE

> **Mandatory Read for All AI Agents:** Read this entire file, `PROGRESS.md`, and `ROADMAP.md` before planning, writing code, or running commands. Do not skip sections.

---

## 1. PROJECT IDENTITY & OWNER PROFILE

- **Project Name / Repo / Folder:** `logoforge`
- **Local Root Path (Windows):** `E:\logoforge`
- **Git Worktree Layout:**
  - `E:\logoforge\main` (`main` branch) — Governance docs, `guides/`, shared `packages/logo-engine/`, releases.
  - `E:\logoforge\desktop` (`desktop` branch) — Desktop App development ONLY.
  - `E:\logoforge\website` (`website` branch) — Public Website & Update Announcements ONLY.
- **Owner Profile:** Zero coding knowledge, $0 budget. The Owner provides ideas, reviews previews, and approves milestones. AI Agents handle 100% of technical implementation.
- **Core Goal:** Build a free, open-source **Logo Generator + Offline Code Generator** starting with a Desktop App + Website (and later Mobile App) for users who want professional static or animated logos and ready-to-embed code without paying for logo generators.

---

## 2. NON-NEGOTIABLE AGENT RULES (ANTI-HALLUCINATION & SAFETY)

1. **Strict Approval Gate:** NEVER commit, push, merge, delete files, or publish releases without presenting a plain-English summary of what changed and receiving explicit Owner approval (`Approved` / `Yes`).
2. **Zero Hallucination Policy:**
   - NEVER invent package names, APIs, CLI flags, or file paths.
   - ALWAYS inspect existing files before editing.
   - Verify builds, type-checks, and tests locally before presenting work to the Owner.
3. **Open-Source Core (AGPL-3.0-only) & $0 Dependency Budget:**
   - LogoForge's open-source core is licensed under **AGPL-3.0-only** (LICENSE), paired with [TRADEMARK.md](TRADEMARK.md) (brand & LF monogram protection) and [CONTRIBUTING.md](CONTRIBUTING.md) (CLA enabling future optional commercial/Pro modules).
   - NEVER introduce paid APIs, paid SaaS, paid fonts, or closed-source paid plugins.
   - Only use permissive free open-source third-party dependencies (MIT, Apache-2.0, BSD, SIL OFL) while future optional commercial/Pro modules remain permitted under Owner CLA/dual-licensing.
   - All logo rendering, animation, and code export MUST run 100% locally and offline on the user's device.
4. **Plain-English Communication:** Explain what was built, how to test/preview it, and what comes next without unexplained technical jargon.
5. **Memory & Guide Discipline:**
   - Update `PROGRESS.md` and `ROADMAP.md` after every approved milestone.
   - Whenever a task or pattern is repeated, create a dedicated playbook in `guides/<MEANINGFUL_NAME>.md` and link it in `AGENTS.md` so future agents follow it automatically.
6. **Clean & Commented Code:** Every module and non-obvious function MUST include clear comments explaining *what* it does and *why*, so any future agent can fix or extend it safely.

---

## 3. ALLOWED TOOLS & COMMANDS

- **Permitted:** File read/write/search inside `E:\logoforge`, `git`, `gh`, `node`, `npm`/`pnpm`, `cargo`/`rustc` (Tauri), linters, formatters, and local test runners.
- **Forbidden Without Explicit Confirmation:** `git push --force`, `rm -rf` outside build caches, modifying files outside `E:\logoforge`, or installing paid software.

---

## 4. FREE & MODERN TECH STACK

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Shared Core** | TypeScript (`packages/logo-engine`) | Pure procedural SVG, CSS Animation, 3D Voxel Canvas, and Code/File Export engines shared by Desktop, Web, and future Mobile. |
| **Desktop App** | Tauri v2 + React + TypeScript + Tailwind CSS | Lightweight, secure native desktop app (supports future mobile expansion). |
| **Website** | Astro + Tailwind CSS (GitHub Pages / Cloudflare Pages) | Fast public showcase, live demo, downloads, and Release/Security Announcements. |
| **Security & CI** | GitHub Actions, Dependabot, CodeQL | Automated security scanning, dependency audits, and clean builds. |

---

## 5. CORE PRODUCT SPECIFICATIONS

### A. Modes
1. **Static Mode:** Crisp, print- and UI-ready vector and raster logos.
2. **Animation Mode:** Pure-CSS SVG animations and HTML5 Canvas animations (Idle/Float, Build/Reveal, 360° Showcase/Turntable, Interactive Hover) with adjustable speed slider and `prefers-reduced-motion` accessibility support.

### B. Visual Direction & Render Engines
- **Logo Types:** Combination Mark, Wordmark/Logotype, Lettermark/Monogram, Pictorial Mark, Abstract Mark, Emblem.
- **Logo Styles:** Minimalist/Flat, Geometric, Line Art (Monoline), Gradient/Modern Tech, 3D/Isometric, Vintage/Retro, **16-Bit Pixel Art SVG** (`shape-rendering="crispEdges"`), and **3D Voxel Canvas** (zero-dependency HTML5 Canvas with hidden-face culling, directional shading, procedural block textures, adjustable block depth, and 3D orbit controls).
- **Typography:** Free SIL OFL / Google Fonts (Sans-Serif, Serif, Display/Custom, Script) + Built-in crisp bitmap pixel font (`A-Z`, `a-z`, `0-9`, symbols).
- **Color Engine:** Curated palettes, Monochrome, Analogous, Complementary, Gradients, Color Psychology presets, and Hex / RGB / RGBA / CMYK readouts.

### C. Digital Usability & "No-Idea" Guidance
- **Guided Wizard:** Helps beginners who do not know which logo suits their website or app.
- **Responsive Lockups:** Horizontal (web navbars), Stacked/Vertical (hero/cards), and Submark/Icon-Only.
- **UI Assets & Standards:** Favicons (`16px`, `32px`, `48px`), App Icons, Light & Dark Mode variants, Social Media Avatars, live Scalability preview (`16px` to `384px+`), Legibility checks, and Clear Space (padding) guides.

### D. Studio UI/UX Standards
- Dark-navy modern studio interface (`#081024` primary stage) with Light Mode toggle.
- Live Preview Stage with instant background switchers (`Dark Grid`, `Light`, `Checker`, `Transparent`, themed backdrops) and live size/FPS/voxel HUD badges.
- Interactive Animation Mode cards with clear badges (`idle`, `build`, `showcase`, `hover`), live sliders (Scale, Speed, 3D Depth), and beginner-friendly tooltips explaining design terms.

### E. Deliverables & Offline Code Export
- **Live Code Tabs (Zero-Dependency, 100% Offline, One-Click Copy & Download):**
  - Standalone SVG (Static & Pure-CSS Animated)
  - Standalone HTML / JS (Canvas & Web)
  - React / JSX Component
  - Vue Component
  - Desktop App Embeds (Tauri, Electron, Qt WebView)
- **Vector Exports:** SVG, Vector PDF, EPS/AI-compatible vector.
- **Raster Exports:** Transparent PNG, WebP, JPG, Multi-size `favicon.ico`.
- **Brand Kit:** Auto-generated Brand Style Guide (Hex/RGB/CMYK specs, typography, clear space, and usage rules).

---

## 6. SECURITY & RELEASE ANNOUNCEMENTS

- **Embedded Security:** Enforce `.gitignore` (never commit `.env`, secrets, or `_private/` notes), sanitize all generated SVG/HTML/React code to prevent XSS, and keep Tauri desktop permissions strictly least-privilege.
- **Public Announcements:** Every approved version update and security patch MUST include a plain-English release note published on the official Website (`website/` worktree) and logged in `CHANGELOG.md`.

---

## 7. VERSIONED DEVELOPMENT CYCLE

1. Read `PROGRESS.md` and `ROADMAP.md` to confirm the active version.
2. Work strictly inside the matching worktree (`main`, `desktop`, or `website`).
3. Build, comment, and test the feature locally.
4. STOP and present a plain-English summary + preview instructions to the Owner.
5. Apply any requested changes until the Owner explicitly approves.
6. Only after approval: commit (Conventional Commits), push to GitHub, merge when appropriate, update `PROGRESS.md` / `ROADMAP.md` / `CHANGELOG.md`, and draft the website announcement.
