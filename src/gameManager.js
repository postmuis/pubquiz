const crypto = require('crypto');
const SkinnamaEngine = require('./skinnamaEngine');

class GameManager {
  constructor(io) {
    this.io = io;
    this.rooms = new Map(); // pin -> room
  }

  generatePin() {
    let pin;
    do {
      pin = String(Math.floor(100000 + Math.random() * 900000));
    } while (this.rooms.has(pin));
    return pin;
  }

  createRoom(hostSocketId, quiz, options = {}) {
    // Clean up any previous room hosted by this socket
    for (const [existingPin, room] of this.rooms.entries()) {
      if (room.hostSocketId === hostSocketId) {
        this.closeRoom(existingPin, 'Host heeft een nieuwe sessie gestart.');
      }
    }

    const mode = options.mode === 'pub' ? 'pub' : 'livingroom';
    const gameMode = ['pubquiz', 'blitz', 'hardcore', 'skinnamadrink'].includes(options.gameMode)
      ? options.gameMode
      : 'pubquiz';
    const pin = this.generatePin();
    const room = {
      pin,
      mode, // 'livingroom' | 'pub'
      gameMode, // 'pubquiz' | 'blitz' | 'hardcore' | 'skinnamadrink'
      skinnamaOptions: options.skinnamaOptions || { randomOrder: true, intensity: 'normal' },
      skinnama: null,
      hostSocketId,
      hostPlayerId: null,
      quiz,
      state: 'lobby', // lobby | question | reveal | leaderboard | podium | skinnama
      currentQuestionIndex: -1,
      questionStartTime: null,
      timer: null,
      players: new Map() // playerId -> playerObj
    };
    this.rooms.set(pin, room);

    // In 'pub' mode, the host also plays along as a player
    if (mode === 'pub') {
      const hostName = String(options.hostName || 'Quizmaster').trim().slice(0, 24) || 'Quizmaster';
      const joined = this.joinPlayer(pin, hostSocketId, hostName, null, options.hostAvatar || '🎙️', true);
      if (joined.player) {
        room.hostPlayerId = joined.player.id;
      }
    }

    return room;
  }

  updateLobbySettings(room, { mode, skinnamaOptions, hostName, hostAvatar } = {}) {
    if (!room || room.state !== 'lobby') return null;

    if (skinnamaOptions) {
      room.skinnamaOptions = {
        intensity: ['light', 'normal', 'heavy'].includes(skinnamaOptions.intensity) ? skinnamaOptions.intensity : (room.skinnamaOptions?.intensity || 'normal'),
        randomOrder: skinnamaOptions.randomOrder !== undefined ? Boolean(skinnamaOptions.randomOrder) : (room.skinnamaOptions?.randomOrder !== false)
      };
      const intensityLabel = { light: 'Rustig', normal: 'Normaal', heavy: 'Zwaar' }[room.skinnamaOptions.intensity] || 'Normaal';
      if (room.quiz) {
        room.quiz.description = `Koninklijk partyspel • Intensiteit: ${intensityLabel} • Min. 3 spelers`;
      }
    }

    if (mode === 'pub' || mode === 'livingroom') {
      room.mode = mode;
    }

    const cleanName = String(hostName || 'Host').trim().slice(0, 24) || 'Host';
    const cleanAvatar = hostAvatar || '👑';

    if (room.mode === 'pub') {
      if (!room.hostPlayerId || !room.players.has(room.hostPlayerId)) {
        const joined = this.joinPlayer(room.pin, room.hostSocketId, cleanName, null, cleanAvatar, true);
        if (joined.player) {
          room.hostPlayerId = joined.player.id;
        }
      } else {
        const hp = room.players.get(room.hostPlayerId);
        hp.name = cleanName;
        hp.avatar = cleanAvatar;
      }
    } else if (room.hostPlayerId) {
      room.players.delete(room.hostPlayerId);
      room.hostPlayerId = null;
    }

    return {
      mode: room.mode,
      skinnamaOptions: room.skinnamaOptions,
      description: room.quiz?.description || '',
      players: this.getPlayerList(room)
    };
  }

  getRoom(pin) {
    return this.rooms.get(String(pin || '').trim()) || null;
  }

  getRoomByHost(socketId) {
    for (const room of this.rooms.values()) {
      if (room.hostSocketId === socketId) return room;
    }
    return null;
  }

  getRoomByPlayerSocket(socketId) {
    for (const room of this.rooms.values()) {
      for (const player of room.players.values()) {
        if (player.socketId === socketId) {
          return { room, player };
        }
      }
    }
    return null;
  }

