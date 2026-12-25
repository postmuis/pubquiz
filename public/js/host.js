const LETTERS = ['A', 'B', 'C', 'D'];
const COLORS = ['var(--opt-0)', 'var(--opt-1)', 'var(--opt-2)', 'var(--opt-3)'];

const socket = io();

let categoriesData = [];
let selectedCategories = new Set();
let selectedGameMode = 'pubquiz'; // 'pubquiz' | 'blitz' | 'hardcore'
let currentPin = null;
let countdownInterval = null;
let currentQuestionOptions = [];

// Screen mode state
let selectedMode = 'livingroom'; // 'livingroom' | 'pub'
let activeRoomMode = 'livingroom';
let hostAnsweredCurrent = false;
let hostPickedIndex = null;
let hostJokerArmed = false;

const btnModeLivingroom = document.getElementById('btnModeLivingroom');
const btnModePub = document.getElementById('btnModePub');
const hostPlayerSetup = document.getElementById('hostPlayerSetup');

function setSelectedMode(mode) {
  selectedMode = mode;
  btnModeLivingroom.classList.toggle('active', mode === 'livingroom');
  btnModePub.classList.toggle('active', mode === 'pub');
  hostPlayerSetup.classList.toggle('hidden', mode !== 'pub');
}

btnModeLivingroom.addEventListener('click', () => setSelectedMode('livingroom'));
btnModePub.addEventListener('click', () => setSelectedMode('pub'));

// Game mode selection
function updateGameModePanels() {
  const isSkinnama = selectedGameMode === 'skinnamadrink';
  document.getElementById('pubquizConfigPanel').classList.toggle('hidden', isSkinnama);
  document.getElementById('questionCountWrap').classList.toggle('hidden', isSkinnama);
  document.getElementById('skinnamaConfigPanel').classList.toggle('hidden', !isSkinnama);
  if (isSkinnama) {
    document.getElementById('btnOpenTable').disabled = false;
  } else {
    renderCategories();
  }
}

document.querySelectorAll('.gamemode-card').forEach((card) => {
  card.addEventListener('click', () => {
    selectedGameMode = card.dataset.gamemode;
    document.querySelectorAll('.gamemode-card').forEach((c) => {
      c.classList.toggle('active', c.dataset.gamemode === selectedGameMode);
    });
    updateGameModePanels();
  });
});

// Views
const views = {
  library: document.getElementById('viewLibrary'),
  lobby: document.getElementById('viewLobby'),
  question: document.getElementById('viewQuestion'),
  leaderboard: document.getElementById('viewLeaderboard'),
  podium: document.getElementById('viewPodium'),
  skinnama: document.getElementById('viewSkinnama')
};

function showView(name) {
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle('hidden', key !== name);
  });
  document.getElementById('topbarActions').classList.toggle('hidden', name !== 'library');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ==========================================
// 1. CATEGORIES & GAME MODE SETUP
// ==========================================
async function loadCategories() {
  try {
    const res = await fetch('/api/categories');
    const data = await res.json();
    categoriesData = data.categories || [];
    // Default: select all categories on first load
    if (selectedCategories.size === 0) {
      categoriesData.forEach((c) => selectedCategories.add(c.category));
    } else {
      // Remove any categories that no longer exist
      const valid = new Set(categoriesData.map((c) => c.category));
      for (const c of Array.from(selectedCategories)) {
        if (!valid.has(c)) selectedCategories.delete(c);
      }
    }
    showLibraryError('');
    renderCategories();
  } catch {
    showLibraryError('Kon de categorieën niet ophalen uit de database.');
  }
}

function showLibraryError(msg) {
  const el = document.getElementById('libraryError');
  el.textContent = msg;
  el.classList.toggle('hidden', !msg);
}

