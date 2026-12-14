# Guide: `testing/` References (Conditional)

Load this guide **only** when the repository has non-trivial test setups
(`tests/`, `test/`, `__tests__/`, `e2e/`, `integration/`, shared `fixtures/`,
`mocks/`, or external test dependencies like Docker/DBs).

Skip creating `testing/` docs if the project has no tests or only a single
self-explanatory unit test command.

## Standard Section Layout (`<docs-root>/testing/<topic>.md`)

```markdown
# Testing: <Suite or Harness Name>

- **Scope:** <unit / integration / e2e / contract coverage>

## Suites & Commands

| Suite | Command | Target / Scope | Prerequisites |
| :--- | :--- | :--- | :--- |
| `<unit>` | `<exact command>` | `<paths covered>` | `<none / DB / mock server>` |

## Shared Fixtures, Mocks & Harnesses

| Path | Provides | Used By |
| :--- | :--- | :--- |
| `<tests/fixtures/...>` | `<seed data, fake provider, test server>` | `<which suites>` |

## Environment & Isolation Rules

- **Test Env / DB:** <how test DB/state is reset or isolated>
- **External APIs:** <mocked vs sandbox; what must never hit production>
- **Known Flakes / Constraints:** <serial execution requirements, timeouts>
```
