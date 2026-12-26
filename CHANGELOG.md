# Changelog

All notable changes to **LogoForge** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.7.0] — 2026-12-26

### Added
- **Automated CI/CD, Website Deployment & Desktop Installers (SHA-pinned, least-privilege `permissions: {}`):**
  - `.github/workflows/ci.yml`: Runs `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, and `npm audit --omit=dev --audit-level=high` on Node 24 for pushes and PRs on `main`, `desktop`, and `website`.
  - `.github/workflows/deploy-website.yml`: Builds `@logoforge/logo-engine` and `@logoforge/website` (`apps/website/dist/`) and deploys to GitHub Pages.
  - `.github/workflows/codeql.yml`: Weekly + push/PR CodeQL analysis (`javascript-typescript`, `security-extended`).
  - `.github/workflows/release-desktop.yml`: Builds native installers across `windows-latest` (`.exe`/`.msi`), `macos-latest` (Universal `.dmg`), and `ubuntu-22.04` (`.AppImage`/`.deb`), generates `SHA256SUMS.txt` from the exact uploaded assets, and attaches them to a **Draft GitHub Release** (never auto-published).
  - `.github/dependabot.yml`: Weekly grouped updates for `npm`, `github-actions`, and `cargo` (`/apps/desktop/src-tauri`).
- **Tauri v2 Desktop Bundle Readiness:**
  - Generated `apps/desktop/src-tauri/icons/` from the official LogoForge LF monogram (`apps/desktop/src/assets/logo-dark.png`).
  - Enabled `bundle.active: true` (`msi`, `nsis`, `dmg`, `deb`, `appimage`), monorepo `beforeBuildCommand`, `AGPL-3.0-only` license metadata, `Cargo.lock`, and `@tauri-apps/cli` + `tauri` script in `apps/desktop/package.json`.
- **Guides & Documentation:** Added `guides/CICD_AND_RELEASES.md` (linked in `AGENTS.md` and `.agent/rules/AGENTS.md`) and updated `guides/SECURITY_AND_PATCHES.md`.

### Changed
- Bumped workspace versions (`@logoforge/logo-engine`, `@logoforge/desktop`, `@logoforge/website`) and Tauri config/`Cargo.toml` to `0.7.0`.
- Moved `astro` from `dependencies` to `devDependencies` in `apps/website/package.json` (static build-time tool) so `npm audit --omit=dev --audit-level=high` passes cleanly with 0 runtime vulnerabilities.

### Security
- Hardened `packages/logo-engine/src/security/sanitizer.ts` (reserved Windows device filenames `CON`/`PRN`/`AUX`/`NUL`/`COM1`–`COM9`/`LPT1`–`LPT9`, iterative nested-tag stripping, `vbscript:`/`data:text/html`/`<iframe>`/`<embed>`/`<object>` blocking, `escapeJsComment()`).
- Hardened `packages/logo-engine/src/exporters/code-exporters.ts` (escaped JSDoc comments, `host.replaceChildren()` instead of `innerHTML`, escaped Python triple-quotes/backslashes in Qt WebView embeds, defense-in-depth SVG safety check).
- Added `apps/desktop/src/components/SafeSvg.tsx` (`DOMParser` + `document.importNode` + `assertSafeSvgOutput`) and replaced all 11 `dangerouslySetInnerHTML` usages across `apps/desktop/src/components/`.
- Expanded XSS/sanitization regression tests (`packages/logo-engine/tests/sanitizer.test.ts`, `exporters.test.ts`).

## [0.6.0] — 2026-12-21

### Added
- **Official Astro + Tailwind CSS v4 Website (`apps/website/`, `@logoforge/website`):**
  - Configured static GitHub Pages output (`https://okhan02.github.io/logoforge/`) with clean `withBase()` path routing and `.nojekyll`.
  - Applied the unified **12-color brand identity** (`#020408` Dark Mode default + `#F5F8FC`/`#FFFFFF`/`#E5E7EB` Light Mode toggle, Cyan → Violet → Coral-Orange accents), self-hosted SIL OFL **Poppins** (`@fontsource/poppins`), and the exact shared 3D folded **LF monogram** (`logo-dark.png` / `logo-light.png`) with `LogoForge` gradient wordmark and italic `Create. Animate. Export.` lockup.
  - Built the **Interactive Live Logo Demo** powered directly by `@logoforge/logo-engine` in the browser — supporting custom brand text, all 11 visual styles (including `16-Bit Pixel` and transparent-canvas `3D Voxel` with orbit controls), Static vs. Animation modes, Dark/Light stage variants, and live offline embed code tabs (`SVG`, `HTML/JS`, `React`, `Vue`).
  - Built the **Downloads & Getting Started** page with honest local Desktop Studio setup instructions (`npm run dev:desktop`) and a transparent `v0.7.0` native installer roadmap.
  - Built the **Release & Security Patch Announcements** feed (`src/content/announcements/`) seeded with plain-English posts from `v0.1.0` through `v0.6.0` and category filtering (`All Updates`, `Releases`, `Security Fixes`).
  - Enabled smooth **Astro View Transitions** (`<ClientRouter />`) with `scrollbar-gutter: stable`, persistent Dark/Light theme across swaps, and `astro:page-load` listener re-binding.