function renderCategories() {
  const container = document.getElementById('categoryChips');
  const summaryEl = document.getElementById('categorySummary');
  const openBtn = document.getElementById('btnOpenTable');

  if (!categoriesData.length) {
    container.innerHTML = `<p style="color:var(--text-muted);">Geen vragen gevonden in <code class="mono">data/pubquiz.db</code>.</p>`;
    summaryEl.textContent = '0 vragen beschikbaar';
    openBtn.disabled = true;
    return;
  }

  const matchingCount = categoriesData
    .filter((c) => selectedCategories.has(c.category))
    .reduce((sum, c) => sum + c.count, 0);

  summaryEl.textContent =
    selectedCategories.size === 0
      ? 'Selecteer minimaal 1 categorie om te starten.'
      : `${selectedCategories.size} van ${categoriesData.length} categorieën gekozen • ${matchingCount} vragen beschikbaar`;

  openBtn.disabled = matchingCount === 0;

  container.innerHTML = categoriesData
    .map((c) => {
      const isSelected = selectedCategories.has(c.category);
      return `
        <button type="button" class="category-chip ${isSelected ? 'selected' : ''}" onclick="toggleCategory('${escapeHtml(c.category).replace(/'/g, "\\'")}')">
          <span>${isSelected ? '✓' : '+'} ${escapeHtml(c.category)}</span>
          <span class="category-count">${c.count}</span>
        </button>`;
    })
    .join('');
}

window.toggleCategory = (cat) => {
  if (selectedCategories.has(cat)) {
    selectedCategories.delete(cat);
  } else {
    selectedCategories.add(cat);
  }
  renderCategories();
};

document.getElementById('btnSelectAllCats').addEventListener('click', () => {
  categoriesData.forEach((c) => selectedCategories.add(c.category));
  renderCategories();
});

document.getElementById('btnClearCats').addEventListener('click', () => {
  selectedCategories.clear();
  renderCategories();
});

document.getElementById('btnRefreshQuizzes').addEventListener('click', () => loadCategories());

document.getElementById('btnOpenTable').addEventListener('click', () => {
  const hostName = document.getElementById('hostPlayerName').value.trim() || 'Quizmaster';
  const hostAvatar = document.getElementById('hostPlayerAvatar').value || '🎙️';
  const questionCount = document.getElementById('questionCountSelect').value;
  const skinnamaOptions = {
    intensity: document.getElementById('skinnamaIntensity').value,
    randomOrder: document.getElementById('skinnamaRandomOrder').checked
  };

  socket.emit('host:create_room', {
    hostOrigin: window.location.origin,
    mode: selectedMode,
    gameMode: selectedGameMode,
    categories: Array.from(selectedCategories),
    questionCount,
    skinnamaOptions,
    hostName,
    hostAvatar
  });
});

// ==========================================
// 2. HOSTING & LIVE GAME FLOW
// ==========================================

socket.on('host:error', ({ message }) => {
  alert(message);
});

socket.on('host:room_created', ({ pin, mode, quiz, joinUrl, qrDataUrl, players }) => {
  currentPin = pin;
  activeRoomMode = mode || 'livingroom';
  document.getElementById('lobbyPin').textContent = pin;
  document.getElementById('lobbyJoinUrl').textContent = joinUrl;
  document.getElementById('lobbyQr').src = qrDataUrl;
  document.getElementById('lobbyQuizTitle').textContent = quiz.title;
  document.getElementById('lobbyQuizMeta').textContent = `${quiz.questionCount} vragen • ${quiz.description || 'De tap staat open'}`;
  document.getElementById('lobbyModeBadge').textContent =
    activeRoomMode === 'pub'
      ? '🍻 Kroeg-modus • Vragen op telefoons & Host speelt mee'
      : '🛋️ Huiskamer-modus • Vragen alleen op dit scherm';
  renderLobbyPlayers(players);
  showView('lobby');
});

socket.on('host:players_updated', ({ players }) => {
  renderLobbyPlayers(players);
});

