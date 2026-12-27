---
created: 2026-09-01T10:11
modified: 2026-12-27T16:45
---
# Running the AI assistant

Start the assistant in the vault root. The entry point is [AGENTS.md](AGENTS.md), skills are in `.agents/skills/`.

| Assistant | Skills | MCP config |
| --- | --- | --- |
| Claude Code | adapters in `.claude/skills/` (`/summary`, `/draft`…) | `.mcp.json` (approve on first run) |
| Codex | `.agents/skills/` | `.codex/config.toml` (trusted folder) |
| Antigravity | `.agents/skills/` | `.agents/mcp_config.json` |
| OpenCode | `.agents/skills/` | `opencode.json` |
| GitHub Copilot CLI | `.agents/skills/` | `.mcp.json` (trusted folder) |

## New device

Needs Git and Node.js.

1. Get the files. With OneDrive the whole vault including `.git` is synchronized. Otherwise (Remotely Save, no `.git`) attach the synchronized folder to the repository:
   ```shell
   git init -b main
   git remote add origin https://github.com/garcon/newsletter-composer.git
   git fetch origin
   git reset origin/main
   git branch -u origin/main
   git checkout -- .gitignore .gitattributes .claude
   ```
   The last command is required: Remotely Save synchronizes neither `.gitignore`, `.gitattributes` nor `.claude/`. **Without `.gitignore`, `git add -A` would stage the whole vault into a public repository.** Check `git status` before the first commit.

   For a device with no files at all, replace the last command with `git checkout -- .`.
2. Generate the MCP configs: `node .agents/run/sync-mcp.js`.

The generated configs are specific to the operating system (Windows uses `cmd /c npx`), but OneDrive synchronizes them. On a mix of Windows and macOS or Linux devices, run the generator again after switching. The `obsidian-newsletter` server uses the path `.`, so start the assistant in the vault root.

## Git and synchronization

OneDrive and Remotely Save synchronize the files, Git is the source of truth for the AI setup. Commit only after the synchronization has finished, and on a second device run `git fetch` and check the diff before committing.

## Use outside this vault

`.agents/` is also a Claude Code plugin (`.claude-plugin/`). Do not install it in this vault, the skills would appear twice.
