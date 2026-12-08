# How to Create New Guides

Whenever a technical task, export workflow, or debugging procedure is repeated in LogoForge, document it as a reusable playbook inside `guides/` so future sessions stay fast and consistent.

---

## 1. Naming & Location
- Place all guides in `E:\logoforge\main\guides\`.
- Use `UPPER_SNAKE_CASE.md` filenames (e.g., `guides/PIXEL_FONT_ATLAS.md`).

---

## 2. Standard Guide Template
```markdown
# <Guide Title>

<1–2 sentence summary of what this guide covers and when to use it.>

---

## 1. Prerequisites
- List required tools, files, or prior steps.

## 2. Step-by-Step Procedure
1. Clear, numbered steps with exact commands or file paths.
2. Include edge cases and common pitfalls to avoid.

## 3. Verification Checklist
- [ ] Exact command or manual check to confirm success.
```

---

## 3. Link in `AGENTS.md`
After creating a new guide, add a link to it under **Section 6. Linked Playbooks (`guides/`)** in both `AGENTS.md` and `.agent/rules/AGENTS.md` (with Owner approval before committing).
