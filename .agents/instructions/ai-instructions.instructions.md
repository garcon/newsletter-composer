---
description: Maintenance of AI instructions, skills and MCP configuration in this vault.
created: 2026-12-27T16:33
modified: 2026-12-27T16:33
---

# Správa nastavení AI agentů

- `.agents/` je jediný udržovaný zdroj, `AGENTS.md` v kořeni vaultu vstupní bod. V `.claude/` jsou jen slabé adaptéry.
- Skill: `.agents/skills/<název>/SKILL.md`, `name` shodné se složkou, `description` s „kdy použít“ i „kdy ne“. Skripty, reference a testy patří vedle skillu. Bez názvů modelů a nástrojů jednoho asistenta; `model` a `allowed-tools` patří jen do adaptéru.
- Skript před modelem, dva průchody (návrh, kontrola, zápis), testy v `tests/` skillu.
- Po novém skillu spusť `node .agents/run/create-claude-adapters.js`; existující adaptéry skript nemění, změnu `description` přenes ručně. Po přejmenování smaž starý adaptér.
- MCP servery uprav v `.agents/mcp/servers.json` a spusť `node .agents/run/sync-mcp.js`. Tajemství do repozitáře nepatří.
- Repozitář `garcon/newsletter-composer` je veřejný. Před commitem zkontroluj diff: žádné klíče, tokeny, cizí osobní údaje ani neveřejné koncepty.
- Ukázky vydání jsou v `.agents/resources/examples/`; do skillu dávej jen vybrané úryvky do `reference/`.
