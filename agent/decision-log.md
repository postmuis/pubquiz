# 📓 Decision Log

Chronologisch overzicht van alle belangrijke product-, UX- en technische beslissingen voor dit project.

---

## D001 — Express + Socket.IO + Vanilla Frontend zonder build-stap
- **Datum:** 2026-12-25
- **Context:** Real-time multiplayer pubquiz met 1 host en meerdere telefoons over lokaal wifi.
- **Beslissing:** Node.js + Express + Socket.IO backend met statische HTML/CSS/JS zonder frontend bundler.
- **Gevolgen:** Snelle opstarttijd, lichtgewicht op een Raspberry Pi en direct uitvoerbaar met `node server.js`.

## D002 — Eigen identiteit ("KroegQuiz") in plaats van Kahoot-kloon
- **Datum:** 2026-12-25
- **Context:** De eerste versie met 4 felle primaire kleuren en ▲◆●■-vormen leek te veel op Kahoot.
- **Beslissing:** Overstap naar een Nederlands Bruin Café / Krijtbord & Koper thema (`Fraunces` + `Plus Jakarta Sans` + `JetBrains Mono`), bierviltjes met `A/B/C/D`-stempels, team-emblemen (avatars), categorie-labels en een **🃏 Joker (2× punten)** per team.
- **Gevolgen:** Herkenbare eigen sfeer en unieke tactische pubquiz-twist.

## D003 — Twee Scherm-modi: Huiskamer vs. Kroeg
- **Datum:** 2026-12-25
- **Context:** Soms wordt er in een huiskamer met 1 centraal scherm gespeeld, en soms in een kroeg zonder tv waar de host zelf wil meespelen.
- **Beslissing:**
  - `livingroom` (Huiskamer): Vragen alleen op het grote host-scherm; spelertelefoons tonen een 2×2 A/B/C/D-stempad zonder vraagtekst.
  - `pub` (Kroeg): Volledige vragen en antwoorden op alle telefoons; de host wordt automatisch als speler geregistreerd en kan vanaf het host-scherm meespelen.
- **Gevolgen:** `GameManager` stuurt modus-afhankelijke payloads en behandelt de host in `pub`-modus als volwaardige deelnemer.

## D004 — SQLite (`better-sqlite3@11.10.0`) & Geen Quiz-aanmaak via Frontend
- **Datum:** 2026-12-25
- **Context:** Gebruiker wil vragen zelf rechtstreeks in een SQLite-database beheren zonder aanmaak-/bewerkknoppen in de webapp.
- **Beslissing:** Migratie van `data/quizzes.json` naar `data/pubquiz.db` met `better-sqlite3@11.10.0` (Node 18+ prebuilt binaries, WAL-modus). Write-endpoints (`POST`/`PUT`/`DELETE`) en de Quiz Builder UI zijn verwijderd; `/host` heeft een **🔄 Vernieuwen**-knop.
- **Gevolgen:** Externe SQLite-tools kunnen veilig wijzigingen doorvoeren terwijl de server draait.

## D005 — Game Modes + Categorie-selectie i.p.v. Losse Quizzen
- **Datum:** 2026-12-25
- **Context:** In plaats van vaste vooraf samengestelde quizzen wil de gebruiker kiezen tussen Game Modes waarbij **Pubquiz** de standaard is en categorieën de vragen bepalen.
- **Beslissing:** Enkele `questions`-tabel met `category`-kolom. Host kiest eerst Scherm-modus (Stap 1), daarna Game Mode (`pubquiz`, `blitz`, `hardcore`) + categorieën en aantal vragen (Stap 2).
- **Gevolgen:** Eenvoudiger vragenbeheer in SQLite en direct dynamische ronden uit elke gewenste mix van categorieën.

## D006 — SkinnamaDrink als 4e Game Mode
- **Datum:** 2026-12-25
- **Context:** Gebruiker wilde een web-kopie van zijn eigen Android-app `d:\skinnamadrink` als extra game mode.
- **Beslissing:** Volledige server-side `SkinnamaEngine` (`src/skinnamaEngine.js`), gedeelde UI (`public/js/skinnamaUI.js`), origineel Material 3 kleurenthema (`public/css/skinnama.css`), echte speelkaart-PNG's (`public/img/cards/`) en alle prompts opgeslagen in tabel `skinnama_prompts` in `data/pubquiz.db`.
- **Gevolgen:** Pass-the-phone mechanieken (Dilemma, Eeuwige Bewind, Kansopstand) werken nu live en simultaan op de telefoons van alle spelers.

