# Security Policy — LogoForge

LogoForge is committed to generating safe, offline-first logos and code while protecting both the Desktop App user and anyone who embeds LogoForge outputs on the web.

---

## 1. Reporting a Vulnerability
If you discover a security issue in LogoForge (such as an XSS vector in exported code, a Tauri permission leak, or a vulnerable dependency):
- **Do NOT** open a public GitHub issue with exploit details.
- Report it privately via GitHub Security Advisories on `okhan02/logoforge` (or contact the repository maintainer directly).
- Include steps to reproduce, affected version, and any suggested fix.

---

## 2. Core Security Standards

### SVG, HTML, CSS & JS Output Sanitization
- All user-supplied text (brand names, taglines, custom IDs, class names, aria labels) MUST be escaped/sanitized before embedding into SVG, HTML, JSX, Vue, or JS templates.
- Generated SVG and HTML outputs MUST NOT include:
  - Inline event handlers (`onload`, `onerror`, `onclick`, etc.)
  - `javascript:` or unsafe `data:` URIs
  - External network fetches, remote fonts, or tracking pixels
  - Unescaped `<script>` injection from user inputs

### Tauri v2 Least-Privilege Sandbox
- Enable only the minimum Tauri capabilities required for local file export and studio operation.
- Never expose arbitrary shell execution or unrestricted filesystem write access to the WebView frontend.
- Validate and normalize all export file paths before writing to disk.

### Secret & Privacy Protection
- `.gitignore` strictly blocks `.env*`, private keys, certificates, and `_private/` scratchpads.
- Never commit tokens, credentials, or unpublished private plans.
- Public website pages and release notes must only reference approved, public-ready features and security patches.

### Dependency & Supply-Chain Hygiene
- Only use free, open-source dependencies with verified licenses (MIT, Apache-2.0, BSD, SIL OFL).
- Run dependency audits (`npm audit`, `cargo audit` where applicable) before releases and patch critical/high findings promptly.
