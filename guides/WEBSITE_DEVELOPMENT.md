# Website Development Guide (`apps/website`)

This playbook explains how to run, extend, test, and publish the **LogoForge Official Website** inside `E:\logoforge\website` (`website` branch).

---

## 1. Purpose & Stack
- **Location:** `apps/website/` (`@logoforge/website`)
- **Stack:** Astro (static output) + Tailwind CSS v4 + TypeScript (strict) + `@fontsource/poppins` (SIL OFL) + `@logoforge/logo-engine`
- **Hosting Target:** GitHub Pages (`https://okhan02.github.io/logoforge/`)

---

## 2. Strict Brand & Security Rules
1. **12-Color Palette Only:** Use only `#020408` (Dark Mode surface), `#F5F8FC` / `#FFFFFF` / `#E5E7EB` (Light Mode surfaces/borders), and the 8 brand accents (`#06F4FC`, `#00D4E8`, `#4DAEF8`, `#AA5FFA`, `#8B3DDF`, `#D64B9D`, `#FB674C`, `#FF895D`).
2. **Official Logo Assets:** Keep `apps/website/src/assets/logo-dark.png` and `logo-light.png` synced with `docs/assets/logo-{dark,light}.png`. Never redraw or substitute custom icons for the trademark LF monogram.
3. **100% Offline & Zero Tracking:** Never add external Google Fonts, external analytics, or paid APIs.
4. **GitHub Pages Base Path:** Always wrap internal routes and `public/` asset paths with `withBase(...)` from `src/utils/paths.ts` so links work identically under `/` and `/logoforge/`.
5. **XSS Safety:** Never mount generated SVGs with `innerHTML`; use `DOMParser` (`image/svg+xml`) + `document.importNode` and render exported code via `textContent`.

---

## 3. Common Commands (Run from `E:\logoforge\website`)
```powershell
npm run dev:website      # Start local dev server (http://localhost:4321/logoforge/)
npm run build            # Build logo-engine, desktop, and static website (apps/website/dist/)
npm run typecheck        # Run TypeScript + astro check across all workspaces
npm test                 # Run Vitest suites across all workspaces
npm run preview:website  # Preview the production static build locally
```

---

## 4. Adding a New Release or Security Announcement
1. Create `apps/website/src/content/announcements/vX-Y-Z.md` following the schema in `src/content.config.ts`:
   - `version`, `title`, `date` (`YYYY-MM-DD`), `category` (`"release"` or `"security"`), `summary`, `highlights` (array), and optional `securityNotes` (array).
2. Keep the summary and body in **plain English** synced with `CHANGELOG.md` (and never include exploit instructions or unpublished `_private/` plans).
3. Run `npm test`, `npm run typecheck`, and `npm run build` to verify schema validation and static page generation.
