# 👑 SkinnamaDrink Game Mode

De game mode **SkinnamaDrink** is een web-port van het Android drank- en partyspel `SkinnamaDrink`, geoptimaliseerd voor live multiplayer op telefoons via Socket.IO. Het spel draait onder de centrale **Spellendoos**-hub op `/skinnamadrink/host`.

## Spelverloop (4 Events per Skinnamarink)
Iedere speler (minimaal 3 spelers vereist) is exact één keer de **Skinnamarink** (Monarch). In de lobby op `/skinnamadrink/host` speelt optioneel achtergrondmuziek op een loop (`public/audio/skinnama_theme.mp3`, aan/uit via de geluid-toggle linksonder); deze stopt automatisch zodra het spel start.

1. **Troon-aankondiging (`throne_intro`):** Stripboek-troonzaal (`throne_bg.jpg`) met het live **Koninklijk Tafel-dossier** (slokkenstand & plek, openstaande rekeningen en actuele tafelstatus met Loser en bondjes).
2. **Event 1 (Opening):** Keuze uit 2 contrasterende kaarten (*Aanval* vs *Politiek*), met ~35% kans op exclusief **Strategie: Alles of Niets**.
3. **Event 2 (Vast Groepsspel — Chaos):** Start direct zonder keuzescherm (na een `MINIGAME_INTRO` klapper) en wisselt gegarandeerd af (*De Tijdbom*, *Fuck the Dealer*, *Hoger / Lager Trein*, *Het Dilemma*).
4. **Event 3 (Wending):** Keuzescherm *Aanval* vs *Politiek* (incl. *De Bloeddeal*).
5. **Event 4 (Finale):** Keuzescherm *Aanval* (incl. zeldzame *Eliminatie*) vs *Politiek* (incl. *Het Eeuwige Bewind*).
6. **De Skinnamarink Courant (`round_recap`):** Voorpagina in koninklijk donker thema met permanente zegelstempel en 1 van de 9 leiderschapsprofielen (+ *Extra Editie* bij *Eliminatie*), gevolgd door 50% kans op **Kleine Speler Belasting**.
7. **Koninklijk Eindgala (`game_over`):** 2-koloms 16:9 finale met **4 dynamische Avond-awards** (*De Spons van de Avond*, *Meest Meedogenloze Koning* + 2 verhaal-/status-awards zoals *Koningskoppel*, *De Achterbakse Judas*, *Barferdie van de Avond*, *De Eeuwige Loser*, of fallbacks *De Droogkloot* / *De Diplomaat*), compacte medaille-ranglijst, persoonlijke eindstand op spelers-telefoons en **🔄 Nog een potje met deze tafel**.

## Categorieën & Thema
| Categorie                     | Kleur                     | Events                                                                                                                                                           |
| :---------------------------- | :------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **⚔️ Aanval (`AGGRESSION`)**  | Crimson Rood (`#B71C1C`)  | Slokken Uitdelen, Meest Waarschijnlijk, Steen Papier Zat, De Loser Aanwijzen, Wraak (1×/2×), Eliminatie                                                          |
| **🤝 Politiek (`POLITICS`)**  | Cobalt Blauw (`#0D47A1`)  | Alliantie Sluiten, Regel Opleggen, Cowboy, De Bloeddeal, Het Eeuwige Bewind                                                                                      |
| **🔀 Strategie (`STRATEGY`)** | Tactisch Jade (`#00695C`) | Alles of Niets *(alleen Event 1; 0/1/2 slokken inzet → 50%/55%/62,5% kans op Status HOOGMOED, met live selectie-preview & 3D flip op Scherm 2)* |
| **🎲 Minigame (`CHAOS`)**     | Royal Paars (`#4A148C`)   | De Tijdbom, Fuck the Dealer, Hoger / Lager Trein, Het Dilemma                                                                                                    |

## 🏷️ Statussen
Spelers kunnen tijdens het spel blijvende of tijdelijke statussen krijgen die badges tonen in de statusbalk, het spelersgrid, het troondossier en de eindstand.

