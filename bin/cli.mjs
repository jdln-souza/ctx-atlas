#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILLS_ROOT = path.resolve(__dirname, "..", "skills");

// Mirrors the skills.sh (vercel-labs/skills) multi-agent path convention
// while always performing physical copies (no symlinks/junctions).
const AGENTS = {
  agents: {
    label: "Universal (.agents)",
    projectDir: ".agents/skills",
    globalDir: ".agents/skills",
    detectGlobal: ".agents",
  },
  antigravity: {
    label: "Antigravity (agy)",
    aliases: ["agy"],
    projectDir: ".agents/skills",
    globalDir: ".gemini/config/skills",
    detectGlobal: ".gemini/config",
  },
  "claude-code": {
    label: "Claude Code",
    aliases: ["claude"],
    projectDir: ".claude/skills",
    globalDir: ".claude/skills",
    detectGlobal: ".claude",
  },
  cursor: {
    label: "Cursor",
    projectDir: ".cursor/skills",
    globalDir: ".cursor/skills",
    detectGlobal: ".cursor",
  },
  codex: {
    label: "OpenAI Codex",
    projectDir: ".codex/skills",
    globalDir: ".codex/skills",
    detectGlobal: ".codex",
  },
  "gemini-cli": {
    label: "Gemini CLI",
    aliases: ["gemini"],
    projectDir: ".gemini/skills",
    globalDir: ".gemini/skills",
    detectGlobal: ".gemini",
  },
  "github-copilot": {
    label: "GitHub Copilot",
    aliases: ["copilot"],
    projectDir: ".github/skills",
    globalDir: ".github/skills",
    detectGlobal: ".github",
  },
  windsurf: {
    label: "Windsurf",
    projectDir: ".windsurf/skills",
    globalDir: ".windsurf/skills",
    detectGlobal: ".windsurf",
  },
  cline: {
    label: "Cline",
    projectDir: ".cline/skills",
    globalDir: ".cline/skills",
    detectGlobal: ".cline",
  },
  roo: {
    label: "Roo Code",
    projectDir: ".roo/skills",
    globalDir: ".roo/skills",
    detectGlobal: ".roo",
  },
  opencode: {
    label: "OpenCode",
    projectDir: ".config/opencode/skills",
    globalDir: ".config/opencode/skills",
    detectGlobal: ".config/opencode",
  },
};

function buildAliasMap() {
  const map = new Map();
  for (const [id, spec] of Object.entries(AGENTS)) {
    map.set(id, id);
    for (const alias of spec.aliases ?? []) {
      map.set(alias, id);
    }
  }
  return map;
}

const AGENT_ALIASES = buildAliasMap();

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

function printAgents() {
  console.log("Supported agent targets:\n");
  for (const [id, spec] of Object.entries(AGENTS)) {
    const aliasText = spec.aliases?.length ? ` (aliases: ${spec.aliases.join(", ")})` : "";
    console.log(`  ${id.padEnd(16)} ${spec.label}${aliasText}`);
    console.log(`                   project: ./${spec.projectDir} | global: ~/${spec.globalDir}`);
  }
}

function printHelp(available) {
  console.log(`ctx-atlas - Install ctx-atlas skills across CLI agents (Node/Bun, physical copy)

Usage:
  ctx-atlas --global [--agent <list|all|detect>] [--only <names>] [--dry-run]
  ctx-atlas --project [--agent <list|all|detect>] [--only <names>] [--dry-run]
  ctx-atlas --dir <path> [--only <names>] [--dry-run]
  ctx-atlas --remove (--global | --project | --dir <path>) [--agent <list|all|detect>] [--only <names>]
  ctx-atlas --list
  ctx-atlas --list-agents

Options:
  -g, --global            Install globally (under user home)
  -p, --project           Install in current working directory
  -a, --agent <list>      Comma-separated agents, "all", or "detect" (default: agents)
      --detect            Shortcut for --agent detect (matches existing agent config dirs)
      --dir <path>        Custom target skills directory (ignores --agent)
      --only <list>       Comma-separated skill names or suffixes (e.g. base,refs)
      --remove            Uninstall selected skills from target directories
      --dry-run           Print planned actions without writing or deleting files
  -l, --list              List bundled skills
      --list-agents       List supported CLI agent targets and paths
  -h, --help              Show this help

Via vercel-labs/skills (skills.sh) ecosystem:
  npx skills add jdln-souza/ctx-atlas --copy
  npx skills add jdln-souza/ctx-atlas --agent claude-code --copy -g

Bundled skills:
${available.map((s) => `  - ${s}`).join("\n") || "  (none)"}`);
}