function renderLobbyPlayers(players) {
  const connected = players.filter((p) => p.connected);
  document.getElementById('lobbyPlayerCount').textContent = connected.length;
  document.getElementById('lobbyEmptyHint').classList.toggle('hidden', players.length > 0);

  document.getElementById('lobbyPlayers').innerHTML = players
    .map(
      (p) => `
      <div class="player-chip ${p.connected ? '' : 'disconnected'}">
        <span style="font-size:1.2rem;">${escapeHtml(p.avatar || '🍺')}</span>
        <span>${escapeHtml(p.name)}</span>
        ${p.isHostPlayer ? '<span class="badge" style="padding:2px 7px; font-size:0.68rem;">HOST</span>' : `<button class="kick-btn" title="Verwijder team" onclick="kickPlayer('${p.id}')">×</button>`}
      </div>`
    )
    .join('');
}

window.kickPlayer = (playerId) => {
  socket.emit('host:kick_player', { playerId });
};

document.getElementById('btnStartGame').addEventListener('click', () => {
  socket.emit('host:start_quiz');
});

document.getElementById('btnLeaveLobby').addEventListener('click', () => {
  window.location.reload();
});

// Host Joker toggle for pub mode
const btnHostJoker = document.getElementById('btnHostJoker');
btnHostJoker.addEventListener('click', () => {
  if (hostAnsweredCurrent) return;
  hostJokerArmed = !hostJokerArmed;
  btnHostJoker.textContent = hostJokerArmed ? '🃏 Speel Joker (2×): AAN' : '🃏 Speel Joker (2×): UIT';
  btnHostJoker.classList.toggle('btn-primary', hostJokerArmed);
  btnHostJoker.classList.toggle('btn-secondary', !hostJokerArmed);
});

window.submitHostAnswer = (idx) => {
  if (activeRoomMode !== 'pub' || hostAnsweredCurrent) return;
  hostAnsweredCurrent = true;
  hostPickedIndex = idx;

  socket.emit('host:submit_answer', { answerIndex: idx, useJoker: hostJokerArmed });

  // Update visual selection
  currentQuestionOptions.forEach((_, i) => {
    const el = document.getElementById(`hostOption_${i}`);
    if (el) {
      el.classList.remove('clickable');
      if (i === idx) el.classList.add('host-picked');
    }
  });

  document.getElementById('hostPlayHint').textContent = hostJokerArmed
    ? `🃏 Antwoord ${LETTERS[idx]} ingeleverd met Joker (2×)! Wachten op de rest...`
    : `✅ Antwoord ${LETTERS[idx]} ingeleverd! Wachten op de rest...`;
  btnHostJoker.classList.add('hidden');
};

