# Dubai Digital Welcome Agent

Repository for the Dubai Digital Welcome Agent created for the UAE AI Agents Championship.

This repository is the agent's sandbox.

Everything inside `/agent` may be read, modified or created by the agent and its developers.

Research, meeting notes, competitor analysis, interviews and submissions belong in the shared Google Drive, not here.

---

## Repository Structure

```text
README.md  : human instructions only
.gitignore : security
agent/     : agent workspace
```

The README exists outside the sandbox so it remains stable and is not modified by the agent.

Everything the agent uses or creates belongs inside the `agent` folder.

Example:

```text
agent/
├── SOUL.md
├── AGENTS.md
├── knowledge/
├── memory/
├── outputs/
└── ...
```

---

## Git Rules

### 1. Never work directly on `main`

Personal branches have already been created:

```text
main
george
anton
claudia
vasilis
```

Switch to your branch before making changes.

Examples:

```bash
git checkout george
git checkout anton
git checkout claudia
git checkout vasilis
```

---

### 2. Pull before you start

Before making changes:

```bash
git pull
```

---

### 3. Push to your branch only

Examples:

```bash
git push origin george
git push origin anton
git push origin claudia
git push origin vasilis
```

Never push directly to `main`.

---

### 4. Use Pull Requests

When finished:

1. Push your branch.
2. Open a Pull Request.
3. Ask one teammate to review.
4. Merge into `main`.

---

### 5. Avoid editing the same file at the same time

Before working on a major file, send a message in WhatsApp.

Example:

> Modifying AGENTS.md for the next hour.

This prevents merge conflicts.

---

## File Naming

Use descriptive names.

Examples:

```text
SOUL.md
AGENTS.md
memory.md
user-profile-template.md
```

If creating versions in the same branch:

```text
..._v1.md
..._v2.md
..._v3.md
```

or

```text
..._GT.md
..._AD.md
..._CD.md
..._VD.md
```

Don't overwrite or delete important work without discussion.

---

## Safety Rules

Never commit:

- passwords
- API keys
- tokens
- login credentials
- personal data
- passport scans
- visa scans
- real phone numbers

Use sample data only.

---

### Secret Protection

A `.gitignore` file is included to prevent common secrets, temporary files and local development files from being committed accidentally.

Examples include:

- `.env` files
- API keys
- local caches
- virtual environments
- model files
- runtime outputs

The `.gitignore` helps, but it is not a guarantee.

Always check what you are committing before pushing:

```bash
git status
```

If you are unsure whether a file belongs in the repository, ask in WhatsApp first.

---

## Main idea

The Google Drive is for human collaboration.

This repository is for the agent.
