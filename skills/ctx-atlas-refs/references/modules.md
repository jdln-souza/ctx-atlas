# Guide: `modules/` References (Complex Domains & Providers)

Load this guide when documenting complex application modules (`src/`, `app/`,
`lib/`, `pkg/`, `internal/`, `packages/*`, etc.) or multi-provider integrations.

## Hierarchy & Splitting Rules (Under `<docs-root>/modules/`)

Always place business/code domain docs inside `<docs-root>/modules/` so they
never collide with `config/`, `testing/`, or `automation/` and never scatter
loose across `<docs-root>/`.

1. **Semantic Promotion First (No 1-File Folders):**
   - **Single cohesive domain** (stays small and single-purpose): keep one file
     `<docs-root>/modules/<domain>.md`.
   - **Split domain** (distinct subdomains, multiple external providers,
     isolated legacy API quirks, distinct stack/security boundaries, or
     `> ~430 lines` / `~40 KB`): promote to **`<docs-root>/modules/<domain>/`**
     with:
     - `INDEX.md` — domain hub holding shared concepts/states, high-level
       relationships between subdomains, and the routing table.
     - Derived files (`<subdomain>.md`, `provider-<name>.md`, `legacy-<api>.md`)
       — each owns only its own logic plus short links (`← upstream`, `→ downstream`).
   - **Recursive promotion:** apply the same semantic trigger (or `> ~430 lines`
     / `~40 KB` read-window ceiling) recursively to promote
     `<domain>/<subdomain>/INDEX.md` + sub-files.
   - Write traditional readable markdown with normal line breaks (do not strip
     newlines to dodge byte limits).
2. **Separate by Complexity & External Provider:**
   - For multiple external APIs (e.g., Stripe + Asaas + Pix), create **one
     reference per provider** plus a hub/core doc if there is a shared
     orchestrator (`modules/payments/INDEX.md`, `provider-stripe.md`,
     `provider-asaas.md`).
   - Isolate legacy third-party integrations into `legacy-<api>.md` so quirks
     and workarounds do not pollute modern domain docs.
3. **Focus on High-Risk / Non-Obvious Logic:**
   - Prioritize billing, auth/permissions, state machines, queues, webhook
     idempotency, rate limiting, and cross-service orchestration.
   - Do **not** create docs for simple DTOs, formatters, or thin CRUD endpoints.
4. **No Duplicated Context:**
   - Cross-domain context lives in the domain hub (`INDEX.md`); derived files
     never recopy sibling logic. See [split-and-dedup.md](./split-and-dedup.md)
     when splitting oversized files.
5. **Large / Monolithic Source Files (`> ~400–500 lines` or mixed duties):**
   - Never force future sessions to read a 1,500-line file end-to-end.
   - Scan definitions/section markers (`rg`) and record a compact **Line-Range
     Anchor Map** pairing **symbol name + approximate line span**
     (`path:Lstart-Lend` + `SymbolName`) for each responsibility inside the file.
   - Pairing the symbol with the range prevents silent drift if lines shift
     later; refresh line spans only when structural edits move sections
     materially.

## Standard Section Layout (`<docs-root>/modules/<domain>.md` or `<domain>/<topic>.md`)

```markdown
# Module: <Domain or Provider Name>

- **Scope:** <what this module/provider owns>
- **Out of Scope:** <what belongs to sibling modules>

## Key Files & Symbols

| File | Symbol / Export | Role |
| :--- | :--- | :--- |
| `<path/to/file>` | `<ClassOrFn>` | `<responsibility>` |

## Large-File Section Map *(only when a core file exceeds ~400–500 lines)*

| File & Range | Anchor Symbol / Marker | Responsibility |
| :--- | :--- | :--- |
| `<path/to/monolith.ext:L1-L240>` | `<validatePayload / Auth block>` | `<input validation & guards>` |

## Core Flow (Inputs -> Side Effects -> Outputs)

1. **Trigger / Entry:** <route, event, caller, or queue>
2. **Processing / State Transitions:** <validations, retries, state changes>
3. **External Calls & Side Effects:** <DB writes, API calls, emitted events>

## Contracts, Webhooks & Invariants

- **Idempotency / Retry:** <keys, dedup strategy, failure handling>
- **Error Mapping / Edge Cases:** <provider codes, timeouts, fallbacks>
- **Dependencies:** <other modules or config keys this relies on>
```