| Status | Type | Hoe te krijgen | Duur | Kernwerking |
| :-- | :-- | :-- | :-- | :-- |
| **🔥 HOOGMOED (2×)** | Monarch | *Alles of Niets* winnen | 1 bewind | $2\times$ op uitgedeelde slokken van de Monarch |
| **🎯 De Loser (2×)** | Enkel (max 1) | *De Loser Aanwijzen* (of via *Barferdie*) | Tot overdracht | $2\times$ slokken als ontvanger én gever |
| **🤝 Alliantie** | Duo (max 1) | *Alliantie Sluiten* | Tot breuk of upgrade | Geen aanvallen, stem- en opstandssteun |
| **💘 Verliefd (Alliantie+)** | Duo (max 1) | Verhaal-incident *Verliefd* | Rest van sessie | Alliantie-regels + deelt normale slokken |
| **🗡️ Judas** | Speler | *Verraad* bij *De Verleiding* | Rest van sessie | Paria-nadelen + +1 schurkenslok & Opruier |
| **🤮 Barferdie** | Speler (max 1) | Verhaal-incident *Barferdie* | Rest van sessie | Immuun voor opnieuw *De Loser* worden |

### Details per status
- **🔥 HOOGMOED (2×):** Tijdelijke buff voor de actieve Skinnamarink na winst bij *Alles of Niets*. Verdubbelt alle slokken die de Monarch tijdens dit bewind aan anderen uitdeelt. Stapelbaar met **De Loser** tot $4\times$.
- **🎯 De Loser (2×):** Max. 1 speler tegelijk draagt deze status. De Loser krijgt en geeft dubbele slokken (stapelbaar met **HOOGMOED** tot $4\times$). De engine houdt exact de **extra Loser-slokken** bij (`Math.floor(effective / 2)` wanneer `receiverId === currentLoserId`); bij **$\ge 10$ extra Loser-slokken** triggert het verhaal-incident **🤮 Barferdie**.
- **🤝 Alliantie:** Max. 1 actief bondgenootschap tegelijk in het spel. Bondgenoten kunnen elkaar geen directe slokken geven, stemmen bij *Het Eeuwige Bewind* automatisch VOOR elkaar en mogen niet tegen elkaar rebelleren bij *Kansopstand*. Een bestaande alliantie uit een eerdere ronde kan via *De Verleiding* worden verbroken óf via 5 verhalende triggers upgraden naar **💘 Verliefd**.
- **💘 Verliefd (Alliantie+):** Eenmalige upgrade van de actieve alliantie (`isInLove: true`, max. 1× per sessie).
  - *Geërfde regels:* blijft beschermd tegen onderlinge aanvallen, behoudt loyaliteit bij stemmingen/opstanden, blokkeert *De Verleiding* en voorkomt nieuwe allianties.
  - *Slokken delen (`LOVE_SHARE`):* alle normale uitgedeelde slokken worden gedeeld met de partner (zichtbaar via de roze **`💘 Liefdesband`**-balk onder uitslagen en als preview bij *Kleine Speler Belasting*). **Loser ($2\times$)** geldt uitsluitend voor de drager zelf (A normaal `4` → B Loser `8`; A Loser `4` uit basis `2` → B normaal `2`). Eigen inzetten (*Alles of Niets*, *Kansopstand*) en gelijktijdige straffen (*SPZ* gelijkspel, beide in *Het Dilemma* minderheid) worden **niet** dubbel gedeeld.
- **🗡️ Judas:** Blijvende schurken-status die wordt toegekend zodra een Skinnamarink bij *De Verleiding* kiest voor **Verraad** *(de 3 verraadslokken zelf krijgen geen +1 bonus)*.
  - *Nadelen (Politieke paria):* kan geen alliantie sluiten (`ALLIANCE` uitgesloten in draft) of gekozen worden als bondgenoot, verliest stemrecht bij *Het Eeuwige Bewind* (inclusief de eigen automatische voor-stem) en krijgt tijdens zijn eigen bewind al een *Kansopstand* bij **6** basisslokken (i.p.v. 8).
  - *Voordelen (Meedogenloze stoker):* deelt **+1 extra schurkenslok** uit bij aanvallen, duels en vergelding (`JUDAS_BONUS_ACTION_TYPES`, zichtbaar via de **`🗡️ Judas-bonus`**-balk en meegenomen in `LOVE_SHARE` zonder de extra Loser-telling te vervuilen) en speelt als **Opruier** bij *Kansopstand* (**1** inzet-slok i.p.v. 2, telt voor **2 rebellen** mee in `rebelPower`).
