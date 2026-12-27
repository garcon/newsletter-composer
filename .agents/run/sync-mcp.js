#!/usr/bin/env node
// Writes the servers from .agents/mcp/servers.json into the project config of each client.
// Only the listed servers are changed; other servers and settings are kept. Extra keys
// of a listed server stay, and a server removed from servers.json has to be deleted by hand.
// Output is machine specific (Windows needs "cmd /c npx"), so run it on every device.
// Usage: node .agents/run/sync-mcp.js [--dry-run]
"use strict";
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "../..");
const dryRun = process.argv.includes("--dry-run");
const { servers } = JSON.parse(fs.readFileSync(path.join(root, ".agents/mcp/servers.json"), "utf8"));

const launch = ({ command, args }) =>
  process.platform === "win32" && command === "npx"
    ? { command: "cmd", args: ["/c", command, ...args] }
    : { command, args };

const read = file => {
  const full = path.join(root, file);
  return fs.existsSync(full) ? fs.readFileSync(full, "utf8").replace(/^\uFEFF/, "") : "";
};

const pending = [];
const save = (file, text) => pending.push([file, text]);

function flush(file, text) {
  if (read(file) === text) return console.log(`unchanged: ${file}`);
  console.log(`${dryRun ? "would write" : "written"}: ${file}`);
  if (dryRun) return;
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), text, "utf8");
}

function syncJson(file, key, entry) {
  let data;
  try {
    data = JSON.parse(read(file) || "{}");
  } catch (error) {
    console.error(`Error: ${file} is not plain JSON (${error.message}). Nothing was written.`);
    process.exit(1);
  }
  data[key] = data[key] || {};
  for (const [name, server] of Object.entries(servers)) data[key][name] = { ...data[key][name], ...entry(launch(server)) };
  save(file, `${JSON.stringify(data, null, 2)}\n`);
}

// Claude Code and GitHub Copilot CLI
syncJson(".mcp.json", "mcpServers", s => ({ type: "stdio", ...s }));
// Antigravity
syncJson(".agents/mcp_config.json", "mcpServers", s => s);
// OpenCode
syncJson("opencode.json", "mcp", s => ({ type: "local", command: [s.command, ...s.args], enabled: true }));

// Codex: replace only the [mcp_servers.<name>] tables of the listed servers.
const isOwnTable = line => {
  const match = line.match(/^\s*\[mcp_servers\.("?)([^".\]]+)\1\]\s*(#.*)?$/);
  return Boolean(match && Object.hasOwn(servers, match[2]));
};
let skipping = false;
const kept = read(".codex/config.toml").split(/\r?\n/).filter(line => {
  if (/^\s*\[/.test(line)) skipping = isOwnTable(line);
  return !skipping;
});
const tables = Object.entries(servers).map(([name, server]) => {
  const s = launch(server);
  return `[mcp_servers.${name}]\ncommand = ${JSON.stringify(s.command)}\nargs = [${s.args.map(a => JSON.stringify(a)).join(", ")}]\n`;
});
const head = kept.join("\n").trim();
save(".codex/config.toml", `${head ? `${head}\n\n` : ""}${tables.join("\n")}`);
// Write only after every input has been read without errors.
for (const [file, text] of pending) flush(file, text);
