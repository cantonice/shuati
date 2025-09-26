const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { initDb, insertQuestions, listQuestions } = require('./server/db');

const upload = multer({ dest: path.join(__dirname, 'uploads') });
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/import', upload.single('file'), async (req, res) => {
  try {
    const filePath = req.file.path;
    const parser = require('./scripts/parse_docx');
    const questions = await parser.parseDocx(filePath);
    await initDb();
    await insertQuestions(questions);
    res.json({ ok: true, imported: questions.length, preview: questions.slice(0, 10) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: String(err) });
  }
});

app.get('/api/questions', async (req, res) => {
  try {
    await initDb();
    const rows = await listQuestions(50);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: String(err) });
  }
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Submit an answer for grading
app.post('/api/submit', async (req, res) => {
  try {
    const { questionId, user, userAnswer, timeSpent } = req.body;
    await initDb();
    // fetch question
    const q = dbQuestionById(questionId);
    if (!q) return res.status(404).json({ ok: false, error: 'question not found' });
    const judge = require('./server/judge');
    const result = judge.grade(q, userAnswer);
    // record attempt
    const { insertAttempt } = require('./server/db');
    await insertAttempt({ user: user || 'anonymous', questionId, userAnswer, correct: result.correct ? 1 : 0, timeSpent: timeSpent || 0 });
    res.json({ ok: true, result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: String(err) });
  }
});

// helper: retrieve single question via DB module (synchronous)
function dbQuestionById(id) {
  try {
    const dbm = require('./server/db');
    return dbm.getQuestionById(id);
  } catch (e) {
    return null;
  }
}

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('Server started on http://localhost:' + port));