- **Open-Source Core (`AGPL-3.0-only`), Trademark Policy & CLA:**
  - Replaced `LICENSE` with the complete, unabridged **GNU Affero General Public License v3.0 (`AGPL-3.0-only`)**.
  - Added `TRADEMARK.md` protecting the `LogoForge` name, `Create. Animate. Export.` tagline, and LF monogram.
  - Added `CONTRIBUTING.md` with open-source contribution guidelines and a Contributor License Agreement (CLA).
  - Updated `package.json` files, `README.md`, `PROJECT_INSTRUCTIONS.md`, and website copy to reflect `AGPL-3.0-only`.
- Added `guides/WEBSITE_DEVELOPMENT.md` (linked in `AGENTS.md` and `.agent/rules/AGENTS.md`) and Vitest website suites (`tests/announcements.test.ts`, `tests/demo-helpers.test.ts`).

## [0.5.0] — 2026-12-14

### Added
- **Complete Deliverables & Brand Kit Exporter (`packages/logo-engine/src/deliverables/` & `ExportBrandKitModal.tsx`):**
  - Pure-TS Vector exporters (`vector-exporters.ts`): clean Static SVG (`.svg`), `%PDF-1.4` Vector PDF (`.pdf`) with exact UTF-8 byte `xref` offsets, and `%!PS-Adobe-3.0 EPSF-3.0` EPS (`.eps`), with automatic 16-Bit Pixel SVG geometry fallback when `voxel-3d` is active.
  - Raster & Favicon exporters (`raster-exporters.ts`): transparent PNG, WebP, JPG, and multi-size `favicon.ico` (`16px`/`32px`/`48px` PNG-in-ICO) using straight upright `STRAIGHT_VOXEL_CAMERA` (`yaw: 0, pitch: 0`) for 3D Voxel rasters.
  - App & Social UI Assets (`ui-assets.ts`): iOS, Android, Desktop app icons and Social Media avatars with Light/Dark variant support.
  - Offline Brand Style Guide (`brand-guide.ts`): self-contained `brand-style-guide.html` with inline SVG swatches, Hex/RGB/RGBA/CMYK readouts, WCAG contrast badges, typography specimens, and `@media print` dark stages.
  - 1-Click Brand Kit ZIP (`zip-builder.ts`): zero-dependency CRC32 ZIP archive bundler (`buildBrandKitZip`).
- **2026 Trend-Driven Visual Styles, Presets, Fonts & Symbols:**
  - 3 new visual styles (`atmospheric`, `neo-brutalist`, `stamp-seal`) compatible with Static Mode, all 4 Animation Modes, Light/Dark variants, and all vector/raster/code exports.
  - 5 WCAG-checked 2026 Color Presets (`Transformative Teal`, `Cloud Dancer Minimal`, `Warm Earth & Clay`, `Electric Botanical`, `Atmospheric Lilac`).
  - 4 free SIL OFL 1.1 font stacks (`Editorial High-Contrast Serif`, `Friendly Rounded Sans`, `Utilitarian Mono`, `Neo-Deco Display`).
  - 4 new unified symbols (`Compass Rose`, `Orbit Planet`, `Pulse Wave`, `Alpine Ridge`) with matched Vector and 16×16 Pixel/Voxel silhouettes.
