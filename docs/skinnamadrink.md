# 👑 SkinnamaDrink Game Mode

De game mode **SkinnamaDrink** is een web-port van het Android drank- en partyspel `SkinnamaDrink`, geoptimaliseerd voor live multiplayer op telefoons via Socket.IO.

## Spelverloop (4 Events per Skinnamarink)
Iedere speler (minimaal 3 spelers vereist) is exact één keer de **Skinnamarink** (Monarch):
1. **Troon-aankondiging (`throne_intro`):** De nieuwe monarch betreedt de troon.
2. **Event 1 (Opening):** Keuze uit 2 contrasterende kaarten (*Aanval* vs *Politiek*), met ~35% kans op exclusief **Strategie: Alles of Niets**.
3. **Event 2 (Vast Groepsspel — Chaos):** Start direct zonder keuzescherm en wisselt gegarandeerd af (*De Tijdbom*, *Fuck the Dealer*, *Hoger/Lager Trein*, *Het Dilemma*).
4. **Event 3 (Wending):** Keuzescherm *Aanval* vs *Politiek* (incl. *De Bloeddeal*).
5. **Event 4 (Finale):** Keuzescherm *Aanval* (incl. zeldzame *Kroonroof*) vs *Politiek* (incl. *Het Eeuwige Bewind*).
6. **De Skinnamarink Courant (`round_recap`):** Voorpagina met 1 van de 9 leiderschapsprofielen (+ *Extra Editie* bij Kroonroof), gevolgd door 50% kans op **Kleine Speler Belasting**.

## Categorieën & Thema
| Categorie | Kleur | Events |
| :--- | :--- | :--- |
| **⚔️ Aanval (`AGGRESSION`)** | Crimson Rood (`#B71C1C`) | Slokken Uitdelen, Meest Waarschijnlijk, Steen Papier Zat, De Loser, Wraak (1×/2×), Eliminatie |
| **🤝 Politiek (`POLITICS`)** | Cobalt Blauw (`#0D47A1`) | Alliantie Sluiten, Regel Opleggen, Cowboy, De Bloeddeal, Het Eeuwige Bewind |
| **🔀 Strategie (`STRATEGY`)** | Tactisch Jade (`#00695C`) | Alles of Niets *(alleen Event 1; 0/1/2 slokken inzet $\rightarrow$ 50%/55%/62,5% kans op Status HOOGMOED, met live selectie-preview & 3D flip op Scherm 2)* |
| **🎲 Minigame (`CHAOS`)** | Royal Paars (`#4A148C`) | De Tijdbom, Fuck the Dealer, Hoger/Lager Trein, Het Dilemma |

## Kernmechanieken
- **Verdubbelaars:** *De Loser* ($2\times$ als ontvanger én gever) en *Status HOOGMOED* ($2\times$ op slokken van de monarch) zijn stapelbaar tot $4\times$.
- **Incidenten (max 1× per ronde na Event 1, 2 of 3):** *Verraad* (als bondgenoot geraakt wordt) en *Payback* (bij $\ge 3$ openstaande schuldslokken).
- **Reactieve Kansopstand:** Triggert bij $\ge 8$ uitgedeelde basisslokken in een ronde. Medespelers (behalve bondgenoten) kunnen zich op hun telefoon aanmelden (+2 inzet-slokken) voor revolutiekans $P = R / N$.
- **9 Courant-archetypes (in strikte prioriteitsvolgorde):** Judas, Slappe Theemuts (+2 strafslokken), Kamikaze Gokker, Meedogenloze Tiran, Zonnekoning, Bloeddorstige Krijgsheer, Papieren Tijger, Meesterstrateeg, Neutrale Regent.

## Scherm-modi (Huiskamer vs. Kroeg)
- **🛋️ Huiskamer-modus (`livingroom`):**
  - **Host-scherm (TV):** Puur een weergavescherm zonder knoppen (`isDisplayOnly: true`), opgemaakt als 16:9 slideshow op `100vh` zonder scrollen. De geheime kaart in *Fuck the Dealer* blijft verborgen op het grote scherm.
  - **Telefoons van spelers:** Tonen uitsluitend keuzeknoppen wanneer de speler aan zet is (of mag stemmen/rebelleren). Buiten een keuzemoment tonen telefoons alleen *"👀 Kijk op het grote scherm"*.
- **🍻 Kroeg-modus (`pub`):**
  - Volledige weergave en bediening op alle telefoons, én de host speelt zelf mee als speler.