  getPlayerList(room) {
    return Array.from(room.players.values())
      .map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        isHostPlayer: Boolean(p.isHostPlayer),
        score: p.score,
        lastDelta: p.lastDelta,
        streak: p.streak,
        jokerAvailable: p.jokerAvailable,
        usedJokerCurrent: p.usedJokerCurrent,
        connected: p.connected
      }))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }

  getConnectedPlayerCount(room) {
    let count = 0;
    for (const p of room.players.values()) {
      if (p.connected) count++;
    }
    return count;
  }

  getAnsweredCount(room) {
    let count = 0;
    for (const p of room.players.values()) {
      if (p.answeredCurrent) count++;
    }
    return count;
  }

  joinPlayer(pin, socketId, rawName, existingPlayerId, rawAvatar, isHostPlayer = false) {
    const room = this.getRoom(pin);
    if (!room) {
      return { error: 'Geen actieve quiz gevonden met deze tafelcode.' };
    }

    if (room.state === 'podium') {
      return { error: 'Deze pubquiz is al afgelopen.' };
    }

    const name = String(rawName || '').trim().slice(0, 24);
    if (!name) {
      return { error: 'Vul een geldige team- of spelersnaam in.' };
    }

    const ALLOWED_AVATARS = ['🍺', '🥨', '🦉', '🎯', '🎸', '🧀', '🦊', '🏆', '🎙️'];
    const avatar = ALLOWED_AVATARS.includes(rawAvatar) ? rawAvatar : '🍺';

    // Reconnect existing player if playerId matches
    if (existingPlayerId && room.players.has(existingPlayerId)) {
      const player = room.players.get(existingPlayerId);
      player.socketId = socketId;
      player.connected = true;
      return { room, player, reconnected: true };
    }

    // Check duplicate name
    const lowerName = name.toLowerCase();
    for (const p of room.players.values()) {
      if (p.name.toLowerCase() === lowerName) {
        if (!p.connected) {
          p.socketId = socketId;
          p.connected = true;
          return { room, player: p, reconnected: true };
        }
        return { error: 'Deze naam zit al aan de bar. Kies een andere naam!' };
      }
    }

    const player = {
      id: crypto.randomUUID(),
      socketId,
      name,
      avatar,
      isHostPlayer,
      score: 0,
      lastDelta: 0,
      streak: 0,
      jokerAvailable: true,
      usedJokerCurrent: false,
      answeredCurrent: false,
      currentAnswerIndex: null,
      connected: true
    };

    room.players.set(player.id, player);
    return { room, player, reconnected: false };
  }

  startQuestion(room, questionIndex) {
    if (room.timer) {
      clearTimeout(room.timer);
      room.timer = null;
    }

    const question = room.quiz.questions[questionIndex];
    if (!question) {
      this.showPodium(room);
      return;
    }

    room.state = 'question';
    room.currentQuestionIndex = questionIndex;
    room.questionStartTime = Date.now();

    for (const player of room.players.values()) {
      player.answeredCurrent = false;
      player.currentAnswerIndex = null;
      player.usedJokerCurrent = false;
      player.lastDelta = 0;
    }

    const hostPlayer = room.hostPlayerId ? room.players.get(room.hostPlayerId) : null;

    const payloadForHost = {
      mode: room.mode,
      questionIndex,
      totalQuestions: room.quiz.questions.length,
      category: question.category || 'Algemeen',
      text: question.text,
      options: question.options,
      timeLimit: question.timeLimit,
      points: question.points,
      answeredCount: 0,
      totalPlayers: this.getConnectedPlayerCount(room),
      hostCanPlay: room.mode === 'pub',
      hostJokerAvailable: hostPlayer ? hostPlayer.jokerAvailable : false
    };

    this.io.to(room.hostSocketId).emit('host:question', payloadForHost);

    for (const player of room.players.values()) {
      if (!player.connected || player.isHostPlayer) continue;
      this.io.to(player.socketId).emit('player:question', {
        mode: room.mode,
        questionIndex,
        totalQuestions: room.quiz.questions.length,
        category: question.category || 'Algemeen',
        // In livingroom mode, questions are ONLY on the central host screen
        text: room.mode === 'pub' ? question.text : null,
        options: room.mode === 'pub' ? question.options : null,
        optionCount: question.options.length,
        timeLimit: question.timeLimit,
        points: question.points,
        jokerAvailable: player.jokerAvailable
      });
    }

    room.timer = setTimeout(() => {
      this.revealQuestion(room);
    }, question.timeLimit * 1000);
  }

  submitAnswer(socketId, answerIndex, useJoker = false) {
    const found = this.getRoomByPlayerSocket(socketId);
    if (!found) return null;

    const { room, player } = found;
    if (room.state !== 'question') return null;
    if (player.answeredCurrent) return null;

    const question = room.quiz.questions[room.currentQuestionIndex];
    if (!question) return null;

    const idx = Number(answerIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= question.options.length) {
      return null;
    }

    const elapsedSec = (Date.now() - room.questionStartTime) / 1000;
    const timeLeft = Math.max(0, question.timeLimit - elapsedSec);
    const isCorrect = idx === question.correctIndex;

    const jokerPlayed = Boolean(useJoker && player.jokerAvailable);
    if (jokerPlayed) {
      player.jokerAvailable = false;
      player.usedJokerCurrent = true;
    }

    let pointsEarned = 0;
    if (isCorrect) {
      const speedFactor = 0.5 + 0.5 * (timeLeft / question.timeLimit);
      pointsEarned = Math.round(question.points * speedFactor) * (jokerPlayed ? 2 : 1);
      player.streak += 1;
      player.score += pointsEarned;
    } else {
      player.streak = 0;
      if (room.gameMode === 'hardcore') {
        const penalty = jokerPlayed ? 500 : 250;
        const actualDrop = Math.min(player.score, penalty);
        player.score -= actualDrop;
        pointsEarned = -actualDrop;
      }
    }

    player.lastDelta = pointsEarned;
    player.answeredCurrent = true;
    player.currentAnswerIndex = idx;

    const answeredCount = this.getAnsweredCount(room);
    const totalPlayers = this.getConnectedPlayerCount(room);

    this.io.to(room.hostSocketId).emit('host:answer_progress', {
      answeredCount,
      totalPlayers
    });

    if (totalPlayers > 0 && answeredCount >= totalPlayers) {
      this.revealQuestion(room);
    }

    return { accepted: true, jokerPlayed };
  }

  revealQuestion(room) {
    if (room.state !== 'question') return;
    if (room.timer) {
      clearTimeout(room.timer);
      room.timer = null;
    }

    room.state = 'reveal';
    const question = room.quiz.questions[room.currentQuestionIndex];
    const counts = new Array(question.options.length).fill(0);
    let jokersPlayed = 0;

    for (const p of room.players.values()) {
      if (p.usedJokerCurrent) jokersPlayed += 1;
      if (p.answeredCurrent && p.currentAnswerIndex !== null && counts[p.currentAnswerIndex] !== undefined) {
        counts[p.currentAnswerIndex] += 1;
      }
    }

    const ranked = this.getPlayerList(room);
    const rankMap = new Map();
    ranked.forEach((p, idx) => rankMap.set(p.id, idx + 1));

    const hostPlayer = room.hostPlayerId ? room.players.get(room.hostPlayerId) : null;
    const hostResult = hostPlayer
      ? {
          answered: hostPlayer.answeredCurrent,
          isCorrect: hostPlayer.answeredCurrent && hostPlayer.currentAnswerIndex === question.correctIndex,
          jokerUsed: hostPlayer.usedJokerCurrent,
          jokerAvailable: hostPlayer.jokerAvailable,
          pointsEarned: hostPlayer.lastDelta,
          totalScore: hostPlayer.score,
          rank: rankMap.get(hostPlayer.id) || null,
          totalPlayers: ranked.length
        }
      : null;

    this.io.to(room.hostSocketId).emit('host:reveal', {
      mode: room.mode,
      questionIndex: room.currentQuestionIndex,
      totalQuestions: room.quiz.questions.length,
      correctIndex: question.correctIndex,
      counts,
      jokersPlayed,
      hostResult,
      leaderboard: ranked.slice(0, 5),
      isLastQuestion: room.currentQuestionIndex >= room.quiz.questions.length - 1
    });

    for (const p of room.players.values()) {
      if (!p.connected || p.isHostPlayer) continue;
      const isCorrect = p.answeredCurrent && p.currentAnswerIndex === question.correctIndex;
      this.io.to(p.socketId).emit('player:reveal', {
        answered: p.answeredCurrent,
        isCorrect,
        jokerUsed: p.usedJokerCurrent,
        jokerAvailable: p.jokerAvailable,
        pointsEarned: p.lastDelta,
        totalScore: p.score,
        streak: p.streak,
        rank: rankMap.get(p.id) || null,
        totalPlayers: ranked.length,
        correctAnswerText: question.options[question.correctIndex]
      });
    }
  }

  showLeaderboard(room) {
    if (room.currentQuestionIndex >= room.quiz.questions.length - 1) {
      this.showPodium(room);
      return;
    }
    room.state = 'leaderboard';
    const ranked = this.getPlayerList(room);
    this.io.to(room.hostSocketId).emit('host:leaderboard', {
      questionIndex: room.currentQuestionIndex,
      totalQuestions: room.quiz.questions.length,
      leaderboard: ranked.slice(0, 8),
      totalPlayers: ranked.length
    });
    this.io.to(`players:${room.pin}`).emit('player:waiting_next');
  }

  showPodium(room) {
    if (room.timer) {
      clearTimeout(room.timer);
      room.timer = null;
    }
    room.state = 'podium';
    const ranked = this.getPlayerList(room);

    this.io.to(room.hostSocketId).emit('host:podium', {
      quizTitle: room.quiz.title,
      leaderboard: ranked
    });

    ranked.forEach((p, idx) => {
      const playerObj = room.players.get(p.id);
      if (playerObj && playerObj.connected) {
        this.io.to(playerObj.socketId).emit('player:podium', {
          rank: idx + 1,
          totalPlayers: ranked.length,
          score: p.score
        });
      }
    });
  }

  handleDisconnect(socketId) {
    // Check if host disconnected
    const hostRoom = this.getRoomByHost(socketId);
    if (hostRoom) {
      this.closeRoom(hostRoom.pin, 'De host heeft de verbinding verbroken.');
      return;
    }

    // Check if player disconnected
    const found = this.getRoomByPlayerSocket(socketId);
    if (found) {
      const { room, player } = found;
      player.connected = false;
      this.io.to(room.hostSocketId).emit('host:players_updated', {
        players: this.getPlayerList(room),
        connectedCount: this.getConnectedPlayerCount(room)
      });
    }
  }

  startSkinnamaGame(room) {
    const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
    if (connectedPlayers.length < 3) {
      this.io.to(room.hostSocketId).emit('host:error', {
        message: 'SkinnamaDrink heeft minimaal 3 spelers nodig om te starten!'
      });
      return false;
    }

    room.state = 'skinnama';
    if (room.skinnama) {
      room.skinnama.cleanup();
    }
    room.skinnama = new SkinnamaEngine({
      players: connectedPlayers,
      screenMode: room.mode,
      randomOrder: room.skinnamaOptions?.randomOrder !== false,
      intensity: room.skinnamaOptions?.intensity || 'normal',
      onStateChange: () => this.broadcastSkinnamaState(room)
    });

    this.broadcastSkinnamaState(room);
    return true;
  }

  addBotPlayer(room) {
    if (!room || room.state !== 'lobby') return null;
    const BOT_NAMES = ['Bot Kees', 'Bot Truus', 'Bot Henk', 'Bot Bep', 'Bot Piet', 'Bot Ria', 'Bot Jan', 'Bot Ans'];
    const BOT_AVATARS = ['🥨', '🦉', '🎯', '🦊', '🧀', '🎸', '🍺', '🏆'];
    const existing = new Set(Array.from(room.players.values()).map((p) => p.name));
    const idx = room.players.size;
    const name = BOT_NAMES.find((n) => !existing.has(n)) || `Bot ${idx + 1}`;
    const avatar = BOT_AVATARS[idx % BOT_AVATARS.length];

    const bot = {
      id: `bot-${crypto.randomUUID().slice(0, 8)}`,
      socketId: null,
      name,
      avatar,
      isHostPlayer: false,
      isBot: true,
      score: 0,
      lastDelta: 0,
      streak: 0,
      jokerAvailable: true,
      usedJokerCurrent: false,
      answeredCurrent: false,
      currentAnswerIndex: null,
      connected: true
    };
    room.players.set(bot.id, bot);
    return bot;
  }

  broadcastSkinnamaState(room) {
    if (!room || !room.skinnama) return;

    this.io.to(room.hostSocketId).emit(
      'skinnama:state',
      room.skinnama.getStateFor({ isHost: true, playerId: room.hostPlayerId })
    );

    for (const p of room.players.values()) {
      if (!p.connected || p.isHostPlayer || !p.socketId) continue;
      this.io.to(p.socketId).emit(
        'skinnama:state',
        room.skinnama.getStateFor({ isHost: false, playerId: p.id })
      );
    }
  }

  handleSkinnamaAction(socketId, action) {
    let room = this.getRoomByHost(socketId);
    let actor = null;

    if (room && room.skinnama) {
      actor = { isHost: true, playerId: room.hostPlayerId };
    } else {
      const found = this.getRoomByPlayerSocket(socketId);
      if (found && found.room.skinnama) {
        room = found.room;
        actor = { isHost: false, playerId: found.player.id };
      }
    }

    if (!room || !room.skinnama || !actor) return;
    const res = room.skinnama.handleAction(actor, action);
    if (res && res.changed) {
      this.broadcastSkinnamaState(room);
    }
  }

  closeRoom(pin, reason) {
    const room = this.rooms.get(pin);
    if (!room) return;
    if (room.timer) {
      clearTimeout(room.timer);
    }
    if (room.skinnama) {
      room.skinnama.cleanup();
    }
    this.io.to(`players:${pin}`).emit('player:room_closed', { reason });
    this.rooms.delete(pin);
  }
}

module.exports = GameManager;
