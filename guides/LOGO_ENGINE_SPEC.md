# Logo Engine Specification (`packages/logo-engine`)

The shared Logo Engine powers both the **Desktop App** and **Website** with deterministic, 100% offline logo generation, animation, and code/asset export.

---

## 1. Logo Types (6)
1. **Combination Mark** — Icon + Brand Name (and optional tagline) in a balanced lockup.
2. **Wordmark** — Typography-focused brand name with custom spacing, weight, and accent options.
3. **Lettermark (Monogram)** — 1–3 initials framed or stylized geometrically.
4. **Pictorial Mark** — Recognizable standalone icon/symbol.
5. **Abstract Mark** — Geometric or algorithmic non-literal brand symbol.
6. **Emblem** — Badge, crest, or seal enclosing the icon and text.

---

## 2. Logo Styles (8)
1. **Minimalist / Flat** — Clean solid shapes, high legibility at `16px` favicon size.
2. **Geometric** — Grid-aligned circles, polygons, golden-ratio/symmetric primitives.
3. **Line Art / Monoline** — Uniform stroke weight, crisp `stroke-linecap` and `stroke-linejoin`.
4. **Gradient / Modern Tech** — Smooth linear/radial SVG gradients with accessible contrast.
5. **3D / Isometric** — Layered isometric geometry with highlight/midtone/shadow facets.
6. **Vintage / Retro** — Badge framing, subtle distressed/stamp geometry, classic proportions.
7. **16-Bit Pixel Art SVG** — Crisp `shape-rendering="crispEdges"` pixel-grid SVG sprites.
8. **3D Voxel Canvas** — Interactive HTML5 Canvas / WebGL-free isometric/3D voxel renderer with orbit controls.

---

## 3. Typography (100% Free & Open-Source — SIL OFL / MIT / Apache)
- **Categories:** Sans-Serif, Serif, Display/Custom, Script.
- **Built-in Bitmap Pixel Font:** Zero-dependency vector/pixel glyph table for 16-Bit Pixel Art mode.
- **Offline Requirement:** All bundled fonts must be locally packaged (no Google Fonts CDN calls in exported code).

---

## 4. Color Engine
- **Harmony Modes:** Monochrome, Analogous, Complementary, Triadic, Custom Gradient.
- **Color Psychology Presets:** Trust/Tech (Navy/Cyan), Energy/Action (Coral/Amber), Nature/Calm (Emerald/Sage), Luxury/Minimal (Obsidian/Gold), Playful/Creative (Violet/Mint).
- **Color Formats:** Hex (`#RRGGBB`), RGB, RGBA, and print-ready CMYK approximations.

---

## 5. Responsive Lockups & Brand Rules
- **Lockups:** Horizontal, Stacked, Icon-Only.
- **Variants:** Light Mode, Dark Mode, Monochrome.
- **Clear Space Rules:** Automatic minimum padding proportional to icon/cap height.

---

## 6. Animation Modes & Offline Code Export
- **Animation Modes:**
  - Static (no animation)
  - Idle / Float (gentle continuous motion)
  - Build / Reveal (stroke draw / pop-in entrance)
  - Showcase / Turntable (smooth showcase loop / 3D voxel spin)
  - Interactive Hover (responds to pointer hover/focus)
- **Controls:** Speed slider, `prefers-reduced-motion: reduce` support built into every animated export.
- **Offline Code Formats (Zero External Dependencies):**
  - Standalone SVG (with embedded `<style>` for CSS animations)
  - Standalone HTML / CSS / JS
  - React / JSX component
  - Vue Single-File Component
  - Desktop App embeds (Tauri, Electron, Qt WebView)

---

## 7. Complete Deliverables
- **Vector:** `SVG`, Vector `PDF`, `EPS`/`AI`-compatible vector.
- **Raster:** Transparent `PNG`, `WebP`, `JPG`, multi-size `favicon.ico`.
- **Screen & UI Assets:** App Icons (iOS, Android, Desktop), Social Media Avatars, Light/Dark variants.
- **Brand Style Guide:** Auto-generated spec sheet (Hex/RGB/CMYK, clear space, typography, usage rules).
