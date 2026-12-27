---
created: 2026-12-27T16:30
modified: 2026-12-27T18:19
---
# Section Map

The folder names in the table below are those of the previous layout. Never create them; use the current folders instead:

| Old name | Current location |
| --- | --- |
| `00 Inbox` | `00-inbox/` |
| `01 In a Nutshell` | `00-inbox/nutshell/` |
| `03 Opinion` | `00-inbox/opinion/` |
| `04 Linkodrome` | `00-inbox/linkodrome/` |
| `06 Events` | `00-inbox/events/` |
| `07 Anniversary` | `00-inbox/whatsup/` |
| `01 BBtn/bbtn-###/`, `02 RSoW/rsow-###/` | draft in `01-drafts/`, published issue in `02-archives/{bbtn,rsow}/` |

Use this as the canonical mapping between inbox folders, issue section folders, headings, placeholders, and skills.

## Issue Layout

Sections follow in this order: `Mikro-intro`, news in brief, essay, linkodrome, closing note, events, `Servis` / `Service`. English headings use sentence case.

| Order | Section | RSoW heading | BBtn heading | RSoW placeholder | BBtn placeholder | Skill | Old section folder |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | News in brief | `Telegraficky` | `In a nutshell` | `{{Telegraficky}}` | `{{In a nutshell}}` | `in-a-nutshell` | `01 In a Nutshell` |
| 02 | Essay | its own title | its own title | `{{Opinion}}` | `{{Opinion}}` | `opinion` | `03 Opinion` |
| 03 | Linkodrome | `Linkodrom` | `Linkodrome` | `{{Linkodrom}}` | `{{Linkodrome}}` | `linkodrome` | `04 Linkodrome` |
| 04 | Closing note | `Co děláme my / Co děláte vy` | `What we do / What you do` | `{{Co děláme my / Co děláte vy}}` | `{{What we do / What you do}}` | `anniversary` | `07 Anniversary` |
| 05 | Events | `Kde se potkáme` | `Come and meet us` | `{{Kde se potkáme}}` | `{{Come and meet us}}` | `events` | `06 Events` |

`Opinion` is only the internal name of the essay; never write it as a heading in an issue. `Perex`, `Mikro-intro` and `Servis` / `Service` are template-level blocks without a skill. The RSoW template ends with a fixed sign-off after `Servis`, separated by `---`; never drop or duplicate it. The editor may adapt its wording for an issue.

Folder notes use the folder name with a leading underscore, for example `_04 Linkodrome.md`.
