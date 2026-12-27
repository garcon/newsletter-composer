---
created: 2026-12-27T16:30
modified: 2026-12-27T16:41
---
# Translation Skill: Czech → British English

Description
- Reusable skill document describing rules and steps for translating Markdown files from Czech (.agents/resources/examples/rsow/) into British English and saving results to .agents/resources/examples/bbtn/.

Scope
- Translate all .md files under: .agents/resources/examples/rsow/*.md
- Do NOT modify or translate posts.csv, posts.xlsx, or non-markdown files.

Preservation rules
- Preserve YAML frontmatter keys exactly. Translate visible frontmatter *values* (title, description) only.
- Preserve code fences (```), inline code (`code`), raw URLs, links (URLs and targets), and image file paths unchanged.
- Preserve block metadata and any non-translatable tokens (e.g., placeholders like {{var}}).

Translation rules
- Translate headings, body text, list items, image alt text and captions, and visible frontmatter values into British English.
- Keep punctuation and markdown structure intact.
- Maintain sentence breaks; do not merge or split paragraphs arbitrarily.

Localisation rules
- Use British English spelling (organisation, recognise, behaviour, colour, travelled, etc.).
- Format dates in long-form UK style (e.g., "1 February 2026").
- Use decimal point "." and thousands separator "," (e.g., 1,234.56).
- When the Czech source refers to a local example that would feel too narrow in BBtn, widen it to a European or Central European framing instead of keeping it Czech-specific.
- Preserve the heart-of-Europe / Prague signature voice when the source contains a closing note or identity line.

Global substitutions (apply across all files)
- "ŘSoW" → "BBtn"
- "Řekni si o web" → "Better Button"
- "reknisioweb.cz" → "better-button.com"
- "rsow.cz" → "bbtn.io"

Overwrite policy
- When running the batch translation, ask before overwriting existing files in .agents/resources/examples/bbtn/.
- Keep original Czech files in .agents/resources/examples/rsow/ unchanged.

Usage / Repeatability
- To re-run the translation in future, follow these steps:
  1. Ensure .agents/resources/translation-rules.md exists (this file).
  2. For each .md in .agents/resources/examples/rsow/, read YAML and body, translate visible text using these rules, and write output to .agents/resources/examples/bbtn/ with the same filename; ask before overwriting.
  3. Validate results for YAML integrity and that code blocks/links were preserved.

Notes
- This document codifies the agreed rules. If additional global substitutions are required, update the "Global substitutions" list before re-running.
- posts.csv and posts.xlsx are out of scope and will not be modified.

Created-by: translation-skill
