# Technical Reference Index — <project-name>

> Maintained by `ctx-atlas-refs`. Open only the reference matching your task before reading deep source code.

## Reference Map

| Category | Topic / Domain | Reference File | Open When | Key Source Paths |
| :--- | :--- | :--- | :--- | :--- |
| `modules` | `<domain-or-hub>` | [file](./modules/<domain>.md) | `<task trigger / symptom>` | `<src/...>` |

## Conventions

- All business/code domain docs live under `modules/` (flat `<domain>.md` while small; `modules/<domain>/INDEX.md` + derived files once split).
- Each technical fact has one owner doc; other docs only link to it.
- `config/`, `testing/`, and `automation/` sections are included only when non-trivial layers exist in the repository.
- **Sync rule:** If a change alters public contracts, external providers/webhooks, required envs/infra, test suites/fixtures, or critical scripts/jobs, update only the matching doc (and this `INDEX.md` if added, removed, or promoted to a folder).
- **Last structural sync:** `<YYYY-MM-DD>` (`<short-commit-or-init>`)
