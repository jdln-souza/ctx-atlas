# Guide: `config/` References (Conditional)

Load this guide **only** when the repository has non-trivial configuration,
multi-environment profiles, infrastructure (`infra/`, `deploy/`, `docker/`,
`k8s/`, `terraform/`), or CI/CD pipelines (`.github/workflows/`).

Skip creating `config/` docs for single-file trivial setups.

## Security Floor

- **Never** write real API keys, passwords, tokens, connection strings, or
  `.env` secret values into documentation.
- Document **variable names**, types, defaults, and purpose only.

## Standard Section Layout (`<docs-root>/config/<topic>.md`)

```markdown
# Config & Infra: <Topic (e.g., Runtime Envs, Docker/Deploy, CI)>

- **Scope:** <which environments, services, or pipelines this covers>

## Config Sources & Precedence

| Source | Purpose | Scope / Environment |
| :--- | :--- | :--- |
| `<path/to/config>` | `<what it configures>` | `<dev / staging / prod / CI>` |

## Environment Variables Matrix

| Variable | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `<VAR_NAME>` | `<yes/no>` | `<default or none>` | `<effect on runtime>` |

## Build, Runtime & Deployment Notes

- **Ports / Bindings / Volumes:** <non-obvious runtime bindings>
- **CI / Deploy Pipeline:** <triggers, build steps, target environment>
- **Gotchas:** <ordering constraints, build-time vs runtime vars>
```
