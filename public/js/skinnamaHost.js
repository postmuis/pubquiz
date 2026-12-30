const socket = io();

// ==========================================
// BACKGROUND MUSIC (LOBBY ONLY + SOUND TOGGLE)
// ==========================================
const bgmAudio = document.getElementById('skinnamaBgm');
const btnToggleMusic = document.getElementById('btnToggleMusic');
let currentHostView = 'lobby';
let bgmMuted = localStorage.getItem('skinnama_bgm_muted') === '1';
let bgmUnlocked = false;
window.skinnamaSoundMuted = bgmMuted;

if (bgmAudio) {
  bgmAudio.volume = 0.35;
  bgmAudio.loop = true;
}

function updateMusicButton() {
  if (!btnToggleMusic) return;
  if (bgmMuted) {
    btnToggleMusic.textContent = '🔇 Geluid uit';
    btnToggleMusic.classList.add('muted');
  } else if (currentHostView === 'lobby' && bgmAudio && bgmAudio.paused && !bgmUnlocked) {
    btnToggleMusic.textContent = '🔈 Klik voor geluid';
    btnToggleMusic.classList.remove('muted');
  } else {
    btnToggleMusic.textContent = '🔊 Geluid aan';
    btnToggleMusic.classList.remove('muted');
  }
}

async function tryStartBgm() {
  if (!bgmAudio || bgmMuted || currentHostView !== 'lobby') {
    updateMusicButton();
    return;
  }
  try {
    await bgmAudio.play();
    bgmUnlocked = true;
  } catch {
    // Browser autoplay blocked until first user interaction
    bgmUnlocked = false;
  }
  updateMusicButton();
}

function stopLobbyBgm() {
  if (bgmAudio) {
    bgmAudio.pause();
    bgmAudio.currentTime = 0;
  }
  updateMusicButton();
}

if (btnToggleMusic) {
  btnToggleMusic.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!bgmAudio) return;
    if (bgmMuted) {
      bgmMuted = false;
      localStorage.setItem('skinnama_bgm_muted', '0');
      window.skinnamaSoundMuted = false;
      if (currentHostView === 'lobby') {
        tryStartBgm();
      } else {
        updateMusicButton();
      }
    } else if (currentHostView === 'lobby' && bgmAudio.paused) {
      tryStartBgm();
    } else {
      bgmMuted = true;
      localStorage.setItem('skinnama_bgm_muted', '1');
      window.skinnamaSoundMuted = true;
      bgmAudio.pause();
      updateMusicButton();
    }
  });
}

// Auto-unlock audio on first click/keypress if browser blocked immediate autoplay
function unlockBgmOnGesture() {
  if (currentHostView === 'lobby' && !bgmMuted && bgmAudio && bgmAudio.paused) {
    tryStartBgm();
  }
  if (bgmUnlocked || bgmMuted) {
    document.removeEventListener('pointerdown', unlockBgmOnGesture);
    document.removeEventListener('keydown', unlockBgmOnGesture);
  }
}

document.addEventListener('pointerdown', unlockBgmOnGesture);
document.addEventListener('keydown', unlockBgmOnGesture);
tryStartBgm();

let currentPin = null;
let selectedMode = 'livingroom'; // 'livingroom' | 'pub'
let activeRoomMode = 'livingroom';

const btnModeLivingroom = document.getElementById('btnModeLivingroom');
const btnModePub = document.getElementById('btnModePub');
const hostPlayerSetup = document.getElementById('hostPlayerSetup');
const hostPlayerNameInput = document.getElementById('hostPlayerName');
const hostPlayerAvatarSelect = document.getElementById('hostPlayerAvatar');
const skinnamaIntensitySelect = document.getElementById('skinnamaIntensity');
const skinnamaRandomOrderCheckbox = document.getElementById('skinnamaRandomOrder');

function syncLobbySettings() {
  if (!currentPin) return;
  socket.emit('host:update_skinnama_settings', {
    mode: selectedMode,
    hostName: hostPlayerNameInput.value.trim() || 'Host',
    hostAvatar: hostPlayerAvatarSelect.value || '👑',
    skinnamaOptions: {
      intensity: skinnamaIntensitySelect.value,
      randomOrder: skinnamaRandomOrderCheckbox.checked
    }
  });
}

function setSelectedMode(mode) {
  selectedMode = mode;
  activeRoomMode = mode;
  btnModeLivingroom.classList.toggle('active', mode === 'livingroom');
  btnModePub.classList.toggle('active', mode === 'pub');
  hostPlayerSetup.classList.toggle('hidden', mode !== 'pub');
  syncLobbySettings();
}

