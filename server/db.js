const path = require('path');
const Database = require('better-sqlite3');
let db;

function initDb() {
  if (db) return;
  const dbPath = path.join(__dirname, '..', 'data', 'shuati.db');
  const dir = path.dirname(dbPath);
  const fs = require('fs');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.prepare(
    `CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT,
      stem TEXT,
      options TEXT,
      answer TEXT,
      explanation TEXT,
      tags TEXT
    )`
  ).run();
  db.prepare(
    `CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user TEXT,
      questionId INTEGER,
      userAnswer TEXT,
      correct INTEGER,
      timeSpent INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
}

function insertQuestions(questions) {
  const insert = db.prepare(
    'INSERT INTO questions (type, stem, options, answer, explanation, tags) VALUES (@type, @stem, @options, @answer, @explanation, @tags)'
  );
  const insertMany = db.transaction((items) => {
    for (const it of items) insert.run(it);
  });
  insertMany(questions.map((q) => ({
    type: q.type,
    stem: q.stem,
    options: q.options ? JSON.stringify(q.options) : null,
    answer: q.answer ? JSON.stringify(q.answer) : null,
    explanation: q.explanation || null,
    tags: q.tags ? q.tags.join(',') : null
  })));
}

function listQuestions(limit = 50) {
  const rows = db.prepare('SELECT id, type, stem, options, answer FROM questions ORDER BY id DESC LIMIT ?').all(limit);
  return rows.map(r => ({
    id: r.id,
    type: r.type,
    stem: r.stem,
    options: r.options ? JSON.parse(r.options) : null,
    answer: r.answer ? JSON.parse(r.answer) : null
  }));
}

function getQuestionById(id) {
  const r = db.prepare('SELECT id, type, stem, options, answer FROM questions WHERE id = ?').get(id);
  if (!r) return null;
  return {
    id: r.id,
    type: r.type,
    stem: r.stem,
    options: r.options ? JSON.parse(r.options) : null,
    answer: r.answer ? JSON.parse(r.answer) : null
  };
}

function insertAttempt(attempt) {
  const st = db.prepare('INSERT INTO attempts (user, questionId, userAnswer, correct, timeSpent) VALUES (?, ?, ?, ?, ?)');
  st.run(attempt.user, attempt.questionId, attempt.userAnswer ? JSON.stringify(attempt.userAnswer) : null, attempt.correct, attempt.timeSpent || 0);
}

module.exports = { initDb, insertQuestions, listQuestions, getQuestionById, insertAttempt };

module.exports = { initDb, insertQuestions, listQuestions };
