const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'blog.db');
const db = new Database(dbPath);

// Activer le mode WAL pour de meilleures performances
db.pragma('journal_mode = WAL');

// Créer la table articles si elle n'existe pas
db.exec(`
  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titre TEXT NOT NULL,
    contenu TEXT NOT NULL,
    auteur TEXT NOT NULL,
    date TEXT NOT NULL,
    categorie TEXT NOT NULL,
    tags TEXT DEFAULT '[]'
  )
`);

console.log('Base de données SQLite connectée avec succès');

module.exports = db;
