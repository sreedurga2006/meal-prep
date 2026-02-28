const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, 'calmprep.db');
const app = express();
app.use(cors());
app.use(bodyParser.json());

// Serve static files (the frontend HTML/CSS/JS)
app.use(express.static(__dirname));

// Initialize DB
const db = new sqlite3.Database(DB_PATH);

function runAsync(sql, params=[]) {
  return new Promise((resolve, reject) => db.run(sql, params, function(err){ if(err) reject(err); else resolve(this); }));
}
function allAsync(sql, params=[]) {
  return new Promise((resolve, reject) => db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows)));
}
function getAsync(sql, params=[]) {
  return new Promise((resolve, reject) => db.get(sql, params, (err, row) => err ? reject(err) : resolve(row)));
}

async function initDb() {
  await runAsync(`CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY,
    name TEXT,
    emoji TEXT,
    time TEXT,
    calories INTEGER,
    tags TEXT,
    ingredients TEXT,
    instructions TEXT
  )`);

  await runAsync(`CREATE TABLE IF NOT EXISTS grocery (
    id INTEGER PRIMARY KEY,
    name TEXT,
    quantity TEXT,
    category TEXT,
    completed INTEGER DEFAULT 0,
    createdAt TEXT
  )`);

  await runAsync(`CREATE TABLE IF NOT EXISTS kv_store (
    key TEXT PRIMARY KEY,
    value TEXT
  )`);

  // Seed meals if empty
  const countRow = await getAsync(`SELECT COUNT(1) as c FROM meals`);
  if (!countRow || countRow.c === 0) {
    const seed = require('./seed_meals.json');
    const insert = db.prepare(`INSERT INTO meals (id,name,emoji,time,calories,tags,ingredients,instructions) VALUES (?,?,?,?,?,?,?,?)`);
    for (const m of seed) {
      insert.run(m.id, m.name, m.emoji || '', m.time || '', m.cal || m.calories || 0, JSON.stringify(m.tags || []), JSON.stringify(m.ings || m.ingredients || []), m.ins || m.instructions || '');
    }
    insert.finalize();
    console.log('Seeded meals table with', seed.length, 'rows');
  }
}

// API: get all meals
app.get('/api/meals', async (req, res) => {
  try {
    const rows = await allAsync(`SELECT * FROM meals ORDER BY id`);
    const out = rows.map(r => ({ id: r.id, name: r.name, emoji: r.emoji, time: r.time, calories: r.calories, tags: JSON.parse(r.tags || '[]'), ingredients: JSON.parse(r.ingredients || '[]'), instructions: r.instructions }));
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// API: create a new meal
app.post('/api/meals', async (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'name required' });
    const emoji = body.emoji || '';
    const time = body.time || '';
    const calories = parseInt(body.calories || (body.cal || 0), 10) || 0;
    const tags = Array.isArray(body.tags) ? body.tags : (typeof body.tags === 'string' ? body.tags.split(',').map(s=>s.trim()).filter(Boolean) : []);
    const ingredients = Array.isArray(body.ingredients) ? body.ingredients : (typeof body.ingredients === 'string' ? body.ingredients.split(',').map(s=>s.trim()).filter(Boolean) : []);
    const instructions = body.instructions || body.ins || '';

    const stmt = await runAsync(`INSERT INTO meals (name,emoji,time,calories,tags,ingredients,instructions) VALUES (?,?,?,?,?,?,?)`, [name, emoji, time, calories, JSON.stringify(tags), JSON.stringify(ingredients), instructions]);
    // Return the created meal (fetch by lastID)
    const created = await getAsync(`SELECT * FROM meals WHERE id = ?`, [stmt.lastID]);
    const out = created ? { id: created.id, name: created.name, emoji: created.emoji, time: created.time, calories: created.calories, tags: JSON.parse(created.tags||'[]'), ingredients: JSON.parse(created.ingredients||'[]'), instructions: created.instructions } : null;
    res.status(201).json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// API: suggest meals by ingredients (POST body: { ingredients: [] })
app.post('/api/suggest', async (req, res) => {
  try {
    const ingredients = Array.isArray(req.body.ingredients) ? req.body.ingredients.map(s => String(s).toLowerCase()) : [];
    if (!ingredients.length) return res.status(400).json({ error: 'ingredients required' });
    const rows = await allAsync(`SELECT * FROM meals`);
    const scored = rows.map(r => {
      const ings = JSON.parse(r.ingredients || '[]');
      const matches = ings.filter(ing => ingredients.some(input => ing.includes(input) || input.includes(ing)));
      return { id: r.id, name: r.name, emoji: r.emoji, time: r.time, calories: r.calories, tags: JSON.parse(r.tags||'[]'), ingredients: ings, instructions: r.instructions, matchCount: matches.length, matchedIngredients: matches };
    }).filter(m => m.matchCount > 0).sort((a,b) => b.matchCount - a.matchCount).slice(0,4);
    res.json(scored);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Grocery endpoints
app.get('/api/grocery', async (req, res) => {
  try { const rows = await allAsync(`SELECT * FROM grocery ORDER BY createdAt DESC`); res.json(rows); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/grocery', async (req, res) => {
  try {
    const { name, quantity = '1', category = 'Other' } = req.body;
    if (!name) return res.status(400).json({ error: 'name required' });
    const now = new Date().toISOString();
    const r = await runAsync(`INSERT INTO grocery (name,quantity,category,completed,createdAt) VALUES (?,?,?,?,?)`, [name, quantity, category, 0, now]);
    const all = await allAsync(`SELECT * FROM grocery ORDER BY createdAt DESC`);
    res.json(all);
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.patch('/api/grocery/:id/toggle', async (req, res) => {
  try { const id = req.params.id; await runAsync(`UPDATE grocery SET completed = NOT completed WHERE id = ?`, [id]); const all = await allAsync(`SELECT * FROM grocery ORDER BY createdAt DESC`); res.json(all); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.delete('/api/grocery/:id', async (req, res) => {
  try { const id = req.params.id; await runAsync(`DELETE FROM grocery WHERE id = ?`, [id]); const all = await allAsync(`SELECT * FROM grocery ORDER BY createdAt DESC`); res.json(all); } catch (e) { res.status(500).json({ error: e.message }); }
});

// Planner & wellness stored as JSON in kv_store
app.get('/api/kv/:key', async (req, res) => {
  try { const key = req.params.key; const row = await getAsync(`SELECT value FROM kv_store WHERE key = ?`, [key]); res.json(row ? JSON.parse(row.value) : null); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/kv/:key', async (req, res) => {
  try { const key = req.params.key; const value = JSON.stringify(req.body); await runAsync(`INSERT OR REPLACE INTO kv_store (key,value) VALUES (?,?)`, [key, value]); res.json({ ok: true }); } catch (e) { res.status(500).json({ error: e.message }); }
});

// Fallback to serve index
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(__dirname, 'calmprep.html'));
});

const PORT = process.env.PORT || 3000;
initDb().then(() => {
  app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
}).catch(err => { console.error('DB init failed', err); process.exit(1); });
