# Deliverables & Brand Kit Exporter

This guide covers how LogoForge generates 100% offline vector deliverables (SVG, PDF, EPS), raster exports (PNG, WebP, JPG, multi-size `favicon.ico`), app/social UI assets, `brand-style-guide.html`, and `<brand>-brand-kit.zip` archives with zero runtime dependencies.

---

## 1. Prerequisites
- Shared engine source: `packages/logo-engine/src/deliverables/`
  - `vector-exporters.ts` — Static SVG, `%PDF-1.4` Vector PDF, `%!PS-Adobe-3.0 EPSF-3.0` EPS
  - `raster-exporters.ts` — High-DPI PNG/WebP/JPG + pure-TS binary `favicon.ico`
  - `ui-assets.ts` — iOS, Android, Desktop, Social Avatar, and Light/Dark Lockup presets
  - `brand-guide.ts` — Self-contained `brand-style-guide.html` (`file://` & `@media print` safe)
  - `zip-builder.ts` — Pure-TS CRC-32 ZIP archive builder & `buildBrandKitZip`
- Desktop Studio UI: `apps/desktop/src/components/ExportBrandKitModal.tsx`

---

## 2. Four Mandatory Technical Safeguards
1. **PDF & EPS Orientation:** SVG uses a top-left origin (`y` increases downward), whereas PDF and PostScript use a bottom-left origin (`y` increases upward). Every coordinate emitted into PDF/EPS must be flipped via `totalHeight - y` so exported logos open right-side up.
2. **Exact PDF Byte Offsets:** Always encode PDF objects and content streams with `new TextEncoder().encode(...)` and compute `xref` byte offsets and `/Length` using `.byteLength` — never JavaScript string `.length`.
3. **Windows-Compatible ZIP:** `buildZipArchive` writes little-endian headers, valid MS-DOS date/time fields, and the UTF-8 filename flag (`0x0800`) on both Local File Headers and Central Directory Headers so Windows File Explorer extracts `<brand>-brand-kit.zip` cleanly.
4. **Reliable SVG-to-Canvas Rasterization:** Always pass SVG markup through `prepareSvgForCanvas(svg, width, height)` to guarantee explicit `xmlns` and numeric `width`/`height` attributes before drawing onto `<canvas>`, preventing blank PNG/WebP/JPG/`favicon.ico` frames.

---

## 3. Security & 3D Voxel Parity Rules
- **XSS Escaping:** All user-supplied strings (`brandName`, `brandAccent`, `tagline`) must pass through `escapeXmlText` before entering `brand-style-guide.html`. Never embed `<script>` tags, `on*=` attributes, or external `http(s)://` URLs.
- **3D Voxel Parity:** Raster and UI Asset exports render the true 3D Voxel Canvas directly; Vector exports (`SVG`, `PDF`, `EPS`) automatically resolve `voxel-3d` to the matching `pixel-16bit` SVG geometry via `resolveStaticVectorConfig`.

---

## 4. Verification Checklist
- [ ] `npm run build` succeeds across `packages/logo-engine` and `apps/desktop`
- [ ] `npm run typecheck` passes with 0 errors
- [ ] `npm test` passes all deliverables tests (PDF `xref` offsets, EPS `%%BoundingBox`, binary `.ico` headers, XSS-escaped Brand Style Guide, IEEE CRC-32 ZIP archive)
- [ ] Download a `.pdf`, `.eps`, `favicon.ico`, `brand-style-guide.html`, and `.zip` in the Studio UI and open them locally