- **🤮 Barferdie:** Blijvende status-badge voor de oorspronkelijke Loser zodra die $\ge 10$ extra Loser-slokken heeft gedronken (max. 1× per sessie). De Loser-status verhuist op dat moment naar een willekeurige andere speler; als *Barferdie* ben je daarna **immuun om opnieuw als De Loser gekozen te worden** (*"heeft z'n lesje wel geleerd"*, zichtbaar als `🤮 Immuun` in het *Loser*-keuzescherm).

## Kernmechanieken
Voor het volledige overzicht van alle 6 statussen en hun wisselwerkingen, zie het hoofdstuk **🏷️ Statussen** hierboven.

- **Incidenten-systeem (3 categorieën):**
  - **Mid-ronde Incidenten *(max 1× per bewind na Event 1, 2 of 3)*:** Starten met een karmozijnrode alarm-flits (`PLOT_ALERT`). Prioriteitsvolgorde:
    1. **🔥 Kansopstand (Crisis-incident):** Triggert bij $\ge 8$ uitgedeelde basisslokken (of **$\ge 6$** als de Monarch **`🗡️ Judas`** is). Medespelers (behalve bondgenoten) kunnen zich op hun telefoon aanmelden (+2 inzet-slokken; Judas betaalt **1** slok en telt als **2 rebellen**) voor revolutiekans $P = \min(1, \text{rebelPower} / N)$.
    2. **💔 Vertrouwensbreuk (De Verleiding):** Alleen bij een bestaande niet-verliefde alliantie uit een eerdere ronde, na Event 2 (50% kans) of Event 3 (100% als er nog geen incident was), wanneer de Skinnamarink agressief speelt (**HOOGMOED** actief, **≥1× Aanval met ≥3 uitgedeelde slokken**, of *Slokken Uitdelen* gekozen). Kiezen voor *Verraad* levert **`🗡️ Judas`** op; kiezen voor *Blijf Loyaal* geeft 50% kans op **`💘 Verliefd`**.
    3. **💸 Staatsschuld:** Zeldzaam incident na Event 3 (**8% kans**; **15% kans** als *Bengt*, *Martijn* of *Rik* Skinnamarink is). De monarch kiest: *Volk laten betalen* (rood: iedereen behalve monarch drinkt `1 / 2 / 3` slokken) of *Uit eigen zak betalen* (blauw: monarch drinkt `2 / 3 / 4` slokken). Keuze wordt vastgelegd in `playerProfiles`.
    4. **⚡ Openstaande Rekening (Payback):** Triggert bij $\ge 3$ openstaande schuldslokken.
  - **Interval-incidenten *(tussen 2 Skinnamarinks in, na De Courant)*:** Starten met een goud-amber overgangsflits (`alertType: 'INTERVAL'`):
    - **🍺 Kleine Speler Belasting:** 50% kans tussen rondes als er een slokkenverschil aan de bar is; de droogste speler haalt in (max. 4 slokken; als die *Verliefd* is toont het scherm direct de partner-preview).
  - **Verhaal-incidenten *(zeldzaam, max 1× per sessie, hoogste prioriteit)*:**
    - **🤮 Barferdie:** Triggert direct zodra de huidige *Loser* $\ge 10$ **extra Loser-slokken** heeft gedronken. Na een gifgroene intro van `2,4s` (`BARFERDIE_INTRO`, zonder extra pill) volgt direct het uitlegscherm waarin een willekeurige andere speler de *Loser*-status overneemt.
    - **💘 Verliefd (Alliantie+):** Upgrade van de enige actieve alliantie via 5 verhalende triggers: *Blijf Loyaal* bij *De Verleiding* (50%), samen een *Kansopstand* overleven (50%), dezelfde keuze bij *Het Dilemma* (35%), *Het Eeuwige Bewind* winnen met bondgenoot (40%), of 2+ regeerperiodes samen zonder verraad (35%). Na een roze intro van `2,4s` (`IN_LOVE_INTRO`) volgt direct het uitlegscherm.
