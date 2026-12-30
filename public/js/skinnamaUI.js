(function () {
  const RANK_OPTIONS = [
    { v: 2, l: '2' }, { v: 3, l: '3' }, { v: 4, l: '4' }, { v: 5, l: '5' },
    { v: 6, l: '6' }, { v: 7, l: '7' }, { v: 8, l: '8' }, { v: 9, l: '9' },
    { v: 10, l: '10' }, { v: 11, l: 'Boer' }, { v: 12, l: 'Vrouw' },
    { v: 13, l: 'Heer' }, { v: 14, l: 'Aas' }
  ];

  // Ephemeral UI selection state for multi-click screens (All-or-Nothing stake, RPS phone move draft)
  let aonColor = 'RED';
  let aonStake = 0;
  let rpsDraftMove = null;
  let lastExplodedKey = null;
  let lastMandatePct = 0;
  let lastDilemmaPct = 0;
  let lastEnteredEventSig = null;
  let lastChoiceDealSig = null;
  let lastPlotEnterSig = null;

  const RPS_META = {
    ROCK: { icon: '✊', label: 'Steen' },
    PAPER: { icon: '✋', label: 'Papier' },
    SCISSORS: { icon: '✌️', label: 'Schaar' }
  };

  const CATEGORY_EMBLEMS = {
    AGGRESSION: '/img/events/cat_aggression.jpg',
    POLITICS: '/img/events/cat_politics.jpg',
    STRATEGY: '/img/events/cat_strategy.jpg',
    CHAOS: '/img/events/cat_chaos.jpg'
  };

  const EVENT_ART = {
    DISTRIBUTE: '/img/events/event_distribute.jpg',
    MOST_LIKELY: '/img/events/event_most_likely.jpg',
    ROCK_PAPER_DRINK: '/img/events/event_rock_paper_drink.jpg',
    LOSER: '/img/events/event_loser.jpg',
    PAYBACK: '/img/events/event_payback.jpg',
    ELIMINATION: '/img/events/event_elimination.jpg',
    ALLIANCE: '/img/events/event_alliance.jpg',
    CURSE: '/img/events/event_curse.jpg',
    COWBOY: '/img/events/event_cowboy.jpg',
    BLOOD_DEAL: '/img/events/event_blood_deal.jpg',
    MANDATE_EXTENSION: '/img/events/event_mandate_extension.jpg',
    ALL_OR_NOTHING: '/img/events/event_all_or_nothing.jpg',
    TIME_BOMB: '/img/events/event_time_bomb.jpg',
    FUCK_THE_DEALER: '/img/events/event_fuck_the_dealer.jpg',
    HIGHER_LOWER_TRAIN: '/img/events/event_higher_lower_train.jpg',
    DILEMMA: '/img/events/event_dilemma.jpg'
  };

  function renderCategoryEmblem(category, cls, fallbackIcon) {
    const src = CATEGORY_EMBLEMS[category];
    if (src) {
      return `<img src="${src}" alt="${esc(category)}" class="${cls}" />`;
    }
    return `<span style="font-size:2.2rem;">${fallbackIcon || '👑'}</span>`;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getPhaseStatusLabel(state) {
    const stepNum = Math.min(state.eventStep + 1, state.maxEventsThisRound);
    const total = state.maxEventsThisRound;
    if (state.phase === 'throne_intro') return 'Troon';
    if (state.phase === 'event_choice') return `Keuzemoment • Event ${stepNum}/${total}`;
    if (state.phase === 'event_active') {
      const cat = state.currentEvent?.category === 'CHAOS' ? 'Minigame' : state.currentEvent?.badge || 'Actie';
      return `${cat} • Event ${stepNum}/${total}`;
    }
    if (state.phase === 'event_summary') return `Uitslag • Event ${stepNum}/${total}`;
    if (state.phase === 'incident') return '⚡ Mid-ronde Incident';
    if (state.phase === 'rebellion') return '🔥 Crisis-incident';
    if (state.phase === 'story_incident') return '📖 Verhaal-incident';
    if (state.phase === 'round_recap') return '🗞️ De Courant';
    if (state.phase === 'small_player_tax') return '🍺 Interval-incident';
    if (state.phase === 'game_over') return '🏆 Eindstand';
    return `Event ${stepNum}/${total}`;
  }

  function renderStatusBar(state) {
    const monarch = state.activeMonarch;
    const pills = [];
    if (monarch) {
      pills.push(`<span class="sk-pill sk-pill-gold">👑 ${esc(monarch.avatar)} ${esc(monarch.name)}</span>`);
    }
    pills.push(`<span class="sk-pill sk-pill-gold">${esc(getPhaseStatusLabel(state))}</span>`);
    if (state.isMonarchDoubleDamageActive) {
      pills.push(`<span class="sk-pill sk-pill-jade">🔥 HOOGMOED (2×)</span>`);
    }
    if (state.currentLoserName) {
      pills.push(`<span class="sk-pill sk-pill-red">🎯 Loser: ${esc(state.currentLoserName)} (2×)</span>`);
    }
    if (state.barferdieName) {
      pills.push(`<span class="sk-pill sk-pill-slime">🤮 Barferdie: ${esc(state.barferdieName)}</span>`);
    }
    if (state.judasNames && state.judasNames.length > 0) {
      state.judasNames.forEach((jName) => {
        pills.push(`<span class="sk-pill sk-pill-judas">🗡️ Judas: ${esc(jName)}</span>`);
      });
    }
    if (state.alliances && state.alliances.length > 0) {
      state.alliances.forEach((a) => {
        if (a.isInLove) {
          pills.push(`<span class="sk-pill sk-pill-love">💘 Verliefd: ${esc(a.initiatorName)} & ${esc(a.receiverName)}</span>`);
        } else {
          pills.push(`<span class="sk-pill sk-pill-blue">🤝 ${esc(a.initiatorName)} & ${esc(a.receiverName)}</span>`);
        }
      });
    }

    return `
      <div class="sk-status-bar">
        <div class="sk-pill-row">
          ${state.isDisplayOnly ? '<span class="sk-tv-brand">👑 SkinnamaDrink</span>' : ''}
          ${pills.join('')}
        </div>
        <span class="mono" style="font-size:0.9rem; color:var(--text-muted);">Monarch ${state.monarchIndex + 1}/${state.totalMonarchs}</span>
      </div>`;
  }

  function renderPlayerGrid(players, opts) {
    const {
      disabledIds = [],
      selectedIds = [],
      pickedId = null,
      allyLock = false,
      barferdieLock = false,
      onClickAttr = '',
      showSips = false,
      displayOnly = false
    } = opts || {};

    return `
      <div class="sk-player-grid">
        ${players
          .map((p) => {
            const isAllyLocked = allyLock && p.isAlliedWithMonarch;
            const isBarferdieLocked = barferdieLock && p.isBarferdie;
            const isDisabled = disabledIds.includes(p.id) || isAllyLocked || isBarferdieLocked;
            const isSelected = selectedIds.includes(p.id);
            const isPicked = pickedId && p.id === pickedId;
            const isDimmed = pickedId && p.id !== pickedId;
            const extraClasses = `${isSelected ? 'selected' : ''} ${isPicked ? 'sk-player-picked' : ''} ${isDimmed ? 'sk-player-dimmed' : ''}`;
            const inner = `
                <span style="font-size:1.5rem;">${esc(p.avatar)}</span>
                <span>${esc(p.name)}</span>
                ${p.isLoser ? '<span class="sk-pill sk-pill-red" style="font-size:0.68rem;">2× Loser</span>' : ''}
                ${isBarferdieLocked ? '<span class="sk-pill sk-pill-slime" style="font-size:0.68rem;">🤮 Immuun</span>' : p.isBarferdie ? '<span class="sk-pill sk-pill-slime" style="font-size:0.68rem;">🤮 Barferdie</span>' : ''}
                ${p.isInLove ? '<span class="sk-pill sk-pill-love" style="font-size:0.68rem;">💘 Verliefd</span>' : ''}
                ${p.isJudas ? '<span class="sk-pill sk-pill-judas" style="font-size:0.68rem;">🗡️ Judas</span>' : ''}
                ${isAllyLocked ? (p.isInLove ? '<span class="sk-pill sk-pill-love" style="font-size:0.68rem;">💘 Geliefde</span>' : '<span class="sk-pill sk-pill-blue" style="font-size:0.68rem;">🤝 Bondgenoot</span>') : ''}
                ${showSips ? `<span class="mono" style="font-size:0.78rem; color:var(--sk-gold);">${p.received} slokken</span>` : ''}
            `;
            if (displayOnly || pickedId) {
              return `<div class="sk-player-btn ${extraClasses}" style="cursor:default; ${(isAllyLocked || isBarferdieLocked) && !isDimmed ? 'opacity:0.55;' : ''}">${inner}</div>`;
            }
            return `
              <button
                type="button"
                class="sk-player-btn ${extraClasses}"
                ${isDisabled ? 'disabled' : ''}
                ${!isDisabled && onClickAttr ? `data-sk-click="${onClickAttr}" data-pid="${esc(p.id)}"` : ''}
              >
                ${inner}
              </button>`;
          })
          .join('')}
      </div>`;
  }

  function renderLoveShareNotice(state) {
    const parts = [];
    const jb = state && state.lastJudasBonus;
    if (jb && jb.giverName) {
      parts.push(`
      <div class="sk-judas-bonus-banner">
        🗡️ Judas-bonus: +${jb.bonusSips || 1} extra schurkenslok door ${esc(jb.giverName)}!
      </div>`);
    }
    const ls = state && state.lastLoveShare;
    if (ls && ls.partnerName) {
      const unit = ls.sips === 1 ? 'slok' : 'slokken';
      parts.push(`
      <div class="sk-love-share-banner">
        💘 Liefdesband: ${esc(ls.partnerAvatar || '💘')} ${esc(ls.partnerName)} drinkt uit liefde ${ls.sips} ${unit} mee!${ls.isPartnerLoser ? ' (2× Loser!)' : ''}
      </div>`);
    }
    return parts.join('');
  }

  function renderInlineCallout(ev, can, state) {
    if (ev.stage !== 'resolved' || !ev.calloutMain) return '';
    return `
      <div class="sk-inline-callout sk-callout-${ev.category}">
        <div class="sk-inline-callout-main">${esc(ev.calloutMain)}</div>
        ${ev.calloutSub ? `<div class="sk-inline-callout-sub">${esc(ev.calloutSub)}</div>` : ''}
      </div>
      ${renderLoveShareNotice(state)}
      ${can ? `<button type="button" class="sk-btn sk-btn-GENERAL" style="margin-top:16px;" data-sk-click="EVENT_CONTINUE">Volgend Event →</button>` : ''}`;
  }

  function renderEventHero(ev) {
    if (!ev) return '';
    const customArt = EVENT_ART[ev.key];
    if (customArt) {
      return `
      <div class="sk-hero sk-hero-illustrated sk-hero-${ev.category}">
        <img src="${customArt}" alt="${esc(ev.title)}" class="sk-hero-art-bg" />
        <div class="sk-hero-copy">
          <h2>${esc(ev.title)}</h2>
          <p>${esc(ev.summary)}</p>
        </div>
      </div>`;
    }
    return `
      <div class="sk-hero sk-hero-horizontal sk-hero-${ev.category}">
        <div class="sk-hero-emblem-wrap">${renderCategoryEmblem(ev.category, 'sk-cat-emblem', ev.icon)}</div>
        <div class="sk-hero-copy">
          <h2>${esc(ev.title)}</h2>
          <p>${esc(ev.summary)}</p>
        </div>
      </div>`;
  }

  function renderActiveEvent(state) {
    const ev = state.currentEvent;
    const can = state.canControl;
    const displayOnly = Boolean(state.isDisplayOnly);
    const hero = renderEventHero(ev);

    // 1. DISTRIBUTE (Merged selection + animated inline result!)
    if (ev.key === 'DISTRIBUTE') {
      const otherPlayers = state.players.filter((p) => p.id !== state.activeMonarch?.id);
      const isResolved = ev.stage === 'resolved' && ev.selectedTargetId;
      const multiplierNote = isResolved && ev.effectiveSips > ev.baseSips
        ? `Inclusief actieve verdubbelaar (basis: ${ev.baseSips})`
        : 'Proost! 🍻';
      return `
        ${hero}
        <div class="card">
          <p style="margin-bottom:14px; font-weight:700; text-align:center;">
            ${
              isResolved
                ? `${esc(state.activeMonarch?.name)} heeft gekozen!`
                : can
                  ? `Kies wie ${ev.baseSips} basisslokken krijgt:`
                  : `Wachten tot ${esc(state.activeMonarch?.name)} een doelwit kiest...`
            }
          </p>
          ${renderPlayerGrid(otherPlayers, {
            allyLock: true,
            displayOnly,
            selectedIds: !isResolved && ev.draftTargetId ? [ev.draftTargetId] : [],
            pickedId: isResolved ? ev.selectedTargetId : null,
            disabledIds: can && !isResolved ? [] : otherPlayers.map((p) => p.id),
            onClickAttr: 'SELECT_TARGET_EVENT'
          })}
          ${!isResolved && can ? `<button type="button" class="sk-btn sk-btn-AGGRESSION" style="margin-top:16px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig keuze</button>` : ''}
          ${
            isResolved
              ? `<div class="sk-inline-callout">
                   <div class="sk-inline-callout-main">🍺 ${esc(ev.selectedTargetName)} drinkt ${ev.effectiveSips} ${ev.effectiveSips === 1 ? 'slok' : 'slokken'}!</div>
                   <div class="sk-inline-callout-sub">${multiplierNote}</div>
                 </div>
                 ${renderLoveShareNotice(state)}
                 ${can ? `<button type="button" class="sk-btn sk-btn-GENERAL" style="margin-top:16px;" data-sk-click="EVENT_CONTINUE">Volgend Event →</button>` : ''}`
              : ''
          }
        </div>`;
    }

    // 1b. MOST_LIKELY
    if (ev.key === 'MOST_LIKELY') {
      const promptBox = ev.prompt
        ? `<div class="card" style="text-align:center;"><h3 style="font-size:1.35rem;">"${esc(ev.prompt)}"</h3></div>`
        : '';
      const otherPlayers = state.players.filter((p) => p.id !== state.activeMonarch?.id);
      const isResolved = ev.stage === 'resolved' && ev.selectedTargetId;
      return `
        ${hero}
        ${promptBox}
        <div class="card">
          <p style="margin-bottom:14px; font-weight:700; text-align:center;">
            ${
              isResolved
                ? `${esc(state.activeMonarch?.name)} heeft gekozen!`
                : can
                  ? `Kies wie ${ev.baseSips} basisslokken krijgt:`
                  : `Wachten tot ${esc(state.activeMonarch?.name)} een doelwit kiest...`
            }
          </p>
          ${renderPlayerGrid(otherPlayers, {
            allyLock: true,
            displayOnly,
            selectedIds: !isResolved && ev.draftTargetId ? [ev.draftTargetId] : [],
            pickedId: isResolved ? ev.selectedTargetId : null,
            disabledIds: can && !isResolved ? [] : otherPlayers.map((p) => p.id),
            onClickAttr: 'SELECT_TARGET_EVENT'
          })}
          ${!isResolved && can ? `<button type="button" class="sk-btn sk-btn-AGGRESSION" style="margin-top:16px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig keuze</button>` : ''}
          ${renderInlineCallout(ev, can, state)}
        </div>`;
    }

    // 2. ROCK_PAPER_DRINK (Real-time duelist pick + Phone RPS duel + Animated Scherm 2 reveal!)
    if (ev.key === 'ROCK_PAPER_DRINK') {
      if (ev.stage === 'pick_duelists') {
        const picked = ev.duelists || [];
        const otherPlayers = state.players.filter((p) => p.id !== state.activeMonarch?.id);
        return `
          ${hero}
          <div class="card">
            <p style="margin-bottom:14px; font-weight:700; text-align:center;">
              ${
                can
                  ? `Kies 2 medespelers voor het duel (${picked.length}/2):`
                  : `${esc(state.activeMonarch?.name)} kiest 2 duellisten (${picked.length}/2)...`
              }
            </p>
            ${renderPlayerGrid(otherPlayers, {
              selectedIds: picked,
              displayOnly,
              disabledIds: can ? [] : otherPlayers.map((p) => p.id),
              onClickAttr: 'TOGGLE_RPS'
            })}
            ${can ? `<button type="button" class="sk-btn sk-btn-AGGRESSION" style="margin-top:16px;" data-sk-click="CONFIRM_RPS" ${picked.length !== 2 ? 'disabled' : ''}>✅ Bevestig & Start Duel!</button>` : ''}
          </div>`;
      }

      const [p1Id, p2Id] = ev.duelists || [];
      const p1 = state.players.find((p) => p.id === p1Id);
      const p2 = state.players.find((p) => p.id === p2Id);

      if (ev.stage === 'choosing') {
        const confirmed = ev.confirmedIds || [];
        const p1Ready = confirmed.includes(p1Id);
        const p2Ready = confirmed.includes(p2Id);
        const isViewerDuelist = !displayOnly && state.viewerPlayerId && ev.duelists.includes(state.viewerPlayerId);

        const movePickerHtml =
          isViewerDuelist && !ev.myMove
            ? `<div style="margin-top:18px; padding-top:16px; border-top:1px dashed var(--border);">
                 <p style="font-weight:700; margin-bottom:10px;">Kies jouw zet en bevestig:</p>
                 <div class="sk-rps-move-grid">
                   ${['ROCK', 'PAPER', 'SCISSORS']
                     .map(
                       (m) => `<button type="button" class="sk-rps-move-btn ${rpsDraftMove === m ? 'selected' : ''}" data-sk-click="RPS_DRAFT_MOVE" data-move="${m}">
                         <span style="font-size:2rem;">${RPS_META[m].icon}</span>
                         <span>${RPS_META[m].label}</span>
                       </button>`
                     )
                     .join('')}
                 </div>
                 <button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="RPS_CONFIRM_MOVE" ${!rpsDraftMove ? 'disabled' : ''}>✅ Bevestig keuze</button>
               </div>`
            : isViewerDuelist && ev.myMove
              ? `<p style="margin-top:14px; color:var(--sk-gold); font-weight:700;">✅ Jouw keuze (${RPS_META[ev.myMove].icon} ${RPS_META[ev.myMove].label}) is bevestigd! Wachten op de tegenstander...</p>`
              : '';

        return `
          ${hero}
          <div class="card" style="text-align:center;">
            <p style="font-weight:700; margin-bottom:18px;">📱 Beide spelers maken nu hun keuze op hun telefoon!</p>
            <div class="sk-rps-arena">
              <div class="sk-rps-duelist ${p1Ready ? 'ready' : ''}">
                <span style="font-size:2.4rem;">${esc(p1?.avatar)}</span>
                <strong style="font-size:1.3rem;">${esc(p1?.name)}</strong>
                <span class="sk-pill ${p1Ready ? 'sk-pill-jade' : 'sk-pill-gold'}">${p1Ready ? '✅ Keuze bevestigd!' : '⏳ Kiest op telefoon...'}</span>
              </div>
              <div class="sk-rps-vs">VS</div>
              <div class="sk-rps-duelist ${p2Ready ? 'ready' : ''}">
                <span style="font-size:2.4rem;">${esc(p2?.avatar)}</span>
                <strong style="font-size:1.3rem;">${esc(p2?.name)}</strong>
                <span class="sk-pill ${p2Ready ? 'sk-pill-jade' : 'sk-pill-gold'}">${p2Ready ? '✅ Keuze bevestigd!' : '⏳ Kiest op telefoon...'}</span>
              </div>
            </div>
            ${movePickerHtml}
          </div>`;
      }

      // stage === 'resolved' -> Reveal both moves + winner/tie right on Scherm 2!
      const res = ev.result || {};
      const m1 = RPS_META[res.moves?.[p1Id]] || { icon: '❓', label: '?' };
      const m2 = RPS_META[res.moves?.[p2Id]] || { icon: '❓', label: '?' };
      const p1Class = res.isTie ? 'tie' : res.winnerId === p1Id ? 'win' : 'lose';
      const p2Class = res.isTie ? 'tie' : res.winnerId === p2Id ? 'win' : 'lose';

      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <div class="sk-rps-arena">
            <div class="sk-rps-duelist ${p1Class}">
              <span style="font-size:1.8rem;">${esc(p1?.avatar)} <strong>${esc(p1?.name)}</strong></span>
              <div class="sk-rps-move-reveal">${m1.icon}</div>
              <strong style="font-size:1.15rem;">${m1.label}</strong>
              <span class="sk-pill ${p1Class === 'win' ? 'sk-pill-jade' : p1Class === 'tie' ? 'sk-pill-gold' : 'sk-pill-red'}">
                ${p1Class === 'win' ? '🏆 WINNAAR' : p1Class === 'tie' ? '⚖️ 1 SLOK' : '🍺 VERLIEST'}
              </span>
            </div>
            <div class="sk-rps-vs">VS</div>
            <div class="sk-rps-duelist ${p2Class}">
              <span style="font-size:1.8rem;">${esc(p2?.avatar)} <strong>${esc(p2?.name)}</strong></span>
              <div class="sk-rps-move-reveal">${m2.icon}</div>
              <strong style="font-size:1.15rem;">${m2.label}</strong>
              <span class="sk-pill ${p2Class === 'win' ? 'sk-pill-jade' : p2Class === 'tie' ? 'sk-pill-gold' : 'sk-pill-red'}">
                ${p2Class === 'win' ? '🏆 WINNAAR' : p2Class === 'tie' ? '⚖️ 1 SLOK' : '🍺 VERLIEST'}
              </span>
            </div>
          </div>
          <div class="sk-inline-callout">
            <div class="sk-inline-callout-main">${esc(res.calloutMain)}</div>
            ${res.calloutSub ? `<div class="sk-inline-callout-sub">${esc(res.calloutSub)}</div>` : ''}
          </div>
          ${renderLoveShareNotice(state)}
          ${can ? `<button type="button" class="sk-btn sk-btn-GENERAL" style="margin-top:16px;" data-sk-click="EVENT_CONTINUE">Volgend Event →</button>` : ''}
        </div>`;
    }

    // 3. LOSER
    if (ev.key === 'LOSER') {
      const isResolved = ev.stage === 'resolved' && ev.selectedTargetId;
      const otherPlayers = state.players.filter((p) => p.id !== state.activeMonarch?.id);
      return `
        ${hero}
        <div class="card">
          <p style="margin-bottom:14px; font-weight:700; text-align:center;">
            ${
              isResolved
                ? 'De nieuwe Loser is aangewezen!'
                : can
                  ? 'Wijs De Loser aan (2× slokken als ontvanger én gever):'
                  : `Wachten tot ${esc(state.activeMonarch?.name)} De Loser kiest...`
            }
          </p>
          ${renderPlayerGrid(otherPlayers, {
            barferdieLock: true,
            displayOnly,
            selectedIds: !isResolved && ev.draftTargetId ? [ev.draftTargetId] : [],
            pickedId: isResolved ? ev.selectedTargetId : null,
            disabledIds: can && !isResolved ? [] : otherPlayers.map((p) => p.id),
            onClickAttr: 'SELECT_TARGET_EVENT'
          })}
          ${!isResolved && can ? `<button type="button" class="sk-btn sk-btn-AGGRESSION" style="margin-top:16px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig De Loser</button>` : ''}
          ${renderInlineCallout(ev, can, state)}
        </div>`;
    }

    // 4. PAYBACK (Wraak — 1 scherm met live speler & 1x/2x straf selectie + bevestig + inline spotlight!)
    if (ev.key === 'PAYBACK') {
      const isResolved = ev.stage === 'resolved' && ev.selectedTargetId;
      const selectedCand = ev.candidates.find((c) => c.playerId === (isResolved ? ev.selectedTargetId : ev.draftTargetId));
      const curMult = ev.draftMultiplier === 2 ? 2 : 1;
      const previewSips = selectedCand ? selectedCand.maxSip * curMult : 0;

      const candGridHtml = `
        <div class="sk-player-grid">
          ${ev.candidates
            .map((c) => {
              const isSelected = !isResolved && ev.draftTargetId === c.playerId;
              const isPicked = isResolved && ev.selectedTargetId === c.playerId;
              const isDimmed = isResolved && ev.selectedTargetId !== c.playerId;
              const cls = `sk-player-btn ${isSelected ? 'selected' : ''} ${isPicked ? 'sk-player-picked' : ''} ${isDimmed ? 'sk-player-dimmed' : ''}`;
              const inner = `
                <span style="font-size:1.5rem;">${esc(c.avatar || '🍺')}</span>
                <span>${esc(c.name)}</span>
                <span class="sk-pill sk-pill-red" style="font-size:0.72rem;">Schuld: ${c.maxSip}</span>
              `;
              if (displayOnly || isResolved || !can) {
                return `<div class="${cls}" style="cursor:default;">${inner}</div>`;
              }
              return `<button type="button" class="${cls}" data-sk-click="PAYBACK_TARGET" data-pid="${esc(c.playerId)}">${inner}</button>`;
            })
            .join('')}
        </div>`;

      const multRowHtml = !isResolved
        ? `<div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:16px;">
             ${
               can
                 ? `<button type="button" class="btn ${curMult === 1 ? 'btn-primary' : 'btn-secondary'}" data-sk-click="PAYBACK_MULT" data-mult="1">1× Straf (${selectedCand ? selectedCand.maxSip : '?'} slokken)</button>
                    <button type="button" class="btn ${curMult === 2 ? 'btn-primary' : 'btn-secondary'}" style="${curMult === 2 ? 'background:var(--sk-aggression); color:#fff;' : ''}" data-sk-click="PAYBACK_MULT" data-mult="2">2× Straf (${selectedCand ? selectedCand.maxSip * 2 : '?'} slokken)</button>`
                 : `<span class="sk-pill ${curMult === 2 ? 'sk-pill-red' : 'sk-pill-gold'}" style="font-size:1rem; padding:8px 16px;">
                      Huidige inzet: ${selectedCand ? `${esc(selectedCand.name)} • ${curMult}× (${previewSips} slokken)` : 'Nog niemand gekozen'}
                    </span>`
             }
           </div>
           ${can ? `<button type="button" class="sk-btn sk-btn-AGGRESSION" style="margin-top:16px;" data-sk-click="PAYBACK_CONFIRM" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig Wraak (${previewSips} slokken)</button>` : ''}`
        : renderInlineCallout(ev, can, state);

      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <p style="margin-bottom:14px; font-weight:700;">
            ${
              isResolved
                ? 'De wraak is voltrokken!'
                : can
                  ? 'Kies op wie je wraak neemt en bepaal de straf (1× of 2×):'
                  : `${esc(state.activeMonarch?.name)} kiest een doelwit en straf voor Wraak...`
            }
          </p>
          ${candGridHtml}
          ${multRowHtml}
        </div>`;
    }

    // 5. ELIMINATION (Scherm 1: Live selectie + bevestig -> delay -> Scherm 2: Challenge reveal + winnaar + inline straf!)
    if (ev.key === 'ELIMINATION') {
      if (ev.stage === 'pick_target') {
        const eligible = state.players.filter((p) => ev.eligibleTargetIds.includes(p.id));
        return `
          ${hero}
          <div class="card">
            <p style="margin-bottom:14px; font-weight:700; text-align:center;">
              ${can ? 'Kies welke toekomstige Skinnamarink je uitdaagt voor Eliminatie:' : `${esc(state.activeMonarch?.name)} kiest een doelwit voor Eliminatie...`}
            </p>
            ${renderPlayerGrid(eligible, {
              displayOnly,
              selectedIds: ev.draftTargetId ? [ev.draftTargetId] : [],
              disabledIds: can ? [] : eligible.map((p) => p.id),
              onClickAttr: 'SELECT_TARGET_EVENT'
            })}
            ${can ? `<button type="button" class="sk-btn sk-btn-AGGRESSION" style="margin-top:16px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig uitdager</button>` : ''}
          </div>`;
      }

      const target = state.players.find((p) => p.id === ev.targetId);
      const monarch = state.activeMonarch;
      const isResolved = ev.stage === 'resolved';
      const monarchClass = isResolved ? (ev.monarchWon ? 'win' : 'lose') : '';
      const targetClass = isResolved ? (!ev.monarchWon ? 'win' : 'lose') : '';

      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <div class="sk-rps-arena" style="margin-bottom:16px;">
            <div class="sk-rps-duelist ${monarchClass}">
              <span style="font-size:2rem;">${esc(monarch?.avatar)}</span>
              <strong>👑 ${esc(monarch?.name)}</strong>
              ${isResolved ? `<span class="sk-pill ${ev.monarchWon ? 'sk-pill-jade' : 'sk-pill-red'}">${ev.monarchWon ? '🏆 WINT' : '🤡 5 SLOKKEN'}</span>` : ''}
            </div>
            <div class="sk-rps-vs">⚔️</div>
            <div class="sk-rps-duelist ${targetClass}">
              <span style="font-size:2rem;">${esc(target?.avatar)}</span>
              <strong>🛡️ ${esc(target?.name)}</strong>
              ${isResolved ? `<span class="sk-pill ${!ev.monarchWon ? 'sk-pill-jade' : 'sk-pill-red'}">${!ev.monarchWon ? '🏆 BEHOUDT TROON' : '💀 GEËLIMINEERD'}</span>` : ''}
            </div>
          </div>

          <div class="sk-inline-callout" style="margin-top:0; margin-bottom:16px; animation-delay:0s;">
            <div style="font-size:0.8rem; text-transform:uppercase; letter-spacing:0.1em; color:var(--sk-gold); font-weight:800; margin-bottom:4px;">👑 DE CHALLENGE</div>
            <div class="sk-inline-callout-main" style="font-size:clamp(1.2rem, 2.4vh, 1.85rem);">"${esc(ev.prompt)}"</div>
          </div>

          ${
            !isResolved
              ? can
                ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                     <button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="ELIM_WINNER" data-winner="MONARCH">👑 ${esc(monarch?.name)} wint!</button>
                     <button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="ELIM_WINNER" data-winner="CHALLENGER">🛡️ ${esc(target?.name)} wint!</button>
                   </div>`
                : `<p style="color:var(--text-muted);">Speel het duel aan tafel! ${esc(monarch?.name)} geeft straks de winnaar aan.</p>`
              : renderInlineCallout(ev, can, state)
          }
        </div>`;
    }

    // 6. ALLIANCE
    if (ev.key === 'ALLIANCE') {
      const eligible = state.players.filter((p) => ev.eligibleTargetIds.includes(p.id));
      const isResolved = ev.stage === 'resolved' && ev.selectedTargetId;
      return `
        ${hero}
        <div class="card">
          <p style="margin-bottom:14px; font-weight:700; text-align:center;">
            ${
              isResolved
                ? 'Vredesverdrag gesloten!'
                : can
                  ? 'Kies met welke toekomstige Skinnamarink je een alliantie sluit:'
                  : `${esc(state.activeMonarch?.name)} zoekt een bondgenoot...`
            }
          </p>
          ${renderPlayerGrid(eligible, {
            displayOnly,
            selectedIds: !isResolved && ev.draftTargetId ? [ev.draftTargetId] : [],
            pickedId: isResolved ? ev.selectedTargetId : null,
            disabledIds: can && !isResolved ? [] : eligible.map((p) => p.id),
            onClickAttr: 'SELECT_TARGET_EVENT'
          })}
          ${!isResolved && can ? `<button type="button" class="sk-btn sk-btn-POLITICS" style="margin-top:16px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig alliantie</button>` : ''}
          ${renderInlineCallout(ev, can, state)}
        </div>`;
    }

    // 7. CURSE & COWBOY
    if (ev.key === 'CURSE' || ev.key === 'COWBOY') {
      const isResolved = ev.stage === 'resolved' && ev.selectedTargetId;
      const candidatePlayers = ev.key === 'CURSE'
        ? state.players.filter((p) => p.id !== state.activeMonarch?.id)
        : state.players;
      return `
        ${hero}
        ${ev.prompt ? `<div class="card" style="text-align:center;"><h3 style="font-size:1.3rem;">📜 "${esc(ev.prompt)}"</h3></div>` : ''}
        <div class="card">
          <p style="margin-bottom:14px; font-weight:700; text-align:center;">
            ${
              isResolved
                ? ev.key === 'CURSE'
                  ? 'Nieuwe regel van kracht!'
                  : 'Het referendum heeft gesproken!'
                : ev.key === 'CURSE'
                  ? can
                    ? 'Aan wie leg je deze regel op?'
                    : `${esc(state.activeMonarch?.name)} kiest wie deze regel krijgt...`
                  : can
                    ? 'Tel af: 3, 2, 1... PANG! Wie kreeg de meeste vingerpistolen?'
                    : 'Tel af: 3, 2, 1... PANG! Richt tegelijk op 2 spelers!'
            }
          </p>
          ${renderPlayerGrid(candidatePlayers, {
            displayOnly,
            selectedIds: !isResolved && ev.draftTargetId ? [ev.draftTargetId] : [],
            pickedId: isResolved ? ev.selectedTargetId : null,
            disabledIds: can && !isResolved ? [] : candidatePlayers.map((p) => p.id),
            onClickAttr: 'SELECT_TARGET_EVENT'
          })}
          ${!isResolved && can ? `<button type="button" class="sk-btn sk-btn-POLITICS" style="margin-top:16px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig keuze</button>` : ''}
          ${renderInlineCallout(ev, can, state)}
        </div>`;
    }

    // 8. BLOOD_DEAL (Scherm 1: Monarch kiest & bevestigt slokken -> Scherm 2: Slachtoffer kiest vergelding & Monarch bevestigt!)
    if (ev.key === 'BLOOD_DEAL') {
      if (ev.stage === 'pick_victim' || ev.stage === 'victim_drinking') {
        const others = state.players.filter((p) => p.id !== state.activeMonarch?.id);
        const isDrinking = ev.stage === 'victim_drinking';
        const victim = state.players.find((p) => p.id === ev.victimId);
        return `
          ${hero}
          <div class="card">
            <p style="margin-bottom:14px; font-weight:700; text-align:center;">
              ${
                isDrinking
                  ? `🩸 Bloeddeal gesloten met ${esc(victim?.name)}!`
                  : can
                    ? `Kies met wie je de Bloeddeal aangaat (${ev.stakeSips} inzet-slokken):`
                    : `${esc(state.activeMonarch?.name)} kiest een slachtoffer voor de Bloeddeal...`
              }
            </p>
            ${renderPlayerGrid(others, {
              allyLock: true,
              displayOnly,
              selectedIds: !isDrinking && ev.draftVictimId ? [ev.draftVictimId] : [],
              pickedId: isDrinking ? ev.victimId : null,
              disabledIds: can && !isDrinking ? [] : others.map((p) => p.id),
              onClickAttr: 'BD_SELECT_VICTIM'
            })}
            ${
              !isDrinking && can
                ? `<button type="button" class="sk-btn sk-btn-POLITICS" style="margin-top:16px;" data-sk-click="BD_CONFIRM_VICTIM" ${!ev.draftVictimId ? 'disabled' : ''}>✅ Bevestig Bloeddeal</button>`
                : ''
            }
            ${
              isDrinking
                ? `<div class="sk-inline-callout sk-callout-POLITICS">
                     <div class="sk-inline-callout-main">🍺 ${esc(victim?.name)} drinkt ${ev.paidSips} ${ev.paidSips === 1 ? 'inzet-slok' : 'inzet-slokken'}!</div>
                     <div class="sk-inline-callout-sub">Zodra de slokken op zijn mag ${esc(victim?.name)} ${ev.revengeSips} vergeldingsslokken uitdelen!</div>
                   </div>
                   ${renderLoveShareNotice(state)}
                   ${can ? `<button type="button" class="sk-btn sk-btn-GENERAL" style="margin-top:16px;" data-sk-click="BD_VICTIM_DRANK">✅ Slokken gedronken → Naar vergelding</button>` : ''}`
                : ''
            }
          </div>`;
      }

      // Scherm 2: pick_revenge -> revenge_drinking
      const victim = state.players.find((p) => p.id === ev.victimId);
      const targets = state.players.filter((p) => p.id !== ev.victimId);
      const isRevengeDrinking = ev.stage === 'revenge_drinking';
      const revTarget = state.players.find((p) => p.id === ev.revengeTargetId);
      const canPickRevenge = !displayOnly && !isRevengeDrinking && (state.viewerPlayerId === ev.victimId || (state.screenMode === 'pub' && state.isHost));

      return `
        ${hero}
        <div class="card">
          <p style="margin-bottom:14px; font-weight:700; text-align:center;">
            ${
              isRevengeDrinking
                ? `🩸 ${esc(victim?.name)} slaat terug!`
                : `🩸 ${esc(victim?.name)} mag nu iemand aanwijzen voor ${ev.revengeSips} vergeldingsslokken (ook de Skinnamarink!)`
            }
          </p>
          ${renderPlayerGrid(targets, {
            displayOnly,
            selectedIds: !isRevengeDrinking && ev.draftRevengeId ? [ev.draftRevengeId] : [],
            pickedId: isRevengeDrinking ? ev.revengeTargetId : null,
            disabledIds: canPickRevenge ? [] : targets.map((p) => p.id),
            onClickAttr: 'BD_SELECT_REVENGE'
          })}
          ${
            canPickRevenge
              ? `<button type="button" class="sk-btn sk-btn-POLITICS" style="margin-top:16px;" data-sk-click="BD_CONFIRM_REVENGE" ${!ev.draftRevengeId ? 'disabled' : ''}>✅ Bevestig vergelding</button>`
              : ''
          }
          ${
            isRevengeDrinking
              ? `<div class="sk-inline-callout sk-callout-POLITICS">
                   <div class="sk-inline-callout-main">🍺 ${esc(revTarget?.name)} drinkt ${ev.revengePaidSips} vergeldingsslokken!</div>
                   <div class="sk-inline-callout-sub">${esc(victim?.name)} heeft de Bloeddeal verzilverd!</div>
                 </div>
                 ${renderLoveShareNotice(state)}
                 ${can ? `<button type="button" class="sk-btn sk-btn-GENERAL" style="margin-top:16px;" data-sk-click="BD_REVENGE_DRANK">✅ Slokken gedronken → Volgend Event</button>` : ''}`
              : ''
          }
        </div>`;
    }

    // 9. MANDATE_EXTENSION (1 scherm: Open stemming -> 1 stemmenbalk -> 0.8s delay -> splitst in 2 balken + bevestiging!)
    if (ev.key === 'MANDATE_EXTENSION') {
      const totalVoters = Math.max(1, ev.totalVoters || state.players.length);
      const votedPct = Math.round(((ev.votedCount || 0) / totalVoters) * 100);
      const isVoter = !displayOnly && state.viewerPlayerId && ev.eligibleVoterIds.includes(state.viewerPlayerId);
      const isAlly = state.viewerPlayerId && state.viewerPlayerId === ev.allyId;
      const exclJudasNote = ev.excludedJudasIds && ev.excludedJudasIds.length > 0 ? ' • excl. 🗡️ Judas' : '';

      if (ev.stage === 'ready') {
        lastMandatePct = 0;
        return `
          ${hero}
          <div class="card" style="text-align:center;">
            <p style="font-weight:700; margin-bottom:8px;">
              ${can ? 'Open de anonieme stemming om een extra event aan de macht te blijven!' : `${esc(state.activeMonarch?.name)} opent zo de anonieme stemming...`}
            </p>
            <p style="font-size:0.9rem; color:${ev.monarchIsJudas ? '#ce93d8' : 'var(--sk-gold)'}; margin-bottom:16px;">
              ${
                ev.monarchIsJudas
                  ? '🗡️ Als Judas ben je je automatische voor-stem kwijt (0 stemmen voorsprong)!'
                  : `👑 ${esc(state.activeMonarch?.name)} stemt automatisch VOOR (1 stem voorsprong).`
              }
            </p>
            ${can ? `<button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="MANDATE_OPEN">🗳️ Open de stemming</button>` : ''}
          </div>`;
      }

      if (ev.stage === 'voting' || ev.stage === 'counting') {
        const isCounting = ev.stage === 'counting';
        const targetPct = isCounting ? 100 : votedPct;
        const startPct = Math.min(lastMandatePct, targetPct);
        lastMandatePct = targetPct;
        return `
          ${hero}
          <div class="card" style="text-align:center;">
            <p style="font-weight:800; font-size:1.15rem; margin-bottom:8px;">
              ${isCounting ? '🗳️ Alle stemmen zijn binnen! De uitslag wordt onthuld...' : `Anonieme stemming: ${ev.votedCount} / ${totalVoters} stemmen binnen (${ev.monarchIsJudas ? 'excl. 🗡️ Judas' : 'incl. 👑 Skinnamarink'}${exclJudasNote && !ev.monarchIsJudas ? exclJudasNote : ''})`}
            </p>
            <div class="sk-mandate-progress-wrap">
              <div class="sk-mandate-bar-track">
                <div class="sk-mandate-bar-fill ${isCounting ? 'counting' : ''}" style="width:${startPct}%;" data-animate-width="${targetPct}"></div>
              </div>
            </div>
            ${
              !isCounting && isVoter && !ev.myVote
                ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:18px;">
                    <button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="MANDATE_VOTE" data-vote="KEEP">👑 LAAT REGEREN</button>
                    <button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="MANDATE_VOTE" data-vote="DEPOSE" ${isAlly ? 'disabled' : ''}>
                      ${isAlly ? '🔒 BONDGENOOT' : '⚔️ ZET AF'}
                    </button>
                  </div>`
                : !isCounting && isVoter && ev.myVote
                  ? `<p style="color:var(--sk-gold); font-weight:700; margin-top:14px;">✅ Jouw anonieme stem is uitgebracht! Wachten op de rest...</p>`
                  : !isCounting
                    ? `<p style="color:var(--text-muted); margin-top:12px;">Spelers stemmen nu anoniem op hun telefoon...</p>`
                    : ''
            }
            ${!isCounting && can ? `<button type="button" class="btn btn-secondary btn-sm" style="margin-top:16px;" data-sk-click="MANDATE_CLOSE">Stemming vroegtijdig sluiten</button>` : ''}
          </div>`;
      }

      // stage === 'resolved' -> Split bar animation + inline confirmation!
      const res = ev.result || {};
      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <div class="sk-mandate-split-wrap">
            <div style="display:flex; justify-content:space-between; font-weight:800; font-size:1.1rem;">
              <span style="color:#82b1ff;">👑 LAAT REGEREN: ${res.keepCount} (${res.keepPct}%)</span>
              <span style="color:#ff8a80;">⚔️ ZET AF: ${res.deposeCount} (${res.deposePct}%)</span>
            </div>
            <div class="sk-mandate-split-bar">
              <div class="sk-mandate-split-left" data-animate-width="${res.keepPct}">${res.keepPct >= 15 ? `${res.keepPct}%` : ''}</div>
              <div class="sk-mandate-split-right" data-animate-width="${res.deposePct}">${res.deposePct >= 15 ? `${res.deposePct}%` : ''}</div>
            </div>
          </div>
          <div class="sk-inline-callout ${res.approved ? 'sk-callout-POLITICS' : ''}">
            <div class="sk-inline-callout-main">${esc(res.calloutMain)}</div>
            <div class="sk-inline-callout-sub">${esc(res.calloutSub)}</div>
          </div>
          ${can ? `<button type="button" class="sk-btn sk-btn-GENERAL" style="margin-top:16px;" data-sk-click="EVENT_CONTINUE">Volgend Event →</button>` : ''}
        </div>`;
    }

    // 10. ALL_OR_NOTHING (Scherm 1: Live realtime kleur & inzet -> Scherm 2: 3D flip + bevestiging op 1 scherm!)
    if (ev.key === 'ALL_OR_NOTHING') {
      const curColor = ev.draftColor || 'RED';
      const curStake = ev.draftStake ?? 0;
      const curChance = ev.winChanceLabel || '50%';

      if (ev.stage === 'setup') {
        const stakeChoices = [
          { s: 0, label: '0 slokken', pct: '50%' },
          { s: 1, label: '1 slok', pct: '55%' },
          { s: 2, label: '2 slokken', pct: '62,5%' }
        ];
        return `
          ${hero}
          <div class="card" style="text-align:center;">
            <p style="font-weight:700; margin-bottom:14px;">
              ${can ? 'Kies kleur en optionele inzet-slokken:' : `${esc(state.activeMonarch?.name)} bepaalt kleur en inzet...`}
            </p>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:16px; max-width:640px; margin-left:auto; margin-right:auto;">
              ${
                can
                  ? `<button type="button" class="sk-btn ${curColor === 'RED' ? 'sk-btn-AGGRESSION' : 'btn-secondary'}" data-sk-click="AON_COLOR" data-color="RED">♥ ♦ ROOD</button>
                     <button type="button" class="sk-btn ${curColor === 'BLACK' ? 'sk-btn-GENERAL' : 'btn-secondary'}" data-sk-click="AON_COLOR" data-color="BLACK">♠ ♣ ZWART</button>`
                  : `<div class="sk-player-btn ${curColor === 'RED' ? 'sk-player-picked' : 'sk-player-dimmed'}" style="cursor:default;"><span>♥ ♦</span><strong>ROOD</strong></div>
                     <div class="sk-player-btn ${curColor === 'BLACK' ? 'sk-player-picked' : 'sk-player-dimmed'}" style="cursor:default;"><span>♠ ♣</span><strong>ZWART</strong></div>`
              }
            </div>
            <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-bottom:16px; max-width:640px; margin-left:auto; margin-right:auto;">
              ${stakeChoices
                .map((item) =>
                  can
                    ? `<button type="button" class="btn ${curStake === item.s ? 'btn-primary' : 'btn-secondary'}" data-sk-click="AON_STAKE" data-stake="${item.s}">${item.label} (${item.pct})</button>`
                    : `<div class="sk-player-btn ${curStake === item.s ? 'selected' : ''}" style="cursor:default; ${curStake !== item.s ? 'opacity:0.45;' : ''}"><strong>${item.label}</strong><span class="sk-pill sk-pill-jade">${item.pct} kans</span></div>`
                )
                .join('')}
            </div>
            <div class="sk-pill sk-pill-jade" style="font-size:1rem; padding:7px 16px;">
              Huidige keuze: ${curColor === 'RED' ? '♥ ♦ ROOD' : '♠ ♣ ZWART'} • ${curStake} ${curStake === 1 ? 'slok' : 'slokken'} • ${curChance} winstkans
            </div>
            ${can ? `<button type="button" class="sk-btn sk-btn-STRATEGY" style="margin-top:16px;" data-sk-click="AON_DRAW">🎴 TREK DE KAART (${curChance})</button>` : ''}
          </div>`;
      }

      // Scherm 2: Onthulde kaart + bevestiging op hetzelfde scherm als de flip-animatie!
      const colorText = ev.chosenColor === 'RED' ? '♥ ♦ ROOD' : '♠ ♣ ZWART';
      const stakeText = `${ev.stake} ${ev.stake === 1 ? 'slok' : 'slokken'} inzet (${ev.winChanceLabel} kans)`;
      return `
        ${hero}
        <div class="sk-reveal-stage ${ev.won ? 'win-glow' : 'lose-glow'}">
          <h3 style="font-size:1.35rem; margin-bottom:6px;">Inzet: ${colorText} • ${stakeText}</h3>
          <div class="sk-card-wrap"><img src="${ev.drawnCard.image}" alt="${esc(ev.drawnCard.label)}" class="sk-card-img" /></div>
          <div class="sk-inline-callout" style="margin-top:14px;">
            <div class="sk-inline-callout-main">${ev.won ? '🔥 GEWONNEN! STATUS HOOGMOED ACTIEF!' : '💀 VERLOREN! DIRECTE AFZETTING!'}</div>
            <div class="sk-inline-callout-sub">
              Getrokken kaart: ${esc(ev.drawnCard.label)} (${ev.drawnCard.color === 'RED' ? 'ROOD' : 'ZWART'}) — ${ev.won ? 'Alle slokken die jij uitdeelt tellen 2×!' : 'Jouw bewind eindigt direct zonder extra strafslokken.'}
            </div>
          </div>
          ${can ? `<button type="button" class="sk-btn sk-btn-STRATEGY" style="margin-top:16px;" data-sk-click="AON_NEXT">${ev.won ? '✅ Bevestig & verder met 2× schade →' : '✅ Aanvaard je lot → Naar De Courant'}</button>` : ''}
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
      const isBombResolved = ev.stage === 'resolved' && ev.selectedTargetId;
      return `
        ${hero}
        <div class="card" style="text-align:center; border-color:var(--sk-aggression);">
          <div style="font-size:3.2rem;">💥</div>
          <h3 style="font-size:1.7rem; color:#ff8a80; margin-bottom:12px;">BOEM! DE BOM IS ONTPLOFT!</h3>
          <p style="margin-bottom:14px; font-weight:700;">
            ${isBombResolved ? 'Het slachtoffer is aangewezen!' : can ? `Wie was aan de beurt en drinkt ${ev.baseSips} slokken?` : 'De monarch kiest wie de bom had...'}
          </p>
          ${renderPlayerGrid(state.players, {
            displayOnly,
            selectedIds: !isBombResolved && ev.draftTargetId ? [ev.draftTargetId] : [],
            pickedId: isBombResolved ? ev.selectedTargetId : null,
            disabledIds: can && !isBombResolved ? [] : state.players.map((p) => p.id),
            onClickAttr: 'SELECT_TARGET_EVENT'
          })}
          ${!isBombResolved && can ? `<button type="button" class="sk-btn sk-btn-CHAOS" style="margin-top:16px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig slachtoffer</button>` : ''}
          ${renderInlineCallout(ev, can, state)}
        </div>`;
    }

    // 12. FUCK_THE_DEALER (Scherm 1: Live uitdager selectie -> Scherm 2: Dichte kaart, 2 gokken + onthulling & uitslag!)
    if (ev.key === 'FUCK_THE_DEALER') {
      if (ev.stage === 'pick_challenger') {
        const others = state.players.filter((p) => p.id !== state.activeMonarch?.id);
        return `
          ${hero}
          <div class="card" style="text-align:center;">
            <p style="margin-bottom:14px; font-weight:700;">
              ${can ? 'Kies welke uitdager jouw geheime kaart gaat raden:' : `${esc(state.activeMonarch?.name)} kiest een uitdager voor Fuck the Dealer...`}
            </p>
            ${renderPlayerGrid(others, {
              displayOnly,
              selectedIds: ev.draftChallengerId ? [ev.draftChallengerId] : [],
              disabledIds: can ? [] : others.map((p) => p.id),
              onClickAttr: 'FTD_SELECT_CHALLENGER'
            })}
            ${can ? `<button type="button" class="sk-btn sk-btn-CHAOS" style="margin-top:16px;" data-sk-click="FTD_CONFIRM_CHALLENGER" ${!ev.draftChallengerId ? 'disabled' : ''}>✅ Bevestig uitdager</button>` : ''}
          </div>`;
      }

      const challenger = state.players.find((p) => p.id === ev.challengerId);
      const isResolved = ev.stage === 'resolved';
      const canGuess = !displayOnly && !isResolved && (state.viewerPlayerId === ev.challengerId || (state.screenMode === 'pub' && state.isHost));
      const cardImgSrc = isResolved && ev.secretCard ? ev.secretCard.image : '/img/cards/card_back.jpg';

      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
            <span class="sk-pill sk-pill-purple">Uitdager: ${esc(challenger?.avatar)} ${esc(challenger?.name)}</span>
            ${
              ev.stage === 'guess_1'
                ? '<span class="sk-pill sk-pill-gold">Poging 1 van 2 (raak = 5 slokken Dealer)</span>'
                : ev.stage === 'guess_2'
                  ? `<span class="sk-pill sk-pill-gold">Poging 2 van 2 (raak = 3 slokken Dealer)</span>`
                  : ''
            }
          </div>

          <div class="sk-card-wrap">
            <img src="${cardImgSrc}" alt="${isResolved && ev.secretCard ? esc(ev.secretCard.label) : 'Geheime kaart'}" class="sk-card-img" style="${!isResolved ? 'padding:0;' : ''}" />
          </div>

          ${
            ev.stage === 'guess_1'
              ? `<p style="color:var(--text-muted); font-weight:700; margin:10px 0;">📱 ${esc(challenger?.name)} maakt nu de 1e gok op de telefoon...</p>`
              : ev.stage === 'guess_2'
                ? `<div class="sk-pill sk-pill-purple" style="font-size:1.1rem; padding:8px 18px; margin:8px 0 12px;">
                     Gok 1: ${esc(ev.firstGuessLabel)} • Tip: ${ev.hint === 'HOGER' ? '⬆️ HOGER!' : '⬇️ LAGER!'}
                   </div>
                   <p style="color:var(--text-muted); font-weight:700;">📱 ${esc(challenger?.name)} maakt nu de 2e gok op de telefoon...</p>`
                : ''
          }

          ${
            canGuess
              ? `<div class="sk-rank-grid" style="margin-top:14px;">
                  ${RANK_OPTIONS.map((r) => {
                    const impossible = ev.stage === 'guess_2' && ev.firstGuess && (
                      (ev.hint === 'HOGER' && r.v <= ev.firstGuess) ||
                      (ev.hint === 'LAGER' && r.v >= ev.firstGuess)
                    );
                    return `<button type="button" class="sk-rank-btn" ${impossible ? 'disabled style="opacity:0.25; cursor:not-allowed;"' : `data-sk-click="FTD_GUESS" data-rank="${r.v}"`}>${r.l}</button>`;
                  }).join('')}
                </div>`
              : ''
          }

          ${isResolved ? renderInlineCallout(ev, can, state) : ''}
        </div>`;
    }

    // 13. HIGHER_LOWER_TRAIN (1 scherm: oneindige reeks met overlappende kaarthistorie + stamp-animatie!)
    if (ev.key === 'HIGHER_LOWER_TRAIN') {
      const isResolved = ev.stage === 'resolved';
      const turnPid = ev.turnOrder[ev.turnIndex % ev.turnOrder.length];
      const turnPlayer = state.players.find((p) => p.id === turnPid);
      const canGuess = !displayOnly && !isResolved && (state.viewerPlayerId === turnPid || (state.screenMode === 'pub' && state.isHost));
      const allCards = Array.isArray(ev.cardHistory) && ev.cardHistory.length ? ev.cardHistory : [ev.currentCard];
      // Show up to the latest 12 cards so the train always fits cleanly on 16:9
      const visibleCards = allCards.slice(-12);

      const trainHtml = `
        <div class="sk-train-track">
          ${visibleCards
            .map((card, idx) => {
              const isLatest = idx === visibleCards.length - 1;
              const stampCls = isLatest
                ? `${allCards.length > 1 ? 'is-latest' : ''} ${isResolved ? 'is-fail' : ''}`
                : 'is-history';
              return `<img src="${card.image}" alt="${esc(card.label)}" class="sk-train-card ${stampCls}" />`;
            })
            .join('')}
        </div>`;

      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
            <span class="sk-pill sk-pill-purple">Pot: ${ev.pot} slokken</span>
            <span class="sk-pill sk-pill-gold">Reeks: ${ev.streak}</span>
          </div>

          ${trainHtml}

          ${
            !isResolved
              ? `<h3 style="margin:8px 0;">Aan de beurt: ${esc(turnPlayer?.avatar)} ${esc(turnPlayer?.name)}</h3>
                 ${ev.lastOutcome ? `<p style="color:#ea80fc; font-weight:700; margin-bottom:10px;">${esc(ev.lastOutcome)}</p>` : ''}
                 ${
                   canGuess
                     ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:12px;">
                          <button type="button" class="sk-btn sk-btn-CHAOS" data-sk-click="HLT_GUESS" data-guess="HIGHER">⬆️ HOGER</button>
                          <button type="button" class="sk-btn sk-btn-CHAOS" data-sk-click="HLT_GUESS" data-guess="LOWER">⬇️ LAGER</button>
                        </div>`
                     : `<p style="color:var(--text-muted);">Wachten op ${esc(turnPlayer?.name)}...</p>`
                 }`
              : renderInlineCallout(ev, can, state)
          }
        </div>`;
    }

    // 14. DILEMMA (1 scherm: Start -> stellingen + stemmenbalk -> 0.8s delay -> splitst in 2 balken + uitleg!)
    if (ev.key === 'DILEMMA') {
      const totalVoters = Math.max(1, state.players.length);
      const votedPct = Math.round(((ev.votedCount || 0) / totalVoters) * 100);
      const hasPlayerId = !displayOnly && Boolean(state.viewerPlayerId);

      if (ev.stage === 'ready') {
        lastDilemmaPct = 0;
        return `
          ${hero}
          <div class="card" style="text-align:center;">
            <p style="font-weight:700; margin-bottom:14px;">
              ${can ? 'Start Het Dilemma om de twee stellingen te onthullen en de stemming te openen!' : `${esc(state.activeMonarch?.name)} start zo Het Dilemma...`}
            </p>
            ${can ? `<button type="button" class="sk-btn sk-btn-CHAOS" data-sk-click="DILEMMA_OPEN">⚖️ Start Het Dilemma</button>` : ''}
          </div>`;
      }

      if (ev.stage === 'voting' || ev.stage === 'counting') {
        const isCounting = ev.stage === 'counting';
        const targetPct = isCounting ? 100 : votedPct;
        const startPct = Math.min(lastDilemmaPct, targetPct);
        lastDilemmaPct = targetPct;
        return `
          ${hero}
          <div class="card" style="text-align:center;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:18px;">
              <div class="card" style="padding:16px; border:2px solid rgba(41,121,255,0.45); background:rgba(13,71,161,0.14);">
                <div class="sk-pill sk-pill-blue" style="margin-bottom:8px;">OPTIE A</div>
                <p style="font-weight:700; color:#fff;">${esc(ev.optionA)}</p>
              </div>
              <div class="card" style="padding:16px; border:2px solid rgba(239,83,80,0.45); background:rgba(183,28,28,0.14);">
                <div class="sk-pill sk-pill-red" style="margin-bottom:8px;">OPTIE B</div>
                <p style="font-weight:700; color:#fff;">${esc(ev.optionB)}</p>
              </div>
            </div>
            <p style="font-weight:800; font-size:1.15rem; margin-bottom:8px;">
              ${isCounting ? '⚖️ Alle stemmen zijn binnen! De verdeling wordt onthuld...' : `Anonieme stemming: ${ev.votedCount} / ${totalVoters} stemmen binnen`}
            </p>
            <div class="sk-mandate-progress-wrap">
              <div class="sk-mandate-bar-track">
                <div class="sk-mandate-bar-fill ${isCounting ? 'counting' : ''}" style="width:${startPct}%;" data-animate-width="${targetPct}"></div>
              </div>
            </div>
            ${
              !isCounting && hasPlayerId && !ev.myVote
                ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:18px;">
                    <button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="DILEMMA_VOTE" data-choice="A">🅰️ Kies Optie A</button>
                    <button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="DILEMMA_VOTE" data-choice="B">🅱️ Kies Optie B</button>
                  </div>`
                : !isCounting && hasPlayerId && ev.myVote
                  ? `<p style="color:var(--sk-gold); font-weight:700; margin-top:14px;">✅ Jij koos Optie ${ev.myVote}! Wachten op de rest...</p>`
                  : !isCounting
                    ? `<p style="color:var(--text-muted); margin-top:12px;">Spelers kiezen nu anoniem Optie A of B op hun telefoon...</p>`
                    : ''
            }
            ${!isCounting && can ? `<button type="button" class="btn btn-secondary btn-sm" style="margin-top:16px;" data-sk-click="DILEMMA_CLOSE">Stemming vroegtijdig sluiten</button>` : ''}
          </div>`;
      }

      // stage === 'resolved' -> Split bar animation + uitleg + afsluiten!
      const res = ev.result || {};
      return `
        ${hero}
        <div class="card" style="text-align:center;">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:16px;">
            <div class="card" style="padding:14px; border:2px solid rgba(41,121,255,0.45); background:rgba(13,71,161,0.14); ${res.minorityOption === 'A' ? 'box-shadow:0 0 20px rgba(229,169,59,0.35);' : ''}">
              <div class="sk-pill sk-pill-blue" style="margin-bottom:6px;">OPTIE A • ${res.aCount} (${res.aPct}%)</div>
              <p style="font-weight:700; color:#fff;">${esc(ev.optionA)}</p>
            </div>
            <div class="card" style="padding:14px; border:2px solid rgba(239,83,80,0.45); background:rgba(183,28,28,0.14); ${res.minorityOption === 'B' ? 'box-shadow:0 0 20px rgba(229,169,59,0.35);' : ''}">
              <div class="sk-pill sk-pill-red" style="margin-bottom:6px;">OPTIE B • ${res.bCount} (${res.bPct}%)</div>
              <p style="font-weight:700; color:#fff;">${esc(ev.optionB)}</p>
            </div>
          </div>
          <div class="sk-mandate-split-wrap">
            <div class="sk-mandate-split-bar">
              <div class="sk-mandate-split-left" data-animate-width="${res.aPct}">${res.aPct >= 15 ? `A: ${res.aPct}%` : ''}</div>
              <div class="sk-mandate-split-right" data-animate-width="${res.bPct}">${res.bPct >= 15 ? `B: ${res.bPct}%` : ''}</div>
            </div>
          </div>
          <div class="sk-inline-callout sk-callout-CHAOS">
            <div class="sk-inline-callout-main">${esc(res.calloutMain)}</div>
            <div class="sk-inline-callout-sub">${esc(res.calloutSub)}</div>
          </div>
          ${renderLoveShareNotice(state)}
          ${can ? `<button type="button" class="sk-btn sk-btn-GENERAL" style="margin-top:16px;" data-sk-click="EVENT_CONTINUE">Volgend Event →</button>` : ''}
        </div>`;
    }

    return hero;
  }

  function renderCourantMasthead(state, isFreshEnter = false) {
    const r = state.recapData || {};
    const edition = (state.monarchIndex || 0) + 1;
    const monarchName = r.monarchName || state.activeMonarch?.name || 'Monarch';
    const monarchAvatar = r.monarchAvatar || state.activeMonarch?.avatar || '👑';
    const extraEditie = r.eliminationRecord
      ? `<div class="sk-courant-extra">🚨 EXTRA EDITIE: ${r.eliminationRecord.monarchWon ? `KROONROVER 👑 — ${esc(r.eliminationRecord.challengerName)} uitgeschakeld!` : `GEFAALDE PUTSCHIST 🤡 — Staatsgreep op ${esc(r.eliminationRecord.challengerName)} mislukt!`}</div>`
      : '';

    return `
      <div class="sk-courant-hero ${isFreshEnter ? 'sk-courant-enter' : ''}">
        <div class="sk-pill sk-pill-gold sk-courant-kicker">🗞️ HET OFFICIËLE REGEERRAPPORT • EDITIE #${edition}</div>
        <h2 class="sk-courant-title">DE SKINNAMARINK COURANT</h2>
        <div class="sk-courant-meta">
          <span class="sk-pill sk-pill-gold">Bewind van ${esc(monarchAvatar)} ${esc(monarchName)}</span>
          ${r.abortedEarly ? '<span class="sk-pill sk-pill-red">⚔️ Vervroegd afgezet!</span>' : ''}
        </div>
        ${extraEditie}
      </div>`;
  }

  function renderRevealOverlay(state) {
    const rev = state.revealState;
    if (!rev) return '';
    const isAnim = rev.stage === 'animating';
    const p = rev.payload || {};

    // 1. 3D Playing Card Flip (All-or-Nothing, Higher/Lower Train, Fuck the Dealer)
    if (rev.kind === 'CARD_FLIP') {
      const glowClass = isAnim ? (p.won ? 'win-glow' : 'lose-glow') : '';
      return `
        <div class="sk-reveal-stage ${glowClass}">
          <h3 style="font-size:1.35rem; margin-bottom:4px;">${esc(rev.suspenseTitle)}</h3>
          <p style="color:var(--text-muted);">${isAnim ? '' : esc(rev.suspenseSubtitle)}</p>
          <div class="sk-flip-scene">
            <div class="sk-flip-card ${isAnim ? '' : 'suspense-wobble'}" data-animate-flip="${isAnim ? '1' : '0'}">
              <div class="sk-flip-face sk-flip-back"></div>
              <div class="sk-flip-face sk-flip-front">
                ${p.card ? `<img src="${p.card.image}" alt="${esc(p.card.label)}" />` : ''}
              </div>
            </div>
          </div>
          ${isAnim && p.resultText ? `<div class="sk-result-pop">${esc(p.resultText)}</div>` : ''}
        </div>`;
    }

    // 2. Fuck the Dealer Higher/Lower Hint Stamp
    if (rev.kind === 'FTD_HINT') {
      return `
        <div class="sk-reveal-stage">
          <h3 style="font-size:1.35rem; margin-bottom:6px;">${esc(rev.suspenseTitle)}</h3>
          <p style="color:var(--text-muted); margin-bottom:18px;">${esc(rev.suspenseSubtitle)}</p>
          ${
            isAnim
              ? `<div class="sk-stamp-pop">${p.hint === 'HOGER' ? '⬆️ HOGER!' : '⬇️ LAGER!'}</div>`
              : `<div style="font-size:3.2rem;" class="sk-bomb-pulse">🎴</div>`
          }
        </div>`;
    }

    // 3. Rebellion Probability Gauge
    if (rev.kind === 'REBELLION_ROLL') {
      const pct = isAnim ? p.chancePct : 0;
      // Pick a landing position inside [4..pct-4] if success, or [pct+4..96] if fail
      let targetLeft = 50;
      if (isAnim) {
        if (p.success) {
          targetLeft = Math.max(4, Math.min(pct - 4, Math.round(pct * 0.5)));
        } else {
          targetLeft = Math.min(96, Math.max(pct + 4, Math.round(pct + (100 - pct) * 0.55)));
        }
      }
      return `
        <div class="sk-reveal-stage ${isAnim ? (p.success ? 'lose-glow' : 'win-glow') : ''}">
          <h3 style="font-size:1.45rem; margin-bottom:6px;">${esc(rev.suspenseTitle)}</h3>
          <p style="color:var(--text-muted);">${esc(rev.suspenseSubtitle)}</p>
          <div class="sk-rebel-track">
            <div class="sk-rebel-zone" style="width:${isAnim ? pct : 0}%;"></div>
            <div class="sk-rebel-marker" data-animate-left="${isAnim ? targetLeft : 0}"></div>
          </div>
          ${
            isAnim
              ? `<div class="sk-result-pop">${p.success ? '💥 REVOLUTIE GESLAAGD!' : '🛡️ OPSTAND NEERGESLAGEN!'}</div>`
              : `<p style="color:var(--sk-gold); font-weight:700;">De dobbelsteen rolt...</p>`
          }
        </div>`;
    }

    // 4. Vote Split Bars (Mandate Extension & Dilemma)
    if (rev.kind === 'VOTE_BARS') {
      const leftBarClass = p.category === 'CHAOS' ? 'chaos' : 'left';
      const rightBarClass = p.category === 'CHAOS' ? 'chaos' : 'right';
      return `
        <div class="sk-reveal-stage">
          <h3 style="font-size:1.4rem; margin-bottom:4px;">${esc(rev.suspenseTitle)}</h3>
          <p style="color:var(--text-muted);">${esc(rev.suspenseSubtitle)}</p>
          ${
            isAnim
              ? `
                <div class="sk-vote-bars">
                  <div>
                    <div style="display:flex; justify-content:space-between; font-weight:700;">
                      <span>${esc(p.leftLabel)}</span>
                      <span class="mono">${p.leftCount} (${p.leftPct}%)</span>
                    </div>
                    <div class="sk-vote-bar-track">
                      <div class="sk-vote-bar-fill ${leftBarClass}" data-animate-width="${p.leftPct}"></div>
                    </div>
                  </div>
                  <div>
                    <div style="display:flex; justify-content:space-between; font-weight:700;">
                      <span>${esc(p.rightLabel)}</span>
                      <span class="mono">${p.rightCount} (${p.rightPct}%)</span>
                    </div>
                    <div class="sk-vote-bar-track">
                      <div class="sk-vote-bar-fill ${rightBarClass}" data-animate-width="${p.rightPct}"></div>
                    </div>
                  </div>
                </div>
                <div class="sk-result-pop">${esc(p.verdict)}</div>`
              : `<div style="font-size:3rem; margin:16px 0;" class="sk-bomb-pulse">🗳️</div>`
          }
        </div>`;
    }

    // 5. De Skinnamarink Courant Wax-Seal Stamp (matches round_recap layout so stamp persists in place!)
    if (rev.kind === 'COURANT_STAMP') {
      return `
        ${renderCourantMasthead(state, !isAnim)}
        <div class="card sk-courant-body">
          ${
            isAnim && p.archetype
              ? `<div class="sk-courant-stamp sk-courant-stamp-slam">
                   <span class="sk-courant-stamp-icon">${p.archetype.icon}</span>
                   <span>${esc(p.archetype.title)}</span>
                 </div>`
              : `<div class="sk-courant-pressing">
                   <div class="sk-bomb-pulse" style="font-size:3.2rem; margin-bottom:10px;">🗞️</div>
                   <p class="sk-courant-press-title">${esc(rev.suspenseTitle)}</p>
                   <p class="sk-courant-press-sub">${esc(rev.suspenseSubtitle)}</p>
                 </div>`
          }
        </div>`;
    }

    // 6. Steen, Papier, Zat shaking fists suspense
    if (rev.kind === 'RPS_SHAKE') {
      return `
        <div class="sk-reveal-stage">
          <h3 style="font-size:1.5rem; margin-bottom:6px;">${esc(rev.suspenseTitle)}</h3>
          <p style="color:var(--text-muted);">${esc(rev.suspenseSubtitle)}</p>
          <div class="sk-rps-shake-wrap">
            <span class="sk-rps-fist-left">✊</span>
            <span class="sk-rps-fist-right">✊</span>
          </div>
        </div>`;
    }

    // 7. Eliminatie challenge suspense
    if (rev.kind === 'ELIM_CHALLENGE') {
      return `
        <div class="sk-reveal-stage lose-glow">
          <div style="font-size:3.5rem; margin-bottom:10px;" class="sk-bomb-pulse">⚔️</div>
          <h3 style="font-size:1.55rem; margin-bottom:6px;">${esc(rev.suspenseTitle)}</h3>
          <p style="color:var(--sk-gold); font-weight:700;">${esc(rev.suspenseSubtitle)}</p>
        </div>`;
    }

    // 8. Groeps-Minigame intro splash (Event 1 -> Event 2)
    if (rev.kind === 'MINIGAME_INTRO') {
      return `
        <div class="sk-transition-splash purple">
          <div class="sk-pill sk-pill-purple" style="font-size:0.9rem; padding:6px 16px;">🎲 EVENT 2 • GROEPS-MINIGAME</div>
          ${
            isAnim && p.title
              ? `<div class="sk-courant-stamp purple sk-courant-stamp-slam">
                   <span class="sk-courant-stamp-icon">${p.icon || '🎲'}</span>
                   <span>${esc(p.title)}</span>
                 </div>
                 <p class="sk-courant-verdict">${esc(p.summary || '')}</p>`
              : `<div class="sk-bomb-pulse" style="font-size:4.2rem;">🎲</div>
                 <h3 class="sk-splash-heading">${esc(rev.suspenseTitle)}</h3>
                 <p class="sk-courant-press-sub">${esc(rev.suspenseSubtitle)}</p>`
          }
        </div>`;
    }

    // 9. Mid-ronde Incident / Kansopstand / Interval-incident alert splash
    if (rev.kind === 'PLOT_ALERT') {
      const isInterval = (p && p.alertType === 'INTERVAL') || (rev.suspenseTitle || '').includes('INTERVAL');
      const splashClass = isInterval ? 'amber' : 'crimson';
      const pillClass = isInterval ? 'sk-pill-gold' : 'sk-pill-red';
      const alertIcon = isInterval ? '🍺' : '🚨';
      const subColor = isInterval ? '#ffe8b3' : '#ffccc7';
      return `
        <div class="sk-transition-splash ${splashClass} sk-alarm-shake">
          <div class="sk-pill ${pillClass}" style="font-size:0.92rem; padding:6px 18px;">${esc(rev.suspenseTitle)}</div>
          ${
            isAnim && p.badge
              ? `<div class="sk-courant-stamp sk-courant-stamp-slam">
                   <span>${esc(p.badge)}</span>
                 </div>
                 <h3 class="sk-splash-heading">${esc(p.headline || '')}</h3>
                 <p class="sk-courant-verdict">${esc(p.sub || '')}</p>`
              : `<div class="sk-bomb-pulse" style="font-size:4.2rem;">${alertIcon}</div>
                 <p class="sk-courant-press-sub" style="font-size:1.15rem; color:${subColor};">${esc(rev.suspenseSubtitle)}</p>`
          }
        </div>`;
    }

    // 10. Barferdie story incident intro splash (direct -> explanation screen)
    if (rev.kind === 'BARFERDIE_INTRO') {
      return `
        <div class="sk-transition-splash slime sk-alarm-shake">
          <div class="sk-bomb-pulse" style="font-size:4.6rem;">🤮</div>
          <h3 class="sk-splash-heading">${esc(rev.suspenseTitle)}</h3>
          <p class="sk-courant-press-sub" style="font-size:1.25rem; color:#dcedc8;">${esc(rev.suspenseSubtitle)}</p>
        </div>`;
    }

    // 11. In Love story incident intro splash (direct -> explanation screen)
    if (rev.kind === 'IN_LOVE_INTRO') {
      return `
        <div class="sk-transition-splash love sk-alarm-shake">
          <div class="sk-bomb-pulse" style="font-size:4.6rem;">💘</div>
          <h3 class="sk-splash-heading">${esc(rev.suspenseTitle)}</h3>
          <p class="sk-courant-press-sub" style="font-size:1.25rem; color:#fce4ec;">${esc(rev.suspenseSubtitle)}</p>
        </div>`;
    }

    return '';
  }

  function triggerRevealTransitions(container) {
    // Pixel-exact FLIP morph of chosen draft card -> full-width top banner (after 650ms opkijk-delay!)
    const morphCard = container.querySelector('[data-morph-to-banner="1"]');
    const stageEl = container.querySelector('.sk-stage');
    if (morphCard && stageEl) {
      setTimeout(() => {
        if (!document.body.contains(morphCard)) return;
        const cardRect = morphCard.getBoundingClientRect();
        const stageRect = stageEl.getBoundingClientRect();
        const isIllustrated = morphCard.classList.contains('sk-draft-illustrated');
        const targetHeight = isIllustrated
          ? Math.round(Math.max(150, Math.min(194, window.innerHeight * 0.185)))
          : Math.round(Math.max(104, Math.min(136, window.innerHeight * 0.125)));

        container.querySelectorAll('.sk-choice-heading-out, .sk-draft-dismissed').forEach((el) => {
          el.classList.add('morph-go');
        });

        // Lock exact starting rect in fixed coordinates
        morphCard.style.position = 'fixed';
        morphCard.style.left = `${cardRect.left}px`;
        morphCard.style.top = `${cardRect.top}px`;
        morphCard.style.width = `${cardRect.width}px`;
        morphCard.style.height = `${cardRect.height}px`;
        morphCard.style.margin = '0';

        // Force reflow so browser registers start coordinates
        void morphCard.offsetWidth;

        requestAnimationFrame(() => {
          morphCard.classList.add('sk-draft-morph-banner-shape');
          morphCard.style.left = `${stageRect.left}px`;
          morphCard.style.top = `${stageRect.top}px`;
          morphCard.style.width = `${stageRect.width}px`;
          morphCard.style.height = `${targetHeight}px`;
        });
      }, 650);
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        container.querySelectorAll('[data-animate-flip="1"]').forEach((el) => {
          el.classList.add('flipped');
        });
        container.querySelectorAll('[data-animate-left]').forEach((el) => {
          el.style.left = `${el.dataset.animateLeft}%`;
        });
        container.querySelectorAll('[data-animate-width]').forEach((el) => {
          el.style.width = `${el.dataset.animateWidth}%`;
        });
      });
    });

  }

  function renderLivingroomPhone(state) {
    const waitBox = (subtitle) => `
      <div class="status-screen">
        <div style="font-size:2.8rem;">👀</div>
        <h3>Kijk op het grote scherm</h3>
        <p style="color:var(--text-muted);">${subtitle}</p>
      </div>`;

    if (state.revealState) {
      return waitBox(esc(state.revealState.suspenseTitle));
    }

    const mName = esc(state.activeMonarch?.name || 'De Skinnamarink');

    if (state.phase === 'throne_intro') {
      if (!state.canControl) return waitBox(`${mName} betreedt de troon...`);
      return `
        <div class="card" style="text-align:center; margin:auto 0;">
          <p style="color:var(--sk-gold); font-weight:800; margin-bottom:14px;">👑 Jij bent de Skinnamarink!</p>
          <button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="ENTER_THRONE">👑 BETREED DE TROON</button>
        </div>`;
    }

    if (state.phase === 'event_choice') {
      rpsDraftMove = null;
      if (state.chosenDraftKey) {
        const picked = (state.draftOptions || []).find((o) => o.key === state.chosenDraftKey);
        return waitBox(`👑 ${esc(picked?.title || 'Keuze')} gekozen! Kijk op het grote scherm...`);
      }
      if (!state.canControl) return waitBox(`${mName} kiest de volgende zet...`);
      return `
        <div class="card" style="display:flex; flex-direction:column; gap:12px;">
          <p style="text-align:center; font-weight:800; color:var(--sk-gold);">Kies jouw kaart:</p>
          ${state.draftOptions
            .map(
              (opt) => `
              <button type="button" class="sk-btn sk-btn-${opt.category}" style="padding:18px 16px; justify-content:space-between;" data-sk-click="PICK_DRAFT" data-key="${esc(opt.key)}">
                <span>${opt.icon} ${esc(opt.title)}</span>
                <span class="sk-subbadge ${opt.special ? 'sk-subbadge-special' : ''}">${esc(opt.badge)}</span>
              </button>`
            )
            .join('')}
        </div>`;
    }

    if (state.phase === 'event_active' && state.currentEvent) {
      const ev = state.currentEvent;
      const can = state.canControl;

      if (ev.key === 'TIME_BOMB' && ev.stage === 'exploded' && lastExplodedKey !== `${state.monarchIndex}-${state.eventStep}`) {
        lastExplodedKey = `${state.monarchIndex}-${state.eventStep}`;
        if (navigator.vibrate) navigator.vibrate([250, 100, 350]);
      }

      if (ev.key === 'DISTRIBUTE') {
        if (ev.stage === 'resolved') {
          if (!can) return waitBox(`🍺 ${esc(ev.selectedTargetName)} drinkt ${ev.effectiveSips} slokken!`);
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">🍺 ${esc(ev.selectedTargetName)} drinkt ${ev.effectiveSips} slokken!</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="EVENT_CONTINUE">Volgend Event →</button></div>`;
        }
        if (!can) return waitBox(`${mName} kiest een speler...`);
        const others = state.players.filter((p) => p.id !== state.activeMonarch?.id);
        return `<div class="card"><p style="text-align:center; font-weight:700; margin-bottom:12px;">Kies doelwit (${ev.baseSips} basisslokken):</p>${renderPlayerGrid(others, { allyLock: true, selectedIds: ev.draftTargetId ? [ev.draftTargetId] : [], onClickAttr: 'SELECT_TARGET_EVENT' })}<button type="button" class="sk-btn sk-btn-AGGRESSION" style="margin-top:14px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig keuze</button></div>`;
      }

      if (ev.key === 'MOST_LIKELY') {
        if (ev.stage === 'resolved') {
          if (!can) return waitBox(esc(ev.calloutMain || 'Bekijk de uitslag op het grote scherm!'));
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${esc(ev.calloutMain)}</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="EVENT_CONTINUE">Volgend Event →</button></div>`;
        }
        if (!can) return waitBox(`${mName} kiest een speler...`);
        const others = state.players.filter((p) => p.id !== state.activeMonarch?.id);
        return `<div class="card"><p style="text-align:center; font-weight:700; margin-bottom:12px;">Kies doelwit:</p>${renderPlayerGrid(others, { allyLock: true, selectedIds: ev.draftTargetId ? [ev.draftTargetId] : [], onClickAttr: 'SELECT_TARGET_EVENT' })}<button type="button" class="sk-btn sk-btn-AGGRESSION" style="margin-top:14px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig keuze</button></div>`;
      }

      if (ev.key === 'ROCK_PAPER_DRINK') {
        if (ev.stage === 'pick_duelists') {
          if (!can) return waitBox(`${mName} kiest 2 duellisten...`);
          const picked = ev.duelists || [];
          const others = state.players.filter((p) => p.id !== state.activeMonarch?.id);
          return `<div class="card"><p style="text-align:center; font-weight:700; margin-bottom:12px;">Kies 2 duellisten (${picked.length}/2):</p>${renderPlayerGrid(others, { selectedIds: picked, onClickAttr: 'TOGGLE_RPS' })}<button type="button" class="sk-btn sk-btn-AGGRESSION" style="margin-top:14px;" data-sk-click="CONFIRM_RPS" ${picked.length !== 2 ? 'disabled' : ''}>✅ Bevestig & Start Duel!</button></div>`;
        }
        if (ev.stage === 'choosing') {
          const isDuelist = state.viewerPlayerId && (ev.duelists || []).includes(state.viewerPlayerId);
          if (!isDuelist) return waitBox('Steen, Papier, Zat — kijk op het grote scherm!');
          if (ev.myMove) {
            return waitBox(`✅ ${RPS_META[ev.myMove].icon} ${RPS_META[ev.myMove].label} bevestigd! Wachten op tegenstander...`);
          }
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">Kies jouw zet:</p><div class="sk-rps-move-grid">${['ROCK', 'PAPER', 'SCISSORS']
            .map(
              (m) => `<button type="button" class="sk-rps-move-btn ${rpsDraftMove === m ? 'selected' : ''}" data-sk-click="RPS_DRAFT_MOVE" data-move="${m}"><span style="font-size:2rem;">${RPS_META[m].icon}</span><span>${RPS_META[m].label}</span></button>`
            )
            .join('')}</div><button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="RPS_CONFIRM_MOVE" ${!rpsDraftMove ? 'disabled' : ''}>✅ Bevestig keuze</button></div>`;
        }
        if (ev.stage === 'resolved') {
          const msg = ev.result?.calloutMain || 'Bekijk de uitslag op het grote scherm!';
          if (!can) return waitBox(esc(msg));
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${esc(msg)}</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="EVENT_CONTINUE">Volgend Event →</button></div>`;
        }
      }

      if (ev.key === 'LOSER' || ev.key === 'CURSE' || ev.key === 'COWBOY') {
        if (ev.stage === 'resolved') {
          if (!can) return waitBox(esc(ev.calloutMain || 'Bekijk de uitslag op het grote scherm!'));
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${esc(ev.calloutMain)}</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="EVENT_CONTINUE">Volgend Event →</button></div>`;
        }
        if (!can) return waitBox(`${mName} maakt een keuze...`);
        const list = (ev.key === 'LOSER' || ev.key === 'CURSE')
          ? state.players.filter((p) => p.id !== state.activeMonarch?.id)
          : state.players;
        return `<div class="card"><p style="text-align:center; font-weight:700; margin-bottom:12px;">Kies een speler:</p>${renderPlayerGrid(list, { barferdieLock: ev.key === 'LOSER', selectedIds: ev.draftTargetId ? [ev.draftTargetId] : [], onClickAttr: 'SELECT_TARGET_EVENT' })}<button type="button" class="sk-btn sk-btn-${ev.category}" style="margin-top:14px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig keuze</button></div>`;
      }

      if (ev.key === 'PAYBACK') {
        if (ev.stage === 'resolved') {
          if (!can) return waitBox(esc(ev.calloutMain || 'Bekijk de uitslag op het grote scherm!'));
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${esc(ev.calloutMain)}</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="EVENT_CONTINUE">Volgend Event →</button></div>`;
        }
        if (!can) return waitBox(`${mName} kiest een doelwit voor Wraak...`);
        const curMult = ev.draftMultiplier === 2 ? 2 : 1;
        const selectedCand = ev.candidates.find((c) => c.playerId === ev.draftTargetId);
        const previewSips = selectedCand ? selectedCand.maxSip * curMult : 0;
        return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">Kies doelwit & straf:</p><div class="sk-player-grid" style="margin-bottom:12px;">${ev.candidates
          .map(
            (c) => `<button type="button" class="sk-player-btn ${ev.draftTargetId === c.playerId ? 'selected' : ''}" data-sk-click="PAYBACK_TARGET" data-pid="${esc(c.playerId)}"><span style="font-size:1.5rem;">${esc(c.avatar || '🍺')}</span><span>${esc(c.name)}</span><span class="sk-pill sk-pill-red" style="font-size:0.7rem;">Schuld: ${c.maxSip}</span></button>`
          )
          .join('')}</div><div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:14px;"><button type="button" class="btn ${curMult === 1 ? 'btn-primary' : 'btn-secondary'}" data-sk-click="PAYBACK_MULT" data-mult="1">1× (${selectedCand ? selectedCand.maxSip : '?'})</button><button type="button" class="btn ${curMult === 2 ? 'btn-primary' : 'btn-secondary'}" style="${curMult === 2 ? 'background:var(--sk-aggression); color:#fff;' : ''}" data-sk-click="PAYBACK_MULT" data-mult="2">2× (${selectedCand ? selectedCand.maxSip * 2 : '?'})</button></div><button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="PAYBACK_CONFIRM" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig Wraak (${previewSips})</button></div>`;
      }

      if (ev.key === 'ELIMINATION') {
        if (ev.stage === 'resolved') {
          if (!can) return waitBox(esc(ev.calloutMain || 'Bekijk de uitslag op het grote scherm!'));
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${esc(ev.calloutMain)}</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="EVENT_CONTINUE">Volgend Event →</button></div>`;
        }
        if (!can) return waitBox('👑 Eliminatie duel aan tafel!');
        if (ev.stage === 'pick_target') {
          const eligible = state.players.filter((p) => ev.eligibleTargetIds.includes(p.id));
          return `<div class="card"><p style="text-align:center; font-weight:700; margin-bottom:12px;">Kies doelwit voor Eliminatie:</p>${renderPlayerGrid(eligible, { selectedIds: ev.draftTargetId ? [ev.draftTargetId] : [], onClickAttr: 'SELECT_TARGET_EVENT' })}<button type="button" class="sk-btn sk-btn-AGGRESSION" style="margin-top:14px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig uitdager</button></div>`;
        }
        const target = state.players.find((p) => p.id === ev.targetId);
        return `<div class="card" style="display:grid; grid-template-columns:1fr; gap:12px;"><p style="text-align:center; font-weight:700;">Wie won het Eliminatie-duel?</p><button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="ELIM_WINNER" data-winner="MONARCH">👑 ${mName} wint</button><button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="ELIM_WINNER" data-winner="CHALLENGER">🛡️ ${esc(target?.name)} wint</button></div>`;
      }

      if (ev.key === 'ALLIANCE') {
        if (ev.stage === 'resolved') {
          if (!can) return waitBox(esc(ev.calloutMain || 'Vredesverdrag gesloten!'));
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${esc(ev.calloutMain)}</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="EVENT_CONTINUE">Volgend Event →</button></div>`;
        }
        if (!can) return waitBox(`${mName} kiest een bondgenoot...`);
        const eligible = state.players.filter((p) => ev.eligibleTargetIds.includes(p.id));
        return `<div class="card"><p style="text-align:center; font-weight:700; margin-bottom:12px;">Kies bondgenoot:</p>${renderPlayerGrid(eligible, { selectedIds: ev.draftTargetId ? [ev.draftTargetId] : [], onClickAttr: 'SELECT_TARGET_EVENT' })}<button type="button" class="sk-btn sk-btn-POLITICS" style="margin-top:14px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig alliantie</button></div>`;
      }

      if (ev.key === 'BLOOD_DEAL') {
        if (ev.stage === 'pick_victim') {
          if (!can) return waitBox(`${mName} kiest een slachtoffer voor de Bloeddeal...`);
          const others = state.players.filter((p) => p.id !== state.activeMonarch?.id);
          return `<div class="card"><p style="text-align:center; font-weight:700; margin-bottom:12px;">Kies slachtoffer (${ev.stakeSips} slokken):</p>${renderPlayerGrid(others, { allyLock: true, selectedIds: ev.draftVictimId ? [ev.draftVictimId] : [], onClickAttr: 'BD_SELECT_VICTIM' })}<button type="button" class="sk-btn sk-btn-POLITICS" style="margin-top:14px;" data-sk-click="BD_CONFIRM_VICTIM" ${!ev.draftVictimId ? 'disabled' : ''}>✅ Bevestig Bloeddeal</button></div>`;
        }
        if (ev.stage === 'victim_drinking') {
          const victim = state.players.find((p) => p.id === ev.victimId);
          if (!can) return waitBox(`🍺 ${esc(victim?.name)} drinkt ${ev.paidSips} inzet-slokken!`);
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">🍺 Heeft ${esc(victim?.name)} de ${ev.paidSips} slokken gedronken?</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="BD_VICTIM_DRANK">✅ Slokken gedronken → Naar vergelding</button></div>`;
        }
        if (ev.stage === 'pick_revenge') {
          const isVictim = state.viewerPlayerId === ev.victimId;
          if (!isVictim) {
            const victim = state.players.find((p) => p.id === ev.victimId);
            return waitBox(`🩸 ${esc(victim?.name)} kiest een vergeldingsdoelwit...`);
          }
          const targets = state.players.filter((p) => p.id !== ev.victimId);
          return `<div class="card"><p style="text-align:center; font-weight:700; margin-bottom:12px;">Kies doelwit voor ${ev.revengeSips} vergeldingsslokken:</p>${renderPlayerGrid(targets, { selectedIds: ev.draftRevengeId ? [ev.draftRevengeId] : [], onClickAttr: 'BD_SELECT_REVENGE' })}<button type="button" class="sk-btn sk-btn-POLITICS" style="margin-top:14px;" data-sk-click="BD_CONFIRM_REVENGE" ${!ev.draftRevengeId ? 'disabled' : ''}>✅ Bevestig vergelding</button></div>`;
        }
        if (ev.stage === 'revenge_drinking') {
          const revTarget = state.players.find((p) => p.id === ev.revengeTargetId);
          if (!can) return waitBox(`🍺 ${esc(revTarget?.name)} drinkt ${ev.revengePaidSips} vergeldingsslokken!`);
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">🍺 Heeft ${esc(revTarget?.name)} de ${ev.revengePaidSips} slokken gedronken?</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="BD_REVENGE_DRANK">✅ Slokken gedronken → Volgend Event</button></div>`;
        }
      }

      if (ev.key === 'MANDATE_EXTENSION') {
        if (ev.stage === 'ready') {
          if (!can) return waitBox(`${mName} opent zo de stemming voor Het Eeuwige Bewind...`);
          return `<div class="card" style="text-align:center;"><button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="MANDATE_OPEN">🗳️ Open de stemming</button></div>`;
        }
        if (ev.stage === 'counting') {
          return waitBox('🗳️ Alle stemmen zijn binnen! Kijk op het grote scherm...');
        }
        if (ev.stage === 'resolved') {
          const msg = ev.result?.calloutMain || 'Bekijk de uitslag op het grote scherm!';
          if (!can) return waitBox(esc(msg));
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${esc(msg)}</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="EVENT_CONTINUE">Volgend Event →</button></div>`;
        }
        const isVoter = state.viewerPlayerId && ev.eligibleVoterIds.includes(state.viewerPlayerId);
        const isExcludedJudas = state.viewerPlayerId && ev.excludedJudasIds && ev.excludedJudasIds.includes(state.viewerPlayerId);
        const isAlly = state.viewerPlayerId && state.viewerPlayerId === ev.allyId;
        if (isExcludedJudas && !can) {
          return waitBox('🗡️ Als Judas ben je je stemrecht bij Het Eeuwige Bewind kwijt!');
        }
        if (isVoter && !ev.myVote) {
          return `<div class="card" style="display:grid; grid-template-columns:1fr; gap:12px;"><p style="text-align:center; font-weight:700;">Breng jouw anonieme stem uit:</p><button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="MANDATE_VOTE" data-vote="KEEP">👑 LAAT REGEREN</button><button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="MANDATE_VOTE" data-vote="DEPOSE" ${isAlly ? 'disabled' : ''}>${isAlly ? '🔒 BONDGENOOT' : '⚔️ ZET AF'}</button></div>`;
        }
        if (can) {
          return `<div class="card" style="text-align:center;"><p style="margin-bottom:12px; color:var(--text-muted);">${ev.votedCount}/${ev.eligibleVoterIds.length} stemmen binnen</p><button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="MANDATE_CLOSE">Stemming afsluiten</button></div>`;
        }
        return waitBox(ev.myVote ? '✅ Stem uitgebracht! Kijk op het grote scherm...' : 'Stemming bezig...');
      }

      if (ev.key === 'ALL_OR_NOTHING') {
        if (!can) return waitBox(`${mName} speelt Alles of Niets...`);
        const curColor = ev.draftColor || 'RED';
        const curStake = ev.draftStake ?? 0;
        const curChance = ev.winChanceLabel || '50%';
        if (ev.stage === 'setup') {
          return `<div class="card" style="text-align:center;"><div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;"><button type="button" class="sk-btn ${curColor === 'RED' ? 'sk-btn-AGGRESSION' : 'btn-secondary'}" data-sk-click="AON_COLOR" data-color="RED">♥ ♦ ROOD</button><button type="button" class="sk-btn ${curColor === 'BLACK' ? 'sk-btn-GENERAL' : 'btn-secondary'}" data-sk-click="AON_COLOR" data-color="BLACK">♠ ♣ ZWART</button></div><div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin-bottom:14px;"><button type="button" class="btn ${curStake === 0 ? 'btn-primary' : 'btn-secondary'}" data-sk-click="AON_STAKE" data-stake="0">0 (50%)</button><button type="button" class="btn ${curStake === 1 ? 'btn-primary' : 'btn-secondary'}" data-sk-click="AON_STAKE" data-stake="1">1 (55%)</button><button type="button" class="btn ${curStake === 2 ? 'btn-primary' : 'btn-secondary'}" data-sk-click="AON_STAKE" data-stake="2">2 (62,5%)</button></div><button type="button" class="sk-btn sk-btn-STRATEGY" data-sk-click="AON_DRAW">🎴 TREK DE KAART (${curChance})</button></div>`;
        }
        return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${ev.won ? '🔥 HOOGMOED (2× schade) actief!' : '💀 Afgezet!'}</p><button type="button" class="sk-btn sk-btn-STRATEGY" data-sk-click="AON_NEXT">${ev.won ? '✅ Verder met 2× schade →' : '✅ Aanvaard je lot → Naar De Courant'}</button></div>`;
      }

      if (ev.key === 'TIME_BOMB') {
        if (ev.stage === 'resolved') {
          if (!can) return waitBox(esc(ev.calloutMain || 'Bekijk de uitslag op het grote scherm!'));
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${esc(ev.calloutMain)}</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="EVENT_CONTINUE">Volgend Event →</button></div>`;
        }
        if (!can) return waitBox(ev.stage === 'exploded' ? '💥 BOEM! Kijk op het grote scherm!' : '💣 De Tijdbom!');
        if (ev.stage === 'ready') return `<div class="card"><button type="button" class="sk-btn sk-btn-CHAOS" data-sk-click="BOMB_START">💣 START DE TIJDBOM!</button></div>`;
        if (ev.stage === 'ticking') return `<div class="card"><button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="BOMB_FORCE">💥 Laat direct ontploffen</button></div>`;
        return `<div class="card"><p style="text-align:center; font-weight:700; margin-bottom:12px;">Wie had de bom?</p>${renderPlayerGrid(state.players, { selectedIds: ev.draftTargetId ? [ev.draftTargetId] : [], onClickAttr: 'SELECT_TARGET_EVENT' })}<button type="button" class="sk-btn sk-btn-CHAOS" style="margin-top:14px;" data-sk-click="CONFIRM_TARGET_EVENT" ${!ev.draftTargetId ? 'disabled' : ''}>✅ Bevestig slachtoffer</button></div>`;
      }

      if (ev.key === 'FUCK_THE_DEALER') {
        const dealerCardBox = ev.secretCard && ev.stage !== 'resolved'
          ? `<div style="text-align:center; margin-bottom:12px;"><p style="font-size:0.85rem; color:#ea80fc; font-weight:700;">🔒 Jouw geheime Dealer-kaart: ${esc(ev.secretCard.label)}</p><div class="sk-card-wrap"><img src="${ev.secretCard.image}" class="sk-card-img" style="width:105px;" /></div></div>`
          : '';
        if (ev.stage === 'pick_challenger') {
          if (!can) return waitBox(`${mName} kiest een uitdager voor Fuck the Dealer...`);
          const others = state.players.filter((p) => p.id !== state.activeMonarch?.id);
          return `<div class="card">${dealerCardBox}<p style="text-align:center; font-weight:700; margin-bottom:12px;">Kies uitdager:</p>${renderPlayerGrid(others, { selectedIds: ev.draftChallengerId ? [ev.draftChallengerId] : [], onClickAttr: 'FTD_SELECT_CHALLENGER' })}<button type="button" class="sk-btn sk-btn-CHAOS" style="margin-top:14px;" data-sk-click="FTD_CONFIRM_CHALLENGER" ${!ev.draftChallengerId ? 'disabled' : ''}>✅ Bevestig uitdager</button></div>`;
        }
        if (ev.stage === 'resolved') {
          if (!can) return waitBox(esc(ev.calloutMain || 'Bekijk de uitslag op het grote scherm!'));
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${esc(ev.calloutMain)}</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="EVENT_CONTINUE">Volgend Event →</button></div>`;
        }
        if (state.viewerPlayerId === ev.challengerId) {
          return `<div class="card"><p style="text-align:center; font-weight:700; margin-bottom:12px;">${ev.stage === 'guess_1' ? 'Poging 1 — Raad de kaart (raak = 5 slokken Dealer):' : `Gok 1 was ${esc(ev.firstGuessLabel)} • Tip: ${ev.hint}! Raad opnieuw:`}</p><div class="sk-rank-grid">${RANK_OPTIONS.map((r) => {
            const impossible = ev.stage === 'guess_2' && ev.firstGuess && (
              (ev.hint === 'HOGER' && r.v <= ev.firstGuess) ||
              (ev.hint === 'LAGER' && r.v >= ev.firstGuess)
            );
            return `<button type="button" class="sk-rank-btn" ${impossible ? 'disabled style="opacity:0.25; cursor:not-allowed;"' : `data-sk-click="FTD_GUESS" data-rank="${r.v}"`}>${r.l}</button>`;
          }).join('')}</div></div>`;
        }
        if (can && dealerCardBox) {
          return `<div class="card" style="text-align:center;">${dealerCardBox}<p style="color:var(--text-muted);">Wachten op de gok van de uitdager...</p></div>`;
        }
        return waitBox('Fuck the Dealer — kijk op het grote scherm!');
      }

      if (ev.key === 'HIGHER_LOWER_TRAIN') {
        if (ev.stage === 'resolved') {
          if (!can) return waitBox(esc(ev.calloutMain || 'Bekijk de uitslag op het grote scherm!'));
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${esc(ev.calloutMain)}</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="EVENT_CONTINUE">Volgend Event →</button></div>`;
        }
        const turnPid = ev.turnOrder[ev.turnIndex % ev.turnOrder.length];
        if (state.viewerPlayerId !== turnPid) {
          const turnPlayer = state.players.find((p) => p.id === turnPid);
          return waitBox(`🚂 ${esc(turnPlayer?.name || 'Speler')} is aan de beurt — kijk op het grote scherm!`);
        }
        return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">Huidige kaart: <strong>${esc(ev.currentCard?.label)}</strong> • Pot: ${ev.pot} slokken</p><div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;"><button type="button" class="sk-btn sk-btn-CHAOS" data-sk-click="HLT_GUESS" data-guess="HIGHER">⬆️ HOGER</button><button type="button" class="sk-btn sk-btn-CHAOS" data-sk-click="HLT_GUESS" data-guess="LOWER">⬇️ LAGER</button></div></div>`;
      }

      if (ev.key === 'DILEMMA') {
        if (ev.stage === 'ready') {
          if (!can) return waitBox(`${mName} start zo Het Dilemma...`);
          return `<div class="card" style="text-align:center;"><button type="button" class="sk-btn sk-btn-CHAOS" data-sk-click="DILEMMA_OPEN">⚖️ Start Het Dilemma</button></div>`;
        }
        if (ev.stage === 'counting') {
          return waitBox('⚖️ Alle stemmen zijn binnen! Kijk op het grote scherm...');
        }
        if (ev.stage === 'resolved') {
          const msg = ev.result?.calloutMain || 'Bekijk de uitslag op het grote scherm!';
          if (!can) return waitBox(esc(msg));
          return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${esc(msg)}</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="EVENT_CONTINUE">Volgend Event →</button></div>`;
        }
        if (!ev.myVote) {
          return `<div class="card" style="display:grid; grid-template-columns:1fr; gap:12px;"><p style="text-align:center; font-weight:700;">Maak jouw keuze:</p><button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="DILEMMA_VOTE" data-choice="A">🅰️ ${esc(ev.optionA || 'Optie A')}</button><button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="DILEMMA_VOTE" data-choice="B">🅱️ ${esc(ev.optionB || 'Optie B')}</button>${can ? `<button type="button" class="btn btn-secondary btn-sm" data-sk-click="DILEMMA_CLOSE">Stemming vroegtijdig sluiten</button>` : ''}</div>`;
        }
        if (can) {
          return `<div class="card" style="text-align:center;"><p style="color:var(--sk-gold); font-weight:700; margin-bottom:12px;">✅ Optie ${ev.myVote} gekozen (${ev.votedCount}/${state.players.length})</p><button type="button" class="btn btn-secondary" data-sk-click="DILEMMA_CLOSE">Stemming vroegtijdig sluiten</button></div>`;
        }
        return waitBox(`✅ Optie ${ev.myVote} gekozen! Kijk op het grote scherm...`);
      }
    }

    if (state.phase === 'event_summary') {
      if (!state.canControl) return waitBox('Bekijk de uitslag op het grote scherm!');
      return `<div class="card"><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="CONTINUE_SUMMARY">Volgend Event →</button></div>`;
    }

    if (state.phase === 'incident' && state.currentIncident) {
      const inc = state.currentIncident;
      if (inc.resolved) {
        if (!state.canControl) return waitBox(esc(inc.calloutMain || 'Bekijk de uitslag op het grote scherm!'));
        const contLabel = inc.type === 'STATE_DEBT' ? '✅ Slokken gedronken → Volgend Event' : 'Volgend Event →';
        return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">${esc(inc.calloutMain)}</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="INCIDENT_CONT">${contLabel}</button></div>`;
      }
      if (!state.canControl) return waitBox(`${mName} beslist over het incident...`);
      if (inc.type === 'BETRAYAL') {
        return `<div class="card" style="display:grid; grid-template-columns:1fr; gap:12px;"><button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="INCIDENT_CHOICE" data-choice="BETRAY">🗡️ VERRAAD (+3 slokken)</button><button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="INCIDENT_CHOICE" data-choice="LOYAL">🤝 BLIJF LOYAAL</button></div>`;
      }
      if (inc.type === 'STATE_DEBT') {
        const pUnit = inc.peopleSips === 1 ? 'slok' : 'slokken';
        const sUnit = inc.selfSips === 1 ? 'slok' : 'slokken';
        return `<div class="card" style="display:grid; grid-template-columns:1fr; gap:12px;"><button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="INCIDENT_CHOICE" data-choice="PEOPLE">💸 VOLK BETAALT (${inc.peopleSips} ${pUnit})</button><button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="INCIDENT_CHOICE" data-choice="SELF">💳 EIGEN ZAK (${inc.selfSips} ${sUnit})</button></div>`;
      }
      return `<div class="card" style="display:grid; grid-template-columns:1fr; gap:12px;"><button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="INCIDENT_CHOICE" data-choice="REVENGE">⚡ WRAAK (${inc.revengeBaseSips} slokken)</button><button type="button" class="sk-btn sk-btn-POLITICS" data-sk-click="INCIDENT_CHOICE" data-choice="MERCY">🕊️ GENADE</button></div>`;
    }

    if (state.phase === 'rebellion' && state.rebellionState) {
      const rb = state.rebellionState;
      if (!rb.rolled) {
        const isEligible = state.viewerPlayerId && rb.eligibleRebelIds.includes(state.viewerPlayerId);
        const isJoined = state.viewerPlayerId && rb.rebelIds.includes(state.viewerPlayerId);
        const viewerIsJudas = state.players.find((p) => p.id === state.viewerPlayerId)?.isJudas;
        const rebelPower = rb.rebelPower ?? rb.rebelIds.length;
        const probPct = Math.min(100, Math.round((rebelPower / Math.max(1, state.players.length)) * 100));
        if (isEligible && !isJoined) {
          return `<div class="card"><button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="REBEL_JOIN">${viewerIsJudas ? '🗡️🔥 OPRUIER: SLUIT AAN (+1 slok, telt 2×!)' : '🔥 SLUIT AAN ALS REBEL (+2 slokken)'}</button></div>`;
        }
        if (state.canControl) {
          return `<div class="card"><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="REBEL_ROLL">🎲 ROL DE REVOLUTIE (${probPct}%)</button></div>`;
        }
        return waitBox(isJoined ? '🔥 Jij rebelleert! Kijk op het grote scherm...' : 'Kansopstand bezig...');
      }
      if (state.canControl) {
        return `<div class="card"><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="REBEL_CONT">Verder →</button></div>`;
      }
      return waitBox('Bekijk de uitslag van de opstand op het grote scherm!');
    }

    if (state.phase === 'round_recap') {
      if (!state.canControl) return waitBox('Lees De Skinnamarink Courant op het grote scherm!');
      return `<div class="card"><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="FINISH_RECAP">👑 DRAAG DE TROON OVER</button></div>`;
    }

    if (state.phase === 'story_incident' && state.storyIncident) {
      const si = state.storyIncident;
      if (si.type === 'IN_LOVE') {
        if (!state.canControl) return waitBox('💘 Verliefd op het grote scherm!');
        return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">💘 ${esc(si.p1Name)} & ${esc(si.p2Name)} zijn verliefd geworden!</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="STORY_CONT">Verder →</button></div>`;
      }
      if (!state.canControl) return waitBox('🤮 Barferdie op het grote scherm!');
      return `<div class="card" style="text-align:center;"><p style="font-weight:700; margin-bottom:12px;">🤮 ${esc(si.barferName)} kotste over ${esc(si.victimName)} heen!</p><button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="STORY_CONT">Verder →</button></div>`;
    }

    if (state.phase === 'small_player_tax') {
      if (!state.canControl) return waitBox('Kleine Speler Belasting op het grote scherm!');
      return `<div class="card"><button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="ACCEPT_TAX">Belasting Betaald → Volgende Monarch</button></div>`;
    }

    if (state.phase === 'game_over') {
      const board = state.scoreboard || [];
      const myIdx = board.findIndex((p) => p.id === state.viewerPlayerId);
      const me = myIdx >= 0 ? board[myIdx] : null;
      const myAwards = (state.gameOverSummary?.awards || []).filter((a) => (a.winnerIds || []).includes(state.viewerPlayerId));
      const medal = myIdx === 0 ? '🥇' : myIdx === 1 ? '🥈' : myIdx === 2 ? '🥉' : `#${myIdx + 1}`;
      if (me) {
        return `
          <div class="card" style="text-align:center; margin:auto 0; display:flex; flex-direction:column; gap:12px;">
            <div style="font-size:2.6rem;">${myIdx === 0 ? '🏆' : medal}</div>
            <h3>${esc(me.avatar)} ${esc(me.name)} — Plek ${myIdx + 1} van ${board.length}</h3>
            <p class="mono" style="color:var(--sk-gold); font-weight:700;">🍺 ${me.received} op • ⚔️ ${me.given} uitgedeeld</p>
            ${
              myAwards.length > 0
                ? `<div style="display:flex; flex-direction:column; gap:8px; margin-top:4px;">
                     ${myAwards
                       .map((a) => `<div class="sk-award-tile ${esc(a.theme || 'gold')}" style="padding:10px 12px;"><div class="sk-award-kicker">${esc(a.icon)} ${esc(a.title)}</div><div class="sk-award-sub">${esc(a.sub)}</div></div>`)
                       .join('')}
                   </div>`
                : `<p style="color:var(--text-muted); font-size:0.9rem;">Bekijk alle Avond-awards op het grote scherm!</p>`
            }
          </div>`;
      }
    }

    return waitBox('🏆 Einde van het spel — bekijk de eindstand op het grote scherm!');
  }

  function renderPhoneStatusStrip(state) {
    const me = (state.players || []).find((p) => p.id === state.viewerPlayerId);
    if (!me) return '';

    const pills = [];
    if (me.isMonarch) {
      pills.push('<span class="sk-pill sk-pill-gold" style="font-size:0.72rem;">👑 Skinnamarink</span>');
    }
    if (me.isMonarch && state.isMonarchDoubleDamageActive) {
      pills.push('<span class="sk-pill sk-pill-jade" style="font-size:0.72rem;">🔥 HOOGMOED (2×)</span>');
    }
    if (me.isLoser) {
      pills.push('<span class="sk-pill sk-pill-red" style="font-size:0.72rem;">🎯 De Loser (2×)</span>');
    }
    if (me.isJudas) {
      pills.push('<span class="sk-pill sk-pill-judas" style="font-size:0.72rem;">🗡️ Judas</span>');
    }
    if (me.isBarferdie) {
      pills.push('<span class="sk-pill sk-pill-slime" style="font-size:0.72rem;">🤮 Barferdie (Loser-immuun)</span>');
    }
    if (state.alliances && state.alliances.length > 0) {
      state.alliances.forEach((a) => {
        if (a.initiatorId === me.id || a.receiverId === me.id) {
          const partnerName = a.initiatorId === me.id ? a.receiverName : a.initiatorName;
          if (a.isInLove) {
            pills.push(`<span class="sk-pill sk-pill-love" style="font-size:0.72rem;">💘 Verliefd op ${esc(partnerName)}</span>`);
          } else {
            pills.push(`<span class="sk-pill sk-pill-blue" style="font-size:0.72rem;">🤝 Bondgenoot: ${esc(partnerName)}</span>`);
          }
        }
      });
    }

    let loveAlertHtml = '';
    if (state.lastLoveShare && state.lastLoveShare.partnerId === me.id) {
      const ls = state.lastLoveShare;
      const unit = ls.sips === 1 ? 'slok' : 'slokken';
      loveAlertHtml = `
        <div class="sk-love-share-banner" style="margin-top:0;">
          💘 Liefdesband! Drink ${ls.sips} ${unit} mee met ${esc(ls.sourceName)}!${ls.isPartnerLoser ? ' (2× Loser!)' : ''}
        </div>`;
    } else if (state.phase === 'small_player_tax' && state.taxData && state.taxData.lovePartnerId === me.id) {
      const t = state.taxData;
      const unit = t.lovePartnerSips === 1 ? 'slok' : 'slokken';
      loveAlertHtml = `
        <div class="sk-love-share-banner" style="margin-top:0;">
          💘 Liefdesband! Drink ${t.lovePartnerSips} ${unit} mee met ${esc(t.lowestPlayerName)}!
        </div>`;
    }

    if (pills.length === 0 && !loveAlertHtml) return '';

    return `
      <div class="sk-phone-status-strip">
        ${
          pills.length > 0
            ? `<div class="sk-phone-status-bar">
                 <span style="font-weight:700; color:var(--text-muted);">${esc(me.avatar)} ${esc(me.name)}</span>
                 <div class="sk-phone-status-pills">${pills.join('')}</div>
               </div>`
            : ''
        }
        ${loveAlertHtml}
      </div>`;
  }

  function renderSkinnama(container, state, sendAction) {
    if (!container || !state) return;

    // Livingroom phone controller: minimal choice buttons + personal mini status strip!
    if (!state.isHost && state.screenMode === 'livingroom') {
      container.innerHTML = `<div class="sk-shell">${renderPhoneStatusStrip(state)}${renderLivingroomPhone(state)}</div>`;
      bindSkinnamaClicks(container, state, sendAction);
      return;
    }

    // If a suspense/reveal animation is active, keep the event banner pinned at top!
    const shellClass = state.isDisplayOnly ? 'sk-shell sk-tv' : 'sk-shell';
    if (state.revealState) {
      const hasEventHero = state.phase === 'event_active' && state.currentEvent;
      const revealStageClass = hasEventHero ? 'sk-stage sk-stage-active' : 'sk-stage';
      const heroHtml = hasEventHero ? renderEventHero(state.currentEvent) : '';
      container.innerHTML = `<div class="${shellClass}">${renderStatusBar(state)}<div class="${revealStageClass}">${heroHtml}${renderRevealOverlay(state)}</div></div>`;
      triggerRevealTransitions(container);
      return;
    }

    const displayOnly = Boolean(state.isDisplayOnly);
    let bodyHtml = '';

    // 1. THRONE INTRO (Comic Throne Room + Live Koninklijk Tafel-dossier)
    if (state.phase === 'throne_intro') {
      const m = state.activeMonarch;
      const d = state.throneDossier || {
        received: 0,
        given: 0,
        rank: 1,
        totalPlayers: state.players.length || 1,
        topDebtors: [],
        allyName: null
      };

      const drinksSub = d.received === 0
        ? 'Nog helemaal droog aan de bar!'
        : `Plek #${d.rank} van ${d.totalPlayers}`;

      const debtHtml = d.topDebtors && d.topDebtors.length > 0
        ? `<div class="sk-dossier-main sk-dossier-list">${d.topDebtors
            .map((debt) => `<div>${esc(debt.avatar)} ${esc(debt.name)} <span class="sk-dossier-amt">(${debt.totalDebt} slokken)</span></div>`)
            .join('')}</div>
           <div class="sk-dossier-sub">Wraak mogelijk tijdens jouw bewind!</div>`
        : `<div class="sk-dossier-main">Geen schulden</div>
           <div class="sk-dossier-sub">Schone lei — jij mag het eerste schot lossen!</div>`;

      const statusParts = [];
      if (state.currentLoserName) {
        statusParts.push(`<div>🎯 Loser: <strong>${esc(state.currentLoserName)}</strong> (2×)</div>`);
      }
      if (d.allyName) {
        statusParts.push(
          d.isAllyInLove
            ? `<div>💘 Verliefd op: <strong>${esc(d.allyName)}</strong></div>`
            : `<div>🤝 Bondgenoot: <strong>${esc(d.allyName)}</strong></div>`
        );
      } else if (state.alliances && state.alliances.length > 0) {
        statusParts.push(`<div>🤝 ${state.alliances.length} ${state.alliances.length === 1 ? 'alliantie' : 'allianties'} actief</div>`);
      }
      const statusHtml = statusParts.length > 0
        ? `<div class="sk-dossier-main sk-dossier-list">${statusParts.join('')}</div>
           <div class="sk-dossier-sub">Actuele politieke balans aan tafel</div>`
        : `<div class="sk-dossier-main">Alles ligt open</div>
           <div class="sk-dossier-sub">Nog geen Loser of bondjes — alles ligt open!</div>`;

      bodyHtml = `
        <div class="sk-throne-hero">
          <img src="/img/events/throne_bg.jpg" alt="" class="sk-throne-art-bg" onerror="this.style.display='none'" />
          <div class="sk-throne-hero-content">
            <div class="sk-pill sk-pill-gold sk-throne-kicker">👑 NIEUWE SKINNAMARINK • MONARCH ${state.monarchIndex + 1} / ${state.totalMonarchs}</div>
            <h2 class="sk-throne-name">${esc(m?.avatar)} ${esc(m?.name)}</h2>
            <div class="sk-reign-steps">
              <span class="sk-reign-step">1. Keuze</span>
              <span class="sk-reign-arrow">→</span>
              <span class="sk-reign-step">2. Minigame</span>
              <span class="sk-reign-arrow">→</span>
              <span class="sk-reign-step">3. Keuze</span>
              <span class="sk-reign-arrow">→</span>
              <span class="sk-reign-step">4. Finale</span>
            </div>
          </div>
        </div>
        <div class="card sk-throne-dossier-card">
          <div class="sk-dossier-grid">
            <div class="sk-dossier-tile gold">
              <div class="sk-dossier-label">🍺 Slokkenstand</div>
              <div class="sk-dossier-main">${d.received} ${d.received === 1 ? 'slok' : 'slokken'} op</div>
              <div class="sk-dossier-sub">${drinksSub}</div>
            </div>
            <div class="sk-dossier-tile red">
              <div class="sk-dossier-label">⚡ Openstaande Rekeningen</div>
              ${debtHtml}
            </div>
            <div class="sk-dossier-tile blue">
              <div class="sk-dossier-label">🏛️ Tafelstatus</div>
              ${statusHtml}
            </div>
          </div>
          <div class="sk-throne-action">
            ${
              state.canControl
                ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="ENTER_THRONE">👑 BETREED DE TROON</button>`
                : `<div class="sk-throne-wait-pill">👑 ${esc(m?.name)} — tik op je telefoon om de troon te bestijgen</div>`
            }
          </div>
        </div>`;
    }

    // 2. EVENT CHOICE (2 Contrasting Cards + Card-Deal Entrance + Opkijk-delay + Pixel-Exact Morph Transition)
    else if (state.phase === 'event_choice') {
      rpsDraftMove = null;
      const chosenKey = state.chosenDraftKey || null;
      const chosenOpt = chosenKey ? (state.draftOptions || []).find((o) => o.key === chosenKey) : null;
      const dealSig = `${state.monarchIndex}-${state.eventStep}-${(state.draftOptions || []).map((o) => o.key).join('|')}`;
      const isFreshDeal = !chosenKey && lastChoiceDealSig !== dealSig;
      if (!chosenKey) {
        lastChoiceDealSig = dealSig;
      }
      const headingClass = chosenKey ? 'sk-choice-heading-out' : isFreshDeal ? 'sk-choice-heading-in' : '';
      bodyHtml = `
        <div style="text-align:center;" class="${headingClass}">
          <h2 class="sk-choice-heading">${
            chosenOpt
              ? `👑 ${esc(state.activeMonarch?.name)} kiest: ${esc(chosenOpt.title)}!`
              : state.canControl
                ? 'Kies jouw volgende zet'
                : `${esc(state.activeMonarch?.name)} maakt een keuze...`
          }</h2>
        </div>
        <div class="sk-draft-grid">
          ${state.draftOptions
            .map((opt, idx) => {
              const isChosen = chosenKey && opt.key === chosenKey;
              const isDismissed = chosenKey && opt.key !== chosenKey;
              const dealClass = isFreshDeal ? (idx === 0 ? 'sk-draft-deal-left' : 'sk-draft-deal-right') : '';
              const morphClass = isChosen ? 'sk-draft-morph-chosen' : isDismissed ? 'sk-draft-dismissed' : `sk-draft-awaiting ${dealClass}`;
              const artUrl = EVENT_ART[opt.key];
              const artClass = artUrl ? 'sk-draft-illustrated' : '';
              const inner = `
                ${artUrl ? `<img src="${artUrl}" alt="${esc(opt.title)}" class="sk-draft-art-bg" />` : ''}
                <div class="sk-draft-top">
                  ${artUrl ? '<span></span>' : renderCategoryEmblem(opt.category, 'sk-draft-emblem', opt.icon)}
                  <span class="sk-subbadge ${isChosen ? 'sk-pill-gold' : opt.special ? 'sk-subbadge-special' : ''}">${isChosen ? '✅ GEKOZEN!' : esc(opt.badge)}</span>
                </div>
                <div>
                  <h3 style="font-size:1.4rem; margin-bottom:6px; text-shadow:0 2px 10px rgba(0,0,0,0.65);">${esc(opt.title)}</h3>
                  <p style="font-size:0.92rem; opacity:0.95; text-shadow:0 2px 8px rgba(0,0,0,0.65);">${esc(opt.summary)}</p>
                </div>`;
              if (displayOnly || !state.canControl || chosenKey) {
                return `<div class="sk-draft-card sk-draft-${opt.category} ${artClass} ${morphClass}" ${isChosen ? 'data-morph-to-banner="1"' : ''} style="cursor:default;">${inner}</div>`;
              }
              return `<button type="button" class="sk-draft-card sk-draft-${opt.category} ${artClass} ${morphClass}" data-sk-click="PICK_DRAFT" data-key="${esc(opt.key)}">${inner}</button>`;
            })
            .join('')}
        </div>
        ${state.canControl && !chosenKey ? '<p style="text-align:center; color:var(--text-muted); font-size:0.9rem;">Tik op een kaart om een keuze te maken</p>' : ''}`;
    }

    // 3. ACTIVE EVENT
    else if (state.phase === 'event_active') {
      const eventSig = `${state.monarchIndex}-${state.eventStep}-${state.currentEvent?.key}`;
      const isFreshEnter = lastEnteredEventSig !== eventSig;
      lastEnteredEventSig = eventSig;
      bodyHtml = renderActiveEvent(state);
      if (isFreshEnter) {
        bodyHtml = `<div class="sk-stage-enter-body">${bodyHtml}</div>`;
      }
    }

    // 4. EVENT SUMMARY
    else if (state.phase === 'event_summary' && state.lastSummary) {
      const s = state.lastSummary;
      let voteBarsHtml = '';
      if (s.voteResult) {
        const vr = s.voteResult;
        const leftBarClass = vr.category === 'CHAOS' ? 'chaos' : 'left';
        const rightBarClass = vr.category === 'CHAOS' ? 'chaos' : 'right';
        voteBarsHtml = `
          <div class="sk-vote-bars" style="margin-bottom:18px;">
            <div>
              <div style="display:flex; justify-content:space-between; font-weight:700;">
                <span>${esc(vr.leftLabel)}</span>
                <span class="mono">${vr.leftCount} (${vr.leftPct}%)</span>
              </div>
              <div class="sk-vote-bar-track">
                <div class="sk-vote-bar-fill ${leftBarClass}" data-animate-width="${vr.leftPct}"></div>
              </div>
            </div>
            <div>
              <div style="display:flex; justify-content:space-between; font-weight:700;">
                <span>${esc(vr.rightLabel)}</span>
                <span class="mono">${vr.rightCount} (${vr.rightPct}%)</span>
              </div>
              <div class="sk-vote-bar-track">
                <div class="sk-vote-bar-fill ${rightBarClass}" data-animate-width="${vr.rightPct}"></div>
              </div>
            </div>
          </div>`;
      }
      bodyHtml = `
        <div class="sk-hero sk-hero-${s.category || 'GENERAL'}">
          <h2>${esc(s.title)}</h2>
          <p style="font-size:1.25rem; font-weight:800; margin-top:8px;">${esc(s.headline)}</p>
        </div>
        <div class="card" style="text-align:center;">
          ${s.card ? `<div class="sk-card-wrap"><img src="${s.card.image}" class="sk-card-img" /></div>` : ''}
          ${voteBarsHtml}
          <p style="color:var(--text-muted); margin-bottom:18px;">${esc(s.detail)}</p>
          ${
            state.canControl
              ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="CONTINUE_SUMMARY">Volgend Event →</button>`
              : `<p style="color:var(--text-muted);">Wachten op ${esc(state.activeMonarch?.name)}...</p>`
          }
        </div>`;
    }

    // 5. INCIDENT (Payback / Betrayal / Staatsschuld — Comic Banner + 2 Contrasting Choice Cards)
    else if (state.phase === 'incident' && state.currentIncident) {
      const inc = state.currentIncident;
      const incSig = `INC-${state.monarchIndex}-${state.eventStep}-${inc.type}-${inc.targetId || inc.monarchId || 'SD'}`;
      const enterClass = lastPlotEnterSig !== incSig ? 'sk-screen-enter' : '';
      lastPlotEnterSig = incSig;

      const isBetrayal = inc.type === 'BETRAYAL';
      const isStateDebt = inc.type === 'STATE_DEBT';
      const mNameInc = inc.monarchName || state.activeMonarch?.name || 'De Skinnamarink';
      const pUnit = inc.peopleSips === 1 ? 'slok' : 'slokken';
      const sUnit = inc.selfSips === 1 ? 'slok' : 'slokken';

      const bannerArt = isBetrayal
        ? '/img/events/event_blood_deal.jpg'
        : isStateDebt
          ? '/img/events/event_state_debt.jpg'
          : '/img/events/event_payback.jpg';
      const bannerFallback = isStateDebt ? ` onerror="this.onerror=null;this.src='/img/events/event_all_or_nothing.jpg'"` : '';
      const bannerKicker = isBetrayal
        ? '💔 ONVERWACHT INCIDENT'
        : isStateDebt
          ? '💸 ONVERWACHT INCIDENT'
          : '⚡ ONVERWACHT INCIDENT';
      const bannerTitle = isBetrayal ? 'Vertrouwensbreuk' : isStateDebt ? 'Staatsschuld' : 'Openstaande Rekening';
      const bannerSub = isBetrayal
        ? `Je hebt een heilige alliantie met ${inc.targetName}. Blijf je loyaal of pleeg je verraad?`
        : isStateDebt
          ? `${mNameInc} is te vaak naar de stripclub geweest en heeft een flinke staatsschuld opgebouwd!`
          : `${inc.targetName} heeft jou eerder ${inc.totalDebt} slokken aangesmeerd. Tijd voor wraak of genade?`;

      const leftOpt = isBetrayal
        ? {
            choice: 'BETRAY',
            badge: 'VERRAAD',
            title: '🗡️ Pleeg Verraad',
            desc: `Verscheur het bondgenootschap! ${inc.targetName} drinkt direct 3 strafslokken — maar jij wordt De Judas.`
          }
        : isStateDebt
          ? {
              choice: 'PEOPLE',
              badge: 'OP HET VOLK',
              title: `💸 Laat het Volk betalen (${inc.peopleSips} ${pUnit})`,
              desc: `Iedereen behalve ${mNameInc} drinkt ${inc.peopleSips} ${pUnit} om de schatkist weer te vullen.`
            }
          : {
              choice: 'REVENGE',
              badge: 'AFREKENING',
              title: `⚡ Neem Wraak (${inc.revengeBaseSips} slokken)`,
              desc: `Laat ${inc.targetName} direct ${inc.revengeBaseSips} strafslokken drinken en vereffen de openstaande schuld.`
            };

      const rightOpt = isBetrayal
        ? {
            choice: 'LOYAL',
            badge: 'LOYAAL',
            title: '🤝 Blijf Loyaal',
            desc: `Het vredesverdrag met ${inc.targetName} blijft heilig en jullie beschermen elkaar.`
          }
        : isStateDebt
          ? {
              choice: 'SELF',
              badge: 'EIGEN ZAK',
              title: `💳 Uit eigen zak betalen (${inc.selfSips} ${sUnit})`,
              desc: `${mNameInc} lost de staatsschuld zelf in en drinkt ${inc.selfSips} ${sUnit}. De rest van de tafel blijft droog!`
            }
          : {
              choice: 'MERCY',
              badge: 'GENADE',
              title: '🕊️ Toon Genade',
              desc: `Scheld de openstaande rekening van ${inc.totalDebt} slokken kwijt en spaar ${inc.targetName}.`
            };

      const renderIncidentCard = (opt, category) => {
        const isResolved = Boolean(inc.resolved);
        const isPicked = isResolved && inc.chosen === opt.choice;
        const isDimmed = isResolved && inc.chosen !== opt.choice;
        const stateClass = isPicked ? 'sk-incident-picked' : isDimmed ? 'sk-incident-dimmed' : 'sk-draft-awaiting';
        const badgeHtml = isPicked
          ? '<span class="sk-subbadge sk-pill-gold">✅ GEKOZEN!</span>'
          : `<span class="sk-subbadge">${esc(opt.badge)}</span>`;
        const inner = `
          <div class="sk-draft-top">
            <span></span>
            ${badgeHtml}
          </div>
          <div>
            <h3 style="font-size:1.5rem; margin-bottom:8px;">${esc(opt.title)}</h3>
            <p style="font-size:0.95rem; opacity:0.92; line-height:1.4;">${esc(opt.desc)}</p>
          </div>`;
        if (!isResolved && state.canControl && !displayOnly) {
          return `<button type="button" class="sk-draft-card sk-draft-${category} ${stateClass}" data-sk-click="INCIDENT_CHOICE" data-choice="${opt.choice}">${inner}</button>`;
        }
        return `<div class="sk-draft-card sk-draft-${category} ${stateClass}" style="cursor:default;">${inner}</div>`;
      };

      const contBtnLabel = isStateDebt ? '✅ Slokken gedronken → Volgend Event' : 'Volgend Event →';

      bodyHtml = `
        <div class="sk-hero sk-hero-illustrated sk-hero-AGGRESSION ${enterClass}">
          <img src="${bannerArt}" alt="${esc(bannerTitle)}" class="sk-hero-art-bg"${bannerFallback} />
          <div class="sk-hero-copy">
            <div class="sk-pill sk-pill-gold sk-hero-kicker">${bannerKicker}</div>
            <h2>${esc(bannerTitle)}</h2>
            <p>${esc(bannerSub)}</p>
          </div>
        </div>
        <div class="card sk-rebrand-card ${enterClass}">
          <div class="sk-draft-grid">
            ${renderIncidentCard(leftOpt, 'AGGRESSION')}
            ${renderIncidentCard(rightOpt, 'POLITICS')}
          </div>
          ${
            inc.resolved
              ? `
                <div class="sk-inline-callout ${inc.calloutCategory === 'POLITICS' ? 'sk-callout-POLITICS' : ''}" style="margin-top:0;">
                  <div class="sk-inline-callout-main">${esc(inc.calloutMain)}</div>
                  <div class="sk-inline-callout-sub">${esc(inc.calloutSub)}</div>
                </div>
                ${renderLoveShareNotice(state)}
                <div class="sk-throne-action">
                  ${
                    state.canControl && !displayOnly
                      ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="INCIDENT_CONT">${contBtnLabel}</button>`
                      : `<div class="sk-throne-wait-pill">👑 ${esc(state.activeMonarch?.name)} gaat verder op de telefoon...</div>`
                  }
                </div>`
              : !state.canControl || displayOnly
                ? `<div class="sk-throne-action"><div class="sk-throne-wait-pill">👑 ${esc(state.activeMonarch?.name)} beslist op de telefoon...</div></div>`
                : ''
          }
        </div>`;
    }

    // 6. REACTIVE REBELLION (Comic Banner + Live Revolution Meter + Player Roster)
    else if (state.phase === 'rebellion' && state.rebellionState) {
      const rb = state.rebellionState;
      const rebSig = `REB-${state.monarchIndex}-${state.eventStep}`;
      const enterClass = lastPlotEnterSig !== rebSig ? 'sk-screen-enter' : '';
      lastPlotEnterSig = rebSig;
      const isEligible = state.viewerPlayerId && rb.eligibleRebelIds.includes(state.viewerPlayerId);
      const isJoined = state.viewerPlayerId && rb.rebelIds.includes(state.viewerPlayerId);
      const isAlly = state.viewerPlayerId && state.viewerPlayerId === rb.allyId;
      const totalPlayers = Math.max(1, state.players.length);
      const rebelPower = rb.rebelPower ?? rb.rebelIds.length;
      const probPct = Math.min(100, Math.round((rebelPower / totalPlayers) * 100));
      const viewerIsJudas = state.players.find((p) => p.id === state.viewerPlayerId)?.isJudas;
      const otherPlayers = state.players.filter((p) => p.id !== state.activeMonarch?.id);

      const heroHtml = `
        <div class="sk-hero sk-hero-illustrated sk-hero-AGGRESSION ${enterClass}">
          <img src="/img/events/event_elimination.jpg" alt="Kansopstand" class="sk-hero-art-bg" />
          <div class="sk-hero-copy">
            <div class="sk-pill sk-pill-gold sk-hero-kicker">🔥 REVOLUTIE AAN TAFEL</div>
            <h2>Kansopstand!</h2>
            <p>${esc(state.activeMonarch?.name)} deelde veel te veel slokken uit! Kom in opstand om de monarch direct af te zetten!</p>
          </div>
        </div>`;

      if (!rb.rolled) {
        bodyHtml = `
          ${heroHtml}
          <div class="card sk-rebrand-card ${enterClass}" style="text-align:center;">
            <div class="sk-rebel-meter-box">
              <div style="display:flex; align-items:center; justify-content:center; gap:12px; flex-wrap:wrap; margin-bottom:6px;">
                <span class="sk-rebel-meter-title">🔥 Revolutiekans: <strong>${probPct}%</strong></span>
                <span class="sk-pill sk-pill-red">${rb.rebelIds.length} / ${state.players.length} rebellen${rebelPower !== rb.rebelIds.length ? ` (kracht ${rebelPower})` : ''}</span>
              </div>
              <div class="sk-rebel-live-track">
                <div class="sk-rebel-live-fill" data-animate-width="${probPct}"></div>
              </div>
              <p class="sk-dossier-sub" style="margin-top:8px;">Aansluiten kost 2 inzet-slokken • Bondgenoten mogen niet rebelleren${state.judasNames && state.judasNames.length > 0 ? ' • 🗡️ Judas: 1 slok & telt 2×' : ''}</p>
            </div>

            <div class="sk-player-grid">
              ${otherPlayers
                .map((p) => {
                  const hasJoined = rb.rebelIds.includes(p.id);
                  const isMonarchAlly = p.id === rb.allyId;
                  const extraClass = hasJoined ? 'sk-player-picked' : isMonarchAlly ? 'sk-player-dimmed' : '';
                  const statusPill = hasJoined
                    ? (p.isJudas
                        ? '<span class="sk-pill sk-pill-judas" style="font-size:0.7rem;">🗡️🔥 REBEL (2×)</span>'
                        : '<span class="sk-pill sk-pill-red" style="font-size:0.7rem;">🔥 REBEL</span>')
                    : isMonarchAlly
                      ? '<span class="sk-pill sk-pill-blue" style="font-size:0.7rem;">🤝 Bondgenoot</span>'
                      : '<span class="sk-pill sk-pill-gold" style="font-size:0.7rem; opacity:0.8;">⏳ Twijfelt...</span>';
                  return `
                    <div class="sk-player-btn ${extraClass}" style="cursor:default;">
                      <span style="font-size:1.8rem;">${esc(p.avatar)}</span>
                      <span>${esc(p.name)}</span>
                      ${statusPill}
                    </div>`;
                })
                .join('')}
            </div>

            <div class="sk-throne-action" style="flex-direction:column; align-items:center; gap:12px;">
              ${
                !displayOnly
                  ? `
                    ${
                      isEligible && !isJoined
                        ? `<button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="REBEL_JOIN">${viewerIsJudas ? '🗡️🔥 OPRUIER: SLUIT AAN (+1 slok, telt 2×!)' : '🔥 SLUIT AAN ALS REBEL (+2 slokken)'}</button>`
                        : isJoined
                          ? `<p style="color:#ff8a80; font-weight:800;">🔥 Jij doet mee met de opstand!</p>`
                          : isAlly
                            ? `<p style="color:#82b1ff; font-weight:700;">🤝 Als bondgenoot mag je niet rebelleren.</p>`
                            : ''
                    }
                    ${state.canControl ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="REBEL_ROLL">🎲 ROL DE REVOLUTIE (${probPct}%)</button>` : ''}`
                  : `<div class="sk-throne-wait-pill">🔥 Sluit aan op je telefoon (+2 slokken) — ${esc(state.activeMonarch?.name)} rolt de revolutie!</div>`
              }
            </div>
          </div>`;
      } else {
        bodyHtml = `
          ${heroHtml}
          <div class="card sk-rebrand-card ${enterClass}" style="text-align:center;">
            <div class="sk-courant-stamp ${rb.success ? '' : 'blue'} sk-courant-stamp-slam">
              <span>${rb.success ? '💥 REVOLUTIE GESLAAGD!' : '🛡️ OPSTAND NEERGESLAGEN!'}</span>
            </div>
            <div class="sk-inline-callout ${rb.success ? '' : 'sk-callout-POLITICS'}" style="margin-top:0;">
              <div class="sk-inline-callout-main">
                ${rb.success ? `${esc(state.activeMonarch?.name)} wordt direct van de troon gestoten!` : `${esc(state.activeMonarch?.name)} blijft aan de macht!`}
              </div>
              <div class="sk-inline-callout-sub">
                ${rb.success ? `Revolutiekans was ${rb.chancePct}% — het volk heeft gewonnen!` : `Revolutiekans was ${rb.chancePct}% — de garde hield stand!`}
              </div>
            </div>
            <div class="sk-throne-action">
              ${
                state.canControl && !displayOnly
                  ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="REBEL_CONT">Verder →</button>`
                  : `<div class="sk-throne-wait-pill">👑 ${esc(state.activeMonarch?.name)} gaat verder op de telefoon</div>`
              }
            </div>
          </div>`;
      }
    }

    // 7. DE SKINNAMARINK COURANT (Round Recap — stamp stays in place, details slide in!)
    else if (state.phase === 'round_recap' && state.recapData) {
      const r = state.recapData;
      bodyHtml = `
        ${renderCourantMasthead(state)}
        <div class="card sk-courant-body">
          <div class="sk-courant-stamp">
            <span class="sk-courant-stamp-icon">${r.archetype.icon}</span>
            <span>${esc(r.archetype.title)}</span>
          </div>

          <div class="sk-courant-details-in">
            <p class="sk-courant-verdict">${esc(r.archetype.description)}</p>
            ${renderLoveShareNotice(state)}

            <div class="sk-courant-stats">
              <div class="sk-courant-stat gold">
                <div class="sk-courant-stat-label">🍺 Uitgedeeld</div>
                <div class="sk-courant-stat-val">${r.sipsGivenTotal}</div>
              </div>
              <div class="sk-courant-stat red">
                <div class="sk-courant-stat-label">🥃 Zelf gedronken</div>
                <div class="sk-courant-stat-val">${r.sipsReceivedByMonarch}</div>
              </div>
              <div class="sk-courant-stat crimson">
                <div class="sk-courant-stat-label">⚔️ Aanval</div>
                <div class="sk-courant-stat-val">${r.categoryCounts.AGGRESSION}</div>
              </div>
              <div class="sk-courant-stat blue">
                <div class="sk-courant-stat-label">🤝 Politiek</div>
                <div class="sk-courant-stat-val">${r.categoryCounts.POLITICS}</div>
              </div>
            </div>

            <div class="sk-throne-action">
              ${
                state.canControl
                  ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="FINISH_RECAP">👑 DRAAG DE TROON OVER</button>`
                  : `<div class="sk-throne-wait-pill">👑 ${esc(r.monarchName)} — draag de troon over op je telefoon</div>`
              }
            </div>
          </div>
        </div>`;
    }

    // 8. SMALL PLAYER TAX (Interval-incident: Comic Banner + 2-Column Comparison + Penalty Callout)
    else if (state.phase === 'small_player_tax' && state.taxData) {
      const t = state.taxData;
      const taxSig = `TAX-${state.monarchIndex}-${t.lowestPlayerId}`;
      const enterClass = lastPlotEnterSig !== taxSig ? 'sk-screen-enter' : '';
      lastPlotEnterSig = taxSig;
      const lowestPlayer = state.players.find((p) => p.id === t.lowestPlayerId);
      const highestPlayer = state.players.find((p) => p.name === t.highestPlayerName);
      const lowestAvatar = lowestPlayer?.avatar || '🍺';
      const highestAvatar = highestPlayer?.avatar || '🏆';
      const diffSips = Math.max(0, t.highestDrinks - t.lowestDrinks);

      bodyHtml = `
        <div class="sk-hero sk-hero-illustrated sk-hero-AGGRESSION ${enterClass}">
          <img src="/img/events/event_distribute.jpg" alt="Kleine Speler Belasting" class="sk-hero-art-bg" />
          <div class="sk-hero-copy">
            <div class="sk-pill sk-pill-gold sk-hero-kicker">🍺 INTERVAL-INCIDENT • BELASTINGDIENST</div>
            <h2>Kleine Speler Belasting</h2>
            <p>Wie achterblijft aan de bar moet eerlijk bijbenen!</p>
          </div>
        </div>
        <div class="card sk-rebrand-card ${enterClass}" style="text-align:center;">
          <div class="sk-tax-compare">
            <div class="sk-dossier-tile red sk-tax-spotlight">
              <div class="sk-dossier-label">🏜️ Staat het droogst</div>
              <div class="sk-tax-avatar">${esc(lowestAvatar)}</div>
              <div class="sk-dossier-main">${esc(t.lowestPlayerName)}</div>
              <div class="sk-dossier-sub">${t.lowestDrinks} ${t.lowestDrinks === 1 ? 'slok' : 'slokken'} op</div>
            </div>
            <div class="sk-rps-vs">VS</div>
            <div class="sk-dossier-tile gold">
              <div class="sk-dossier-label">🏆 Koploper aan de bar</div>
              <div class="sk-tax-avatar">${esc(highestAvatar)}</div>
              <div class="sk-dossier-main">${esc(t.highestPlayerName)}</div>
              <div class="sk-dossier-sub">${t.highestDrinks} ${t.highestDrinks === 1 ? 'slok' : 'slokken'} op</div>
            </div>
          </div>

          <div class="sk-inline-callout" style="margin-top:0;">
            <div class="sk-inline-callout-main">🍺 ${esc(t.lowestPlayerName)} drinkt ${t.taxSips} inhaalslokken!</div>
            <div class="sk-inline-callout-sub">Verschil aan de bar: ${diffSips} ${diffSips === 1 ? 'slok' : 'slokken'} — proost op de inhaalslag!</div>
          </div>
          ${
            t.lovePartnerName
              ? `<div class="sk-love-share-banner">
                   💘 Liefdesband: ${esc(t.lovePartnerAvatar || '💘')} ${esc(t.lovePartnerName)} drinkt uit liefde ${t.lovePartnerSips} ${t.lovePartnerSips === 1 ? 'slok' : 'slokken'} mee!
                 </div>`
              : ''
          }

          <div class="sk-throne-action">
            ${
              state.canControl && !displayOnly
                ? `<button type="button" class="sk-btn sk-btn-AGGRESSION" data-sk-click="ACCEPT_TAX">✅ Belasting Betaald → Volgende Monarch</button>`
                : `<div class="sk-throne-wait-pill">👑 ${esc(state.activeMonarch?.name)} bevestigt de betaling op de telefoon</div>`
            }
          </div>
        </div>`;
    }

    // 8b. STORY INCIDENT (🤮 Barferdie & 💘 Verliefd)
    else if (state.phase === 'story_incident' && state.storyIncident) {
      const si = state.storyIncident;
      if (si.type === 'IN_LOVE') {
        const storySig = `STORY-${si.type}-${si.p1Id}-${si.p2Id}`;
        const enterClass = lastPlotEnterSig !== storySig ? 'sk-screen-enter' : '';
        lastPlotEnterSig = storySig;

        bodyHtml = `
          <div class="sk-hero sk-hero-illustrated sk-hero-IN_LOVE ${enterClass}">
            <img src="/img/events/event_in_love.jpg" alt="Verliefd" class="sk-hero-art-bg" onerror="this.style.display='none'" />
            <div class="sk-hero-copy">
              <div class="sk-pill sk-pill-love sk-hero-kicker">📖 VERHAAL-INCIDENT • VERLIEFD</div>
              <h2>💘 Verliefd!</h2>
              <p>${esc(si.reasonText)}</p>
            </div>
          </div>
          <div class="card sk-rebrand-card ${enterClass}" style="text-align:center;">
            <div class="sk-tax-compare">
              <div class="sk-dossier-tile love sk-tax-spotlight">
                <div class="sk-dossier-label">💘 Verliefd</div>
                <div class="sk-tax-avatar">${esc(si.p1Avatar)}</div>
                <div class="sk-dossier-main">${esc(si.p1Name)}</div>
                <div class="sk-dossier-sub">Deelt voortaan alles met ${esc(si.p2Name)}</div>
              </div>
              <div class="sk-rps-vs">💘</div>
              <div class="sk-dossier-tile love sk-tax-spotlight">
                <div class="sk-dossier-label">💘 Verliefd</div>
                <div class="sk-tax-avatar">${esc(si.p2Avatar)}</div>
                <div class="sk-dossier-main">${esc(si.p2Name)}</div>
                <div class="sk-dossier-sub">Deelt voortaan alles met ${esc(si.p1Name)}</div>
              </div>
            </div>

            <div class="sk-inline-callout sk-callout-LOVE" style="margin-top:0;">
              <div class="sk-inline-callout-main">💘 ${esc(si.p1Name)} & ${esc(si.p2Name)} delen vanaf nu lief, leed én alle slokken!</div>
              <div class="sk-inline-callout-sub">Alliantie+ actief: ze vallen elkaar niet aan, steunen elkaar, en als één van hen slokken krijgt drinkt de ander mee! (Loser 2× geldt alleen voor de Loser zelf.)</div>
            </div>

            <div class="sk-throne-action">
              ${
                state.canControl && !displayOnly
                  ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="STORY_CONT">Verder →</button>`
                  : `<div class="sk-throne-wait-pill">👑 ${esc(state.activeMonarch?.name)} gaat verder op de telefoon...</div>`
              }
            </div>
          </div>`;
      } else {
        const storySig = `STORY-${si.type}-${si.barferId}-${si.victimId}`;
        const enterClass = lastPlotEnterSig !== storySig ? 'sk-screen-enter' : '';
        lastPlotEnterSig = storySig;

        bodyHtml = `
          <div class="sk-hero sk-hero-illustrated sk-hero-BARFERDIE ${enterClass}">
            <img src="/img/events/event_barferdie.jpg" alt="Barferdie" class="sk-hero-art-bg" onerror="this.style.display='none'" />
            <div class="sk-hero-copy">
              <div class="sk-pill sk-pill-slime sk-hero-kicker">📖 VERHAAL-INCIDENT • BARFERDIE</div>
              <h2>🤮 Barferdie!</h2>
              <p>${esc(si.barferName)} kon de ${si.extraLoserSips} extra Loser-slokken niet meer binnenhouden!</p>
            </div>
          </div>
          <div class="card sk-rebrand-card ${enterClass}" style="text-align:center;">
            <div class="sk-tax-compare">
              <div class="sk-dossier-tile slime">
                <div class="sk-dossier-label">🤮 Nieuwe status</div>
                <div class="sk-tax-avatar">${esc(si.barferAvatar)}</div>
                <div class="sk-dossier-main">${esc(si.barferName)}</div>
                <div class="sk-dossier-sub">Draagt nu status Barferdie — voortaan immuun voor De Loser!</div>
              </div>
              <div class="sk-rps-vs">🤮 →</div>
              <div class="sk-dossier-tile red sk-tax-spotlight">
                <div class="sk-dossier-label">🎯 Nieuwe Loser (2×)</div>
                <div class="sk-tax-avatar">${esc(si.victimAvatar)}</div>
                <div class="sk-dossier-main">${esc(si.victimName)}</div>
                <div class="sk-dossier-sub">Ondergekotst! Draagt nu de Loser-status!</div>
              </div>
            </div>

            <div class="sk-inline-callout sk-callout-SLIME" style="margin-top:0;">
              <div class="sk-inline-callout-main">🤮 ${esc(si.barferName)} kotste over ${esc(si.victimName)} heen!</div>
              <div class="sk-inline-callout-sub">${esc(si.victimName)} is vanaf nu De Loser (2×) en ${esc(si.barferName)} is als Barferdie voortaan immuun voor De Loser!</div>
            </div>

            <div class="sk-throne-action">
              ${
                state.canControl && !displayOnly
                  ? `<button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="STORY_CONT">Verder →</button>`
                  : `<div class="sk-throne-wait-pill">👑 ${esc(state.activeMonarch?.name)} gaat verder op de telefoon...</div>`
              }
            </div>
          </div>`;
      }
    }

    // 9. GAME OVER (Koninklijk Eindgala: 2-koloms Avond-awards + Eindstand op 16:9!)
    else if (state.phase === 'game_over') {
      const summary = state.gameOverSummary || { awards: [], totalSipsDrunk: 0, roundsPlayed: 0 };
      const board = state.scoreboard || [];
      const medals = ['🥇', '🥈', '🥉'];

      bodyHtml = `
        <div class="sk-hero sk-hero-illustrated sk-hero-GAME_OVER sk-screen-enter">
          <img src="/img/events/throne_bg.jpg" alt="" class="sk-hero-art-bg" onerror="this.style.display='none'" />
          <div class="sk-hero-copy">
            <div class="sk-pill sk-pill-gold sk-hero-kicker">🏆 KONINKLIJK EINDGALA • ${summary.totalSipsDrunk} SLOKKEN TOTAAL</div>
            <h2>🏆 Einde van het Koninkrijk!</h2>
            <p>Iedereen heeft geregeerd — tijd voor de officiële Avond-awards en de eindstand aan de bar.</p>
          </div>
        </div>
        <div class="card sk-rebrand-card sk-gameover-card sk-screen-enter">
          <div class="sk-gameover-grid">
            <div class="sk-gameover-col">
              <div class="sk-gameover-col-title">🏅 Avond-awards</div>
              <div class="sk-awards-grid">
                ${(summary.awards || [])
                  .map(
                    (a) => `
                    <div class="sk-award-tile ${esc(a.theme || 'gold')}">
                      <div class="sk-award-kicker">${esc(a.icon)} ${esc(a.title)}</div>
                      <div class="sk-award-avatar">${esc(a.winnerAvatar)}</div>
                      <div class="sk-award-winner">${esc(a.winnerName)}</div>
                      <div class="sk-award-sub">${esc(a.sub)}</div>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="sk-gameover-col">
              <div class="sk-gameover-col-title">🍺 Eindstand aan de Bar</div>
              <div class="sk-gameover-board">
                ${board
                  .map((p, idx) => {
                    const rankLabel = medals[idx] || `#${idx + 1}`;
                    return `
                      <div class="sk-gameover-row ${idx === 0 ? 'top-1' : ''}">
                        <div class="sk-gameover-row-left">
                          <span class="sk-gameover-medal">${rankLabel}</span>
                          <span>${esc(p.avatar)} <strong>${esc(p.name)}</strong></span>
                          ${p.isLoser ? '<span class="sk-pill sk-pill-red" style="font-size:0.65rem;">🎯</span>' : ''}
                          ${p.isBarferdie ? '<span class="sk-pill sk-pill-slime" style="font-size:0.65rem;">🤮</span>' : ''}
                          ${p.isInLove ? '<span class="sk-pill sk-pill-love" style="font-size:0.65rem;">💘</span>' : ''}
                          ${p.isJudas ? '<span class="sk-pill sk-pill-judas" style="font-size:0.65rem;">🗡️</span>' : ''}
                          ${p.isEliminated ? '<span class="sk-pill sk-pill-red" style="font-size:0.65rem;">💀</span>' : ''}
                        </div>
                        <div class="mono sk-gameover-sips"><strong>${p.received}</strong> op • ${p.given} uit</div>
                      </div>`;
                  })
                  .join('')}
              </div>
            </div>
          </div>
          ${
            state.isHost
              ? `<div class="sk-throne-action" style="margin-top:0;">
                   <button type="button" class="sk-btn sk-btn-GENERAL" data-sk-click="REMATCH">🔄 Nog een potje met deze tafel</button>
                   <button type="button" class="btn btn-secondary" onclick="window.location.href='/'">🏠 Terug naar Spellendoos</button>
                 </div>`
              : ''
          }
        </div>`;
    }

    const stageClass = ['event_active', 'incident', 'rebellion', 'small_player_tax', 'story_incident', 'game_over'].includes(state.phase) ? 'sk-stage sk-stage-active' : 'sk-stage';
    container.innerHTML = `<div class="${shellClass}">${renderStatusBar(state)}<div class="${stageClass}">${bodyHtml}</div></div>`;
    triggerRevealTransitions(container);
    bindSkinnamaClicks(container, state, sendAction);
  }

  function bindSkinnamaClicks(container, state, sendAction) {
    container.querySelectorAll('[data-sk-click]').forEach((el) => {
      el.addEventListener('click', () => {
        const act = el.dataset.skClick;
        if (act === 'ENTER_THRONE') sendAction({ type: 'ENTER_THRONE' });
        else if (act === 'REMATCH') sendAction({ type: 'REMATCH' });
        else if (act === 'PICK_DRAFT') sendAction({ type: 'PICK_DRAFT', eventKey: el.dataset.key });
        else if (act === 'CONTINUE_SUMMARY') sendAction({ type: 'CONTINUE_SUMMARY' });
        else if (act === 'EVENT_CONTINUE') sendAction({ type: 'RESOLVE_EVENT', sub: 'CONTINUE' });
        else if (act === 'SELECT_TARGET_EVENT') sendAction({ type: 'RESOLVE_EVENT', sub: 'SELECT_TARGET', targetId: el.dataset.pid });
        else if (act === 'CONFIRM_TARGET_EVENT') sendAction({ type: 'RESOLVE_EVENT', sub: 'CONFIRM_TARGET' });
        else if (act === 'TARGET_EVENT') sendAction({ type: 'RESOLVE_EVENT', targetId: el.dataset.pid });
        else if (act === 'TOGGLE_RPS') {
          sendAction({ type: 'RESOLVE_EVENT', sub: 'TOGGLE_DUELIST', playerId: el.dataset.pid });
        } else if (act === 'CONFIRM_RPS') {
          rpsDraftMove = null;
          sendAction({ type: 'RESOLVE_EVENT', sub: 'CONFIRM_DUELISTS' });
        } else if (act === 'RPS_DRAFT_MOVE') {
          rpsDraftMove = el.dataset.move;
          renderSkinnama(container, state, sendAction);
        } else if (act === 'RPS_CONFIRM_MOVE') {
          if (!rpsDraftMove) return;
          const chosen = rpsDraftMove;
          rpsDraftMove = null;
          sendAction({ type: 'RESOLVE_EVENT', sub: 'PICK_MOVE', move: chosen });
        } else if (act === 'BD_SELECT_VICTIM') sendAction({ type: 'RESOLVE_EVENT', sub: 'SELECT_VICTIM', targetId: el.dataset.pid });
        else if (act === 'BD_CONFIRM_VICTIM') sendAction({ type: 'RESOLVE_EVENT', sub: 'CONFIRM_VICTIM' });
        else if (act === 'BD_VICTIM_DRANK') sendAction({ type: 'RESOLVE_EVENT', sub: 'CONFIRM_VICTIM_DRANK' });
        else if (act === 'BD_SELECT_REVENGE') sendAction({ type: 'RESOLVE_EVENT', sub: 'SELECT_REVENGE', targetId: el.dataset.pid });
        else if (act === 'BD_CONFIRM_REVENGE') sendAction({ type: 'RESOLVE_EVENT', sub: 'CONFIRM_REVENGE' });
        else if (act === 'BD_REVENGE_DRANK') sendAction({ type: 'RESOLVE_EVENT', sub: 'CONFIRM_REVENGE_DRANK' });
        else if (act === 'PAYBACK_TARGET') sendAction({ type: 'RESOLVE_EVENT', sub: 'SELECT_CONFIG', targetId: el.dataset.pid });
        else if (act === 'PAYBACK_MULT') sendAction({ type: 'RESOLVE_EVENT', sub: 'SELECT_CONFIG', multiplier: Number(el.dataset.mult) });
        else if (act === 'PAYBACK_CONFIRM') sendAction({ type: 'RESOLVE_EVENT', sub: 'CONFIRM_WRAAK' });
        else if (act === 'ELIM_WINNER') sendAction({ type: 'RESOLVE_EVENT', winner: el.dataset.winner });
        else if (act === 'MANDATE_OPEN') sendAction({ type: 'RESOLVE_EVENT', sub: 'OPEN_VOTE' });
        else if (act === 'MANDATE_VOTE') sendAction({ type: 'RESOLVE_EVENT', sub: 'VOTE', vote: el.dataset.vote });
        else if (act === 'MANDATE_CLOSE') sendAction({ type: 'RESOLVE_EVENT', sub: 'CLOSE_VOTE' });
        else if (act === 'AON_COLOR') sendAction({ type: 'RESOLVE_EVENT', sub: 'SET_CONFIG', color: el.dataset.color });
        else if (act === 'AON_STAKE') sendAction({ type: 'RESOLVE_EVENT', sub: 'SET_CONFIG', stake: Number(el.dataset.stake) });
        else if (act === 'AON_DRAW') sendAction({ type: 'RESOLVE_EVENT', sub: 'DRAW' });
        else if (act === 'AON_NEXT') sendAction({ type: 'RESOLVE_EVENT' });
        else if (act === 'BOMB_START') sendAction({ type: 'RESOLVE_EVENT', sub: 'START' });
        else if (act === 'BOMB_FORCE') sendAction({ type: 'RESOLVE_EVENT', sub: 'FORCE_EXPLODE' });
        else if (act === 'BOMB_LOSER') sendAction({ type: 'RESOLVE_EVENT', sub: 'PICK_LOSER', targetId: el.dataset.pid });
        else if (act === 'FTD_SELECT_CHALLENGER') sendAction({ type: 'RESOLVE_EVENT', sub: 'SELECT_CHALLENGER', targetId: el.dataset.pid });
        else if (act === 'FTD_CONFIRM_CHALLENGER') sendAction({ type: 'RESOLVE_EVENT', sub: 'CONFIRM_CHALLENGER' });
        else if (act === 'FTD_GUESS') sendAction({ type: 'RESOLVE_EVENT', rankValue: Number(el.dataset.rank) });
        else if (act === 'HLT_GUESS') sendAction({ type: 'RESOLVE_EVENT', guess: el.dataset.guess });
        else if (act === 'HLT_STOP') sendAction({ type: 'RESOLVE_EVENT', sub: 'STOP' });
        else if (act === 'DILEMMA_OPEN') sendAction({ type: 'RESOLVE_EVENT', sub: 'OPEN_VOTE' });
        else if (act === 'DILEMMA_VOTE') sendAction({ type: 'RESOLVE_EVENT', sub: 'VOTE', choice: el.dataset.choice });
        else if (act === 'DILEMMA_CLOSE') sendAction({ type: 'RESOLVE_EVENT', sub: 'CLOSE_VOTE' });
        else if (act === 'INCIDENT_CHOICE') sendAction({ type: 'RESOLVE_INCIDENT', choice: el.dataset.choice });
        else if (act === 'INCIDENT_CONT') sendAction({ type: 'INCIDENT_CONTINUE' });
        else if (act === 'STORY_CONT') sendAction({ type: 'STORY_CONTINUE' });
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
