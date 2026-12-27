#!/usr/bin/env node
// Adds the missing Claude Code adapters in .claude/ for the shared components in .agents/.
// Every run compares the shared sources with the adapters again and creates only the
// adapters that do not exist yet; existing adapters are never changed or deleted, so a
// changed description or applyTo has to be copied by hand.
//
// Components:
//   skills  .agents/skills/<name>/SKILL.md          -> .claude/skills/<name>/SKILL.md
//   agents  .agents/agents/<name>.agent.md           -> .claude/agents/<name>.md
//   rules   .agents/instructions/<name>.instructions.md with applyTo
//           -> .claude/rules/<name>.md with the applyTo patterns as paths.
//           Instructions without applyTo get no rule: they are chosen by task from
//           AGENTS.md.
//
// Agent adapters contain only name and description; model and tools are added by hand.
// One script for Windows, macOS and Linux. Requires Node.js, no other dependencies.
// Usage: node .agents/run/create-claude-adapters.js [--root PATH] [--only LIST] [--dry-run]
"use strict";
const fs = require("fs");
const path = require("path");

const SCRIPT_NAME = path.basename(__filename);
const COMPONENTS = ["skills", "agents", "rules"];
const USAGE = [
  `Usage: ${SCRIPT_NAME} [--root PATH] [--only LIST] [--dry-run]`,
  "  --root PATH    vault root (default: two directories above this script)",
  "  --only LIST    components to process: skills, agents, rules (comma separated;",
  "                 default: all three)",
  "  --dry-run      only print what would be created",
  "  -h, --help     show this help"
].join("\n");

function fatal(message, withUsage = false) {
  console.error(`Error: ${message}`);
  if (withUsage) console.error(USAGE);
  process.exit(1);
}

// Prints a warning to stderr so it does not mix with the progress output.
const warn = message => console.error(`Warning: ${message}`);

const isDirectory = target => { try { return fs.statSync(target).isDirectory(); } catch { return false; } };
const isFile = target => { try { return fs.statSync(target).isFile(); } catch { return false; } };

// Names in a folder in plain code-unit order, so the output is the same on every system.
function listNames(folder) {
  return fs.readdirSync(folder).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

// ---------- command line ----------

function parseArgs(argv) {
  const options = { root: path.resolve(__dirname, "../.."), only: [], dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--root") {
      if (i + 1 >= argv.length) fatal("--root requires a path");
      options.root = path.resolve(argv[++i]);
      if (!isDirectory(options.root)) fatal(`folder ${options.root} does not exist`);
    } else if (arg === "--only") {
      if (i + 1 >= argv.length) fatal("--only requires a list");
      options.only.push(argv[++i]);
    } else if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "-h" || arg === "--help") {
      console.log(USAGE);
      process.exit(0);
    } else {
      fatal(`unknown option ${arg}`, true);
    }
  }
  return options;
}

// Checks the --only values (comma separated) and returns the components in a fixed order.
// An empty list selects all components.
function selectComponents(requested) {
  const items = requested.flatMap(entry => entry.split(",")).map(item => item.trim().toLowerCase()).filter(Boolean);
  if (items.length === 0) return COMPONENTS;
  for (const item of items) {
    if (!COMPONENTS.includes(item)) fatal(`unknown component '${item}'. Use: skills, agents, rules.`);
  }
  return COMPONENTS.filter(component => items.includes(component));
}

// ---------- front matter ----------

// Returns the front matter lines without the '---' delimiters. CRLF line endings and a
// BOM are removed so files saved on Windows give the same result as files saved elsewhere.
function readFrontmatter(file) {
  const lines = fs.readFileSync(file, "utf8").replace(/^﻿/, "").split(/\r?\n/);
  if (lines.length < 2 || lines[0] !== "---") return [];
  const end = lines.indexOf("---", 1);
  return end === -1 ? lines.slice(1) : lines.slice(1, end);
}

// Returns the description key verbatim, including indented continuation lines (block
// scalars), so quotes and colons stay unchanged. Trailing blank lines are removed.
function descriptionBlock(frontmatter) {
  const block = [];
  let inside = false;
  for (const line of frontmatter) {
    if (!inside && /^description:/.test(line)) inside = true;
    else if (inside && /^[A-Za-z_][A-Za-z0-9_-]*:/.test(line)) break;
    if (inside) block.push(line);
  }
  while (block.length > 0 && /^\s*$/.test(block[block.length - 1])) block.pop();
  return block;
}

const isEmptyDescription = block => block.length === 0 || (block.length === 1 && /^description:\s*$/.test(block[0]));

