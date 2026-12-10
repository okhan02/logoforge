# Animation Modes and Offline Code Export

Playbook for extending LogoForge's Pure-CSS SVG animations, 3D Voxel Canvas animations, and zero-dependency offline code exporters inside `packages/logo-engine/`.

---

## 1. Prerequisites
- Confirm you are working in `E:\logoforge\desktop` (or `main` when updating shared engine).
- Read `guides/LOGO_ENGINE_SPEC.md` and `guides/SECURITY_AND_PATCHES.md`.

---

## 2. Step-by-Step Procedure

### A. Adding or Updating an Animation Mode
1. Define or update the mode in `AnimationMode` (`packages/logo-engine/src/types/logo.ts`).
2. Add the Pure-CSS `<style>` keyframes in `packages/logo-engine/src/animations/svg-css.ts`:
   - Scale all durations inversely by `config.animation.speed` (`0.25x`–`2.5x`).
   - Always include `@media (prefers-reduced-motion: reduce)` resetting animations and transitions to `none`.
   - Never embed `<script>`, `on*=` attributes, or external URLs.
3. Add the matching 3D Voxel frame evaluation in `packages/logo-engine/src/animations/voxel-animator.ts` (`computeVoxelFrameState`) and honor `reducedMotion`.

### B. Adding or Updating an Offline Code Exporter
1. Implement the exporter in `packages/logo-engine/src/exporters/code-exporters.ts`.
2. Sanitize all user-controlled text/IDs with `escapeXmlText`, `escapeJsString`, `serializeSafeJson`, and `sanitizeFilename`.
3. Keep all exports **100% offline** with zero external CDNs or `<script type="module">` dependencies in `.html` exports (so `file://` works directly).
4. Provide a crisp 16-Bit Pixel SVG fallback (with explanatory `note`) when `voxel-3d` is exported as `.svg`.

---

## 3. Verification Checklist
- [ ] `npm run build` succeeds for `@logoforge/logo-engine` and `@logoforge/desktop`
- [ ] `npm run typecheck` passes with 0 errors
- [ ] `npm test` passes all animation, exporter, XSS, and desktop helper tests