btnModeLivingroom.addEventListener('click', () => setSelectedMode('livingroom'));
btnModePub.addEventListener('click', () => setSelectedMode('pub'));
hostPlayerNameInput.addEventListener('input', syncLobbySettings);
hostPlayerAvatarSelect.addEventListener('change', syncLobbySettings);
skinnamaIntensitySelect.addEventListener('change', syncLobbySettings);
skinnamaRandomOrderCheckbox.addEventListener('change', syncLobbySettings);

const views = {
  lobby: document.getElementById('viewLobby'),
  skinnama: document.getElementById('viewSkinnama')
};

const isDebugMode = new URLSearchParams(window.location.search).get('debug') === '1';
const debugOverlayEl = document.getElementById('debugSkinnamaOverlay');
const btnOpenDebugModal = document.getElementById('btnOpenDebugModal');
const btnPreviewMonarch = document.getElementById('btnPreviewMonarch');
const btnPreviewPlayer = document.getElementById('btnPreviewPlayer');
const debugPhoneOverlay = document.getElementById('debugPhoneOverlay');
const debugPhoneContent = document.getElementById('debugPhoneContent');
const debugPhoneTitle = document.getElementById('debugPhoneTitle');
const debugPhonePlayerSelect = document.getElementById('debugPhonePlayerSelect');

let activeDebugPreview = null; // null | { role: 'monarch' | 'player', playerId: string | null }

function showView(name) {
  currentHostView = name;
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle('hidden', key !== name);
  });
  document.getElementById('topbarActions').classList.toggle('hidden', name !== 'lobby');

  if (name === 'lobby') {
    tryStartBgm();
  } else {
    stopLobbyBgm();
  }

  const showSkinnamaDebug = isDebugMode && name === 'skinnama';
  btnOpenDebugModal.classList.toggle('hidden', !showSkinnamaDebug);
  btnPreviewMonarch.classList.toggle('hidden', !showSkinnamaDebug);
  btnPreviewPlayer.classList.toggle('hidden', !showSkinnamaDebug);

  if (name !== 'skinnama') {
    debugOverlayEl.classList.add('hidden');
    debugPhoneOverlay.classList.add('hidden');
    activeDebugPreview = null;
  }

  document.body.classList.toggle('tv-mode', activeRoomMode === 'livingroom' && name === 'skinnama');
}

if (isDebugMode) {
  document.getElementById('btnDebugAddBot').classList.remove('hidden');
}

document.getElementById('btnDebugAddBot').addEventListener('click', () => {
  socket.emit('host:debug_add_bot');
});

btnOpenDebugModal.addEventListener('click', () => {
  debugPhoneOverlay.classList.add('hidden');
  activeDebugPreview = null;
  debugOverlayEl.classList.toggle('hidden');
});

document.getElementById('btnCloseDebugModal').addEventListener('click', () => {
  debugOverlayEl.classList.add('hidden');
});

debugOverlayEl.addEventListener('click', (e) => {
  if (e.target === debugOverlayEl) debugOverlayEl.classList.add('hidden');
});

function openDebugPhonePreview(role) {
  debugOverlayEl.classList.add('hidden');
  activeDebugPreview = { role, playerId: null };
  debugPhoneOverlay.classList.remove('hidden');
  socket.emit('host:debug_preview_state', { role });
}

btnPreviewMonarch.addEventListener('click', () => openDebugPhonePreview('monarch'));
btnPreviewPlayer.addEventListener('click', () => openDebugPhonePreview('player'));

document.getElementById('btnClosePhoneModal').addEventListener('click', () => {
  debugPhoneOverlay.classList.add('hidden');
  activeDebugPreview = null;
});

debugPhoneOverlay.addEventListener('click', (e) => {
  if (e.target === debugPhoneOverlay) {
    debugPhoneOverlay.classList.add('hidden');
    activeDebugPreview = null;
  }
});

debugPhonePlayerSelect.addEventListener('change', () => {
  if (!activeDebugPreview) return;
  const pid = debugPhonePlayerSelect.value;
  activeDebugPreview.playerId = pid;
  socket.emit('host:debug_preview_state', { role: 'player', playerId: pid });
});

