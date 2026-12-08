# Security & Patches Guide

Every feature, exporter, and release in LogoForge must follow these embedded security practices.

---

## 1. Input & Output Sanitization (XSS Prevention)
- **Escape all user inputs** (brand name, tagline, custom SVG IDs, CSS class names) before inserting into SVG, HTML, JSX, or Vue templates.
- **Disallow unsafe constructs** in generated code:
  - No `onload`, `onerror`, `onclick`, or inline `on*` attributes
  - No `javascript:` URLs
  - No raw `innerHTML` / `dangerouslySetInnerHTML` with unsanitized strings
  - No external network requests in exported logo code

---

## 2. Tauri v2 Desktop Sandbox Checklist
- Use Tauri's capability system with **least-privilege permissions** (only allow user-chosen save dialogs and asset reads).
- Never enable unrestricted `fs` scopes or shell command execution from the frontend.
- Normalize and validate all export filenames to prevent path traversal (`..`, reserved Windows device names).

---

## 3. Dependency & Audit Workflow
- Before any release:
  1. Run `npm audit` (and `cargo audit` if Rust dependencies changed).
  2. Verify every new dependency has an approved open-source license (MIT, Apache-2.0, BSD, SIL OFL).
  3. Confirm `.gitignore` excludes `.env*`, keys, and `_private/`.

---

## 4. Security Patch Checklist
1. Reproduce and isolate the vulnerability in a dedicated fix.
2. Add a focused regression test proving the unsafe input/behavior is blocked.
3. Present a plain-English summary to the Owner and get explicit approval.
4. Commit, tag a patch release (e.g., `v0.7.1`), and publish a security advisory/announcement following `guides/ANNOUNCEMENTS_AND_RELEASES.md`.