## D007 — Multi-stage Docker & Git Deploy Workflow voor Raspberry Pi
- **Datum:** 2026-12-25
- **Context:** De server moet stabiel op een Raspberry Pi in Docker draaien en eenvoudig via Git te updaten zijn.
- **Beslissing:** Multi-stage `Dockerfile` (`node:20-bookworm-slim` met build-tools voor ARM `better-sqlite3`), `docker-compose.yml` met `./data:/app/data` volume, `PUBLIC_URL` env-ondersteuning voor QR-codes, en `.gitignore` voor `node_modules/` en `data/*.db*`.
- **Gevolgen:** Eenvoudige update-cycle (`git pull && docker compose up -d --build`) met behoud van de lokale SQLite-database.

## D008 — SkinnamaDrink in Huiskamer-modus: Knoppenloos TV-scherm & Minimale Speler-controller
- **Datum:** 2026-12-25
- **Context:** In de huiskamer-modus moet het centrale host-scherm puur als weergavescherm dienen zonder knoppen, en moeten spelertelefoons alleen de benodigde keuzeknoppen tonen.
- **Beslissing:**
  - `SkinnamaEngine` ontvangt `screenMode` (`livingroom` / `pub`). In `livingroom` krijgt de host `isDisplayOnly: true` en `canControl: false`, en lekt de geheime Dealer-kaart niet op het centrale scherm.
  - `public/js/skinnamaUI.js` rendert op het host-scherm in `livingroom` nul `<button>`-elementen (alle kaarten/spelers zijn niet-klikbare `<div>`s) en op spelertelefoons een minimalistische controller (`renderLivingroomPhone`) met alleen actieve keuzeknoppen.
- **Gevolgen:** Strakke scheiding tussen presentatiescherm en telefoon-controller; alle spelers kijken samen naar het grote scherm.

## D009 — Server-gestuurde Spanningsvertraging & Onthullingsanimaties in SkinnamaDrink
- **Datum:** 2026-12-25
- **Context:** Bij kans- en geheime-stemmingsmomenten (zoals *Alles of Niets*) miste een korte pauze na bevestiging en een visuele onthullingsanimatie op het scherm.
- **Beslissing:** Uniforme `scheduleReveal()`-helper in `SkinnamaEngine` met `stage: 'suspense'` (550–800ms, uitkomst verborgen in payload) gevolgd door `stage: 'animating'` (CSS 3D kaart-flip, revolutiemeter, stembalken en Courant-stempel) voor alle 7 geselecteerde events (`ALL_OR_NOTHING`, `REBELLION`, `HIGHER_LOWER_TRAIN`, `FUCK_THE_DEALER`, `MANDATE_EXTENSION`, `DILEMMA`, `round_recap`).
- **Gevolgen:** Spelers hebben tijd om van hun telefoon op te kijken naar het grote scherm; TV en telefoons blijven 100% synchroon en dubbel-tikken wordt tijdens de onthulling geblokkeerd.

## D010 — Verborgen Event Test-paneel & Test-bots via `/host?debug=1`
- **Datum:** 2026-12-25
- **Context:** Het handmatig testen van individuele of zeldzame SkinnamaDrink-events (zoals *Kroonroof*, *Kansopstand*, *Payback* of *Het Eeuwige Bewind*) kostte te veel tijd via reguliere rondes.
- **Beslissing:** URL-gated debug-modus (`/host?debug=1`) met `host:debug_add_bot` (test-bots in de lobby) en `host:debug_skinnama` (`handleDebugAction` in `SkinnamaEngine`) voor direct event-lanceren, incidenten/opstand forceren, status-toggles en bot-stemmingen.
- **Gevolgen:** Normale `/host`-sessies blijven 100% schoon, terwijl elk event binnen enkele seconden solo of met groep te testen is.

## D011 — Inline Spotlight-uitslag op 1 scherm voor spelerkeuze-events
- **Datum:** 2026-12-27
- **Context:** Losse bevestigingsschermen na het kiezen van een speler haalden context (zoals de stelling bij *Meest Waarschijnlijk* of de regel bij *Regel Opleggen*) weg.
- **Beslissing:** `DISTRIBUTE`, `MOST_LIKELY`, `CURSE`, `LOSER`, `ALLIANCE`, `COWBOY` en `TIME_BOMB` blijven na keuze in `event_active` (`stage: 'resolved'`) met een spotlight-animatie op de gekozen speler, gedimde overige spelers en een categorie-gekleurde callout-balk.
- **Gevolgen:** Minder schermwissels, context blijft zichtbaar en hogere leesbaarheid op het 16:9 huiskamerscherm.