socket.on('host:debug_preview_data', ({ role, player, players, state }) => {
  if (!activeDebugPreview) return;
  activeDebugPreview.playerId = player ? player.id : null;
  debugPhoneTitle.textContent = player
    ? `${role === 'monarch' ? '👑 Monarch' : '📱 Speler'}: ${player.avatar} ${player.name}`
    : '📱 Telefoon-weergave';

  if (role === 'player' && Array.isArray(players) && players.length > 0) {
    debugPhonePlayerSelect.innerHTML = players
      .map(
        (p) => `<option value="${escapeHtml(p.id)}" ${player && p.id === player.id ? 'selected' : ''}>${escapeHtml(p.avatar)} ${escapeHtml(p.name)}${p.isMonarch ? ' (👑 Skinnamarink)' : ''}</option>`
      )
      .join('');
    debugPhonePlayerSelect.classList.remove('hidden');
  } else {
    debugPhonePlayerSelect.classList.add('hidden');
  }

  window.renderSkinnama(debugPhoneContent, state, (action) => {
    if (player) {
      socket.emit('host:debug_act_as', { playerId: player.id, action });
    }
  });
});

document.getElementById('btnDebugLaunchEvent').addEventListener('click', () => {
  const eventKey = document.getElementById('debugEventSelect').value;
  socket.emit('host:debug_skinnama', { type: 'LAUNCH_EVENT', eventKey });
  debugOverlayEl.classList.add('hidden');
});

const debugStatusSelect = document.getElementById('debugStatusSelect');
const debugStatusPlayer1 = document.getElementById('debugStatusPlayer1');
const debugStatusPlayer2 = document.getElementById('debugStatusPlayer2');
const btnDebugApplyStatus = document.getElementById('btnDebugApplyStatus');

function syncDebugStatusInputs() {
  const status = debugStatusSelect.value;
  const isDuo = status === 'ALLIANCE' || status === 'IN_LOVE';
  const isMonarchOnly = status === 'HOOGMOED';
  debugStatusPlayer1.classList.toggle('hidden', isMonarchOnly);
  debugStatusPlayer2.classList.toggle('hidden', !isDuo);
  if (isDuo && debugStatusPlayer1.value && debugStatusPlayer2.value === debugStatusPlayer1.value) {
    const alt = Array.from(debugStatusPlayer2.options).find((o) => o.value !== debugStatusPlayer1.value);
    if (alt) debugStatusPlayer2.value = alt.value;
  }
}

function updateDebugStatusPlayers(players) {
  if (!Array.isArray(players) || players.length === 0) return;
  const prev1 = debugStatusPlayer1.value;
  const prev2 = debugStatusPlayer2.value;
  const optsHtml = players
    .map((p) => {
      const tags = [];
      if (p.isMonarch) tags.push('👑');
      if (p.isJudas) tags.push('🗡️');
      if (p.isLoser) tags.push('🎯');
      if (p.isInLove) tags.push('💘');
      if (p.isBarferdie) tags.push('🤮');
      const suffix = tags.length ? ` (${tags.join(' ')})` : '';
      return `<option value="${escapeHtml(p.id)}">${escapeHtml(p.avatar)} ${escapeHtml(p.name)}${suffix}</option>`;
    })
    .join('');
  debugStatusPlayer1.innerHTML = optsHtml;
  debugStatusPlayer2.innerHTML = optsHtml;

  if (prev1 && players.some((p) => p.id === prev1)) {
    debugStatusPlayer1.value = prev1;
  }
  if (prev2 && players.some((p) => p.id === prev2) && prev2 !== debugStatusPlayer1.value) {
    debugStatusPlayer2.value = prev2;
  } else {
    const alt = players.find((p) => p.id !== debugStatusPlayer1.value);
    if (alt) debugStatusPlayer2.value = alt.id;
  }
  syncDebugStatusInputs();
}

debugStatusSelect.addEventListener('change', syncDebugStatusInputs);
debugStatusPlayer1.addEventListener('change', syncDebugStatusInputs);
btnDebugApplyStatus.addEventListener('click', () => {
  socket.emit('host:debug_skinnama', {
    type: 'TOGGLE_PLAYER_STATUS',
    status: debugStatusSelect.value,
    playerId: debugStatusPlayer1.value || null,
    partnerId: debugStatusPlayer2.value || null
  });
});

document.getElementById('btnDebugLaunchIncident').addEventListener('click', () => {
  const inc = document.getElementById('debugIncidentSelect').value;
  if (inc === 'INC_PAYBACK') socket.emit('host:debug_skinnama', { type: 'TRIGGER_INCIDENT', incidentType: 'PAYBACK' });
  else if (inc === 'INC_BETRAYAL') socket.emit('host:debug_skinnama', { type: 'TRIGGER_INCIDENT', incidentType: 'BETRAYAL' });
  else if (inc === 'INC_STATE_DEBT') socket.emit('host:debug_skinnama', { type: 'TRIGGER_INCIDENT', incidentType: 'STATE_DEBT' });
  else if (inc === 'REBELLION') socket.emit('host:debug_skinnama', { type: 'TRIGGER_REBELLION' });
  else if (inc === 'TAX') socket.emit('host:debug_skinnama', { type: 'TRIGGER_TAX' });
  else if (inc === 'STORY_BARFERDIE') socket.emit('host:debug_skinnama', { type: 'TRIGGER_BARFERDIE' });
  else if (inc === 'STORY_IN_LOVE') socket.emit('host:debug_skinnama', { type: 'TRIGGER_IN_LOVE' });
  debugOverlayEl.classList.add('hidden');
});