- **9 Courant-archetypes (in strikte prioriteitsvolgorde):** Judas, Slappe Theemuts (+2 strafslokken), Kamikaze Gokker, Meedogenloze Tiran, Zonnekoning, Bloeddorstige Krijgsheer, Papieren Tijger, Meesterstrateeg, Neutrale Regent.

## Scherm-modi (Huiskamer vs. Kroeg)
- **🛋️ Huiskamer-modus (`livingroom`):**
  - **Host-scherm (TV):** Puur een weergavescherm zonder knoppen (`isDisplayOnly: true`), opgemaakt als 16:9 slideshow op `100vh` zonder scrollen. De geheime kaart in *Fuck the Dealer* blijft verborgen op het grote scherm.
  - **Telefoons van spelers:** Tonen uitsluitend keuzeknoppen wanneer de speler aan zet is (of mag stemmen/rebelleren), met bovenaan een compacte **mini-statusbalk** met eigen statussen (`👑`, `🔥`, `🎯`, `🗡️`, `🤮`, `🤝`/`💘`) en een directe melding zodra je via **💘 Liefdesband** mee moet drinken. Buiten een keuzemoment tonen telefoons alleen *"👀 Kijk op het grote scherm"*.
- **🍻 Kroeg-modus (`pub`):**
  - Volledige weergave en bediening op alle telefoons, én de host speelt zelf mee als speler.

## Onthullingsanimaties, Overgangen & Event-flows
Bij geluks-, keuze- en overgangsmomenten gebruikt `SkinnamaEngine` server-gestuurde 2-staps vertragingen (`revealState`):
- **Keuzekaart → Banner FLIP-morph:** Na het kiezen op `event_choice` blijft de gekozen kaart `650ms` zichtbaar (opkijk-delay) en vliegt daarna vloeiend over exact `0,8s` naar de breedte en positie van de event-banner.
- **Contextgevoelige overgangen na Events:** Kaart-deal entree op `event_choice` (met gouden gloeirand), `MINIGAME_INTRO` splash vóór Event 2, `PLOT_ALERT` alarm-splash (rood voor mid-ronde/crisis, goud-amber voor interval), directe `2,4s` verhaal-intro's (`BARFERDIE_INTRO`, `IN_LOVE_INTRO`) en vloeiende `COURANT_STAMP` entree op *De Courant* (zegelstempel blijft permanent staan).
- **Overlappende Kaarttrein (*Hoger / Lager Trein*):** 1 statisch scherm met echt geschud 52-kaartendeck (geen dubbele kaarten direct na elkaar) en oneindige reeks tot een fout of **gelijkspel** (bij gelijke waarde stopt de trein en drinkt de speler de pot). Startpot op basis van intensiteit (`scaleSips(2)`), elke goede gok voegt **+1 slok** toe aan de pot.
- **3D Kaart-flip (`CARD_FLIP`):** *Alles of Niets* en *Fuck the Dealer* (2 schermen: live uitdagerselectie → dichte kaart + 2 gokken + onthulling op Scherm 2; 1e gok raak = 5 slokken Dealer, 2e gok raak = 3 slokken Dealer, mis = exacte verschil voor uitdager).
- **Hoger/Lager Stempel (`FTD_HINT`):** *Fuck the Dealer* (tip na 1e foute poging).
- **Revolutiemeter (`REBELLION_ROLL`):** *Reactieve Kansopstand* ($P = \min(1, \text{rebelPower} / N)$).
- **Geanimeerde Stembalken:** *Het Eeuwige Bewind* en *Het Dilemma* werken beide op 1 scherm: Monarch start/opent de stemming (bij *Het Dilemma* worden de twee stellingen dan pas onthuld) → enkele voortgangsbalk vult zich vloeiend → `0,8s` delay → balk splitst zich in twee contrasterende stembalken + inline uitslag & uitleg.
- **Interactieve 2-staps Bloeddeal (*De Bloeddeal*):** Scherm 1: Skinnamarink selecteert live een slachtoffer + bevestigt → inline spotlight + bevestigingsknop *"Slokken gedronken"*. Scherm 2: slachtoffer selecteert op zijn eigen telefoon live een vergeldingsdoelwit (inclusief de Skinnamarink!) + bevestigt → inline spotlight + bevestigingsknop door de Skinnamarink.
- **Interactief Telefoon-duel (*Steen, Papier, Zat*):** De Skinnamarink kiest 2 duellisten (niet zichzelf) met live realtime-highlight op het grote scherm + bevestigingsknop. Daarna kiezen beide duellisten geheim *Steen*, *Papier* of *Schaar* op hun eigen telefoon (met bevestigingsknop), gevolgd door een schuddende-vuisten animatie en onthulling op Scherm 2 (gelijkspel = beide 1 slok).
- **Inline Spotlight-uitslag op 1 scherm (live selectie + bevestigingsknop):** Bij *Slokken Uitdelen*, *Meest Waarschijnlijk*, *Wraak* (incl. live 1×/2× strafkeuze), *Regel Opleggen* (niet op jezelf), *De Loser Aanwijzen* (niet op jezelf), *Alliantie Sluiten*, *Cowboy* en *De Tijdbom* wordt de geselecteerde speler realtime op het grote scherm gemarkeerd vóórdat de Skinnamarink op **✅ Bevestig** klikt; daarna licht de gekozen speler op in de spotlight terwijl de rest dimt en een geanimeerde balk het resultaat toont.

