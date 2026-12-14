# Guide: `modules/` References (Complex Domains & Providers)

Load this guide when documenting complex application modules (`src/`, `app/`,
`lib/`, `pkg/`, `internal/`, `packages/*`, etc.) or multi-provider integrations.

## Splitting Rules

1. **Separate by Complexity & External Provider:**
   - If a system integrates multiple external APIs (e.g., Stripe + Asaas + Pix,
     or multiple LLM/SMS/auth providers), create **one reference per provider**
     plus a shared core doc if there is a common orchestrator/interface (e.g.,
     `payments-core.md`, `provider-stripe.md`, `provider-asaas.md`).
2. **Focus on High-Risk / Non-Obvious Logic:**
   - Prioritize billing, auth/permissions, state machines, queues, webhook
     idempotency, rate limiting, and cross-service orchestration.
   - Do **not** create docs for simple DTOs, formatters, or thin CRUD endpoints.
3. **Keep Size Bounded:** Target 60–120 lines per module reference. If a single
   doc grows past ~150 lines, split by sub-domain.

## Standard Section Layout (`<docs-root>/modules/<topic>.md`)

```markdown
# Module: <Domain or Provider Name>

- **Scope:** <what this module/provider owns>
- **Out of Scope:** <what belongs to sibling modules>

## Key Files & Symbols

| File | Symbol / Export | Role |
| :--- | :--- | :--- |
| `<path/to/file>` | `<ClassOrFn>` | `<responsibility>` |

## Core Flow (Inputs -> Side Effects -> Outputs)

1. **Trigger / Entry:** <route, event, caller, or queue>
2. **Processing / State Transitions:** <validations, retries, state changes>
3. **External Calls & Side Effects:** <DB writes, API calls, emitted events>

## Contracts, Webhooks & Invariants

- **Idempotency / Retry:** <keys, dedup strategy, failure handling>
- **Error Mapping / Edge Cases:** <provider codes, timeouts, fallbacks>
- **Dependencies:** <other modules or config keys this relies on>
```
