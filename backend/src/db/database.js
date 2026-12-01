// Conexión centralizada a SQLite + creación automática de tablas.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbFile = path.resolve(process.env.DB_FILE || './data/app.db');
fs.mkdirSync(path.dirname(dbFile), { recursive: true });

const db = new sqlite3.Database(dbFile, (err) => {
  if (err) {
    console.error('Error al abrir la base de datos:', err.message);
    process.exit(1);
  }
});

// Helpers con Promesas para no usar callbacks en las demás capas.
const run = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });

const get = (sql, params = []) =>
  new Promise((resolve, reject) =>
    db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row)))
  );

const all = (sql, params = []) =>
  new Promise((resolve, reject) =>
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)))
  );

// Script controlado de inicialización: se ejecuta al arrancar el servidor.
async function init() {
  await run(`
    CREATE TABLE IF NOT EXISTS productos (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre      TEXT    NOT NULL UNIQUE,
      categoria   TEXT    NOT NULL,
      precio      REAL    NOT NULL CHECK (precio >= 0),
      stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      descripcion TEXT    DEFAULT '',
      creado_en   TEXT    NOT NULL DEFAULT (datetime('now'))
    )
  `);
}

module.exports = { db, run, get, all, init };