// Question phase
socket.on('host:question', (data) => {
  clearInterval(countdownInterval);
  currentQuestionOptions = data.options;
  activeRoomMode = data.mode || activeRoomMode;
  hostAnsweredCurrent = false;
  hostPickedIndex = null;
  hostJokerArmed = false;

  document.getElementById('qProgress').textContent = `Vraag ${data.questionIndex + 1} / ${data.totalQuestions}`;
  document.getElementById('qAnswerCount').textContent = `${data.answeredCount} / ${data.totalPlayers} binnen`;
  document.getElementById('qCategory').textContent = data.category || 'Algemeen';
  document.getElementById('qText').textContent = data.text;

  document.getElementById('qJokerBadge').classList.add('hidden');
  document.getElementById('hostResultBanner').classList.add('hidden');
  document.getElementById('btnEndQuestion').classList.remove('hidden');
  document.getElementById('btnShowLeaderboard').classList.add('hidden');

  const hostPlayBar = document.getElementById('hostPlayBar');
  if (data.hostCanPlay) {
    hostPlayBar.classList.remove('hidden');
    document.getElementById('hostPlayHint').textContent = '🍻 Jij speelt mee! Klik op een antwoord hieronder om jouw keuze vast te leggen.';
    btnHostJoker.classList.toggle('hidden', !data.hostJokerAvailable);
    btnHostJoker.textContent = '🃏 Speel Joker (2×): UIT';
    btnHostJoker.classList.remove('btn-primary');
    btnHostJoker.classList.add('btn-secondary');
  } else {
    hostPlayBar.classList.add('hidden');
  }

  const grid = document.getElementById('qOptionsGrid');
  grid.innerHTML = data.options
    .map(
      (opt, idx) => `
      <div class="coaster-option opt-${idx} ${data.hostCanPlay ? 'clickable' : ''}" id="hostOption_${idx}" ${data.hostCanPlay ? `onclick="submitHostAnswer(${idx})"` : ''}>
        <div class="coaster-bar-bg" id="hostBar_${idx}"></div>
        <div class="coaster-left">
          <span class="letter-stamp">${LETTERS[idx]}</span>
          <span>${escapeHtml(opt)}</span>
        </div>
        <span class="vote-badge hidden" id="hostVotes_${idx}">0</span>
      </div>`
    )
    .join('');

  const start = Date.now();
  const totalMs = data.timeLimit * 1000;
  const timerEl = document.getElementById('qTimer');
  const barEl = document.getElementById('qProgressBar');
  timerEl.classList.remove('urgent');
  timerEl.textContent = data.timeLimit;
  barEl.style.width = '100%';

  countdownInterval = setInterval(() => {
    const elapsed = Date.now() - start;
    const remainingMs = Math.max(0, totalMs - elapsed);
    const remainingSec = Math.ceil(remainingMs / 1000);
    timerEl.textContent = remainingSec;
    barEl.style.width = `${(remainingMs / totalMs) * 100}%`;
    if (remainingSec <= 5) {
      timerEl.classList.add('urgent');
    }
    if (remainingMs <= 0) {
      clearInterval(countdownInterval);
    }
  }, 100);

  showView('question');
});

socket.on('host:answer_progress', ({ answeredCount, totalPlayers }) => {
  document.getElementById('qAnswerCount').textContent = `${answeredCount} / ${totalPlayers} binnen`;
});

document.getElementById('btnEndQuestion').addEventListener('click', () => {
  socket.emit('host:end_question');
});

// Reveal phase
socket.on('host:reveal', ({ correctIndex, counts, jokersPlayed, hostResult, isLastQuestion }) => {
  clearInterval(countdownInterval);
  hostAnsweredCurrent = true;
  document.getElementById('qTimer').classList.remove('urgent');
  document.getElementById('btnEndQuestion').classList.add('hidden');
  document.getElementById('hostPlayBar').classList.add('hidden');

  if (jokersPlayed > 0) {
    const jb = document.getElementById('qJokerBadge');
    jb.textContent = `🃏 ${jokersPlayed} ${jokersPlayed === 1 ? 'Joker' : 'Jokers'} ingezet!`;
    jb.classList.remove('hidden');
  }

  if (hostResult) {
    const banner = document.getElementById('hostResultBanner');
    banner.classList.remove('hidden', 'correct', 'wrong');
    if (hostResult.isCorrect) {
      banner.classList.add('correct');
      banner.innerHTML = `<span>${hostResult.jokerUsed ? '🃏 Joker raak! Dubbele punten!' : '🍻 Goed geantwoord!'}</span><span class="mono">+${hostResult.pointsEarned} pt (Totaal: ${hostResult.totalScore} pt • Plek ${hostResult.rank}/${hostResult.totalPlayers})</span>`;
    } else {
      banner.classList.add('wrong');
      const deltaStr = hostResult.pointsEarned < 0 ? `${hostResult.pointsEarned} pt` : '+0 pt';
      banner.innerHTML = `<span>${!hostResult.answered ? '⏰ Je hebt niet op tijd geantwoord.' : hostResult.jokerUsed ? '😬 Helaas mis — Joker verloren!' : '😬 Helaas, mis!'}</span><span class="mono">${deltaStr} (Totaal: ${hostResult.totalScore} pt • Plek ${hostResult.rank}/${hostResult.totalPlayers})</span>`;
    }
  }

  const btnLb = document.getElementById('btnShowLeaderboard');
  btnLb.textContent = isLastQuestion ? 'Bekijk Eindstand 🏆' : 'Tussenstand →';
  btnLb.classList.remove('hidden');

  const totalVotes = counts.reduce((sum, c) => sum + c, 0);

  currentQuestionOptions.forEach((_, idx) => {
    const tile = document.getElementById(`hostOption_${idx}`);
    const badge = document.getElementById(`hostVotes_${idx}`);
    const bar = document.getElementById(`hostBar_${idx}`);
    if (!tile || !badge) return;

    tile.classList.remove('clickable');
    const count = counts[idx] || 0;
    const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;

    badge.textContent = `${count} (${pct}%)`;
    badge.classList.remove('hidden');
    if (bar) {
      bar.style.width = `${pct}%`;
    }

    if (idx === correctIndex) {
      tile.classList.add('correct-highlight');
    } else {
      tile.classList.add('dimmed');
    }
  });
});