// Returns the value of the name key without quotes, or an empty string.
function declaredName(frontmatter) {
  for (const line of frontmatter) {
    const match = line.match(/^name:\s*(.*?)\s*$/);
    if (match) return match[1].replace(/^["']+|["']+$/g, "");
  }
  return "";
}

function removeOuterQuote(value) {
  const text = value.trim();
  const first = text[0];
  return text.length >= 2 && (first === "'" || first === '"') && first === text[text.length - 1] ? text.slice(1, -1) : text;
}

// Returns the applyTo patterns, one per item. applyTo is read as a scalar split on commas
// (quotes and spaces removed) or as a YAML block list. Empty items are dropped.
function applyToPatterns(frontmatter) {
  const patterns = [];
  let inside = false;
  for (const line of frontmatter) {
    if (!inside) {
      const match = line.match(/^applyTo:\s*(.*?)\s*$/);
      if (!match) continue;
      if (match[1]) {
        return removeOuterQuote(match[1]).split(",").map(item => item.trim()).filter(Boolean);
      }
      inside = true;
    } else {
      const item = line.match(/^\s*-\s+(.*?)\s*$/);
      if (item) {
        const value = removeOuterQuote(item[1]);
        if (value) patterns.push(value);
      } else if (/^[A-Za-z_][A-Za-z0-9_-]*:/.test(line)) {
        break;
      }
    }
  }
  return patterns;
}

// Formats one pattern as a YAML list value, quoted only when YAML needs it: it starts
// with one of * { [ ! & # @ % or a backtick, or contains ': ' or ' #'.
function yamlPath(pattern) {
  if (/^[*{[!&#@%`]/.test(pattern) || pattern.includes(": ") || pattern.includes(" #")) {
    return `'${pattern.replace(/'/g, "''")}'`;
  }
  return pattern;
}

// ---------- adapter texts (LF line endings, final newline, no BOM) ----------

const joinLines = lines => `${lines.join("\n")}\n`;

const skillAdapter = (skill, description) => joinLines([
  "---", `name: ${skill}`, ...description, "---", "",
  "# Shared instructions", "",
  `Read and follow [.agents/skills/${skill}/SKILL.md](../../../.agents/skills/${skill}/SKILL.md) before performing this workflow. Relative links in the shared skill resolve from its folder; vault paths such as \`01-drafts/\` start at the vault root. Maintain the procedure only in that shared file.`
]);

const agentAdapter = (agent, description) => joinLines([
  "---", `name: ${agent}`, ...description, "---", "",
  `Read and follow [.agents/agents/${agent}.agent.md](../../.agents/agents/${agent}.agent.md) before performing this task. Maintain the shared procedure only there; relative links in it resolve from its folder.`
]);

const ruleAdapter = (name, patterns) => joinLines([
  "---", "paths:", ...patterns.map(pattern => `- ${yamlPath(pattern)}`), "---", "",
  `Read and follow [.agents/instructions/${name}.instructions.md](../../.agents/instructions/${name}.instructions.md) before performing this task. Maintain the shared procedure only there; relative links in it resolve from its folder.`
]);

function writeAdapter(target, content) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, "utf8");
}

// Warns about adapters without a shared source. They may be genuine local ones, so they
// are only reported, never touched.
function reportOrphans(label, names, sourceExists) {
  for (const name of names) {
    if (!sourceExists(name)) {
      warn(`[${label}] ${name}: adapter has no shared source in .agents/ (maybe a local one), left unchanged`);
    }
  }
}

// ---------- components ----------

function syncSkills(root, dryRun) {
  const sourceRoot = path.join(root, ".agents/skills");
  const adapterRoot = path.join(root, ".claude/skills");
  if (!isDirectory(sourceRoot)) fatal(`folder ${sourceRoot} does not exist`);
  const count = { created: 0, existing: 0, skipped: 0 };

  for (const skill of listNames(sourceRoot)) {
    const source = path.join(sourceRoot, skill, "SKILL.md");
    if (skill.startsWith(".") || !isFile(source)) continue;
    const target = path.join(adapterRoot, skill, "SKILL.md");
    if (fs.existsSync(target)) {
      console.log(`[skills] exists: ${skill}`);
      count.existing++;
      continue;
    }
    // Without a description Claude could not find the skill, so no adapter is made.
    const frontmatter = readFrontmatter(source);
    const description = descriptionBlock(frontmatter);
    if (isEmptyDescription(description)) {
      warn(`[skills] ${skill}: SKILL.md has no description, adapter not created`);
      console.log(`[skills] skipped: ${skill} (no description)`);
      count.skipped++;
      continue;
    }
    // The adapter folder always follows the shared folder name, so a different name key is only reported.
    const name = declaredName(frontmatter);
    if (name && name !== skill) warn(`[skills] ${skill}: name in SKILL.md is '${name}', the adapter uses the folder name`);
    if (dryRun) {
      console.log(`[skills] [dry-run] would create: ${skill}`);
    } else {
      writeAdapter(target, skillAdapter(skill, description));
      console.log(`[skills] created: ${skill}`);
    }
    count.created++;
  }

  if (isDirectory(adapterRoot)) {
    const names = listNames(adapterRoot).filter(name => !name.startsWith(".") && isFile(path.join(adapterRoot, name, "SKILL.md")));
    reportOrphans("skills", names, name => isFile(path.join(sourceRoot, name, "SKILL.md")));
  }
  return count;
}

function syncAgents(root, dryRun) {
  const sourceRoot = path.join(root, ".agents/agents");
  const adapterRoot = path.join(root, ".claude/agents");
  const count = { created: 0, existing: 0, skipped: 0 };
  if (!isDirectory(sourceRoot)) {
    console.log("[agents] no .agents/agents folder, nothing to do");
    return count;
  }

  for (const file of listNames(sourceRoot).filter(name => name.endsWith(".agent.md") && isFile(path.join(sourceRoot, name)))) {
    const agent = file.slice(0, -".agent.md".length);
    const target = path.join(adapterRoot, `${agent}.md`);
    if (fs.existsSync(target)) {
      console.log(`[agents] exists: ${agent}`);
      count.existing++;
      continue;
    }
    const frontmatter = readFrontmatter(path.join(sourceRoot, file));
    const description = descriptionBlock(frontmatter);
    if (isEmptyDescription(description)) {
      warn(`[agents] ${agent}: agent file has no description, adapter not created`);
      console.log(`[agents] skipped: ${agent} (no description)`);
      count.skipped++;
      continue;
    }
    const name = declaredName(frontmatter);
    if (name && name !== agent) warn(`[agents] ${agent}: name in the agent file is '${name}', the adapter uses the file name`);
    if (dryRun) {
      console.log(`[agents] [dry-run] would create: ${agent}`);
    } else {
      writeAdapter(target, agentAdapter(agent, description));
      console.log(`[agents] created: ${agent}`);
    }
    count.created++;
  }

  if (isDirectory(adapterRoot)) {
    const names = listNames(adapterRoot).filter(name => name.endsWith(".md") && isFile(path.join(adapterRoot, name))).map(name => name.slice(0, -3));
    reportOrphans("agents", names, name => isFile(path.join(sourceRoot, `${name}.agent.md`)));
  }
  return count;
}

function syncRules(root, dryRun) {
  const sourceRoot = path.join(root, ".agents/instructions");
  const adapterRoot = path.join(root, ".claude/rules");
  const count = { created: 0, existing: 0, skipped: 0, noScope: 0 };
  if (!isDirectory(sourceRoot)) {
    console.log("[rules] no .agents/instructions folder, nothing to do");
    return count;
  }

  for (const file of listNames(sourceRoot).filter(name => name.endsWith(".instructions.md") && isFile(path.join(sourceRoot, name)))) {
    const name = file.slice(0, -".instructions.md".length);
    const target = path.join(adapterRoot, `${name}.md`);
    const patterns = applyToPatterns(readFrontmatter(path.join(sourceRoot, file)));
    if (patterns.length === 0) {
      console.log(`[rules] no applyTo: ${name} (no rule needed)`);
      count.noScope++;
      continue;
    }
    if (fs.existsSync(target)) {
      console.log(`[rules] exists: ${name}`);
      count.existing++;
      continue;
    }
    if (dryRun) {
      console.log(`[rules] [dry-run] would create: ${name}`);
    } else {
      writeAdapter(target, ruleAdapter(name, patterns));
      console.log(`[rules] created: ${name}`);
    }
    count.created++;
  }

  if (isDirectory(adapterRoot)) {
    const names = listNames(adapterRoot).filter(name => name.endsWith(".md") && isFile(path.join(adapterRoot, name))).map(name => name.slice(0, -3));
    reportOrphans("rules", names, name => isFile(path.join(sourceRoot, `${name}.instructions.md`)));
  }
  return count;
}

// ---------- main ----------

const SYNC = { skills: syncSkills, agents: syncAgents, rules: syncRules };
const options = parseArgs(process.argv.slice(2));
const total = { created: 0, existing: 0, skipped: 0 };
for (const component of selectComponents(options.only)) {
  const count = SYNC[component](options.root, options.dryRun);
  let line = `Summary ${component}: created ${count.created}, existing ${count.existing}, skipped ${count.skipped}`;
  if (component === "rules") line += `, no applyTo ${count.noScope}`;
  console.log(line);
  for (const key of Object.keys(total)) total[key] += count[key];
}
console.log(`Summary: created ${total.created}, existing ${total.existing}, skipped ${total.skipped}`);
if (options.dryRun) console.log("Dry run: nothing was written.");
