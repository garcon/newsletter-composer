---
created: 2026-12-27T16:30
modified: 2026-12-27T16:52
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
| `02 Designer’s Tip`, `05 Articles` | no folder; ask the editor |
| `01 BBtn/bbtn-###/`, `02 RSoW/rsow-###/` | draft in `01-drafts/`, published issue in `02-archives/{bbtn,rsow}/` |

Use this as the canonical mapping between inbox folders, issue section folders, headings, placeholders, and skills.

The default newsletter layout now uses `Perex`, `Mikro-intro`, `Opinion`, `Signály a šumy` / `Signals and noise`, `Linkodrom` / `Linkodrome`, `Kde se potkáme` / `Where we'll meet`, and a final closing note. `Perex`, `Mikro-intro`, and `Servis` are template-level blocks, not inbox sections.

| Order | Inbox and issue folder | RSoW heading | BBtn heading | RSoW placeholder | BBtn placeholder | Skill |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | `01 In a Nutshell` | `Signály a šumy` | `Signals and noise` | `{{Signály a šumy}}` | `{{Signals and noise}}` | `in-a-nutshell` |
| 02 | `03 Opinion` | `Opinion` | `Opinion` | `{{Opinion}}` | `{{Opinion}}` | `opinion` |
| 03 | `04 Linkodrome` | `Linkodrom` | `Linkodrome` | `{{Linkodrom}}` | `{{Linkodrome}}` | `linkodrome` |
| 04 | `06 Events` | `Kde se potkáme` | `Where we'll meet` | `{{Kde se potkáme}}` | `{{Where we'll meet}}` | `events` |
| 05 | `07 Anniversary` | `Co děláme my / Co děláte vy` | `What we do / What you do` | `{{Co děláme my / Co děláte vy}}` | `{{What we do / What you do}}` | `anniversary` |

Optional legacy blocks that remain available for special editions:

- `02 Designer’s Tip` / `Designer’s Tip` placeholder: `{{Designérský tip}}` or `{{Designer’s Tip}}`, skill `design-tip`
- `05 Articles` / `Published on BBtn` / `Vyšlo na ŘSoW` placeholder: `{{Published on BBtn}}` or `{{Vyšlo na ŘSoW}}`, skill `articles`

Folder notes use the folder name with a leading underscore, for example `_04 Linkodrome.md`.
