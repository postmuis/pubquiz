(function () {
  const RANK_OPTIONS = [
    { v: 2, l: '2' }, { v: 3, l: '3' }, { v: 4, l: '4' }, { v: 5, l: '5' },
    { v: 6, l: '6' }, { v: 7, l: '7' }, { v: 8, l: '8' }, { v: 9, l: '9' },
    { v: 10, l: '10' }, { v: 11, l: 'Boer' }, { v: 12, l: 'Vrouw' },
    { v: 13, l: 'Heer' }, { v: 14, l: 'Aas' }
  ];

  // Ephemeral UI selection state for multi-click screens (RPS duelists, All-or-Nothing stake, Payback mult)
  let rpsSelection = [];
  let aonColor = 'RED';
  let aonStake = 0;
  let lastExplodedKey = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderStatusBar(state) {
    const monarch = state.activeMonarch;
    const pills = [];
    if (monarch) {
      pills.push(`<span class="sk-pill sk-pill-gold">👑 ${esc(monarch.avatar)} ${esc(monarch.name)}</span>`);
    }
    pills.push(`<span class="sk-pill sk-pill-gold">Event ${Math.min(state.eventStep + 1, state.maxEventsThisRound)} / ${state.maxEventsThisRound}</span>`);
    if (state.isMonarchDoubleDamageActive) {
      pills.push(`<span class="sk-pill sk-pill-jade">🔥 HOOGMOED (2×)</span>`);
    }
    if (state.currentLoserName) {
      pills.push(`<span class="sk-pill sk-pill-red">🎯 Loser: ${esc(state.currentLoserName)} (2×)</span>`);
    }
    if (state.alliances && state.alliances.length > 0) {
      state.alliances.forEach((a) => {
        pills.push(`<span class="sk-pill sk-pill-blue">🤝 ${esc(a.initiatorName)} & ${esc(a.receiverName)}</span>`);
      });
    }

    return `
      <div class="sk-status-bar">
        <div class="sk-pill-row">${pills.join('')}</div>
        <span class="mono" style="font-size:0.8rem; color:var(--text-muted);">Monarch ${state.monarchIndex + 1}/${state.totalMonarchs}</span>
      </div>`;
  }

  function renderPlayerGrid(players, opts) {
    const {
      disabledIds = [],
      selectedIds = [],
      allyLock = false,
      onClickAttr = '',
      showSips = false
    } = opts || {};

    return `
      <div class="sk-player-grid">
        ${players
          .map((p) => {
            const isAllyLocked = allyLock && p.isAlliedWithMonarch;
            const isDisabled = disabledIds.includes(p.id) || isAllyLocked;
            const isSelected = selectedIds.includes(p.id);
            return `
              <button
                type="button"
                class="sk-player-btn ${isSelected ? 'selected' : ''}"
                ${isDisabled ? 'disabled' : ''}
                ${!isDisabled && onClickAttr ? `data-sk-click="${onClickAttr}" data-pid="${esc(p.id)}"` : ''}
              >
                <span style="font-size:1.5rem;">${esc(p.avatar)}</span>
                <span>${esc(p.name)}</span>
                ${p.isLoser ? '<span class="sk-pill sk-pill-red" style="font-size:0.68rem;">2× Loser</span>' : ''}
                ${isAllyLocked ? '<span class="sk-pill sk-pill-blue" style="font-size:0.68rem;">🤝 Bondgenoot</span>' : ''}
                ${showSips ? `<span class="mono" style="font-size:0.78rem; color:var(--sk-gold);">${p.received} slokken</span>` : ''}
              </button>`;
          })
          .join('')}
      </div>`;
  }

  function renderActiveEvent(state) {
    const ev = state.currentEvent;
    const can = state.canControl;
    const hero = `
      <div class="sk-hero sk-hero-${ev.category}">
        <div class="sk-hero-icon">${ev.icon}</div>
        <div class="sk-subbadge" style="display:inline-block; margin-bottom:8px;">${esc(ev.badge)}</div>
        <h2>${esc(ev.title)}</h2>
        <p>${esc(ev.summary)}</p>
      </div>`;

    // 1. DISTRIBUTE & MOST_LIKELY
    if (ev.key === 'DISTRIBUTE' || ev.key === 'MOST_LIKELY') {
      const promptBox = ev.prompt
        ? `<div class="card" style="text-align:center;"><h3 style="font-size:1.35rem;">"${esc(ev.prompt)}"</h3></div>`
        : '';
      const otherPlayers = state.players.filter((p) => p.id !== state.activeMonarch?.id);
      return `
        ${hero}
        ${promptBox}
        <div class="card">
          <p style="margin-bottom:14px; font-weight:700; text-align:center;">
            ${can ? `Kies wie ${ev.baseSips} basisslokken krijgt:` : `Wachten tot ${esc(state.activeMonarch?.name)} een doelwit kiest...`}
          </p>
          ${renderPlayerGrid(otherPlayers, {
            allyLock: true,
            disabledIds: can ? [] : otherPlayers.map((p) => p.id),
            onClickAttr: 'TARGET_EVENT'
          })}
        </div>`;
    }

    // 2. ROCK_PAPER_DRINK
    if (ev.key === 'ROCK_PAPER_DRINK') {
      if (ev.stage === 'pick_duelists') {
        return `
          ${hero}
          <div class="card">
            <p style="margin-bottom:14px; font-weight:700; text-align:center;">
              ${can ? `Kies 2 spelers die aan tafel Steen, Papier, Schaar spelen (${rpsSelection.length}/2):` : `Wachten tot ${esc(state.activeMonarch?.name)} 2 duellisten kiest...`}
            </p>
            ${renderPlayerGrid(state.players, {
              selectedIds: rpsSelection,
              disabledIds: can ? [] : state.players.map((p) => p.id),
              onClickAttr: 'TOGGLE_RPS'
            })}
            ${can ? `<button type="button" class="sk-btn sk-btn-AGGRESSION" style="margin-top:16px;" data-sk-click="CONFIRM_RPS" ${rpsSelection.length !== 2 ? 'disabled' : ''}>Start Duel!</button>` : ''}
          </div>`;
      }
      const duelPlayers = state.players.filter((p) => ev.duelists.includes(p.id));
      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <h3 style="margin-bottom:10px;">${duelPlayers.map((p) => `${esc(p.avatar)} ${esc(p.name)}`).join(' ⚔️ ')}</h3>
          <p style="color:var(--text-muted); margin-bottom:16px;">Speel aan tafel! Wie heeft er verloren en drinkt ${ev.baseSips} slokken?</p>
          ${renderPlayerGrid(duelPlayers, {
            disabledIds: can ? [] : duelPlayers.map((p) => p.id),
            onClickAttr: 'RPS_LOSER'
          })}
        </div>`;
    }

    // 3. LOSER
    if (ev.key === 'LOSER') {
      return `
        ${hero}
        <div class="card">
          <p style="margin-bottom:14px; font-weight:700; text-align:center;">
            ${can ? 'Wijs De Loser aan (2× slokken als ontvanger én gever):' : `Wachten tot ${esc(state.activeMonarch?.name)} De Loser kiest...`}
          </p>
          ${renderPlayerGrid(state.players, {
            disabledIds: can ? [] : state.players.map((p) => p.id),
            onClickAttr: 'TARGET_EVENT'
          })}
        </div>`;
    }

    // 4. PAYBACK
    if (ev.key === 'PAYBACK') {
      return `
        ${hero}
        <div class="card">
          <p style="margin-bottom:14px; font-weight:700; text-align:center;">
            ${can ? 'Kies van wie je vergelding eist (1× of 2×):' : `${esc(state.activeMonarch?.name)} kiest een doelwit voor bloedwraak...`}
          </p>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${ev.candidates
              .map(
                (c) => `
                <div class="leaderboard-row" style="flex-wrap:wrap; gap:10px;">
                  <span>⚡ <strong>${esc(c.name)}</strong> (hoogste schuld: ${c.maxSip} slokken)</span>
                  ${
                    can
                      ? `<div style="display:flex; gap:8px;">
                          <button type="button" class="btn btn-danger btn-sm" data-sk-click="PAYBACK_EXEC" data-pid="${esc(c.playerId)}" data-mult="1">1× (${c.maxSip})</button>
                          <button type="button" class="btn btn-primary btn-sm" style="background:var(--sk-aggression); color:#fff;" data-sk-click="PAYBACK_EXEC" data-pid="${esc(c.playerId)}" data-mult="2">2× (${c.maxSip * 2})</button>
                        </div>`
                      : ''
                  }
                </div>`
              )
              .join('')}
          </div>
        </div>`;
    }

    // 5. ELIMINATION (Kroonroof)
    if (ev.key === 'ELIMINATION') {
      if (ev.stage === 'pick_target') {
        const eligible = state.players.filter((p) => ev.eligibleTargetIds.includes(p.id));
        return `
          ${hero}
          <div class="card">
            <p style="margin-bottom:14px; font-weight:700; text-align:center;">
              ${can ? 'Kies welke toekomstige Skinnamarink je uitdaagt voor Kroonroof:' : `${esc(state.activeMonarch?.name)} kiest een slachtoffer voor de Kroonroof...`}
            </p>
            ${renderPlayerGrid(eligible, {
              disabledIds: can ? [] : eligible.map((p) => p.id),
              onClickAttr: 'TARGET_EVENT'
            })}
          </div>`;
      }
      const target = state.players.find((p) => p.id === ev.targetId);
      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <div class="sk-pill sk-pill-purple" style="margin-bottom:10px;">👑 DUEL OM DE KROON</div>
          <h3 style="margin-bottom:10px;">${esc(state.activeMonarch?.name)} ⚔️ ${esc(target?.name)}</h3>
          <p style="font-size:1.1rem; margin-bottom:18px;">"${esc(ev.prompt)}"</p>
          ${
            can
              ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                  <button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="ELIM_WINNER" data-winner="MONARCH">👑 ${esc(state.activeMonarch?.name)} wint!</button>
                  <button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="ELIM_WINNER" data-winner="CHALLENGER">🛡️ ${esc(target?.name)} wint!</button>
                </div>`
              : `<p style="color:var(--text-muted);">Speel het duel aan tafel!</p>`
          }
        </div>`;
    }

    // 6. ALLIANCE
    if (ev.key === 'ALLIANCE') {
      const eligible = state.players.filter((p) => ev.eligibleTargetIds.includes(p.id));
      return `
        ${hero}
        <div class="card">
          <p style="margin-bottom:14px; font-weight:700; text-align:center;">
            ${can ? 'Kies met welke toekomstige Skinnamarink je een alliantie sluit:' : `${esc(state.activeMonarch?.name)} zoekt een bondgenoot...`}
          </p>
          ${renderPlayerGrid(eligible, {
            disabledIds: can ? [] : eligible.map((p) => p.id),
            onClickAttr: 'TARGET_EVENT'
          })}
        </div>`;
    }

    // 7. CURSE & COWBOY
    if (ev.key === 'CURSE' || ev.key === 'COWBOY') {
      return `
        ${hero}
        ${ev.prompt ? `<div class="card" style="text-align:center;"><h3 style="font-size:1.3rem;">📜 "${esc(ev.prompt)}"</h3></div>` : ''}
        <div class="card">
          <p style="margin-bottom:14px; font-weight:700; text-align:center;">
            ${
              ev.key === 'CURSE'
                ? can
                  ? 'Aan wie leg je deze regel op?'
                  : `${esc(state.activeMonarch?.name)} kiest wie deze regel krijgt...`
                : can
                  ? 'Tel af: 3, 2, 1... PANG! Wie kreeg de meeste vingerpistolen?'
                  : 'Tel af: 3, 2, 1... PANG! Richt tegelijk op 2 spelers!'
            }
          </p>
          ${renderPlayerGrid(state.players, {
            disabledIds: can ? [] : state.players.map((p) => p.id),
            onClickAttr: 'TARGET_EVENT'
          })}
        </div>`;
    }

    // 8. BLOOD_DEAL
    if (ev.key === 'BLOOD_DEAL') {
      if (ev.stage === 'pick_victim') {
        const others = state.players.filter((p) => p.id !== state.activeMonarch?.id);
        return `
          ${hero}
          <div class="card">
            <p style="margin-bottom:14px; font-weight:700; text-align:center;">
              ${can ? `Kies wie ${ev.stakeSips} inzet-slokken drinkt (en daarna ${ev.revengeSips} mag uitdelen):` : `${esc(state.activeMonarch?.name)} kiest een slachtoffer voor de Bloeddeal...`}
            </p>
            ${renderPlayerGrid(others, {
              allyLock: true,
              disabledIds: can ? [] : others.map((p) => p.id),
              onClickAttr: 'TARGET_EVENT'
            })}
          </div>`;
      }
      const victim = state.players.find((p) => p.id === ev.victimId);
      const canRevenge = state.isHost || state.viewerPlayerId === ev.victimId || state.isMonarch;
      const targets = state.players.filter((p) => p.id !== ev.victimId);
      return `
        ${hero}
        <div class="card">
          <p style="margin-bottom:14px; font-weight:700; text-align:center;">
            🩸 ${esc(victim?.name)} nam ${ev.paidSips} slokken! Kies aan wie ${ev.revengeSips} vergeldingsslokken gaan:
          </p>
          ${renderPlayerGrid(targets, {
            disabledIds: canRevenge ? [] : targets.map((p) => p.id),
            onClickAttr: 'TARGET_EVENT'
          })}
        </div>`;
    }

    // 9. MANDATE_EXTENSION (Live anonymous voting on phones!)
    if (ev.key === 'MANDATE_EXTENSION') {
      const isVoter = state.viewerPlayerId && ev.eligibleVoterIds.includes(state.viewerPlayerId);
      const isAlly = state.viewerPlayerId && state.viewerPlayerId === ev.allyId;
      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <p style="margin-bottom:12px; font-weight:700;">Anonieme stemming: ${ev.votedCount} / ${ev.eligibleVoterIds.length} stemmen binnen</p>
          ${
            isVoter && !ev.myVote
              ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:12px;">
                  <button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="MANDATE_VOTE" data-vote="KEEP">👑 LAAT REGEREN</button>
                  <button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="MANDATE_VOTE" data-vote="DEPOSE" ${isAlly ? 'disabled' : ''}>
                    ${isAlly ? '🔒 BONDGENOOT' : '⚔️ ZET AF'}
                  </button>
                </div>`
              : isVoter && ev.myVote
                ? `<p style="color:var(--sk-gold); font-weight:700;">✅ Jouw anonieme stem is uitgebracht! Wachten op de rest...</p>`
                : `<p style="color:var(--text-muted);">De spelers stemmen nu anoniem op hun telefoon...</p>`
          }
          ${can ? `<button type="button" class="btn btn-secondary btn-sm" style="margin-top:18px;" data-sk-click="MANDATE_CLOSE">Stemming afsluiten</button>` : ''}
        </div>`;
    }

    // 10. ALL_OR_NOTHING (Strategy - Event 1)
    if (ev.key === 'ALL_OR_NOTHING') {
      if (ev.stage === 'setup') {
        const pct = aonStake === 2 ? 75 : aonStake === 1 ? 62 : 50;
        return `
          ${hero}
          <div class="card" style="text-align:center;">
            ${
              can
                ? `
                  <p style="font-weight:700; margin-bottom:10px;">1. Kies kleur:</p>
                  <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:16px;">
                    <button type="button" class="sk-btn ${aonColor === 'RED' ? 'sk-btn-AGGRESSION' : 'btn-secondary'}" data-sk-click="AON_COLOR" data-color="RED">♥ ♦ ROOD</button>
                    <button type="button" class="sk-btn ${aonColor === 'BLACK' ? 'sk-btn-GENERAL' : 'btn-secondary'}" data-sk-click="AON_COLOR" data-color="BLACK">♠ ♣ ZWART</button>
                  </div>
                  <p style="font-weight:700; margin-bottom:10px;">2. Optionele inzet-slokken (winstkans: ${pct}%):</p>
                  <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin-bottom:18px;">
                    <button type="button" class="btn ${aonStake === 0 ? 'btn-primary' : 'btn-secondary'}" data-sk-click="AON_STAKE" data-stake="0">0 slokken (50%)</button>
                    <button type="button" class="btn ${aonStake === 1 ? 'btn-primary' : 'btn-secondary'}" data-sk-click="AON_STAKE" data-stake="1">1 slok (62%)</button>
                    <button type="button" class="btn ${aonStake === 2 ? 'btn-primary' : 'btn-secondary'}" data-sk-click="AON_STAKE" data-stake="2">2 slokken (75%)</button>
                  </div>
                  <button type="button" class="sk-btn sk-btn-STRATEGY" data-sk-click="AON_DRAW">🎴 TREK DE KAART!</button>
                `
                : `<p style="color:var(--text-muted);">${esc(state.activeMonarch?.name)} bepaalt kleur en inzet voor Alles of Niets...</p>`
            }
          </div>`;
      }
      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <div class="sk-card-wrap"><img src="${ev.drawnCard.image}" alt="${esc(ev.drawnCard.label)}" class="sk-card-img" /></div>
          <h3 style="font-size:1.5rem; margin:10px 0;">${ev.won ? '🔥 GEWONNEN! STATUS HOOGMOED!' : '💀 VERLOREN! DIRECTE AFZETTING!'}</h3>
          <p style="color:var(--text-muted); margin-bottom:16px;">
            Getrokken kaart: <strong>${esc(ev.drawnCard.label)}</strong> (${ev.drawnCard.color === 'RED' ? 'ROOD' : 'ZWART'})
          </p>
          ${can ? `<button type="button" class="sk-btn sk-btn-STRATEGY" data-sk-click="AON_NEXT">${ev.won ? 'Verder met 2× schade →' : 'Naar De Courant →'}</button>` : ''}
        </div>`;
    }

    // 11. TIME_BOMB
    if (ev.key === 'TIME_BOMB') {
      if (ev.stage === 'exploded' && lastExplodedKey !== `${state.monarchIndex}-${state.eventStep}`) {
        lastExplodedKey = `${state.monarchIndex}-${state.eventStep}`;
        if (navigator.vibrate) navigator.vibrate([250, 100, 350]);
      }
      if (ev.stage === 'ready') {
        return `
          ${hero}
          <div class="card" style="text-align:center;">
            <div class="sk-pill sk-pill-purple" style="margin-bottom:10px;">CATEGORIE</div>
            <h3 style="font-size:1.7rem; margin-bottom:16px;">"${esc(ev.categoryWord)}"</h3>
            <p style="color:var(--text-muted); margin-bottom:18px;">Noem om de beurt een woord in deze categorie. De timer is verborgen (25–50 sec)!</p>
            ${can ? `<button type="button" class="sk-btn sk-btn-CHAOS" data-sk-click="BOMB_START">💣 START DE TIJDBOM!</button>` : ''}
          </div>`;
      }
      if (ev.stage === 'ticking') {
        return `
          ${hero}
          <div class="card" style="text-align:center;">
            <div class="sk-bomb-pulse">💣</div>
            <h3 style="font-size:1.6rem; margin:12px 0;">"${esc(ev.categoryWord)}"</h3>
            <p style="color:#ff8a80; font-weight:700;">De bom tikt... blijf noemen!</p>
            ${can ? `<button type="button" class="btn btn-secondary btn-sm" style="margin-top:16px;" data-sk-click="BOMB_FORCE">Laat direct ontploffen</button>` : ''}
          </div>`;
      }
      return `
        ${hero}
        <div class="card" style="text-align:center; border-color:var(--sk-aggression);">
          <div style="font-size:4rem;">💥</div>
          <h3 style="font-size:1.8rem; color:#ff8a80; margin-bottom:14px;">BOEM! DE BOM IS ONTPLOFT!</h3>
          <p style="margin-bottom:14px; font-weight:700;">${can ? `Wie was aan de beurt en drinkt ${ev.baseSips} slokken?` : 'De quizmaster/monarch kiest wie de bom had...'}</p>
          ${renderPlayerGrid(state.players, {
            disabledIds: can ? [] : state.players.map((p) => p.id),
            onClickAttr: 'BOMB_LOSER'
          })}
        </div>`;
    }

    // 12. FUCK_THE_DEALER
    if (ev.key === 'FUCK_THE_DEALER') {
      if (ev.stage === 'pick_challenger') {
        const others = state.players.filter((p) => p.id !== state.activeMonarch?.id);
        return `
          ${hero}
          <div class="card" style="text-align:center;">
            ${ev.secretCard ? `<p style="font-size:0.85rem; color:#ea80fc; margin-bottom:6px;">🔒 Alleen zichtbaar voor Dealer/Host:</p><div class="sk-card-wrap"><img src="${ev.secretCard.image}" class="sk-card-img" /></div>` : ''}
            <p style="margin:12px 0; font-weight:700;">${can ? 'Kies welke uitdager jouw geheime kaart gaat raden:' : `De Dealer (${esc(state.activeMonarch?.name)}) kiest een uitdager...`}</p>
            ${renderPlayerGrid(others, {
              disabledIds: can ? [] : others.map((p) => p.id),
              onClickAttr: 'TARGET_EVENT'
            })}
          </div>`;
      }
      const challenger = state.players.find((p) => p.id === ev.challengerId);
      const canGuess = state.isHost || state.viewerPlayerId === ev.challengerId || state.isMonarch;
      return `
        ${hero}
        <div class="card" style="text-align:center;">
          ${ev.secretCard ? `<p style="font-size:0.82rem; color:#ea80fc;">🔒 Geheime kaart (Dealer): <strong>${esc(ev.secretCard.label)}</strong></p><div class="sk-card-wrap"><img src="${ev.secretCard.image}" class="sk-card-img" style="width:110px;" /></div>` : '<div style="font-size:3rem; margin:8px 0;">🎴</div>'}
          <h3 style="margin:8px 0;">Uitdager: ${esc(challenger?.avatar)} ${esc(challenger?.name)}</h3>
          ${
            ev.stage === 'guess_1'
              ? `<p style="color:var(--text-muted); margin-bottom:14px;">Poging 1: Raad de waarde (in 1× goed = Dealer drinkt 4 slokken!)</p>`
              : `<p style="color:#ea80fc; font-weight:800; font-size:1.15rem; margin-bottom:14px;">Tip van de Dealer: ${ev.hint}! (2e poging)</p>`
          }
          ${
            canGuess
              ? `<div class="sk-rank-grid">
                  ${RANK_OPTIONS.map((r) => `<button type="button" class="sk-rank-btn" data-sk-click="FTD_GUESS" data-rank="${r.v}">${r.l}</button>`).join('')}
                </div>`
              : `<p style="color:var(--text-muted);">Wachten op de gok van ${esc(challenger?.name)}...</p>`
          }
        </div>`;
    }

    // 13. HIGHER_LOWER_TRAIN
    if (ev.key === 'HIGHER_LOWER_TRAIN') {
      const turnPid = ev.turnOrder[ev.turnIndex % ev.turnOrder.length];
      const turnPlayer = state.players.find((p) => p.id === turnPid);
      const canGuess = state.isHost || state.viewerPlayerId === turnPid || state.isMonarch;
      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
            <span class="sk-pill sk-pill-purple">Pot: ${ev.pot} slokken</span>
            <span class="sk-pill sk-pill-gold">Reeks: ${ev.streak} / 5</span>
          </div>
          <div class="sk-card-wrap"><img src="${ev.currentCard.image}" alt="${esc(ev.currentCard.label)}" class="sk-card-img" /></div>
          <h3 style="margin:8px 0;">Aan de beurt: ${esc(turnPlayer?.avatar)} ${esc(turnPlayer?.name)}</h3>
          ${ev.lastOutcome ? `<p style="color:#ea80fc; font-weight:700; margin-bottom:12px;">${esc(ev.lastOutcome)}</p>` : ''}
          ${
            canGuess
              ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:12px;">
                  <button type="button" class="sk-btn sk-btn-CHAOS" data-sk-click="HLT_GUESS" data-guess="HIGHER">⬆️ HOGER</button>
                  <button type="button" class="sk-btn sk-btn-CHAOS" data-sk-click="HLT_GUESS" data-guess="LOWER">⬇️ LAGER</button>
                </div>
                ${ev.streak >= 3 ? `<button type="button" class="btn btn-secondary btn-sm" style="margin-top:12px;" data-sk-click="HLT_STOP">🛑 Uitstappen (veilig!)</button>` : ''}`
              : `<p style="color:var(--text-muted);">Wachten op ${esc(turnPlayer?.name)}...</p>`
          }
        </div>`;
    }

    // 14. DILEMMA (Simultaneous phone voting!)
    if (ev.key === 'DILEMMA') {
      const hasPlayerId = Boolean(state.viewerPlayerId);
      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <p style="margin-bottom:14px; font-weight:700;">Stemmen binnen: ${ev.votedCount} / ${state.players.length}</p>
          ${
            hasPlayerId && !ev.myVote
              ? `<div style="display:grid; grid-template-columns:1fr; gap:12px;">
                  <button type="button" class="sk-btn sk-btn-CHAOS" data-sk-click="DILEMMA_VOTE" data-choice="A">A: ${esc(ev.optionA)}</button>
                  <button type="button" class="sk-btn sk-btn-CHAOS" data-sk-click="DILEMMA_VOTE" data-choice="B">B: ${esc(ev.optionB)}</button>
                </div>`
              : `<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px;">
                  <div class="card" style="padding:14px;"><strong>Optie A</strong><p style="margin-top:6px;">${esc(ev.optionA)}</p></div>
                  <div class="card" style="padding:14px;"><strong>Optie B</strong><p style="margin-top:6px;">${esc(ev.optionB)}</p></div>
                </div>
                ${ev.myVote ? `<p style="color:var(--sk-gold); font-weight:700;">✅ Jij koos Optie ${ev.myVote}! Wachten op de rest...</p>` : ''}`
          }
          ${can ? `<button type="button" class="btn btn-secondary btn-sm" style="margin-top:16px;" data-sk-click="DILEMMA_CLOSE">Stemming sluiten</button>` : ''}
        </div>`;
    }

    return hero;
  }

  function renderSkinnama(container, state, sendAction) {
    if (!container || !state) return;

    let bodyHtml = '';

    // 1. THRONE INTRO
    if (state.phase === 'throne_intro') {
      const m = state.activeMonarch;
      bodyHtml = `
        <div class="sk-hero sk-hero-GENERAL">
          <div class="sk-hero-icon">👑</div>
          <div class="sk-pill sk-pill-gold" style="margin-bottom:10px;">DE NIEUWE SKINNAMARINK</div>
          <h2>${esc(m?.avatar)} ${esc(m?.name)}</h2>
          <p>Jij regeert de komende 4 events over de tafel. Kies uit Aanval, Politiek en Strategie!</p>
        </div>
        <div class="card">
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:12px; margin-bottom:20px;">
            <div style="padding:12px; border-radius:10px; background:rgba(183,28,28,0.2); border:1px solid var(--sk-aggression);"><strong>⚔️ Aanval</strong><p style="font-size:0.85rem; color:var(--text-muted);">Deel slokken uit, start duels en wijs De Loser aan.</p></div>
            <div style="padding:12px; border-radius:10px; background:rgba(13,71,161,0.2); border:1px solid var(--sk-politics);"><strong>🤝 Politiek</strong><p style="font-size:0.85rem; color:var(--text-muted);">Sluit allianties, leg regels op en start referendums.</p></div>
            <div style="padding:12px; border-radius:10px; background:rgba(0,105,92,0.2); border:1px solid var(--sk-strategy);"><strong>🔀 Strategie</strong><p style="font-size:0.85rem; color:var(--text-muted);">Gok op Event 1 voor Status HOOGMOED (2× schade).</p></div>
          </div>
          ${
            state.canControl
              ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="ENTER_THRONE">👑 BETREED DE TROON</button>`
              : `<p style="text-align:center; color:var(--text-muted);">Wachten tot ${esc(m?.name)} de troon betreedt...</p>`
          }
        </div>`;
    }

    // 2. EVENT CHOICE (2 Contrasting Cards)
    else if (state.phase === 'event_choice') {
      rpsSelection = [];
      bodyHtml = `
        <div style="text-align:center;">
          <div class="sk-pill sk-pill-gold" style="margin-bottom:6px;">KEUZEMOMENT • EVENT ${state.eventStep + 1}</div>
          <h2 style="font-size:1.7rem;">${state.canControl ? 'Kies jouw volgende zet' : `${esc(state.activeMonarch?.name)} maakt een keuze...`}</h2>
        </div>
        <div class="sk-draft-grid">
          ${state.draftOptions
            .map(
              (opt) => `
              <button
                type="button"
                class="sk-draft-card sk-draft-${opt.category}"
                ${state.canControl ? `data-sk-click="PICK_DRAFT" data-key="${esc(opt.key)}"` : 'disabled'}
              >
                <div class="sk-draft-top">
                  <span style="font-size:2.2rem;">${opt.icon}</span>
                  <span class="sk-subbadge ${opt.special ? 'sk-subbadge-special' : ''}">${esc(opt.badge)}</span>
                </div>
                <div>
                  <h3 style="font-size:1.4rem; margin-bottom:6px;">${esc(opt.title)}</h3>
                  <p style="font-size:0.92rem; opacity:0.92;">${esc(opt.summary)}</p>
                </div>
              </button>`
            )
            .join('')}
        </div>
        ${state.canControl ? '<p style="text-align:center; color:var(--text-muted); font-size:0.9rem;">Tik op een kaart om een keuze te maken</p>' : ''}`;
    }

    // 3. ACTIVE EVENT
    else if (state.phase === 'event_active') {
      bodyHtml = renderActiveEvent(state);
    }

    // 4. EVENT SUMMARY
    else if (state.phase === 'event_summary' && state.lastSummary) {
      const s = state.lastSummary;
      bodyHtml = `
        <div class="sk-hero sk-hero-${s.category || 'GENERAL'}">
          <h2>${esc(s.title)}</h2>
          <p style="font-size:1.25rem; font-weight:800; margin-top:8px;">${esc(s.headline)}</p>
        </div>
        <div class="card" style="text-align:center;">
          ${s.card ? `<div class="sk-card-wrap"><img src="${s.card.image}" class="sk-card-img" /></div>` : ''}
          <p style="color:var(--text-muted); margin-bottom:18px;">${esc(s.detail)}</p>
          ${
            state.canControl
              ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="CONTINUE_SUMMARY">Volgend Event →</button>`
              : `<p style="color:var(--text-muted);">Wachten op ${esc(state.activeMonarch?.name)}...</p>`
          }
        </div>`;
    }

    // 5. INCIDENT (Payback / Betrayal)
    else if (state.phase === 'incident' && state.currentIncident) {
      const inc = state.currentIncident;
      if (inc.type === 'BETRAYAL') {
        bodyHtml = `
          <div class="sk-hero sk-hero-AGGRESSION">
            <div class="sk-hero-icon">💔</div>
            <h2>INCIDENT: VERTROUWENSBREUK!</h2>
            <p>Je hebt een actieve alliantie met ${esc(inc.targetName)}. Blijf je loyaal of pleeg je verraad?</p>
          </div>
          <div class="card">
            ${
              state.canControl
                ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                    <button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="INCIDENT_CHOICE" data-choice="BETRAY">🗡️ VERRAAD (+3 slokken)</button>
                    <button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="INCIDENT_CHOICE" data-choice="LOYAL">🤝 BLIJF LOYAAL</button>
                  </div>`
                : `<p style="text-align:center; color:var(--text-muted);">${esc(state.activeMonarch?.name)} beslist over het lot van de alliantie...</p>`
            }
          </div>`;
      } else {
        bodyHtml = `
          <div class="sk-hero sk-hero-AGGRESSION">
            <div class="sk-hero-icon">⚡</div>
            <h2>INCIDENT: OPENSTAANDE REKENING!</h2>
            <p>${esc(inc.targetName)} heeft jou eerder ${inc.totalDebt} slokken aangesmeerd. Tijd voor wraak of genade?</p>
          </div>
          <div class="card">
            ${
              state.canControl
                ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                    <button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="INCIDENT_CHOICE" data-choice="REVENGE">⚡ WRAAK (${inc.revengeBaseSips} slokken)</button>
                    <button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="INCIDENT_CHOICE" data-choice="MERCY">🕊️ GENADE</button>
                  </div>`
                : `<p style="text-align:center; color:var(--text-muted);">${esc(state.activeMonarch?.name)} beslist over de openstaande rekening...</p>`
            }
          </div>`;
      }
    }

    // 6. REACTIVE REBELLION
    else if (state.phase === 'rebellion' && state.rebellionState) {
      const rb = state.rebellionState;
      const isEligible = state.viewerPlayerId && rb.eligibleRebelIds.includes(state.viewerPlayerId);
      const isJoined = state.viewerPlayerId && rb.rebelIds.includes(state.viewerPlayerId);
      const isAlly = state.viewerPlayerId && state.viewerPlayerId === rb.allyId;
      const probPct = Math.round((rb.rebelIds.length / state.players.length) * 100);

      bodyHtml = `
        <div class="sk-hero sk-hero-AGGRESSION">
          <div class="sk-hero-icon">🔥</div>
          <h2>KANSOPSTAND!</h2>
          <p>${esc(state.activeMonarch?.name)} deelde veel te veel slokken uit! Kom in opstand om de monarch direct af te zetten!</p>
        </div>
        <div class="card" style="text-align:center;">
          ${
            !rb.rolled
              ? `
                <p style="font-size:1.15rem; font-weight:800; margin-bottom:10px;">
                  Rebellen: ${rb.rebelIds.length} / ${state.players.length} (Revolutiekans: ${probPct}%)
                </p>
                <p style="color:var(--text-muted); margin-bottom:16px;">Aansluiten als rebel kost 2 inzet-slokken. Bondgenoten mogen niet rebelleren.</p>
                ${
                  isEligible && !isJoined
                    ? `<button type="button" class="sk-btn sk-btn-AGGRESSION" style="margin-bottom:12px;" data-sk-click="REBEL_JOIN">🔥 SLUIT AAN ALS REBEL (+2 slokken)</button>`
                    : isJoined
                      ? `<p style="color:#ff8a80; font-weight:800; margin-bottom:12px;">🔥 Jij doet mee met de opstand!</p>`
                      : isAlly
                        ? `<p style="color:#82b1ff; font-weight:700; margin-bottom:12px;">🤝 Als bondgenoot mag je niet rebelleren.</p>`
                        : ''
                }
                ${state.canControl ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="REBEL_ROLL">🎲 ROL DE REVOLUTIE (${probPct}%)</button>` : ''}
              `
              : `
                <h3 style="font-size:1.7rem; margin-bottom:10px;">${rb.success ? '💥 REVOLUTIE GESLAAGD!' : '🛡️ OPSTAND NEERGESLAGEN!'}</h3>
                <p style="color:var(--text-muted); margin-bottom:18px;">
                  ${rb.success ? `${esc(state.activeMonarch?.name)} wordt direct van de troon gestoten!` : `Kans was ${rb.chancePct}%. De monarch blijft aan de macht!`}
                </p>
                ${state.canControl ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="REBEL_CONT">Verder →</button>` : ''}
              `
          }
        </div>`;
    }

    // 7. DE SKINNAMARINK COURANT (Round Recap)
    else if (state.phase === 'round_recap' && state.recapData) {
      const r = state.recapData;
      const extraEditie = r.eliminationRecord
        ? `<div class="sk-courant-extra">🚨 EXTRA EDITIE: ${r.eliminationRecord.monarchWon ? `KROONROVER 👑 — ${esc(r.eliminationRecord.challengerName)} uitgeschakeld!` : `GEFAALDE PUTSCHIST 🤡 — Staatsgreep op ${esc(r.eliminationRecord.challengerName)} mislukt!`}</div>`
        : '';

      bodyHtml = `
        <div class="sk-courant">
          <div class="sk-courant-masthead">
            <div style="font-size:0.75rem; letter-spacing:0.12em; font-weight:800;">HET OFFICIËLE REGEERRAPPORT</div>
            <h2>🗞️ De Skinnamarink Courant</h2>
            <div style="font-size:0.9rem; margin-top:4px;">Bewind van <strong>${esc(r.monarchAvatar)} ${esc(r.monarchName)}</strong>${r.abortedEarly ? ' (Vervroegd afgezet!)' : ''}</div>
          </div>

          ${extraEditie}

          <div class="sk-courant-archetype">
            <div style="font-size:3rem;">${r.archetype.icon}</div>
            <h3 style="font-size:1.65rem; margin:6px 0; color:#1c1610;">${esc(r.archetype.title)}</h3>
            <p style="font-size:0.98rem; color:#3e2f1c;">${esc(r.archetype.description)}</p>
          </div>

          <div class="sk-courant-stats">
            <div class="sk-courant-stat"><strong>${r.sipsGivenTotal}</strong><div style="font-size:0.8rem;">Uitgedeeld</div></div>
            <div class="sk-courant-stat"><strong>${r.sipsReceivedByMonarch}</strong><div style="font-size:0.8rem;">Zelf gedronken</div></div>
            <div class="sk-courant-stat"><strong>${r.categoryCounts.AGGRESSION}</strong><div style="font-size:0.8rem;">⚔️ Aanval</div></div>
            <div class="sk-courant-stat"><strong>${r.categoryCounts.POLITICS}</strong><div style="font-size:0.8rem;">🤝 Politiek</div></div>
          </div>

          ${
            state.canControl
              ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="FINISH_RECAP">👑 DRAAG DE TROON OVER</button>`
              : `<p style="text-align:center; font-size:0.9rem; color:#5a4630;">Wachten op troonoverdracht...</p>`
          }
        </div>`;
    }

    // 8. SMALL PLAYER TAX
    else if (state.phase === 'small_player_tax' && state.taxData) {
      const t = state.taxData;
      bodyHtml = `
        <div class="sk-hero sk-hero-AGGRESSION">
          <div class="sk-hero-icon">🍺</div>
          <h2>KLEINE SPELER BELASTING!</h2>
          <p>${esc(t.lowestPlayerName)} staat droog (${t.lowestDrinks} slokken vs ${t.highestDrinks} van ${esc(t.highestPlayerName)})!</p>
        </div>
        <div class="card" style="text-align:center;">
          <h3 style="font-size:1.6rem; margin-bottom:14px;">${esc(t.lowestPlayerName)} drinkt ${t.taxSips} inhaalslokken!</h3>
          ${state.canControl ? `<button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="ACCEPT_TAX">Belasting Betaald → Volgende Monarch</button>` : ''}
        </div>`;
    }

    // 9. GAME OVER
    else if (state.phase === 'game_over') {
      bodyHtml = `
        <div class="sk-hero sk-hero-GENERAL">
          <div class="sk-hero-icon">🏆</div>
          <h2>EINDE VAN HET KONINKRIJK!</h2>
          <p>Iedereen heeft geregeerd. Hier is de eindstand van de slokken aan de bar.</p>
        </div>
        <div class="card">
          <h3 style="margin-bottom:12px;">🍺 Slokken Overzicht</h3>
          <div class="leaderboard-list">
            ${state.scoreboard
              .map(
                (p, idx) => `
                <div class="leaderboard-row">
                  <div class="leaderboard-rank">
                    <span class="rank-num">${idx + 1}</span>
                    <span>${esc(p.avatar)} ${esc(p.name)}</span>
                    ${p.isEliminated ? '<span class="sk-pill sk-pill-red" style="font-size:0.7rem;">Kroon geroofd</span>' : ''}
                  </div>
                  <div class="mono" style="font-size:0.9rem;">
                    <strong>${p.received}</strong> op • ${p.given} gegeven
                  </div>
                </div>`
              )
              .join('')}
          </div>
          ${
            state.isHost
              ? `<button type="button" class="sk-btn sk-btn-GENERAL" style="margin-top:20px;" onclick="window.location.reload()">Terug naar Hoofdscherm</button>`
              : ''
          }
        </div>`;
    }

    container.innerHTML = `<div class="sk-shell">${renderStatusBar(state)}${bodyHtml}</div>`;

    // Bind delegated click actions
    container.querySelectorAll('[data-sk-click]').forEach((el) => {
      el.addEventListener('click', () => {
        const act = el.dataset.skClick;
        if (act === 'ENTER_THRONE') sendAction({ type: 'ENTER_THRONE' });
        else if (act === 'PICK_DRAFT') sendAction({ type: 'PICK_DRAFT', eventKey: el.dataset.key });
        else if (act === 'CONTINUE_SUMMARY') sendAction({ type: 'CONTINUE_SUMMARY' });
        else if (act === 'TARGET_EVENT') sendAction({ type: 'RESOLVE_EVENT', targetId: el.dataset.pid });
        else if (act === 'TOGGLE_RPS') {
          const pid = el.dataset.pid;
          if (rpsSelection.includes(pid)) rpsSelection = rpsSelection.filter((x) => x !== pid);
          else if (rpsSelection.length < 2) rpsSelection.push(pid);
          renderSkinnama(container, state, sendAction);
        } else if (act === 'CONFIRM_RPS') {
          sendAction({ type: 'RESOLVE_EVENT', duelists: rpsSelection });
          rpsSelection = [];
        } else if (act === 'RPS_LOSER') sendAction({ type: 'RESOLVE_EVENT', loserId: el.dataset.pid });
        else if (act === 'PAYBACK_EXEC') sendAction({ type: 'RESOLVE_EVENT', targetId: el.dataset.pid, multiplier: Number(el.dataset.mult) });
        else if (act === 'ELIM_WINNER') sendAction({ type: 'RESOLVE_EVENT', winner: el.dataset.winner });
        else if (act === 'MANDATE_VOTE') sendAction({ type: 'RESOLVE_EVENT', sub: 'VOTE', vote: el.dataset.vote });
        else if (act === 'MANDATE_CLOSE') sendAction({ type: 'RESOLVE_EVENT', sub: 'CLOSE_VOTE' });
        else if (act === 'AON_COLOR') {
          aonColor = el.dataset.color;
          renderSkinnama(container, state, sendAction);
        } else if (act === 'AON_STAKE') {
          aonStake = Number(el.dataset.stake);
          renderSkinnama(container, state, sendAction);
        } else if (act === 'AON_DRAW') sendAction({ type: 'RESOLVE_EVENT', color: aonColor, stake: aonStake });
        else if (act === 'AON_NEXT') sendAction({ type: 'RESOLVE_EVENT' });
        else if (act === 'BOMB_START') sendAction({ type: 'RESOLVE_EVENT', sub: 'START' });
        else if (act === 'BOMB_FORCE') sendAction({ type: 'RESOLVE_EVENT', sub: 'FORCE_EXPLODE' });
        else if (act === 'BOMB_LOSER') sendAction({ type: 'RESOLVE_EVENT', sub: 'PICK_LOSER', targetId: el.dataset.pid });
        else if (act === 'FTD_GUESS') sendAction({ type: 'RESOLVE_EVENT', rankValue: Number(el.dataset.rank) });
        else if (act === 'HLT_GUESS') sendAction({ type: 'RESOLVE_EVENT', guess: el.dataset.guess });
        else if (act === 'HLT_STOP') sendAction({ type: 'RESOLVE_EVENT', sub: 'STOP' });
        else if (act === 'DILEMMA_VOTE') sendAction({ type: 'RESOLVE_EVENT', sub: 'VOTE', choice: el.dataset.choice });
        else if (act === 'DILEMMA_CLOSE') sendAction({ type: 'RESOLVE_EVENT', sub: 'CLOSE_VOTE' });
        else if (act === 'INCIDENT_CHOICE') sendAction({ type: 'RESOLVE_INCIDENT', choice: el.dataset.choice });
        else if (act === 'REBEL_JOIN') sendAction({ type: 'REBELLION_JOIN' });
        else if (act === 'REBEL_ROLL') sendAction({ type: 'REBELLION_ROLL' });
        else if (act === 'REBEL_CONT') sendAction({ type: 'REBELLION_CONTINUE' });
        else if (act === 'FINISH_RECAP') sendAction({ type: 'FINISH_RECAP' });
        else if (act === 'ACCEPT_TAX') sendAction({ type: 'ACCEPT_TAX' });
      });
    });
  }

  window.renderSkinnama = renderSkinnama;
})();