document.querySelectorAll('[data-debug-act]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const act = btn.dataset.debugAct;
    if (act === 'COURANT') socket.emit('host:debug_skinnama', { type: 'TRIGGER_COURANT' });
    else socket.emit('host:debug_skinnama', { type: act });
    if (['GOTO_CHOICE', 'COURANT', 'GOTO_GAME_OVER'].includes(act)) {
      debugOverlayEl.classList.add('hidden');
    }
  });
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function updateLobbyBadges(mode, description) {
  activeRoomMode = mode || 'livingroom';
  document.getElementById('lobbyModeBadge').textContent =
    activeRoomMode === 'pub'
      ? '🍻 Kroeg-modus • Spelen op telefoons & Host doet mee'
      : '🛋️ Huiskamer-modus • 16:9 TV-scherm & keuzes op telefoon';
  if (description) {
    document.getElementById('lobbyQuizMeta').textContent = description;
  }
}

// ==========================================
// 1. AUTO-OPEN TAVERNE TABLE ON LOAD
// ==========================================
socket.on('connect', () => {
  if (currentPin) return;
  socket.emit('host:create_room', {
    hostOrigin: window.location.origin,
    mode: selectedMode,
    gameMode: 'skinnamadrink',
    skinnamaOptions: {
      intensity: skinnamaIntensitySelect.value,
      randomOrder: skinnamaRandomOrderCheckbox.checked
    },
    hostName: hostPlayerNameInput.value.trim() || 'Host',
    hostAvatar: hostPlayerAvatarSelect.value || '👑',
    debugAutoBots: isDebugMode
  });
});

// ==========================================
// 2. LOBBY & LIVE GAME
// ==========================================
socket.on('host:error', ({ message }) => {
  alert(message);
});

socket.on('host:room_created', ({ pin, mode, quiz, joinUrl, qrDataUrl, players }) => {
  currentPin = pin;
  document.getElementById('lobbyPin').textContent = pin;
  document.getElementById('lobbyJoinUrl').textContent = joinUrl;
  document.getElementById('lobbyQr').src = qrDataUrl;
  document.getElementById('lobbyQuizTitle').textContent = '👑 SkinnamaDrink';
  updateLobbyBadges(mode, quiz.description || 'Koninklijk partyspel • Min. 3 spelers');
  renderLobbyPlayers(players);
  showView('lobby');
});

socket.on('host:settings_updated', ({ mode, description }) => {
  updateLobbyBadges(mode, description);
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
        ${p.isHostPlayer ? '<span class="badge" style="padding:2px 7px; font-size:0.68rem;">HOST</span>' : `<button class="kick-btn" title="Verwijder speler" onclick="kickPlayer('${p.id}')">×</button>`}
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

document.getElementById('btnCopyPin').addEventListener('click', async () => {
  if (!currentPin) return;
  const btn = document.getElementById('btnCopyPin');
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(currentPin);
    } else {
      const tmp = document.createElement('textarea');
      tmp.value = currentPin;
      tmp.style.position = 'fixed';
      tmp.style.opacity = '0';
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      document.body.removeChild(tmp);
    }
    btn.textContent = '✅';
    setTimeout(() => { btn.textContent = '📋'; }, 1500);
  } catch {
    btn.textContent = '❌';
    setTimeout(() => { btn.textContent = '📋'; }, 1500);
  }
});

socket.on('skinnama:state', (state) => {
  showView('skinnama');
  updateDebugStatusPlayers(state.players);
  window.renderSkinnama(views.skinnama, state, (action) => {
    if (action && action.type === 'REMATCH') {
      socket.emit('host:start_quiz');
      return;
    }
    socket.emit('skinnama:action', action);
  });
  if (activeDebugPreview && !debugPhoneOverlay.classList.contains('hidden')) {
    socket.emit('host:debug_preview_state', {
      role: activeDebugPreview.role,
      playerId: activeDebugPreview.role === 'player' ? activeDebugPreview.playerId : null
    });
  }
});
