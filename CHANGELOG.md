# Changelog

All notable changes to **LogoForge** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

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
