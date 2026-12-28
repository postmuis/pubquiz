# 🗄️ Database & Vragenbeheer (`data/pubquiz.db`)

Alle vragen en SkinnamaDrink-prompts worden opgeslagen in één lokale **SQLite-database**: `data/pubquiz.db` (aangestuurd door `better-sqlite3` in `src/quizStore.js` met `WAL`-modus en `foreign_keys = ON`).

De app heeft bewust **geen** knoppen aan de voorkant om vragen aan te maken of te bewerken. Je beheert de inhoud zelf direct in `data/pubquiz.db` (bijv. met **DB Browser for SQLite**, **DBeaver** of via de SQLite CLI) en klikt op `/host` op **🔄 Vernieuwen** om wijzigingen direct te laden.

---

## 1. Tabel `questions` (Pubquiz, Blitzronde & Strafpunten)

| Kolom | Type | Standaard | Toelichting |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `AUTOINCREMENT` | Unieke primaire sleutel |
| `category` | `TEXT` | `'Algemeen'` | Categorienaam (verschijnt automatisch als keuze-chip op `/host`) |
| `text` | `TEXT` | *(verplicht)* | De vraagtekst |
| `option_a` | `TEXT` | *(verplicht)* | Antwoord A |
| `option_b` | `TEXT` | *(verplicht)* | Antwoord B |
| `option_c` | `TEXT` | `NULL` | Antwoord C (optioneel voor 2- of 3-keuzevragen) |
| `option_d` | `TEXT` | `NULL` | Antwoord D (optioneel) |
| `correct_option` | `TEXT` | *(verplicht)* | `'A'`, `'B'`, `'C'` of `'D'` |
| `time_limit` | `INTEGER` | `20` | Tijdslimiet in seconden (5–120; in *Blitzronde* altijd overschreven naar 10s) |
| `points` | `INTEGER` | `1000` | Basispunten (0–5000) |
| `created_at` | `TEXT` | `datetime('now')` | Aanmaakdatum |

### Voorbeeld: nieuwe pubquizvraag toevoegen
```sql
INSERT INTO questions (category, text, option_a, option_b, option_c, option_d, correct_option, time_limit, points)
VALUES (
  'Muziek & Film',
  'Welke band maakte het album Dark Side of the Moon?',
  'Queen',
  'Pink Floyd',
  'U2',
  'Nirvana',
  'B',
  20,
  1000
);
```

---

## 2. Tabel `skinnama_prompts` (SkinnamaDrink)

| Kolom | Type | Toelichting |
| :--- | :--- | :--- |
| `id` | `INTEGER` | `AUTOINCREMENT` |
| `type` | `TEXT` | `'MOST_LIKELY'`, `'CURSE'`, `'ELIMINATION'`, `'DILEMMA'` of `'TIME_BOMB'` |
| `text` | `TEXT` | Stelling, regel, duel-opdracht, Dilemma Optie A, of Tijdbom-categorie |
| `option_b` | `TEXT` | Alleen gevuld bij `type = 'DILEMMA'` (Dilemma Optie B) |
| `created_at` | `TEXT` | Aanmaakdatum |

### Voorbeelden: nieuwe SkinnamaDrink-prompts toevoegen
```sql
-- Nieuwe Meest Waarschijnlijk stelling
INSERT INTO skinnama_prompts (type, text)
VALUES ('MOST_LIKELY', 'Wie valt er vanavond als eerste in slaap op de bank?');

-- Nieuw Dilemma
INSERT INTO skinnama_prompts (type, text, option_b)
VALUES ('DILEMMA', 'Nooit meer bier drinken', 'Nooit meer bitterballen eten');

-- Nieuwe Tijdbom-categorie
INSERT INTO skinnama_prompts (type, text)
VALUES ('TIME_BOMB', 'Bekende Nederlanders');
```
