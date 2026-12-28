const quizStore = require('./quizStore');

const SUITS = ['clubs', 'diamonds', 'hearts', 'spades'];
const RANKS = [
  { value: 2, label: '2', file: '_2' },
  { value: 3, label: '3', file: '_3' },
  { value: 4, label: '4', file: '_4' },
  { value: 5, label: '5', file: '_5' },
  { value: 6, label: '6', file: '_6' },
  { value: 7, label: '7', file: '_7' },
  { value: 8, label: '8', file: '_8' },
  { value: 9, label: '9', file: '_9' },
  { value: 10, label: '10', file: '_10' },
  { value: 11, label: 'Boer', file: 'jack' },
  { value: 12, label: 'Vrouw', file: 'queen' },
  { value: 13, label: 'Heer', file: 'king' },
  { value: 14, label: 'Aas', file: 'ace' }
];

function createCard(rankObj, suit) {
  const isRed = suit === 'hearts' || suit === 'diamonds';
  const suitSymbol = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }[suit];
  return {
    value: rankObj.value,
    label: `${rankObj.label} ${suitSymbol}`,
    rankLabel: rankObj.label,
    suit,
    color: isRed ? 'RED' : 'BLACK',
    image: `/img/cards/${rankObj.file}_of_${suit}.png`
  };
}

function drawRandomCard(forcedColor = null) {
  const rank = RANKS[Math.floor(Math.random() * RANKS.length)];
  const suits = forcedColor
    ? forcedColor === 'RED'
      ? ['hearts', 'diamonds']
      : ['clubs', 'spades']
    : SUITS;
  const suit = suits[Math.floor(Math.random() * suits.length)];
  return createCard(rank, suit);
}

const EVENT_CATALOG = {
  // AGGRESSION (Crimson Rood)
  DISTRIBUTE: {
    key: 'DISTRIBUTE',
    category: 'AGGRESSION',
    title: 'Slokken Uitdelen',
    badge: 'Slokken',
    icon: '🍺',
    summary: 'Deel direct slokken uit aan een gekozen medespeler.'
  },
  MOST_LIKELY: {
    key: 'MOST_LIKELY',
    category: 'AGGRESSION',
    title: 'Meest Waarschijnlijk',
    badge: 'Stelling',
    icon: '🧠',
    summary: 'Een pijnlijke stelling verschijnt. Jij wijst de schuldige aan!'
  },
  ROCK_PAPER_DRINK: {
    key: 'ROCK_PAPER_DRINK',
    category: 'AGGRESSION',
    title: 'Steen, Papier, Zat',
    badge: 'Duel',
    icon: '🖐️',
    summary: 'Laat twee spelers aan tafel duelleren. De verliezer drinkt!'
  },
  LOSER: {
    key: 'LOSER',
    category: 'AGGRESSION',
    title: 'De Loser Aanwijzen',
    badge: '2× Status',
    icon: '🎯',
    summary: 'Wijs De Loser aan: alle slokken waarbij diegene betrokken is tellen DUBBEL!'
  },
  PAYBACK: {
    key: 'PAYBACK',
    category: 'AGGRESSION',
    title: 'Wraak',
    badge: 'Wraak',
    icon: '⚡',
    summary: 'Eis vergelding (1× of 2×) van iemand die jou eerder slokken gaf!'
  },
  ELIMINATION: {
    key: 'ELIMINATION',
    category: 'AGGRESSION',
    title: 'Eliminatie',
    badge: 'Speciaal',
    special: true,
    icon: '👑',
    summary: 'Daag een toekomstige Skinnamarink uit. Winst = kroon afpakken (+4 slokken), verlies = zelf 5 slokken!'
  },

  // POLITICS (Cobalt Blauw)
  ALLIANCE: {
    key: 'ALLIANCE',
    category: 'POLITICS',
    title: 'Alliantie Sluiten',
    badge: 'Vredesverdrag',
    icon: '🤝',
    summary: 'Sluit een vredesverdrag met een toekomstige Skinnamarink: bescherming én loyaliteit.'
  },
  CURSE: {
    key: 'CURSE',
    category: 'POLITICS',
    title: 'Regel Opleggen',
    badge: 'Regel Opleggen',
    icon: '📜',
    summary: 'Leg een gedragsregel op aan 1 speler. Overtreding = direct 2 strafslokken!'
  },
  COWBOY: {
    key: 'COWBOY',
    category: 'POLITICS',
    title: 'Cowboy',
    badge: 'Groepsstem',
    icon: '🤠',
    summary: '3, 2, 1... PANG! Iedereen richt vingerpistolen op 2 spelers. Meeste pistolen drinkt!'
  },
  BLOOD_DEAL: {
    key: 'BLOOD_DEAL',
    category: 'POLITICS',
    title: 'De Bloeddeal',
    badge: 'Vergelding',
    icon: '🩸',
    summary: 'Dwing 1 speler tot inzet-slokken; daarna mag diegene 1.5× vergelding uitdelen!'
  },
  MANDATE_EXTENSION: {
    key: 'MANDATE_EXTENSION',
    category: 'POLITICS',
    title: 'Het Eeuwige Bewind',
    badge: 'Speciaal',
    special: true,
    icon: '⏳',
    summary: 'Anonieme stemming op alle telefoons: krijg een extra bonus-event aan de macht!'
  },

  // STRATEGY (Jade Groen - Exclusief Event 1)
  ALL_OR_NOTHING: {
    key: 'ALL_OR_NOTHING',
    category: 'STRATEGY',
    title: 'Alles of Niets',
    badge: 'Tactische Investering',
    icon: '🎴',
    summary: 'Gok op Rood of Zwart voor Status HOOGMOED (2× schade), of word direct afgezet!'
  },

  // CHAOS (Koninklijk Paars - Vast Groepsspel op Event 2)
  TIME_BOMB: {
    key: 'TIME_BOMB',
    category: 'CHAOS',
    title: 'De Tijdbom',
    badge: 'Minigame',
    icon: '💣',
    summary: 'Noem om de beurt een woord in de categorie. Wie de bom heeft bij ontploffing, drinkt!'
  },
  FUCK_THE_DEALER: {
    key: 'FUCK_THE_DEALER',
    category: 'CHAOS',
    title: 'Fuck the Dealer',
    badge: 'Minigame',
    icon: '🎴',
    summary: 'De Skinnamarink is Dealer met een geheime kaart. Uitdagers raden met hoger/lager tips!'
  },
  HIGHER_LOWER_TRAIN: {
    key: 'HIGHER_LOWER_TRAIN',
    category: 'CHAOS',
    title: 'Hoger / Lager Trein',
    badge: 'Minigame',
    icon: '🚂',
    summary: 'Raad om de beurt Hoger of Lager. Gelijk = +2 in de pot. Fout = pot opdrinken!'
  },
  DILEMMA: {
    key: 'DILEMMA',
    category: 'CHAOS',
    title: 'Het Dilemma',
    badge: 'Minigame',
    icon: '⚖️',
    summary: 'Iedereen kiest tegelijk op zijn eigen telefoon. De minderheid drinkt 2 slokken!'
  }
};

const GROUP_MINIGAMES = ['TIME_BOMB', 'FUCK_THE_DEALER', 'HIGHER_LOWER_TRAIN', 'DILEMMA'];

const INTENSITY_MOD = {
  light: -1,
  normal: 0,
  heavy: 1
};