- **Embedded Live Demo Website Preview (`WebsitePreviewModal.tsx` & `websitePreviewHtml.ts`):**
  - 100% offline, CSP-safe sandboxed `<iframe srcDoc>` preview with `Desktop (100% / 1280px)`, `Tablet (768px)`, and `Mobile (375px)` viewports, `Dark Site` / `Light Site` toggle, simulated browser tab with live 16px favicon, and Static + Animated + 3D Voxel support.
- Added `guides/DELIVERABLES_AND_BRAND_KIT.md` (linked in `AGENTS.md`) and expanded Vitest test suite to 13 test files (62 tests passing).

### Fixed
- Wired `strokeWidth` (`1px`–`6px`) visibly across all 9 vector styles and wordmarks while keeping it disabled (`"Vector only"`) in `pixel-16bit` and `voxel-3d`.
- Removed end-bounce/overshoot on `build` (`Reveal / Build`) animation in both Pure-CSS SVG (`cubic-bezier(0.22, 1, 0.36, 1)`) and 3D Voxel (`scaleMult: 1`, cubic ease-out settling).
- Added geometric midpoint centering and smooth damped auto-recentering (`stepVoxelCameraRecenter`) on pointer release when 3D Voxel is dragged far off-angle.
- Fixed 3D Voxel rendering inside the zero-script sandboxed Website Preview iframe by feeding offscreen host canvas PNG frames to `<img>` slots, and fixed sticky navbar scrolling (`overflow-x: clip`).
- Added inline SVG data-URI favicon to `apps/desktop/index.html` (eliminating `/favicon.ico` 404), fixed Light Studio UI active pill contrast and bidirectional Stage theme sync, and resolved accessibility findings (`aria-label="Preview Scale"`, `<pre tabIndex={0}>`).

### Security
- Fixed React/JSX attribute quote escaping in `code-exporters.ts` (`aria-label={'...'}`) so quotes and XSS payloads inside brand names always emit valid, safe JSX.
- Verified zero external network URLs, zero `<script>` tags in generated HTML previews/guides, strict least-privilege Tauri v2 CSP (`connect-src 'none'`), and 0 production vulnerabilities (`npm audit --omit=dev`).

## [0.4.0] — 2026-12-10

### Added
- Extended `LogoConfig` with `AnimationConfig` (`enabled`, `mode`, `speed` `0.25x–2.5x`, `particles`, `loopBuild`) and added JS/JSON/filename sanitization helpers (`escapeJsString`, `serializeSafeJson`, `sanitizeFilename`).
- Added Pure-CSS SVG animation generator (`svg-css.ts`) across all 7 SVG styles (including 16-Bit Pixel Art SVG) and zero-dependency 3D Voxel Canvas animator (`voxel-animator.ts`) across `idle`, `build`, `showcase`, and `hover` modes with `prefers-reduced-motion` support.
- Added 5 zero-dependency, 100% offline code exporters (`code-exporters.ts`): Standalone SVG (`.svg`, with crisp 16-Bit Pixel SVG fallback for `voxel-3d`), Standalone HTML/JS (`.html`, `file://`-safe classic script), React/JSX (`.jsx`), Vue 3 SFC (`.vue`), and Desktop App Embeds (Tauri v2, Electron, Qt WebView).
- Upgraded Studio UI (`StudioHeader`, `AnimationPanel`, `CodeExporterDock`, `PreviewStage`, `VoxelViewport`, `UsabilityStrip`, `ControlPanel`) with Static/Animation Mode toggle, 4 Animation Mode cards, Speed slider, Replay Build, Auto-Loop Build, Pixel Sparkles, collapsible Code Exporter Dock with Wrap Lines / Copy Code / Download, themed scrollbars, and 3D Voxel Primary + Accent text parity.
- Added `guides/ANIMATION_AND_CODE_EXPORT.md` (linked in `AGENTS.md`) and expanded Vitest test suite (10 test files, 30 tests passing).

