const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = new sqlite3.Database(path.join(__dirname, 'app.db'));

db.serialize(() => {

  db.run(`
    CREATE TABLE IF NOT EXISTS managers (
      manager_id TEXT PRIMARY KEY,
      is_active INTEGER NOT NULL DEFAULT 1
    )
  `);


  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      user_id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      mob_num TEXT NOT NULL UNIQUE,
      pan_num TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    )
  `);


  db.run(`
    CREATE TABLE IF NOT EXISTS user_manager_assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      manager_id TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      assigned_at TEXT NOT NULL
    )
  `);


  db.get(`SELECT COUNT(*) as c FROM managers`, (e, row) => {
    if (!row || row.c === 0) {
      const stmt = db.prepare(`INSERT INTO managers (manager_id, is_active) VALUES (?, 1)`);
      const { v4: uuidv4 } = require('uuid');
      for (let i = 0; i < 3; i++) stmt.run(uuidv4());
      stmt.finalize();
    }
  });
});

module.exports = db;
