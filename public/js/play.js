const LETTERS = ['A', 'B', 'C', 'D'];
const AVATARS = ['🍺', '🥨', '🦉', '🎯', '🎸', '🧀', '🦊', '🏆'];

const socket = io();

let countdownInterval = null;
let myPlayerId = sessionStorage.getItem('pubquiz_player_id') || null;
let selectedAvatar = sessionStorage.getItem('pubquiz_avatar') || '🍺';
let jokerArmed = false;

const views = {
  join: document.getElementById('viewJoin'),
  wait: document.getElementById('viewWait'),
  answer: document.getElementById('viewAnswer'),
  locked: document.getElementById('viewLocked'),
  result: document.getElementById('viewResult'),
  podium: document.getElementById('viewPlayerPodium'),
  closed: document.getElementById('viewClosed'),
  skinnama: document.getElementById('viewSkinnama')
};

function showView(name) {
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle('hidden', key !== name);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Render Avatar Picker
function renderAvatarPicker() {
  const picker = document.getElementById('avatarPicker');
  picker.innerHTML = AVATARS.map(
    (emoji) => `
    <button type="button" class="avatar-btn ${selectedAvatar === emoji ? 'selected' : ''}" onclick="pickAvatar('${emoji}')">
      ${emoji}
    </button>`
  ).join('');
}

window.pickAvatar = (emoji) => {
  selectedAvatar = emoji;
  sessionStorage.setItem('pubquiz_avatar', emoji);
  renderAvatarPicker();
};

renderAvatarPicker();

// Pre-fill PIN from URL (?pin=123456)
const params = new URLSearchParams(window.location.search);
const urlPin = params.get('pin');
if (urlPin) {
  document.getElementById('joinPin').value = urlPin;
} else if (sessionStorage.getItem('pubquiz_pin')) {
  document.getElementById('joinPin').value = sessionStorage.getItem('pubquiz_pin');
}

if (sessionStorage.getItem('pubquiz_name')) {
  document.getElementById('joinName').value = sessionStorage.getItem('pubquiz_name');
}

document.getElementById('joinForm').addEventListener('submit', (e) => {
  e.preventDefault();
  document.getElementById('joinError').classList.add('hidden');

  const pin = document.getElementById('joinPin').value.trim();
  const name = document.getElementById('joinName').value.trim();

  socket.emit('player:join', {
    pin,
    name,
    playerId: myPlayerId,
    avatar: selectedAvatar
  });
});

function updateTopJoker(available) {
  const el = document.getElementById('topJokerStatus');
  el.textContent = available ? '🃏' : '';
  el.title = available ? 'Joker beschikbaar (2× punten)' : 'Joker gebruikt';
}

socket.on('player:join_error', ({ message }) => {
  const errEl = document.getElementById('joinError');
  errEl.textContent = message;
  errEl.classList.remove('hidden');
});

socket.on('player:joined', ({ pin, mode, gameMode, playerId, name, avatar, score, jokerAvailable, quizTitle }) => {
  myPlayerId = playerId;
  sessionStorage.setItem('pubquiz_player_id', playerId);
  sessionStorage.setItem('pubquiz_pin', pin);
  sessionStorage.setItem('pubquiz_name', name);
  sessionStorage.setItem('pubquiz_avatar', avatar || selectedAvatar);

  const isSkinnama = gameMode === 'skinnamadrink';
  document.title = isSkinnama ? 'SkinnamaDrink — Speler' : 'KroegQuiz — Speler';
  document.getElementById('playerTopbar').classList.remove('hidden');
  document.getElementById('topPlayerName').textContent = `${avatar || '🍺'} ${name}`;
  document.getElementById('topPlayerScore').textContent = isSkinnama ? '👑 SkinnamaDrink' : `${score} pt`;
  updateTopJoker(isSkinnama ? false : jokerAvailable);

  document.getElementById('waitAvatar').textContent = avatar || '🍺';
  document.getElementById('waitHeading').textContent = isSkinnama ? 'Je zit in de Koninklijke Taverne!' : 'Jullie zitten aan de bar!';
  document.getElementById('waitQuizTitle').textContent = isSkinnama ? '👑 SkinnamaDrink' : quizTitle;
  document.getElementById('waitHint').textContent =
    isSkinnama
      ? '👑 Wacht tot de host de troon opent (min. 3 spelers)!'
      : mode === 'pub'
        ? '🍻 Kroeg-modus: de vragen verschijnen straks direct op jouw telefoon!'
        : '🛋️ Huiskamer-modus: kijk op het grote scherm voor de vragen en stem hier met A, B, C of D.';

  showView('wait');
});

socket.on('skinnama:state', (state) => {
  const me = (state.players || []).find((p) => p.id === myPlayerId);
  if (me) {
    document.getElementById('topPlayerScore').textContent = `${me.received} slokken`;
  }
  showView('skinnama');
  window.renderSkinnama(views.skinnama, state, (action) => {
    socket.emit('skinnama:action', action);
  });
});

// Joker Toggle
const btnJoker = document.getElementById('btnJokerToggle');
btnJoker.addEventListener('click', () => {
  jokerArmed = !jokerArmed;
  btnJoker.classList.toggle('armed', jokerArmed);
  document.getElementById('jokerToggleState').textContent = jokerArmed ? 'AAN (2×)' : 'UIT';
});

socket.on('player:question', (data) => {
  clearInterval(countdownInterval);
  jokerArmed = false;

  const isPubMode = data.mode === 'pub' && Boolean(data.text);

  document.getElementById('pQuestionCategory').textContent = `${data.category || 'Algemeen'} • ${data.questionIndex + 1}/${data.totalQuestions}`;

  const qTextEl = document.getElementById('pQuestionText');
  if (isPubMode) {
    qTextEl.textContent = data.text;
    qTextEl.style.color = 'var(--text)';
    qTextEl.style.fontSize = '1.25rem';
  } else {
    qTextEl.textContent = '👀 Kijk op het grote scherm voor de vraag en kies A, B, C of D';
    qTextEl.style.color = 'var(--text-muted)';
    qTextEl.style.fontSize = '0.98rem';
  }

  // Show Joker button only if still available
  btnJoker.classList.remove('armed');
  document.getElementById('jokerToggleState').textContent = 'UIT';
  btnJoker.classList.toggle('hidden', !data.jokerAvailable);

  const grid = document.getElementById('pAnswersGrid');
  grid.classList.toggle('coaster-pad', !isPubMode);

  if (isPubMode && Array.isArray(data.options)) {
    grid.innerHTML = data.options
      .map(
        (opt, idx) => `
        <button type="button" class="player-answer-btn opt-${idx}" onclick="submitAnswer(${idx})">
          <span class="letter-stamp">${LETTERS[idx]}</span>
          <span>${escapeHtml(opt)}</span>
        </button>`
      )
      .join('');
  } else {
    const count = data.optionCount || 4;
    grid.innerHTML = Array.from({ length: count })
      .map(
        (_, idx) => `
        <button type="button" class="player-answer-btn opt-${idx}" onclick="submitAnswer(${idx})">
          <span class="letter-stamp">${LETTERS[idx]}</span>
        </button>`
      )
      .join('');
  }

  const start = Date.now();
  const totalMs = data.timeLimit * 1000;
  const timerEl = document.getElementById('pTimerText');
  const barEl = document.getElementById('pProgressBar');
  timerEl.textContent = `${data.timeLimit}s`;
  barEl.style.width = '100%';

  countdownInterval = setInterval(() => {
    const elapsed = Date.now() - start;
    const remainingMs = Math.max(0, totalMs - elapsed);
    const remainingSec = Math.ceil(remainingMs / 1000);
    timerEl.textContent = `${remainingSec}s`;
    barEl.style.width = `${(remainingMs / totalMs) * 100}%`;
    if (remainingMs <= 0) {
      clearInterval(countdownInterval);
    }
  }, 100);

  showView('answer');
});

window.submitAnswer = (answerIndex) => {
  const used = jokerArmed;
  socket.emit('player:submit_answer', { answerIndex, useJoker: used });
  document.getElementById('lockedSubtext').textContent = used
    ? '🃏 Joker ingezet! Spanning aan de bar...'
    : 'Even wachten op de andere tafels...';
  showView('locked');
};

socket.on('player:reveal', (data) => {
  clearInterval(countdownInterval);
  document.getElementById('topPlayerScore').textContent = `${data.totalScore} pt`;
  updateTopJoker(data.jokerAvailable);

  const resEl = document.getElementById('viewResult');
  resEl.classList.remove('correct', 'wrong');

  if (!data.answered) {
    resEl.classList.add('wrong');
    document.getElementById('resIcon').textContent = '⏰';
    document.getElementById('resTitle').textContent = 'Laatste ronde gemist!';
    document.getElementById('resPoints').textContent = '+0 pt';
    document.getElementById('resCorrectAnswer').textContent = `Juiste antwoord: ${data.correctAnswerText}`;
  } else if (data.isCorrect) {
    resEl.classList.add('correct');
    document.getElementById('resIcon').textContent = data.jokerUsed ? '🃏' : '🍻';
    document.getElementById('resTitle').textContent = data.jokerUsed
      ? 'Joker raak! Dubbele punten!'
      : data.streak > 1
        ? `Goed! (${data.streak}× op rij 🔥)`
        : 'Helemaal goed!';
    document.getElementById('resPoints').textContent = `+${data.pointsEarned} pt`;
    document.getElementById('resCorrectAnswer').textContent = `Totaal: ${data.totalScore} punten`;
  } else {
    resEl.classList.add('wrong');
    document.getElementById('resIcon').textContent = '😬';
    document.getElementById('resTitle').textContent = data.jokerUsed ? 'Helaas, Joker verloren!' : 'Helaas, mis!';
    document.getElementById('resPoints').textContent = data.pointsEarned < 0 ? `${data.pointsEarned} pt` : '+0 pt';
    document.getElementById('resCorrectAnswer').textContent = `Juiste antwoord: ${data.correctAnswerText}`;
  }

  document.getElementById('resRank').textContent = data.rank
    ? `Plek ${data.rank} van ${data.totalPlayers}`
    : '';

  showView('result');
});

socket.on('player:waiting_next', () => {
  showView('wait');
});

socket.on('player:podium', ({ rank, totalPlayers, score }) => {
  document.getElementById('topPlayerScore').textContent = `${score} pt`;
  const medals = { 1: '🏆', 2: '🥈', 3: '🥉' };
  document.getElementById('podiumMedal').textContent = medals[rank] || '🍻';
  document.getElementById('podiumRankText').textContent = `Jullie zijn ${rank}e geworden van ${totalPlayers}!`;
  document.getElementById('podiumFinalScore').textContent = `Eindscore: ${score} punten`;
  showView('podium');
});

socket.on('player:room_closed', ({ reason }) => {
  clearInterval(countdownInterval);
  document.getElementById('closedReason').textContent = reason || 'De quizmaster heeft de tafel gesloten.';
  showView('closed');
});

socket.on('player:kicked', ({ reason }) => {
  clearInterval(countdownInterval);
  document.getElementById('closedReason').textContent = reason;
  showView('closed');
});