document.getElementById('btnShowLeaderboard').addEventListener('click', () => {
  socket.emit('host:show_leaderboard');
});

// Leaderboard phase
socket.on('host:leaderboard', ({ questionIndex, totalQuestions, leaderboard }) => {
  document.getElementById('lbSubtitle').textContent = `Na vraag ${questionIndex + 1} van ${totalQuestions}`;
  document.getElementById('lbList').innerHTML = leaderboard
    .map(
      (p, idx) => `
      <div class="leaderboard-row">
        <div class="leaderboard-rank">
          <span class="rank-num">${idx + 1}</span>
          <span style="font-size:1.3rem;">${escapeHtml(p.avatar || '🍺')}</span>
          <span>${escapeHtml(p.name)}</span>
          ${p.usedJokerCurrent ? '<span class="badge" style="padding:2px 8px; font-size:0.7rem;">🃏 2×</span>' : ''}
        </div>
        <div class="mono">
          ${p.lastDelta > 0 ? `<span style="color:var(--success); margin-right:10px;">+${p.lastDelta}</span>` : ''}
          <span>${p.score} pt</span>
        </div>
      </div>`
    )
    .join('');

  showView('leaderboard');
});

document.getElementById('btnNextQuestion').addEventListener('click', () => {
  socket.emit('host:next_question');
});

// Podium phase
socket.on('host:podium', ({ quizTitle, leaderboard }) => {
  document.getElementById('podiumTitle').textContent = `${quizTitle}`;
  const medals = ['🥇', '🥈', '🥉'];
  const classes = ['first', 'second', 'third'];

  const top3 = leaderboard.slice(0, 3);
  document.getElementById('podiumTop3').innerHTML = top3.length
    ? top3
        .map(
          (p, idx) => `
        <div class="podium-place ${classes[idx]}">
          <div class="podium-medal">${medals[idx]} ${escapeHtml(p.avatar || '🍺')}</div>
          <div class="serif" style="font-size:1.3rem; font-weight:900;">${escapeHtml(p.name)}</div>
          <div class="mono" style="color:var(--brass); font-weight:800; font-size:1.15rem; margin-top:6px;">${p.score} pt</div>
        </div>`
        )
        .join('')
    : '<p style="color:var(--text-muted);">Geen teams in deze sessie.</p>';

  document.getElementById('podiumFullList').innerHTML = leaderboard
    .map(
      (p, idx) => `
      <div class="leaderboard-row">
        <div class="leaderboard-rank">
          <span class="rank-num">${idx + 1}</span>
          <span style="font-size:1.25rem;">${escapeHtml(p.avatar || '🍺')}</span>
          <span>${escapeHtml(p.name)}</span>
        </div>
        <span class="mono">${p.score} pt</span>
      </div>`
    )
    .join('');

  showView('podium');
});

document.getElementById('btnBackToLibrary').addEventListener('click', () => {
  window.location.reload();
});

socket.on('skinnama:state', (state) => {
  showView('skinnama');
  window.renderSkinnama(views.skinnama, state, (action) => {
    socket.emit('skinnama:action', action);
  });
});

// Initial load
loadCategories();
