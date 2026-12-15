#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILLS_ROOT = path.resolve(__dirname, "..", "skills");

function discoverSkills() {
  if (!fs.existsSync(SKILLS_ROOT)) {
    return [];
  }
  return fs
    .readdirSync(SKILLS_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => fs.existsSync(path.join(SKILLS_ROOT, name, "SKILL.md")))
    .sort();
}

function printHelp(available) {
  console.log(`ctx-atlas - Install ctx-atlas skills (Node/Bun, physical copy)

Usage:
  ctx-atlas --global [--only <names>] [--dry-run]
  ctx-atlas --project [--only <names>] [--dry-run]
  ctx-atlas --dir <path> [--only <names>] [--dry-run]
  ctx-atlas --remove (--global | --project | --dir <path>) [--only <names>]
  ctx-atlas --list

Options:
  -g, --global       Target ~/.agents/skills
  -p, --project      Target ./.agents/skills (current working directory)
      --dir <path>   Custom target skills directory
      --only <list>  Comma-separated skill names or suffixes (e.g. base,refs)
      --remove       Uninstall selected skills from target directory
      --dry-run      Print planned actions without writing or deleting files
  -l, --list         List bundled skills
  -h, --help         Show this help

Bundled skills:
${available.map((s) => `  - ${s}`).join("\n") || "  (none)"}`);
}

function parseArgs(argv) {
  const opts = {
    global: false,
    project: false,
    dir: null,
    only: [],
    remove: false,
    dryRun: false,
    list: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-g" || arg === "--global") {
      opts.global = true;
    } else if (arg === "-p" || arg === "--project") {
      opts.project = true;
    } else if (arg === "--dir") {
      const next = argv[++i];
      if (!next) throw new Error("--dir requires a path argument");
      opts.dir = path.resolve(next);
    } else if (arg === "--only") {
      const next = argv[++i];
      if (!next) throw new Error("--only requires one or more skill names");
      opts.only.push(
        ...next
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      );
    } else if (arg === "--remove" || arg === "--uninstall") {
      opts.remove = true;
    } else if (arg === "--dry-run") {
      opts.dryRun = true;
    } else if (arg === "-l" || arg === "--list") {
      opts.list = true;
    } else if (arg === "-h" || arg === "--help") {
      opts.help = true;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

function resolveSelection(requested, available) {
  if (requested.length === 0) return available;
  const resolved = [];
  for (const raw of requested) {
    if (available.includes(raw)) {
      resolved.push(raw);
      continue;
    }
    const prefixed = `ctx-atlas-${raw}`;
    if (available.includes(prefixed)) {
      resolved.push(prefixed);
      continue;
    }
    throw new Error(
      `Unknown skill "${raw}". Available: ${available.join(", ")}`
    );
  }
  return [...new Set(resolved)];
}

function resolveTargetRoot(opts) {
  const modes = [opts.global, opts.project, Boolean(opts.dir)].filter(Boolean);
  if (modes.length > 1) {
    throw new Error("Specify only one target: --global, --project, or --dir");
  }
  if (opts.global) return path.join(os.homedir(), ".agents", "skills");
  if (opts.project) return path.join(process.cwd(), ".agents", "skills");
  if (opts.dir) return opts.dir;
  return null;
}

function removeExistingPath(targetPath) {
  let stat;
  try {
    stat = fs.lstatSync(targetPath);
  } catch (err) {
    if (err.code === "ENOENT") return false;
    throw err;
  }

  if (stat.isSymbolicLink()) {
    // On Windows, NTFS directory junctions may behave like symlinks or dirs depending on runtime.
    try {
      fs.unlinkSync(targetPath);
    } catch {
      fs.rmdirSync(targetPath);
    }
    return true;
  }

  fs.rmSync(targetPath, { recursive: true, force: true });
  return true;
}

function main() {
  const available = discoverSkills();
  const opts = parseArgs(process.argv.slice(2));

  if (opts.help) {
    printHelp(available);
    return;
  }

  if (opts.list) {
    for (const skill of available) console.log(skill);
    return;
  }

  const targetRoot = resolveTargetRoot(opts);
  if (!targetRoot) {
    printHelp(available);
    return;
  }

  if (available.length === 0) {
    throw new Error(`No skills found under ${SKILLS_ROOT}`);
  }

  const selected = resolveSelection(opts.only, available);

  if (opts.remove) {
    for (const skill of selected) {
      const dest = path.join(targetRoot, skill);
      if (opts.dryRun) {
        console.log(`[dry-run] remove ${dest}`);
        continue;
      }
      const removed = removeExistingPath(dest);
      console.log(removed ? `Removed ${dest}` : `Not installed: ${dest}`);
    }
    return;
  }

  if (!opts.dryRun) {
    fs.mkdirSync(targetRoot, { recursive: true });
  }

  for (const skill of selected) {
    const src = path.join(SKILLS_ROOT, skill);
    const dest = path.join(targetRoot, skill);
    if (opts.dryRun) {
      console.log(`[dry-run] copy ${src} -> ${dest}`);
      continue;
    }
    removeExistingPath(dest);
    fs.cpSync(src, dest, { recursive: true, dereference: true });
    console.log(`Installed ${skill} -> ${dest}`);
  }
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
