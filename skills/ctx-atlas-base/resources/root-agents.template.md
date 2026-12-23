<!-- ctx-atlas:start -->
# Project Context — <project-name>

> Maintained by `ctx-atlas-base`. Use readable line breaks; if approaching `>= 20 KB` / `~250 lines` (runtime caps at `24,000` bytes), offload deep module references to `docs/` via `ctx-atlas-refs`.
> Do not delete manual rules outside `ctx-atlas` markers.

## Objective & Scope

- **Purpose:** <1-2 sentences stating what this project does and solves>
- **Consumers:** <who/what invokes this project (CLI users, HTTP clients, workers, internal service)>
- **Out of Scope:** <what this repository explicitly does not handle>

## Entrypoints

| Entrypoint | Kind | Routes into | Notes |
| :--- | :--- | :--- | :--- |
| `<path/to/entry>` | `<CLI / HTTP / Worker / Main / Script>` | `<next module or layer>` | `<bootstraps X, mounts Y>` |

## Core Files

| File | Purpose | Entered / Consumed by |
| :--- | :--- | :--- |
| `<path/to/file>` | `<core responsibility>` | `<entrypoint or module>` |

## Directory Map

| Directory | Responsibility | Local `AGENTS.md` |
| :--- | :--- | :--- |
| `<dir/>` | `<boundary and domain owned by this directory>` | `<yes (./<dir>/AGENTS.md) | no>` |

## Context Sync Rule

- Update this `ctx-atlas` block (and any affected subdirectory `AGENTS.md`) before finishing any task that adds, removes, renames, or repurposes entrypoints, core files, directory responsibilities, or project objectives.
- Skip updates for internal bugfixes, formatting edits, or refactors that keep all boundaries intact.

- **Last structural sync:** `<YYYY-MM-DD>` (`<short-commit-or-init>`) | **Scope mode:** `<root-only | root+subs>`
<!-- ctx-atlas:end -->