## Onthullingsanimaties & Spanningsvertraging (`revealState`)
Bij 7 geluks- en geheime-keuzemomenten gebruikt `SkinnamaEngine` een server-gestuurde 2-staps vertraging (`suspense` ~0,55–0,8s zodat iedereen naar het grote scherm kijkt $\rightarrow$ `animating` ~1,0–1,8s animatie $\rightarrow$ definitieve uitslag):
- **Overlappende Kaarttrein (*Hoger / Lager Trein*):** 1 statisch scherm met oneindige reeks (totdat iemand fout gokt); elke nieuwe kaart valt met een stamp-animatie deels over de vorige kaart heen zodat de hele reeks zichtbaar blijft.
- **3D Kaart-flip (`CARD_FLIP`):** *Alles of Niets* en *Fuck the Dealer* (2 schermen: live uitdagerselectie $\rightarrow$ dichte kaart + 2 gokken + onthulling op Scherm 2; 1e gok raak = 5 slokken Dealer, 2e gok raak = 3 slokken Dealer, mis = exacte verschil voor uitdager).
- **Hoger/Lager Stempel (`FTD_HINT`):** *Fuck the Dealer* (tip na 1e foute poging).
- **Revolutiemeter (`REBELLION_ROLL`):** *Reactieve Kansopstand* ($P = R/N$).
- **Geanimeerde Stembalken:** *Het Eeuwige Bewind* en *Het Dilemma* werken beide op 1 scherm: Monarch start/opent de stemming (bij *Het Dilemma* worden de twee stellingen dan pas onthuld) $\rightarrow$ enkele voortgangsbalk vult zich vloeiend $\rightarrow$ 0,8s delay $\rightarrow$ balk splitst zich in twee contrasterende stembalken + inline uitslag & uitleg.
- **Courant-stempel (`COURANT_STAMP`):** *De Skinnamarink Courant* (profielzegel).

## Test-modus (`/host?debug=1`)
Voor het los testen van specifieke events zonder te hoeven wachten op toeval:
- Open **`/host?debug=1`** (op `/host` zonder parameter blijft alles verborgen).
- **Lobby:** Knop **🤖 + Test-speler (Bot)** om in je eentje direct aan 3 spelers te komen.
- **Tijdens SkinnamaDrink:** Knoppen rechtsboven in de topbar:
  - **👑 Monarch-view** & **📱 Speler-view:** Openen een live, klikbare telefoon-preview van respectievelijk de huidige Skinnamarink of een gewone medespeler.
  - **🛠️ Test-paneel:** Opent het test-paneel als zwevende overlay over de pagina (de pagina zelf blijft 100% identiek aan de echte 16:9 weergave):
  - Direct elk van de **17 events** te starten (incl. automatische test-schuld voor *Payback*).
  - **Incidenten** (*Payback* / *Verraad*), **Kansopstand**, **De Courant** en **Belasting** direct te forceren.
  - **HOOGMOED**, **Loser** en **Alliantie** aan/uit te toggelen.
  - **🤖 Bots** automatisch laten stemmen, rebelleren én doorklikken als zij aan de beurt zijn (monarch, uitdager, Bloeddeal-slachtoffer of Hoger/Lager Trein).

- **Interactieve 2-staps Bloeddeal (*De Bloeddeal*):** Scherm 1: Skinnamarink selecteert live een slachtoffer + bevestigt $\rightarrow$ inline spotlight + bevestigingsknop *"Slokken gedronken"*. Scherm 2: slachtoffer selecteert op zijn eigen telefoon live een vergeldingsdoelwit (inclusief de Skinnamarink!) + bevestigt $\rightarrow$ inline spotlight + bevestigingsknop door de Skinnamarink.
- **Interactief Telefoon-duel (*Steen, Papier, Zat*):** De Skinnamarink kiest 2 duellisten met live realtime-highlight op het grote scherm + bevestigingsknop. Daarna kiezen beide duellisten geheim *Steen*, *Papier* of *Schaar* op hun eigen telefoon (met bevestigingsknop), gevolgd door een schuddende-vuisten animatie en onthulling op Scherm 2 (gelijkspel = beide 1 slok).
- **Inline Spotlight-uitslag op 1 scherm (met live selectie + bevestigingsknop):** Bij *Slokken Uitdelen*, *Meest Waarschijnlijk*, *Wraak* (incl. live 1×/2× strafkeuze), *Regel Opleggen*, *De Loser Aanwijzen*, *Alliantie Sluiten*, *Cowboy* en *De Tijdbom* wordt de geselecteerde speler realtime op het grote scherm gemarkeerd vóórdat de Skinnamarink op **✅ Bevestig** klikt; daarna licht de gekozen speler op in de spotlight terwijl de rest dimt en een geanimeerde balk het resultaat toont.

## Technische bestanden
- Engine: `src/skinnamaEngine.js`
- UI-renderer: `public/js/skinnamaUI.js`
- Thema: `public/css/skinnama.css`
- Speelkaarten & kaartachterkant: `public/img/cards/` (incl. `card_back.jpg`)
- Categorie-illustraties: `public/img/events/` (`cat_aggression.jpg`, `cat_politics.jpg`, `cat_strategy.jpg`, `cat_chaos.jpg`)
