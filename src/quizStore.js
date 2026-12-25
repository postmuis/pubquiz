const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'pubquiz.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Check if legacy schema (with quiz_id) exists; if so, migrate questions cleanly
const tableInfo = db.prepare("PRAGMA table_info('questions')").all();
const hasLegacyQuizId = tableInfo.some((col) => col.name === 'quiz_id');
if (hasLegacyQuizId) {
  db.exec(`
    DROP TABLE IF EXISTS questions;
    DROP TABLE IF EXISTS quizzes;
  `);
}

// Clean single-table schema: just add questions with a category directly in SQLite!
db.exec(`
  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL DEFAULT 'Algemeen',
    text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT,
    option_d TEXT,
    correct_option TEXT NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
    time_limit INTEGER NOT NULL DEFAULT 20,
    points INTEGER NOT NULL DEFAULT 1000,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_questions_category ON questions (category);

  CREATE TABLE IF NOT EXISTS skinnama_prompts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL CHECK (type IN ('MOST_LIKELY', 'CURSE', 'ELIMINATION', 'DILEMMA', 'TIME_BOMB')),
    text TEXT NOT NULL,
    option_b TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_skinnama_prompts_type ON skinnama_prompts (type);
`);

const SEED_QUESTIONS = [
  // Wetenschap
  {
    category: 'Wetenschap',
    text: 'Welke planeet in ons zonnestelsel staat het dichtst bij de zon?',
    option_a: 'Venus',
    option_b: 'Mercurius',
    option_c: 'Mars',
    option_d: 'Aarde',
    correct_option: 'B',
    time_limit: 20,
    points: 1000
  },
  {
    category: 'Wetenschap',
    text: 'Welk chemisch element heeft het symbool "Au"?',
    option_a: 'Zilver',
    option_b: 'Aluminium',
    option_c: 'Argon',
    option_d: 'Goud',
    correct_option: 'D',
    time_limit: 20,
    points: 1000
  },
  {
    category: 'Wetenschap',
    text: 'Hoeveel botten heeft een volwassen menselijk lichaam ongeveer?',
    option_a: '156',
    option_b: '206',
    option_c: '256',
    option_d: '306',
    correct_option: 'B',
    time_limit: 20,
    points: 1000
  },

  // Aardrijkskunde
  {
    category: 'Aardrijkskunde',
    text: 'Hoeveel provincies telt Nederland?',
    option_a: '10',
    option_b: '11',
    option_c: '12',
    option_d: '13',
    correct_option: 'C',
    time_limit: 15,
    points: 1000
  },
  {
    category: 'Aardrijkskunde',
    text: 'Wat is de hoofdstad van Australië?',
    option_a: 'Sydney',
    option_b: 'Melbourne',
    option_c: 'Canberra',
    option_d: 'Brisbane',
    correct_option: 'C',
    time_limit: 20,
    points: 1000
  },
  {
    category: 'Aardrijkskunde',
    text: 'Door welke stad stroomt de rivier de Donau NIET?',
    option_a: 'Wenen',
    option_b: 'Boedapest',
    option_c: 'Praag',
    option_d: 'Belgrado',
    correct_option: 'C',
    time_limit: 20,
    points: 1500
  },

  // Geschiedenis
  {
    category: 'Geschiedenis',
    text: 'In welk jaar viel de Berlijnse Muur?',
    option_a: '1987',
    option_b: '1989',
    option_c: '1991',
    option_d: '1993',
    correct_option: 'B',
    time_limit: 20,
    points: 1000
  },
  {
    category: 'Geschiedenis',
    text: 'In welk jaar landde de Apollo 11 op de maan?',
    option_a: '1965',
    option_b: '1967',
    option_c: '1969',
    option_d: '1971',
    correct_option: 'C',
    time_limit: 20,
    points: 1000
  },
  {
    category: 'Geschiedenis',
    text: 'Welke schilder maakte "De Nachtwacht"?',
    option_a: 'Johannes Vermeer',
    option_b: 'Rembrandt van Rijn',
    option_c: 'Frans Hals',
    option_d: 'Jan Steen',
    correct_option: 'B',
    time_limit: 15,
    points: 1000
  },

  // Eten & Drinken
  {
    category: 'Eten & Drinken',
    text: 'Welke vier basisingrediënten mogen volgens het Duitse Reinheitsgebot in bier zitten?',
    option_a: 'Water, mout, hop en gist',
    option_b: 'Water, tarwe, suiker en gist',
    option_c: 'Water, gerst, maïs en hop',
    option_d: 'Water, mout, kruiden en gist',
    correct_option: 'A',
    time_limit: 25,
    points: 1000
  },
  {
    category: 'Eten & Drinken',
    text: 'Uit welk land komt het gerecht "Paella" oorspronkelijk?',
    option_a: 'Italië',
    option_b: 'Portugal',
    option_c: 'Spanje',
    option_d: 'Mexico',
    correct_option: 'C',
    time_limit: 15,
    points: 1000
  },
  {
    category: 'Eten & Drinken',
    text: 'Wat is het hoofdingrediënt van guacamole?',
    option_a: 'Courgette',
    option_b: 'Avocado',
    option_c: 'Komkommer',
    option_d: 'Doperwten',
    correct_option: 'B',
    time_limit: 15,
    points: 1000
  },

  // Muziek & Film
  {
    category: 'Muziek & Film',
    text: 'Welke band brak door met het nummer "Bohemian Rhapsody"?',
    option_a: 'The Beatles',
    option_b: 'Queen',
    option_c: 'Pink Floyd',
    option_d: 'Led Zeppelin',
    correct_option: 'B',
    time_limit: 15,
    points: 1000
  },
  {
    category: 'Muziek & Film',
    text: 'Wie regisseerde de films "Inception" en "Interstellar"?',
    option_a: 'Steven Spielberg',
    option_b: 'Denis Villeneuve',
    option_c: 'Christopher Nolan',
    option_d: 'Ridley Scott',
    correct_option: 'C',
    time_limit: 20,
    points: 1000
  },
  {
    category: 'Muziek & Film',
    text: 'Welke Nederlandse artiest scoorde een wereldhit met "Arcade"?',
    option_a: 'Duncan Laurence',
    option_b: 'Joost Klein',
    option_c: 'S10',
    option_d: 'Anouk',
    correct_option: 'A',
    time_limit: 15,
    points: 1000
  },

  // Sport
  {
    category: 'Sport',
    text: 'Hoeveel spelers staan er bij aanvang van een voetbalwedstrijd per team op het veld?',
    option_a: '9',
    option_b: '10',
    option_c: '11',
    option_d: '12',
    correct_option: 'C',
    time_limit: 15,
    points: 1000
  },
  {
    category: 'Sport',
    text: 'Welke kleur trui draagt de leider van het algemeen klassement in de Tour de France?',
    option_a: 'Roze',
    option_b: 'Groen',
    option_c: 'Geel',
    option_d: 'Rood',
    correct_option: 'C',
    time_limit: 15,
    points: 1000
  },
  {
    category: 'Sport',
    text: 'In welke stad werden de Olympische Zomerspelen van 2024 gehouden?',
    option_a: 'Londen',
    option_b: 'Tokio',
    option_c: 'Parijs',
    option_d: 'Los Angeles',
    correct_option: 'C',
    time_limit: 15,
    points: 1000
  }
];

