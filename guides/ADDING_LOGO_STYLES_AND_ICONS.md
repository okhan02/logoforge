# Adding Logo Styles and Icons

Step-by-step playbook for safely adding new vector icons, 16-bit pixel icons, or logo rendering styles inside `packages/logo-engine/`.

---

## 1. Prerequisites
- Confirm you are on the `main` branch in `E:\logoforge\main`.
- Read `PROJECT_INSTRUCTIONS.md`, `guides/LOGO_ENGINE_SPEC.md`, and `guides/SECURITY_AND_PATCHES.md`.

---

## 2. Step-by-Step Procedure

### A. Adding a New Vector Icon (`0 0 64 64`)
1. Open `packages/logo-engine/src/icons/vector-icons.ts`.
2. Add a new `VectorIconDef` object to `VECTOR_ICONS` with a unique kebab-case `id`, `name`, `category` (`geometric` | `abstract` | `pictorial` | `emblem`), and `shapes`.
3. Keep all coordinates strictly inside the `0..64` box (with ~4px margin) and assign each shape a `role` (`primary` | `secondary` | `accent`).
4. Never include raw `<script>`, event handlers, or external URLs.

### B. Adding a New 16-Bit Pixel Icon (`16x16`)
1. Open `packages/logo-engine/src/icons/pixel-icons.ts`.
2. Add a new `PixelIconDef` to `PIXEL_ICONS` with a 16-row × 16-column `grid` using `.` (empty), `1` (primary), `2` (secondary), and `3` (accent).
3. Both the 16-Bit Pixel SVG renderer and the 3D Voxel Mesh generator will pick it up automatically.

### C. Adding a New SVG or Voxel Style
1. Add the style union value to `LogoStyle` in `packages/logo-engine/src/types/logo.ts`.
2. Implement the rendering branch in `packages/logo-engine/src/renderers/svg/svg-renderer.ts` (or `pixel-renderer.ts` / `voxel-mesh.ts`).
3. Ensure every generated SVG passes `assertSafeSvgOutput()` and supports both `dark` and `light` themes.
4. Add unit test coverage in `packages/logo-engine/tests/`.

---

## 3. Verification Checklist
- [ ] `npm run typecheck` passes with zero errors
- [ ] `npm test` passes with all new style/icon assertions green
- [ ] `npm run build` compiles cleanly
- [ ] `npm run preview:engine` renders the new icon/style on Light & Dark backgrounds
