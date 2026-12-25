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
    title: 'Payback (Bloedwraak)',
    badge: 'Wraak',
    icon: '⚡',
    summary: 'Eis vergelding (1× of 2×) van iemand die jou eerder slokken gaf!'
  },
  ELIMINATION: {
    key: 'ELIMINATION',
    category: 'AGGRESSION',
    title: 'De Eliminatie (Kroonroof)',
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
    title: 'Cowboy (Het Referendum)',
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
  constructor({ players, randomOrder = true, intensity = 'normal', onStateChange }) {
    this.players = players.map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar || '🍺',
      isHostPlayer: Boolean(p.isHostPlayer),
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
    return Array.from(maxByGiver.entries()).map(([playerId, maxSip]) => ({
      playerId,
      name: this.getPlayer(playerId)?.name || 'Speler',
      maxSip
    }));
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
      this.launchEvent(chosen);
      return;
    }

    // Steps 0, 2, 3 (and bonus step 4) show the 2-card choice screen
    this.draftOptions = this.buildDraftForStep(this.eventStep);
    this.phase = 'event_choice';
  }

  launchEvent(eventKey) {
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
        this.currentEvent = { ...base, baseSips: sips };
        break;
      }
      case 'MOST_LIKELY': {
        const prompt = quizStore.getRandomSkinnamaPrompt('MOST_LIKELY');
        this.currentEvent = {
          ...base,
          prompt: prompt?.text || 'Wie is het meest waarschijnlijk om vanavond als laatste naar huis te gaan?',
          baseSips: this.scaleSips(2)
        };
        break;
      }
      case 'ROCK_PAPER_DRINK': {
        this.currentEvent = {
          ...base,
          baseSips: this.scaleSips(3),
          stage: 'pick_duelists',
          duelists: []
        };
        break;
      }
      case 'LOSER': {
        this.currentEvent = { ...base };
        break;
      }
      case 'PAYBACK': {
        this.currentEvent = {
          ...base,
          candidates: this.getPaybackCandidates(this.activeMonarchId)
        };
        break;
      }
      case 'ELIMINATION': {
        const prompt = quizStore.getRandomSkinnamaPrompt('ELIMINATION');
        this.currentEvent = {
          ...base,
          prompt: prompt?.text || 'Speel een Best-of-3 Steen, Papier, Schaar om de kroon!',
          eligibleTargetIds: this.getFutureMonarchIds(),
          stage: 'pick_target',
          targetId: null
        };
        break;
      }
      case 'ALLIANCE': {
        this.currentEvent = {
          ...base,
          eligibleTargetIds: this.getFutureMonarchIds()
        };
        break;
      }
      case 'CURSE': {
        const prompt = quizStore.getRandomSkinnamaPrompt('CURSE');
        this.currentEvent = {
          ...base,
          prompt: prompt?.text || "Mag de woorden 'Ja' en 'Nee' niet meer gebruiken."
        };
        break;
      }
      case 'COWBOY': {
        this.currentEvent = {
          ...base,
          baseSips: this.scaleSips(3)
        };
        break;
      }
      case 'BLOOD_DEAL': {
        const stake = this.scaleSips(2);
        this.currentEvent = {
          ...base,
          stakeSips: stake,
          revengeSips: Math.ceil(stake * 1.5),
          stage: 'pick_victim',
          victimId: null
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
          votes: {} // playerId -> 'KEEP' | 'DEPOSE'
        };
        break;
      }
      case 'ALL_OR_NOTHING': {
        this.currentEvent = {
          ...base,
          stage: 'setup', // setup -> result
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
          stage: 'ready', // ready -> ticking -> exploded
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
          challengerId: null,
          firstGuess: null,
          hint: null,
          secondGuess: null
        };
        break;
      }
      case 'HIGHER_LOWER_TRAIN': {
        const firstCard = drawRandomCard();
        const others = this.players.filter((p) => p.id !== this.activeMonarchId);
        this.currentEvent = {
          ...base,
          currentCard: firstCard,
          previousCard: null,
          pot: this.scaleSips(2),
          streak: 0,
          turnIndex: 0,
          turnOrder: [this.activeMonarchId, ...others.map((p) => p.id)],
          lastOutcome: null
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
          votes: {} // playerId -> 'A' | 'B'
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
      categoryCounts: { ...this.roundStats.categoryCounts }
    };

    this.phase = 'round_recap';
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
    return actor.isHost || actor.playerId === this.activeMonarchId;
  }

  handleAction(actor, action) {
    if (!action || !action.type) return { error: 'Ongeldige actie.' };

    switch (action.type) {
      case 'ENTER_THRONE': {
        if (this.phase !== 'throne_intro' || !this.canActAsMonarch(actor)) return {};
        this.startNextStep();
        return { changed: true };
      }

      case 'PICK_DRAFT': {
        if (this.phase !== 'event_choice' || !this.canActAsMonarch(actor)) return {};
        const valid = this.draftOptions.find((o) => o.key === action.eventKey);
        if (!valid) return {};
        this.launchEvent(valid.key);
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
        this.rebellionState.rolled = true;
        this.rebellionState.chancePct = Math.round(prob * 100);
        this.rebellionState.success = success;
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

    if (key === 'DISTRIBUTE' || key === 'MOST_LIKELY') {
      if (!this.canActAsMonarch(actor)) return {};
      const target = this.getPlayer(action.targetId);
      if (!target || target.id === this.activeMonarchId || this.hasAlliance(this.activeMonarchId, target.id)) {
        return {};
      }
      const sips = this.recordDrinks(this.activeMonarchId, target.id, ev.baseSips, key);
      this.completeEventWithSummary({
        category: 'AGGRESSION',
        title: ev.title,
        headline: `${target.name} drinkt ${sips} slokken!`,
        detail: sips > ev.baseSips ? `Inclusief actieve verdubbelaar (basis: ${ev.baseSips}).` : 'Proost!'
      });
      return { changed: true };
    }

    if (key === 'ROCK_PAPER_DRINK') {
      if (!this.canActAsMonarch(actor)) return {};
      if (ev.stage === 'pick_duelists') {
        const ids = Array.isArray(action.duelists) ? action.duelists.slice(0, 2) : [];
        if (ids.length !== 2 || ids[0] === ids[1]) return {};
        ev.duelists = ids;
        ev.stage = 'pick_loser';
        return { changed: true };
      }
      if (ev.stage === 'pick_loser') {
        const loser = this.getPlayer(action.loserId);
        if (!loser || !ev.duelists.includes(loser.id)) return {};
        const winnerId = ev.duelists.find((id) => id !== loser.id);
        const sips = this.recordDrinks(winnerId, loser.id, ev.baseSips, 'ROCK_PAPER_DRINK');
        this.completeEventWithSummary({
          category: 'AGGRESSION',
          title: '🖐️ Steen, Papier, Zat',
          headline: `${loser.name} verliest het duel en drinkt ${sips} slokken!`,
          detail: `${this.getPlayer(winnerId)?.name || 'Winnaar'} wint aan tafel.`
        });
        return { changed: true };
      }
    }

    if (key === 'LOSER') {
      if (!this.canActAsMonarch(actor)) return {};
      const target = this.getPlayer(action.targetId);
      if (!target) return {};
      this.currentLoserId = target.id;
      this.completeEventWithSummary({
        category: 'AGGRESSION',
        title: '🎯 De Loser is Gekozen',
        headline: `${target.name} is vanaf nu DE LOSER!`,
        detail: 'Alle slokken waarbij deze speler betrokken is tellen DUBBEL (2×)!'
      });
      return { changed: true };
    }

    if (key === 'PAYBACK') {
      if (!this.canActAsMonarch(actor)) return {};
      const cand = ev.candidates.find((c) => c.playerId === action.targetId);
      if (!cand) return {};
      const mult = action.multiplier === 2 ? 2 : 1;
      const baseSips = cand.maxSip * mult;
      const sips = this.recordDrinks(this.activeMonarchId, cand.playerId, baseSips, 'PAYBACK');
      this.settlePaybackDebt(cand.playerId, this.activeMonarchId);
      this.completeEventWithSummary({
        category: 'AGGRESSION',
        title: '⚡ Payback (Bloedwraak)',
        headline: `${cand.name} krijgt ${sips} wraakslokken terug!`,
        detail: `${mult}× vergelding geëist — de oude rekening is nu vereffend.`
      });
      return { changed: true };
    }

    if (key === 'ELIMINATION') {
      if (!this.canActAsMonarch(actor)) return {};
      if (ev.stage === 'pick_target') {
        if (!ev.eligibleTargetIds.includes(action.targetId)) return {};
        ev.targetId = action.targetId;
        ev.stage = 'pick_winner';
        return { changed: true };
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
        if (monarchWon) {
          this.eliminatedMonarchIds.add(target.id);
          const sips = this.recordDrinks(this.activeMonarchId, target.id, 4, 'ELIMINATION_WIN');
          this.completeEventWithSummary({
            category: 'AGGRESSION',
            title: '👑 KROONROOF GESLAAGD!',
            headline: `${target.name} verliest de troon én drinkt ${sips} slokken!`,
            detail: `${target.name} wordt dit spel geen Skinnamarink meer.`
          });
        } else {
          const sips = this.recordDrinks(target.id, this.activeMonarchId, 5, 'ELIMINATION_FAIL');
          this.completeEventWithSummary({
            category: 'AGGRESSION',
            title: '🤡 STAATSGREEP MISLUKT!',
            headline: `${monarch.name} faalt en drinkt zelf ${sips} strafslokken!`,
            detail: `${target.name} behoudt het recht op de troon.`
          });
        }
        return { changed: true };
      }
    }

    if (key === 'ALLIANCE') {
      if (!this.canActAsMonarch(actor)) return {};
      if (!ev.eligibleTargetIds.includes(action.targetId)) return {};
      const target = this.getPlayer(action.targetId);
      this.alliances.push({ initiatorId: this.activeMonarchId, receiverId: target.id });
      this.roundStats.alliancesFormed += 1;
      this.completeEventWithSummary({
        category: 'POLITICS',
        title: '🤝 Vredesverdrag Gesloten',
        headline: `${this.getPlayer(this.activeMonarchId)?.name} & ${target.name} zijn bondgenoten!`,
        detail: 'Jullie kunnen elkaar geen directe slokken geven en zijn loyaal bij stemmingen en opstanden.'
      });
      return { changed: true };
    }

    if (key === 'CURSE') {
      if (!this.canActAsMonarch(actor)) return {};
      const target = this.getPlayer(action.targetId);
      if (!target) return {};
      this.completeEventWithSummary({
        category: 'POLITICS',
        title: '📜 Nieuwe Regel van Kracht',
        headline: `${target.name}: "${ev.prompt}"`,
        detail: 'Elke overtreding aan tafel = direct 2 strafslokken!'
      });
      return { changed: true };
    }

    if (key === 'COWBOY') {
      if (!this.canActAsMonarch(actor)) return {};
      const target = this.getPlayer(action.targetId);
      if (!target) return {};
      const sips = this.recordDrinks(this.activeMonarchId, target.id, ev.baseSips, 'COWBOY');
      this.completeEventWithSummary({
        category: 'POLITICS',
        title: '🤠 PANG! Het Referendum',
        headline: `${target.name} had de meeste pistolen en drinkt ${sips} slokken!`,
        detail: 'De tafel heeft gesproken.'
      });
      return { changed: true };
    }

    if (key === 'BLOOD_DEAL') {
      if (ev.stage === 'pick_victim') {
        if (!this.canActAsMonarch(actor)) return {};
        const victim = this.getPlayer(action.targetId);
        if (!victim || victim.id === this.activeMonarchId || this.hasAlliance(this.activeMonarchId, victim.id)) {
          return {};
        }
        const paid = this.recordDrinks(this.activeMonarchId, victim.id, ev.stakeSips, 'BLOOD_DEAL_STAKE');
        ev.victimId = victim.id;
        ev.paidSips = paid;
        ev.stage = 'pick_revenge';
        return { changed: true };
      }
      if (ev.stage === 'pick_revenge') {
        // Victim OR Host/Monarch can pick who gets revenge sips
        if (!actor.isHost && actor.playerId !== ev.victimId && actor.playerId !== this.activeMonarchId) return {};
        const target = this.getPlayer(action.targetId);
        if (!target || target.id === ev.victimId) return {};
        const revSips = this.recordDrinks(ev.victimId, target.id, ev.revengeSips, 'BLOOD_DEAL_REVENGE');
        this.completeEventWithSummary({
          category: 'POLITICS',
          title: '🩸 Bloeddeal Voltooid',
          headline: `${target.name} incasseert ${revSips} vergeldingsslokken!`,
          detail: `${this.getPlayer(ev.victimId)?.name} nam ${ev.paidSips} inzet-slokken en sloeg keihard terug.`
        });
        return { changed: true };
      }
    }

    if (key === 'MANDATE_EXTENSION') {
      if (action.sub === 'VOTE') {
        const pid = actor.playerId;
        if (!pid || !ev.eligibleVoterIds.includes(pid)) return {};
        let vote = action.vote === 'DEPOSE' ? 'DEPOSE' : 'KEEP';
        // Active ally is locked from voting DEPOSE
        if (pid === ev.allyId && vote === 'DEPOSE') {
          vote = 'KEEP';
        }
        ev.votes[pid] = vote;
        if (Object.keys(ev.votes).length >= ev.eligibleVoterIds.length) {
          this.resolveMandateExtension();
        }
        return { changed: true };
      }
      if (action.sub === 'CLOSE_VOTE' && this.canActAsMonarch(actor)) {
        this.resolveMandateExtension();
        return { changed: true };
      }
    }

    if (key === 'ALL_OR_NOTHING') {
      if (!this.canActAsMonarch(actor)) return {};
      if (ev.stage === 'setup') {
        const color = action.color === 'BLACK' ? 'BLACK' : 'RED';
        const stake = Math.min(2, Math.max(0, Number(action.stake) || 0));
        const winChance = stake === 2 ? 0.75 : stake === 1 ? 0.62 : 0.5;
        if (stake > 0) {
          this.recordDrinks(null, this.activeMonarchId, stake, 'ALL_OR_NOTHING_STAKE', false);
        }
        const won = Math.random() < winChance;
        const drawnColor = won ? color : color === 'RED' ? 'BLACK' : 'RED';
        ev.chosenColor = color;
        ev.stake = stake;
        ev.winChancePct = Math.round(winChance * 100);
        ev.drawnCard = drawRandomCard(drawnColor);
        ev.won = won;
        ev.stage = 'result';
        if (won) {
          this.isMonarchDoubleDamageActive = true;
        }
        return { changed: true };
      }
      if (ev.stage === 'result') {
        if (ev.won) {
          this.completeEventWithSummary({
            category: 'STRATEGY',
            title: '🔥 STATUS HOOGMOED ACTIEF!',
            headline: 'Gok gewonnen! Dubbele schade voor de rest van je bewind!',
            detail: 'Alle slokken die jij deze ronde uitdeelt tellen vanaf nu DUBBEL (2×)!'
          });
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
      if (ev.stage === 'exploded' && action.sub === 'PICK_LOSER') {
        const target = this.getPlayer(action.targetId);
        if (!target) return {};
        const sips = this.recordDrinks(null, target.id, ev.baseSips, 'TIME_BOMB');
        this.completeEventWithSummary({
          category: 'CHAOS',
          title: '💥 BOEM! De Tijdbom',
          headline: `${target.name} had de bom en drinkt ${sips} slokken!`,
          detail: `Categorie was: ${ev.categoryWord}.`
        });
        return { changed: true };
      }
    }

    if (key === 'FUCK_THE_DEALER') {
      if (ev.stage === 'pick_challenger') {
        if (!this.canActAsMonarch(actor)) return {};
        const ch = this.getPlayer(action.targetId);
        if (!ch || ch.id === this.activeMonarchId) return {};
        ev.challengerId = ch.id;
        ev.stage = 'guess_1';
        return { changed: true };
      }
      if (ev.stage === 'guess_1' || ev.stage === 'guess_2') {
        if (!actor.isHost && actor.playerId !== ev.challengerId && actor.playerId !== this.activeMonarchId) return {};
        const guess = Number(action.rankValue);
        if (!Number.isInteger(guess) || guess < 2 || guess > 14) return {};
        const actual = ev.secretCard.value;

        if (ev.stage === 'guess_1') {
          ev.firstGuess = guess;
          if (guess === actual) {
            const sips = this.recordDrinks(ev.challengerId, this.activeMonarchId, 4, 'FTD_DEALER_LOSE');
            this.completeEventWithSummary({
              category: 'CHAOS',
              title: '🎴 Fuck the Dealer — IN ÉÉN KEER RAAK!',
              headline: `De kaart was ${ev.secretCard.label}! Dealer drinkt ${sips} slokken!`,
              detail: `${this.getPlayer(ev.challengerId)?.name} raadde het direct goed!`,
              card: ev.secretCard
            });
          } else {
            ev.hint = actual > guess ? 'HOGER' : 'LAGER';
            ev.stage = 'guess_2';
          }
          return { changed: true };
        }

        if (ev.stage === 'guess_2') {
          ev.secondGuess = guess;
          if (guess === actual) {
            const sips = this.recordDrinks(ev.challengerId, this.activeMonarchId, 2, 'FTD_DEALER_LOSE');
            this.completeEventWithSummary({
              category: 'CHAOS',
              title: '🎴 Fuck the Dealer — 2e Poging Raak!',
              headline: `De kaart was ${ev.secretCard.label}! Dealer drinkt ${sips} slokken!`,
              detail: `${this.getPlayer(ev.challengerId)?.name} verslaat de Dealer!`,
              card: ev.secretCard
            });
          } else {
            const diff = Math.min(4, Math.max(1, Math.abs(actual - guess)));
            const sips = this.recordDrinks(this.activeMonarchId, ev.challengerId, diff, 'FTD_CHALLENGER_LOSE');
            this.completeEventWithSummary({
              category: 'CHAOS',
              title: '🎴 Fuck the Dealer — Mis!',
              headline: `De kaart was ${ev.secretCard.label}! ${this.getPlayer(ev.challengerId)?.name} drinkt ${sips} slokken!`,
              detail: `Verschil was ${Math.abs(actual - guess)} (max 4 basisslokken).`,
              card: ev.secretCard
            });
          }
          return { changed: true };
        }
      }
    }

    if (key === 'HIGHER_LOWER_TRAIN') {
      const currentPlayerId = ev.turnOrder[ev.turnIndex % ev.turnOrder.length];
      if (!actor.isHost && actor.playerId !== currentPlayerId && actor.playerId !== this.activeMonarchId) return {};
      if (action.sub === 'STOP' && ev.streak >= 3) {
        this.completeEventWithSummary({
          category: 'CHAOS',
          title: '🚂 Trein Veilig Aangekomen!',
          headline: `${ev.streak} kaarten op rij goed geraden!`,
          detail: 'Niemand hoeft de pot op te drinken — chapeau!',
          card: ev.currentCard
        });
        return { changed: true };
      }

      const guess = action.guess === 'LOWER' ? 'LOWER' : 'HIGHER';
      const nextCard = drawRandomCard();
      const prev = ev.currentCard;
      ev.previousCard = prev;
      ev.currentCard = nextCard;

      if (nextCard.value === prev.value) {
        ev.pot += 2;
        ev.lastOutcome = `Gelijk (${nextCard.label})! +2 slokken in de pot (nu ${ev.pot}).`;
        ev.turnIndex += 1;
        return { changed: true };
      }

      const correct = (guess === 'HIGHER' && nextCard.value > prev.value) ||
                      (guess === 'LOWER' && nextCard.value < prev.value);

      if (correct) {
        ev.streak += 1;
        ev.lastOutcome = `Goed! ${nextCard.label} was ${guess === 'HIGHER' ? 'hoger' : 'lager'}.`;
        ev.turnIndex += 1;
        if (ev.streak >= 5) {
          this.completeEventWithSummary({
            category: 'CHAOS',
            title: '🚂 Trein Voltooid!',
            headline: '5 keer op rij goed geraden! Niemand drinkt!',
            detail: `Laatste kaart: ${nextCard.label}.`,
            card: nextCard
          });
        }
        return { changed: true };
      } else {
        const sips = this.recordDrinks(null, currentPlayerId, ev.pot, 'HIGHER_LOWER_FAIL');
        this.completeEventWithSummary({
          category: 'CHAOS',
          title: '🚂 Ontspoord!',
          headline: `${this.getPlayer(currentPlayerId)?.name} gokte fout op ${nextCard.label} en drinkt ${sips} slokken!`,
          detail: `Vorige kaart was ${prev.label}.`,
          card: nextCard
        });
        return { changed: true };
      }
    }

    if (key === 'DILEMMA') {
      if (action.sub === 'VOTE') {
        const pid = actor.playerId;
        if (!pid) return {};
        ev.votes[pid] = action.choice === 'B' ? 'B' : 'A';
        if (Object.keys(ev.votes).length >= this.players.length) {
          this.resolveDilemma();
        }
        return { changed: true };
      }
      if (action.sub === 'CLOSE_VOTE' && this.canActAsMonarch(actor)) {
        this.resolveDilemma();
        return { changed: true };
      }
    }

    return {};
  }

  resolveMandateExtension() {
    const ev = this.currentEvent;
    const vals = Object.values(ev.votes);
    const keepCount = vals.filter((v) => v === 'KEEP').length;
    const deposeCount = vals.filter((v) => v === 'DEPOSE').length;
    const approved = keepCount >= deposeCount;
    if (approved) {
      this.maxEventsThisRound += 1;
    }
    this.completeEventWithSummary({
      category: 'POLITICS',
      title: '⏳ Uitslag: Het Eeuwige Bewind',
      headline: approved ? 'Mandaat VERLENGD! (+1 extra event!)' : 'Mandaat AFGEWEZEN!',
      detail: `Stemmen: ${keepCount}× Laat Regeren vs ${deposeCount}× Zet Af.`
    });
  }

  resolveDilemma() {
    const ev = this.currentEvent;
    const aVoters = Object.entries(ev.votes).filter(([, v]) => v === 'A').map(([id]) => id);
    const bVoters = Object.entries(ev.votes).filter(([, v]) => v === 'B').map(([id]) => id);

    if (aVoters.length === bVoters.length || (aVoters.length === 0 && bVoters.length === 0)) {
      this.completeEventWithSummary({
        category: 'CHAOS',
        title: '⚖️ Het Dilemma — Gelijkspel!',
        headline: `Gelijkspel (${aVoters.length} vs ${bVoters.length})! Niemand drinkt!`,
        detail: `A: "${ev.optionA}" • B: "${ev.optionB}"`
      });
      return;
    }

    const minority = aVoters.length < bVoters.length ? aVoters : bVoters;
    const minorityNames = minority.map((id) => {
      const sips = this.recordDrinks(null, id, ev.baseSips, 'DILEMMA_MINORITY');
      return `${this.getPlayer(id)?.name} (${sips})`;
    });

    this.completeEventWithSummary({
      category: 'CHAOS',
      title: '⚖️ Het Dilemma — Minderheid Drinkt!',
      headline: `Minderheid: ${minorityNames.join(', ')}`,
      detail: `Uitslag: ${aVoters.length}× Optie A vs ${bVoters.length}× Optie B.`
    });
  }

  // ==========================================
  // PERSONALIZED STATE SNAPSHOT
  // ==========================================
  getStateFor(viewer) {
    // viewer: { isHost, playerId }
    const monarch = this.getPlayer(this.activeMonarchId);
    const isMonarch = viewer.playerId && viewer.playerId === this.activeMonarchId;
    const canControl = Boolean(viewer.isHost || isMonarch);

    // Sanitize secret card in Fuck The Dealer so only Dealer/Host sees it before reveal
    let eventView = this.currentEvent ? { ...this.currentEvent } : null;
    if (eventView && eventView.key === 'FUCK_THE_DEALER') {
      const canSeeCard = isMonarch || viewer.isHost;
      if (!canSeeCard) {
        eventView.secretCard = null;
      }
    }

    // Sanitize anonymous votes until closed
    if (eventView && (eventView.key === 'MANDATE_EXTENSION' || eventView.key === 'DILEMMA')) {
      const votedCount = Object.keys(eventView.votes || {}).length;
      const myVote = viewer.playerId ? eventView.votes[viewer.playerId] || null : null;
      eventView = {
        ...eventView,
        votes: undefined,
        votedCount,
        myVote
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

    return {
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
