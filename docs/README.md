# 🎲 Spellendoos — Applicatiedocumentatie

**Spellendoos** is een real-time multiplayer spelavond-platform gebouwd met **Node.js**, **Express**, **Socket.IO** en **SQLite**, met twee volledig losse games binnen één Docker-container: **🍻 KroegQuiz** en **👑 SkinnamaDrink**.

## 📚 Documentatie-overzicht
- [Database & Vragenbeheer](database.md) — SQLite-schema (`questions` en `skinnama_prompts`) en SQL-voorbeelden.
- [SkinnamaDrink Game Mode](skinnamadrink.md) — Spelverloop, 17 events, incidenten en De Skinnamarink Courant.
- [Deployment & Raspberry Pi](deployment.md) — Draaien met Docker Compose op Raspberry Pi en updaten via Git.

---

## 🖥️ Twee Scherm-modi (Stap 1 op `/host`)
1. **🛋️ Huiskamer-modus (`livingroom`):**
   - Eén centraal scherm (TV/laptop) toont de vragen, categorieën, timer en tussenstanden.
   - De host presenteert alleen en speelt niet mee.
   - Telefoons van spelers tonen **geen** vraag- of antwoordteksten, alleen een groot 2×2 **A / B / C / D**-bierviltjes-stempad (+ 🃏 Joker-knop).
2. **🍻 Kroeg-modus (`pub`):**
   - Bedoeld voor situaties zonder centraal scherm (bijv. aan een tafel in de kroeg).
   - Alle vragen en antwoordopties verschijnen volledig op de telefoon van elke speler.
   - De host vult een eigen teamnaam & embleem in en speelt zelf direct mee vanaf het host-scherm.

---

## 🎮 Game Modes (Stap 2 op `/host`)
| Game Mode | Sleutel | Beschrijving |
| :--- | :--- | :--- |
| **🍺 Pubquiz *(Standaard)*** | `pubquiz` | Categorieën naar keuze uit SQLite, snelheidspunten (50%–100%) en 1 **🃏 Joker (2× punten)** per team. |
| **⚡ Blitzronde** | `blitz` | Snelvuur met vast **10 seconden** per vraag uit de gekozen categorieën. |
| **🔥 Strafpunten** | `hardcore` | Fout antwoord kost **-250 punten** (of **-500** bij ingezette Joker, minimum score 0). |
| **👑 SkinnamaDrink** | `skinnamadrink` | Koninklijk drank- en partyspel met 4-event bewind, 17 events, minigames, allianties en De Courant (min. 3 spelers). |

---

## 📁 Projectstructuur
```plaintext
.
├── server.js                 # Express routes, read-only API & Socket.IO event wiring
├── src/
│   ├── quizStore.js          # SQLite (better-sqlite3) voor questions & skinnama_prompts
│   ├── gameManager.js        # Kamerbeheer (PIN, timers, scores, modes, SkinnamaDrink brug)
│   └── skinnamaEngine.js     # Volledige SkinnamaDrink spelengine & ArchetypeEngine
├── public/
│   ├── index.html            # Centrale Game Hub ("Spellendoos")
│   ├── kroegquiz/
│   │   └── host.html         # KroegQuiz Host-omgeving (Pubquiz / Blitz / Strafpunten)
│   ├── skinnamadrink/
│   │   └── host.html         # SkinnamaDrink Host-omgeving (+ ?debug=1 Test-paneel)
│   ├── play.html             # Universele mobiele speler-interface (dynamische branding)
│   ├── css/
│   │   ├── style.css         # Gedeeld thema + KroegQuiz stijl
│   │   └── skinnama.css      # SkinnamaDrink Material 3 thema (Rood/Blauw/Jade/Paars/Goud)
│   ├── js/
│   │   ├── kroegquizHost.js  # KroegQuiz host clientlogica
│   │   ├── skinnamaHost.js   # SkinnamaDrink host clientlogica
│   │   ├── play.js           # Universele speler clientlogica
│   │   └── skinnamaUI.js     # Gedeelde SkinnamaDrink UI-renderer (Host & Speler)
│   └── img/                  # Speelkaart-PNG's, card_back.jpg & categorie-emblemen
├── data/
│   └── pubquiz.db            # SQLite database (buiten Git en via Docker volume gemount)
├── docs/                     # Projectdocumentatie (deze map)
├── agent/                    # AI-agent context, decision log & skills
├── Dockerfile                # Multi-stage Node 20 ARM64/ARMv7 image voor Raspberry Pi
└── docker-compose.yml        # Docker Compose configuratie
```

---

## 🌐 Routes & API
- `GET /` — Centrale Game Hub (**🎲 Spellendoos**)
- `GET /kroegquiz/host` — KroegQuiz Host-omgeving
- `GET /skinnamadrink/host` — SkinnamaDrink Host-omgeving (met `?debug=1` voor Test-paneel & auto-8-bots)
- `GET /host` — Redirect naar `/` (of `/skinnamadrink/host?debug=1` bij `?debug=1`)
- `GET /play?pin=XXXXXX` — Universele mobiele spelerpagina (auto-fill via QR-code & automatische game-branding)
- `GET /api/categories` — Alleen-lezen overzicht van categorieën en aantallen vragen uit SQLite
