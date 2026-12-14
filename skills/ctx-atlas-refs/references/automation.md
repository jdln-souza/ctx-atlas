# Guide: `automation/` References (Conditional)

Load this guide **only** when the repository contains standalone scripts,
internal CLIs, scheduled jobs/crons, background workers, or critical database
migrations/seeds (`scripts/`, `tools/`, `bin/`, `automation/`, `jobs/`, `cron/`,
`migrations/`, `seeds/`).

Skip creating `automation/` docs if scripts are trivial one-liners already clear
from `package.json` or `Makefile`.

## Standard Section Layout (`<docs-root>/automation/<topic>.md`)

```markdown
# Automation: <Script, Job, or Migration Group>

- **Scope:** <operational tasks, scheduled jobs, or data migrations covered>

## Jobs & Scripts Inventory

| Path / Command | Trigger | Reads From | Mutates / Side Effects |
| :--- | :--- | :--- | :--- |
| `<scripts/sync.py>` | `<manual / cron / queue>` | `<API / DB / files>` | `<writes table X, calls API Y>` |

## Safety & Execution Rules

- **Dry-Run Support:** <flag/env for safe preview, or `none — mutates directly`>
- **Idempotency:** <safe to re-run or one-shot only>
- **Target Scope / Production Risk:** <rate limits, batch limits, locks, prod warnings>
- **Required Env / Auth:** <env var names or role required to execute>
```
