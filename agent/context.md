# 🤖 Agent Context — KroegQuiz

Dit bestand bevat de projectspecifieke afspraken en context voor de AI-agent die aan deze codebase werkt.

## Projectoverzicht
- **Naam:** KroegQuiz (met geïntegreerde SkinnamaDrink game mode)
- **Taal (UI & communicatie):** Nederlands
- **Stack:** Node.js (v18 lokaal, v20 in Docker), Express, Socket.IO, `better-sqlite3@11.10.0`, Vanilla HTML/CSS/JS (geen build-stap).
- **Doelomgeving:** Raspberry Pi via `Dockerfile` + `docker-compose.yml`, updates via GitHub (`git@github.com:postmuis/pubquiz.git`).

## 🎯 Kernwaarden & Toetsingskader (Toets elke nieuwe feature hieraan!)
Toets nieuwe functionaliteiten, events en UI-aanpassingen altijd aan deze 5 kernwaarden:

1. **Sociale dynamiek & gezond "naaien" aan tafel:**
   - **SkinnamaDrink** is een strategisch (drank)groepsspel voor een gezellige avond met vrienden. Interactie, tegen elkaar opzetten, bondjes sluiten, wraak nemen en elkaar op een leuke manier naaien vormen de kern van het spelplezier.
2. **Strategie en risico vóór puur geluk:**
   - Events draaien om **strategische keuzes** — soms met gecalculeerd risico — waarbij puur geluk een zo klein mogelijke factor speelt. Spelers moeten het gevoel hebben dat hun keuzes echt ertoe doen.
3. **Regie bij de Skinnamarink, maar afhankelijk van de gunfactor:**
   - De Skinnamarink bepaalt zoveel mogelijk zelf de flow en richting van zijn regeerperiode, maar moet daarbij steeds rekening houden met de andere spelers aan tafel (bondgenoten, tegenstanders, stemmingen, opstanden en wraak).
4. **Minimale schermwissels, maximale focus op de tafel:**
   - Geen eindeloze reeks losse schermen of administratieve tussenstappen. Voeg selectie en uitslag waar mogelijk samen op één overzichtelijk scherm (inline spotlight / animatie), zodat de aandacht bij elkaar en bij het drankje blijft.
5. **Moeiteloze, snelle bediening op telefoons:**
   - Keuzes moeten voor zowel de Skinnamarink als medespelers zo simpel en direct mogelijk te bedienen zijn. In de **Huiskamer-modus** is de TV een rustige, knoppenloze 16:9 diashow (`100vh`, zonder scrollen) en toont de telefoon uitsluitend de keuzeknoppen wanneer je aan zet bent.

## Belangrijke Werkafspraken
1. **Toets aan de Kernwaarden & spar actief (`agent/skills/core-values-sparring/SKILL.md`):**
   - Controleer bij elk ontwerp of voorstel of het bijdraagt aan strategie, sociale dynamiek, weinig schermwissels en frictieloze bediening. Stel gerichte vragen en doe tegenvoorstellen zodra een idee tegen één van de kernwaarden ingaat.
2. **Documentatie altijd actueel houden (`docs/`):**
   - Werk bij elke functionele, technische of database-wijziging direct de relevante bestanden in `docs/` bij (`docs/README.md`, `docs/database.md`, `docs/skinnamadrink.md`, `docs/deployment.md`).
2. **Decision Log bijhouden (`agent/decision-log.md`):**
   - Leg elke nieuwe architectuur-, UX- of productbeslissing vast in `agent/decision-log.md` met datum, context, keuze en gevolgen.
3. **Alleen-lezen frontend voor vragenbeheer:**
   - Vragen (`questions`) en SkinnamaDrink-prompts (`skinnama_prompts`) worden door de gebruiker rechtstreeks in SQLite (`data/pubquiz.db`) beheerd. Bouw geen frontend CRUD-formulieren voor vragen tenzij expliciet gevraagd.
4. **Twee scherm-modi respecteren:**
   - In **Huiskamer-modus (`livingroom`)** mogen pubquizvraag- en antwoordteksten niet op spelertelefoons getoond worden (alleen op het grote scherm).
   - In **Kroeg-modus (`pub`)** worden vragen op elke telefoon getoond én speelt de host zelf mee als speler.
5. **Thema-scheiding:**
   - **KroegQuiz** (Pubquiz, Blitzronde, Strafpunten): Bruin Café / Krijtbord & Koper thema (`public/css/style.css`).
   - **SkinnamaDrink**: Eigen Material 3 thema (`public/css/skinnama.css`) met Crimson Rood, Cobalt Blauw, Tactisch Jade, Royal Paars en Amber Goud.