## D012 — Interactief Telefoon-duel voor Steen, Papier, Zat
- **Datum:** 2026-12-27
- **Context:** Spelers moeten keuzes ook echt interactief op hun eigen telefoon kunnen maken in plaats van alleen fysiek aan tafel.
- **Beslissing:** `ROCK_PAPER_DRINK` werkt in 2 schermen: (1) realtime gesynchroniseerde duellist-selectie + bevestigingsknop door de Skinnamarink; (2) beide duellisten kiezen geheim *Steen/Papier/Schaar* + bevestigen op hun telefoon, gevolgd door een schuddende-vuisten animatie (`RPS_SHAKE`) en onthulling op Scherm 2 (winnaar/verliezer of gelijkspel = beide 1 slok).
- **Gevolgen:** Volledig interactieve multiplayer-ervaring met live feedback op het grote scherm.

## D013 — Vastleggen van Kernwaarden & Toetsingskader in `agent/context.md`
- **Datum:** 2026-12-27
- **Context:** Bij het doorontwikkelen van events en nieuwe functionaliteiten is een helder productkompas nodig.
- **Beslissing:** 5 kernwaarden vastgelegd in `agent/context.md`: (1) sociale dynamiek & bondjes/naaien, (2) strategie & risico vóór puur geluk, (3) regie bij Skinnamarink met gunfactor van de groep, (4) minimale schermwissels / focus op tafel, (5) moeiteloze telefoonbediening & knoppenloze 16:9 TV-diashow.
- **Gevolgen:** Elke nieuwe feature of event-wijziging wordt voortaan expliciet langs deze 5 kernwaarden gelegd.

## D014 — Interactieve 2-scherm Bloeddeal met live selectie & slok-bevestiging
- **Datum:** 2026-12-27
- **Context:** De Bloeddeal moest een spannendere 2-scherm interactie krijgen waarbij beide keuzes live zichtbaar zijn op het grote scherm en de Skinnamarink het tempo bewaakt.
- **Beslissing:** `BLOOD_DEAL` doorloopt `pick_victim` (live selectie + bevestig) $\rightarrow$ `victim_drinking` (inline spotlight + Monarch bevestigt slokken) $\rightarrow$ `pick_revenge` (slachtoffer kiest live op eigen telefoon, incl. Monarch + bevestig) $\rightarrow$ `revenge_drinking` (inline spotlight + Monarch bevestigt slokken $\rightarrow$ klaar, geen 3e los scherm).
- **Gevolgen:** Maximale sociale spanning aan tafel (live aanwijzen/plagen op het grote scherm) met behoud van regie bij de Skinnamarink.

## D015 — Alles of Niets: Live inzet-weergave, 2-scherm onthulling & aangescherpte kansen (50% / 55% / 62,5%)
- **Datum:** 2026-12-27
- **Context:** 75% winstkans bij 2 slokken was te hoog; daarnaast is het spannender als de tafel op Scherm 1 live ziet wat de Skinnamarink kiest en op Scherm 2 de inzet, 3D-kaartflip en uitkomst op één scherm blijven staan.
- **Beslissing:** Winstkansen verlaagd naar `50%` (0 slokken), `55%` (1 slok) en `62,5%` (2 slokken). Live `SET_CONFIG` sync op Scherm 1, gevolgd door `0,8s` delay + 3D flip + inline resultaatbevestiging op Scherm 2 zonder extra 3e summary-scherm.
- **Gevolgen:** Beter risicobeheer (Kernwaarde 2) en vloeiende 2-scherm presentatie zonder schermwissels (Kernwaarde 4).

## D016 — Live selectie-highlight + Bevestigingsknop op alle spelerkeuze-events
- **Datum:** 2026-12-27
- **Context:** Voor een consistente bediening en om per ongeluk verkeerd aantikken te voorkomen (en spanning op het TV-scherm op te bouwen) wilden we hetzelfde live-selectie + bevestigingspatroon ook op de 7 enkelvoudige spelerkeuze-events.
- **Beslissing:** `DISTRIBUTE`, `MOST_LIKELY`, `LOSER`, `ALLIANCE`, `CURSE`, `COWBOY` en `TIME_BOMB` gebruiken nu `SELECT_TARGET` (`draftTargetId` realtime zichtbaar op TV) gevolgd door `CONFIRM_TARGET` via de knop **✅ Bevestig keuze**.
- **Gevolgen:** Uniforme, foutbestendige bediening door de hele app heen.

