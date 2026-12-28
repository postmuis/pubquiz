const express = require('express');
const http = require('http');
const os = require('os');
const path = require('path');
const { Server } = require('socket.io');
const QRCode = require('qrcode');

const quizStore = require('./src/quizStore');
const GameManager = require('./src/gameManager');

const PORT = process.env.PORT || 3000;
const app = express();
const server = http.createServer(app);
const io = new Server(server);
const gameManager = new GameManager(io);

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Page routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/kroegquiz/host', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'kroegquiz', 'host.html'));
});

app.get('/skinnamadrink/host', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'skinnamadrink', 'host.html'));
});

// Backwards-compatible redirect for old /host bookmarks
app.get('/host', (req, res) => {
  if (req.query.debug === '1') {
    return res.redirect('/skinnamadrink/host?debug=1');
  }
  return res.redirect('/');
});

app.get('/play', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'play.html'));
});

// Helper to detect local LAN IPv4 address for mobile devices on the same Wi-Fi
function getLanIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const GAME_MODE_LABELS = {
  pubquiz: {
    name: 'Pubquiz',
    description: 'Klassieke pubquiz met categorieën naar keuze en 1 Joker (2× punten).'
  },
  blitz: {
    name: 'Blitzronde',
    description: 'Snelvuur! Slechts 10 seconden per vraag uit de gekozen categorieën.'
  },
  hardcore: {
    name: 'Strafpunten',
    description: 'Geen genade: een fout antwoord kost 250 punten (of 500 met Joker).'
  },
  skinnamadrink: {
    name: 'SkinnamaDrink',
    description: 'Koninklijk drank- en partyspel met 4-event bewind, minigames, allianties & De Courant.'
  }
};

// Read-only REST API for categories (questions are managed directly in SQLite)
app.get('/api/categories', (req, res) => {
  try {
    res.json(quizStore.getCategories());
  } catch (err) {
    res.status(500).json({ error: 'Kon categorieën niet laden uit de database.' });
  }
});

