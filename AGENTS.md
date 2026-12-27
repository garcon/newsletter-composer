---
created: 2026-09-23T19:20
modified: 2026-12-27T16:45
---
# Newsletter vault

Vault for composing two newsletters from notes: Better Button (`bbtn`, British English) and Řekni si o web (`rsow`, Czech). This file is the shared entry point for every AI assistant; `.agents/` is the only maintained source of skills and instructions.

## Vault structure

| Path | Content |
| --- | --- |
| `00-inbox/uncategorized` | Bookmarks and images without category |
| `00-inbox/nutshell` | “In a nutshell” (bbtn), “Telegraficky” (rsow) |
| `00-inbox/opinion` | Topics for the personal op-ed |
| `00-inbox/linkodrome` | “Linkodrome” (bbtn), “linkodrom” (rsow) |
| `00-inbox/whatsup` | “What we’re up to, and what about you?” (bbtn), “Co děláme my a co vy?” (rsow) |
| `00-inbox/events` | Event section |
| `00-inbox/tools` | Tools |
| `01-drafts` | Drafts of new issues |
| `02-archives/{bbtn,rsow}` | Published issues |
| `99-service` | Templates and service files |

## Skills

Skills are in `.agents/skills/<name>/SKILL.md`. Assistants without native discovery: inspect each skill's frontmatter, then read the whole `SKILL.md` of the matching ones only. Paths inside a skill are relative to that skill directory.

| Skill | Purpose |
| --- | --- |
| [summary](.agents/skills/summary/SKILL.md) | Summary, headlines, slug and quotes of a text |
| [draft](.agents/skills/draft/SKILL.md) | Working draft of an issue |
| [in-a-nutshell](.agents/skills/in-a-nutshell/SKILL.md), [nutshell](.agents/skills/nutshell/SKILL.md) | Nutshell section (to be merged) |
| [opinion](.agents/skills/opinion/SKILL.md) | Op-ed |
| [linkodrome](.agents/skills/linkodrome/SKILL.md) | Linkodrome |
| [events](.agents/skills/events/SKILL.md) | Events |
| [anniversary](.agents/skills/anniversary/SKILL.md) | Closing note |
| [design-tip](.agents/skills/design-tip/SKILL.md), [articles](.agents/skills/articles/SKILL.md) | Optional sections |
| [finalize-issue](.agents/skills/finalize-issue/SKILL.md) | Assembling approved sections |

## Instructions

Read the ones that match the task, from `.agents/instructions/`: [vault-structure](.agents/instructions/vault-structure.instructions.md), [newsletter-context](.agents/instructions/newsletter-context.instructions.md), [section-map](.agents/instructions/section-map.instructions.md), [publication-date](.agents/instructions/publication-date.instructions.md), [approval-workflow](.agents/instructions/approval-workflow.instructions.md), [ai-instructions](.agents/instructions/ai-instructions.instructions.md) (changing skills, instructions or MCP).

For translating an issue from Czech into British English, read [translation-rules](.agents/resources/translation-rules.md).

## Tools

In this vault use the MCP server `obsidian-newsletter`. Do **not** use a global server named `obsidian`: it points to a different vault.

## Versioning

Git repository in the vault root, remote `garcon/newsletter-composer` (public). Only `.agents/`, `.claude/{skills,agents,rules}/`, `AGENTS.md`, `README.md`, `.gitignore` and `.gitattributes` are tracked. Commit changes of these files; see `README.md` for devices without `.git`.

## Typography of written text

Text you write into notes follows the typographic conventions of its language: quotation marks, dashes, ellipsis, non-breaking spaces, spacing of numbers and units. The language is the language of the text. The newsletter has a Czech and an English version; each version follows the typography of its own language, and a version is never typeset with the conventions of the other.

If a skill that checks typography of that language is available (for Czech: `czech-typography`), use it for every write, including a single line: check the text in safe mode before writing, apply the fixes it verifies, and mention the notices it reports (changed times and units) in your reply. If no such skill is available, apply the conventions yourself and keep the changes minimal.

Typography applies to text you write, not to existing text unless the user asks. Never change headings that a template or check compares, frontmatter, link targets, inline fields, identifiers or any other text that a script or query reads. Checks defined by a vault skill take precedence over typography.
