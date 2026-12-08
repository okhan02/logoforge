# Announcements & Releases Guide

Every approved LogoForge milestone and security patch is documented clearly for users on GitHub Releases and the official LogoForge website.

---

## 1. Pre-Release Checklist (Strict Approval Gate)
1. All automated tests, linters, and builds pass after the final edit.
2. `PROGRESS.md` and `ROADMAP.md` are updated for the release version.
3. Security checks (`guides/SECURITY_AND_PATCHES.md`) are complete.
4. Owner has reviewed a plain-English summary and given **explicit approval**.

---

## 2. Release & Announcement Workflow
1. Merge approved work to `main` and create an annotated Git tag (e.g., `v0.3.0`).
2. Publish the GitHub Release with:
   - Plain-English **What's New** summary
   - **Security Patches** (if any, without exposing exploit instructions)
   - **Checksums** (SHA-256) for downloadable desktop binaries
3. Add a corresponding release entry in the `website` worktree (`E:\logoforge\website`) on the Release Notes & Security Announcements page.
4. Verify the website builds cleanly and deploy to GitHub Pages (after Owner approval).

---

## 3. Privacy Rule
- Never include unpublished roadmap experiments, internal scratchpad notes (`_private/`), or sensitive environment details in public announcements.
