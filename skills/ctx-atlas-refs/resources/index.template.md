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
- **Sync rule:** If a change alters public contracts, external providers/webhooks, required envs/infra, test suites/fixtures, or critical scripts/jobs — or introduces a **new** complex module, external provider, or critical automation — update or create the matching doc (and register/update this `INDEX.md`).
- **Last structural sync:** `<YYYY-MM-DD>` (`<short-commit-or-init>`)
