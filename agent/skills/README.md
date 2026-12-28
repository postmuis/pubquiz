# 🧠 Agent Skills

In deze map worden projectspecifieke skills voor de AI-agent bewaard.

## Structuur
Elke skill krijgt een eigen submap met daarin een `SKILL.md`:
```plaintext
agent/skills/
├── README.md
├── core-values-sparring/
│   └── SKILL.md
└── maintain-docs/
    └── SKILL.md
```

## Beschikbare skills
- `core-values-sparring` — Fungeert als sparringspartner: toetst nieuwe ideeën aan de 5 kernwaarden in `agent/context.md` en stelt kritische vragen bij mogelijke conflicten.
- `maintain-docs` — Zorgt ervoor dat `docs/` en `agent/decision-log.md` bij elke relevante wijziging worden bijgewerkt.