// Socket.IO real-time game logic
io.on('connection', (socket) => {
  socket.on('host:create_room', async ({ hostOrigin, mode, gameMode, categories, questionCount, skinnamaOptions, hostName, hostAvatar, debugAutoBots }) => {
    const cleanGameMode = GAME_MODE_LABELS[gameMode] ? gameMode : 'pubquiz';
    let dynamicQuiz;

    if (cleanGameMode === 'skinnamadrink') {
      const intensityLabel = { light: 'Rustig', normal: 'Normaal', heavy: 'Zwaar' }[skinnamaOptions?.intensity] || 'Normaal';
      dynamicQuiz = {
        id: `skinnama-${Date.now()}`,
        title: 'SkinnamaDrink',
        description: `Koninklijk partyspel • Intensiteit: ${intensityLabel} • Min. 3 spelers`,
        questions: []
      };
    } else {
      const questions = quizStore.buildQuestionSet({
        categories,
        limit: questionCount,
        gameMode: cleanGameMode
      });

      if (!questions.length) {
        socket.emit('host:error', { message: 'Geen vragen gevonden voor de gekozen categorieën.' });
        return;
      }

      const modeInfo = GAME_MODE_LABELS[cleanGameMode];
      const selectedCatList = Array.isArray(categories) && categories.length > 0
        ? categories.join(', ')
        : 'Alle categorieën';

      dynamicQuiz = {
        id: `${cleanGameMode}-${Date.now()}`,
        title: modeInfo.name,
        description: selectedCatList,
        questions
      };
    }

    const room = gameManager.createRoom(socket.id, dynamicQuiz, {
      mode,
      gameMode: cleanGameMode,
      skinnamaOptions,
      hostName,
      hostAvatar
    });

    if (debugAutoBots) {
      for (let i = 0; i < 8; i++) {
        gameManager.addBotPlayer(room);
      }
    }
    const lanIp = getLanIp();

    // Prefer explicit PUBLIC_URL (useful in Docker), then non-localhost hostOrigin, then LAN IP
    let baseUrl = `http://${lanIp}:${PORT}`;
    if (process.env.PUBLIC_URL) {
      baseUrl = process.env.PUBLIC_URL.replace(/\/+$/, '');
    } else if (hostOrigin && !hostOrigin.includes('localhost') && !hostOrigin.includes('127.0.0.1')) {
      baseUrl = hostOrigin;
    }

    const joinUrl = `${baseUrl}/play?pin=${room.pin}`;
    let qrDataUrl = '';
    try {
      qrDataUrl = await QRCode.toDataURL(joinUrl, {
        width: 240,
        margin: 1,
        color: { dark: '#0f172a', light: '#ffffff' }
      });
    } catch {
      qrDataUrl = '';
    }

    socket.emit('host:room_created', {
      pin: room.pin,
      mode: room.mode,
      gameMode: room.gameMode,
      quiz: {
        id: dynamicQuiz.id,
        title: dynamicQuiz.title,
        description: dynamicQuiz.description,
        questionCount: dynamicQuiz.questions.length
      },
      joinUrl,
      qrDataUrl,
      players: gameManager.getPlayerList(room)
    });
  });

  socket.on('host:submit_answer', ({ answerIndex, useJoker }) => {
    const res = gameManager.submitAnswer(socket.id, answerIndex, useJoker);
    if (res && res.accepted) {
      socket.emit('host:answer_accepted', { answerIndex, jokerPlayed: res.jokerPlayed });
    }
  });

  socket.on('host:start_quiz', () => {
    const room = gameManager.getRoomByHost(socket.id);
    if (!room) return;
    if (room.gameMode === 'skinnamadrink') {
      gameManager.startSkinnamaGame(room);
      return;
    }
    gameManager.startQuestion(room, 0);
  });

  socket.on('host:update_skinnama_settings', (settings) => {
    const room = gameManager.getRoomByHost(socket.id);
    if (!room || room.gameMode !== 'skinnamadrink' || room.state !== 'lobby') return;
    const updated = gameManager.updateLobbySettings(room, settings);
    if (updated) {
      io.to(room.hostSocketId).emit('host:settings_updated', updated);
      io.to(room.hostSocketId).emit('host:players_updated', {
        players: updated.players,
        connectedCount: gameManager.getConnectedPlayerCount(room)
      });
    }
  });

  socket.on('skinnama:action', (action) => {
    gameManager.handleSkinnamaAction(socket.id, action);
  });

  // Debug / Test endpoints (only used by /host?debug=1)
  socket.on('host:debug_add_bot', () => {
    const room = gameManager.getRoomByHost(socket.id);
    if (!room) return;
    const bot = gameManager.addBotPlayer(room);
    if (bot) {
      io.to(room.hostSocketId).emit('host:players_updated', {
        players: gameManager.getPlayerList(room),
        connectedCount: gameManager.getConnectedPlayerCount(room)
      });
    }
  });

  socket.on('host:debug_skinnama', (action) => {
    const room = gameManager.getRoomByHost(socket.id);
    if (!room || !room.skinnama) return;
    const res = room.skinnama.handleDebugAction(action);
    if (res && res.changed) {
      gameManager.broadcastSkinnamaState(room);
    }
  });

  socket.on('host:debug_preview_state', ({ role, playerId }) => {
    const room = gameManager.getRoomByHost(socket.id);
    if (!room || !room.skinnama) return;
    const eng = room.skinnama;
    let targetId = playerId;
    if (role === 'monarch') {
      targetId = eng.activeMonarchId;
    } else if (!targetId || !eng.getPlayer(targetId)) {
      const nonMonarch = eng.players.find((p) => p.id !== eng.activeMonarchId);
      targetId = nonMonarch ? nonMonarch.id : eng.activeMonarchId;
    }
    const targetPlayer = eng.getPlayer(targetId);
    socket.emit('host:debug_preview_data', {
      role,
      player: targetPlayer ? { id: targetPlayer.id, name: targetPlayer.name, avatar: targetPlayer.avatar } : null,
      players: eng.players.map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        isMonarch: p.id === eng.activeMonarchId
      })),
      state: eng.getStateFor({ isHost: false, playerId: targetId })
    });
  });

  socket.on('host:debug_act_as', ({ playerId, action }) => {
    const room = gameManager.getRoomByHost(socket.id);
    if (!room || !room.skinnama || !playerId) return;
    const res = room.skinnama.handleAction({ isHost: false, playerId }, action);
    if (res && res.changed) {
      gameManager.broadcastSkinnamaState(room);
    }
  });

  socket.on('host:end_question', () => {
    const room = gameManager.getRoomByHost(socket.id);
    if (!room) return;
    gameManager.revealQuestion(room);
  });

  socket.on('host:show_leaderboard', () => {
    const room = gameManager.getRoomByHost(socket.id);
    if (!room) return;
    gameManager.showLeaderboard(room);
  });

  socket.on('host:next_question', () => {
    const room = gameManager.getRoomByHost(socket.id);
    if (!room) return;
    gameManager.startQuestion(room, room.currentQuestionIndex + 1);
  });

  socket.on('host:kick_player', ({ playerId }) => {
    const room = gameManager.getRoomByHost(socket.id);
    if (!room) return;
    if (playerId === room.hostPlayerId) return; // Cannot kick self
    const player = room.players.get(playerId);
    if (!player) return;

    io.to(player.socketId).emit('player:kicked', {
      reason: 'Je bent door de host uit de quiz verwijderd.'
    });
    room.players.delete(playerId);

    io.to(room.hostSocketId).emit('host:players_updated', {
      players: gameManager.getPlayerList(room),
      connectedCount: gameManager.getConnectedPlayerCount(room)
    });
  });

  socket.on('player:join', ({ pin, name, playerId, avatar }) => {
    const result = gameManager.joinPlayer(pin, socket.id, name, playerId, avatar);
    if (result.error) {
      socket.emit('player:join_error', { message: result.error });
      return;
    }

    const { room, player } = result;
    socket.join(`players:${room.pin}`);

    socket.emit('player:joined', {
      pin: room.pin,
      mode: room.mode,
      gameMode: room.gameMode,
      playerId: player.id,
      name: player.name,
      avatar: player.avatar,
      score: player.score,
      jokerAvailable: player.jokerAvailable,
      quizTitle: room.quiz.title,
      state: room.state
    });

    io.to(room.hostSocketId).emit('host:players_updated', {
      players: gameManager.getPlayerList(room),
      connectedCount: gameManager.getConnectedPlayerCount(room)
    });

    // If reconnecting into active SkinnamaDrink session, push current state
    if (room.state === 'skinnama' && room.skinnama) {
      socket.emit(
        'skinnama:state',
        room.skinnama.getStateFor({ isHost: false, playerId: player.id })
      );
      return;
    }

    // If joining mid-question, send current question if they haven't answered yet
    if (room.state === 'question' && !player.answeredCurrent) {
      const q = room.quiz.questions[room.currentQuestionIndex];
      const elapsed = Math.floor((Date.now() - room.questionStartTime) / 1000);
      const remaining = Math.max(1, q.timeLimit - elapsed);
      socket.emit('player:question', {
        mode: room.mode,
        questionIndex: room.currentQuestionIndex,
        totalQuestions: room.quiz.questions.length,
        category: q.category || 'Algemeen',
        text: room.mode === 'pub' ? q.text : null,
        options: room.mode === 'pub' ? q.options : null,
        optionCount: q.options.length,
        timeLimit: remaining,
        points: q.points,
        jokerAvailable: player.jokerAvailable
      });
    }
  });

  socket.on('player:submit_answer', ({ answerIndex, useJoker }) => {
    const res = gameManager.submitAnswer(socket.id, answerIndex, useJoker);
    if (res && res.accepted) {
      socket.emit('player:answer_accepted', { answerIndex, jokerPlayed: res.jokerPlayed });
    }
  });

  socket.on('disconnect', () => {
    gameManager.handleDisconnect(socket.id);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Pubquiz server draait op:`);
  console.log(`  Lokaal:   http://localhost:${PORT}`);
  console.log(`  Netwerk:  http://${getLanIp()}:${PORT}`);
  console.log(`  Database: ${quizStore.DB_PATH}`);
});
