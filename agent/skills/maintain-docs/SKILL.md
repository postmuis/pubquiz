---
name: maintain-docs
description: Houdt de projectdocumentatie in docs/ en de beslissingen in agent/decision-log.md automatisch actueel bij wijzigingen aan de KroegQuiz / SkinnamaDrink codebase.
---

# Maintain Docs & Decision Log

Volg deze procedure bij elke inhoudelijke wijziging aan het project:

1. **Controleer welke documentatie geraakt wordt (`docs/`):**
   - Nieuwe of gewijzigde Game Mode, scherm-modus, route of mapstructuur → werk `docs/README.md` bij.
   - Wijziging aan SQLite-tabellen, kolommen of seed-data → werk `docs/database.md` bij.
   - Wijziging aan SkinnamaDrink events, regels, archetypes of UI → werk `docs/skinnamadrink.md` bij.
   - Wijziging aan `Dockerfile`, `docker-compose.yml`, omgevingsvariabelen of deploy-stappen → werk `docs/deployment.md` bij.
2. **Werk het Decision Log bij (`agent/decision-log.md`):**
   - Voeg bij elke nieuwe ontwerp-, architectuur- of productkeuze een genummerde entry (`D00X`) toe met **Datum**, **Context**, **Beslissing** en **Gevolgen**.
3. **Houd `agent/context.md` synchroon:**
   - Pas werkafspraken of stack-info aan zodra deze veranderen.
