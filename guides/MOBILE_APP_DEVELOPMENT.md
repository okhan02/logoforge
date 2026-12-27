# Mobile App Development Guide

Playbook for planning, isolating, and scaffolding the free, open-source **LogoForge Mobile App** (`Tauri v2 Mobile` for Android & iOS) sharing `@logoforge/logo-engine` and staying 100% offline.

---

## 1. Prerequisites ($0 Free Open-Source Stack)
- Work strictly in an isolated Git worktree (`E:\logoforge\mobile` on branch `mobile`) — **do not create until approved by the Owner**:
  ```powershell
  git -C E:\logoforge\main worktree add -b mobile E:\logoforge\mobile main
  ```
- **Node.js 24 LTS** (or `22.23+`) and **Rust stable**.
- **Android Builds (Free):** Android Studio / Android SDK / NDK with Rust targets:
  ```powershell
  rustup target add aarch64-linux-android armv7-linux-androideabi x86_64-linux-android
  ```
- **iOS Builds (Optional):** Requires macOS + Xcode.
- Existing mobile icons are already generated under `apps/desktop/src-tauri/icons/android/` and `apps/desktop/src-tauri/icons/ios/`.

---

## 2. Step-by-Step Architecture & Rules
1. **Shared Engine Only:** Reuse `@logoforge/logo-engine` for all Vector, 16-Bit Pixel, 3D Voxel, Animation, Usability, and Export logic — never duplicate logo math inside mobile screens.
2. **Licensing & Branding:** Preserve `AGPL-3.0-only` core, `TRADEMARK.md` (LogoForge name, `Create. Animate. Export.`, LF monogram), and `CONTRIBUTING.md` CLA.
3. **100% Offline & Least-Privilege Security:**
   - Keep strict CSP (`connect-src 'none'`) and minimal Tauri v2 capabilities (`core:default` only).
   - Render all SVGs through `<SafeSvg>` (`DOMParser` + `document.importNode` + `assertSafeSvgOutput`) — zero `dangerouslySetInnerHTML` or `innerHTML`.
4. **Touch-First UI Standards:**
   - Support `360px`–`430px` phone widths with `0` horizontal overflow and minimum `44px × 44px` tap targets.
   - Follow the strict 12-color palette (`#020408` Dark / `#F5F8FC`, `#FFFFFF`, `#E5E7EB` Light) and self-hosted Poppins typography (`@fontsource/poppins`).

---

## 3. `v1.0.0` 4-Quadrant QA & Mobile Verification Checklist
- [ ] **Q1 — Dark Mode × Static Mode:** All 6 logo types, 11 styles, `<SafeSvg>`, Brand Kit exports (SVG, PDF, EPS, PNG, WebP, JPG, `favicon.ico`, Brand Style Guide, ZIP), and Live Website Preview.
- [ ] **Q2 — Dark Mode × Animation Mode:** All 4 modes (`idle`, `build`, `showcase`, `hover`), speed slider, Replay Build, Auto-Loop, `prefers-reduced-motion`, and offline code exports.
- [ ] **Q3 — Light Mode × Static Mode:** Strict 12-color parity, automatic Day/Night contrast adaptation, transparent Light logo & 3D Voxel stage, print-to-PDF Brand Style Guide.
- [ ] **Q4 — Light Mode × Animation Mode:** All 4 animation modes in Light Mode across Desktop (`1280px`), Tablet (`768px`), and Mobile (`375px`) with `0` horizontal overflow.
- [ ] **Security & Build Gate:** Keyboard navigation, focus rings, ARIA labels, WCAG AA contrast, `0` console errors / `0` 404s / `0` external network requests, `npm run typecheck`, `npm test`, `npm run build`, and `npm audit --omit=dev --audit-level=high` (`0` vulnerabilities).