## D017 — Wraak (voorheen Payback): 1-scherm flow met live speler- & 1×/2× strafkeuze
- **Datum:** 2026-12-27
- **Context:** Payback (Bloedwraak) had nog een losse lijst + los 2e bevestigingsscherm.
- **Beslissing:** Hernoemd naar **Wraak** en omgebouwd naar 1 scherm: live gesynchroniseerde spelerselectie + live `1×`/`2×` strafkeuze + **✅ Bevestig Wraak** $\rightarrow$ inline spotlight & uitslagbalk op hetzelfde scherm.
- **Gevolgen:** Consistente 1-scherm UX in lijn met alle andere Aanval-events.

## D018 — Eliminatie: Hernoemd + Live selectie, Challenge-onthulling & inline uitslag op Scherm 2
- **Datum:** 2026-12-27
- **Context:** De Eliminatie (Kroonroof) had nog directe tik-selectie en een los 3e uitslagscherm.
- **Beslissing:** Hernoemd naar **Eliminatie**. Scherm 1 toont live selectie + **✅ Bevestig uitdager**, gevolgd door `0,85s` delay (`ELIM_CHALLENGE`) naar Scherm 2 met geanimeerde challenge-onthulling, winnaar-keuze en inline strafmelding op dezelfde pagina.
- **Gevolgen:** Spannende opbouw naar het duel en geen los 3e scherm meer.

## D019 — Het Eeuwige Bewind: 1-scherm flow met groeiende stemmenbalk die splitst in voor/tegen
- **Datum:** 2026-12-27
- **Context:** Het Eeuwige Bewind bestond nog uit 2 schermen en startte direct met stemmen zonder opening door de Skinnamarink.
- **Beslissing:** Omgebouwd naar 1 scherm (`ready` $\rightarrow$ `voting` met 1 live voortgangsbalk $\rightarrow$ `counting` 0,8s delay $\rightarrow$ `resolved` met gesplitste voor/tegen-balk en inline bevestiging + **Volgend Event →**).
- **Gevolgen:** Sterke spanningsboog en volledig 1-scherm verloop.

## D020 — Fuck the Dealer: 2-scherm flow met live uitdagerselectie, dichte kaart & aangepaste slokken (5 / 3 / exact verschil)
- **Datum:** 2026-12-28
- **Context:** Fuck the Dealer had nog directe klik zonder bevestiging en een los 3e summary-scherm.
- **Beslissing:** Scherm 1 toont live selectie + **✅ Bevestig uitdager**. Scherm 2 toont de dichte koninklijke kaart (`card_back.jpg`), poging 1 & 2 met onmogelijke kaarten uitgeschakeld op de telefoon van de uitdager, 3D kaart-flip en inline uitslag: 1e gok raak = **5 slokken** voor de Skinnamarink, 2e gok raak = **3 slokken** voor de Skinnamarink, mis = **exact verschil** voor de uitdager.
- **Gevolgen:** Volledige 2-scherm presentatie met strakke spanning en geen 3e los scherm.

## D021 — Hoger / Lager Trein: 1 scherm, overlappende kaarthistorie met stamp-animatie & oneindige reeks
- **Datum:** 2026-12-28
- **Context:** De trein stopte eerder na 5 kaarten en sprong bij elke gok naar een apart kaart-flip scherm, waardoor de reeks niet zichtbaar was.
- **Beslissing:** `HIGHER_LOWER_TRAIN` blijft nu op 1 scherm met `cardHistory`, overlappende kaarten (zodat waarde/kleur van vorige kaarten leesbaar blijft), een stamp-animatie (`skCardStampIn`) voor elke nieuwe kaart, oneindige reeks tot een fout en inline uitslagbalk.
- **Gevolgen:** Snellere flow zonder schermwissels en direct zichtbare oplopende spanning bij een lange reeks.

## D022 — Het Dilemma: 1-scherm flow gelijk aan Het Eeuwige Bewind + horizontale Event-banner
- **Datum:** 2026-12-28
- **Context:** Het Dilemma had nog een los 2e summary-scherm en toonde direct de stellingen; daarnaast werd de verticale event-banner met rond embleem afgesneden op `100vh`.
- **Beslissing:** `DILEMMA` omgebouwd naar 1 scherm (`ready` $\rightarrow$ Skinnamarink start & onthult stellingen $\rightarrow$ `voting` met 1 vloeiend vullende stembalk $\rightarrow$ `counting` 0,8s delay $\rightarrow$ `resolved` met gesplitste A/B-balk, inline uitleg & **Volgend Event →**). Event-banner omgezet naar horizontale layout (`.sk-hero-horizontal` met `flex-shrink: 0`).
- **Gevolgen:** Alle SkinnamaDrink-events volgen nu een consistente, minimale-schermwissels flow die altijd netjes binnen 16:9 `100vh` past.

