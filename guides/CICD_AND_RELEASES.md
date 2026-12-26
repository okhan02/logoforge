# CI/CD, Security Scanning & Desktop Releases Guide

Plain-English playbook for LogoForge's 100% free GitHub Actions pipelines, automated security scanning, GitHub Pages website deployment, and cross-platform Desktop Studio Draft Releases.

---

## 1. Automated Workflows Overview

| File | Trigger | What It Does |
| :--- | :--- | :--- |
| `.github/workflows/ci.yml` | Push to `main`/`desktop`/`website` & PRs | Runs `npm ci`, typecheck, tests, build, and `npm audit --omit=dev --audit-level=high` on Node 24. |
| `.github/workflows/deploy-website.yml` | Push to `main` & manual run | Builds `@logoforge/logo-engine` and `@logoforge/website` (`apps/website/dist/`) and deploys to GitHub Pages. |
| `.github/workflows/codeql.yml` | Push/PR to `main`, weekly Mondays, manual | Runs GitHub CodeQL (`javascript-typescript`, `security-extended`) to catch XSS and unsafe patterns. |
| `.github/workflows/release-desktop.yml` | Version tags (`v*`) & manual run | Builds native Windows (`.exe`/`.msi`), macOS (Universal `.dmg`), and Linux (`.AppImage`/`.deb` on `ubuntu-22.04`) installers, computes `SHA256SUMS.txt`, and attaches everything to a **Draft GitHub Release**. |
| `.github/dependabot.yml` | Weekly Mondays (09:00 UTC) | Opens grouped update PRs for `npm`, `github-actions`, and `cargo` (`/apps/desktop/src-tauri`). |

All workflows default to `permissions: {}`, pin every action to an immutable commit SHA, and never auto-publish releases.

---

## 2. One-Time GitHub Repository Settings (Owner)

Do these once after pushing `v0.7.0` to GitHub (100% free for public repositories):

1. **GitHub Pages:** Open `Settings → Pages` → under **Build and deployment**, set **Source** to **GitHub Actions**.
2. **Actions Permissions:** Open `Settings → Actions → General` → keep **Workflow permissions** at **Read repository contents and packages permissions**.
3. **Code Security:** Open `Settings → Code security` → confirm **Dependabot alerts**, **Dependabot security updates**, and **Code scanning (CodeQL)** are enabled.

---

## 3. Running Builds & Publishing a Release

### A. Test-Run a Desktop Installer Build (No Public Release)
1. Open the **Actions** tab on GitHub → select **Release Desktop Installers**.
2. Click **Run workflow** (leave `tag_name` blank to default to the version in `apps/desktop/src-tauri/tauri.conf.json`).
3. Wait for all 3 jobs (`create-draft-release`, `build-desktop`, `generate-checksums`) to turn green.
4. Open **Releases** → inspect the **Draft** release and verify installers + `SHA256SUMS.txt` are attached.

### B. Publish an Approved Release
1. Complete local checks (`npm run typecheck`, `npm test`, `npm run build`, `npm audit --omit=dev --audit-level=high`).
2. Get explicit Owner approval.
3. Push the version tag (e.g., `git tag v0.7.0 && git push origin v0.7.0`).
4. After the **Draft** release finishes building, review the release notes and installers, then click **Publish release** manually on GitHub.
5. Add the matching plain-English announcement on the website (`guides/ANNOUNCEMENTS_AND_RELEASES.md`).

### C. Unsigned Open-Source Installer Notice
Under LogoForge's \$0 budget policy, installers are not yet signed with paid OS certificates. Users may see a standard Windows SmartScreen or macOS Gatekeeper warning and can verify file integrity before opening:

- **Windows (PowerShell):** `Get-FileHash .\LogoForge*.exe -Algorithm SHA256`
- **macOS:** `shasum -a 256 LogoForge*.dmg`
- **Linux:** `sha256sum -c SHA256SUMS.txt`

---

## 4. Verification Checklist
- [ ] All workflows start with top-level `permissions: {}` and SHA-pinned actions
- [ ] `CI`, `Deploy Website`, and `CodeQL` pass on `main`
- [ ] Draft release attaches `.exe`/`.msi`, `.dmg`, `.AppImage`/`.deb`, and `SHA256SUMS.txt`
- [ ] Release remains a **Draft** until manually published by the Owner