function seedIfEmpty() {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM questions').get();
  if (count > 0) return;

  const insertQuestion = db.prepare(`
    INSERT INTO questions (
      category, text, option_a, option_b, option_c, option_d,
      correct_option, time_limit, points
    ) VALUES (
      @category, @text, @option_a, @option_b, @option_c, @option_d,
      @correct_option, @time_limit, @points
    )
  `);

  const runSeed = db.transaction((items) => {
    for (const q of items) {
      insertQuestion.run(q);
    }
  });

  runSeed(SEED_QUESTIONS);
}

seedIfEmpty();

const SEED_SKINNAMA_PROMPTS = [
  // MOST_LIKELY (Meest Waarschijnlijk)
  { type: 'MOST_LIKELY', text: 'Wie zou als eerste per ongeluk een sekte oprichten en de leider worden?' },
  { type: 'MOST_LIKELY', text: 'Wie belandt er vanavond met één schoen in de cel?' },
  { type: 'MOST_LIKELY', text: 'Wie zou zijn eigen bruiloft vergeten omdat diegene lag te slapen?' },
  { type: 'MOST_LIKELY', text: 'Wie zou een relatie beginnen met de ex van zijn beste vriend(in) voor 50 euro?' },
  { type: 'MOST_LIKELY', text: 'Wie wordt er later een complotdenker die gelooft dat vogels spionagedrones zijn?' },
  { type: 'MOST_LIKELY', text: 'Wie heeft stiekem de meest bizarre zoekgeschiedenis in incognito-modus?' },
  { type: 'MOST_LIKELY', text: 'Wie zou per ongeluk een bank beroven door een misverstand bij de kassa?' },
  { type: 'MOST_LIKELY', text: 'Wie kan absoluut niet tegen zijn/haar verlies en gooit het bord door de kamer?' },
  { type: 'MOST_LIKELY', text: 'Wie overleeft een zombie-apocalyps nog géén 10 minuten?' },
  { type: 'MOST_LIKELY', text: 'Wie zou zijn eigen begrafenis faken om onder een afspraak uit te komen?' },
  { type: 'MOST_LIKELY', text: 'Wie stuurt als eerste een dronken berichtje naar de verkeerde persoon vanavond?' },
  { type: 'MOST_LIKELY', text: 'Wie zou proberen te onderhandelen met een flitspaal na te hard rijden?' },

  // CURSE (Regel Opleggen)
  { type: 'CURSE', text: "Mag de woorden 'Ja' en 'Nee' niet meer gebruiken." },
  { type: 'CURSE', text: 'Moet met een bekakt/bekend accent praten.' },
  { type: 'CURSE', text: "Mag alleen nog maar drinken met zijn/haar niet-dominante hand (de 'foute' hand)." },
  { type: 'CURSE', text: "Moet elke zin beginnen met 'Majesteit, ...'." },
  { type: 'CURSE', text: 'Mag niemand meer recht in de ogen aankijken tijdens het praten.' },
  { type: 'CURSE', text: 'Mag geen eigennamen van medespelers meer noemen.' },
  { type: 'CURSE', text: 'Moet fluisteren wanneer diegene iets wil zeggen.' },
  { type: 'CURSE', text: 'Moet voor elke slok eerst proosten met de Skinnamarink.' },
  { type: 'CURSE', text: 'Mag zijn/haar telefoon de rest van de ronde niet meer aanraken.' },
  { type: 'CURSE', text: 'Moet bij elk gelach zijn/haar mond bedekken met twee handen.' },
  { type: 'CURSE', text: 'Mag niet meer wijzen naar mensen of voorwerpen.' },
  { type: 'CURSE', text: 'Moet overdreven complimenteus reageren op alles wat de Skinnamarink zegt.' },

  // ELIMINATION (Kroonroof duels)
  { type: 'ELIMINATION', text: 'Strijd om de kroon: Speel een Best-of-3 Steen, Papier, Schaar tegen elkaar!' },
  { type: 'ELIMINATION', text: 'Doe een bloedstollende staarwedstrijd. Wie het eerst knippert, verliest zijn troon!' },
  { type: 'ELIMINATION', text: 'Doe een klassiek duel armpje drukken aan tafel!' },
  { type: 'ELIMINATION', text: 'Bedenk allebei in 5 seconden een rijmwoord op de naam van de Skinnamarink. Wie vastloopt verliest!' },
  { type: 'ELIMINATION', text: 'Balanceer een bierviltje op je voorhoofd en leun achterover. Wie het viltje het eerst laat vallen verliest!' },
  { type: 'ELIMINATION', text: 'Probeer allebei tegelijk een getal tussen 1 en 10 te raden dat de tafel noemt!' },

  // DILEMMA (Het Dilemma)
  { type: 'DILEMMA', text: 'Altijd hardop moeten zeggen wat je denkt', option_b: 'Nooit meer kunnen spreken' },
  { type: 'DILEMMA', text: '1 jaar lang alleen lauw bier drinken', option_b: '1 jaar lang elk drankje met een rietje drinken' },
  { type: 'DILEMMA', text: 'Altijd 10 minuten te laat komen', option_b: 'Altijd 20 minuten te vroeg komen' },
  { type: 'DILEMMA', text: 'Alle geheimen van je vrienden weten', option_b: 'Dat iedereen jouw zoekgeschiedenis kan zien' },
  { type: 'DILEMMA', text: 'Moeten zingen in plaats van praten', option_b: 'Moeten dansen in plaats van lopen' },
  { type: 'DILEMMA', text: 'Nooit meer een kater hebben', option_b: 'Nooit meer ergens op te hoeven wachten' },
  { type: 'DILEMMA', text: '100.000 euro krijgen nu', option_b: 'Je droombaan voor de rest van je leven' },
  { type: 'DILEMMA', text: 'Al je berichten voorlezen aan de tafel', option_b: "Je laatste 5 foto's laten zien op tv" },

  // TIME_BOMB (Categorieën voor De Tijdbom)
  { type: 'TIME_BOMB', text: 'Biermerken' },
  { type: 'TIME_BOMB', text: 'Europese hoofdsteden' },
  { type: 'TIME_BOMB', text: 'Nederlandse artiesten' },
  { type: 'TIME_BOMB', text: 'Snacks uit de frituur' },
  { type: 'TIME_BOMB', text: 'Automakers' },
  { type: 'TIME_BOMB', text: 'Cocktailnamen' },
  { type: 'TIME_BOMB', text: 'Beroemde voetballers' },
  { type: 'TIME_BOMB', text: 'Dingen die je in een kroeg vindt' },
  { type: 'TIME_BOMB', text: 'Netflix-series' },
  { type: 'TIME_BOMB', text: 'Smaken chips of ijs' }
];