function parseArgs(argv) {
  const opts = {
    global: false,
    project: false,
    dir: null,
    agents: [],
    detect: false,
    only: [],
    remove: false,
    dryRun: false,
    list: false,
    listAgents: false,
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
    } else if (arg === "-a" || arg === "--agent" || arg === "--agents") {
      const next = argv[++i];
      if (!next) throw new Error("--agent requires one or more agent names (or all/detect)");
      opts.agents.push(
        ...next
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean)
      );
    } else if (arg === "--detect") {
      opts.detect = true;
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
    } else if (arg === "--list-agents") {
      opts.listAgents = true;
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

function detectInstalledAgents(isGlobal) {
  const base = isGlobal ? os.homedir() : process.cwd();
  const detected = [];
  for (const [id, spec] of Object.entries(AGENTS)) {
    const marker = isGlobal
      ? spec.detectGlobal
      : path.dirname(spec.projectDir);
    if (fs.existsSync(path.join(base, marker))) {
      detected.push(id);
    }
  }
  return detected.length > 0 ? detected : ["agents"];
}

function resolveTargetRoots(opts) {
  const modes = [opts.global, opts.project, Boolean(opts.dir)].filter(Boolean);
  if (modes.length > 1) {
    throw new Error("Specify only one target: --global, --project, or --dir");
  }
  if (modes.length === 0) {
    return null;
  }

  if (opts.dir) {
    if (opts.agents.length > 0 || opts.detect) {
      throw new Error("Cannot combine --dir with --agent or --detect");
    }
    return [{ label: "custom", dir: opts.dir }];
  }

  const isGlobal = opts.global;
  const base = isGlobal ? os.homedir() : process.cwd();
  let selectedAgentIds;

  if (opts.detect || opts.agents.includes("detect")) {
    const explicit = opts.agents.filter((a) => a !== "detect");
    selectedAgentIds = [...detectInstalledAgents(isGlobal), ...explicit];
  } else if (opts.agents.includes("all")) {
    selectedAgentIds = Object.keys(AGENTS);
  } else if (opts.agents.length > 0) {
    selectedAgentIds = opts.agents;
  } else {
    selectedAgentIds = ["agents"];
  }

  // Deduplicate resolved target paths so shared dirs (e.g. .agents/skills) are copied once.
  const byDir = new Map();
  for (const raw of selectedAgentIds) {
    const id = AGENT_ALIASES.get(raw);
    if (!id) {
      throw new Error(
        `Unknown agent "${raw}". Run --list-agents to see supported targets.`
      );
    }
    const rel = isGlobal ? AGENTS[id].globalDir : AGENTS[id].projectDir;
    const full = path.join(base, rel);
    if (!byDir.has(full)) {
      byDir.set(full, [id]);
    } else if (!byDir.get(full).includes(id)) {
      byDir.get(full).push(id);
    }
  }

  return [...byDir.entries()].map(([dir, ids]) => ({
    label: ids.join("+"),
    dir,
  }));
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

  if (opts.listAgents) {
    printAgents();
    return;
  }

  if (opts.list) {
    for (const skill of available) console.log(skill);
    return;
  }

  const targets = resolveTargetRoots(opts);
  if (!targets) {
    printHelp(available);
    return;
  }

  if (available.length === 0) {
    throw new Error(`No skills found under ${SKILLS_ROOT}`);
  }

  const selected = resolveSelection(opts.only, available);

  for (const target of targets) {
    if (opts.remove) {
      for (const skill of selected) {
        const dest = path.join(target.dir, skill);
        if (opts.dryRun) {
          console.log(`[dry-run][${target.label}] remove ${dest}`);
          continue;
        }
        const removed = removeExistingPath(dest);
        console.log(
          removed
            ? `[${target.label}] Removed ${dest}`
            : `[${target.label}] Not installed: ${dest}`
        );
      }
      continue;
    }

    if (!opts.dryRun) {
      fs.mkdirSync(target.dir, { recursive: true });
    }

    for (const skill of selected) {
      const src = path.join(SKILLS_ROOT, skill);
      const dest = path.join(target.dir, skill);
      if (opts.dryRun) {
        console.log(`[dry-run][${target.label}] copy ${src} -> ${dest}`);
        continue;
      }
      removeExistingPath(dest);
      fs.cpSync(src, dest, { recursive: true, dereference: true });
      console.log(`[${target.label}] Installed ${skill} -> ${dest}`);
    }
  }
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