## Test-modus (`/skinnamadrink/host?debug=1`)
Voor het gericht testen van events, incidenten en statussen zonder op toeval te wachten:
- Open **`/skinnamadrink/host?debug=1`** (op `/skinnamadrink/host` zonder parameter blijft alles verborgen). Er doen automatisch **8 bots** mee.
- **Zwevende knoppen rechtsonder tijdens SkinnamaDrink:**
  - **👑 Monarch-view:** live, klikbare telefoon-preview van de huidige Skinnamarink.
  - **📱 Speler-view:** live, klikbare telefoon-preview met **speler-selector dropdown** om elke speler individueel te testen.
  - **🛠️ Test-paneel:** zwevende overlay over de identieke 16:9 weergave met:
    - **Events-dropdown (16 events)** + **▶ Start Event** (incl. automatische test-schuld voor *Wraak / Payback*).
    - **Incidenten-dropdown** (*Mid-ronde:* Payback, Verraad, Staatsschuld, Kansopstand; *Interval:* Belasting; *Verhaal:* Barferdie, Verliefd) + **▶ Start Incident**.
    - **Status-selector (per speler of duo)** voor `🗡️ Judas`, `🎯 Loser (2×)`, `🤮 Barferdie`, `🤝 Alliantie (duo)`, `💘 Verliefd (duo)` en `🔥 HOOGMOED (Monarch)` + **⚡ Toggle Status** (toont actieve status-iconen achter elke naam en blijft open voor snelle combinaties).
    - **🃏 Keuzescherm**, **🗞️ De Courant**, **🏆 Eindscherm** en **🤖 Laat bots spelen / doorklikken**.

## Technische bestanden
- Host-pagina & logica: `public/skinnamadrink/host.html`, `public/js/skinnamaHost.js`
- Engine: `src/skinnamaEngine.js`
- UI-renderer: `public/js/skinnamaUI.js`
- Thema: `public/css/skinnama.css`
- Lobby-muziek: `public/audio/skinnama_theme.mp3`
- Speelkaarten & kaartachterkant: `public/img/cards/` (incl. `card_back.jpg`)
- Categorie-emblemen & Event-illustraties: `public/img/events/` (`cat_*.jpg`, `throne_bg.jpg`, alle 16 `event_*.jpg` stripboek-banners, `event_barferdie.jpg` en `event_in_love.jpg`)
