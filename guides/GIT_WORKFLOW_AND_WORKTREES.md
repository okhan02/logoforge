# Git Workflow & Worktrees Guide

This guide defines how LogoForge uses **Git Worktrees** so agents can work on governance, the Desktop App, and the Website cleanly without branch-switching conflicts.

---

## 1. Worktree Layout

| Folder | Branch | Purpose |
| :--- | :--- | :--- |
| `E:\logoforge\main` | `main` | Governance, `guides/`, shared `packages/logo-engine`, releases |
| `E:\logoforge\desktop` | `desktop` | Tauri v2 + React + TypeScript + Tailwind Desktop App |
| `E:\logoforge\website` | `website` | Astro + Tailwind public website & release announcements |
| `E:\logoforge\mobile` | `mobile` *(planned)* | Isolated Tauri v2 Mobile (Android/iOS) expansion (see `guides/MOBILE_APP_DEVELOPMENT.md`) |

---

## 2. Core Rules
1. **Work in the right folder:**
   - Shared engine or governance changes -> `E:\logoforge\main`
   - Desktop app UI/Tauri changes -> `E:\logoforge\desktop`
   - Website/announcements changes -> `E:\logoforge\website`
   - Mobile app planning/scaffold *(once approved & created)* -> `E:\logoforge\mobile`
2. **Never switch branches inside a worktree** (`git checkout` to another worktree's branch fails by design and keeps work isolated).
3. **Sync from `main` cleanly:**
   ```powershell
   git fetch origin
   git merge origin/main
   ```
4. **Strict Approval Gate:**
   - Never commit, push, or merge to `main` without presenting a plain-English summary to the Owner and receiving explicit approval.
5. **Merge Order for Releases:**
   - Verify tests/builds in the feature worktree (`desktop` or `website`).
   - Get Owner approval.
   - Merge into `main`, tag the release (e.g., `v0.3.0`), push `main`, and publish website release notes.
