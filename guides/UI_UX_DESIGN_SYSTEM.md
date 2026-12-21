# UI/UX Design System — LogoForge Studio

LogoForge is designed for **zero-coding-knowledge creators** who want professional results immediately without clutter. Both the **Desktop Studio** (`apps/desktop`) and **Official Website** (`apps/website`) share one unified 12-color visual system, typography, and trademark lockup.

---

## 1. Strict 12-Color Brand & Studio Palette

### Dark Mode UI (Default)
- **Primary Canvas & Stage Backdrop:** `#020408` (Near-Black)
- **Elevated Card Surfaces:** Derived from `#020408` (`rgba(255, 255, 255, 0.035)` / `0.06`) with low-opacity `#E5E7EB` borders (`rgba(229, 231, 235, 0.14)`).
- **Primary Text:** `#FFFFFF` | **Secondary Text:** `#F5F8FC` (78%) | **Muted Text:** `#E5E7EB` (64%)
- **Primary Accent / Focus Ring:** `#06F4FC` (Cyan)

### Light Mode UI
- **Page / Shell Background:** `#F5F8FC` (Porcelain)
- **Card / Panel Surface:** `#FFFFFF` with `#E5E7EB` `1px` borders
- **Primary Text:** `#020408` (Crisp Near-Black)
- **Primary Accent / Focus Ring:** `#8B3DDF` (Deep Violet — maintains >= 4.5:1 WCAG AA contrast on `#FFFFFF` and `#F5F8FC`)

### Brand Accents & Multicolor Gradient (Cyan → Violet → Coral-Orange)
`#06F4FC` → `#00D4E8` → `#4DAEF8` → `#AA5FFA` → `#8B3DDF` → `#D64B9D` → `#FB674C` → `#FF895D`

- **Single-Row Inline Theme Toggle:** Styled as a compact pill (`flex-row items-center whitespace-nowrap`) with side-by-side icon + label (`Light Mode` / `Dark Mode`).

---

## 2. Self-Hosted Typography & Trademark Lockup
- **Typography:** Self-hosted `@fontsource/poppins` (weights `400`, `400 italic`, `600`, `700`, `800`) — 100% offline with zero external font requests (`connect-src 'none'`).
- **LF Monogram:**
  - Dark UI: `logo-dark.png` with `mix-blend-lighten` on `#020408`.
  - Light UI: Transparent-edged `logo-light.png` with zero visible square backdrop.
- **Wordmark:** `Logo` in solid `#FFFFFF` (Dark UI) or `#020408` (Light UI) + `Forge` in the 7-stop horizontal multicolor gradient (`#06F4FC` → `#00D4E8` → `#4DAEF8` → `#AA5FFA` → `#D64B9D` → `#FB674C` → `#FF895D`).

---

## 3. Live Preview Stage
- **Background Switchers:** Dark Grid (`#020408` with subtle `#E5E7EB` grid), Light (`#FFFFFF`), Checkerboard, Transparent.
- **Size Presets:** Instant preview from `16px` (Favicon check) -> `32px` -> `64px` -> `128px` -> `256px` -> `380px` (Hero).
- **3D Orbit Controls:** Drag-to-rotate and reset camera button for 3D Voxel / 3D Isometric modes.

---

## 4. Controls & Interaction Standards
- **Instant Feedback:** Sliders (size, spacing, stroke, voxel depth, animation speed) update the live stage in real time.
- **Preset Cards with Badges:** Animation modes and logo styles display clear cards with visual badges (e.g., `Pure CSS`, `Canvas 3D`, `Zero Dependencies`).
- **Guided "No-Idea Wizard":** 4-step plain-English wizard that pre-configures 3 live-rendered starting logos.
- **Beginner Tooltips:** Plain-English `?` tooltips explaining terms like *Clear Space*, *Favicon*, *Vector SVG*, and *WCAG Contrast*.
- **One-Click Code Tabs:** Clean tabbed exporter (`SVG`, `HTML/JS`, `React`, `Vue`, `Desktop`) with **Wrap Lines**, **Copy Code**, and **Download** buttons.

---

## 5. Accessibility (WCAG AA)
- Minimum `4.5:1` contrast for normal text and `3:1` for UI controls/large text (never use bright cyan/coral as text on white surfaces).
- Full keyboard navigation (`Tab`, `Enter`, `Space`, `Arrow` keys) and visible `2px` focus rings (`#06F4FC` in Dark UI, `#8B3DDF` in Light UI).
- Respect `prefers-reduced-motion` inside the Studio UI and in all generated animations.
