# LogoForge Roadmap

> **Approval Rule:** Every version below requires **Owner Review & Explicit Approval** before committing, pushing, merging, or publishing website announcements.

---

## v0.1.0 — Foundation & Workspace Setup *(Completed)*
- [x] Create local project structure at `E:\logoforge\main`
- [x] Initialize Git on `main` and connect public GitHub repo `logoforge`
- [x] Author core governance files (`PROJECT_INSTRUCTIONS.md`, `AGENTS.md`, `README.md`, `ROADMAP.md`, `PROGRESS.md`, `SECURITY.md`, `LICENSE`, `CHANGELOG.md`, `.gitignore`)
- [x] Author all 6 reusable playbooks in `guides/`
- [x] Set up `desktop` (`E:\logoforge\desktop`) and `website` (`E:\logoforge\website`) Git worktrees

## v0.2.0 — Shared Logo Engine (`packages/logo-engine`) *(Completed)*
- [x] Implement all 6 Logo Types (Combination Mark, Wordmark, Lettermark, Pictorial Mark, Abstract Mark, Emblem)
- [x] Implement all Logo Styles (Minimalist/Flat, Geometric, Line Art/Monoline, Gradient/Modern Tech, 3D/Isometric, Vintage/Retro, **16-Bit Pixel Art SVG**, **3D Voxel Canvas**)
- [x] Integrate free typography (Sans-Serif, Serif, Display/Custom, Script + built-in Bitmap Pixel Font)
- [x] Build Color Engine (Palettes, Monochrome, Analogous, Complementary, Gradients, Color Psychology presets, Hex/RGB/RGBA/CMYK conversions)
- [x] Support Responsive Lockups (Horizontal, Stacked, Icon-Only), Light/Dark variants, and Clear Space rules

## v0.3.0 — Desktop App Live Visual Studio (`desktop/` worktree) *(Completed)*
- [x] Scaffold Tauri v2 + React + TypeScript + Tailwind CSS desktop app
- [x] Implement dark-navy modern studio UI (`#081024` preview stage, crisp cards, live sliders, preset buttons)
- [x] Build Live Preview Stage with background switchers (Dark Grid, Light, Checker, Transparent), size presets (`16px` favicon check up to `380px+`), and 3D orbit controls for voxel/3D modes
- [x] Build Guided "No-Idea Wizard" for users who need help choosing a logo style
- [x] Complete Static Mode live customization

## v0.4.0 — Animation Modes & Live Offline Code Generator *(Completed)*
- [x] Implement pure-CSS SVG and HTML5 Canvas Animation Modes (Idle/Float, Build/Reveal, Showcase/Turntable, Interactive Hover, Speed Slider, `prefers-reduced-motion`)
- [x] Build live-updating, zero-dependency, 100% offline Code Exporter with one-click Copy & Download:
  - Standalone SVG
  - Standalone HTML/JS
  - React/JSX
  - Vue
  - Desktop App embeds (Tauri, Electron, Qt WebView)

## v0.5.0 — Complete Deliverables & Brand Kit Exporter *(Completed)*
- [x] Vector exports: SVG, Vector PDF, EPS/AI-compatible vector
- [x] Raster exports: Transparent PNG, WebP, JPG, multi-size `favicon.ico`
- [x] Screen & UI Assets: App Icons (iOS/Android/Desktop), Social Media Avatars, Light/Dark variants
- [x] Auto-generated Brand Style Guide (Hex/RGB/CMYK specs, spacing, typography, usage rules)

## v0.6.0 — Official Website & Update Announcements (`website/` worktree) *(Completed)*
- [x] Scaffold Astro + Tailwind CSS site configured for GitHub Pages
- [x] Build public showcase and Desktop App download pages
- [x] Build dedicated Release Notes & Security Patch Announcements page

## v0.7.0 — Security Hardening & Automated CI/CD *(Completed)*
- [x] Enforce output code sanitization (XSS prevention) across all exporters
- [x] Configure GitHub Actions for linting, testing, and checksummed releases
- [x] Enable Dependabot and CodeQL security scanning

## v1.0.0 — Full Public Release & Mobile App Expansion *(Next)*
- [ ] Final QA, accessibility audit, and documentation review
- [ ] Public v1.0.0 release announcement
- [ ] Plan and initialize Mobile App expansion