function seedSkinnamaPromptsIfEmpty() {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM skinnama_prompts').get();
  if (count > 0) return;

  const insertPrompt = db.prepare(`
    INSERT INTO skinnama_prompts (type, text, option_b)
    VALUES (@type, @text, @option_b)
  `);

  const runSeed = db.transaction((items) => {
    for (const p of items) {
      insertPrompt.run({
        type: p.type,
        text: p.text,
        option_b: p.option_b || null
      });
    }
  });

  runSeed(SEED_SKINNAMA_PROMPTS);
}

seedSkinnamaPromptsIfEmpty();

function getRandomSkinnamaPrompt(type) {
  const row = db
    .prepare('SELECT id, type, text, option_b FROM skinnama_prompts WHERE type = ? ORDER BY RANDOM() LIMIT 1')
    .get(type);
  if (!row) return null;
  return {
    id: row.id,
    type: row.type,
    text: row.text,
    optionB: row.option_b || null
  };
}

const LETTER_TO_INDEX = { A: 0, B: 1, C: 2, D: 3 };

function mapQuestionRow(row, gameMode = 'pubquiz') {
  const rawOptions = [row.option_a, row.option_b, row.option_c, row.option_d];
  const options = rawOptions
    .filter((o) => o !== null && o !== undefined && String(o).trim() !== '')
    .map((o) => String(o).trim());

  const letter = String(row.correct_option || 'A').trim().toUpperCase();
  const rawIdx = LETTER_TO_INDEX[letter] ?? 0;
  const correctIndex = Math.min(Math.max(0, rawIdx), Math.max(0, options.length - 1));

  let timeLimit = Math.min(120, Math.max(5, Number(row.time_limit) || 20));
  if (gameMode === 'blitz') {
    timeLimit = 10;
  }

  return {
    id: String(row.id),
    category: row.category || 'Algemeen',
    text: row.text,
    options,
    correctIndex,
    timeLimit,
    points: Math.min(5000, Math.max(0, Number(row.points ?? 1000)))
  };
}