## D023 — Ontkoppeling in 2 losse games onder centrale Hub "Spellendoos"
- **Datum:** 2026-12-28
- **Context:** SkinnamaDrink heeft een geheel eigen identiteit en thema gekregen en hoort niet langer onder de KroegQuiz Quizmaster-UI.
- **Beslissing:** Centrale landingspagina `/` omgebouwd naar **🎲 Spellendoos** (universele tafelcode-invoer + 2 losse game-kaarten). Eigen host-omgevingen op `/kroegquiz/host` (`kroegquizHost.js`) en `/skinnamadrink/host` (`skinnamaHost.js`, incl. `?debug=1`), met behoud van 1 gedeelde Express/Socket.IO-server en 1 Docker-container voor de Raspberry Pi. `/host` stuurt backwards-compatible door naar `/` (of `/skinnamadrink/host?debug=1`).
- **Gevolgen:** Schone branding per spel, beter onderhoudbare host-code en makkelijk uitbreidbaar met toekomstige spellen in de Spellendoos.

## D024 — Troon-intro vernieuwd naar Koninklijk Tafel-dossier + Stripboek-troonzaal
- **Datum:** 2026-12-28
- **Context:** Het `throne_intro`-scherm oogde vlak en herhalend vergeleken met het stripboek-keuzescherm en de geïllustreerde event-banners.
- **Beslissing:** `throne_intro` omgebouwd naar een rijke troonzaal-hero (`.sk-throne-hero` met stripboek-achtergrond `throne_bg.jpg` en CSS-fallback, geanimeerde kroningsnaam en 4-stappen regeerlijn) + live **Koninklijk Tafel-dossier** (`throneDossier` in `SkinnamaEngine.getStateFor`: slokkenstand & plek, openstaande rekeningen/schuldenaars en actuele tafelstatus met Loser & allianties) + pulserende gouden wacht-pill.
- **Gevolgen:** Direct sociale spanning en gespreksstof zodra een nieuwe Skinnamarink de troon bestijgt, visueel volledig in lijn met het keuzescherm en passend binnen 16:9 `100vh`.

## D025 — De Skinnamarink Courant in koninklijke donkere stijl + blijvende stempel
- **Datum:** 2026-12-28
- **Context:** De licht-beige Courant viel uit de toon bij het nieuwe donkere goud/karmozijn Troon-scherm, en de gestempelde hoofdkop uit `COURANT_STAMP` werd daarna overschreven door een ander blok zonder stempel.
- **Beslissing:** `COURANT_STAMP` en `round_recap` delen nu exact dezelfde `renderCourantMasthead` (`.sk-courant-hero`) en `.sk-courant-body` in donker goud/mahonie-thema. De zegelstempel (`.sk-courant-stamp`) blijft permanent op exact dezelfde plek liggen (`.sk-courant-stamp-slam` stopt op `rotate(-2deg)`), terwijl beschrijving, 4 gekleurde stat-tegels en wacht-pill/knop er vloeiend onder verschijnen (`.sk-courant-details-in`).
- **Gevolgen:** Consistente koninklijke look-and-feel door de hele ronde-cyclus zonder dat de hoofdkop-stempel wegvalt.

## D026 — Contextgevoelige overgangen na Events (Kaart-deal, Minigame-klapper, Plot-twist Alarm & Courant-opkomst)
- **Datum:** 2026-12-28
- **Context:** Na de vloeiende overgang *van* het keuzescherm *naar* het event voelde het afsluiten van een event nog als een harde, koude knip.
- **Beslissing:** Vier korte, automatische overgangen toegevoegd zonder extra klikken: (1) kaart-deal entree op `event_choice` (`.sk-draft-deal-left` / `.sk-draft-deal-right` gecombineerd met de gouden gloeirand), (2) `MINIGAME_INTRO` splash (`420ms` + `880ms`) vóór Event 2, (3) `PLOT_ALERT` alarm-splash met schud-animatie (`360ms` + `880ms`) bij Incidenten en Kansopstand (ook via het Test-paneel), en (4) vloeiende `skCourantMastheadIn` opkomst op De Courant.
- **Gevolgen:** Consistent bioscoop-ritme over de volledige regeercyclus en directe haakjes voor toekomstige geluidseffecten.
