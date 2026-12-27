---
name: ctx-atlas-refs
description: Builds and maintains modular technical reference docs under `docs/` (or `docs/refs/` when product docs already exist) with `modules/` domain separation (file-to-folder promotion on semantic split), conditional config/testing/automation layers, and split/deduplication when offloading oversized `AGENTS.md` (flagged by `ctx-atlas-base`) or splitting complex domains. Respects existing doc conventions and keeps references synced when contracts or workflows change.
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
2. **Always Keep Business Domains Under `modules/`:** Keep code/domain docs
   inside `<docs-root>/modules/` so they never collide with `config/`,
   `testing/`, or `automation/` and never scatter loose across `docs/`.
3. **Promote Domains by Semantic Trigger First (File → Folder):** Small cohesive
   domains stay flat (`modules/<domain>.md`). Promote to
   `modules/<domain>/INDEX.md` + derived files whenever a domain spans distinct
   semantic boundaries — separate subdomains, multiple external API providers,
   legacy third-party quirks, distinct operational risks/stacks — or exceeds
   `~430 lines` / `~40 KB` (recursively if a subdomain splits further). Use
   readable traditional line breaks — never minify markdown onto single lines.
4. **Conditional Auxiliary Layers:** Only create `config/`, `testing/`, or
   `automation/` references when non-trivial files exist in the repository and
   justify technical analysis.
5. **Single Source of Truth & Pointers Over Dumps:** Each technical fact lives
   in one owner file only; other docs link to it. Reference `path#symbol` (or
   `path:Lstart-Lend`) — never paste long code blocks that go stale.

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

### Step 2: Inventory Layers, Semantic Split Check & Gate Conditional Guides

List 1–2 top levels of the repository (`Get-ChildItem`, `ls`), ignoring
`node_modules`, `.venv`, `.git`, `dist`, `build`, `target`, `__pycache__`.

Identify which root denominations exist beyond `src/` (e.g., `app/`, `lib/`,
`pkg/`, `internal/`, `cmd/`, `packages/*`, `apps/*`, `config/`, `infra/`,
`deploy/`, `.github/`, `tests/`, `e2e/`, `scripts/`, `tools/`, `jobs/`,
`migrations/`, `schemas/`).

Read [split-and-dedup.md](./references/split-and-dedup.md) when:

- Offloading an `AGENTS.md` flagged as overflowing by `ctx-atlas-base` (or the
  user) — `ctx-atlas-base` owns the `AGENTS.md` size safety net; or
- Any domain mixes distinct semantic contexts (multiple providers, legacy APIs,
  separate subdomains) or exceeds `~430 lines` / `~40 KB`.

Load the corresponding layer guide from `./references/` **only for layers proven
to exist with non-trivial complexity**:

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

1. **Discover boundaries & providers:** Use `rg` (or `Select-String` / grep) to
   locate exported module surfaces, external HTTP/SDK clients, webhook handlers,
   env lookups (`process.env`, `os.getenv`, `os.environ`, `Env::var`),
   cron/queue decorators, and test commands (`package.json`, `pyproject.toml`,
   `Makefile`).
2. **Read contracts, not everything:** Read interfaces, schemas, route tables,
   config loaders, and entry functions only as needed to document inputs,
   outputs, invariants, and side effects.
3. **Large / monolithic source files (`> ~400–500 lines` or mixed duties):** Do
   not dump or full-read giant files at once. Scan definitions/markers first
   (`rg` for `class`, `def`, `function`, `fn`, `func`, routes, or section
   comments) and map **symbol + line-range anchors** (`path:Lstart-Lend`) per
   responsibility so future sessions can read only the exact slice.
4. **Zero secret leakage:** Never copy real credentials, tokens, `.env` values,
   or private keys into reference docs — document variable **names** and
   expected formats only.

### Step 4: Generate Router & Domain References (Plus Optional `AGENTS.md` Bridge)

1. Create or update `<docs-root>/INDEX.md` using
   [index.template.md](./resources/index.template.md) so an agent can jump
   straight to the right domain file or domain hub (`modules/<domain>/INDEX.md`)
   in one lookup.
2. Create or update only the needed files under:
   - `modules/` — flat `<domain>.md` when small; `modules/<domain>/INDEX.md` +
     derived files (`<subdomain>.md`, `provider-<name>.md`, `legacy-<api>.md`)
     when split.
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
- Sync rule: if a task changes public contracts, external providers/webhooks, required envs/infra, test suites/fixtures, or critical scripts/jobs — or introduces a **new** complex module, provider, or critical automation — update or create the matching doc (and register/update `INDEX.md`).
<!-- ctx-atlas-refs:end -->
```

If `AGENTS.md` does not exist, do **not** create one — keep `ctx-atlas-refs`
self-contained under `<docs-root>/`.

### Step 5: Mandatory Sync Gate

Whenever `ctx-atlas-refs` is active during code, config, test, or script work:

1. Run `git status --short` before concluding.
2. **Update or create** only the affected reference file(s) (and register or
   update `<docs-root>/INDEX.md` and domain `INDEX.md` if added, removed,
   renamed, or promoted to a folder) whenever a change:
   - Alters public module contracts, state transitions, or data flows.
   - Alters external API/provider integrations, webhooks, or error mappings.
   - Alters required env vars, infra/CI pipelines, or deployment behavior.
   - Alters test suite commands, shared fixtures/mocks, or prerequisites.
   - Alters standalone scripts, crons, workers, migrations, or side-effect risks.
   - **Introduces a new** complex module/domain, external API provider, legacy
     integration, non-trivial test harness, or critical automation not yet
     documented (create the new doc — or promote the parent domain to a folder
     — and register it in `INDEX.md`).
   - Significantly shifts sections in a mapped large/monolithic source file
     (refresh its `symbol + path:Lstart-Lend` anchors).
3. Check whether a touched domain now spans distinct semantic contexts (new
   provider, legacy quirk, separate subdomain) or exceeded `~430 lines` /
   `~40 KB`; if so, apply [split-and-dedup.md](./references/split-and-dedup.md).
   (`AGENTS.md` size monitoring stays in `ctx-atlas-base`.)
4. **Skip updates** for internal refactors, formatting changes, or bugfixes that
   leave contracts, flows, and operational behavior intact.

## Validation Checklist

Before finishing:

1. Existing `docs/` conventions (if any) were respected without creating
   conflicting folders.
2. All domain/module docs live inside `<docs-root>/modules/` (flat only when
   small; promoted to `modules/<domain>/INDEX.md` + derived files when split).
3. No empty or trivial `config/`, `testing/`, or `automation/` docs were
   created.
4. No duplicated facts across derived docs; every file path, relative link,
   symbol pointer, and large-file line-range anchor resolves on disk, and no
   secret values were written.
5. Any **new** complex module, external provider, or critical automation added
   during the task has a reference doc registered in `INDEX.md`.
6. If root `AGENTS.md` existed, only the `<!-- ctx-atlas-refs:start/end -->`
   block was added/updated (and manual text was never moved without approval).