## [0.3.0] — 2026-12-10

### Added
- Configured npm workspaces (`apps/*`) and scaffolded `apps/desktop` (`@logoforge/desktop`) with Vite, React 19, TypeScript (strict), and Tailwind CSS v4.
- Added least-privilege Tauri v2 native shell configuration (`apps/desktop/src-tauri/`) with `core:default` capabilities and strict CSP headers.
- Built the Live Visual Studio UI (`StudioHeader`, `ControlPanel`, `PreviewStage`, `VoxelViewport`, `UsabilityStrip`, `Tooltip`) supporting all 6 Logo Types, all 8 Styles, interactive 3D Voxel orbit controls, `Dark Grid` / `Light` / `Checker` / `Transparent` stage switchers, `16px`–`380px` size presets, real-time 0–100 Usability Score, Light vs. Dark cards, and 16px Browser Tab Favicon preview.
- Built the 4-step Guided "No-Idea Wizard" (`NoIdeaWizard` + `wizardRecommendations.ts`) generating 3 tailored live-rendered designs.
- Added `guides/DESKTOP_APP_DEVELOPMENT.md` (linked in `AGENTS.md`) and Vitest unit tests (`apps/desktop/tests/wizard.test.ts`).

## [0.2.0] — 2026-12-08

### Added
- Created monorepo npm workspaces setup (`package.json`) and strict TypeScript package `@logoforge/logo-engine` (`packages/logo-engine`) with zero runtime dependencies.
- Added strict `LogoConfig` schema, `normalizeLogoConfig`, and SVG/XML XSS sanitizer (`escapeXmlText`, `sanitizeSvgId`, `sanitizeHexColor`, `sanitizeBrandText`, `assertSafeSvgOutput`).
- Added Color Engine with Hex/RGB/RGBA/HSL/CMYK conversions, WCAG 2.1 contrast checking, Monochrome/Analogous/Complementary/Gradient generators, and 10 curated Color Psychology & 16-Bit presets.
- Added free SIL OFL / MIT font catalog and built-in 5×7 bitmap pixel font (`A–Z`, `a–z`, `0–9`, common symbols).
- Added 12 scalable vector icons and 6 multi-tone 16×16 pixel icons.
- Added Vector & 16-Bit Pixel SVG renderers supporting all 6 Logo Types, 7 SVG Styles, 3 Responsive Lockups (`horizontal`, `stacked`, `icon-only`), Light/Dark variants, and Clear Space padding.
- Added zero-dependency 3D Voxel Mesh generator and HTML5 Canvas 2D renderer with depth `1–3`, 6-neighbor hidden-face culling, directional shading, procedural textures, and click-and-drag 3D orbit controls.
- Added Scalability & Legibility Analyzer (`analyzeLogoUsability`) for `16px`/`32px` favicon checks and WCAG contrast scoring.
- Added `guides/ADDING_LOGO_STYLES_AND_ICONS.md` (linked in `AGENTS.md`), Vitest unit test suite (6 files, 18 tests), and self-contained `file://`-safe visual preview (`packages/logo-engine/preview/index.html`).

## [0.1.0] — 2026-12-08

### Added
- Initialized local repository at `E:\logoforge\main` on the `main` branch and linked public GitHub repository `okhan02/logoforge`.
- Added core governance and planning files: `PROJECT_INSTRUCTIONS.md`, `AGENTS.md` (mirrored to `.agent/rules/AGENTS.md`), `README.md`, `ROADMAP.md`, `PROGRESS.md`, `SECURITY.md`, `LICENSE` (MIT), `CHANGELOG.md`, and `.gitignore`.
- Added six reusable agent playbooks in `guides/`:
  - `GIT_WORKFLOW_AND_WORKTREES.md`
  - `LOGO_ENGINE_SPEC.md`
  - `UI_UX_DESIGN_SYSTEM.md`
  - `SECURITY_AND_PATCHES.md`
  - `ANNOUNCEMENTS_AND_RELEASES.md`
  - `HOW_TO_CREATE_NEW_GUIDES.md`
- Set up isolated Git worktrees for `desktop` (`E:\logoforge\desktop`) and `website` (`E:\logoforge\website`).
