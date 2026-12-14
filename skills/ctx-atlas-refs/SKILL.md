---
name: ctx-atlas-refs
description: Builds and maintains modular technical reference docs under `docs/` (or `docs/refs/` when product docs already exist) for complex code domains, multi-provider APIs, and conditional config, testing, and automation layers. Respects existing project doc conventions, avoids trivial file-by-file dumps, loads domain guides on demand, and keeps references synced when contracts or workflows change.
---

# ctx-atlas-refs

Medium-tier agentic RAG skill that slices deep technical context into focused,
on-demand reference files under `docs/` without bloating `AGENTS.md` or copying
volatile source code.

This skill is **fully independent** of `ctx-atlas-base`: it works with or
without `AGENTS.md`, using `<docs-root>/INDEX.md` as its primary topic router.

## Core Principles

1. **Respect Existing `docs/` Conventions:** Inspect existing documentation
   directories before creating anything. Never create a competing folder or
   break local formatting rules.
2. **Slice by Complexity Boundary, Not by File:** Document high-complexity
   domains, critical business modules (e.g., payments, auth, state machines),
   separate external API providers (`provider-stripe.md`, `provider-asaas.md`),
   and critical system automations. Skip trivial helpers and plain CRUDs.
3. **Conditional Auxiliary Layers:** Only create `config/`, `testing/`, or
   `automation/` references when non-trivial files exist in the repository and
   justify technical analysis.
4. **Pointers Over Code Dumps:** Reference `path#symbol` (or `path:Lstart-Lend`)
   and explain contracts/flows; never paste long code blocks that go stale.

## Mandatory 5-Step Workflow

### Step 1: Detect Documentation Standard & Root Target

Check the workspace root for existing documentation folders (`docs/`,
`Documentações/`, `documentation/`, `doc/`) and local doc rule files
(`CLAUDE.md`, `README.md` inside docs):

- **No `docs/` exists:** Use `docs/` as root (`docs/INDEX.md`).
- **`docs/` exists with technical/module docs:** Follow its exact folder
  naming, language, and formatting conventions; place or integrate `INDEX.md`
  there without breaking existing files.
- **`docs/` exists only for end-user/product manuals:** Isolate agent technical
  references in `docs/refs/` (`docs/refs/INDEX.md`) so product docs and
  engineering references never collide.

### Step 2: Inventory Layers & Gate Conditional Guides

List 1–2 top levels of the repository (`Get-ChildItem`, `ls`), ignoring
`node_modules`, `.venv`, `.git`, `dist`, `build`, `target`, `__pycache__`.

Identify which root denominations exist beyond `src/` (e.g., `app/`, `lib/`,
`pkg/`, `internal/`, `cmd/`, `packages/*`, `apps/*`, `config/`, `infra/`,
`deploy/`, `.github/`, `tests/`, `e2e/`, `scripts/`, `tools/`, `jobs/`,
`migrations/`, `schemas/`).

Load the corresponding guide from `./references/` **only for layers proven to
exist with non-trivial complexity**:

- Complex code modules, domains, or multiple external providers → read
  [modules.md](./references/modules.md)
- Non-trivial env matrices, infra, Docker/K8s, or CI/CD → read
  [config.md](./references/config.md)
- Non-trivial test suites, harnesses, fixtures, or E2E setups → read
  [testing.md](./references/testing.md)
- Standalone scripts, crons, workers, or critical migrations → read
  [automation.md](./references/automation.md)

Do **not** create empty category folders or reference files for layers that are
absent or trivial.

### Step 3: Explicit Tooling Inspection (Targeted Reads Only)

Use narrow searches before opening implementation files:

1. **Discover boundaries & providers:** Use `rg` to locate exported module
   surfaces, external HTTP/SDK clients, webhook handlers, env lookups
   (`process.env`, `os.getenv`, `os.environ`, `Env::var`), cron/queue
   decorators, and test commands (`package.json`, `pyproject.toml`, `Makefile`).
2. **Read contracts, not everything:** Read interfaces, schemas, route tables,
   config loaders, and entry functions only as needed to document inputs,
   outputs, invariants, and side effects.
3. **Zero secret leakage:** Never copy real credentials, tokens, `.env` values,
   or private keys into reference docs — document variable **names** and
   expected formats only.

### Step 4: Generate Router & Domain References (Plus Optional `AGENTS.md` Bridge)

1. Create or update `<docs-root>/INDEX.md` using
   [index.template.md](./resources/index.template.md) so an agent can jump
   straight to the right domain file in one lookup.
2. Create or update only the needed files under:
   - `modules/` (use/contract docs for complex modules & separate providers)
   - `config/` *(conditional)*
   - `testing/` *(conditional)*
   - `automation/` *(conditional)*
3. **Optional `AGENTS.md` Bridge:** If a root `AGENTS.md` already exists in the
   project, insert or update a compact pointer block inside `AGENTS.md` using
   isolated markers (never alter manual rules or `ctx-atlas` base blocks):

```markdown
<!-- ctx-atlas-refs:start -->
## Technical References (`docs/`)
- Topic router: [<docs-root>/INDEX.md](./<docs-root>/INDEX.md)
- Open only the domain/layer doc relevant to the task before deep-reading code.
<!-- ctx-atlas-refs:end -->
```

If `AGENTS.md` does not exist, do **not** create one — keep `ctx-atlas-refs`
self-contained under `<docs-root>/`.

### Step 5: Mandatory Sync Gate

Whenever `ctx-atlas-refs` is active during code, config, test, or script work:

1. Run `git status --short` before concluding.
2. Update **only** the affected reference file(s) (and `<docs-root>/INDEX.md` if
   a domain file was added, removed, or renamed) whenever a change alters:
   - Public module contracts, state transitions, or data flows.
   - External API/provider integrations, webhooks, or error mappings.
   - Required env vars, infra/CI pipelines, or deployment behavior.
   - Test suite commands, shared fixtures/mocks, or prerequisites.
   - Standalone scripts, crons, workers, migrations, or side-effect risks.
3. **Skip updates** for internal refactors, formatting changes, or bugfixes that
   leave contracts, flows, and operational behavior intact.

## Validation Checklist

Before finishing:

1. Existing `docs/` conventions (if any) were respected without creating
   conflicting folders.
2. No empty or trivial `config/`, `testing/`, or `automation/` docs were
   created.
3. Complex providers/subdomains are separated cleanly instead of crammed into
   one giant doc.
4. Every file path and symbol pointer cited in `<docs-root>/` exists on disk,
   and no secret values were written.
5. If root `AGENTS.md` existed, only the `<!-- ctx-atlas-refs:start/end -->`
   block was added/updated.
