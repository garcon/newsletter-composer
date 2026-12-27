---
created: 2026-09-01T10:11
modified: 2026-12-27T17:55
---
# Newsletter

An Obsidian vault for composing two newsletters from collected notes:

- **Řekni si o web** (`rsow`), in Czech,
- **Better Button** (`bbtn`), in British English.

## Vault at a glance

```dataviewjs
const visible = item => item.path !== "/" &&
  !item.path.split("/").some(part => part.startsWith("."));
const items = app.vault.getAllLoadedFiles().filter(visible);
const count = list => {
  const files = list.filter(item => !item.children);
  return [
    files.filter(file => file.extension === "md").length,
    list.length - files.length,
    files.length,
  ];
};
const top = app.vault.getRoot().children
  .filter(item => item.children && visible(item))
  .sort((a, b) => a.name.localeCompare(b.name));
dv.table(
  ["Folder", "Notes", "Folders", "Files"],
  [
    ...top.map(folder => [
      folder.name,
      ...count(items.filter(item => item.path.startsWith(folder.path + "/"))),
    ]),
    ["**Whole vault**", ...count(items)],
  ]
);
```

*Obsidian with the Dataview plugin and its JavaScript queries enabled renders the table; elsewhere you see its source. “Files” includes notes, “Folders” counts subfolders at any depth, and hidden folders such as `.agents/` are not counted.*

The repository holds only the AI assistant setup of the vault. Notes, drafts, published issues and Obsidian settings are not versioned; they are synchronised between devices by OneDrive or Remotely Save.

## What is where

| Path | Content | In Git |
| --- | --- | --- |
| `00-inbox/` | Source notes: `nutshell`, `opinion`, `linkodrome`, `whatsup`, `events`, `tools`, `uncategorized` | no |
| `01-drafts/` | Drafts of new issues, for example `rsow-114.md` | no |
| `02-archives/{bbtn,rsow}/` | One folder per issue | no |
| `99-service/` | Templates, prompts, QuickAdd package, Remotely Save patch | no |
| [`AGENTS.md`](AGENTS.md) | Entry point for every AI assistant | yes |
| [`.agents/`](.agents/) | Skills, instructions, examples, MCP servers, scripts | yes |
| `.claude/skills/` | Thin adapters so that Claude Code finds the skills | yes |

## Working on an issue

1. Save links and ideas into the matching folder in `00-inbox/`.
2. Start an assistant in the vault root.
3. Ask for a skill by name, for example `summary` for a single article or `linkodrome` for that section. In Claude Code, type `/summary`.
4. Edit the result in `01-drafts/`. You approve the text; the assistant does not publish anything.

| Skill | Use it for |
| --- | --- |
| `summary` | Summary, three headlines, URL slug and quotes of one text (in Czech) |
| `draft` | Working draft of an issue |
| `in-a-nutshell` | “In a nutshell” / “Telegraficky” |
| `opinion` | The op-ed |
| `linkodrome` | “Linkodrome” / “Linkodrom” |
| `events` | Upcoming events |
| `anniversary` | Closing note |
| `finalize-issue` | Assembling approved sections into an issue |
| `nutshell` | Unfinished, to be merged into `in-a-nutshell` |

### Issue layout

| Order | Řekni si o web | Better Button |
| --- | --- | --- |
| 1 | Mikro-intro | Mikro-intro |
| 2 | Telegraficky | In a nutshell |
| 3 | Essay with its own title | Essay with its own title |
| 4 | Linkodrom | Linkodrome |
| 5 | Co děláme my / Co děláte vy | What we do / What you do |
| 6 | Kde se potkáme | Come and meet us |
| 7 | Servis (fixed footer) | Service (fixed footer) |

### Current limitations

The skills come from an older plugin and are being rewritten one by one. Until then:

- Most section skills still expect the folders `00 Inbox`, `01 BBtn` and `02 RSoW`. The current folders are listed above; assistants are told to map the old paths and to ask before creating anything.
- `finalize-issue` expects a folder note per section, which the current layout does not create. Check the assembled issue by hand.

### Approval

A section note that needs approval has `approved: waiting` in its front matter. Change it to `approved: approved` or `approved: true` when the text is ready. Only approved sections are inserted into the issue.

## Assistants

| Assistant | Skills | MCP config |
| --- | --- | --- |
| Claude Code | `.claude/skills/` | `.mcp.json` (approve on first run) |
| Codex | `.agents/skills/` | `.codex/config.toml` (trusted folder) |
| Antigravity | `.agents/skills/` | `.agents/mcp_config.json` |
| OpenCode | `.agents/skills/` | `opencode.json` |
| GitHub Copilot CLI | `.agents/skills/` | `.mcp.json` (trusted folder) |

The MCP servers are `obsidian-newsletter` (access to this vault), `playwright` and `chrome-devtools`. They are defined in `.agents/mcp/servers.json`; the client configs are generated from it and are not versioned.

## New device

You need Git and Node.js.

1. Get the files. OneDrive synchronises the whole vault including `.git`, so there is nothing to do. Without `.git` (Remotely Save), attach the synchronised folder to the repository:
   ```shell
   git init -b main
   git remote add origin https://github.com/garcon/newsletter-composer.git
   git fetch origin
   git reset origin/main
   git branch -u origin/main
   git checkout -- .gitignore .gitattributes .claude
   ```
   The last command is required, because Remotely Save synchronises neither `.gitignore`, `.gitattributes` nor `.claude/`. **Without `.gitignore`, `git add -A` would stage the whole vault into a public repository.** Check `git status` before the first commit.

   On a device with no files at all, replace the last command with `git checkout -- .`.
2. Generate the MCP configs: `node .agents/run/sync-mcp.js`.

The generated configs depend on the operating system (Windows uses `cmd /c npx`), but OneDrive synchronises them. If you switch between Windows and macOS or Linux, run the generator again.

## Changing the setup

- Edit skills and instructions only in `.agents/`.
- After adding a skill, run `node .agents/run/create-claude-adapters.js`. It never updates an existing adapter, so copy a changed description by hand.
- After changing `.agents/mcp/servers.json`, run `node .agents/run/sync-mcp.js --dry-run`, then without `--dry-run`.
- Commit after the file synchronisation has finished. On a second device, run `git fetch` and check the diff first.
- The repository is public: never commit keys, tokens, personal data of other people or unpublished drafts.

`.agents/` is also a Claude Code plugin (`.claude-plugin/`) for use outside this vault: load it from a checkout with `claude --plugin-dir ./.agents`. It no longer installs from the repository root and ships no MCP config. Do not install it here, the skills would appear twice.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| Skills are missing | The assistant was started in the vault root |
| MCP servers are missing | Run the generator, then trust the folder and approve the servers |
| The assistant reads a different vault | It uses the global `obsidian` server instead of `obsidian-newsletter` |
| A deleted file came back | Both OneDrive and Remotely Save synchronise the vault; delete it again after both have finished |
