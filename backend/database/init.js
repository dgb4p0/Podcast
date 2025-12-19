const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Ensure data directories exist
const dataDir = path.join(__dirname, '../data');
const sessionsDir = path.join(dataDir, 'sessions');
const uploadsDir = path.join(__dirname, '../uploads');

[dataDir, sessionsDir, uploadsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
});

const dbPath = path.join(dataDir, 'mindsync.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Initialize database schema
db.serialize(() => {
  // Create users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
  )`, (err) => {
    if (err) {
      console.error('Error creating users table:', err.message);
    } else {
      console.log('Users table ready');
    }
  });

  // Create episodes table
  db.run(`CREATE TABLE IF NOT EXISTS episodes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    episode_title TEXT NOT NULL,
    episode_number TEXT NOT NULL,
    episode_date TEXT NOT NULL,
    rundown_json TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_deleted INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(user_id, episode_number)
  )`, (err) => {
    if (err) {
      console.error('Error creating episodes table:', err.message);
    } else {
      console.log('Episodes table ready');
    }
  });

  // Create user_settings table
  db.run(`CREATE TABLE IF NOT EXISTS user_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL,
    vdo_feed1 TEXT,
    vdo_feed2 TEXT,
    vdo_feed3 TEXT,
    default_timer_duration INTEGER DEFAULT 900,
    auto_start_timer INTEGER DEFAULT 0,
    font_size INTEGER DEFAULT 18,
    theme TEXT DEFAULT 'dark',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`, (err) => {
    if (err) {
      console.error('Error creating user_settings table:', err.message);
    } else {
      console.log('User settings table ready');
    }
  });

  // Create indexes
  db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users(username)`, (err) => {
    if (err) {
      console.error('Error creating username index:', err.message);
    }
  });

  db.run(`CREATE INDEX IF NOT EXISTS idx_episodes_user_id ON episodes(user_id)`, (err) => {
    if (err) {
      console.error('Error creating episode user_id index:', err.message);
    }
  });

  db.run(`CREATE INDEX IF NOT EXISTS idx_episodes_created_at ON episodes(created_at DESC)`, (err) => {
    if (err) {
      console.error('Error creating episode created_at index:', err.message);
    }
  });

  db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_settings_user_id ON user_settings(user_id)`, (err) => {
    if (err) {
      console.error('Error creating settings user_id index:', err.message);
    } else {
      console.log('All indexes created');
    }
  });
});

module.exports = db;