class SkinnamaEngine {
  constructor({ players, screenMode = 'livingroom', randomOrder = true, intensity = 'normal', onStateChange }) {
    this.screenMode = screenMode === 'pub' ? 'pub' : 'livingroom';
    this.players = players.map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar || '🍺',
      isHostPlayer: Boolean(p.isHostPlayer),
      isBot: Boolean(p.isBot),
      socketId: p.socketId
    }));

    this.intensity = INTENSITY_MOD[intensity] !== undefined ? intensity : 'normal';
    this.onStateChange = onStateChange;

    // Order of Skinnamarinks (each player reigns once)
    const ids = this.players.map((p) => p.id);
    if (randomOrder) {
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
    }
    this.monarchOrder = ids;
    this.monarchIndex = 0;
    this.eliminatedMonarchIds = new Set();

    // Session state
    this.drinkHistory = [];
    this.settledDebtIndex = new Map(); // "giverId->receiverId" => index
    this.alliances = []; // [{ initiatorId, receiverId }]
    this.currentLoserId = null;
    this.activeMonarchId = null;
    this.isMonarchDoubleDamageActive = false;

    this.drinksReceived = new Map();
    this.loserDrinksReceived = new Map();
    this.drinksGiven = new Map();
    this.players.forEach((p) => {
      this.drinksReceived.set(p.id, 0);
      this.loserDrinksReceived.set(p.id, 0);
      this.drinksGiven.set(p.id, 0);
    });

    // Cooldowns & tracking
    this.cooldownHistory = []; // array of arrays (last 2 rounds of draftKeys)
    this.currentRoundDraftKeys = [];
    this.lastGroupMinigame = null;
    this.completedRoundsHistory = []; // [{ monarchName, archetype, sipsGiven }]

    // Current round state
    this.phase = 'throne_intro';
    this.chosenDraftKey = null;
    this.eventStep = 0; // 0, 1, 2, 3 (+4 if Mandate Extension won)
    this.maxEventsThisRound = 4;
    this.draftOptions = [];
    this.currentEvent = null;
    this.lastSummary = null;
    this.currentIncident = null;
    this.rebellionState = null;
    this.recapData = null;
    this.taxData = null;
    this.bombTimer = null;
    this.revealTimer = null;
    this.revealState = null;
    this.revealSeq = 0;

    this.roundStats = this.createFreshRoundStats();
    this.startMonarchTurn(0);
  }

  createFreshRoundStats() {
    return {
      sipsGivenTotal: 0,
      baseSipsGiven: 0,
      sipsReceivedByMonarch: 0,
      sipsGivenByTarget: new Map(),
      categoryCounts: { AGGRESSION: 0, POLITICS: 0, STRATEGY: 0, CHAOS: 0 },
      alliancesFormed: 0,
      alliancesBroken: 0,
      playedMinigame: false,
      eliminationRecord: null, // { challengerId, challengerName, monarchWon }
      incidentUsedThisRound: false,
      rebellionTriggeredThisRound: false,
      lastHitPlayerId: null,
      abortedEarly: false
    };
  }

  cleanup() {
    if (this.bombTimer) {
      clearTimeout(this.bombTimer);
      this.bombTimer = null;
    }
    if (this.revealTimer) {
      clearTimeout(this.revealTimer);
      this.revealTimer = null;
    }
    this.revealState = null;
  }

  scheduleReveal({ kind, suspenseTitle, suspenseSubtitle, payload, delayMs = 750, durationMs = 1500, onFinish }) {
    if (this.revealTimer) {
      clearTimeout(this.revealTimer);
      this.revealTimer = null;
    }
    const id = ++this.revealSeq;
    this.revealState = {
      id,
      kind,
      stage: 'suspense',
      suspenseTitle: suspenseTitle || 'Even geduld...',
      suspenseSubtitle: suspenseSubtitle || 'Kijk op het grote scherm!',
      payload
    };

    this.revealTimer = setTimeout(() => {
      if (!this.revealState || this.revealState.id !== id) return;
      if (durationMs <= 0) {
        this.revealTimer = null;
        this.revealState = null;
        if (onFinish) onFinish();
        if (this.onStateChange) this.onStateChange();
        return;
      }

      this.revealState = {
        ...this.revealState,
        stage: 'animating'
      };
      if (this.onStateChange) this.onStateChange();

      this.revealTimer = setTimeout(() => {
        if (!this.revealState || this.revealState.id !== id) return;
        this.revealTimer = null;
        this.revealState = null;
        if (onFinish) onFinish();
        if (this.onStateChange) this.onStateChange();
      }, durationMs);
    }, delayMs);
  }

  schedulePlotAlert({ alertType, suspenseTitle, suspenseSubtitle, badge, headline, sub }) {
    this.scheduleReveal({
      kind: 'PLOT_ALERT',
      suspenseTitle,
      suspenseSubtitle,
      payload: { alertType, badge, headline, sub },
      delayMs: 360,
      durationMs: 880
    });
  }

  getPlayer(id) {
    return this.players.find((p) => p.id === id) || null;
  }

  scaleSips(base) {
    return Math.max(1, base + (INTENSITY_MOD[this.intensity] || 0));
  }

  hasAlliance(p1, p2) {
    return this.alliances.some(
      (a) => (a.initiatorId === p1 && a.receiverId === p2) || (a.initiatorId === p2 && a.receiverId === p1)
    );
  }

  getActiveAllianceOf(playerId) {
    return this.alliances.find((a) => a.initiatorId === playerId || a.receiverId === playerId) || null;
  }

  getAllyIdOf(playerId) {
    const a = this.getActiveAllianceOf(playerId);
    if (!a) return null;
    return a.initiatorId === playerId ? a.receiverId : a.initiatorId;
  }

  isLoserMultiplierApplied(targetId, giverId = this.activeMonarchId) {
    if (!targetId || !this.currentLoserId) return false;
    return targetId === this.currentLoserId || (giverId && giverId === this.currentLoserId);
  }

  calculateEffectiveSips(targetId, baseSips, giverId = this.activeMonarchId) {
    if (!targetId || baseSips <= 0) return baseSips;
    let effective = baseSips;
    if (this.isLoserMultiplierApplied(targetId, giverId)) {
      effective *= 2;
    }
    const isFromMonarch = giverId && giverId === this.activeMonarchId && targetId !== this.activeMonarchId;
    if (isFromMonarch && this.isMonarchDoubleDamageActive) {
      effective *= 2;
    }
    return effective;
  }

  recordDrinks(giverId, receiverId, baseAmount, actionType, applyMultipliers = true) {
    const effective = applyMultipliers
      ? this.calculateEffectiveSips(receiverId, baseAmount, giverId)
      : baseAmount;

    const isLoserDouble = applyMultipliers && this.isLoserMultiplierApplied(receiverId, giverId);
    this.drinkHistory.push({
      giverId,
      receiverId,
      amount: effective,
      baseAmount,
      actionType,
      isLoserDouble,
      timestamp: Date.now()
    });

    if (this.drinksReceived.has(receiverId)) {
      this.drinksReceived.set(receiverId, this.drinksReceived.get(receiverId) + effective);
    }
    if (giverId && this.drinksGiven.has(giverId)) {
      this.drinksGiven.set(giverId, this.drinksGiven.get(giverId) + effective);
    }
    if (isLoserDouble && this.loserDrinksReceived.has(receiverId)) {
      this.loserDrinksReceived.set(receiverId, this.loserDrinksReceived.get(receiverId) + (effective - baseAmount));
    }

    // Track round stats
    if (giverId === this.activeMonarchId && receiverId !== this.activeMonarchId) {
      this.roundStats.sipsGivenTotal += effective;
      this.roundStats.baseSipsGiven += baseAmount;
      this.roundStats.sipsGivenByTarget.set(
        receiverId,
        (this.roundStats.sipsGivenByTarget.get(receiverId) || 0) + effective
      );
      this.roundStats.lastHitPlayerId = receiverId;
    }
    if (receiverId === this.activeMonarchId) {
      this.roundStats.sipsReceivedByMonarch += effective;
    }

    return effective;
  }

  settlePaybackDebt(giverId, receiverId) {
    this.settledDebtIndex.set(`${giverId}->${receiverId}`, this.drinkHistory.length);
  }

  getPaybackCandidates(monarchId) {
    const maxByGiver = new Map();
    this.drinkHistory.forEach((ev, idx) => {
      if (ev.receiverId !== monarchId || ev.amount <= 0 || !ev.giverId) return;
      if (ev.giverId === monarchId || this.hasAlliance(monarchId, ev.giverId)) return;
      const minIdx = this.settledDebtIndex.get(`${ev.giverId}->${monarchId}`) || 0;
      if (idx < minIdx) return;
      const cur = maxByGiver.get(ev.giverId) || 0;
      if (ev.amount > cur) maxByGiver.set(ev.giverId, ev.amount);
    });
    return Array.from(maxByGiver.entries()).map(([playerId, maxSip]) => {
      const p = this.getPlayer(playerId);
      return {
        playerId,
        name: p?.name || 'Speler',
        avatar: p?.avatar || '🍺',
        maxSip
      };
    });
  }

  getPaybackDebtCandidates(monarchId) {
    const totalByGiver = new Map();
    this.drinkHistory.forEach((ev, idx) => {
      if (ev.receiverId !== monarchId || ev.amount <= 0 || !ev.giverId) return;
      if (ev.giverId === monarchId || this.hasAlliance(monarchId, ev.giverId)) return;
      const minIdx = this.settledDebtIndex.get(`${ev.giverId}->${monarchId}`) || 0;
      if (idx < minIdx) return;
      totalByGiver.set(ev.giverId, (totalByGiver.get(ev.giverId) || 0) + ev.amount);
    });
    return Array.from(totalByGiver.entries())
      .filter(([, total]) => total >= 3)
      .map(([playerId, totalDebt]) => ({
        playerId,
        name: this.getPlayer(playerId)?.name || 'Speler',
        totalDebt
      }));
  }

  getFutureMonarchIds() {
    const future = [];
    for (let i = this.monarchIndex + 1; i < this.monarchOrder.length; i++) {
      const id = this.monarchOrder[i];
      if (!this.eliminatedMonarchIds.has(id)) {
        future.push(id);
      }
    }
    return future;
  }

  startMonarchTurn(startIdx) {
    let idx = startIdx;
    while (idx < this.monarchOrder.length && this.eliminatedMonarchIds.has(this.monarchOrder[idx])) {
      idx++;
    }

    if (idx >= this.monarchOrder.length) {
      this.phase = 'game_over';
      this.activeMonarchId = null;
      return;
    }

    this.monarchIndex = idx;
    this.activeMonarchId = this.monarchOrder[idx];
    this.isMonarchDoubleDamageActive = false;
    this.eventStep = 0;
    this.maxEventsThisRound = 4;
    this.currentRoundDraftKeys = [];
    this.roundStats = this.createFreshRoundStats();
    this.currentEvent = null;
    this.lastSummary = null;
    this.currentIncident = null;
    this.rebellionState = null;
    this.recapData = null;
    this.taxData = null;
    this.phase = 'throne_intro';
  }

  // ==========================================
  // DYNAMIC DRAFT ENGINE
  // ==========================================
  getRecentCooldownKeys() {
    const keys = new Set();
    for (const roundKeys of this.cooldownHistory.slice(-2)) {
      roundKeys.forEach((k) => keys.add(k));
    }
    this.currentRoundDraftKeys.forEach((k) => keys.add(k));
    return keys;
  }

  pickFromPool(pool, recentKeys) {
    const fresh = pool.filter((k) => !recentKeys.has(k));
    const source = fresh.length > 0 ? fresh : pool;
    return source[Math.floor(Math.random() * source.length)];
  }

  buildDraftForStep(step) {
    const recent = this.getRecentCooldownKeys();
    const futureMonarchs = this.getFutureMonarchIds();
    const paybackCandidates = this.getPaybackCandidates(this.activeMonarchId);
    const hasAnyAlliance = this.alliances.length > 0;

    // Aggression pool
    const aggPool = ['DISTRIBUTE', 'MOST_LIKELY', 'ROCK_PAPER_DRINK', 'LOSER'];
    if (paybackCandidates.length > 0) aggPool.push('PAYBACK');
    if (step === 3 && futureMonarchs.length >= 2) aggPool.push('ELIMINATION');

    // Politics pool
    const polPool = ['CURSE', 'COWBOY'];
    if (!hasAnyAlliance && futureMonarchs.length >= 1) polPool.push('ALLIANCE');
    if (step === 0 || step === 2) polPool.push('BLOOD_DEAL');
    if (step === 3) polPool.push('MANDATE_EXTENSION');

    // Event 1 (step 0): ~30% chance of exclusive STRATEGY (ALL_OR_NOTHING)
    if (step === 0 && Math.random() < 0.35) {
      const otherCat = Math.random() < 0.5 ? 'AGGRESSION' : 'POLITICS';
      const otherKey = this.pickFromPool(otherCat === 'AGGRESSION' ? aggPool : polPool, recent);
      return [EVENT_CATALOG.ALL_OR_NOTHING, EVENT_CATALOG[otherKey]];
    }

    // Event 4 (step 3): boost chance of signature finale cards
    let aggKey = this.pickFromPool(aggPool, recent);
    let polKey = this.pickFromPool(polPool, recent);
    if (step === 3 && futureMonarchs.length >= 2 && Math.random() < 0.5) {
      aggKey = 'ELIMINATION';
    }
    if (step === 3 && Math.random() < 0.5) {
      polKey = 'MANDATE_EXTENSION';
    }

    return [EVENT_CATALOG[aggKey], EVENT_CATALOG[polKey]];
  }

  startNextStep() {
    this.cleanup();
    this.currentEvent = null;
    this.lastSummary = null;
    this.currentIncident = null;
    this.rebellionState = null;

    if (this.eventStep >= this.maxEventsThisRound) {
      this.finishRoundToRecap();
      return;
    }

    // Event 2 (step 1) is ALWAYS a fixed group minigame (Chaos)
    if (this.eventStep === 1) {
      const candidates = GROUP_MINIGAMES.filter((m) => m !== this.lastGroupMinigame);
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      this.lastGroupMinigame = chosen;
      const meta = EVENT_CATALOG[chosen];
      this.scheduleReveal({
        kind: 'MINIGAME_INTRO',
        suspenseTitle: '🎲 GROEPS-MINIGAME!',
        suspenseSubtitle: 'Iedereen aan tafel doet mee — pak je telefoon erbij!',
        payload: {
          key: chosen,
          icon: meta.icon,
          title: meta.title,
          summary: meta.summary
        },
        delayMs: 420,
        durationMs: 880,
        onFinish: () => {
          this.launchEvent(chosen);
        }
      });
      return;
    }

    // Steps 0, 2, 3 (and bonus step 4) show the 2-card choice screen
    this.draftOptions = this.buildDraftForStep(this.eventStep);
    this.chosenDraftKey = null;
    this.phase = 'event_choice';
  }

  launchEvent(eventKey) {
    this.chosenDraftKey = null;
    const meta = EVENT_CATALOG[eventKey];
    if (!meta) return;

    this.currentRoundDraftKeys.push(eventKey);
    this.roundStats.categoryCounts[meta.category] = (this.roundStats.categoryCounts[meta.category] || 0) + 1;
    if (meta.category === 'CHAOS') {
      this.roundStats.playedMinigame = true;
    }

    this.phase = 'event_active';
    const base = { ...meta };

    switch (eventKey) {
      case 'DISTRIBUTE': {
        const sips = this.scaleSips(2 + Math.floor(Math.random() * 3)); // 2..4
        this.currentEvent = {
          ...base,
          baseSips: sips,
          stage: 'pick_target', // pick_target -> resolved
          draftTargetId: null,
          selectedTargetId: null,
          selectedTargetName: null,
          effectiveSips: null
        };
        break;
      }
      case 'MOST_LIKELY': {
        const prompt = quizStore.getRandomSkinnamaPrompt('MOST_LIKELY');
        this.currentEvent = {
          ...base,
          prompt: prompt?.text || 'Wie is het meest waarschijnlijk om vanavond als laatste naar huis te gaan?',
          baseSips: this.scaleSips(2),
          stage: 'pick_target',
          draftTargetId: null,
          selectedTargetId: null,
          calloutMain: null,
          calloutSub: null
        };
        break;
      }
      case 'ROCK_PAPER_DRINK': {
        this.currentEvent = {
          ...base,
          baseSips: this.scaleSips(3),
          stage: 'pick_duelists', // pick_duelists -> choosing -> resolved
          duelists: [],
          moves: {}, // playerId -> 'ROCK' | 'PAPER' | 'SCISSORS'
          result: null // { isTie, winnerId, loserId, moves, calloutMain, calloutSub }
        };
        break;
      }
      case 'LOSER': {
        this.currentEvent = {
          ...base,
          stage: 'pick_target',
          draftTargetId: null,
          selectedTargetId: null,
          calloutMain: null,
          calloutSub: null
        };
        break;
      }
      case 'PAYBACK': {
        const candidates = this.getPaybackCandidates(this.activeMonarchId);
        this.currentEvent = {
          ...base,
          candidates,
          stage: 'pick_target', // pick_target -> resolved
          draftTargetId: candidates[0]?.playerId || null,
          draftMultiplier: 1,
          selectedTargetId: null,
          calloutMain: null,
          calloutSub: null
        };
        break;
      }
      case 'ELIMINATION': {
        const prompt = quizStore.getRandomSkinnamaPrompt('ELIMINATION');
        this.currentEvent = {
          ...base,
          prompt: prompt?.text || 'Speel een Best-of-3 Steen, Papier, Schaar om de kroon!',
          eligibleTargetIds: this.getFutureMonarchIds(),
          stage: 'pick_target', // pick_target -> pick_winner -> resolved
          draftTargetId: null,
          targetId: null,
          monarchWon: null,
          calloutMain: null,
          calloutSub: null
        };
        break;
      }
      case 'ALLIANCE': {
        this.currentEvent = {
          ...base,
          eligibleTargetIds: this.getFutureMonarchIds(),
          stage: 'pick_target',
          draftTargetId: null,
          selectedTargetId: null,
          calloutMain: null,
          calloutSub: null
        };
        break;
      }
      case 'CURSE': {
        const prompt = quizStore.getRandomSkinnamaPrompt('CURSE');
        this.currentEvent = {
          ...base,
          prompt: prompt?.text || "Mag de woorden 'Ja' en 'Nee' niet meer gebruiken.",
          stage: 'pick_target',
          draftTargetId: null,
          selectedTargetId: null,
          calloutMain: null,
          calloutSub: null
        };
        break;
      }
      case 'COWBOY': {
        this.currentEvent = {
          ...base,
          baseSips: this.scaleSips(3),
          stage: 'pick_target',
          draftTargetId: null,
          selectedTargetId: null,
          calloutMain: null,
          calloutSub: null
        };
        break;
      }
      case 'BLOOD_DEAL': {
        const stake = this.scaleSips(2);
        this.currentEvent = {
          ...base,
          stakeSips: stake,
          revengeSips: Math.ceil(stake * 1.5),
          stage: 'pick_victim', // pick_victim -> victim_drinking -> pick_revenge -> revenge_drinking
          draftVictimId: null,
          victimId: null,
          paidSips: null,
          draftRevengeId: null,
          revengeTargetId: null,
          revengePaidSips: null
        };
        break;
      }
      case 'MANDATE_EXTENSION': {
        const allyId = this.getAllyIdOf(this.activeMonarchId);
        const voters = this.players.filter((p) => p.id !== this.activeMonarchId).map((p) => p.id);
        this.currentEvent = {
          ...base,
          allyId,
          eligibleVoterIds: voters,
          stage: 'ready', // ready -> voting -> counting (0.8s) -> resolved
          votes: { [this.activeMonarchId]: 'KEEP' }, // Monarch automatically votes KEEP
          result: null
        };
        break;
      }
      case 'ALL_OR_NOTHING': {
        this.currentEvent = {
          ...base,
          stage: 'setup', // setup -> result (with CARD_FLIP reveal between)
          draftColor: 'RED',
          draftStake: 0,
          winChanceLabel: '50%',
          chosenColor: null,
          stake: 0,
          drawnCard: null,
          won: null
        };
        break;
      }
      case 'TIME_BOMB': {
        const prompt = quizStore.getRandomSkinnamaPrompt('TIME_BOMB');
        this.currentEvent = {
          ...base,
          categoryWord: prompt?.text || 'Biermerken',
          baseSips: this.scaleSips(3),
          stage: 'ready', // ready -> ticking -> exploded -> resolved
          draftTargetId: null,
          selectedTargetId: null,
          calloutMain: null,
          calloutSub: null,
          startedAt: null
        };
        break;
      }
      case 'FUCK_THE_DEALER': {
        const secretCard = drawRandomCard();
        this.currentEvent = {
          ...base,
          secretCard,
          stage: 'pick_challenger', // pick_challenger -> guess_1 -> guess_2 -> resolved
          draftChallengerId: null,
          challengerId: null,
          firstGuess: null,
          firstGuessLabel: null,
          hint: null,
          secondGuess: null,
          secondGuessLabel: null,
          wonByChallenger: null,
          calloutMain: null,
          calloutSub: null
        };
        break;
      }
      case 'HIGHER_LOWER_TRAIN': {
        const firstCard = drawRandomCard();
        const others = this.players.filter((p) => p.id !== this.activeMonarchId);
        this.currentEvent = {
          ...base,
          stage: 'playing', // playing -> resolved
          cardHistory: [firstCard],
          currentCard: firstCard,
          pot: this.scaleSips(2),
          streak: 0,
          turnIndex: 0,
          turnOrder: [this.activeMonarchId, ...others.map((p) => p.id)],
          lastOutcome: null,
          calloutMain: null,
          calloutSub: null
        };
        break;
      }
      case 'DILEMMA': {
        const prompt = quizStore.getRandomSkinnamaPrompt('DILEMMA');
        this.currentEvent = {
          ...base,
          optionA: prompt?.text || 'Altijd hardop zeggen wat je denkt',
          optionB: prompt?.optionB || 'Nooit meer kunnen spreken',
          baseSips: this.scaleSips(2),
          stage: 'ready', // ready -> voting -> counting (0.8s) -> resolved
          votes: {}, // playerId -> 'A' | 'B'
          result: null
        };
        break;
      }
      default:
        break;
    }
  }

  completeEventWithSummary(summaryObj) {
    this.cleanup();
    this.lastSummary = summaryObj;
    this.phase = 'event_summary';
  }

  advanceAfterSummary() {
    this.eventStep += 1;

    // Check Reactive Rebellion (baseSipsGiven >= 8)
    if (
      this.eventStep < this.maxEventsThisRound &&
      !this.roundStats.rebellionTriggeredThisRound &&
      this.roundStats.baseSipsGiven >= 8
    ) {
      const allyId = this.getAllyIdOf(this.activeMonarchId);
      const eligibleRebels = this.players
        .filter((p) => p.id !== this.activeMonarchId && p.id !== allyId)
        .map((p) => p.id);

      if (eligibleRebels.length > 0) {
        this.roundStats.rebellionTriggeredThisRound = true;
        this.rebellionState = {
          allyId,
          eligibleRebelIds: eligibleRebels,
          rebelIds: [],
          rolled: false,
          success: null,
          chancePct: 0
        };
        this.phase = 'rebellion';
        this.schedulePlotAlert({
          alertType: 'REBELLION',
          suspenseTitle: '🔥 ALARM AAN TAFEL!',
          suspenseSubtitle: 'De tafel pikt dit schrikbewind niet langer...',
          badge: '🔥 KANSOPSTAND!',
          headline: 'DE TAFEL KOMT IN OPSTAND!',
          sub: `${this.getPlayer(this.activeMonarchId)?.name || 'De Monarch'} deelde te veel slokken uit!`
        });
        return;
      }
    }

    // Check Incident (max 1x per round after Event 1, 2 or 3)
    if (this.eventStep < this.maxEventsThisRound && !this.roundStats.incidentUsedThisRound) {
      // 1. Betrayal incident if last hit player is an active ally
      const lastHit = this.roundStats.lastHitPlayerId;
      if (lastHit && this.hasAlliance(this.activeMonarchId, lastHit)) {
        this.roundStats.incidentUsedThisRound = true;
        this.currentIncident = {
          type: 'BETRAYAL',
          targetId: lastHit,
          targetName: this.getPlayer(lastHit)?.name || 'Bondgenoot'
        };
        this.phase = 'incident';
        this.schedulePlotAlert({
          alertType: 'INCIDENT',
          suspenseTitle: '💔 ONVERWACHT INCIDENT!',
          suspenseSubtitle: 'Een heilig vredesverdrag staat op springen...',
          badge: '💔 VERTROUWENSBREUK!',
          headline: 'VERRAAD IN HET KONINKRIJK!',
          sub: `Alliantie met ${this.currentIncident.targetName} in gevaar!`
        });
        return;
      }

      // 2. Payback incident if someone owes monarch >= 3 unsettled sips
      const debtCandidates = this.getPaybackDebtCandidates(this.activeMonarchId);
      if (debtCandidates.length > 0) {
        const top = debtCandidates.sort((a, b) => b.totalDebt - a.totalDebt)[0];
        this.roundStats.incidentUsedThisRound = true;
        this.currentIncident = {
          type: 'PAYBACK',
          targetId: top.playerId,
          targetName: top.name,
          totalDebt: top.totalDebt,
          revengeBaseSips: Math.max(2, Math.ceil(top.totalDebt / 2))
        };
        this.phase = 'incident';
        this.schedulePlotAlert({
          alertType: 'INCIDENT',
          suspenseTitle: '⚡ ONVERWACHT INCIDENT!',
          suspenseSubtitle: 'Er staat nog een oude rekening open...',
          badge: '⚡ OPENSTAANDE REKENING!',
          headline: 'TIJD VOOR AFREKENING!',
          sub: `${this.currentIncident.targetName} smeerde jou eerder ${this.currentIncident.totalDebt} slokken aan!`
        });
        return;
      }
    }

    this.startNextStep();
  }

  // ==========================================
  // ARCHETYPE ENGINE (DE SKINNAMARINK COURANT)
  // ==========================================
  evaluateArchetype() {
    const s = this.roundStats;
    const totalGiven = s.sipsGivenTotal;

    // 1. TRAITOR
    if (s.alliancesBroken >= 1) {
      return {
        code: 'TRAITOR',
        icon: '🗡️',
        title: 'De Achterbakse Judas',
        description: 'Een heilig vredesverdrag werd zonder blikken of blozen verscheurd. Niemand vertrouwt deze monarch nog.'
      };
    }

    // 2. PACIFIST (<= 4 sips given -> penalty 2 motivation sips!)
    if (totalGiven <= 4) {
      const penalty = this.recordDrinks(null, this.activeMonarchId, 2, 'PACIFIST_PENALTY', false);
      return {
        code: 'PACIFIST',
        icon: '🍵',
        title: 'De Slappe Theemuts',
        description: `Slechts ${totalGiven} slokken uitgedeeld! Wegens slap wanbeleid drinkt de monarch direct ${penalty} motivatieslokken zelf!`,
        penaltySips: penalty
      };
    }

    // 3. GAMBLER
    if (s.playedMinigame && s.sipsReceivedByMonarch >= 4) {
      return {
        code: 'GAMBLER',
        icon: '🎲',
        title: 'De Kamikaze Gokker',
        description: 'Speelde vol overgave mee in de chaos, maar incasseerde zelf de hardste klappen aan de bar.'
      };
    }

    // 4. TYRANT
    if (totalGiven >= 10 && s.alliancesFormed === 0) {
      return {
        code: 'TYRANT',
        icon: '👑',
        title: 'De Meedogenloze Tiran',
        description: 'Geen bondgenoten, geen genade — een waar schrikbewind over de hele tafel.'
      };
    }

    // 5. CORRUPT (Zonnekoning: >= 6 sips, >= 65% on 1 victim)
    if (totalGiven >= 6) {
      for (const [targetId, amt] of s.sipsGivenByTarget.entries()) {
        if (amt / totalGiven >= 0.65) {
          const victimName = this.getPlayer(targetId)?.name || 'één slachtoffer';
          return {
            code: 'CORRUPT',
            icon: '🏛️',
            title: 'De Zonnekoning',
            description: `Had een persoonlijke vendetta tegen ${victimName} (${Math.round((amt / totalGiven) * 100)}% van alle slokken!).`
          };
        }
      }
    }

    // 6. WARLORD
    if (s.categoryCounts.AGGRESSION >= 3) {
      return {
        code: 'WARLORD',
        icon: '🩸',
        title: 'Bloeddorstige Krijgsheer',
        description: 'Koos driemaal voor de aanval. Diplomatie staat niet in dit woordenboek.'
      };
    }

    // 7. BUREAUCRAT
    if (s.categoryCounts.POLITICS >= 3) {
      return {
        code: 'BUREAUCRAT',
        icon: '📑',
        title: 'Papieren Tijger',
        description: 'Regels, verdragen en referendums — een rasechte kroegpoliticus.'
      };
    }

    // 8. STRATEGIST
    if (
      s.categoryCounts.STRATEGY >= 1 ||
      (s.categoryCounts.AGGRESSION >= 1 && s.categoryCounts.POLITICS >= 1 && totalGiven >= 7)
    ) {
      return {
        code: 'STRATEGIST',
        icon: '♟️',
        title: 'Meesterstrateeg',
        description: 'Een vlijmscherpe balans tussen keiharde aanvallen en slimme politieke zetten.'
      };
    }

    // 9. REGENT (Fallback)
    return {
      code: 'REGENT',
      icon: '⚖️',
      title: 'De Neutrale Regent',
      description: 'Een stabiel, degelijk bewind zonder al te gekke extremen.'
    };
  }

  finishRoundToRecap() {
    this.cleanup();
    this.cooldownHistory.push([...this.currentRoundDraftKeys]);
    if (this.cooldownHistory.length > 2) {
      this.cooldownHistory.shift();
    }

    const archetype = this.evaluateArchetype();
    const monarch = this.getPlayer(this.activeMonarchId);

    this.completedRoundsHistory.push({
      monarchId: this.activeMonarchId,
      monarchName: monarch?.name || 'Monarch',
      monarchAvatar: monarch?.avatar || '👑',
      archetype,
      sipsGiven: this.roundStats.sipsGivenTotal
    });

    this.recapData = {
      monarchName: monarch?.name || 'Monarch',
      monarchAvatar: monarch?.avatar || '👑',
      abortedEarly: this.roundStats.abortedEarly,
      eliminationRecord: this.roundStats.eliminationRecord,
      archetype,
      sipsGivenTotal: this.roundStats.sipsGivenTotal,
      sipsReceivedByMonarch: this.roundStats.sipsReceivedByMonarch,
      categoryCounts: { ...this.roundStats.categoryCounts },
      stamped: false
    };

    this.phase = 'round_recap';
    this.scheduleReveal({
      kind: 'COURANT_STAMP',
      suspenseTitle: '🗞️ De drukpersen draaien...',
      suspenseSubtitle: `Het oordeel over het bewind van ${monarch?.name || 'de Monarch'} wordt gedrukt!`,
      payload: {
        monarchName: monarch?.name || 'Monarch',
        archetype
      },
      delayMs: 800,
      durationMs: 1100,
      onFinish: () => {
        if (this.recapData) this.recapData.stamped = true;
      }
    });
  }

  checkSmallPlayerTaxOrNextMonarch() {
    // 50% chance of SmallPlayerTax between rounds if there is a next monarch
    const hasNext = this.getFutureMonarchIds().length > 0;
    if (hasNext && Math.random() < 0.5) {
      const sorted = this.players
        .map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, received: this.drinksReceived.get(p.id) || 0 }))
        .sort((a, b) => a.received - b.received);

      if (sorted.length >= 2) {
        const lowest = sorted[0];
        const highest = sorted[sorted.length - 1];
        const diff = highest.received - lowest.received;
        if (diff > 0) {
          const taxSips = Math.min(4, diff);
          this.taxData = {
            lowestPlayerId: lowest.id,
            lowestPlayerName: lowest.name,
            lowestDrinks: lowest.received,
            highestPlayerName: highest.name,
            highestDrinks: highest.received,
            taxSips
          };
          this.phase = 'small_player_tax';
          return;
        }
      }
    }

    this.startMonarchTurn(this.monarchIndex + 1);
  }

  // ==========================================
  // ACTION HANDLER
  // ==========================================
  canActAsMonarch(actor) {
    if (this.screenMode === 'livingroom') {
      return Boolean(actor.playerId && actor.playerId === this.activeMonarchId);
    }
    return Boolean(actor.isHost || actor.playerId === this.activeMonarchId);
  }

  handleAction(actor, action) {
    if (!action || !action.type) return { error: 'Ongeldige actie.' };
    // Ignore inputs while a suspense/reveal animation is playing
    if (this.revealState) return {};

    switch (action.type) {
      case 'ENTER_THRONE': {
        if (this.phase !== 'throne_intro' || !this.canActAsMonarch(actor)) return {};
        this.startNextStep();
        return { changed: true };
      }

      case 'PICK_DRAFT': {
        if (this.phase !== 'event_choice' || this.chosenDraftKey || !this.canActAsMonarch(actor)) return {};
        const valid = this.draftOptions.find((o) => o.key === action.eventKey);
        if (!valid) return {};
        this.chosenDraftKey = valid.key;
        if (this.revealTimer) {
          clearTimeout(this.revealTimer);
          this.revealTimer = null;
        }
        this.revealTimer = setTimeout(() => {
          this.revealTimer = null;
          if (this.phase !== 'event_choice') return;
          this.chosenDraftKey = null;
          this.launchEvent(valid.key);
          if (this.onStateChange) this.onStateChange();
        }, 1550);
        return { changed: true };
      }

      case 'CONTINUE_SUMMARY': {
        if (this.phase !== 'event_summary' || !this.canActAsMonarch(actor)) return {};
        this.advanceAfterSummary();
        return { changed: true };
      }

      case 'RESOLVE_EVENT': {
        if (this.phase !== 'event_active' || !this.currentEvent) return {};
        return this.handleEventAction(actor, action);
      }

      case 'RESOLVE_INCIDENT': {
        if (this.phase !== 'incident' || !this.currentIncident || !this.canActAsMonarch(actor)) return {};
        if (this.currentIncident.type === 'BETRAYAL') {
          if (action.choice === 'BETRAY') {
            this.alliances = this.alliances.filter(
              (a) => !((a.initiatorId === this.activeMonarchId && a.receiverId === this.currentIncident.targetId) ||
                       (a.initiatorId === this.currentIncident.targetId && a.receiverId === this.activeMonarchId))
            );
            this.roundStats.alliancesBroken += 1;
            const sips = this.recordDrinks(this.activeMonarchId, this.currentIncident.targetId, 3, 'BETRAYAL');
            this.completeEventWithSummary({
              category: 'AGGRESSION',
              title: '💔 Verraad!',
              headline: `${this.currentIncident.targetName} is verraden!`,
              detail: `De alliantie is verbroken. ${this.currentIncident.targetName} drinkt ${sips} strafslokken!`
            });
          } else {
            this.completeEventWithSummary({
              category: 'POLITICS',
              title: '🤝 Loyaal Gebleven',
              headline: 'Het vredesverdrag blijft intact.',
              detail: 'Geen extra strafslokken uitgedeeld.'
            });
          }
          return { changed: true };
        }

        if (this.currentIncident.type === 'PAYBACK') {
          if (action.choice === 'REVENGE') {
            const sips = this.recordDrinks(
              this.activeMonarchId,
              this.currentIncident.targetId,
              this.currentIncident.revengeBaseSips,
              'INCIDENT_PAYBACK'
            );
            this.settlePaybackDebt(this.currentIncident.targetId, this.activeMonarchId);
            this.completeEventWithSummary({
              category: 'AGGRESSION',
              title: '⚡ Rekening Vereffend!',
              headline: `${this.currentIncident.targetName} drinkt ${sips} wraakslokken!`,
              detail: 'De openstaande schuld is direct vereffend.'
            });
          } else {
            this.settlePaybackDebt(this.currentIncident.targetId, this.activeMonarchId);
            const others = this.players.filter((p) => p.id !== this.activeMonarchId);
            const lucky = others[Math.floor(Math.random() * others.length)];
            const sips = lucky ? this.recordDrinks(this.activeMonarchId, lucky.id, 1, 'MERCY_SIP') : 0;
            this.completeEventWithSummary({
              category: 'POLITICS',
              title: '🕊️ Genade Getoond',
              headline: `Schuld van ${this.currentIncident.targetName} kwijtgescholden!`,
              detail: lucky ? `${lucky.name} krijgt alsnog ${sips} genade-slok.` : ''
            });
          }
          return { changed: true };
        }
        return {};
      }

      case 'REBELLION_JOIN': {
        if (this.phase !== 'rebellion' || !this.rebellionState || this.rebellionState.rolled) return {};
        const pid = actor.playerId;
        if (!pid || !this.rebellionState.eligibleRebelIds.includes(pid)) return {};
        if (!this.rebellionState.rebelIds.includes(pid)) {
          this.rebellionState.rebelIds.push(pid);
          this.recordDrinks(null, pid, 2, 'REBELLION_STAKE', false);
        }
        return { changed: true };
      }

      case 'REBELLION_ROLL': {
        if (this.phase !== 'rebellion' || !this.rebellionState || this.rebellionState.rolled) return {};
        if (!this.canActAsMonarch(actor)) return {};
        const r = this.rebellionState.rebelIds.length;
        const n = this.players.length;
        const prob = r / n;
        const success = r > 0 && Math.random() < prob;
        const chancePct = Math.round(prob * 100);

        this.scheduleReveal({
          kind: 'REBELLION_ROLL',
          suspenseTitle: '🔥 De opstand barst los...',
          suspenseSubtitle: `${r} van de ${n} spelers rebelleren (${chancePct}% kans op succes)!`,
          payload: { chancePct, success, rebelCount: r, totalPlayers: n },
          delayMs: 800,
          durationMs: 1800,
          onFinish: () => {
            if (this.rebellionState) {
              this.rebellionState.rolled = true;
              this.rebellionState.chancePct = chancePct;
              this.rebellionState.success = success;
            }
          }
        });
        return { changed: true };
      }

      case 'REBELLION_CONTINUE': {
        if (this.phase !== 'rebellion' || !this.rebellionState || !this.rebellionState.rolled) return {};
        if (!this.canActAsMonarch(actor)) return {};
        if (this.rebellionState.success) {
          this.roundStats.abortedEarly = true;
          this.finishRoundToRecap();
        } else {
          this.startNextStep();
        }
        return { changed: true };
      }

      case 'FINISH_RECAP': {
        if (this.phase !== 'round_recap' || !this.canActAsMonarch(actor)) return {};
        this.checkSmallPlayerTaxOrNextMonarch();
        return { changed: true };
      }

      case 'ACCEPT_TAX': {
        if (this.phase !== 'small_player_tax' || !this.taxData || !this.canActAsMonarch(actor)) return {};
        this.recordDrinks(null, this.taxData.lowestPlayerId, this.taxData.taxSips, 'SMALL_PLAYER_TAX', false);
        this.startMonarchTurn(this.monarchIndex + 1);
        return { changed: true };
      }

      default:
        return {};
    }
  }

  handleEventAction(actor, action) {
    const ev = this.currentEvent;
    const key = ev.key;

    if (key === 'DISTRIBUTE') {
      if (!this.canActAsMonarch(actor)) return {};
      if (ev.stage === 'resolved') {
        if (action.sub === 'CONTINUE') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }
      if (action.sub === 'SELECT_TARGET') {
        const target = this.getPlayer(action.targetId);
        if (!target || target.id === this.activeMonarchId || this.hasAlliance(this.activeMonarchId, target.id)) return {};
        ev.draftTargetId = ev.draftTargetId === target.id ? null : target.id;
        return { changed: true };
      }
      if (action.sub === 'CONFIRM_TARGET' || action.targetId) {
        const target = this.getPlayer(ev.draftTargetId || action.targetId);
        if (!target || target.id === this.activeMonarchId || this.hasAlliance(this.activeMonarchId, target.id)) return {};
        const sips = this.recordDrinks(this.activeMonarchId, target.id, ev.baseSips, key);
        ev.stage = 'resolved';
        ev.selectedTargetId = target.id;
        ev.selectedTargetName = target.name;
        ev.effectiveSips = sips;
        return { changed: true };
      }
      return {};
    }

    if (key === 'MOST_LIKELY') {
      if (!this.canActAsMonarch(actor)) return {};
      if (ev.stage === 'resolved') {
        if (action.sub === 'CONTINUE') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }
      if (action.sub === 'SELECT_TARGET') {
        const target = this.getPlayer(action.targetId);
        if (!target || target.id === this.activeMonarchId || this.hasAlliance(this.activeMonarchId, target.id)) return {};
        ev.draftTargetId = ev.draftTargetId === target.id ? null : target.id;
        return { changed: true };
      }
      if (action.sub === 'CONFIRM_TARGET' || action.targetId) {
        const target = this.getPlayer(ev.draftTargetId || action.targetId);
        if (!target || target.id === this.activeMonarchId || this.hasAlliance(this.activeMonarchId, target.id)) return {};
        const sips = this.recordDrinks(this.activeMonarchId, target.id, ev.baseSips, key);
        ev.stage = 'resolved';
        ev.selectedTargetId = target.id;
        ev.calloutMain = `🧠 ${target.name} is aangewezen en drinkt ${sips} ${sips === 1 ? 'slok' : 'slokken'}!`;
        ev.calloutSub = sips > ev.baseSips ? `Inclusief actieve verdubbelaar (basis: ${ev.baseSips})` : 'Proost! 🍻';
        return { changed: true };
      }
      return {};
    }

    if (key === 'ROCK_PAPER_DRINK') {
      if (ev.stage === 'pick_duelists') {
        if (!this.canActAsMonarch(actor)) return {};
        if (action.sub === 'TOGGLE_DUELIST') {
          const pid = action.playerId;
          if (!this.getPlayer(pid) || pid === this.activeMonarchId) return {};
          if (ev.duelists.includes(pid)) {
            ev.duelists = ev.duelists.filter((id) => id !== pid);
          } else if (ev.duelists.length < 2) {
            ev.duelists = [...ev.duelists, pid];
          }
          return { changed: true };
        }
        if (action.sub === 'CONFIRM_DUELISTS') {
          if (ev.duelists.length !== 2) return {};
          ev.stage = 'choosing';
          ev.moves = {};
          return { changed: true };
        }
        return {};
      }

      if (ev.stage === 'choosing') {
        if (action.sub === 'PICK_MOVE') {
          const pid = actor.playerId;
          if (!pid || !ev.duelists.includes(pid)) return {};
          if (ev.moves[pid]) return {}; // Already confirmed
          const move = ['ROCK', 'PAPER', 'SCISSORS'].includes(action.move) ? action.move : null;
          if (!move) return {};
          ev.moves[pid] = move;

          // Both duelists confirmed -> trigger suspense animation then reveal on Scherm 2!
          if (ev.duelists.every((id) => Boolean(ev.moves[id]))) {
            const [p1Id, p2Id] = ev.duelists;
            const p1 = this.getPlayer(p1Id);
            const p2 = this.getPlayer(p2Id);
            const m1 = ev.moves[p1Id];
            const m2 = ev.moves[p2Id];

            const beats = { ROCK: 'SCISSORS', PAPER: 'ROCK', SCISSORS: 'PAPER' };
            const isTie = m1 === m2;
            const p1Wins = !isTie && beats[m1] === m2;

            this.scheduleReveal({
              kind: 'RPS_SHAKE',
              suspenseTitle: '✊ Steen... ✋ Papier... ✌️ SCHAAR!',
              suspenseSubtitle: `${p1?.name} vs ${p2?.name}`,
              payload: {
                p1Name: p1?.name,
                p1Avatar: p1?.avatar,
                p2Name: p2?.name,
                p2Avatar: p2?.avatar
              },
              delayMs: 1100,
              durationMs: 0,
              onFinish: () => {
                if (isTie) {
                  this.recordDrinks(null, p1Id, 1, 'RPS_TIE', false);
                  this.recordDrinks(null, p2Id, 1, 'RPS_TIE', false);
                  ev.result = {
                    isTie: true,
                    winnerId: null,
                    loserId: null,
                    moves: { ...ev.moves },
                    calloutMain: `⚖️ Gelijkspel! ${p1?.name} en ${p2?.name} drinken allebei 1 slok!`,
                    calloutSub: 'Exact dezelfde keuze — proost samen! 🍻'
                  };
                } else {
                  const winnerId = p1Wins ? p1Id : p2Id;
                  const loserId = p1Wins ? p2Id : p1Id;
                  const winner = this.getPlayer(winnerId);
                  const loser = this.getPlayer(loserId);
                  const sips = this.recordDrinks(winnerId, loserId, ev.baseSips, 'ROCK_PAPER_DRINK');
                  ev.result = {
                    isTie: false,
                    winnerId,
                    loserId,
                    moves: { ...ev.moves },
                    calloutMain: `🖐️ ${loser?.name} verliest en drinkt ${sips} ${sips === 1 ? 'slok' : 'slokken'}!`,
                    calloutSub: sips > ev.baseSips
                      ? `${winner?.name} wint! (Inclusief verdubbelaar, basis: ${ev.baseSips})`
                      : `${winner?.name} wint het duel!`
                  };
                }
                ev.stage = 'resolved';
              }
            });
          }
          return { changed: true };
        }
        return {};
      }

      if (ev.stage === 'resolved') {
        if (!this.canActAsMonarch(actor)) return {};
        if (action.sub === 'CONTINUE') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }
    }

    if (key === 'LOSER') {
      if (!this.canActAsMonarch(actor)) return {};
      if (ev.stage === 'resolved') {
        if (action.sub === 'CONTINUE') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }
      if (action.sub === 'SELECT_TARGET') {
        const target = this.getPlayer(action.targetId);
        if (!target || target.id === this.activeMonarchId) return {};
        ev.draftTargetId = ev.draftTargetId === target.id ? null : target.id;
        return { changed: true };
      }
      if (action.sub === 'CONFIRM_TARGET' || action.targetId) {
        const target = this.getPlayer(ev.draftTargetId || action.targetId);
        if (!target || target.id === this.activeMonarchId) return {};
        this.currentLoserId = target.id;
        ev.stage = 'resolved';
        ev.selectedTargetId = target.id;
        ev.calloutMain = `🎯 ${target.name} is vanaf nu DE LOSER!`;
        ev.calloutSub = 'Alle slokken waarbij deze speler betrokken is tellen DUBBEL (2×)!';
        return { changed: true };
      }
      return {};
    }

    if (key === 'PAYBACK') {
      if (!this.canActAsMonarch(actor)) return {};
      if (ev.stage === 'resolved') {
        if (action.sub === 'CONTINUE') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }
      if (action.sub === 'SELECT_CONFIG') {
        if (action.targetId) {
          const valid = ev.candidates.find((c) => c.playerId === action.targetId);
          if (valid) ev.draftTargetId = valid.playerId;
        }
        if (action.multiplier === 1 || action.multiplier === 2) {
          ev.draftMultiplier = action.multiplier;
        }
        return { changed: true };
      }
      if (action.sub === 'CONFIRM_WRAAK' || action.targetId) {
        const tid = ev.draftTargetId || action.targetId;
        const cand = ev.candidates.find((c) => c.playerId === tid);
        if (!cand) return {};
        const mult = (action.multiplier ?? ev.draftMultiplier) === 2 ? 2 : 1;
        const baseSips = cand.maxSip * mult;
        const sips = this.recordDrinks(this.activeMonarchId, cand.playerId, baseSips, 'PAYBACK');
        this.settlePaybackDebt(cand.playerId, this.activeMonarchId);
        ev.stage = 'resolved';
        ev.selectedTargetId = cand.playerId;
        ev.calloutMain = `⚡ ${cand.name} drinkt ${sips} ${sips === 1 ? 'wraakslok' : 'wraakslokken'}!`;
        ev.calloutSub = sips > baseSips
          ? `${mult}× vergelding + actieve verdubbelaar (basis: ${baseSips}) — rekening vereffend.`
          : `${mult}× vergelding geëist — de oude rekening is nu vereffend.`;
        return { changed: true };
      }
      return {};
    }

    if (key === 'ELIMINATION') {
      if (!this.canActAsMonarch(actor)) return {};
      if (ev.stage === 'pick_target') {
        if (action.sub === 'SELECT_TARGET') {
          if (!ev.eligibleTargetIds.includes(action.targetId)) return {};
          ev.draftTargetId = ev.draftTargetId === action.targetId ? null : action.targetId;
          return { changed: true };
        }
        if (action.sub === 'CONFIRM_TARGET' || action.targetId) {
          const tid = ev.draftTargetId || action.targetId;
          if (!ev.eligibleTargetIds.includes(tid)) return {};
          const target = this.getPlayer(tid);
          const monarch = this.getPlayer(this.activeMonarchId);
          ev.targetId = tid;

          this.scheduleReveal({
            kind: 'ELIM_CHALLENGE',
            suspenseTitle: `👑 ${monarch?.name} daagt ${target?.name} uit!`,
            suspenseSubtitle: 'De Eliminatie-challenge wordt onthuld...',
            payload: null,
            delayMs: 850,
            durationMs: 0,
            onFinish: () => {
              ev.stage = 'pick_winner';
            }
          });
          return { changed: true };
        }
        return {};
      }
      if (ev.stage === 'pick_winner') {
        const target = this.getPlayer(ev.targetId);
        const monarch = this.getPlayer(this.activeMonarchId);
        const monarchWon = action.winner === 'MONARCH';
        this.roundStats.eliminationRecord = {
          challengerId: target.id,
          challengerName: target.name,
          monarchWon
        };
        ev.monarchWon = monarchWon;
        ev.stage = 'resolved';
        if (monarchWon) {
          this.eliminatedMonarchIds.add(target.id);
          const sips = this.recordDrinks(this.activeMonarchId, target.id, 4, 'ELIMINATION_WIN');
          ev.calloutMain = `👑 ELIMINATIE GESLAAGD! ${target.name} verliest de troon én drinkt ${sips} slokken!`;
          ev.calloutSub = `${target.name} wordt dit spel geen Skinnamarink meer.`;
        } else {
          const sips = this.recordDrinks(target.id, this.activeMonarchId, 5, 'ELIMINATION_FAIL');
          ev.calloutMain = `🤡 ELIMINATIE MISLUKT! ${monarch.name} drinkt zelf ${sips} strafslokken!`;
          ev.calloutSub = `${target.name} behoudt het recht op de troon.`;
        }
        return { changed: true };
      }
      if (ev.stage === 'resolved') {
        if (action.sub === 'CONTINUE') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }
    }

    if (key === 'ALLIANCE') {
      if (!this.canActAsMonarch(actor)) return {};
      if (ev.stage === 'resolved') {
        if (action.sub === 'CONTINUE') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }
      if (action.sub === 'SELECT_TARGET') {
        if (!ev.eligibleTargetIds.includes(action.targetId)) return {};
        ev.draftTargetId = ev.draftTargetId === action.targetId ? null : action.targetId;
        return { changed: true };
      }
      if (action.sub === 'CONFIRM_TARGET' || action.targetId) {
        const tid = ev.draftTargetId || action.targetId;
        if (!ev.eligibleTargetIds.includes(tid)) return {};
        const target = this.getPlayer(tid);
        this.alliances.push({ initiatorId: this.activeMonarchId, receiverId: target.id });
        this.roundStats.alliancesFormed += 1;
        ev.stage = 'resolved';
        ev.selectedTargetId = target.id;
        ev.calloutMain = `🤝 ${this.getPlayer(this.activeMonarchId)?.name} & ${target.name} zijn bondgenoten!`;
        ev.calloutSub = 'Geen directe slokken naar elkaar + loyaliteit bij stemmingen en opstanden.';
        return { changed: true };
      }
      return {};
    }

    if (key === 'CURSE') {
      if (!this.canActAsMonarch(actor)) return {};
      if (ev.stage === 'resolved') {
        if (action.sub === 'CONTINUE') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }
      if (action.sub === 'SELECT_TARGET') {
        const target = this.getPlayer(action.targetId);
        if (!target || target.id === this.activeMonarchId) return {};
        ev.draftTargetId = ev.draftTargetId === target.id ? null : target.id;
        return { changed: true };
      }
      if (action.sub === 'CONFIRM_TARGET' || action.targetId) {
        const target = this.getPlayer(ev.draftTargetId || action.targetId);
        if (!target || target.id === this.activeMonarchId) return {};
        ev.stage = 'resolved';
        ev.selectedTargetId = target.id;
        ev.calloutMain = `📜 ${target.name} moet zich aan deze regel houden!`;
        ev.calloutSub = 'Elke overtreding aan tafel = direct 2 strafslokken!';
        return { changed: true };
      }
      return {};
    }

    if (key === 'COWBOY') {
      if (!this.canActAsMonarch(actor)) return {};
      if (ev.stage === 'resolved') {
        if (action.sub === 'CONTINUE') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }
      if (action.sub === 'SELECT_TARGET') {
        const target = this.getPlayer(action.targetId);
        if (!target) return {};
        ev.draftTargetId = ev.draftTargetId === target.id ? null : target.id;
        return { changed: true };
      }
      if (action.sub === 'CONFIRM_TARGET' || action.targetId) {
        const target = this.getPlayer(ev.draftTargetId || action.targetId);
        if (!target) return {};
        const sips = this.recordDrinks(this.activeMonarchId, target.id, ev.baseSips, 'COWBOY');
        ev.stage = 'resolved';
        ev.selectedTargetId = target.id;
        ev.calloutMain = `🤠 PANG! ${target.name} drinkt ${sips} ${sips === 1 ? 'slok' : 'slokken'}!`;
        ev.calloutSub = sips > ev.baseSips ? `Inclusief actieve verdubbelaar (basis: ${ev.baseSips})` : 'De meeste vingerpistolen hebben gesproken!';
        return { changed: true };
      }
      return {};
    }

    if (key === 'BLOOD_DEAL') {
      if (ev.stage === 'pick_victim') {
        if (!this.canActAsMonarch(actor)) return {};
        if (action.sub === 'SELECT_VICTIM') {
          const victim = this.getPlayer(action.targetId);
          if (!victim || victim.id === this.activeMonarchId || this.hasAlliance(this.activeMonarchId, victim.id)) {
            return {};
          }
          ev.draftVictimId = ev.draftVictimId === victim.id ? null : victim.id;
          return { changed: true };
        }
        if (action.sub === 'CONFIRM_VICTIM') {
          const victim = this.getPlayer(ev.draftVictimId);
          if (!victim || victim.id === this.activeMonarchId || this.hasAlliance(this.activeMonarchId, victim.id)) {
            return {};
          }
          const paid = this.recordDrinks(this.activeMonarchId, victim.id, ev.stakeSips, 'BLOOD_DEAL_STAKE');
          ev.victimId = victim.id;
          ev.paidSips = paid;
          ev.stage = 'victim_drinking';
          return { changed: true };
        }
        return {};
      }

      if (ev.stage === 'victim_drinking') {
        if (!this.canActAsMonarch(actor)) return {};
        if (action.sub === 'CONFIRM_VICTIM_DRANK') {
          ev.stage = 'pick_revenge';
          ev.draftRevengeId = null;
          return { changed: true };
        }
        return {};
      }

      if (ev.stage === 'pick_revenge') {
        // Victim chooses on their phone (or playing Host in pub mode)
        const allowed = actor.playerId === ev.victimId || (this.screenMode === 'pub' && actor.isHost);
        if (!allowed) return {};
        if (action.sub === 'SELECT_REVENGE') {
          const target = this.getPlayer(action.targetId);
          if (!target || target.id === ev.victimId) return {};
          ev.draftRevengeId = ev.draftRevengeId === target.id ? null : target.id;
          return { changed: true };
        }
        if (action.sub === 'CONFIRM_REVENGE') {
          const target = this.getPlayer(ev.draftRevengeId);
          if (!target || target.id === ev.victimId) return {};
          const revSips = this.recordDrinks(ev.victimId, target.id, ev.revengeSips, 'BLOOD_DEAL_REVENGE');
          ev.revengeTargetId = target.id;
          ev.revengePaidSips = revSips;
          ev.stage = 'revenge_drinking';
          return { changed: true };
        }
        return {};
      }

      if (ev.stage === 'revenge_drinking') {
        if (!this.canActAsMonarch(actor)) return {};
        if (action.sub === 'CONFIRM_REVENGE_DRANK') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }
    }

    if (key === 'MANDATE_EXTENSION') {
      if (ev.stage === 'ready') {
        if (!this.canActAsMonarch(actor)) return {};
        if (action.sub === 'OPEN_VOTE') {
          ev.stage = 'voting';
          return { changed: true };
        }
        return {};
      }
      if (ev.stage === 'voting') {
        if (action.sub === 'VOTE') {
          const pid = actor.playerId;
          if (!pid || !ev.eligibleVoterIds.includes(pid)) return {};
          let vote = action.vote === 'DEPOSE' ? 'DEPOSE' : 'KEEP';
          if (pid === ev.allyId && vote === 'DEPOSE') {
            vote = 'KEEP';
          }
          ev.votes[pid] = vote;
          if (ev.eligibleVoterIds.every((id) => Boolean(ev.votes[id]))) {
            this.resolveMandateExtension();
          }
          return { changed: true };
        }
        if (action.sub === 'CLOSE_VOTE' && this.canActAsMonarch(actor)) {
          this.resolveMandateExtension();
          return { changed: true };
        }
        return {};
      }
      if (ev.stage === 'resolved') {
        if (!this.canActAsMonarch(actor)) return {};
        if (action.sub === 'CONTINUE') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }
    }

    if (key === 'ALL_OR_NOTHING') {
      if (!this.canActAsMonarch(actor)) return {};
      const getOdds = (s) => (s === 2 ? { p: 0.625, label: '62,5%' } : s === 1 ? { p: 0.55, label: '55%' } : { p: 0.5, label: '50%' });

      if (ev.stage === 'setup') {
        if (action.sub === 'SET_CONFIG') {
          if (action.color === 'RED' || action.color === 'BLACK') {
            ev.draftColor = action.color;
          }
          if (action.stake !== undefined) {
            ev.draftStake = Math.min(2, Math.max(0, Number(action.stake) || 0));
          }
          ev.winChanceLabel = getOdds(ev.draftStake).label;
          return { changed: true };
        }

        if (action.sub === 'DRAW') {
          const color = ev.draftColor === 'BLACK' ? 'BLACK' : 'RED';
          const stake = Math.min(2, Math.max(0, Number(ev.draftStake) || 0));
          const odds = getOdds(stake);
          if (stake > 0) {
            this.recordDrinks(null, this.activeMonarchId, stake, 'ALL_OR_NOTHING_STAKE', false);
          }
          const won = Math.random() < odds.p;
          const drawnColor = won ? color : color === 'RED' ? 'BLACK' : 'RED';
          const drawnCard = drawRandomCard(drawnColor);
          const colorText = color === 'RED' ? '♥ ♦ ROOD' : '♠ ♣ ZWART';
          const stakeText = `${stake} ${stake === 1 ? 'slok' : 'slokken'} inzet (${odds.label} kans)`;

          this.scheduleReveal({
            kind: 'CARD_FLIP',
            suspenseTitle: `Inzet: ${colorText} • ${stakeText}`,
            suspenseSubtitle: 'De kaart wordt omgedraaid...',
            payload: {
              category: 'STRATEGY',
              card: drawnCard,
              won,
              resultText: won ? '🔥 HOOGMOED ACTIEF! (2× SCHADE)' : '💀 VERLOREN! DIRECTE AFZETTING!'
            },
            delayMs: 800,
            durationMs: 1200,
            onFinish: () => {
              ev.chosenColor = color;
              ev.stake = stake;
              ev.winChanceLabel = odds.label;
              ev.drawnCard = drawnCard;
              ev.won = won;
              ev.stage = 'result';
              if (won) {
                this.isMonarchDoubleDamageActive = true;
              }
            }
          });
          return { changed: true };
        }
        return {};
      }

      if (ev.stage === 'result') {
        if (ev.won) {
          this.advanceAfterSummary();
        } else {
          this.roundStats.abortedEarly = true;
          this.finishRoundToRecap();
        }
        return { changed: true };
      }
    }

    if (key === 'TIME_BOMB') {
      if (!this.canActAsMonarch(actor)) return {};
      if (ev.stage === 'ready' && action.sub === 'START') {
        ev.stage = 'ticking';
        ev.startedAt = Date.now();
        const durationMs = (25 + Math.floor(Math.random() * 26)) * 1000; // 25..50s
        this.bombTimer = setTimeout(() => {
          if (this.currentEvent && this.currentEvent.key === 'TIME_BOMB' && this.currentEvent.stage === 'ticking') {
            this.currentEvent.stage = 'exploded';
            if (this.onStateChange) this.onStateChange();
          }
        }, durationMs);
        return { changed: true };
      }
      if (ev.stage === 'ticking' && action.sub === 'FORCE_EXPLODE') {
        this.cleanup();
        ev.stage = 'exploded';
        return { changed: true };
      }
      if (ev.stage === 'exploded' && action.sub === 'SELECT_TARGET') {
        const target = this.getPlayer(action.targetId);
        if (!target) return {};
        ev.draftTargetId = ev.draftTargetId === target.id ? null : target.id;
        return { changed: true };
      }
      if (ev.stage === 'exploded' && (action.sub === 'CONFIRM_TARGET' || action.sub === 'PICK_LOSER')) {
        const target = this.getPlayer(ev.draftTargetId || action.targetId);
        if (!target) return {};
        const sips = this.recordDrinks(null, target.id, ev.baseSips, 'TIME_BOMB');
        ev.stage = 'resolved';
        ev.selectedTargetId = target.id;
        ev.calloutMain = `💥 ${target.name} had de bom en drinkt ${sips} ${sips === 1 ? 'slok' : 'slokken'}!`;
        ev.calloutSub = `Categorie was: ${ev.categoryWord}.`;
        return { changed: true };
      }
      if (ev.stage === 'resolved' && action.sub === 'CONTINUE') {
        this.advanceAfterSummary();
        return { changed: true };
      }
    }

    if (key === 'FUCK_THE_DEALER') {
      if (ev.stage === 'pick_challenger') {
        if (!this.canActAsMonarch(actor)) return {};
        if (action.sub === 'SELECT_CHALLENGER') {
          const ch = this.getPlayer(action.targetId);
          if (!ch || ch.id === this.activeMonarchId) return {};
          ev.draftChallengerId = ev.draftChallengerId === ch.id ? null : ch.id;
          return { changed: true };
        }
        if (action.sub === 'CONFIRM_CHALLENGER' || action.targetId) {
          const cid = ev.draftChallengerId || action.targetId;
          const ch = this.getPlayer(cid);
          if (!ch || ch.id === this.activeMonarchId) return {};
          ev.challengerId = ch.id;
          ev.stage = 'guess_1';
          return { changed: true };
        }
        return {};
      }
      if (ev.stage === 'guess_1' || ev.stage === 'guess_2') {
        const allowed = actor.playerId === ev.challengerId || (this.screenMode === 'pub' && actor.isHost);
        if (!allowed) return {};
        const guess = Number(action.rankValue);
        if (!Number.isInteger(guess) || guess < 2 || guess > 14) return {};
        const actual = ev.secretCard.value;
        const guessLabel = RANKS.find((r) => r.value === guess)?.label || String(guess);
        const challengerName = this.getPlayer(ev.challengerId)?.name || 'Uitdager';
        const monarchName = this.getPlayer(this.activeMonarchId)?.name || 'Skinnamarink';

        if (ev.stage === 'guess_1') {
          ev.firstGuess = guess;
          ev.firstGuessLabel = guessLabel;
          if (guess === actual) {
            this.scheduleReveal({
              kind: 'CARD_FLIP',
              suspenseTitle: `🎴 Gok 1 van ${challengerName}: ${guessLabel}`,
              suspenseSubtitle: 'De geheime kaart wordt omgedraaid...',
              payload: {
                category: 'CHAOS',
                card: ev.secretCard,
                won: true,
                resultText: '🎯 IN ÉÉN KEER RAAK! 5 SLOKKEN VOOR DE DEALER!'
              },
              delayMs: 750,
              durationMs: 1250,
              onFinish: () => {
                const sips = this.recordDrinks(ev.challengerId, this.activeMonarchId, 5, 'FTD_DEALER_LOSE');
                ev.wonByChallenger = true;
                ev.calloutMain = `🎯 IN ÉÉN KEER RAAK! ${monarchName} drinkt ${sips} slokken!`;
                ev.calloutSub = `${challengerName} raadde ${ev.secretCard.label} direct bij de eerste gok!`;
                ev.stage = 'resolved';
              }
            });
          } else {
            const hint = actual > guess ? 'HOGER' : 'LAGER';
            this.scheduleReveal({
              kind: 'FTD_HINT',
              suspenseTitle: `🎴 Gok 1 van ${challengerName}: ${guessLabel}`,
              suspenseSubtitle: 'De Dealer kijkt naar de geheime kaart...',
              payload: { hint, guessLabel },
              delayMs: 650,
              durationMs: 1000,
              onFinish: () => {
                ev.hint = hint;
                ev.stage = 'guess_2';
              }
            });
          }
          return { changed: true };
        }

        if (ev.stage === 'guess_2') {
          ev.secondGuess = guess;
          ev.secondGuessLabel = guessLabel;
          const isHit = guess === actual;
          this.scheduleReveal({
            kind: 'CARD_FLIP',
            suspenseTitle: `🎴 Gok 2 van ${challengerName}: ${guessLabel}`,
            suspenseSubtitle: 'De geheime kaart wordt omgedraaid...',
            payload: {
              category: 'CHAOS',
              card: ev.secretCard,
              won: isHit,
              resultText: isHit ? '🎯 RAAK! 3 SLOKKEN VOOR DE DEALER!' : '😬 MIS! UITDAGER DRINKT HET VERSCHIL!'
            },
            delayMs: 750,
            durationMs: 1250,
            onFinish: () => {
              if (isHit) {
                const sips = this.recordDrinks(ev.challengerId, this.activeMonarchId, 3, 'FTD_DEALER_LOSE');
                ev.wonByChallenger = true;
                ev.calloutMain = `🎯 2e POGING RAAK! ${monarchName} drinkt ${sips} slokken!`;
                ev.calloutSub = `${challengerName} raadde ${ev.secretCard.label} en verslaat de Dealer!`;
              } else {
                const diff = Math.abs(actual - guess);
                const sips = this.recordDrinks(this.activeMonarchId, ev.challengerId, diff, 'FTD_CHALLENGER_LOSE');
                ev.wonByChallenger = false;
                ev.calloutMain = `😬 MIS! ${challengerName} drinkt ${sips} ${sips === 1 ? 'slok' : 'slokken'}!`;
                ev.calloutSub = `Gegokt: ${guessLabel} • Echte kaart: ${ev.secretCard.label} (verschil: ${diff}${sips > diff ? `, incl. verdubbelaar` : ''}).`;
              }
              ev.stage = 'resolved';
            }
          });
          return { changed: true };
        }
      }
      if (ev.stage === 'resolved') {
        if (!this.canActAsMonarch(actor)) return {};
        if (action.sub === 'CONTINUE') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }
    }

    if (key === 'HIGHER_LOWER_TRAIN') {
      if (ev.stage === 'resolved') {
        if (!this.canActAsMonarch(actor)) return {};
        if (action.sub === 'CONTINUE') {
          this.advanceAfterSummary();
          return { changed: true };
        }
        return {};
      }

      const currentPlayerId = ev.turnOrder[ev.turnIndex % ev.turnOrder.length];
      const allowed = actor.playerId === currentPlayerId || (this.screenMode === 'pub' && actor.isHost);
      if (!allowed) return {};

      const guess = action.guess === 'LOWER' ? 'LOWER' : 'HIGHER';
      const nextCard = drawRandomCard();
      const prev = ev.currentCard;
      const isTie = nextCard.value === prev.value;
      const correct = (guess === 'HIGHER' && nextCard.value > prev.value) ||
                      (guess === 'LOWER' && nextCard.value < prev.value);

      ev.cardHistory.push(nextCard);
      ev.currentCard = nextCard;

      if (isTie) {
        ev.pot += 2;
        ev.streak += 1;
        ev.lastOutcome = `⚖️ Gelijk (${nextCard.label})! +2 slokken in de pot (nu ${ev.pot}).`;
        ev.turnIndex += 1;
      } else if (correct) {
        ev.streak += 1;
        ev.lastOutcome = `✅ Goed! ${nextCard.label} was ${guess === 'HIGHER' ? 'hoger' : 'lager'} dan ${prev.label}.`;
        ev.turnIndex += 1;
      } else {
        const player = this.getPlayer(currentPlayerId);
        const sips = this.recordDrinks(null, currentPlayerId, ev.pot, 'HIGHER_LOWER_FAIL');
        ev.stage = 'resolved';
        ev.lastOutcome = `💥 Fout! ${player?.name} gokte ${guess === 'HIGHER' ? 'hoger' : 'lager'} op ${prev.label}, maar trok ${nextCard.label}.`;
        ev.calloutMain = `🚂 ONTSPOORD! ${player?.name} drinkt ${sips} ${sips === 1 ? 'slok' : 'slokken'}!`;
        ev.calloutSub = `Reeks gestopt op ${ev.streak} ${ev.streak === 1 ? 'kaart' : 'kaarten'} • Pot was ${ev.pot} slokken${sips > ev.pot ? ' (incl. verdubbelaar)' : ''}.`;
      }
      return { changed: true };
    }

    if (key === 'DILEMMA') {
      if (action.sub === 'OPEN_VOTE' && this.canActAsMonarch(actor) && ev.stage === 'ready') {
        ev.stage = 'voting';
        return { changed: true };
      }
      if (action.sub === 'VOTE' && ev.stage === 'voting') {
        const pid = actor.playerId;
        if (!pid) return {};
        ev.votes[pid] = action.choice === 'B' ? 'B' : 'A';
        if (Object.keys(ev.votes).length >= this.players.length) {
          this.resolveDilemma();
        }
        return { changed: true };
      }
      if (action.sub === 'CLOSE_VOTE' && this.canActAsMonarch(actor) && ev.stage === 'voting') {
        this.resolveDilemma();
        return { changed: true };
      }
      if (action.sub === 'CONTINUE' && this.canActAsMonarch(actor) && ev.stage === 'resolved') {
        this.advanceAfterSummary();
        return { changed: true };
      }
    }

    return {};
  }

  resolveMandateExtension() {
    const ev = this.currentEvent;
    if (!ev || ev.key !== 'MANDATE_EXTENSION' || ev.stage !== 'voting') return;
    const vals = Object.values(ev.votes);
    const keepCount = vals.filter((v) => v === 'KEEP').length;
    const deposeCount = vals.filter((v) => v === 'DEPOSE').length;
    const approved = keepCount >= deposeCount;
    const total = Math.max(1, keepCount + deposeCount);
    const keepPct = Math.round((keepCount / total) * 100);
    const deposePct = 100 - keepPct;

    ev.stage = 'counting';
    if (this.revealTimer) {
      clearTimeout(this.revealTimer);
      this.revealTimer = null;
    }

    this.revealTimer = setTimeout(() => {
      this.revealTimer = null;
      if (!this.currentEvent || this.currentEvent.key !== 'MANDATE_EXTENSION') return;
      if (approved) {
        this.maxEventsThisRound += 1;
      }
      ev.result = {
        approved,
        keepCount,
        deposeCount,
        keepPct,
        deposePct,
        calloutMain: approved ? '👑 MANDAAT VERLENGD! (+1 extra event!)' : '⚔️ MANDAAT AFGEWEZEN!',
        calloutSub: `Uitslag: ${keepCount}× Laat Regeren (${keepPct}%) vs ${deposeCount}× Zet Af (${deposePct}%)`
      };
      ev.stage = 'resolved';
      if (this.onStateChange) this.onStateChange();
    }, 800);
  }

  resolveDilemma() {
    const ev = this.currentEvent;
    if (!ev || ev.key !== 'DILEMMA' || ev.stage !== 'voting') return;
    const aVoters = Object.entries(ev.votes).filter(([, v]) => v === 'A').map(([id]) => id);
    const bVoters = Object.entries(ev.votes).filter(([, v]) => v === 'B').map(([id]) => id);
    const total = aVoters.length + bVoters.length;
    const isTie = aVoters.length === bVoters.length;
    const aPct = total > 0 ? Math.round((aVoters.length / total) * 100) : 50;
    const bPct = total > 0 ? 100 - aPct : 50;

    ev.stage = 'counting';
    if (this.revealTimer) {
      clearTimeout(this.revealTimer);
      this.revealTimer = null;
    }

    this.revealTimer = setTimeout(() => {
      this.revealTimer = null;
      if (!this.currentEvent || this.currentEvent.key !== 'DILEMMA') return;

      let calloutMain;
      let calloutSub;
      let minorityOption = null;

      if (isTie || total === 0) {
        calloutMain = '⚖️ Gelijkspel! Niemand drinkt!';
        calloutSub = `De tafel is precies verdeeld (${aVoters.length}× A vs ${bVoters.length}× B).`;
      } else {
        const minority = aVoters.length < bVoters.length ? aVoters : bVoters;
        minorityOption = aVoters.length < bVoters.length ? 'A' : 'B';
        const minorityNames = minority.map((id) => {
          const sips = this.recordDrinks(null, id, ev.baseSips, 'DILEMMA_MINORITY');
          return `${this.getPlayer(id)?.name} (${sips})`;
        });
        calloutMain = `🍺 Minderheid (Optie ${minorityOption}) drinkt: ${minorityNames.join(', ')}`;
        calloutSub = `Uitslag: ${aVoters.length}× Optie A (${aPct}%) vs ${bVoters.length}× Optie B (${bPct}%)`;
      }

      ev.result = {
        aCount: aVoters.length,
        bCount: bVoters.length,
        aPct,
        bPct,
        isTie,
        minorityOption,
        calloutMain,
        calloutSub
      };
      ev.stage = 'resolved';
      if (this.onStateChange) this.onStateChange();
    }, 800);
  }

  // ==========================================
  // DEBUG / TEST HELPERS (/host?debug=1)
  // ==========================================
  handleDebugAction(action) {
    if (!action || !action.type) return { changed: false };
    const others = this.players.filter((p) => p.id !== this.activeMonarchId);
    const firstOther = others[0] || this.players[0];

    switch (action.type) {
      case 'GOTO_CHOICE': {
        this.cleanup();
        this.lastSummary = null;
        this.currentIncident = null;
        this.rebellionState = null;
        this.currentEvent = null;
        this.draftOptions = this.buildDraftForStep(this.eventStep === 1 ? 0 : this.eventStep);
        this.chosenDraftKey = null;
        this.phase = 'event_choice';
        return { changed: true };
      }
      case 'LAUNCH_EVENT': {
        if (!EVENT_CATALOG[action.eventKey]) return { changed: false };
        this.cleanup();
        this.lastSummary = null;
        this.currentIncident = null;
        this.rebellionState = null;

        // Seed synthetic debt if launching PAYBACK with no debt yet
        if (action.eventKey === 'PAYBACK' && this.getPaybackCandidates(this.activeMonarchId).length === 0 && firstOther) {
          this.recordDrinks(firstOther.id, this.activeMonarchId, 3, 'DEBUG_DEBT', false);
        }

        this.launchEvent(action.eventKey);

        // Ensure eligible targets exist for ELIMINATION / ALLIANCE even on last monarch
        if ((action.eventKey === 'ELIMINATION' || action.eventKey === 'ALLIANCE') &&
            this.currentEvent &&
            (!this.currentEvent.eligibleTargetIds || this.currentEvent.eligibleTargetIds.length === 0)) {
          this.currentEvent.eligibleTargetIds = others.map((p) => p.id);
        }
        return { changed: true };
      }

      case 'TRIGGER_INCIDENT': {
        this.cleanup();
        if (!firstOther) return { changed: false };
        if (action.incidentType === 'BETRAYAL') {
          if (!this.hasAlliance(this.activeMonarchId, firstOther.id)) {
            this.alliances.push({ initiatorId: this.activeMonarchId, receiverId: firstOther.id });
          }
          this.currentIncident = {
            type: 'BETRAYAL',
            targetId: firstOther.id,
            targetName: firstOther.name
          };
          this.phase = 'incident';
          this.schedulePlotAlert({
            alertType: 'INCIDENT',
            suspenseTitle: '💔 ONVERWACHT INCIDENT!',
            suspenseSubtitle: 'Een heilig vredesverdrag staat op springen...',
            badge: '💔 VERTROUWENSBREUK!',
            headline: 'VERRAAD IN HET KONINKRIJK!',
            sub: `Alliantie met ${this.currentIncident.targetName} in gevaar!`
          });
        } else {
          this.currentIncident = {
            type: 'PAYBACK',
            targetId: firstOther.id,
            targetName: firstOther.name,
            totalDebt: 4,
            revengeBaseSips: 2
          };
          this.phase = 'incident';
          this.schedulePlotAlert({
            alertType: 'INCIDENT',
            suspenseTitle: '⚡ ONVERWACHT INCIDENT!',
            suspenseSubtitle: 'Er staat nog een oude rekening open...',
            badge: '⚡ OPENSTAANDE REKENING!',
            headline: 'TIJD VOOR AFREKENING!',
            sub: `${this.currentIncident.targetName} smeerde jou eerder ${this.currentIncident.totalDebt} slokken aan!`
          });
        }
        return { changed: true };
      }

      case 'TRIGGER_REBELLION': {
        this.cleanup();
        const allyId = this.getAllyIdOf(this.activeMonarchId);
        const eligibleRebels = this.players
          .filter((p) => p.id !== this.activeMonarchId && p.id !== allyId)
          .map((p) => p.id);
        this.rebellionState = {
          allyId,
          eligibleRebelIds: eligibleRebels,
          rebelIds: [],
          rolled: false,
          success: null,
          chancePct: 0
        };
        this.phase = 'rebellion';
        this.schedulePlotAlert({
          alertType: 'REBELLION',
          suspenseTitle: '🔥 ALARM AAN TAFEL!',
          suspenseSubtitle: 'De tafel pikt dit schrikbewind niet langer...',
          badge: '🔥 KANSOPSTAND!',
          headline: 'DE TAFEL KOMT IN OPSTAND!',
          sub: `${this.getPlayer(this.activeMonarchId)?.name || 'De Monarch'} deelde te veel slokken uit!`
        });
        return { changed: true };
      }

      case 'TRIGGER_COURANT': {
        this.finishRoundToRecap();
        return { changed: true };
      }

      case 'TRIGGER_TAX': {
        this.cleanup();
        const lowest = firstOther || this.players[0];
        this.taxData = {
          lowestPlayerId: lowest.id,
          lowestPlayerName: lowest.name,
          lowestDrinks: this.drinksReceived.get(lowest.id) || 0,
          highestPlayerName: this.getPlayer(this.activeMonarchId)?.name || 'Monarch',
          highestDrinks: (this.drinksReceived.get(lowest.id) || 0) + 3,
          taxSips: 3
        };
        this.phase = 'small_player_tax';
        return { changed: true };
      }

      case 'TOGGLE_HOOGMOED': {
        this.isMonarchDoubleDamageActive = !this.isMonarchDoubleDamageActive;
        return { changed: true };
      }

      case 'TOGGLE_LOSER': {
        if (this.currentLoserId) {
          this.currentLoserId = null;
        } else if (firstOther) {
          this.currentLoserId = firstOther.id;
        }
        return { changed: true };
      }

      case 'TOGGLE_ALLIANCE': {
        if (this.alliances.length > 0) {
          this.alliances = [];
        } else if (firstOther) {
          this.alliances.push({ initiatorId: this.activeMonarchId, receiverId: firstOther.id });
        }
        return { changed: true };
      }

      case 'BOTS_ACT': {
        const bots = this.players.filter((p) => p.isBot);
        if (!bots.length || this.revealState) return { changed: false };
        const monarch = this.getPlayer(this.activeMonarchId);
        const monarchIsBot = Boolean(monarch && monarch.isBot);
        const monarchActor = { isHost: false, playerId: this.activeMonarchId };
        const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
        let anyChanged = false;

        if (this.phase === 'throne_intro' && monarchIsBot) {
          return this.handleAction(monarchActor, { type: 'ENTER_THRONE' });
        }
        if (this.phase === 'event_choice' && monarchIsBot && this.draftOptions.length > 0) {
          return this.handleAction(monarchActor, { type: 'PICK_DRAFT', eventKey: pickRandom(this.draftOptions).key });
        }
        if (this.phase === 'event_summary' && monarchIsBot) {
          return this.handleAction(monarchActor, { type: 'CONTINUE_SUMMARY' });
        }
        if (this.phase === 'round_recap' && monarchIsBot) {
          return this.handleAction(monarchActor, { type: 'FINISH_RECAP' });
        }
        if (this.phase === 'small_player_tax' && monarchIsBot) {
          return this.handleAction(monarchActor, { type: 'ACCEPT_TAX' });
        }
        if (this.phase === 'incident' && this.currentIncident && monarchIsBot) {
          const choice = this.currentIncident.type === 'BETRAYAL'
            ? (Math.random() < 0.5 ? 'BETRAY' : 'LOYAL')
            : (Math.random() < 0.5 ? 'REVENGE' : 'MERCY');
          return this.handleAction(monarchActor, { type: 'RESOLVE_INCIDENT', choice });
        }

        if (this.phase === 'rebellion' && this.rebellionState) {
          if (!this.rebellionState.rolled) {
            for (const b of bots) {
              if (this.rebellionState.eligibleRebelIds.includes(b.id) && !this.rebellionState.rebelIds.includes(b.id)) {
                const res = this.handleAction({ isHost: false, playerId: b.id }, { type: 'REBELLION_JOIN' });
                if (res.changed) anyChanged = true;
              }
            }
            if (!anyChanged && monarchIsBot) {
              return this.handleAction(monarchActor, { type: 'REBELLION_ROLL' });
            }
            return { changed: anyChanged };
          } else if (monarchIsBot) {
            return this.handleAction(monarchActor, { type: 'REBELLION_CONTINUE' });
          }
          return { changed: false };
        }

        if (this.phase === 'event_active' && this.currentEvent) {
          const ev = this.currentEvent;
          const key = ev.key;

          if (key === 'DILEMMA') {
            if (ev.stage === 'ready' && monarchIsBot) {
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'OPEN_VOTE' });
            }
            if (ev.stage === 'voting') {
              for (const b of bots) {
                if (!ev.votes[b.id]) {
                  const res = this.handleAction({ isHost: false, playerId: b.id }, {
                    type: 'RESOLVE_EVENT',
                    sub: 'VOTE',
                    choice: Math.random() < 0.5 ? 'A' : 'B'
                  });
                  if (res.changed) anyChanged = true;
                }
              }
              if (!anyChanged && monarchIsBot) {
                return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CLOSE_VOTE' });
              }
              return { changed: anyChanged };
            }
            if (ev.stage === 'resolved' && monarchIsBot) {
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONTINUE' });
            }
            return { changed: false };
          }

          if (key === 'MANDATE_EXTENSION') {
            if (ev.stage === 'ready' && monarchIsBot) {
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'OPEN_VOTE' });
            }
            if (ev.stage === 'voting') {
              for (const b of bots) {
                if (ev.eligibleVoterIds.includes(b.id) && !ev.votes[b.id]) {
                  const res = this.handleAction({ isHost: false, playerId: b.id }, {
                    type: 'RESOLVE_EVENT',
                    sub: 'VOTE',
                    vote: Math.random() < 0.5 ? 'KEEP' : 'DEPOSE'
                  });
                  if (res.changed) anyChanged = true;
                }
              }
              if (!anyChanged && monarchIsBot) {
                return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CLOSE_VOTE' });
              }
              return { changed: anyChanged };
            }
            if (ev.stage === 'resolved' && monarchIsBot) {
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONTINUE' });
            }
            return { changed: false };
          }

          if (key === 'BLOOD_DEAL') {
            if (ev.stage === 'pick_victim' && monarchIsBot) {
              if (!ev.draftVictimId) {
                const valid = others.filter((p) => !this.hasAlliance(this.activeMonarchId, p.id));
                if (valid.length) {
                  return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'SELECT_VICTIM', targetId: pickRandom(valid).id });
                }
              } else {
                return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_VICTIM' });
              }
            } else if (ev.stage === 'victim_drinking' && monarchIsBot) {
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_VICTIM_DRANK' });
            } else if (ev.stage === 'pick_revenge') {
              const victim = this.getPlayer(ev.victimId);
              if (victim?.isBot) {
                const victimActor = { isHost: false, playerId: victim.id };
                if (!ev.draftRevengeId) {
                  const targets = this.players.filter((p) => p.id !== ev.victimId);
                  if (targets.length) {
                    return this.handleAction(victimActor, { type: 'RESOLVE_EVENT', sub: 'SELECT_REVENGE', targetId: pickRandom(targets).id });
                  }
                } else {
                  return this.handleAction(victimActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_REVENGE' });
                }
              }
            } else if (ev.stage === 'revenge_drinking' && monarchIsBot) {
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_REVENGE_DRANK' });
            }
            return { changed: false };
          }

          if (key === 'FUCK_THE_DEALER') {
            if (ev.stage === 'pick_challenger' && monarchIsBot && others.length) {
              if (!ev.draftChallengerId) {
                return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'SELECT_CHALLENGER', targetId: pickRandom(others).id });
              }
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_CHALLENGER' });
            }
            if (ev.stage === 'guess_1' || ev.stage === 'guess_2') {
              const ch = this.getPlayer(ev.challengerId);
              if (ch?.isBot) {
                let rankValue = 2 + Math.floor(Math.random() * 13);
                if (ev.stage === 'guess_2' && ev.firstGuess) {
                  if (ev.hint === 'HOGER' && ev.firstGuess < 14) {
                    rankValue = ev.firstGuess + 1 + Math.floor(Math.random() * (14 - ev.firstGuess));
                  } else if (ev.hint === 'LAGER' && ev.firstGuess > 2) {
                    rankValue = 2 + Math.floor(Math.random() * (ev.firstGuess - 2));
                  }
                }
                return this.handleAction({ isHost: false, playerId: ch.id }, {
                  type: 'RESOLVE_EVENT',
                  rankValue
                });
              }
            }
            if (ev.stage === 'resolved' && monarchIsBot) {
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONTINUE' });
            }
            return { changed: false };
          }

          if (key === 'HIGHER_LOWER_TRAIN') {
            if (ev.stage === 'resolved') {
              if (monarchIsBot) return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONTINUE' });
              return { changed: false };
            }
            const turnPid = ev.turnOrder[ev.turnIndex % ev.turnOrder.length];
            const turnPlayer = this.getPlayer(turnPid);
            if (turnPlayer?.isBot) {
              const guess = ev.currentCard.value <= 8 ? 'HIGHER' : 'LOWER';
              return this.handleAction({ isHost: false, playerId: turnPid }, {
                type: 'RESOLVE_EVENT',
                guess
              });
            }
            return { changed: false };
          }

          if (key === 'ROCK_PAPER_DRINK') {
            if (ev.stage === 'choosing') {
              const movesList = ['ROCK', 'PAPER', 'SCISSORS'];
              for (const id of ev.duelists) {
                const p = this.getPlayer(id);
                if (p?.isBot && !ev.moves[id]) {
                  const res = this.handleAction({ isHost: false, playerId: id }, {
                    type: 'RESOLVE_EVENT',
                    sub: 'PICK_MOVE',
                    move: pickRandom(movesList)
                  });
                  if (res.changed) anyChanged = true;
                }
              }
              return { changed: anyChanged };
            }
            if (monarchIsBot) {
              if (ev.stage === 'pick_duelists') {
                if (ev.duelists.length < 2 && others.length >= 2) {
                  const nextPick = others.find((p) => !ev.duelists.includes(p.id));
                  if (nextPick) {
                    return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'TOGGLE_DUELIST', playerId: nextPick.id });
                  }
                }
                if (ev.duelists.length === 2) {
                  return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_DUELISTS' });
                }
              }
              if (ev.stage === 'resolved') {
                return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONTINUE' });
              }
            }
            return { changed: false };
          }

          if (monarchIsBot) {
            if (ev.stage === 'resolved' && ['DISTRIBUTE', 'MOST_LIKELY', 'LOSER', 'ALLIANCE', 'CURSE', 'COWBOY', 'TIME_BOMB', 'PAYBACK', 'ELIMINATION'].includes(key)) {
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONTINUE' });
            }
            if (key === 'DISTRIBUTE' || key === 'MOST_LIKELY') {
              if (!ev.draftTargetId) {
                const valid = others.filter((p) => !this.hasAlliance(this.activeMonarchId, p.id));
                if (valid.length) return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'SELECT_TARGET', targetId: pickRandom(valid).id });
              }
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_TARGET' });
            } else if (key === 'LOSER' || key === 'CURSE') {
              if (!ev.draftTargetId && others.length) {
                return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'SELECT_TARGET', targetId: pickRandom(others).id });
              }
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_TARGET' });
            } else if (key === 'COWBOY') {
              if (!ev.draftTargetId) {
                return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'SELECT_TARGET', targetId: pickRandom(this.players).id });
              }
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_TARGET' });
            } else if (key === 'ALLIANCE' && ev.eligibleTargetIds?.length) {
              if (!ev.draftTargetId) {
                return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'SELECT_TARGET', targetId: pickRandom(ev.eligibleTargetIds) });
              }
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_TARGET' });
            } else if (key === 'PAYBACK' && ev.candidates?.length) {
              if (!ev.draftTargetId) {
                return this.handleAction(monarchActor, {
                  type: 'RESOLVE_EVENT',
                  sub: 'SELECT_CONFIG',
                  targetId: pickRandom(ev.candidates).playerId,
                  multiplier: Math.random() < 0.5 ? 1 : 2
                });
              }
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_WRAAK' });
            } else if (key === 'ELIMINATION') {
              if (ev.stage === 'pick_target' && ev.eligibleTargetIds?.length) {
                if (!ev.draftTargetId) {
                  return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'SELECT_TARGET', targetId: pickRandom(ev.eligibleTargetIds) });
                }
                return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_TARGET' });
              }
              if (ev.stage === 'pick_winner') {
                return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', winner: Math.random() < 0.5 ? 'MONARCH' : 'CHALLENGER' });
              }
            } else if (key === 'ALL_OR_NOTHING') {
              if (ev.stage === 'setup') {
                return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'DRAW' });
              }
              return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT' });
            } else if (key === 'TIME_BOMB') {
              if (ev.stage === 'ready') return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'START' });
              if (ev.stage === 'ticking') return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'FORCE_EXPLODE' });
              if (ev.stage === 'exploded') {
                if (!ev.draftTargetId) {
                  return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'SELECT_TARGET', targetId: pickRandom(this.players).id });
                }
                return this.handleAction(monarchActor, { type: 'RESOLVE_EVENT', sub: 'CONFIRM_TARGET' });
              }
            }
          }
        }
        return { changed: anyChanged };
      }

      default:
        return { changed: false };
    }
  }

  // ==========================================
  // PERSONALIZED STATE SNAPSHOT
  // ==========================================
  getStateFor(viewer) {
    // viewer: { isHost, playerId }
    const monarch = this.getPlayer(this.activeMonarchId);
    const isMonarch = Boolean(viewer.playerId && viewer.playerId === this.activeMonarchId);
    const isDisplayOnly = Boolean(viewer.isHost && this.screenMode === 'livingroom');
    const canControl = isDisplayOnly ? false : Boolean(viewer.isHost || isMonarch);

    // Sanitize secret card in Fuck The Dealer so it stays hidden until stage === 'resolved'
    let eventView = this.currentEvent ? { ...this.currentEvent } : null;
    if (eventView && eventView.key === 'FUCK_THE_DEALER' && eventView.stage !== 'resolved') {
      const canSeeCard = isMonarch || (viewer.isHost && this.screenMode === 'pub');
      if (!canSeeCard) {
        eventView.secretCard = null;
      }
    }

    // Sanitize anonymous votes / RPS moves until resolved
    if (eventView && (eventView.key === 'MANDATE_EXTENSION' || eventView.key === 'DILEMMA')) {
      const votedCount = Object.keys(eventView.votes || {}).length;
      const myVote = viewer.playerId ? eventView.votes[viewer.playerId] || null : null;
      eventView = {
        ...eventView,
        votes: undefined,
        votedCount,
        myVote
      };
      if (eventView.key === 'DILEMMA' && eventView.stage === 'ready') {
        eventView.optionA = null;
        eventView.optionB = null;
      }
    }

    if (eventView && eventView.key === 'ROCK_PAPER_DRINK' && eventView.stage === 'choosing') {
      const confirmedIds = Object.keys(eventView.moves || {});
      const myMove = viewer.playerId ? eventView.moves[viewer.playerId] || null : null;
      eventView = {
        ...eventView,
        moves: undefined,
        confirmedIds,
        myMove
      };
    }

    const scoreboard = this.players
      .map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        received: this.drinksReceived.get(p.id) || 0,
        given: this.drinksGiven.get(p.id) || 0,
        loserSips: this.loserDrinksReceived.get(p.id) || 0,
        isLoser: p.id === this.currentLoserId,
        isMonarch: p.id === this.activeMonarchId,
        isEliminated: this.eliminatedMonarchIds.has(p.id),
        allyId: this.getAllyIdOf(p.id)
      }))
      .sort((a, b) => b.received - a.received);

    // Sanitize revealState during suspense so the outcome isn't leaked early
    let revealView = null;
    if (this.revealState) {
      revealView = {
        id: this.revealState.id,
        kind: this.revealState.kind,
        stage: this.revealState.stage,
        suspenseTitle: this.revealState.suspenseTitle,
        suspenseSubtitle: this.revealState.suspenseSubtitle,
        payload: this.revealState.stage === 'animating' ? this.revealState.payload : null
      };
    }

    let throneDossier = null;
    if (this.phase === 'throne_intro' && monarch) {
      const monarchIdxInBoard = scoreboard.findIndex((p) => p.id === monarch.id);
      const debts = this.getPaybackDebtCandidates(monarch.id)
        .sort((a, b) => b.totalDebt - a.totalDebt)
        .slice(0, 2)
        .map((d) => ({
          name: d.name,
          avatar: this.getPlayer(d.playerId)?.avatar || '🍺',
          totalDebt: d.totalDebt
        }));
      const allyId = this.getAllyIdOf(monarch.id);
      throneDossier = {
        received: this.drinksReceived.get(monarch.id) || 0,
        given: this.drinksGiven.get(monarch.id) || 0,
        rank: monarchIdxInBoard >= 0 ? monarchIdxInBoard + 1 : 1,
        totalPlayers: this.players.length,
        topDebtors: debts,
        allyName: allyId ? this.getPlayer(allyId)?.name || null : null
      };
    }

    return {
      screenMode: this.screenMode,
      isDisplayOnly,
      revealState: revealView,
      throneDossier,
      phase: this.phase,
      eventStep: this.eventStep,
      maxEventsThisRound: this.maxEventsThisRound,
      monarchIndex: this.monarchIndex,
      totalMonarchs: this.monarchOrder.length,
      activeMonarch: monarch ? { id: monarch.id, name: monarch.name, avatar: monarch.avatar } : null,
      isMonarch,
      canControl,
      viewerPlayerId: viewer.playerId || null,
      isHost: Boolean(viewer.isHost),
      isMonarchDoubleDamageActive: this.isMonarchDoubleDamageActive,
      currentLoserId: this.currentLoserId,
      currentLoserName: this.getPlayer(this.currentLoserId)?.name || null,
      alliances: this.alliances.map((a) => ({
        initiatorId: a.initiatorId,
        initiatorName: this.getPlayer(a.initiatorId)?.name,
        receiverId: a.receiverId,
        receiverName: this.getPlayer(a.receiverId)?.name
      })),
      players: this.players.map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        isLoser: p.id === this.currentLoserId,
        isAlliedWithMonarch: this.hasAlliance(this.activeMonarchId, p.id),
        isMonarch: p.id === this.activeMonarchId,
        isEliminated: this.eliminatedMonarchIds.has(p.id),
        received: this.drinksReceived.get(p.id) || 0
      })),
      draftOptions: this.phase === 'event_choice' ? this.draftOptions : [],
      chosenDraftKey: this.phase === 'event_choice' ? this.chosenDraftKey : null,
      currentEvent: eventView,
      lastSummary: this.lastSummary,
      currentIncident: this.currentIncident,
      rebellionState: this.rebellionState,
      recapData: this.recapData,
      taxData: this.taxData,
      scoreboard,
      completedRoundsHistory: this.completedRoundsHistory
    };
  }
}

module.exports = SkinnamaEngine;