function getCategories() {
  const rows = db
    .prepare(`
      SELECT category, COUNT(*) AS count
      FROM questions
      GROUP BY category
      ORDER BY category ASC
    `)
    .all();

  const totalQuestions = rows.reduce((sum, r) => sum + r.count, 0);
  return {
    categories: rows,
    totalQuestions
  };
}

function buildQuestionSet({ categories = [], limit = 10, gameMode = 'pubquiz' } = {}) {
  const cleanCategories = Array.isArray(categories)
    ? categories.map((c) => String(c || '').trim()).filter(Boolean)
    : [];

  const maxLimit = limit === 'all' ? 500 : Math.min(100, Math.max(1, Number(limit) || 10));

  let rows;
  if (cleanCategories.length > 0) {
    const placeholders = cleanCategories.map(() => '?').join(', ');
    rows = db
      .prepare(`
        SELECT id, category, text, option_a, option_b, option_c, option_d, correct_option, time_limit, points
        FROM questions
        WHERE category IN (${placeholders})
        ORDER BY RANDOM()
        LIMIT ?
      `)
      .all(...cleanCategories, maxLimit);
  } else {
    rows = db
      .prepare(`
        SELECT id, category, text, option_a, option_b, option_c, option_d, correct_option, time_limit, points
        FROM questions
        ORDER BY RANDOM()
        LIMIT ?
      `)
      .all(maxLimit);
  }

  return rows.map((row) => mapQuestionRow(row, gameMode));
}

module.exports = {
  DB_PATH,
  getCategories,
  buildQuestionSet,
  getRandomSkinnamaPrompt
};
