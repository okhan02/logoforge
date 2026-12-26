# Security & Patches Guide

Every feature, exporter, and release in LogoForge must follow these embedded security practices.

---

## 1. Input & Output Sanitization (XSS Prevention)
- **Escape all user inputs** (brand name, tagline, custom SVG IDs, CSS class names) before inserting into SVG, HTML, JSX, or Vue templates.
- **Disallow unsafe constructs** in generated code:
  - No `onload`, `onerror`, `onclick`, or inline `on*` attributes
  - No `javascript:`, `vbscript:`, or `data:text/html` URLs
  - No `<iframe>`, `<embed>`, `<object>`, or `<foreignObject>` elements
  - No raw `innerHTML` / `dangerouslySetInnerHTML` — render SVGs via `<SafeSvg>` (`DOMParser` + `document.importNode` + `assertSafeSvgOutput`)
  - Use `escapeJsComment()` before placing brand text into JSDoc block comments
  - No external network requests in exported logo code

---

## 2. Tauri v2 Desktop Sandbox Checklist
- Use Tauri's capability system with **least-privilege permissions** (`core:default` only; no shell, fs, or network access).
- Keep strict offline CSP (`connect-src 'none'`) in `apps/desktop/src-tauri/tauri.conf.json`.
- Normalize and validate all export filenames via `sanitizeFilename()` to prevent path traversal (`..`) and reserved Windows device names (`CON`, `PRN`, `AUX`, `NUL`, `COM1`–`COM9`, `LPT1`–`LPT9`).

---

## 3. Automated CI/CD & Dependency Scanning
- Every GitHub Actions workflow uses top-level `permissions: {}` and pins all actions to exact 40-character commit SHAs.
- **CI (`.github/workflows/ci.yml`):** Runs `npm run typecheck`, `npm test`, `npm run build`, and `npm audit --omit=dev --audit-level=high`.
- **CodeQL (`.github/workflows/codeql.yml`):** Scans `javascript-typescript` with `security-extended` queries on pushes, PRs, and weekly Mondays.
- **Dependabot (`.github/dependabot.yml`):** Weekly grouped updates for `npm`, `github-actions`, and `cargo` (`/apps/desktop/src-tauri`).
- **Draft Releases (`.github/workflows/release-desktop.yml`):** Attaches `SHA256SUMS.txt` generated from the exact uploaded Draft Release installer assets. See `guides/CICD_AND_RELEASES.md`.

---

## 4. Dependency & Audit Workflow
- Before any release:
  1. Run `npm audit --omit=dev --audit-level=high` (and `cargo audit` if Rust dependencies changed).
  2. Verify every new dependency has an approved open-source license (MIT, Apache-2.0, BSD, SIL OFL).
  3. Confirm `.gitignore` excludes `.env*`, keys, and `_private/`.

---

## 5. Security Patch Checklist
1. Reproduce and isolate the vulnerability in a dedicated fix.
2. Add a focused regression test proving the unsafe input/behavior is blocked.
3. Present a plain-English summary to the Owner and get explicit approval.
4. Commit, tag a patch release (e.g., `v0.7.1`), and publish a security advisory/announcement following `guides/ANNOUNCEMENTS_AND_RELEASES.md`.
