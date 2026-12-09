# Desktop App Development Guide

Step-by-step playbook for running, testing, and extending the LogoForge Desktop Studio (`E:\logoforge\desktop\apps\desktop`) on the `desktop` branch.

---

## 1. Prerequisites
- Work inside `E:\logoforge\desktop` on the `desktop` branch.
- Node.js + npm workspaces installed (`npm install` at `E:\logoforge\desktop`).
- Optional for native `.exe` builds: Rust (`rustup`), MSVC C++ Build Tools, and WebView2 Runtime.

---

## 2. Step-by-Step Procedure

### A. Running & Previewing the Studio UI
1. From `E:\logoforge\desktop`, start the Vite dev server:
   ```powershell
   npm run dev:desktop
   ```
2. Open `http://localhost:5173` in your browser.
3. If Rust is installed, launch the native Tauri v2 desktop window from `apps/desktop`:
   ```powershell
   cargo tauri dev
   ```

### B. Adding a New Studio Panel or Control
1. Add the React component under `apps/desktop/src/components/`.
2. Consume shared types, palettes, renderers, and analyzers from `@logoforge/logo-engine` (never duplicate logo math inside `apps/desktop`).
3. Follow `guides/UI_UX_DESIGN_SYSTEM.md` (`#081024` stage, `#0F172A` panel cards, plain-English `?` tooltips via `Tooltip.tsx`, WCAG AA contrast).
4. Keep `apps/desktop/src-tauri/capabilities/default.json` strictly least-privilege.

---

## 3. Verification Checklist
- [ ] `npm run build` succeeds for both `@logoforge/logo-engine` and `@logoforge/desktop`
- [ ] `npm run typecheck` passes with 0 errors
- [ ] `npm test` passes all engine and desktop unit tests
