# Guide: Split & Deduplication (Oversized Context Files)

Load this guide when an existing `AGENTS.md` or reference doc exceeds safe size
thresholds and must be split into derived docs under `docs/modules/` without
losing facts or duplicating content.

## When to Trigger Split & Deduplication

1. **Semantic triggers (primary — applies regardless of file size):**
   - **Distinct stack / runtime / toolchain** mixed in one doc.
   - **Distinct security or operational risk** (e.g., production crons,
     migrations, hardware scripts).
   - **Separate subdomains or isolated workspaces** that are worked on
     independently (e.g., `vendas`, `leads`, `indicacoes`).
   - **External providers or legacy API quirks** (`provider-<name>.md`,
     `legacy-<api>.md`) that would pollute modern domain work.
2. **Offload from `AGENTS.md`:** `ctx-atlas-base` owns the `AGENTS.md` size
   safety net (`>= 20 KB` / `~250 lines` before the `24,000`-byte runtime cap).
   Run this protocol when `ctx-atlas-base` (or the user) flags an `AGENTS.md`
   to offload deep references into `docs/`.
3. **Reference doc readability ceiling (secondary):** `docs/**/*.md` exceeding
   `~430 lines` / `~40 KB` (keeps each file within a single `read_file` window
   of `800 lines` / `46,080 bytes`).
- **Formatting:** keep traditional readable line breaks when authoring or
  updating `.md` files (do not collapse lines to game thresholds).

## 4-Phase Split & Dedup Protocol

### Phase 1: Inventory & Classify Headings

Parse the oversized file by `##` / `###` sections and classify each block:

- **Global / Invariant:** applies repo-wide or domain-wide → stays in the parent
  (`AGENTS.md` or `<domain>/INDEX.md`).
- **Subdomain:** belongs to one specific functional area → moves to a derived
  doc (e.g., `docs/modules/<domain>/<subdomain>.md`).
- **Legacy / External Provider:** third-party API calls, legacy workarounds,
  payload quirks, retries → isolate into `legacy-<api>.md` or `provider-<name>.md`
  so modern domain work is not polluted.
- **Duplicate / Overlap:** repeated rule across sections or already documented
  elsewhere → consolidate into a single owner.

### Phase 2: Compare Against Existing Derived Docs

1. Read `<docs-root>/INDEX.md` and list `<docs-root>/modules/` recursively.
2. If a derived file already covers a topic (e.g., `leads.md` already exists),
   **merge into it** instead of creating a duplicate sibling (`financeiro-leads.md`).
3. If the oversized file is `AGENTS.md` containing human-written rules outside
   `<!-- ctx-atlas*:start/end -->`, **present the proposed split table and get
   confirmation before moving manual text**.

### Phase 3: Promote & Assign Single Source of Truth

Apply the `docs/modules/` hierarchy rule:

- Domain with 1 file (`<= ~430 lines` / `~40 KB`) → `docs/modules/<domain>.md`.
- Domain needing split (`>= 2` derived topics or `> ~430 lines` / `~40 KB`) →
  promote to **`docs/modules/<domain>/`** containing:
  - `INDEX.md` — domain hub with shared concepts/states and routing table to
    every derived doc (high-level relationship map only, no copied details).
  - `<subdomain>.md` / `provider-<name>.md` / `legacy-<api>.md` — owns only its
    own logic plus short cross-links (`← upstream`, `→ downstream`).
- Apply recursively if a derived file later exceeds `~430 lines` / `~40 KB`
  (`docs/modules/<domain>/<subdomain>/INDEX.md`).

**Boundary tie-breaker (e.g., `leads` → `vendas`):**

- The **caller/initiator** owns the transition description (`leads.md`: *"when
  qualified, calls `CreateSale()` — contract in [vendas.md](./vendas.md)"*).
- The **callee** owns only its entry contract (`vendas.md`), never repeating
  the upstream funnel.

### Phase 4: Post-Split Verification Gate

Confirm before finishing:

1. **Zero lost facts:** every technical rule/invariant from the original file
   either remains in the parent or lives in exactly one derived owner.
2. **Zero literal duplication:** shared tables/statuses/auth live in one owner
   only; other files link to it (`[label](./path.md#section)`).
3. **Targets hit:** each derived doc stays focused on one semantic owner (and
   within `~430 lines` / `~40 KB` for single-call reads). `AGENTS.md` overflow
   verification belongs to `ctx-atlas-base`.
4. **Links valid:** every relative link in `<docs-root>/INDEX.md`, domain hubs,
   and derived files resolves on disk.
