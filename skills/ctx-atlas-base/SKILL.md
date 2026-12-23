---
name: ctx-atlas-base
description: Creates and maintains concise `AGENTS.md` context indexes at project root (or root plus selected subdirectories) so agents load structural orientation automatically (objective, entrypoints and downstream targets, core files, directory responsibilities). Validates target paths and existing `AGENTS.md` files before writing, preserves manual rules via delimited blocks, and syncs on structural changes.
---

# ctx-atlas-base

Standalone base-level context indexer built directly on `AGENTS.md` rules.
Because `AGENTS.md` files are loaded natively by the agent runtime along the
directory path up to the repository root, this skill gives future sessions zero-hop
structural context without requiring `docs/` trees, vector stores, or AST
graph servers.

## Core Runtime Constraints

Keep these runtime behaviors in mind whenever creating or updating `AGENTS.md`:

1. **Upward Discovery Only:** When a session starts at the repository root, the
   runtime loads `./AGENTS.md`, **not** subdirectory `AGENTS.md` files
   (subdirectory files load automatically only when working inside that
   subdirectory). Therefore, when subdirectories have their own `AGENTS.md`, the
   root `AGENTS.md` must explicitly list them in its `Directory Map`.
2. **Budget Discipline (Size Safety Net — Owned by `ctx-atlas-base`):**
   Individual rule files cap at `24 KB` (`24,000` bytes) and all always-on
   rules share a `20,000`-token aggregate budget. Keep normal readable line
   breaks (do not minify prose onto single lines). If root `AGENTS.md` approaches
   **`>= 20 KB`** (or **`~250 lines`**) as features grow, flag it and offload
   deep module/domain references to `docs/` using `ctx-atlas-refs` — never dump
   deep reference prose into subdirectory `AGENTS.md` files. Keep each
   subdirectory `AGENTS.md` concise (`<= ~50 lines`).
3. **Zero Destructive Overwrites:** Never overwrite existing human-written
   rules in `AGENTS.md`. Always isolate skill-managed content inside
   `<!-- ctx-atlas:start -->` and `<!-- ctx-atlas:end -->`.

## Mandatory 5-Step Workflow

### Step 1: Select Scope Mode

Before deep inspection or writing any file, determine which mode applies:

- **`root-only`:** Create/update only `./AGENTS.md` at the repository root.
- **`root+subs`:** Create/update `./AGENTS.md` plus `AGENTS.md` inside specific,
  high-value subdirectories chosen by **semantic triggers** (never by file size
  alone and never every folder indiscriminately). Create a subdirectory
  `AGENTS.md` when a directory has any of:
  1. **Distinct stack / runtime / toolchain** (e.g., `api/` Python vs `web/`
     Node vs `cpp/` CMake).
  2. **Distinct security or operational risk** (e.g., `infra/`, `deploy/`,
     `cron/`, `migrations/`, `scripts/` touching production or hardware).
  3. **Isolated workspace or domain** (e.g., monorepo `apps/*`, `packages/*`,
     or an area worked on independently without the rest of the repo).
  4. **Exclusive or conflicting local rules** (conventions, test commands, or
     architecture that do not apply to sibling directories).

If the user did not explicitly choose `root-only` vs `root+subs`, inspect 1–2
directory levels first and ask or confirm the target mode and directory list
before writing multiple files.

### Step 2: List Targets & Pre-Flight Existence Check (Required)

Before creating or editing any `AGENTS.md`:

1. Build the exact list of target directories/subdirectories (e.g., `./`,
   `src/api/`, `src/workers/`).
2. Check each target path on disk for existing `AGENTS.md` and `GEMINI.md`
   files.
3. Report the target table before writing:
   - Target path (`<dir>/AGENTS.md`)
   - Action (`create` vs `merge inside <!-- ctx-atlas:start/end -->`)
   - Conflict note if `GEMINI.md` or existing manual `AGENTS.md` rules exist.

### Step 3: Explicit Tooling Inspection (No Full-Repo Reads)

Gather only structural facts using the narrowest tool:

1. **Directory layout:** List 1–2 levels (`Get-ChildItem`, `ls`, or file list),
   skipping `node_modules`, `.venv`, `.git`, `dist`, `build`, `target`,
   `__pycache__`.
2. **Manifests:** Read root manifests (`package.json`, `pyproject.toml`,
   `Cargo.toml`, `go.mod`, `*.csproj`, `docker-compose.yml`) to confirm runtime,
   scripts, and package boundaries.
3. **Entrypoint search:** Use `rg` (or text search) to locate `main`, server
   listeners, CLI parsers, routers, job schedulers, and exported module barrels.
4. **Edge-only reads:** Read only enough of each entrypoint or module boundary
   file to state **what it is for** and **where it hands off / routes into**.

### Step 4: Differentiated Content Generation

- **Root (`./AGENTS.md`):** Use
  [root-agents.template.md](./resources/root-agents.template.md). Include project
  objective/scope, entrypoints + downstream targets, core files (purpose +
  who enters/consumes them), directory map (indicating which subdirectories
  have a local `AGENTS.md`), and the sync rule.
- **Subdirectories (`<sub-dir>/AGENTS.md`, only in `root+subs` mode):** Use
  [sub-agents.template.md](./resources/sub-agents.template.md). Include **only**
  the local context of the modules inside that directory (directory ownership,
  key modules/files, local inputs -> outputs). **Do not** repeat the project-wide
  objective, global stack, or sibling directories inherited from root.

#### Safe Merge Rule for Existing `AGENTS.md`

- If `AGENTS.md` does **not** exist: create it with the template block.
- If `AGENTS.md` exists **with** `<!-- ctx-atlas:start -->` and
  `<!-- ctx-atlas:end -->`: replace only the text between those markers.
- If `AGENTS.md` exists **without** markers: keep 100% of existing content
  untouched and append the `<!-- ctx-atlas:start --> ... <!-- ctx-atlas:end -->`
  block at the end (separated by a blank line).

### Step 5: Mandatory Sync Gate (Context Change Rule)

Whenever `ctx-atlas-base` is active during code or structural work:

1. Before finishing, run `git status --short` (or review modified/created/deleted
   paths).
2. **Update the affected `AGENTS.md` block(s)** before replying whenever any of
   the following changed:
   - Entrypoint added, removed, renamed, or routed to a different module/layer.
   - Core file or subdirectory key module added, removed, moved, or repurposed.
   - Tracked directory added, removed, renamed, or changed responsibility.
   - Project objective, consumers, or scope changed.
3. **Do not update** for internal bugfixes, formatting tweaks, or private
   refactors that leave entrypoints, module boundaries, directory roles, and
   objectives unchanged.
4. **Overflow handoff to `ctx-atlas-refs`:** If root `AGENTS.md` approaches
   `>= 20 KB` (or `~250 lines`) after structural updates, recommend moving deep
   module details, external provider docs, and legacy quirks into `docs/` via
   `ctx-atlas-refs` rather than expanding `AGENTS.md`.

## Validation Checklist

Verify before concluding:

1. Target directory list was validated for existing `AGENTS.md` / `GEMINI.md`
   prior to writing.
2. Any pre-existing manual content in `AGENTS.md` outside `ctx-atlas` markers
   remained intact.
3. Every path in `Entrypoints`, `Core Files`, `Directory Map`, and `Key Modules`
   exists on disk.
4. Subdirectory `AGENTS.md` files (if any) contain only local module context and
   are indexed in root `AGENTS.md`.
5. Each generated/updated `AGENTS.md` uses readable line breaks and stays
   within safe limits (root `< 20 KB` / `<= ~250 lines`, sub `<= ~50 lines`).
